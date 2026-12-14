"""Constrói os índices derivados (`meta.db`, as partes `pesquisa-*.db.gz`, `manifest.json`)."""

from __future__ import annotations

import functools
import hashlib
import json
from collections.abc import Mapping
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from sqlalchemy import create_engine, insert

from nexus import FORMAT_VERSION, __version__, clock, questions
from nexus.config import config_dir
from nexus.datarepo.store import DataRepo
from nexus.domain.catalog import Topic
from nexus.domain.documents import Document, DocumentKind
from nexus.domain.visibility import effective_visibility
from nexus.domain.vocab import VOCAB_KINDS
from nexus.index import schema
from nexus.index.deposit import deposit_status
from nexus.index.search import SEARCH_SCHEMA_VERSION, PageRow, write_search_shards
from nexus.index.titles import title_parts
from nexus.pipeline.hashing import hamming

META_DB = "meta.db"
MANIFEST = "manifest.json"


@dataclass
class BuildResult:
    directory: Path
    documents: int
    pages: int
    near_duplicates: int


def _dump(value: Any) -> Any:
    if hasattr(value, "model_dump"):
        return value.model_dump(mode="json", exclude_none=True)
    if isinstance(value, list):
        return [_dump(v) for v in value]
    return value


def _flatten_topics(unit_key: str, items: list[Topic], parent: str | None,
                    out: list[dict[str, Any]]) -> None:
    for topic in items:
        out.append({"unit_key": unit_key, "slug": topic.slug, "name": topic.name,
                    "parent_slug": parent, "sort": len(out)})
        _flatten_topics(unit_key, topic.children, topic.slug, out)


def _required_confidence(doc: Document, repo: DataRepo) -> float | None:
    settings = repo.settings.classification
    names = list(settings.required_fields)
    term = repo.vocabularies.get("document_types", doc.classification.value("document_type"))
    if term is not None and term.is_assessment:
        names += settings.required_for_assessments
    values = [getattr(doc.classification, n) for n in names]
    confidences = [1.0 if v.is_user else v.confidence for v in values if v is not None]
    if len(confidences) < len(names):
        return 0.0
    return min(confidences) if confidences else None


# Estado dos documentos removidos pelo dono, só no índice (no registo é o campo `removed`).
REMOVED_STATUS = "removed"


def near_duplicate_pairs(repo: DataRepo, only: set[str] | None = None
                         ) -> list[tuple[str, str, int, float]]:
    settings = repo.settings.dedup
    hashes: list[tuple[str, str, str]] = []
    for doc in sorted(repo.documents.values(), key=lambda d: d.id):
        if doc.kind is DocumentKind.ARCHIVE or doc.removed is not None or (
                only is not None and doc.id not in only):
            continue
        meta = repo.extraction_meta(doc.blob.sha256)
        if meta and meta.simhash and meta.words >= settings.min_words:
            hashes.append((doc.id, doc.blob.sha256, meta.simhash))
    dismissed = {(d.id, other) for d in repo.documents.values()
                 for other in d.near_duplicates_dismissed}
    pairs: list[tuple[str, str, int, float]] = []
    for i, (a_id, a_sha, a_hash) in enumerate(hashes):
        for b_id, b_sha, b_hash in hashes[i + 1 :]:
            if a_sha == b_sha or (a_id, b_id) in dismissed or (b_id, a_id) in dismissed:
                continue
            distance = hamming(a_hash, b_hash)
            if distance <= settings.near_duplicate_max_hamming:
                pairs.append((a_id, b_id, distance, round(1 - distance / 64, 3)))
    return pairs


def _file_info(path: Path) -> dict[str, Any]:
    return {"size": path.stat().st_size,
            "sha256": hashlib.sha256(path.read_bytes()).hexdigest()}


def _strip_reasons(classification: dict[str, Any]) -> dict[str, Any]:
    """Versão pública da classificação: sem justificações nem alternativas (podem citar
    caminhos e nomes de pastas do dono)."""
    return {name: {k: v for k, v in field.items() if k not in ("reasons", "alternatives")}
            if isinstance(field, dict) else field for name, field in classification.items()}


