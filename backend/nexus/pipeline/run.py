"""Orquestrador do pipeline: um ciclo de reconciliação idempotente (etapas 1 a 5).

1. Recepção: percorre o depósito, calcula SHA-256, deduplica.
2. Desempacotamento: arquivos → entradas; projectos de código ficam como unidade.
3. Extracção: por conteúdo, com cache; uma vez por blob e por versão do extractor.
4. Classificação: heurísticas; o que ficar ambíguo vai para "A rever".
5. Arrumação: nome normalizado; o original sai do depósito para `originais/`.

Cada item do depósito é transaccional: ou tudo corre bem e é aplicado, ou nada muda e
o ficheiro vai para `deposito/<login>/_erros/` com um `.log`. Correr duas vezes sobre o
mesmo estado não produz alterações.
"""

from __future__ import annotations

import contextlib
import functools
import hashlib
import logging
import os
import re
import shutil
import tempfile
import traceback
from collections.abc import Callable
from dataclasses import dataclass, field
from pathlib import Path

from nexus import clock
from nexus.datarepo.catalog_io import import_bundle, remove_course, remove_unit
from nexus.datarepo.layout import ERRORS_DIR, LOG_SUFFIX, OPTIONS_FILE, PARTS_SUFFIX
from nexus.datarepo.store import DataRepo
from nexus.datarepo.yamlio import read_yaml, write_text_if_changed, write_yaml_if_changed
from nexus.domain.common import uuid7
from nexus.domain.documents import (
    CLASSIFICATION_FIELDS,
    METHOD_HEURISTIC,
    METHOD_USER,
    BlobRef,
    BundleRef,
    Document,
    DocumentKind,
    HistoryEntry,
    Manifest,
    Reason,
    Review,
    Source,
    Status,
)
from nexus.domain.proposals import CatalogProposal, Evidence
from nexus.domain.text import normalize, slugify
from nexus.pipeline import codeproject
from nexus.pipeline.bundles import (
    INHERITED,
    choose_lead,
    inherit,
    member_name,
    project_folders,
    upload_bundle_id,
)
from nexus.pipeline.classify.classifier import CLASSIFIER_VERSION, Classifier, material_folder
from nexus.pipeline.classify.proposals import (
    ProposalCandidate,
    is_junk,
    unsupported_sequel,
)
from nexus.pipeline.classify.signals import GENERATED_BATCH_RE
from nexus.pipeline.extract import (
    ExtractionError,
    MissingToolError,
    archive_listing,
    code_project_text,
    expected_extractor,
    extract_file,
    write_extraction,
)
from nexus.pipeline.extract.base import ExtractionResult
from nexus.pipeline.filetypes import (
    Category,
    category_of,
    detect_extension,
    extension_of,
    mime_of,
)
from nexus.pipeline.filing import filed_name, unique_name
from nexus.pipeline.hashing import sha256_file
from nexus.pipeline.intake import DepositItem, scan_deposit
from nexus.pipeline.lotes import expand_lotes
from nexus.pipeline.unpack import (
    ArchiveToolMissing,
    BadArchiveError,
    TooManyEntries,
    archive_names,
    is_archive_name,
    unpack,
)
from nexus.review import set_proposal_status
from nexus.storage.r2 import StorageUnavailable, open_blob_store

log = logging.getLogger("nexus.pipeline")

EXTRACTION_FAILED = "review.extraction_failed"
# Linha que a interface acrescenta ao `.log` de um item em `_erros/` para o tentar de novo.
RETRY_LINE = re.compile(r"^repetir:", re.MULTILINE)
TYPE_TO_CONFIRM = "type.to_confirm"
MAX_EVIDENCE = 10


class ItemError(RuntimeError):
    pass


class PartsIncomplete(RuntimeError):
    """Ainda faltam partes de um ficheiro grande: tenta-se de novo na próxima execução."""


@dataclass
class RunReport:
    new_documents: list[str] = field(default_factory=list)
    new_sources: list[str] = field(default_factory=list)
    extracted: list[str] = field(default_factory=list)
    filed: list[str] = field(default_factory=list)
    review: list[str] = field(default_factory=list)
    updated: list[str] = field(default_factory=list)
    proposals: list[str] = field(default_factory=list)
    errors: list[tuple[str, str]] = field(default_factory=list)
    skipped: list[tuple[str, str]] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)
    processed_items: int = 0
    processed_labels: list[str] = field(default_factory=list)
    remaining_items: bool = False
    # Itens que ficaram no depósito, pelo rótulo (`DepositItem.label`): (tipo, razão). Tipos:
    # `storage` (sem onde guardar o original), `tool` (falta uma ferramenta), `parts` (envio
    # ainda incompleto) e `error` (lote que não abre). Vão para o manifest dos índices.
    deferred: dict[str, tuple[str, str]] = field(default_factory=dict)

    def defer(self, label: str, kind: str, reason: str) -> None:
        self.skipped.append((label, reason))
        self.deferred[label] = (kind, reason)

    def summary(self) -> list[str]:
        lines = [
            f"itens processados: {self.processed_items}",
            f"documentos novos: {len(self.new_documents)}",
            f"reenvios do mesmo ficheiro (sem duplicar): {len(self.new_sources)}",
            f"conteúdos extraídos: {len(self.extracted)}",
            f"arrumados: {len(self.filed)}",
            f"a rever: {len(self.review)}",
            f"propostas de catálogo: {len(self.proposals)}",
        ]
        lines += [f"ERRO {label}: {message}" for label, message in self.errors]
        lines += [f"adiado {label}: {message}" for label, message in self.skipped]
        lines += [f"aviso: {w}" for w in self.warnings]
        if self.remaining_items:
            lines.append("há mais itens no depósito para a próxima execução")
        return lines


