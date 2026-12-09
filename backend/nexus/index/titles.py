"""Partes do título de um documento nas listas, segundo a regra do tipo (`title` no
vocabulário). Vão para o índice (`documents.title_parts`) e a interface junta-as com « · ».

- Folhas numeradas ("Ficha 3 · Prática Laboratorial"): o número vem logo a seguir a uma das
  palavras da regra no nome do ficheiro ("ficha3tp", "FT 2"). Um número que é o ano lectivo
  do documento ("fichaPL26" em 2026/2027) não é o número da ficha. As variantes que o nome
  tiver ("PL") juntam-se por ordem.
- Obras (livros): "título · autores", dos metadados do PDF quando fazem sentido; senão, do
  nome do ficheiro ("Título - Autor").

Sem nada que encaixe, não há partes e a interface mostra o nome do ficheiro, como antes.
"""

from __future__ import annotations

import re
from collections.abc import Mapping
from pathlib import PurePosixPath

from nexus.domain.text import normalize
from nexus.domain.vocab import Term, TitleRule
from nexus.pipeline.classify.proposals import first_names

# Até quantas palavras depois de "ficha" se procura o número ("ficha de trabalho 3").
NUMBER_REACH = 3
# Sem ano lectivo, um número a partir daqui é mais provável ser o ano ("ficha 25").
YEARISH_FROM = 20


def _stem(name: str) -> str:
    return PurePosixPath(name.rsplit("/", 1)[-1]).stem


def _years(academic_year: str | None) -> set[str]:
    years: set[str] = set()
    for part in (academic_year or "").split("-"):
        if len(part) == 4 and part.isdigit():
            years |= {part, part[2:]}
    return years


def _has_phrase(tokens: list[str], phrase: list[str]) -> bool:
    size = len(phrase)
    return size > 0 and any(tokens[i:i + size] == phrase for i in range(len(tokens) - size + 1))


def sheet_parts(name: str, rule: TitleRule, academic_year: str | None) -> list[str] | None:
    """["Ficha 3", "Prática Laboratorial"], ou None se o nome não falar de uma ficha."""
    tokens = normalize(_stem(name)).split()
    words = {normalize(w) for w in rule.words}
    start = next((i for i, token in enumerate(tokens) if token in words), None)
    if start is None:
        return None
    years = _years(academic_year)
    number: int | None = None
    for token in tokens[start + 1:start + 1 + NUMBER_REACH]:
        if not token.isdigit():
            continue
        is_year = token in years or len(token) > 2 or (not years and int(token) >= YEARISH_FROM)
        if not is_year:
            number = int(token)
        break
    variants = [v.label() for v in rule.variants
                if v.label() and any(_has_phrase(tokens, normalize(w).split()) for w in v.words)]
    if number is None and not variants:
        return None
    noun = rule.noun_label()
    return [f"{noun} {number}" if number is not None else noun, *variants]


# --- obras -------------------------------------------------------------------------------

_FILE_EXT = re.compile(r"\.(pdf|docx?|pptx?|xlsx?|odt|rtf|tex|dvi|indd|qxd|ps|txt)\b", re.I)
_JUNK_TITLE = re.compile(
    r"^(untitled|sem titulo|document ?\d*|documento ?\d*|slide ?\d*|diapositivo ?\d*|"
    r"img ?\d*|scan.*|pdf)$|microsoft (word|powerpoint)|powerpoint presentation|"
    r"apresentacao do powerpoint|camscanner")
_JUNK_AUTHOR_WORDS = {
    "administrator", "administrador", "admin", "user", "utilizador", "usuario", "owner",
    "windows", "unknown", "desconhecido", "autor", "author", "adobe", "microsoft", "acrobat",
    "latex", "pdftex", "scanner", "canon", "xerox", "ricoh", "epson", "konica", "hp", "dell",
    "lenovo", "asus", "acer", "pc",
}
_SPLIT = re.compile(r"\s+[-–—]\s+")
_TRAILING_NOTE = re.compile(r"\s*[(\[][^)\]]*[)\]]\s*$")
_INITIAL = re.compile(r"^(?:[A-ZÀ-Þ]\.)+[A-ZÀ-Þ]?$")
_PARTICLES = {"de", "da", "do", "das", "dos", "van", "von", "der", "den", "del", "di", "du",
              "la", "le", "y", "e"}