def _question_rows(repo: DataRepo, documents: list[Document],
                   public: bool) -> list[dict[str, Any]]:
    """O banco de perguntas dos enunciados que entram no índice (um por conteúdo). O texto é
    confirmado outra vez no ficheiro (`still_in_file`). No material público, só as visíveis e
    sem quem as verificou."""
    rows: list[dict[str, Any]] = []
    seen: set[str] = set()
    for doc in documents:
        sha = doc.blob.sha256
        if sha in seen or questions.eligibility(repo, doc) is not None:
            continue
        seen.add(sha)
        qset = questions.load(repo, sha)
        if qset is None:
            continue
        present = questions.still_in_file(repo, qset)
        contexts = {c.id: c for c in qset.contexts}
        for q in qset.questions:
            status = ("excluded" if q.excluded else
                      "rejected" if q.review and q.review.status == "rejected" else
                      "missing" if q.id not in present else "visible")
            if public and status != "visible":
                continue
            context = contexts.get(q.context) if q.context else None
            review = q.review if not public else None
            rows.append({
                "sha256": sha, "id": q.id, "ord": q.order, "label": q.label,
                "pages": q.pages, "text": q.text,
                "context_id": context.id if context else None,
                "context_label": context.label if context else None,
                "context_text": context.text if context else None,
                "status": status, "excluded": q.excluded,
                "review_status": review.status if review else None,
                "review_by": review.by if review else None,
                "review_at": review.at.isoformat() if review and review.at else None,
                "generated_by": qset.generated.by,
                "generated_at": None if public else qset.generated.at.isoformat(),
            })
    return rows


@functools.cache
def builder_fingerprint() -> str:
    """O código que constrói os índices e o vocabulário da aplicação (as cores e as regras dos
    títulos que faltam na cópia do repositório de dados vêm dele). Vai no manifest: com outro
    código, os índices publicados ficam desactualizados mesmo sem commits novos nos dados (uma
    actualização da aplicação chega às listas sem ser preciso mexer em nada)."""
    digest = hashlib.sha256()
    for path in [*sorted(Path(__file__).parent.glob("*.py")), config_dir() / "vocabularios.yaml"]:
        digest.update(path.name.encode())
        digest.update(path.read_bytes().replace(b"\r\n", b"\n"))
    return digest.hexdigest()[:16]


