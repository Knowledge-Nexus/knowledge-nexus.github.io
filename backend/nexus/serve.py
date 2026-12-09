"""`nexus servir`: substitui o workflow do GitHub Actions por um processo local.

Vigia o ramo `main` do repositório de dados; quando a interface deposita algo (ou há
alterações locais), corre o pipeline e publica os índices, como o workflow faria.
"""

from __future__ import annotations

import errno
import hashlib
import logging
import os
import time
from collections.abc import Callable
from dataclasses import dataclass
from pathlib import Path

from nexus import FORMAT_VERSION
from nexus.datarepo.git import Git, GitError, RemoteBusy
from nexus.datarepo.store import DataRepo
from nexus.formats import migrate
from nexus.index.builder import builder_fingerprint
from nexus.public import PublishError, publish_public
from nexus.publish import process_and_publish

log = logging.getLogger(__name__)

# Código de saída quando há uma versão nova da aplicação: o `vigiar-deposito.bat` faz
# `git pull` e volta a arrancar (antes, o processo continuava com o código antigo até alguém
# o reiniciar à mão).
UPDATE_EXIT = 75
# De quanto em quanto tempo (segundos) se vê se a interface gravou algo (era 60, depois 30;
# com o `ls-remote` cada verificação é um pedido de poucos bytes, por isso pode ser frequente:
# um envio começa a ser tratado, em média, 5 s depois em vez de 15 s).
DEFAULT_INTERVAL = 10
# De quanto em quanto tempo (segundos) se vê se a aplicação tem uma versão nova.
UPDATE_EVERY = 600
# Quem arruma na interface grava vários commits seguidos (ex.: arrastar cadeiras): espera-se
# que o remoto fique este tempo sem mudanças antes de processar, até ao máximo indicado. Se
# ainda assim chegar outro commit a meio, nada se perde: o envio é recusado e processa-se de
# novo sobre o remoto (e a interface volta a aplicar as suas alterações sobre o último commit).
QUIET_SECONDS = 10
QUIET_MAX_WAIT = 180
# O que a interface grava e o pipeline não usa (as marcas de leitura de cada pessoa e o
# registo dos acessos temporários): commits só com isto não precisam de processamento.
PERSONAL_PREFIXES = ("anotacoes/",)
PERSONAL_FILES = ("acessos.yaml",)


# Itens do depósito por commit, como no Actions: num depósito grande (horas de OCR), o que
# já está tratado aparece na biblioteca sem esperar pelo resto.
BATCH_ITEMS = 10
# Material público (`publishing.public_repo`): publica-se como no Actions, mas só quando muda
# alguma coisa que o pode mudar, e no máximo de 5 em 5 minutos (gera o site inteiro). Depois
# de uma falha (ex.: sem NEXUS_PUBLICO_TOKEN), espera meia hora antes de tentar de novo.
PUBLIC_EVERY = 300
PUBLIC_RETRY = 1800
PUBLIC_PATHS = ("documentos", "catalogo", "utilizadores", "texto", "gerado", "nexus.yaml")
PUBLIC_STATE = "nexus-publico"  # em .git/: a última versão publicada (nunca vai para o GitHub)


def only_personal(paths: list[str]) -> bool:
    """Todos os ficheiros alterados são pessoais (ver `PERSONAL_PREFIXES`)."""
    return bool(paths) and all(
        p in PERSONAL_FILES or p.startswith(PERSONAL_PREFIXES) for p in paths)


def remote_has_news(git: Git, remote: str, branch: str) -> bool:
    """Diz se o remoto tem commits que ainda não estão cá. Primeiro só pergunta qual é o
    último commit do ramo (`ls-remote`, uma resposta de poucos bytes); o fetch só acontece
    quando ele mudou. Assim, verificar de 30 em 30 segundos (ou menos) quase não custa nada."""
    listed = git.run("ls-remote", remote, f"refs/heads/{branch}", check=False).split()
    known = git.run("rev-parse", "-q", "--verify", f"refs/remotes/{remote}/{branch}",
                    check=False).strip()
    if not listed or listed[0] != known:
        git.run("fetch", "-q", remote, branch)
    count = git.run("rev-list", "--count", f"HEAD..{remote}/{branch}", check=False)
    return count.strip().isdigit() and int(count) > 0


def wait_until_quiet(git: Git, remote: str, branch: str,
                     sleep: Callable[[float], None] = time.sleep,
                     now: Callable[[], float] = time.time) -> None:
    """Espera que o remoto fique `QUIET_SECONDS` sem commits novos (no máximo
    `QUIET_MAX_WAIT`): processar a meio de uma série de alterações era trabalho deitado fora,
    e o envio seria recusado pela alteração seguinte."""
    waited = 0.0
    while waited < QUIET_MAX_WAIT:
        stamp = git.run("log", "-1", "--format=%ct", f"{remote}/{branch}", check=False).strip()
        age = now() - int(stamp) if stamp.isdigit() else QUIET_SECONDS
        if age >= QUIET_SECONDS:
            return
        pause = min(QUIET_SECONDS - age + 1, QUIET_MAX_WAIT - waited)
        sleep(pause)
        waited += pause
        git.run("fetch", "-q", remote, branch)


