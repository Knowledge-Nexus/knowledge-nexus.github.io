"""Partes do título nas listas (nexus.index.titles): fichas numeradas e obras."""

from __future__ import annotations

import pytest

from nexus.config import config_dir
from nexus.datarepo.yamlio import read_yaml
from nexus.domain.vocab import Vocabularies
from nexus.index.titles import sheet_parts, title_parts, work_parts

VOCAB = Vocabularies.model_validate(read_yaml(config_dir() / "vocabularios.yaml"))
SHEETS = VOCAB.get("document_types", "fichas-exercicios")
SOLUTIONS = VOCAB.get("document_types", "resolucoes-exercicios")
BOOKS = VOCAB.get("document_types", "bibliografia")


@pytest.mark.parametrize(("name", "year", "expected"), [
    ("ficha1tp-26.pdf", "2026-2027", ["Ficha 1"]),
    ("ficha4tp.pdf", "2025-2026", ["Ficha 4"]),
    ("Ficha_3_TP.pdf", None, ["Ficha 3"]),
    ("FT 0 REVISÕES de CÁLCULO.pdf", None, ["Ficha 0"]),
    ("ficha de trabalho 7.pdf", None, ["Ficha 7"]),
    # PL: Prática Laboratorial; o 26 é o ano lectivo, não o número da ficha.
    ("fichaPL26.pdf", "2026-2027", ["Ficha", "Prática Laboratorial"]),
    ("FichaPL25.pdf", "2025-2026", ["Ficha", "Prática Laboratorial"]),
    ("ficha2PL.pdf", "2025-2026", ["Ficha 2", "Prática Laboratorial"]),
    ("ficha_pratica_laboratorial_3.pdf", None, ["Ficha 3", "Prática Laboratorial"]),
    ("dir/arquivo.zip!/PL/ficha5_pl.pdf", None, ["Ficha 5", "Prática Laboratorial"]),
    # Sem ano lectivo, um número grande é mais provavelmente o ano.
    ("ficha 25.pdf", None, None),
    # Sem a palavra «ficha» ou sem número nem variante: fica o nome do ficheiro.
    ("exercicios_derivadas.pdf", None, None),
    ("ficha resolvida derivadas.pdf", None, None),
    # «aplicacoes» não é «pl».
    ("ficha aplicacoes.pdf", None, None),
])
def test_sheet_parts(name: str, year: str | None, expected: list[str] | None) -> None:
    assert SHEETS is not None and SHEETS.title is not None
    assert sheet_parts(name, SHEETS.title, year) == expected


def test_solutions_use_the_same_rule() -> None:
    assert title_parts("ficha3tp.pdf", SOLUTIONS, {}, None) == ["Ficha 3"]


@pytest.mark.parametrize(("name", "metadata", "expected"), [
    # Os metadados do PDF, quando fazem sentido, ganham ao nome (que vem cortado).
    ("Discrete Mathematics and Its Ap - Kenneth Rosen.pdf",
     {"title": "Discrete Mathematics and Its Applications", "author": "Kenneth H. Rosen"},
     ["Discrete Mathematics and Its Applications", "Kenneth H. Rosen"]),
    # Sem metadados: "Título - Autor" do nome do ficheiro.
    ("Discrete Mathematics and Its Ap - Kenneth Rosen.pdf", {},
     ["Discrete Mathematics and Its Ap", "Kenneth Rosen"]),
    ("Rosen K.H. - Discrete mathematics and its applications (2011, McGraw-Hill).pdf", {},
     ["Discrete mathematics and its applications", "Rosen K.H."]),
    ("Direito Civil - António Menezes Cordeiro.pdf", {},
     ["Direito Civil", "António Menezes Cordeiro"]),
    # Metadados que não são da obra (o programa, o utilizador do PC) não contam.
    ("Manual_de_Direito_Administrativo - Diogo Freitas do Amaral.pdf",
     {"title": "Microsoft Word - manual.docx", "author": "Administrator"},
     ["Manual de Direito Administrativo", "Diogo Freitas do Amaral"]),
    ("livro.pdf", {"title": "Calculus", "author": "jdiogo"}, ["Calculus"]),
    ("scan0001.pdf", {"title": "MD7e_FM", "author": ""}, None),
    # Dois lados que podiam ser nomes e do mesmo tamanho: não se adivinha.
    ("Direito Civil - Menezes Cordeiro.pdf", {}, None),
    ("Discrete Mathematics and its Applications.pdf", {}, None),
    ("a.pdf", {"title": "Introdução à Programação", "author": "Ana Silva; Rui Costa"},
     ["Introdução à Programação", "Ana Silva, Rui Costa"]),
])
def test_work_parts(name: str, metadata: dict[str, str], expected: list[str] | None) -> None:
    assert work_parts(name, metadata) == expected
    assert title_parts(name, BOOKS, metadata, None) == expected


def test_types_without_a_rule_have_no_parts() -> None:
    assert title_parts("ficha1.pdf", VOCAB.get("document_types", "slides"), {}, None) is None
    assert title_parts("ficha1.pdf", None, {}, None) is None