def build_indices(repo: DataRepo, out: Path, built_from: str | None = None,
                  public: bool = False,
                  deferred: Mapping[str, tuple[str, str]] | None = None,
                  search_cache: Path | None = None) -> BuildResult:
    """Constrói os índices. Com `public=True`, só entra o que o dono marcou como público,
    sem nada pessoal (notas, caminhos de origem, histórico, revisões, propostas) e de forma
    determinística (a data vai só no `manifest.json`), para a publicação ser idempotente.
    `deferred`: os itens que a execução deixou no depósito e porquê (`RunReport.deferred`),
    para o estado do depósito no manifest (só nos índices privados). `search_cache`: pasta
    onde ficam as partes da pesquisa já construídas, para reutilizar as que não mudaram."""
    out.mkdir(parents=True, exist_ok=True)
    catalog = repo.catalog
    vocab = repo.vocabularies
    users = repo.users
    built_at = clock.now().isoformat()
    visibility = {doc.id: effective_visibility(doc, users) for doc in repo.documents.values()}
    documents = sorted(repo.documents.values(), key=lambda d: d.id)
    if public:
        documents = [d for d in documents
                     if d.kind is not DocumentKind.ARCHIVE and d.removed is None
                     and visibility[d.id].value == "public"]
    included = {d.id for d in documents}
    units = dict(catalog.units)
    courses = dict(catalog.courses)
    institutions = dict(catalog.institutions)
    if public:
        used = {str(d.classification.value("unit")) for d in documents
                if d.classification.value("unit")}
        # As outras cadeiras onde o documento também aparece também entram.
        used |= {str(key) for d in documents
                 for key in (d.classification.value("also_units") or [])}
        units = {k: u for k, u in units.items() if k in used}
        courses = {k: c for k, c in courses.items()
                   if any(k in used for k in c.unit_keys())}
        wanted = {u.institution for u in units.values()} | {c.institution
                                                            for c in courses.values()}
        institutions = {k: i for k, i in institutions.items() if k in wanted}
        users = {login: u for login, u in users.items()
                 if any(d.owner == login for d in documents)}
    meta_values = {
        "schema_version": str(schema.SCHEMA_VERSION),
        "search_schema_version": str(SEARCH_SCHEMA_VERSION),
        "format_version": str(FORMAT_VERSION),
        "app_version": __version__,
        "built_at": "" if public else built_at,
        "built_from": "" if public else built_from or "",
        "scope": "public" if public else "private",
        "default_owner": str(repo.raw_settings.get("owner", "")),
        "auto_file_threshold": str(repo.settings.classification.auto_file_threshold),
    }

    meta_path = out / META_DB
    meta_path.unlink(missing_ok=True)
    engine = create_engine(f"sqlite:///{meta_path}")
    schema.metadata.create_all(engine)
    topic_rows: list[dict[str, Any]] = []
    for unit in units.values():
        _flatten_topics(unit.key, unit.topics, None, topic_rows)
    unit_course = {
        u.key: min((c.key for c in catalog.courses_of_unit(u.key) if c.key in courses),
                   default=None)
        for u in units.values()
    }
    doc_rows: list[dict[str, Any]] = []
    page_rows: list[PageRow] = []
    extraction_rows: list[dict[str, Any]] = []
    seen_sha: set[str] = set()
    for doc in documents:
        c = doc.classification
        shown = visibility[doc.id]
        extraction = repo.extraction_meta(doc.blob.sha256)
        unit_key = c.value("unit")
        course_key = unit_course.get(unit_key) if unit_key else None
        first = doc.sources[0] if doc.sources else None
        term = vocab.get("document_types", c.value("document_type"))
        doc_rows.append({
            "id": doc.id, "owner": doc.owner, "kind": doc.kind.value,
            "sha256": doc.blob.sha256, "size": doc.blob.size, "ext": doc.blob.ext,
            "mime": doc.blob.mime,
            "original_path": repo.layout.relative(
                repo.layout.original_path(doc.blob.sha256, doc.blob.ext)),
            "parent": doc.parent if doc.parent in included else None,
            "duplicate_of": doc.duplicate_of if doc.duplicate_of in included else None,
            "bundle_id": doc.bundle.id if doc.bundle else None,
            "bundle_name": doc.bundle.name if doc.bundle else None,
            "bundle_method": doc.bundle.method if doc.bundle else None,
            "bundle_lead": doc.bundle.lead if doc.bundle and doc.bundle.lead in included
            else None,
            "visibility": shown.value, "visibility_inherited": shown.inherited,
            # Removido pelo dono: fica no índice (para se poder repor), fora das listas.
            "status": REMOVED_STATUS if doc.removed is not None else doc.status.value,
            "display_name": doc.display_name,
            "source_path": first.path if first and not public else None,
            "batch": first.batch if first and not public else None,
            "created_at": doc.created_at.isoformat() if doc.created_at else None,
            "unit": unit_key, "course": course_key,
            "document_type": c.value("document_type"),
            "academic_year": c.value("academic_year"),
            "assessment_type": c.value("assessment_type"),
            "exam_season": c.value("exam_season"),
            "assessment_number": c.value("assessment_number"),
            "role": c.value("role"), "solution_origin": c.value("solution_origin"),
            "confidence": _required_confidence(doc, repo),
            "needs_review": doc.needs_review and not public and doc.removed is None,
            "review_reasons": _dump(doc.review.reasons)
            if doc.needs_review and doc.review and not public and doc.removed is None else [],
            "classification": _strip_reasons(_dump(c)) if public else _dump(c),
            "sources": [] if public else _dump(doc.sources),
            "history": [] if public else _dump(doc.history),
            "manifest": _dump(doc.manifest) if doc.manifest else None,
            "notes": "" if public else doc.notes,
            "pages": len(extraction.pages) if extraction else 0,
            "words": extraction.words if extraction else 0,
            "rendition": (repo.layout.relative(repo.layout.text_dir(doc.blob.sha256)
                                               / extraction.rendition)
                          if extraction and extraction.rendition else None),
            "pages_needing_transcription": sum(
                1 for p in extraction.pages if p.needs_ai_transcription) if extraction else 0,
            "title_parts": title_parts(
                first.path if first else doc.display_name, term,
                extraction.metadata if extraction else {}, c.value("academic_year")),
        })
        if extraction is not None and doc.blob.sha256 not in seen_sha:
            seen_sha.add(doc.blob.sha256)
            extraction_rows.append({
                "sha256": doc.blob.sha256, "extractor": extraction.extractor,
                "extractor_version": extraction.extractor_version,
                "pages": [p.model_dump(mode="json", exclude_none=True) for p in extraction.pages],
                "metadata": extraction.metadata, "warnings": extraction.warnings,
            })
        if extraction is not None and doc.removed is None and not (
                doc.duplicate_of and doc.duplicate_of in included):
            # As cópias (mesmo texto) não entram na pesquisa: o original já lá está.
            for number, text in enumerate(repo.page_texts(doc.blob.sha256), start=1):
                if not text.strip():
                    continue
                page_rows.append(PageRow(
                    text=text, doc_id=doc.id, sha256=doc.blob.sha256, page=number,
                    owner=doc.owner, visibility=shown.value, unit=unit_key,
                    course=course_key, document_type=c.value("document_type"),
                    academic_year=c.value("academic_year"), title=doc.display_name))
    pairs = near_duplicate_pairs(repo, included if public else None)
    question_rows = _question_rows(repo, documents, public)

    with engine.begin() as con:
        con.execute(insert(schema.meta), [{"key": k, "value": v}
                                          for k, v in sorted(meta_values.items())])
        if institutions:
            con.execute(insert(schema.institutions), [
                {"slug": i.slug, "name": i.name, "acronym": i.acronym}
                for i in institutions.values()])
        if courses:
            con.execute(insert(schema.courses), [
                {"key": c.key, "institution": c.institution, "slug": c.slug, "name": c.name,
                 "degree": c.degree} for c in courses.values()])
            links = [{"course_key": c.key, "unit_key": c.link_key(link),
                      "curricular_year": link.curricular_year, "semester": link.semester}
                     for c in courses.values() for link in c.units
                     if c.link_key(link) in units]
            if links:
                con.execute(insert(schema.course_units), links)
        if units:
            con.execute(insert(schema.units), [
                {"key": u.key, "institution": u.institution, "slug": u.slug, "code": u.code,
                 "name": u.name, "acronym": u.acronym, "ects": u.ects,
                 "lecturers": u.all_lecturers()} for u in units.values()])
            editions = [{"unit_key": u.key, "academic_year": e.academic_year,
                         "lecturers": e.lecturers, "assessment_method": e.assessment_method,
                         "assessments": _dump(e.assessments)}
                        for u in units.values() for e in u.editions]
            if editions:
                con.execute(insert(schema.unit_editions), editions)
        if topic_rows:
            con.execute(insert(schema.topics), topic_rows)
        terms = [{"kind": kind, "slug": t.slug, "label": t.label(), "labels": t.labels,
                  "role": t.role, "is_assessment": t.is_assessment,
                  "is_submission": t.is_submission, "is_syllabus": t.is_syllabus,
                  "is_fallback": t.is_fallback, "sort": index, "color": t.color}
                 for kind in VOCAB_KINDS for index, t in enumerate(getattr(vocab, kind))]
        con.execute(insert(schema.vocab_terms), terms)
        if users:
            con.execute(insert(schema.users), [
                {"login": u.login, "name": u.name,
                 "preferences": {} if public else _dump(u.preferences),
                 "enrollments": {} if public else _dump(u.enrollments),
                 "sharing": {} if public else _dump(u.sharing)} for u in users.values()])
        if doc_rows:
            con.execute(insert(schema.documents), doc_rows)
        if extraction_rows:
            con.execute(insert(schema.extractions), extraction_rows)
        if question_rows:
            con.execute(insert(schema.questions), question_rows)
        if pairs:
            con.execute(insert(schema.near_duplicates), [
                {"doc_a": a, "doc_b": b, "distance": d, "score": s} for a, b, d, s in pairs])
        if repo.proposals and not public:
            con.execute(insert(schema.proposals), [
                {"id": p.id, "kind": p.kind, "status": p.status,
                 "name": str(p.data.get("name", p.id)), "data": p.data,
                 "evidence": _dump(p.evidence),
                 "created_at": p.created_at.isoformat() if p.created_at else None}
                for p in repo.proposals.values()])
    engine.dispose()

    # Nas partes da pesquisa só vai o que não muda de uma execução para a outra (sem datas):
    # uma parte cujas páginas não mudaram fica igual e não volta a ser enviada nem descarregada.
    shards = write_search_shards(out, page_rows, {
        "search_schema_version": str(SEARCH_SCHEMA_VERSION),
        "scope": "public" if public else "private",
    }, cache=search_cache)
    manifest = {
        "schema_version": schema.SCHEMA_VERSION,
        "search_schema_version": SEARCH_SCHEMA_VERSION,
        "builder": builder_fingerprint(),
        "built_at": built_at,
        "built_from": None if public else built_from,
        "scope": "public" if public else "private",
        "search": {"version": SEARCH_SCHEMA_VERSION, "shards": shards},
        "files": {META_DB: _file_info(meta_path),
                  **{name: _file_info(out / name) for name in shards}},
    }
    if not public:
        manifest["deposit"] = deposit_status(repo, deferred)
    (out / MANIFEST).write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    return BuildResult(out, len(doc_rows), len(page_rows), len(pairs))