def serve_once(root: Path, remote: str = "origin", branch: str = "main",
               force: bool = False, sleep: Callable[[float], None] = time.sleep) -> bool:
    """Um ciclo. Devolve True se processou."""
    git = Git(root)
    news = remote_has_news(git, remote, branch)
    if not (news or force):
        return False
    if news:
        wait_until_quiet(git, remote, branch, sleep)
        changed = git.run("diff", "--name-only", f"HEAD...{remote}/{branch}",
                          check=False).split()
        git.run("pull", "--rebase", "-q", remote, branch)
        if not force and only_personal(changed):
            log.debug("só marcas de leitura ou acessos: nada a processar")
            return False
    # Uma versão nova da aplicação pode trazer um formato novo dos ficheiros (o Actions corria
    # `nexus migrar` antes de processar).
    applied = migrate(root)
    if applied:
        log.info("formato dos ficheiros actualizado para a versão %d", FORMAT_VERSION)
    while True:
        # O resultado já vem processado: o push não deve pôr o Actions a fazê-lo outra vez.
        result = process_and_publish(root, push=True, remote=remote, branch=branch,
                                     skip_ci=True, max_attempts=5, max_items=BATCH_ITEMS)
        for line in result.report.summary():
            log.info(line)
        for note in result.notes:
            log.info(note)
        if not result.report.remaining_items:
            return True
        log.info("a continuar com o resto do depósito")


def public_key(git: Git) -> str:
    """Muda quando muda alguma coisa de que o material público depende (documentos, catálogo,
    escolhas de visibilidade, texto, definições) ou o código que constrói os índices."""
    # `ls-tree` omite o que ainda não existe (ex.: `gerado/`); o `rev-parse` parava no primeiro
    # caminho em falta e deixava de contar os seguintes.
    trees = git.run("ls-tree", "HEAD", "--", *PUBLIC_PATHS, check=False)
    code = f"{builder_fingerprint()}/{FORMAT_VERSION}"
    return hashlib.sha256(f"{code}\n{trees}".encode()).hexdigest()


@dataclass
class PublicState:
    next_try: float = 0.0
    warned: str = ""


def publish_public_if_due(root: Path, state: PublicState,
                          now: Callable[[], float] = time.time) -> bool:
    """Publica o material público se mudou e já passou o intervalo. Devolve True se tentou."""
    try:
        target = DataRepo(root).settings.publishing.public_repo
    except Exception:  # definições ilegíveis: o ciclo de processamento já avisa
        return False
    if not target:
        return False
    git = Git(root)
    stamp = Path(git.run("rev-parse", "--absolute-git-dir").strip()) / PUBLIC_STATE
    key = public_key(git)
    if stamp.exists() and stamp.read_text(encoding="utf-8").strip() == key:
        return False
    if now() < state.next_try:
        return False
    state.next_try = now() + PUBLIC_EVERY
    try:
        result = publish_public(root, token=os.environ.get("NEXUS_PUBLICO_TOKEN") or None)
    except (PublishError, GitError) as exc:
        state.next_try = now() + PUBLIC_RETRY
        if state.warned != key:
            state.warned = key
            log.warning("o material público ficou por publicar em %s (tenta-se de novo daqui "
                        "a meia hora): %s", target, exc)
        return True
    if result.published:
        log.info("material público publicado em %s (%d documentos)", target, result.documents)
    stamp.write_text(key, encoding="utf-8")
    return True


def app_checkout() -> Path | None:
    """A cópia git da aplicação de onde o `nexus` corre (None se foi instalado de outra forma)."""
    for parent in Path(__file__).resolve().parents:
        if (parent / ".git").exists() and (parent / "pyproject.toml").exists():
            return parent
    return None


def app_has_update(checkout: Path) -> bool:
    """O remoto da aplicação tem commits novos que um `git pull` traz sem conflitos."""
    git = Git(checkout)
    if git.run("status", "--porcelain", "--untracked-files=no", check=False).strip():
        return False  # alterações locais: o pull podia falhar e reiniciava sem fim
    branch = git.run("rev-parse", "--abbrev-ref", "HEAD", check=False).strip()
    if not branch or branch == "HEAD":
        return False
    return remote_has_news(git, "origin", branch)


# Sem rede (no WSL, quase sempre o DNS depois de suspender o PC ou mudar de rede): o git não
# chega ao GitHub. Diz-se uma vez o que fazer, em vez de repetir o erro do git a cada ciclo.
_OFFLINE_MARKS = ("Could not resolve host", "Temporary failure in name resolution",
                  "Failed to connect to", "Network is unreachable")
OFFLINE_REMINDER_EVERY = 10
# ... mas nunca mais do que um lembrete de 5 em 5 minutos.
OFFLINE_REMINDER_SECONDS = 300


