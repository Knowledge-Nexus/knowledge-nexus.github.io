"""Gera o índice de contrato: um repositório de dados fictício processado pelo motor real.

Uso: uv run python tests/contrato/gerar_indice.py <pasta-de-saida>

Escreve meta.db, as partes da pesquisa, manifest.json e esperado.json (resultados de referência
calculados em Python) para o frontend verificar que lê o mesmo esquema e obtém os mesmos
resultados de pesquisa (frontend/src/data/sqlite/contract.test.ts).
"""

from __future__ import annotations

import json
import sys
import tempfile
from datetime import UTC, datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tests"))

from amostras import gerar  # noqa: E402
from nexus import clock, questions  # noqa: E402
from nexus.datarepo.catalog_io import import_bundle  # noqa: E402
from nexus.datarepo.store import DataRepo  # noqa: E402
from nexus.datarepo.yamlio import read_yaml, write_yaml_if_changed  # noqa: E402
from nexus.index.builder import build_indices  # noqa: E402
from nexus.index.search import SqliteFtsSearch  # noqa: E402
from nexus.pipeline.run import Pipeline  # noqa: E402
from nexus.scaffold import scaffold  # noqa: E402

OWNER = "aluna"
ALSO_UNIT = "ufe/alga"
QUERIES = ["sucessao", "Ano Letivo", "determinante", "grafo", "derivada primitiva"]


def build(out: Path) -> None:
    out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp, clock.fixed(datetime(2025, 10, 1, tzinfo=UTC)):
        root = Path(tmp) / "dados"
        scaffold(root, OWNER)
        import_bundle(DataRepo(root).layout,
                      read_yaml(ROOT / "config" / "catalogo" / "exemplo.yaml"))
        gerar.pasta_exemplo(root / "deposito" / OWNER)
        gerar.pdf_nativo(root / "deposito" / OWNER / "exemplo" / "AM1" / "Exame_Normal_2023-24.pdf",
                         gerar.EXAME_NORMAL_AM1)
        gerar.pdf_nativo(root / "deposito" / OWNER / "exemplo" / "AM1" / "slides_limites.pdf",
                         gerar.SLIDES_ALGA)
        Pipeline(DataRepo(root)).run()
        # Um dos que estavam em "A rever" vai para o caixote do lixo (campo `removed`): tem de
        # sair das consultas da interface e da pesquisa.
        removed = sorted(d.id for d in DataRepo(root).documents.values() if d.needs_review)[0]
        path = root / "documentos" / f"{removed}.yaml"
        record = read_yaml(path)
        record["removed"] = {"at": "2025-10-01T12:00:00Z", "by": OWNER}
        write_yaml_if_changed(path, record)
        Pipeline(DataRepo(root)).run()
        exam = next(d for d in DataRepo(root).documents.values()
                    if d.sources and d.sources[0].path.endswith("Exame_Normal_2023-24.pdf"))
        # O dono guardou o exame também noutra cadeira (`also_units`): aparece nas duas.
        path = root / "documentos" / f"{exam.id}.yaml"
        record = read_yaml(path)
        record["classification"]["also_units"] = {
            "value": [ALSO_UNIT], "confidence": 1.0, "method": "user",
            "reasons": [{"code": "user.set", "params": {"login": OWNER}}]}
        write_yaml_if_changed(path, record)
        Pipeline(DataRepo(root)).run()
        qset = questions.propose(DataRepo(root), exam.id, {"blocks": [
            {"kind": "question", "label": label, "text": text}
            for label, text in gerar.PERGUNTAS_EXAME_NORMAL_AM1]})
        repo = DataRepo(root)
        build_indices(repo, out, built_from="contrato")
        kept = [d for d in repo.documents.values() if d.removed is None]
        search = SqliteFtsSearch.from_dir(out)
        expected = {
            "owner": OWNER,
            "documents": sorted(d.id for d in kept),
            "review": sorted(d.id for d in kept if d.needs_review),
            "removed": [removed],
            "search": {q: [[h.doc_id, h.page] for h in search.search(q, OWNER)]
                       for q in QUERIES},
            "search_other_viewer": [[h.doc_id, h.page] for h in search.search("sucessao", "x")],
            "questions": {qset.sha256: [q.label for q in qset.questions if q.visible]},
            "also_in": {"unit": ALSO_UNIT, "document": exam.id},
        }
        (out / "esperado.json").write_text(json.dumps(expected, indent=2), encoding="utf-8")
        _previous_schema(out)


def _previous_schema(out: Path) -> None:
    """Cópia no esquema 6 (sem as partes do título): a interface tem de continuar a ler os
    índices antigos até o repositório de dados voltar a ser processado."""
    import shutil
    import sqlite3

    for old in ("meta-v4.db", "meta-v5.db"):
        (out / old).unlink(missing_ok=True)
    target = out / "meta-v6.db"
    shutil.copyfile(out / "meta.db", target)
    con = sqlite3.connect(target)
    con.execute("ALTER TABLE documents DROP COLUMN title_parts")
    con.execute("UPDATE meta SET value = '6' WHERE key = 'schema_version'")
    con.commit()
    con.close()


if __name__ == "__main__":
    build(Path(sys.argv[1] if len(sys.argv) > 1 else "frontend/test-fixtures/contrato"))