_NAME_SEPARATORS = re.compile(r"\s*(?:,|;|&|\band\b|\be\b)\s*")


def _plausible_title(text: str) -> bool:
    text = text.strip()
    if len(text) < 4 or sum(ch.isalpha() for ch in text) < 3 or _FILE_EXT.search(text):
        return False
    if " " not in text and re.search(r"[_\d]", text):
        return False  # um identificador ("MD7e_FM"), não um título
    return not _JUNK_TITLE.search(normalize(text))


def _plausible_author(text: str) -> bool:
    text = text.strip()
    if not 3 <= len(text) <= 200 or re.search(r"[\d@]", text):
        return False
    if not any(ch.isupper() for ch in text):
        return False  # um login ("jdiogo"), não um nome
    return not set(normalize(text).split()) & _JUNK_AUTHOR_WORDS


_TRAILING_DOT = re.compile(r"(?<=[^\W\d_]{2})\.$")  # "Título." perde o ponto; "K.H." não


def _clean(part: str) -> str:
    part = part.strip(" -_")
    while _TRAILING_NOTE.search(part):
        part = _TRAILING_NOTE.sub("", part).strip(" -_")
    return _TRAILING_DOT.sub("", " ".join(part.split()))


def _author_strength(part: str) -> int:
    """0: não parece uma lista de autores; 1: tem a forma de nomes; 2: tem um nome próprio
    conhecido ou iniciais ("K. H. Rosen", "Rosen, K.")."""
    if not part or re.search(r"\d", part):
        return 0
    strong = False
    for chunk in filter(None, _NAME_SEPARATORS.split(part)):
        words = chunk.split()
        if not 1 <= len(words) <= 5:
            return 0
        for word in words:
            if word.lower() in _PARTICLES:
                continue
            if _INITIAL.match(word):
                strong = True
            elif not word[0].isupper():
                return 0
        if normalize(words[0]) in first_names():
            strong = True
    return 2 if strong else 1


def _from_file_name(name: str) -> tuple[str | None, str | None]:
    """("Título", "Autor") de "Título - Autor" (ou "Autor - Título"); sem separador ou sem
    um lado que pareça autor, nada."""
    parts = [_clean(p) for p in _SPLIT.split(_stem(name).replace("_", " "))]
    parts = [p for p in parts if sum(ch.isalpha() for ch in p) >= 3]
    if len(parts) < 2:
        return None, None
    strengths = [_author_strength(p) for p in parts]
    best = max(strengths)
    if best == 0:
        return None, None
    candidates = [i for i, s in enumerate(strengths) if s == best]
    if len(candidates) > 1:
        # Dois lados com forma de nome: o autor é o mais curto, se o outro for bem mais longo.
        by_size = sorted(candidates, key=lambda i: len(parts[i].split()))
        short, long_ = by_size[0], by_size[-1]
        if len(parts[long_].split()) < 2 * len(parts[short].split()):
            return None, None
        author = short
    else:
        author = candidates[0]
    others = [p for i, p in enumerate(parts) if i != author]
    title = max(others, key=len)
    return title, parts[author]


def _authors(text: str) -> str:
    return ", ".join(a.strip() for a in text.split(";") if a.strip())


def work_parts(name: str, metadata: Mapping[str, str]) -> list[str] | None:
    """["Discrete Mathematics and Its Applications", "Kenneth H. Rosen"], ou None."""
    meta_title = metadata.get("title", "")
    meta_author = metadata.get("author", "")
    file_title, file_author = _from_file_name(name)
    title = " ".join(meta_title.split()) if _plausible_title(meta_title) else file_title
    if not title:
        return None
    author = _authors(meta_author) if _plausible_author(meta_author) else file_author
    return [title, author] if author else [title]


def title_parts(name: str, term: Term | None, metadata: Mapping[str, str],
                academic_year: str | None) -> list[str] | None:
    """As partes do título pela regra do tipo do documento (None: sem regra ou nada que
    encaixe)."""
    rule = term.title if term else None
    if rule is None:
        return None
    if rule.work:
        return work_parts(name, metadata)
    if rule.words:
        return sheet_parts(name, rule, academic_year)
    return None