def is_offline(exc: GitError) -> bool:
    return any(mark in str(exc) for mark in _OFFLINE_MARKS)


# O Linux deixou de conseguir ler o próprio disco (`OSError` EIO, «Input/output error», ao
# arrancar o git ou ao ler um ficheiro): no WSL, depois de o Windows suspender ou hibernar, ou
# com o disco C: cheio. Por dentro não se resolve: o servir sai com `BROKEN_EXIT` e o
# `vigiar-deposito.bat` reinicia o WSL (`wsl --shutdown`) e volta a arrancá-lo.
BROKEN_EXIT = 76
# Ciclos seguidos com o erro antes de desistir (um soluço isolado não reinicia nada).
BROKEN_AFTER = 3


class EnvironmentBroken(RuntimeError):
    """O sistema onde o servir corre já não lê o disco: é preciso reiniciá-lo."""


def is_broken(exc: BaseException) -> bool:
    return isinstance(exc, OSError) and exc.errno == errno.EIO


def serve(root: Path, interval: int = DEFAULT_INTERVAL, once: bool = False,
          sleep: Callable[[float], None] = time.sleep,
          has_update: Callable[[], bool] | None = None) -> bool:
    """Corre até ser interrompido. Processa logo no arranque (apanha o que ficou por fazer).
    Devolve True quando pára porque a aplicação tem uma versão nova (`UPDATE_EXIT`); levanta
    `EnvironmentBroken` quando o sistema deixa de ler o disco (`BROKEN_EXIT`)."""
    if has_update is None:
        checkout = app_checkout()
        has_update = (lambda: app_has_update(checkout)) if checkout else (lambda: False)
    every = max(1, UPDATE_EVERY // max(interval, 1))
    remind = max(OFFLINE_REMINDER_EVERY, OFFLINE_REMINDER_SECONDS // max(interval, 1))
    force = True
    cycle = 0
    offline = 0
    broken = 0
    # O mesmo erro inesperado em todos os ciclos: o detalhe (traceback) só da primeira vez.
    repeated: tuple[str, int] = ("", 0)
    public = PublicState()
    while True:
        try:
            serve_once(root, force=force, sleep=sleep)
            force = False
            broken = 0
            repeated = ("", 0)
            if offline:
                log.info("ligação ao GitHub de volta")
                offline = 0
            publish_public_if_due(root, public)
        except RemoteBusy as exc:
            log.info("%s", exc)
        except GitError as exc:
            if not is_offline(exc):
                log.error("falhou, tenta de novo no próximo ciclo: %s", exc)
            elif offline == 0:
                log.error(
                    "sem ligação ao GitHub: este computador não encontra o github.com (DNS ou "
                    "rede). No WSL: no PowerShell do Windows, corre `wsl --shutdown` e abre o "
                    ".bat de novo; para não voltar a acontecer, docs/configuracao.md, 4.1. "
                    "Continua a tentar de %d em %d s.", interval, interval)
            elif offline % remind == 0:
                log.warning("ainda sem ligação ao GitHub (%d tentativas)", offline + 1)
            if is_offline(exc):
                offline += 1
        except Exception as exc:
            if is_broken(exc):
                broken += 1
                if broken >= BROKEN_AFTER:
                    log.error(
                        "este sistema deixou de conseguir ler o disco (Input/output error) e "
                        "por dentro não se resolve. No WSL acontece depois de o Windows "
                        "suspender ou hibernar, ou com o disco C: cheio: o .bat reinicia o WSL "
                        "e volta a vigiar. Se voltar a acontecer, vê o espaço livre no C: "
                        "(docs/configuracao.md, 4.1).")
                    raise EnvironmentBroken(str(exc)) from exc
                log.warning("erro ao ler o disco (%s); tenta de novo daqui a %d s", exc,
                            interval)
            else:
                key = f"{type(exc).__name__}: {exc}"
                count = repeated[1] + 1 if repeated[0] == key else 1
                repeated = (key, count)
                if count == 1:
                    log.exception("erro inesperado, tenta de novo no próximo ciclo")
                elif count % remind == 0:
                    log.error("o mesmo erro outra vez (%d vezes seguidas): %s", count, key)
        if once:
            return False
        cycle += 1
        if cycle % every == 0:
            try:
                if has_update():
                    log.info("há uma versão nova do Knowledge Nexus: a reiniciar para a usar")
                    return True
            except GitError as exc:
                log.warning("não deu para ver se há uma versão nova: %s", exc)
            except OSError as exc:
                # O mesmo disco que deixou de responder, aqui fora do ciclo (o processo
                # morria com «Bus error» antes de o .bat poder reiniciar o WSL).
                if not is_broken(exc):
                    raise
                log.error("este sistema deixou de conseguir ler o disco (Input/output "
                          "error): o .bat reinicia o WSL e volta a vigiar.")
                raise EnvironmentBroken(str(exc)) from exc
        sleep(interval)