@dataclass
class _Staging:
    docs: dict[str, Document] = field(default_factory=dict)
    blobs: list[tuple[Path, str, str, bool]] = field(default_factory=list)
    texts: dict[str, Path] = field(default_factory=dict)
    removals: list[Path] = field(default_factory=list)
    new_ids: list[str] = field(default_factory=list)
    resent_ids: list[str] = field(default_factory=list)
    extracted: list[str] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)


def default_cache_dir() -> Path:
    env = os.environ.get("NEXUS_CACHE_DIR")
    if env:
        return Path(env)
    return Path(os.environ.get("XDG_CACHE_HOME", Path.home() / ".cache")) / "nexus"


class Pipeline:
    def __init__(
        self,
        repo: DataRepo,
        cache_dir: Path | None = None,
        reclassify_all: bool = False,
        max_items: int | None = None,
    ) -> None:
        self.repo = repo
        self.layout = repo.layout
        self.settings = repo.settings
        self.blobs = open_blob_store(repo.layout, repo.settings.storage)
        self._storage_warned = False
        self.cache_dir = cache_dir or default_cache_dir()
        self.reclassify_all = reclassify_all
        self.max_items = max_items
        self.report = RunReport()
        self.now = clock.now()
        self.workdir = Path()
        self._content_seen: dict[tuple[str, str], str] = {}
        self._extracted_now: set[str] = set()

    @property
    def default_owner(self) -> str:
        return self.repo.default_owner

    # --- ciclo principal ------------------------------------------------------------

    def run(self) -> RunReport:
        self.repo.check_format()
        self._retry_failures()
        with tempfile.TemporaryDirectory(prefix="nexus-") as tmp:
            self.workdir = Path(tmp)
            lotes = expand_lotes(self.layout.deposit_root, self.workdir,
                                 self.settings.archives, self.settings.limits.max_file_bytes)
            self.report.warnings += [f"lote aberto: {x}" for x in lotes.expanded]
            for x in lotes.pending:
                self.report.defer(x.removesuffix(PARTS_SUFFIX), "parts", "lote ainda incompleto")
            self.report.errors += [(f"deposito/{x}", e) for x, e in lotes.errors]
            for x, e in lotes.errors:
                self.report.deferred[x.removesuffix(PARTS_SUFFIX)] = ("error", e)
            scan = scan_deposit(self.layout.deposit_root, set(self.repo.users),
                                self.default_owner, self.settings.code_projects)
            self._catalog_requests()
            self._close_known_proposals()
            for junk in scan.junk:
                junk.unlink(missing_ok=True)
            processed = 0
            for index, item in enumerate(scan.items):
                if self.max_items is not None and processed >= self.max_items:
                    self.report.remaining_items = any(
                        any(path.exists() for path in pending.deposit_paths())
                        for pending in scan.items[index:]
                    )
                    break
                log.info("a tratar item %s", item.label)
                self._intake(item)
                if not any(path.exists() for path in item.deposit_paths()):
                    processed += 1
                    self.report.processed_items += 1
                    self.report.processed_labels.append(item.label)
                    log.info("item tratado %s", item.label)
            self._remove_empty_dirs()
            self._reconcile_all()
        return self.report

    # --- pedidos da interface (catálogo) ----------------------------------------------

    def _catalog_requests(self) -> None:
        """Aplica `catalogo/_importar/*.yaml` (formato nexus-catalogo + `proposals`).

        A interface não reimplementa a lógica de fusão do catálogo: grava um pedido e o
        motor aplica-o. Pedidos inválidos vão para `_importar/_erros/` com um `.log`.
        """
        folder = self.layout.requests_dir
        if not folder.is_dir():
            return
        for request in sorted(folder.glob("*.yaml")):
            try:
                raw = read_yaml(request) or {}
                if raw.get("institutions"):
                    import_bundle(self.layout, raw)
                for item in raw.get("units_remove") or []:
                    self._remove_unit(str(item["unit"]), item.get("merge_into"))
                for item in raw.get("courses_remove") or []:
                    self._remove_course(str(item["course"]))
                decisions = raw.get("proposals") or {}
                for pid in decisions.get("accept", []):
                    set_proposal_status(self.repo, str(pid), "accepted")
                for pid in decisions.get("reject", []):
                    set_proposal_status(self.repo, str(pid), "rejected")
                request.unlink()
                self.report.warnings.append(f"pedido de catálogo aplicado: {request.name}")
            except Exception as exc:
                errors = folder / ERRORS_DIR
                errors.mkdir(parents=True, exist_ok=True)
                shutil.move(request, errors / request.name)
                write_text_if_changed(errors / f"{request.name}{LOG_SUFFIX}",
                                      f"{type(exc).__name__}: {exc}\n")
                self.report.errors.append((f"catalogo/{request.name}", str(exc)))
        self.repo.reload_catalog()

    def _evidence_paths(self, proposal: CatalogProposal) -> list[str]:
        docs = (self.repo.documents.get(e.document) for e in proposal.evidence)
        return [s.path for d in docs if d is not None for s in d.sources]

    def _close_known_proposals(self) -> None:
        """Arruma as propostas abertas:
        - a cadeira já existe no catálogo (ex.: criada na biblioteca, sem aceitar a proposta):
          fica aceite, já não falta nada;
        - as regras actuais já não a criariam (nome de pessoa, termo genérico, ruído de OCR,
          "Licenciatura em …" como cadeira): fica rejeitada."""
        names: set[str] = set()
        for unit in self.repo.catalog.units.values():
            names.update(normalize(n) for n in (unit.name, unit.acronym or "", *unit.aliases))
        names.discard("")
        generic = Classifier(self.repo.vocabularies, self.repo.catalog,
                             self.settings.classification).generic
        for proposal in list(self.repo.proposals.values()):
            if proposal.status != "open":
                continue
            raw = str(proposal.data.get("name") or "")
            if proposal.kind == "unit" and normalize(raw) in names:
                status = "accepted"
            elif is_junk(proposal.kind, raw, generic) or (
                    proposal.kind == "unit"
                    and unsupported_sequel(raw, self._evidence_paths(proposal), self.repo.catalog)):
                status = "rejected"
            else:
                continue
            self.repo.save_proposal(proposal.model_copy(update={"status": status}))

    def _remove_unit(self, key: str, merge_into: str | None) -> None:
        """Apaga a cadeira; os documentos dela passam para `merge_into` ou voltam a ser
        classificados (os campos teus nessa cadeira são retirados)."""
        if not remove_unit(self.layout, key, merge_into):
            return
        for doc in list(self.repo.documents.values()):
            unit = doc.classification.unit
            if unit is None or unit.value != key:
                continue
            updated = doc.model_copy(deep=True)
            if merge_into:
                updated.classification.unit = unit.model_copy(update={"value": merge_into})
            else:
                updated.classification.unit = None
            updated.classifier_version = None
            self.repo.save_document(updated)

    def _remove_course(self, key: str) -> None:
        """Apaga o curso e tira-o das inscrições; as cadeiras ficam (sem esse curso)."""
        if not remove_course(self.layout, key):
            return
        for user in self.repo.users.values():
            if key in user.enrollments.courses:
                courses = [c for c in user.enrollments.courses if c != key]
                updated = user.model_copy(update={"enrollments": user.enrollments.model_copy(
                    update={"courses": courses})})
                self.repo.users[user.login] = updated
                write_yaml_if_changed(self.layout.user_path(user.login), updated)

    # --- recepção -------------------------------------------------------------------

    def _intake(self, item: DepositItem) -> None:
        self.repo.ensure_user(item.login)
        # Sem onde guardar o original (ex.: faltam as credenciais do R2), o ficheiro espera no
        # depósito, sem gastar tempo a extrair o texto. Uma referência (`*.ref.yaml`) não grava.
        reason = self.blobs.unavailable() if item.kind != "ref" else None
        if reason:
            self.report.defer(item.label, "storage", reason)
            if not self._storage_warned:
                log.warning("%s", reason)
                self._storage_warned = True
            return
        staging = _Staging()
        try:
            if item.kind == "ref":
                self._intake_ref(item, staging)
            elif item.kind == "parts":
                self._intake_parts(item, staging)
            elif item.kind == "code_project":
                self._intake_code_project(item, staging)
            else:
                self._intake_file(item, staging)
            if item.bundle:
                self._join_upload_bundle(staging, item)
            self._apply(staging)
        except (MissingToolError, ArchiveToolMissing, PartsIncomplete,
                StorageUnavailable) as exc:
            kind = ("storage" if isinstance(exc, StorageUnavailable)
                    else "parts" if isinstance(exc, PartsIncomplete) else "tool")
            self.report.defer(item.label, kind, str(exc))
            log.warning("adiado %s: %s", item.label, exc)
        except Exception as exc:
            log.exception("falhou %s", item.label)
            self._fail(item, exc)

    def _join_upload_bundle(self, staging: _Staging, item: DepositItem) -> None:
        """«Enviar como conjunto»: o que este item trouxe entra no conjunto do lote, como se o
        dono o tivesse juntado na interface (`method: user`; o motor nunca o desfaz). Um
        documento que já está noutro conjunto teu fica onde está; o arquivo em si não entra
        (entram os ficheiros que tinha)."""
        assert item.bundle
        ref = BundleRef(id=upload_bundle_id(item.login, item.batch), name=item.bundle,
                        method=METHOD_USER)
        for doc in staging.docs.values():
            if doc.kind is DocumentKind.ARCHIVE or doc.owner != item.login:
                continue
            if doc.bundle is not None and (doc.bundle.id == ref.id
                                           or doc.bundle.method != METHOD_HEURISTIC):
                continue
            doc.bundle = ref.model_copy()
            doc.bundle_dismissed = False

    def _via(self, item: DepositItem) -> str:
        return "upload" if item.batch and GENERATED_BATCH_RE.match(item.batch) else "git"

    def _intake_parts(self, item: DepositItem, staging: _Staging) -> None:
        """Junta um ficheiro enviado em partes e verifica-o antes de o receber."""
        manifest_path, *part_paths = item.deposit_paths()
        data = read_yaml(manifest_path) or {}
        expected = int(data.get("parts", 0))
        if expected < 1 or len(part_paths) < expected:
            raise PartsIncomplete(f"{len(part_paths)} de {expected} partes recebidas")
        if len(part_paths) > expected:
            raise ItemError(f"partes a mais: {len(part_paths)} (esperadas {expected})")
        name = item.rel.rsplit("/", 1)[-1]
        assembled = self.workdir / f"parts-{uuid7()}" / name
        assembled.parent.mkdir(parents=True)
        with assembled.open("wb") as out:
            for part in part_paths:
                with part.open("rb") as src:
                    shutil.copyfileobj(src, out)
        size = assembled.stat().st_size
        if size != int(data.get("size", -1)) or sha256_file(assembled) != data.get("sha256"):
            raise ItemError("as partes não reconstituem o ficheiro original (SHA-256 diferente)")
        self._intake_file(item, staging, path=assembled)
        staging.removals.extend(item.deposit_paths())

    def _intake_file(self, item: DepositItem, staging: _Staging,
                     path: Path | None = None) -> None:
        path = path or item.path
        size = path.stat().st_size
        if size > self.settings.limits.max_file_bytes:
            raise ItemError(f"ficheiro com {size} bytes excede o limite de "
                            f"{self.settings.limits.max_file_bytes}")
        sha = sha256_file(path)
        ext = detect_extension(path)
        source = Source(via=self._via(item), path=item.rel, batch=item.batch,
                        received_at=self.now)
        archive = is_archive_name(f"x.{ext}")
        doc = self._register(staging, item.login, sha, ext, size, source,
                             DocumentKind.ARCHIVE if archive else DocumentKind.FILE,
                             None, path, move=True)
        if archive:
            self._store_archive(staging, doc, path, ext, 1, item.rel, item.batch,
                                item.open_archives)
        else:
            self._ensure_text(staging, sha, ext, "file", lambda: extract_file(
                path, ext, self.settings, self.workdir / f"x-{sha[:16]}"))

    def _intake_ref(self, item: DepositItem, staging: _Staging) -> None:
        data = read_yaml(item.path) or {}
        sha = str(data.get("sha256", ""))
        if len(sha) != 64 or not self.blobs.exists(sha):
            raise ItemError("referência a conteúdo inexistente (envia o ficheiro completo)")
        known = next((d.blob for d in self.repo.documents.values() if d.blob.sha256 == sha), None)
        original = self.layout.find_original(sha)
        if known is not None:
            blob = known
        elif original is not None:
            ext = detect_extension(original)
            blob = BlobRef(sha256=sha, size=original.stat().st_size, ext=ext, mime=mime_of(ext))
        else:
            raise ItemError("não foi possível determinar o tipo do conteúdo referido")
        rel = str(data.get("path") or data.get("name") or item.rel.removesuffix(".ref.yaml"))
        source = Source(via="ref", path=rel, batch=item.batch, received_at=self.now)
        existing = self._find(staging, item.login, sha)
        if existing is None:
            doc = self._new_document(item.login, blob, DocumentKind.FILE, None, source)
            staging.docs[doc.id] = doc
            staging.new_ids.append(doc.id)
        else:
            self._add_source(staging, existing, source)
        staging.removals.append(item.path)

    def _intake_code_project(self, item: DepositItem, staging: _Staging) -> None:
        bundle = self.workdir / f"project-{uuid7()}.zip"
        manifest = codeproject.build_bundle(item.base, item.rel, item.files, bundle,
                                            self.settings.code_projects)
        source = Source(via=self._via(item), path=item.rel or ".", batch=item.batch,
                        received_at=self.now)
        project_root = item.base / item.rel if item.rel else item.base
        self._register_project(staging, item.login, bundle, manifest, source, None,
                               project_root)
        staging.removals.extend(item.deposit_paths())

    # --- registo e desempacotamento -------------------------------------------------

    def _find(self, staging: _Staging, owner: str, sha: str) -> Document | None:
        for doc in staging.docs.values():
            if doc.owner == owner and doc.blob.sha256 == sha:
                return doc
        found = self.repo.find_document(owner, sha)
        return found.model_copy(deep=True) if found else None

    def _new_document(self, owner: str, blob: BlobRef, kind: DocumentKind, parent: str | None,
                      source: Source) -> Document:
        return Document(
            id=uuid7(), owner=owner, kind=kind, blob=blob, parent=parent, sources=[source],
            status=Status.RECEIVED, history=[HistoryEntry(status=Status.RECEIVED, at=self.now)],
            created_at=self.now,
        )

    def _add_source(self, staging: _Staging, doc: Document, source: Source) -> None:
        key = (source.via, source.path, source.batch)
        if all((s.via, s.path, s.batch) != key for s in doc.sources):
            doc.sources = [*doc.sources, source]
            staging.resent_ids.append(doc.id)
            # Depositar de novo um ficheiro que tinhas removido trá-lo de volta.
            doc.removed = None
        staging.docs[doc.id] = doc

    def _register(self, staging: _Staging, owner: str, sha: str, ext: str, size: int,
                  source: Source, kind: DocumentKind, parent: str | None, file: Path,
                  move: bool) -> Document:
        staging.blobs.append((file, sha, ext, move))
        existing = self._find(staging, owner, sha)
        if existing is not None:
            self._add_source(staging, existing, source)
            return existing
        blob = BlobRef(sha256=sha, size=size, ext=ext, mime=mime_of(ext))
        doc = self._new_document(owner, blob, kind, parent, source)
        staging.docs[doc.id] = doc
        staging.new_ids.append(doc.id)
        return doc

    def _register_project(self, staging: _Staging, owner: str, bundle: Path,
                          manifest: Manifest, source: Source, parent: str | None,
                          project_root: Path) -> Document:
        sha = sha256_file(bundle)
        doc = self._register(staging, owner, sha, "zip", bundle.stat().st_size, source,
                             DocumentKind.CODE_PROJECT, parent, bundle, move=False)
        doc.manifest = manifest
        self._ensure_text(staging, sha, "zip", "code_project",
                          lambda: code_project_text(project_root, manifest))
        return doc

    def _is_software_bundle(self, files: list[str]) -> bool:
        settings = self.settings.archives
        if len(files) < settings.software_min_entries:
            return False
        code = set(self.settings.code_projects.code_extensions)
        other = sum(1 for f in files if category_of(extension_of(f), code) is Category.OTHER)
        return other / len(files) >= settings.software_other_ratio

    def _store_archive(self, staging: _Staging, archive_doc: Document, path: Path, ext: str,
                       depth: int, label: str, batch: str | None, open_all: bool) -> None:
        """Um arquivo: os formatos de `archives.keep_whole` (o .rar) guardam-se inteiros,
        sem os abrir (quem os envia assim fá-lo de propósito), a menos que o envio peça para
        os abrir; os outros abrem-se e cada ficheiro é tratado à parte."""
        if ext in self.settings.archives.keep_whole and not open_all:
            staging.warnings.append(f"{label}: .{ext} guardado inteiro, sem o abrir")
            self._keep_whole(staging, archive_doc, path, ext)
            return
        self._expand_archive(staging, archive_doc, path, ext, depth, label, batch, open_all)

    def _keep_whole(self, staging: _Staging, archive_doc: Document, path: Path,
                    ext: str) -> None:
        """Guarda o arquivo como um só documento. A listagem dos nomes (para a pesquisa) é só
        uma ajuda: se não se conseguir ler, o arquivo guarda-se na mesma."""
        try:
            names = archive_names(path, ext, self.settings.archives.max_entries)
        except BadArchiveError as exc:
            log.info("sem listagem de %s: %s", path.name, exc)
            names = []
        self._ensure_text(staging, archive_doc.blob.sha256, ext, "file",
                          lambda: archive_listing(names))

    def _expand_archive(self, staging: _Staging, archive_doc: Document, path: Path, ext: str,
                        depth: int, label: str, batch: str | None,
                        open_all: bool = False) -> None:
        sha = archive_doc.blob.sha256
        if depth > self.settings.archives.max_depth:
            self.report.warnings.append(f"{label}: arquivo demasiado aninhado, não aberto")
            self._ensure_text(staging, sha, ext, "file", lambda: archive_listing([]))
            return
        dest = self.workdir / f"unpack-{sha[:16]}-{depth}"
        # Com ficheiros a mais (programas, bibliotecas), guarda-se inteiro, com a listagem: é
        # o mesmo que um arquivo de software, não um erro.
        limit = self.settings.archives.max_entries
        names = archive_names(path, ext, limit + 1)
        try:
            if len(names) > limit:
                raise TooManyEntries(limit)
            entries = unpack(path, ext, dest, self.settings.archives)
        except TooManyEntries:
            staging.warnings.append(
                f"{label}: arquivo com mais de {limit} ficheiros; guardado inteiro, sem abrir "
                "as entradas")
            self._ensure_text(staging, sha, ext, "file", lambda: archive_listing(names[:limit]))
            return
        files = [e.path for e in entries]
        self._ensure_text(staging, sha, ext, "file", lambda: archive_listing(files))
        if self._is_software_bundle(files):
            staging.warnings.append(
                f"{label}: arquivo de software ({len(files)} ficheiros, sobretudo programas "
                "ou dados binários); guardado inteiro, sem abrir as entradas")
            return
        projects = codeproject.find_projects(files, self.settings.code_projects)
        in_project: set[str] = set()
        for project in projects:
            members = codeproject.files_in(project, files)
            in_project.update(members)
            bundle = self.workdir / f"project-{uuid7()}.zip"
            manifest = codeproject.build_bundle(dest, project, members, bundle,
                                                self.settings.code_projects)
            source = Source(via="archive", path=f"{label}!/{project or '.'}", batch=batch,
                            received_at=self.now)
            self._register_project(staging, archive_doc.owner, bundle, manifest, source,
                                   archive_doc.id, dest / project if project else dest)
        for entry in entries:
            if entry.path in in_project:
                continue
            child_sha = sha256_file(entry.local)
            child_ext = detect_extension(entry.local)
            nested = is_archive_name(f"x.{child_ext}")
            source = Source(via="archive", path=f"{label}!/{entry.path}", batch=batch,
                            received_at=self.now)
            child = self._register(
                staging, archive_doc.owner, child_sha, child_ext, entry.local.stat().st_size,
                source, DocumentKind.ARCHIVE if nested else DocumentKind.FILE, archive_doc.id,
                entry.local, move=False)
            if nested:
                self._store_archive(staging, child, entry.local, child_ext, depth + 1,
                                    f"{label}!/{entry.path}", batch, open_all)
                continue
            try:
                self._ensure_text(staging, child_sha, child_ext, "file", functools.partial(
                    extract_file, entry.local, child_ext, self.settings,
                    self.workdir / f"x-{child_sha[:16]}"))
            except ExtractionError as exc:
                # O arquivo continua guardado; a entrada ilegível fica para revisão.
                child.review = Review(status="open", opened_at=self.now, reasons=[
                    Reason(code=EXTRACTION_FAILED, params={"error": str(exc)})])

    # --- extracção ------------------------------------------------------------------

    def _cache_path(self, sha: str, name: str, version: int) -> Path:
        return self.cache_dir / "extract" / f"{sha}-{name}-v{version}"

    def _ensure_text(self, staging: _Staging, sha: str, ext: str, kind: str,
                     produce: Callable[[], ExtractionResult]) -> None:
        if sha in self._extracted_now or sha in staging.texts:
            return
        name, version = expected_extractor(ext, self.settings, kind)
        meta = self.repo.extraction_meta(sha)
        if meta is not None and (meta.extractor, meta.extractor_version) == (name, version):
            return
        cached = self._cache_path(sha, name, version)
        if (cached / "meta.json").exists():
            out = self.workdir / f"text-{sha}"
            shutil.copytree(cached, out)
            staging.texts[sha] = out
            return
        result = produce()
        out = self.workdir / f"text-{sha}"
        write_extraction(result, sha, out)
        try:
            if cached.exists():
                shutil.rmtree(cached)
            shutil.copytree(out, cached)
        except OSError as exc:  # a cache é só uma optimização
            log.debug("cache indisponível: %s", exc)
        staging.texts[sha] = out
        staging.extracted.append(sha)
        staging.warnings.extend(f"{sha[:12]}: {w}" for w in result.warnings)

    def _apply(self, staging: _Staging) -> None:
        for sha, tmp in staging.texts.items():
            target = self.layout.text_dir(sha)
            if target.exists():
                shutil.rmtree(target)
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.move(tmp, target)
            self._extracted_now.add(sha)
        for file, sha, ext, move in staging.blobs:
            if file.exists():
                self.blobs.put(file, sha, ext, move)
        for doc in staging.docs.values():
            self.repo.save_document(doc)
        for path in staging.removals:
            path.unlink(missing_ok=True)
        self.report.new_documents += staging.new_ids
        self.report.new_sources += [i for i in staging.resent_ids if i not in staging.new_ids]
        self.report.extracted += staging.extracted
        self.report.warnings += staging.warnings

    def _fail(self, item: DepositItem, exc: BaseException) -> None:
        errors = self.layout.errors_dir(item.login) / (item.batch or "")
        for path in item.deposit_paths():
            if not path.exists():
                continue
            target = errors / path.relative_to(item.base)
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.move(path, target)
        log_name = (item.rel or "projecto").replace("/", "__") + LOG_SUFFIX
        text = "\n".join([
            f"data: {self.now.isoformat()}",
            f"item: {item.label}",
            f"tipo: {item.kind}",
            f"erro: {type(exc).__name__}: {exc}",
            "",
            "".join(traceback.format_exception(exc)),
        ])
        write_text_if_changed(errors / log_name, text)
        self.report.errors.append((item.label, str(exc)))

    def _retry_failures(self) -> None:
        """Devolve ao depósito, para ser processado de novo, o que está em `_erros/`:
        - porque faltavam as credenciais do R2 (versões anteriores do motor davam erro em vez
          de esperar);
        - porque o dono pediu «Tentar de novo» nas notificações (a interface acrescenta a
          linha `repetir:` ao `.log`)."""
        root = self.layout.deposit_root
        if not root.is_dir():
            return
        for log_file in sorted(root.glob(f"*/{ERRORS_DIR}/**/*{LOG_SUFFIX}")):
            text = log_file.read_text(encoding="utf-8", errors="replace")
            asked = RETRY_LINE.search(text) is not None
            if not asked and "Faltam NEXUS_R2" not in text and "StorageUnavailable" not in text:
                continue
            label = next((line[len("item: "):] for line in text.splitlines()
                          if line.startswith("item: ")), "")
            errors = log_file.parents[0]
            login_dir = next(p for p in log_file.parents if p.parent == root)
            batch = errors.relative_to(login_dir / ERRORS_DIR)
            prefix = f"{login_dir.name}/{batch.as_posix()}/" if batch.parts else \
                f"{login_dir.name}/"
            rel = label[len(prefix):] if label.startswith(prefix) else ""
            if not rel:
                continue
            moved = False
            for path in sorted(p for p in errors.rglob("*") if p.is_file() and p != log_file):
                inside = path.relative_to(errors).as_posix()
                if inside == rel or inside.startswith((f"{rel}.nexus-", f"{rel}/")):
                    target = login_dir / batch / inside
                    target.parent.mkdir(parents=True, exist_ok=True)
                    shutil.move(path, target)
                    moved = True
            log_file.unlink()
            if moved:
                why = "pedido nas notificações" if asked else "faltavam as credenciais do R2"
                self.report.warnings.append(f"de volta ao depósito ({why}): {rel}")

    def _remove_empty_dirs(self) -> None:
        root = self.layout.deposit_root
        if not root.is_dir():
            return
        for folder in sorted((p for p in root.rglob("*") if p.is_dir()), reverse=True):
            if folder.name == ERRORS_DIR:
                continue
            # As opções do envio saem com o lote (quando já não há mais nada nele).
            options = folder / OPTIONS_FILE
            if options.is_file() and [p.name for p in folder.iterdir()] == [OPTIONS_FILE]:
                options.unlink()
            with contextlib.suppress(OSError):
                folder.rmdir()

    # --- classificação e arrumação --------------------------------------------------

    def _reconcile_all(self) -> None:
        classifier = Classifier(self.repo.vocabularies, self.repo.catalog,
                                self.settings.classification)
        self._content_seen = {}
        self._assign_bundles()
        for doc_id in sorted(self.repo.documents):
            # Removidos pelo dono: ficam como estão (não se classificam nem se arrumam).
            if self.repo.documents[doc_id].removed is None:
                self._reconcile_one(doc_id, classifier)
        # Os conjuntos vêem-se com tudo já classificado: os membros (não principais) são
        # reconciliados outra vez, agora com o principal desta execução.
        for doc_id in sorted(self._assign_bundles()):
            if doc_id in self.report.review:
                self.report.review.remove(doc_id)
            self._reconcile_one(doc_id, classifier)

    def _reconcile_one(self, doc_id: str, classifier: Classifier) -> None:
        try:
            self._reconcile(self.repo.documents[doc_id].model_copy(deep=True), classifier)
        except (MissingToolError, ArchiveToolMissing, PartsIncomplete,
                StorageUnavailable) as exc:
            self.report.skipped.append((doc_id, str(exc)))
        except Exception as exc:
            log.exception("falhou a reconciliação de %s", doc_id)
            self.report.errors.append((doc_id, f"{type(exc).__name__}: {exc}"))

    # --- conjuntos ------------------------------------------------------------------

    def _assign_bundles(self) -> list[str]:
        """Conjuntos das pastas de projecto e documento principal de cada conjunto.
        Devolve os membros que não são o principal."""
        code = set(self.settings.code_projects.code_extensions)
        docs = self.repo.documents
        proposed = project_folders(docs.values(), code,
                                   material_folder(self.repo.vocabularies))
        wanted: dict[str, BundleRef | None] = {}
        for doc in docs.values():
            if doc.removed is not None:
                continue  # removido: não entra em conjuntos (nem como principal)
            if doc.bundle is not None and doc.bundle.method != METHOD_HEURISTIC:
                wanted[doc.id] = doc.bundle
            else:
                wanted[doc.id] = proposed.get(doc.id)
        groups: dict[str, list[Document]] = {}
        for doc_id, ref in wanted.items():
            if ref is not None and not docs[doc_id].duplicate_of:
                groups.setdefault(ref.id, []).append(docs[doc_id])
        members: list[str] = []
        for doc_id in sorted(wanted):
            doc, ref = docs[doc_id], wanted[doc_id]
            group = groups.get(ref.id, []) if ref is not None else []
            if ref is not None and ref.method == METHOD_HEURISTIC and len(group) < 2:
                ref = None
            if ref is not None and group:
                ids = {d.id for d in group}
                chosen = sorted({d.bundle.lead_choice for d in group
                                 if d.bundle is not None and d.bundle.lead_choice in ids})
                # Sem escolha tua, o principal anterior mantém-se enquanto estiver arrumado:
                # escolher de novo a cada passagem fazia-o alternar entre execuções.
                current = sorted({d.bundle.lead for d in group
                                  if d.bundle is not None and d.bundle.lead in ids})
                kept = docs[current[0]] if current else None
                if chosen:
                    lead = docs[chosen[0]]
                elif kept is not None and kept.filed_name and not kept.needs_review:
                    lead = kept
                else:
                    lead = choose_lead(group, code)
                ref = ref.model_copy(update={
                    "lead": lead.id, "lead_choice": chosen[0] if chosen else None})
                if lead.id != doc_id:
                    members.append(doc_id)
            if ref != doc.bundle:
                updated = doc.model_copy(deep=True)
                updated.bundle = ref
                if ref is None:
                    updated.classifier_version = None  # deixa de herdar: classifica-se outra vez
                self.repo.save_document(updated)
        return members

    def _bundle_lead(self, doc: Document) -> Document | None:
        """O principal do conjunto, se já estiver arrumado (só então se herda dele)."""
        if doc.bundle is None or not doc.bundle.lead or doc.bundle.lead == doc.id:
            return None
        lead = self.repo.documents.get(doc.bundle.lead)
        if (lead is None or not lead.filed_name or lead.needs_review or lead.duplicate_of
                or lead.removed is not None):
            return None
        return lead

    def _archive_names(self, doc: Document) -> list[str]:
        names: list[str] = []
        parent_id = doc.parent
        while parent_id and parent_id in self.repo.documents and len(names) < 5:
            parent = self.repo.documents[parent_id]
            if parent.sources:
                names.append(parent.sources[0].path.split("!/")[-1])
            parent_id = parent.parent
        return names

    def _reextract(self, doc: Document) -> None:
        name, version = expected_extractor(doc.blob.ext, self.settings, doc.kind)
        meta = self.repo.extraction_meta(doc.blob.sha256)
        if meta is not None and (meta.extractor, meta.extractor_version) == (name, version):
            return
        if doc.kind is not DocumentKind.FILE:
            return  # arquivos e projectos são extraídos na recepção
        sha, ext = doc.blob.sha256, doc.blob.ext
        staging = _Staging()
        source = self.blobs.materialize(sha, ext, self.workdir / "blobs")
        try:
            self._ensure_text(staging, sha, ext, "file", lambda: extract_file(
                source, ext, self.settings, self.workdir / f"x-{sha[:16]}"))
        except ExtractionError as exc:
            doc.review = Review(status="open", opened_at=self.now, reasons=[
                Reason(code=EXTRACTION_FAILED, params={"error": str(exc)})])
            return
        self._apply(staging)

    def _needs_classification(self, doc: Document) -> bool:
        return (
            self.reclassify_all
            or doc.classifier_version != CLASSIFIER_VERSION
            or not doc.reached(Status.CLASSIFIED)
            or doc.needs_review
            or (self._bundle_lead(doc) is None and any(
                r.code == INHERITED
                for name in CLASSIFICATION_FIELDS
                if (f := getattr(doc.classification, name)) is not None
                for r in f.reasons))
        )

    def _content_key(self, doc: Document) -> str | None:
        """Resumo do texto normalizado, página a página (None se houver pouco texto)."""
        if doc.kind is not DocumentKind.FILE:
            return None
        pages = [normalize(t) for t in self.repo.page_texts(doc.blob.sha256)]
        if sum(len(p.split()) for p in pages) < self.settings.dedup.min_words:
            return None
        return hashlib.sha256("\f".join(pages).encode()).hexdigest()

    def _link_same_content(self, doc: Document) -> None:
        """Mesmo texto em todas as páginas que um documento anterior do mesmo dono: é uma
        cópia (ficheiro diferente, conteúdo igual). A ordem por id torna isto estável."""
        key = self._content_key(doc)
        found = self._content_seen.get((doc.owner, key)) if key else None
        if found == doc.id:
            found = None
        if found and found not in doc.near_duplicates_dismissed and doc.id not in \
                self.repo.documents[found].near_duplicates_dismissed:
            doc.duplicate_of = found
            return
        doc.duplicate_of = None
        if key:
            self._content_seen.setdefault((doc.owner, key), doc.id)

    def _reconcile(self, doc: Document, classifier: Classifier) -> None:
        self._reextract(doc)
        sha = doc.blob.sha256
        meta = self.repo.extraction_meta(sha)
        if meta is not None:
            doc.advance(Status.EXTRACTED, self.now)
            self._link_same_content(doc)
        proposal_ids: list[str] = []
        if meta is not None and self._needs_classification(doc):
            pages = self.repo.page_texts(sha)
            outcome = classifier.classify(doc, meta, pages, self.repo.users.get(doc.owner),
                                          self._archive_names(doc), fixed=doc.classification)
            for name in CLASSIFICATION_FIELDS:
                current = getattr(doc.classification, name)
                if current is not None and current.method != METHOD_HEURISTIC:
                    continue  # campos do utilizador ou da IA nunca são sobrepostos
                setattr(doc.classification, name, getattr(outcome.classification, name))
            doc.classifier_version = CLASSIFIER_VERSION
            doc.advance(Status.CLASSIFIED, self.now)
            weak = self._weak(doc, classifier)
            proposal_ids = self._record_proposals(doc, outcome.proposals, weak)
        lead = self._bundle_lead(doc)
        if lead is not None:
            inherit(doc, lead)
            proposal_ids = []
        self._review_and_file(doc, classifier, meta is not None, proposal_ids)

    def _weak(self, doc: Document, classifier: Classifier) -> list[str]:
        type_term = self.repo.vocabularies.get("document_types",
                                               doc.classification.value("document_type"))
        return classifier.weak_fields(doc.classification, type_term)

    def _record_proposals(self, doc: Document, candidates: list[ProposalCandidate],
                          weak: list[str]) -> list[str]:
        catalog = self.repo.catalog
        ids: list[str] = []
        for candidate in candidates:
            if candidate.kind == "unit" and "unit" not in weak:
                continue
            # Cursos e instituições: o motor só propõe os que ainda não estão no catálogo.
            pid = f"{candidate.kind}-{slugify(candidate.name, 50)}"
            existing = self.repo.proposals.get(pid)
            if existing is not None and existing.status != "open":
                continue
            proposal = (existing.model_copy(deep=True) if existing else CatalogProposal(
                id=pid, kind=candidate.kind, data={"name": candidate.name},
                created_at=self.now))
            if candidate.acronym and not proposal.data.get("acronym"):
                proposal.data = {**proposal.data, "acronym": candidate.acronym}
            if candidate.kind == "unit" and len(catalog.institutions) == 1:
                proposal.data = {**proposal.data, "institution": next(iter(catalog.institutions))}
            if all(e.document != doc.id for e in proposal.evidence) and \
                    len(proposal.evidence) < MAX_EVIDENCE:
                proposal.evidence = [*proposal.evidence, Evidence(
                    document=doc.id, sha256=doc.blob.sha256, page=candidate.page,
                    snippet=candidate.snippet)]
            if self.repo.save_proposal(proposal):
                self.report.proposals.append(pid)
            if candidate.kind == "unit":
                ids.append(pid)
        return ids

    def _review_and_file(self, doc: Document, classifier: Classifier, extracted: bool,
                         proposal_ids: list[str]) -> None:
        original = self.repo.documents.get(doc.id)
        if doc.duplicate_of:
            # Cópia de outro documento: não vai para "A rever" nem ganha nome próprio.
            if doc.review is not None and doc.review.status == "open":
                doc.review.status = "resolved"
                doc.review.resolved_at = self.now
                doc.review.resolved_by = "pipeline"
            doc.filed_name = None
            return self._save(doc, original)
        reasons: list[Reason] = []
        if not extracted and doc.review is not None and doc.review.status == "open":
            reasons += [r for r in doc.review.reasons if r.code == EXTRACTION_FAILED]
        if doc.reached(Status.CLASSIFIED) and doc.kind is not DocumentKind.ARCHIVE:
            weak = self._weak(doc, classifier)
            for name in weak:
                current = getattr(doc.classification, name)
                if current is None or current.value is None:
                    reasons.append(Reason(code="review.missing", params={"field": name}))
                else:
                    reasons.append(Reason(code="review.low_confidence", params={
                        "field": name, "confidence": current.confidence}))
            # Uma proposta de cadeira só prende o documento enquanto a cadeira dele estiver em
            # dúvida: se a escolheste tu (ou é certa), a proposta deixa de o impedir.
            if "unit" in weak:
                for pid in proposal_ids or self._open_unit_proposals(doc):
                    reasons.append(Reason(code="review.unit_proposed",
                                          params={"proposal": pid}))
        elif not doc.reached(Status.CLASSIFIED) and not reasons:
            return self._save(doc, original)

        self._mark_type_to_confirm(doc, classifier.type_to_confirm(doc.classification)
                                   and not reasons)
        if reasons:
            if doc.review is None or doc.review.status != "open":
                doc.review = Review(status="open", reasons=reasons, opened_at=self.now)
            elif doc.review.reasons != reasons:
                doc.review.reasons = reasons
            # Estava arrumado e voltou a ficar em dúvida (ex.: regras novas): sai da cadeira
            # até ser revisto, em vez de lá continuar como se fosse certo.
            if doc.reached(Status.FILED):
                doc.back_to(Status.CLASSIFIED, self.now)
                doc.filed_name = None
            self.report.review.append(doc.id)
        else:
            if doc.review is not None and doc.review.status == "open":
                doc.review.status = "resolved"
                doc.review.resolved_at = self.now
                doc.review.resolved_by = "pipeline"
            # Os documentos são reconciliados por ordem de id: cada um só compete com os
            # anteriores da mesma cadeira, por isso o nome é estável entre execuções.
            unit = doc.classification.value("unit")
            lead = self._bundle_lead(doc)
            if lead is not None and lead.filed_name:
                doc.filed_name = member_name(lead.filed_name, doc)
            else:
                taken = {d.filed_name for d in self.repo.documents.values()
                         if d.id < doc.id and d.owner == doc.owner and d.filed_name
                         and d.classification.value("unit") == unit}
                doc.filed_name = unique_name(filed_name(doc, self.repo.vocabularies), taken)
            if not doc.reached(Status.FILED):
                self.report.filed.append(doc.id)
            doc.advance(Status.FILED, self.now)
            required = [f for f in self.settings.classification.required_fields
                        if getattr(doc.classification, f) is not None]
            if required and all(getattr(doc.classification, f).method == METHOD_USER
                                for f in required):
                doc.advance(Status.REVIEWED, self.now)
        return self._save(doc, original)

    @staticmethod
    def _mark_type_to_confirm(doc: Document, unconfirmed: bool) -> None:
        """Arrumado com o tipo em dúvida (`file_uncertain_type`): a razão `type.to_confirm`
        mostra-o na biblioteca, para o dono confirmar ou arrastar para outro tipo."""
        field = doc.classification.document_type
        if field is None or field.method != METHOD_HEURISTIC:
            return
        has = any(r.code == TYPE_TO_CONFIRM for r in field.reasons)
        if unconfirmed and not has:
            field.reasons = [*field.reasons, Reason(code=TYPE_TO_CONFIRM)]
        elif has and not unconfirmed:
            field.reasons = [r for r in field.reasons if r.code != TYPE_TO_CONFIRM]

    def _open_unit_proposals(self, doc: Document) -> list[str]:
        return sorted(
            p.id for p in self.repo.proposals.values()
            if p.kind == "unit" and p.status == "open"
            and any(e.document == doc.id for e in p.evidence)
        )

    def _save(self, doc: Document, original: Document | None) -> None:
        if self.repo.save_document(doc) and original is not None:
            self.report.updated.append(doc.id)
