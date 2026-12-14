# Knowledge Nexus: plataforma de estudo (repositório da aplicação)

Plataforma web que reúne o material de estudo de cursos do ensino superior. A peça
central é o **depósito**: o utilizador envia tudo sem organizar, e o sistema identifica,
deduplica, extrai, classifica e arruma cada ficheiro. As fases seguintes geram material
de estudo a partir daí. Mantém este ficheiro actualizado sempre que mudares arquitectura,
convenções ou comandos.

## Arquitectura ("só GitHub", decisão da fase 1)

- **Este repositório é PÚBLICO** e só tem código e exemplos fictícios. O GitHub Pages
  publica `frontend/` em https://knowledge-nexus.github.io.
- **Os dados vivem num repositório PRIVADO do utilizador** (ex.: `Knowledge-Nexus/estudo-dados`),
  criado com `nexus scaffold` ou pelo assistente da interface.
- **O pipeline corre no GitHub Actions do repositório de dados.** O workflow
  `.github/workflows/nexus.yml` dele chama o reutilizável `.github/workflows/pipeline.yml`
  daqui. Também pode correr localmente ou numa sessão do Claude Code.
- **Material público (opcional):** o que o dono marca como público (por cadeira ou por
  documento) é publicado por `nexus publicar` num repositório PÚBLICO à parte
  (`publishing.public_repo`, ex.: `estudo-publico`), servido pelo Pages em `/<nome>/` e
  lido pela interface em `#/publico` sem token (`data/public.ts`). Ordem da visibilidade:
  documento → tipo na cadeira (`sharing.types["<cadeira>::<tipo>"]`) → cadeira → privado. Um só commit,
  reescrito a cada vez; sem nada pessoal. Código: `nexus/public.py`, `domain/visibility.py`.
- **A interface fala directamente com a API do GitHub**, com um token fine-grained que fica
  só no browser.
  - **Leitura:** índices SQLite do ramo `indices`, lidos com SQLite em WebAssembly: `meta.db`
    e a pesquisa em partes (`pesquisa-00…0f.db.gz`, por SHA-256 do documento, cada uma muito
    abaixo dos 100 MB do GitHub; texto guardado uma vez em `pages`, índice FTS5 com conteúdo
    externo; sem datas, por isso uma parte que não mudou não volta a ser enviada nem
    descarregada; `write_search_shards` dobra as partes se uma passar dos 90 MB e, com a
    cache do motor (`<cache>/pesquisa/`, chave `shard_key`: as páginas, o código e o SQLite),
    copia as partes que não mudaram em vez de as refazer).
  - **Escrita:** commits (depósito, correcções e pedidos de catálogo).
  - **Ficheiros grandes (> 10 MB):** a API recusa blobs grandes, por isso a interface e o
    `nexus vigiar` enviam-nos em partes (`*.nexus-part-NNNN` + `*.nexus-parts.yaml`) e o
    motor junta-as e confirma o SHA-256 (`Pipeline._intake_parts`). Limite final: 95 MB.
  - **Muitos ficheiros (≥ 20):** a API limita os pedidos que criam conteúdo (~80/min,
    500/hora), por isso a interface envia-os em lotes zip (`_lote-NNN.nexus-lote.zip`,
    em partes se preciso; `buildLotes` em `data/source.ts`) e o motor abre-os antes de
    tudo, como se tivessem vindo um a um (`pipeline/lotes.py`). O cliente da API volta a
    tentar em falhas de rede, limites de ritmo e erros 5xx.
- **Originais no Cloudflare R2 (opcional):** com `storage.backend: r2`, os originais novos vão
  para o R2 (`storage/r2.py`, `HybridBlobStore`: lê do git ou do R2, grava no R2); a interface
  descarrega-os pelo Worker (`worker/`), que valida o token do GitHub no repositório privado.
  Credenciais `NEXUS_R2_*` só no ambiente (segredos no Actions); o cliente só é criado quando
  é preciso. Sem elas (`BlobStore.unavailable()`), os ficheiros novos esperam no depósito em
  vez de irem para `_erros/` (`StorageUnavailable`), e o que lá foi parar por isso volta ao
  depósito (`Pipeline._retry_failures`, que também devolve os que o dono pede nas
  notificações). Migração: `nexus migrar-blobs`.
- **Processamento: Actions ou local.** A quota de minutos do Actions num repositório privado
  esgota-se com OCR de depósitos grandes. `nexus servir` processa no computador do dono e
  marca os seus commits com `[skip ci]`; a variável `NEXUS_PROCESSAMENTO=local` no repositório
  de dados desliga o job (`if:` no `nexus.yml`). Sem nada no depósito, o workflow não instala
  o OCR e só publica os índices se estiverem desactualizados. Quando a aplicação tem commits
  novos, o `nexus servir` sai com o código 75 (`UPDATE_EXIT`) e o `vigiar-deposito.bat` faz
  `git pull` e volta a arrancá-lo. Se o Linux deixar de ler o disco (`OSError` EIO 3 ciclos
  seguidos, `is_broken`), sai com 76 (`BROKEN_EXIT`) e o `.bat` faz `wsl --shutdown` e volta a
  arrancar (também com 135, «Bus error», o mesmo problema; até 4 vezes seguidas); um erro
  inesperado repetido só mostra o traceback da primeira vez. O `.bat` corre `scripts/vigiar-deposito.sh` a partir da sua
  própria pasta (`wsl --cd … --exec`: sem `--exec`, a shell por defeito do WSL expandia os `$`
  do comando antes do tempo) (qualquer PC e pasta; uma cópia solta usa `~/nexus`): dados em `NEXUS_DADOS`,
  `~/dados` ou `../estudo-dados` (senão oferece clonar), ambiente uv em
  `~/.cache/knowledge-nexus/venv` (`uv run --frozen`), `core.autocrlf` e `safe.directory` numa
  pasta do Windows; `.gitattributes` mantém os `.sh` em LF. Antes de processar, espera que o remoto fique 10 s sem
  commits (`wait_until_quiet`: quem arruma na interface grava vários seguidos); um envio
  recusado porque o remoto mudou entretanto não é erro (`RemoteBusy`, uma linha no registo).
  Commits só com marcas de leitura (`anotacoes/`) ou `acessos.yaml` não são processados
  (`only_personal`); o workflow também não corre por eles (só os `paths` do pipeline, que
  incluem `gerado/`; a interface usa os mesmos em `lib/processing.ts`, e um teste confirma).
  Verifica de 10 em 10 s (`DEFAULT_INTERVAL`): `remote_has_news` pergunta primeiro o último
  commit com `git ls-remote` e só faz fetch quando mudou.
  Faz o mesmo que o Actions: `migrate()` antes de processar, depósitos aos bocados
  (`BATCH_ITEMS` = 10 por commit) e o material público (`publish_public_if_due`: só quando
  mudam `documentos`, `catalogo`, `utilizadores`, `texto`, `gerado` ou o `nexus.yaml`
  (`public_key`, com `git ls-tree`, que ignora o que ainda não existe; guardada em
  `.git/nexus-publico`), no máximo de 5 em 5 min, com `NEXUS_PUBLICO_TOKEN`; uma
  falha espera 30 min e não pára o ciclo).
- **Raspberry Pi (ou outro Linux com systemd):** `scripts/raspberry-pi/instalar.sh`
  (`--verificar` só diagnostica; `--desinstalar`) instala o `nexus servir` como serviço
  `knowledge-nexus` à parte do resto da máquina: utilizador `nexus`, `/home/nexus/nexus` e
  `/home/nexus/dados` (clone `--filter=blob:none`), chave de deploy com escrita só para o
  repositório de dados, credenciais em `/etc/knowledge-nexus/ambiente` (600), `Nice=15`,
  `IOSchedulingClass=idle`, `CPUWeight=20`, `MemoryHigh` 60 %, `TMPDIR` no disco e
  `NEXUS_OCR_WORKERS` (1 ou 2) a limitar o OCR em paralelo (`ocr_workers` em
  `extract/pdf.py`). Sai com 75 → o systemd volta a arrancá-lo e o `ExecStartPre` faz
  `git pull` da aplicação. Precisa de 64 bits (o PyMuPDF não tem versão para armv7).
- **Contas (opcional, no mesmo Worker do R2):** `worker/src/accounts.js` (D1: `users`,
  `sessions`, `invites`, `tickets`, `attempts`, `marks`; migrações em `worker/migrations/`).
  Email e palavra-passe (PBKDF2) ou Google (OIDC, opcional); sessão `nxs_…` (só o SHA-256 na
  D1). Níveis (`worker/src/ranks.js` e `frontend/src/lib/ranks.ts`, cada um com tudo o do
  anterior): `none` (à espera), `viewer` Observador (sem descarregar: sem botões e com marca
  de água, `components/Watermark.tsx`), `reader` Leitor, `contributor` Colaborador (só
  `deposito/<dono>/` e as próprias resoluções, `anotacoes/programar/<doc>/conta-<id>.json`,
  `ownPractice`), `organizer` Organizador (sem `utilizadores/` nem linhas `visibility:`
  nos documentos), `editor` Editor, `manager` Gestor (o mesmo no repositório e ainda gere as
  contas pelas rotas `/contas/admin/*` com a sessão: até Editor, sem os códigos de acesso, sem
  dar Gestor nem mexer noutros Gestores, `managerLimits`); com `status` e prazo (`until`);
  `effectiveRole`. Nenhum grava `nexus.yaml`, `acessos.yaml`, `.github/`, `.claude/` nem
  `originais/`. Quem entra com
  conta usa o mesmo `GitHubClient` com base `<Worker>/gh` (`worker/src/proxy.js`): só o
  repositório de dados e só os pedidos da interface; antes de o ramo avançar, `checkCommit`
  confirma (comparação do GitHub com o pai, um só pai = HEAD, sem `force`, só `main`) que o
  commit cabe no nível; o Worker acrescenta `Feito por: <nome> (conta <email>)` a cada commit.
  Na interface, `Capabilities` (`download`, `upload`, `organize`, `visibility`, `verify`,
  `configure`)
  vêm de `GitHubDataSource.capabilities` e chegam aos componentes por `useApp().can`. A credencial do
  GitHub é uma GitHub App (`worker/src/github.js`, JWT RS256, chave PKCS#1) ou `GITHUB_TOKEN`.
  O dono gere tudo com o token dele (`/contas/admin/*`: o login tem de ser o `owner` do
  `nexus.yaml` e o token não pode estar no `acessos.yaml`); os Gestores, as contas (acima). Interface: `data/accounts.ts`,
  `features/entry/` (página de entrada com popups, `connect.ts`), `AccountsManager` na
  Administração (o dono) ou nas Definições (os Gestores). Os códigos `KN1-…` continuam iguais. Testes: `node --test worker/test/*.test.mjs`
  (D1 em `node:sqlite`) e o E2E corre o Worker verdadeiro (`routeWorker`).
- **Estado do processamento (canto inferior esquerdo, `features/status/PipelineStatus.tsx`):**
  além dos runs do Actions, a interface compara de 20 em 20 s (e ao voltar ao separador) o
  último commit com o `built_from` dos índices (`GitHubDataSource.lag`: API de comparação,
  resposta guardada por par de commits; o Worker deixa passar `/compare/A...B`). Com
  alterações que o processamento trata, ou itens do depósito por tratar (`deposit` no
  manifest), mostra «A processar…» e lê o manifest de 10 em 10 s; 20 min sem progresso dá o
  aviso «Há alterações à espera de processamento» (`STALLED_AFTER_MS`).
- **Notificações (só o dono, `can.configure`; `features/status/Notifications.tsx`):** o sino
  ao lado do estado mostra, pelo nome, os ficheiros que não foi possível guardar (`_erros/`),
  os que estão parados no depósito (e porquê) e os pedidos de catálogo recusados, a partir
  do `deposit` do manifest (`nexus/index/deposit.py`; `RunReport.deferred` dá as razões).
  «Tentar de novo» (`DataSource.retryFailed`) acrescenta `repetir:` ao `.log` e o motor
  devolve o item ao depósito (`Pipeline._retry_failures`). `components/Modal.tsx` abre-se num
  portal no `<body>`, para não herdar os estilos de onde é aberto (a barra lateral).
- **Arquivos:** o formato vem do conteúdo (`archive_format` em `pipeline/unpack.py`). Os de
  `archives.keep_whole` (o `.rar`, em `config/predefinicoes.yaml` e `KEEP_WHOLE_EXTS` em
  `lib/processing.ts`, com um teste) guardam-se inteiros, com a listagem; no envio, «Extrair
  os ficheiros dos .rar» (desmarcado por defeito) grava `.nexus-opcoes.yaml` com
  `open_archives: true` na pasta do lote (`OPTIONS_FILE`, sai com o lote). Com mais de
  `max_entries` ficheiros, guarda-se inteiro em vez de dar erro (`TooManyEntries`).
- **Fonte de verdade: ficheiros YAML/Markdown no repositório de dados.** As bases SQLite
  são derivadas e reconstruídas a cada execução.
- **Fase 5 (outros utilizadores):** backend próprio. Pontos de troca preparados:
  - `DataSource` no frontend;
  - `BlobStore` e `SearchBackend` no Python;
  - esquema SQLAlchemy com baseline Alembic.

Detalhes: `docs/arquitectura.md`, `docs/repo-dados.md`, `docs/modelo-dados.md`,
`docs/decisoes.md`, `docs/configuracao.md`.

## Regras que nunca se quebram

1. **Nunca pôr material real neste repositório.** As amostras de teste são fictícias e
   geradas em tempo de execução (`tests/amostras/gerar.py`). Há uma guarda para isso:
   `scripts/guarda-binarios.sh`.
2. **O repositório de dados tem de ser privado.** A interface, o `nexus vigiar` e o
   workflow recusam repositórios públicos. A fronteira de segurança é o repositório.
   **Só sai dele o que o dono marcou como público** (nunca por defeito, nunca pelo
   pipeline ou pela IA), e só para o repositório público configurado.
3. **Os originais (`originais/`) nunca são alterados nem apagados.** O que é derivado
   (`texto/`, índices, versões PDF) pode ser regenerado.
4. **O pipeline é idempotente.** Correr duas vezes sobre o mesmo estado não produz
   diferenças: a escrita é determinística e só acontece se o conteúdo mudar, e as datas
   só mudam nas transições de estado.
   Nada pode depender da ordem de um `set`/`frozenset` (muda com a semente de hash de cada
   processo: os empates desempatam por slug) nem de escolhas que mudam a meio da execução
   (o principal de um conjunto mantém-se enquanto estiver arrumado).
5. **Deduplicação por SHA-256.** O mesmo conteúdo é guardado uma vez, mas cada
   utilizador tem a sua cópia lógica (`documentos/<id>.yaml`). Os quase-duplicados são
   marcados, nunca descartados.
6. **Nunca arrumar à sorte.** Com confiança abaixo do limiar, o documento vai para
   "A rever", com justificação (códigos i18n) e alternativas.
   Única excepção, se o dono a escolher (`file_uncertain_type`): com a cadeira certa, o tipo
   em dúvida não prende o documento, que fica marcado «tipo por confirmar».
7. **O pipeline nunca sobrepõe campos definidos pelo utilizador** (`method: user`) nem
   pela IA (`ai:*`).
8. **Tudo o que a IA gera fica marcado** (`ai:<agente>`) e liga à fonte (sha256 + página).
9. **Nada sobre cursos fica fixo no código.** Instituições, cursos, cadeiras, tipos de
   documento, avaliações e épocas são dados (`config/vocabularios.yaml` e `catalogo/`).
   O código só usa atributos dos termos (`is_assessment`, `role`, `extensions`…), nunca slugs.
10. **O modo tutor é o comportamento por defeito** nas ferramentas de estudo.

## Estrutura

```
backend/nexus/     motor Python (pacote `nexus`, CLI `nexus`)
  domain/          registos Pydantic (extra="allow"), normalização de texto
  datarepo/        layout do repo de dados, YAML determinístico, catálogo, git
  pipeline/        intake → unpack → extract/ → classify/ → filing → run.py (reconciliação)
  index/           schema.py (SQLAlchemy), builder, search.py (FTS5), alembic/
  scaffold/        template do repositório de dados (workflow, skills, hook, CLAUDE.md)
  github/          cliente da API + `nexus vigiar`
  publish.py       processar + commit + push seguro + ramo indices
config/            predefinicoes.yaml, vocabularios.yaml, catalogo/exemplo.yaml, i18n/
frontend/src/      data/ (DataSource, github/, sqlite/), features/, components/, i18n/
tests/             backend/, contrato/ (Python↔TS), e2e/ (gerador), amostras/
docs/              arquitectura, modelo de dados, repositório de dados, decisões, configuração
```

## Comandos

| Objectivo | Comando |
|---|---|
| Instalar | `uv sync --python 3.12` e `pnpm -C frontend install` |
| Interface local (+ watcher opcional) | `./iniciar` |
| Tudo (lint, tipos, testes) | `./iniciar verificar` |
| Backend | `uv run ruff check . && uv run mypy && uv run pytest -q` |
| Frontend | `pnpm -C frontend lint && pnpm -C frontend typecheck && pnpm -C frontend test` |
| Worker (R2 e contas) | `node --test worker/test/*.test.mjs`; publicar: `cd worker && npx wrangler deploy` |
| Índice de contrato | `uv run python tests/contrato/gerar_indice.py frontend/test-fixtures/contrato` |
| E2E | `uv run python tests/e2e/gerar_repo.py frontend/test-fixtures/e2e/repo.json && pnpm -C frontend e2e` |
| E2E neste contentor | prefixar com `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium` (o teste do Java só corre com `E2E_CHEERPJ=1` e, aqui, `PW_PROXY=$HTTPS_PROXY`) |
| Ferramentas de sistema | `uv run nexus verificar` |
| Repositório de dados novo | `uv run nexus scaffold <pasta> --dono <login>` |
| Pipeline local | `uv run nexus processar --repo <pasta> [--sem-push]` |
| Processar sozinho (sem Actions) | `uv run nexus servir --repo <pasta> [--intervalo 10]` |
| Processar num Raspberry Pi | `bash scripts/raspberry-pi/instalar.sh [--verificar]` (como root) |
| Publicar índices (só se desactualizados) | `uv run nexus publicar-indices --repo <pasta> [--forcar]` |
| Pesquisa local | `uv run nexus pesquisar "consulta" --repo <pasta>` |
| Exportar árvore | `uv run nexus exportar-arvore <destino> --repo <pasta>` |
| Visibilidade | `uv run nexus visibilidade cadeira <inst>/<cadeira> publico\|privado --repo <pasta>` |
| Visibilidade de um tipo | `uv run nexus visibilidade tipo <inst>/<cadeira> <tipo> publico\|privado\|cadeira --repo <pasta>` |
| Publicar o material público | `NEXUS_PUBLICO_TOKEN=… uv run nexus publicar --repo <pasta>` |
| Banco de perguntas | `uv run nexus perguntas pendentes\|propor\|mostrar\|verificar --repo <pasta>` |

Dependências de sistema (Ubuntu/WSL2):
- `tesseract-ocr tesseract-ocr-por tesseract-ocr-eng`
- `pandoc`
- `libreoffice-writer-nogui libreoffice-impress-nogui libreoffice-calc-nogui`
- `libarchive-tools` ou `p7zip-full` (para .rar)

## Convenções

- **Línguas:**
  - Código, identificadores e chaves YAML em inglês.
  - Interface, CLI, commits do motor e documentação em **pt-PT com a grafia pré-Acordo**:
    projecto, lectivo, actual, correcção, direcção, óptimo, recepção.
  - **Nunca PT-BR:** ficheiro (não arquivo), ecrã (não tela), utilizador (não usuário),
    carregar/enviar (não fazer upload), definições (não configurações), equipa (não time),
    telemóvel (não celular).
  - A classificação aceita sempre as duas grafias, porque `normalize()` as unifica.
  - **Nunca usar o travessão "—"** em textos (interface, documentação, commits, respostas):
    usar vírgula, dois pontos, parênteses ou ponto. O motor continua a reconhecê-lo no
    texto dos documentos.
  - Na interface e na documentação diz-se **"cadeira"**, nunca "UC" (confunde-se com
    Universidade de Coimbra). No código e nas chaves continua `unit`.
- **Identidade visual (a do banner: pergaminho, azul-marinho e dourado):**
  - Tokens de cor e tipografia em `frontend/src/styles.css` (`@theme`): paper, sheet, line, ink,
    pen (azul-marinho), navy (barra lateral e entrada), gold/marker (dourado), sage, clay.
    Classes `.leather` (superfície azul com textura) e `.gilt-frame` (filete dourado).
    Usar sempre os tokens, nunca cores soltas.
  - Marca e títulos curtos em Cinzel (`font-display`, letras romanas como no banner);
    títulos e texto dos documentos em serifa (Source Serif 4); a interface em Inter. As
    fontes são servidas pelo próprio site (`@fontsource`), por causa da CSP.
  - Para quem chega pela primeira vez: "Primeiros passos" no Início (só quem configura) e a
    página "Como funciona" (`/ajuda` e `/publico/ajuda`), diferente por perfil
    (`lib/profile.ts`, `accessProfile`: owner, organizer, contributor, reader, viewer,
    visitor; `lib/guide.ts`: quatro passos e as perguntas de cada um, textos em
    `guide.subtitle.*`, `guide.step.*` e `guide.faq.*`; um teste confirma que os passos só
    ligam a páginas que o perfil abre). O Início também muda o subtítulo e os números.
  - **«Por arrumar»** (`features/library/UnfiledPage.tsx`, `/por-arrumar`, também na página
    pública): para quem não tem `can.organize`, o material que ainda não está numa cadeira
    num separador próprio (barra lateral com o número, agrupado pela cadeira sugerida, com
    `SearchField` de `components/ui.tsx`); quem arruma vai para `/rever`. Nas listas aparece
    «Por arrumar» em vez de «A rever» (`DocumentLink noStatus` dentro da própria página).
  - Sem sessão, a entrada do site é a página de apresentação (`features/entry/WelcomePage.tsx`):
    banner, o que o site faz e «Ver o material público» (`#/publico`). Os ícones do canto
    abrem popups (`components/Modal.tsx`, `?entrar=conta|registo|codigo|admin`): conta (entrar
    ou criar, se o Worker tiver contas), código de acesso e administrador (repositório +
    token). `#/entrar` abre o do administrador; `#/convite/<código>` e `#/repor/<código>`
    são as ligações que o dono envia.
  - Nas listas, o título tem sempre a mesma estrutura (`lib/titles.ts`; as palavras em
    maiúsculas com 5 letras ou mais ficam só com a inicial, `soften`): o nome dado pelo dono;
    avaliações e resoluções pela classificação ("Frequência 1 · Época Normal · Versão A",
    época com `titleWords`; o que não se sabe fica de fora); fichas e obras pelas partes que o
    motor tira do nome e dos metadados do PDF (`documents.title_parts`, esquema 7,
    `nexus/index/titles.py`, regra `title` do tipo no vocabulário: "Ficha 3 · Prática
    Laboratorial", com o número logo a seguir a "ficha"/"FT" e sem confundir com o ano
    lectivo; "Título · Autores", dos metadados quando fazem sentido, senão "Título - Autor"
    do nome); o resto pelo nome do ficheiro. A data e o nome original ficam na linha
    secundária; o formato aparece em
    `FileBadge` (cores `--color-file-*`). O original (PDF, versão PDF ou imagem) e o texto
    vêem-se com `components/DocumentViewer.tsx` (documento e «A rever»). Descarga em zip no
    browser: `lib/download.ts`
    (fflate, sem compressão).
  - Biblioteca em estantes curso → ano (`features/library/Shelves.tsx`): as cadeiras
    arrastam-se para os cursos e anos (ficam também onde estavam); arrastar para fora de
    um curso tira-as dele. Os cursos propostos pelo material aparecem como estantes e
    criam-se ao largar uma cadeira. As cadeiras sem curso ficam numa lista à direita (fixa
    ao deslocar), para se arrastarem. Os cursos mostram-se sem o grau ("Engenharia
    Informática"; `courseTitle`/`degreeOf` em `lib/reference.ts`), e um curso novo é gravado
    assim, com o grau em `degree`. Cor de cada curso (só no nome): a cor tradicional da área (fitas de
    Coimbra, `course_colors` em `data/reference/pt.json`, `lib/courseColors.ts`), com tons
    diferentes para cursos da mesma cor; as cadeiras mantêm a cor estável pelo nome. A
    biblioteca (e a pública) usa a largura toda do ecrã (`Main` em `components/Layout.tsx`).
  - Página da cadeira (`UnitDetail` em `LibraryPage.tsx`): cabeçalho (nome, cursos, «Editar
    cadeira» e «Descarregar tudo»; a visibilidade numa faixa em baixo), barra de filtros, e
    depois a lista dos tipos à esquerda (fixa ao deslocar; leva ao cartão e aceita documentos
    largados) e os cartões de tipo numa só coluna, com os documentos em grelha. Cada cartão
    separa os anos lectivos (o mais recente primeiro) quando a cadeira tem mais de um, e
    ordena pela ordem natural: provas pela data e pelo número, o resto pelo título ("FT 2"
    antes de "FT 10"; `lib/docOrder.ts`). A barra de filtros começa por «Procurar nesta
    cadeira…» (`?procurar=`, `lib/unitSearch.ts`: cada palavra tem de começar uma palavra do
    título, nome original, tipo, ano ou conjunto, com `normalize()`; um conjunto fica inteiro;
    no separador «Perguntas» filtra o texto das perguntas, `QuestionBank match`).
  - Página do documento (`features/document/DocumentPage.tsx`): o título é o nome dado pelo
    dono (`classification.title`) ou o de `documentTitle`, com «Ler» («Continuar a ler · p. N»,
    `lib/reader.ts`), o original (ou o texto) à esquerda e a classificação à direita.
  - **Modo de leitura** (`features/document/Reader.tsx`, `?ler=1`, num portal no `<body>`):
    só o documento sobre fundo preto (`bg-night`), uma página ou livro aberto (capa sozinha,
    depois pares; `spreadPages`), ajustar à página/largura, zoom, rodar, tom (papel, sépia,
    noite), texto da página, índice do PDF, ecrã inteiro, teclado (setas, Esc, L/M/S/C/B,
    Ctrl+Z) e deslizar do dedo. As barras escondem-se ao fim de uns segundos a ler. Com zoom,
    arrasta-se a página com o rato ou a caneta (`components/dragScroll.ts`, `useDragScroll`):
    no leitor só com a ferramenta «Ler» (as outras marcam) e também na pré-visualização
    (`PdfViewer`); no ecrã táctil, o dedo já desloca.
  - **Marcas de leitura** (`lib/annotations.ts`, `features/document/useMarks.ts`,
    `components/MarksLayer.tsx`): marcador e sublinhado (segmento recto, endireitado na
    horizontal; com Shift, à mão livre), caneta, borracha, desfazer/refazer, limpar a página,
    limpar tudo (com confirmação) e «Ver o original» (sem marcas). São só de quem as faz:
    `anotacoes/<login>/<id>.json` (convidados numa pasta própria; `annotationsDir`), um
    commit uns segundos depois da última alteração e ao sair, com rascunho no localStorage
    até gravar; no material público, só no browser. Coordenadas da página sem a rotação do
    leitor (largura `PAGE_UNITS`), por isso seguem o zoom e a rotação. Cores
    `--color-mark-*` (`@theme static`, porque se usam em `var()` no SVG).
  - **Modo de programação** («Programar», ao lado de «Ler»; `features/practice/`,
    `lib/practice.ts`, `?programar=1|original|minhas|outras`, num portal no `<body>`): o
    enunciado (PDF ou texto) e um editor (CodeMirror 6, `CodeEditor.tsx`) com vários
    exercícios, cada um com título («Exercício N» por defeito, lápis ou duplo clique) e
    linguagem. Quatro vistas: «Original e resoluções», «Ver apenas original», «Ver apenas
    resoluções pessoais» e «Ver resoluções de outras pessoas» (só leitura, «De quem», «Copiar
    para as minhas resoluções»). Antes de mudar de exercício, apagar ou sair com alterações,
    pergunta se quer guardar (rascunho no localStorage até lá). Correr: Python, JavaScript,
    HTML, SQL, C, C++ e Java, num iframe `sandbox="allow-scripts allow-modals"` sem a origem
    do site (`public/runner/`, `useRunner.ts`; Python com Pyodide e SQL com sql.js, em workers
    clássicos criados de um blob, porque os workers módulo falham numa origem opaca). C e C++:
    Clang em WebAssembly (`@yowasp/clang`, num worker que fica vivo) e o programa num worker
    próprio com `@bjorn3/browser_wasi_shim` (stdin uma linha de cada vez); com o código vai
    `nativeSupport` (`lib/compiled.ts`: stdout sem buffer e, no C++, `__cxa_throw` que mostra
    o tipo da excepção e termina, porque esta libc++ não tem excepções: o `catch` não apanha
    nada). Java: CheerpJ 5 (JDK 21) do CDN da Leaning Technologies (a licença gratuita obriga
    a carregá-lo de lá e ao crédito «Built with CheerpJ» no resultado), com o lançador de um
    só ficheiro do javac; `prepareJava` acrescenta a classe `NexusExecutor` na linha do último
    import (as linhas não mudam) e `cleanJavaDiagnostics` tira-a dos erros. Numa origem opaca
    o CheerpJ precisa de um IndexedDB em memória (`fake-indexeddb`) e de um `postMessage` com
    `"*"` para o iframe dele (`patchCheerpFrame`); «Parar» no Java recarrega o executor
    (`restarting`). Turtle do Python: o Pyodide não o tem, por isso há um `turtle.py` próprio
    em Python puro (`public/runner/turtle.py`, testes em `tests/runner/`, correm no `pytest`)
    que o worker escreve em `/nexus/` e que envia lotes de comandos JSON por
    `_nexus_canvas.send`; o executor anima-os num `<canvas>` na pré-visualização (mensagem
    `graphics` para a aplicação, «Ampliar»). Os eventos (`onkey`, `ontimer`…) não respondem
    (o programa já acabou): a primeira chamada escreve o aviso `practice.runner.turtle_events`.
    O Pyodide, o sql.js, o Clang, o shim e o `fake-indexeddb` são copiados para
    `runner/` no build pelo plugin `nexus-runtime-files` (`vite.config.ts`, o `.tar` do Clang
    em `.tar.gz`, `GZIPPED_FILES`; no dev, um middleware serve-os com CORS). Gravação: `anotacoes/programar/<doc>/<quem>.json` (o login
    do dono, `convidado-<nome>` ou `conta-<id>`), um commit «resoluções: <doc>»; contas
    Observador e Leitor na D1 (`marks`, chave `programar.<doc>`), convidados só de leitura e
    material público no localStorage (`savesPracticeLocally`). As resoluções de outras pessoas
    vêm da listagem da pasta (`GitHubClient.listDir`).
  - PDFs (`components/pdf.ts`, `usePdf`): um só `PDFDocumentProxy` por documento (página e
    leitor), fechado quando sai da cache. Acima de 4 MB, se o armazenamento aceitar pedidos
    parciais (`DataSource.binaryRange`: Worker do R2 ou GitHub Pages), abre por partes
    (`PDFDataRangeTransport`) e só traz as páginas que se vêem.
  - **Editar no sítio** (só o dono e quem tem código de acesso; nunca visitantes): lápis
    (`EditButton` em `components/ui.tsx`) no nome do documento (na página dele, em cada
    ficheiro da página da cadeira: `DocumentLink renamable`, `RenameForm`, e no título de
    «A rever»: `TitleEditor compact`, que só grava o nome e não confirma) e em cada campo da
    classificação (`features/document/DocumentFields.tsx`, `setUserField`: `method: user`;
    "sem valor" grava `null` como escolha; a instituição muda-se escolhendo uma cadeira de
    outra), no nome da cadeira (`UnitEditor`), no nome e grau de um curso (`CourseRenamer`,
    pedido sem `units`) e no nome da instituição de uma estante (`InstitutionManager initial`).
  - **«A rever»** (`features/review/ReviewPage.tsx`): separadores com o número de cada um
    (`?aba=`: Documentos, Perguntas por verificar, Removidos, Em falta no catálogo).
    Documentos (`DocumentQueue.tsx`): à altura do ecrã, lista (filtros por nome, tipo e motivo;
    agrupada pelo tipo sugerido, com a cor dele), o documento ao centro e a classificação à
    direita (`ReviewForm`: motivos em etiquetas, campos dois a dois, «Porquê estas
    sugestões?» fechado, «Confirmar e arrumar» sempre à vista); teclado ↑/↓, Enter, Del
    (`isEditing`); depois de confirmar passa ao seguinte e o confirmado sai logo da lista. Um
    aviso leva a «Em falta no catálogo» (`CatalogTab.tsx`: tabelas por instituições, cursos,
    cadeiras, com «À espera»: os documentos com `review.unit_proposed`). Em ecrãs médios, a
    classificação fica por cima do documento; no telemóvel, tudo em coluna.
  - **Um documento em mais de uma cadeira** (`classification.also_units`, lista de chaves
    `<inst>/<cadeira>` com `method: user`; `lib/alsoUnits.ts`, `components/AlsoUnitsPicker.tsx`):
    o interruptor «Guardar também noutra cadeira» em «A rever», por baixo da cadeira, e a linha
    «Também em» na página do documento. Fica arrumado na cadeira principal e aparece também nas
    outras (`documents()` e `unitStats` com `json_each`, sem mudar o esquema). O motor não lhe
    mexe (não está em `CLASSIFICATION_FIELDS` do Python), os ficheiros do conjunto herdam-no e o
    material público publica as cadeiras de `also_units`.
  - **Listas «Cadeira» agrupadas pelo curso** (`lib/unitGroups.ts`, `Labels.unitGroups`,
    `components/UnitOptions.tsx`, `<optgroup>`): em «A rever», na revisão em conjunto, na
    página do documento e na pesquisa. Os cursos sem o grau, pelo nome; uma cadeira de dois
    cursos aparece nos dois; as sem curso em «Sem curso», no fim; sem cursos, lista simples.
    Nomes iguais levam o grau e, com mais de uma instituição, a sigla.
  - **Cor dos tipos de documento:** `color` no vocabulário (nome da paleta `--color-type-*`,
    `@theme static` em `styles.css`; enunciado e resolução no mesmo tom, claro e escuro),
    `lib/typeColors.ts` (sem cor: uma estável pelo slug). Na lista de «A rever», no campo
    «Tipo» e na biblioteca (lista dos tipos e cartões da cadeira). Índice: coluna `color` em
    `vocab_terms` (esquema 6).
  - Depositar (`features/upload/UploadPage.tsx`): as cópias (mesmo SHA-256, qualquer nome)
    são detectadas logo ao escolher os ficheiros, repetidas na selecção ou já na biblioteca
    do utilizador (`ownedSha`), e não são enviadas (opção "Enviar também as cópias" envia só
    a referência). «Enviar como conjunto» (2 ficheiros ou mais) pede um nome (sugerido pela
    pasta comum, `suggestUploadBundleName`) e grava `bundle: <nome>` no `.nexus-opcoes.yaml`
    do lote: o motor junta tudo num conjunto do utilizador (`Pipeline._join_upload_bundle`,
    id `upload_bundle_id(login, lote)`), arrumado sozinho ou em «A rever».
  - Cursos de cada cadeira: "Editar cursos" na cadeira ou "Organizar por curso" na
    Biblioteca (`features/library/UnitCourses.tsx`); grava um pedido de catálogo com a
    lista completa das cadeiras de cada curso alterado (o motor só escreve os campos que
    o pedido traz).
  - Um curso pode ter cadeiras de outras instituições: na ligação, `unit` é o slug (mesma
    instituição) ou a chave completa `<inst>/<slug>` (`Course.link_key`/`unit_keys`/`unit_ref`
    no motor, `lib/courseLinks.ts` na interface). Compatível com os ficheiros antigos (sem
    mudar `FORMAT_VERSION`).
  - Criar e remover cursos (`features/library/CourseManager.tsx`): «Novo curso» na Biblioteca
    e «Remover curso» em cada estante. Remover só avança com o nome do curso escrito à mão
    e grava `courses_remove: [{course}]` (`remove_course`, `Pipeline._remove_course`): o curso
    sai do catálogo e das inscrições; as cadeiras e os documentos ficam. Com mais de uma
    instituição, cada estante mostra a sigla da instituição.
  - Ao registar instituição, curso ou cadeira há sugestões (`components/SuggestInput.tsx`,
    `lib/reference.ts`): o catálogo, as propostas e a lista de referência
    `frontend/src/data/reference/pt.json` (instituições portuguesas, graus, cursos comuns).
  - Componentes base em `components/ui.tsx` (`Button`/`buttonClass`, `Card`, `PageHeader`,
    `Badge`, `ConfidenceBadge`…) e ícones de traço em `components/icons.tsx`.
  - Marca: ficheiros em `frontend/public/brand/`, configurados em `BRAND` (`components/Brand.tsx`).
  - **A IA é discreta:** nada de "IA" em destaque. A certeza aparece em pontos e palavras
    (certeza alta/média/baixa), nunca em percentagens, e o que é gerado mostra "sugestão
    automática" com explicação no tooltip. Continua sempre marcado e ligado à fonte (regra 8).
- **Textos da interface:** `frontend/src/i18n/pt-PT.json`. As justificações da
  classificação estão em `config/i18n/pt-PT/reasons.json` (código → texto). Nunca
  escrever texto visível directamente num componente.
- **Python:** 3.12, uv, ruff (linhas até 100), mypy.
  - Os registos persistidos derivam de `nexus.domain.common.Record`.
  - Escrever sempre com `write_*_if_changed` e ler o relógio com `nexus.clock.now()`.
- **TypeScript:**
  - React 19, TanStack Query, react-router (HashRouter) e Biome.
  - Nenhum HTML cru: Markdown sem HTML e excertos da pesquisa em pedaços.
  - A CSP em `index.html` só permite `connect-src` para a própria origem, `api.github.com`
    e o Worker (`nexus-ficheiros.nightmareftw.workers.dev`: R2, contas e proxy).
- **Mudar o esquema do índice:**
  - subir `SCHEMA_VERSION` (`index/schema.py`);
  - actualizar `frontend/src/data/sqlite/queries.ts` e `SUPPORTED_SCHEMA_VERSION`;
  - regenerar o contrato;
  - criar uma revisão Alembic em `backend/nexus/index/alembic/versions/`;
  - manter `MIN_SCHEMA_VERSION` a ler o esquema anterior (índices ainda por reconstruir),
    com a cópia desse esquema no contrato (agora `meta-v6.db`, sem as partes do título).
  - Os índices publicados guardam `builder` no manifest (`builder_fingerprint`: o código de
    `nexus/index/` e o vocabulário da aplicação). Com outro código ficam desactualizados
    (`indices_up_to_date`, `process_and_publish`) e o material público volta a publicar-se
    (`public_key`): uma actualização da aplicação chega às listas sem commits nos dados.
- **Mudar o formato dos ficheiros do repositório de dados:** subir `FORMAT_VERSION`
  (`nexus/__init__.py`) e registar a migração em `nexus/formats`.
- **Novo tipo de documento, avaliação ou época:** só dados (`config/vocabularios.yaml`),
  sem código.
- **Novo extractor ou alteração de um:** subir a versão desse extractor (provoca nova
  extracção) e acrescentar um teste com uma amostra gerada.
- **Cadeiras numeradas são cadeiras diferentes:** "Análise Matemática" não corresponde a
  "Análise Matemática II" (nem "AM" a "AM_II"/"AM2"); os nomes das cadeiras comparam-se com
  `contains_unit_phrase` (`domain/text.py`), e uma continuação que ainda não existe gera
  uma proposta ("Análise Matemática II", sigla "AM II").
- **Conjuntos** (`pipeline/bundles.py`, campo `bundle` dos documentos): ficheiros que só
  fazem sentido juntos. O motor reconhece pastas de projecto (código + enunciado ou
  imagens) e o utilizador junta, separa, acrescenta ou retira ficheiros na interface
  (`lib/bundles.ts`, `components/BundleEditor.tsx`; editar torna o conjunto `method: user`). O principal é
  o que escolheste (`bundle.lead_choice`, "Tornar principal") ou, sem escolha, o do pipeline; os outros herdam dele a classificação (só campos heurísticos,
  razão `bundle.inherited`) e ficam arrumados como `<principal sem extensão>/<nome original>`.
  "Separar" grava `bundle_dismissed: true`. Um lote enviado com «Enviar como conjunto» fica num
  conjunto `method: user` desde a entrada (os arquivos não entram, nem o que já esteja noutro
  conjunto do utilizador).
- **Organização da origem** (`pipeline/layout.py`): em `<inst>/<AAAA_AAAA>/<Nº Semestre>/<cadeira>/…`
  a pasta do ano dá o ano lectivo e a seguinte ao semestre a cadeira (sinal `layout`, forte;
  se a cadeira não existir, proposta). O que está numa subpasta ou arquivo dentro da cadeira
  fica num conjunto; as pastas de tipo de material (nome que corresponde a um tipo de
  documento do vocabulário, ex.: "Material Prático") não agrupam, só ajudam no tipo.
- **Editar ou remover uma cadeira** (`features/library/UnitEditor.tsx`): pedido de catálogo
  com `units_remove: [{unit, merge_into?}]` (`remove_unit` em `datarepo/catalog_io.py`,
  `Pipeline._remove_unit`). Juntar passa os documentos, os cursos e os nomes (como nomes
  alternativos) para a outra; sem destino, os documentos voltam a ser classificados. Mudar o
  slug é criar a nova e remover a antiga com `merge_into`.
- **Acesso temporário** (`lib/invite.ts`, `features/setup/InviteCard.tsx`): na Administração
  («Pessoas e acessos»), o dono abre a página do GitHub já preenchida (`tokenPageUrl`: prazo, `contents=write`,
  `actions=read`; o repositório escolhe-se à mão) e cola o token; a interface gera um código
  `KN1-…` (base64url de repo + token + nome + prazo, NÃO cifrado: é tão secreto como o token).
  Quem o recebe entra em «Tenho um código» (popup na entrada); a sessão fica com `guest`, aparece
  uma faixa com o nome e o prazo, e cada commit leva `Feito por: <nome> (acesso temporário)`.
  Acaba quando o token expira ou o dono o apaga no GitHub.
  Dois tipos (`AccessScope`, campo `scope` no código e no registo; sem campo = total):
  «Acesso total» e «Só ver e descarregar» (`read`: token só com `contents=read`). Antes de
  gerar o código, `checkToken` confirma com `GitHubClient.canWrite` (cria o blob vazio) que o
  token de leitura NÃO escreve (e que o total escreve): é o GitHub que impede as alterações.
  Na sessão, `GitHubDataSource.viewOnly` → `readOnly` no `DataProvider` (sem edição, sem
  «Depositar», «A rever», configuração nem estado do processamento; `commit()` recusa) e as
  marcas de leitura ficam no localStorage. `visitor` é só a página pública (`PublicLayout`).
  O GitHub simulado tem `readOnlyTokens` (escritas → 403).
  Códigos permanentes: «Sem prazo (permanente)» na criação pede ao GitHub um token sem fim
  (`tokenPageUrl(..., null)` → `expires_in=none`) e grava `until: null`; «Tornar permanente»
  num código existente tira o prazo (`until: null`). `accessTerm`: `dated`, `permanent`
  (sem prazo e token sem fim) ou `until_token` (sem prazo mas o token acaba: o GitHub não o
  deixa prolongar, por isso abre «Renovar com um token novo», já sem prazo).
- **Administração** (`/admin`, `features/admin/AdminPage.tsx`, só o dono: `source.isOwner`):
  na barra lateral em terracota (`NavItem admin`, `clay`, `--color-clay-light`), separadores
  `?sec=` `geral` (números, processamento, atalhos), `pessoas` (`AccountsManager`,
  `InviteCard`, `AccessManager`, que saíram das Definições do dono; as Definições mostram
  um cartão que leva lá), `partilha` (o que é público, por cadeira), `repositorio`
  (configuração, cache, estado e `NotificationList`) e `ver-como`.
  **«Ver como»** (pré-visualização): `PreviewDataSource` (`data/preview.ts`, subclasse de
  `GitHubDataSource`) com as `capabilities` do nível (`lib/preview.ts`: os seis níveis das
  contas e `code_full`/`code_read`), `isOwner` falso (a Administração desaparece) e um
  `GitHubClient` com `readOnlyFetch`: tudo o que não é GET/HEAD recebe um 403 local
  (`preview.blocked`), por isso nada é gravado. O nível fica em `sessionStorage`
  (`nexus.preview`, `Shell` em `App.tsx`, `DataProvider` com `key` do nível); `PreviewBanner`
  (faixa no topo: trocar de nível, sair para `/admin?sec=ver-como`); Observador com marca de
  água. A barra lateral mostra o nível e as Definições escondem o que uma conta não vê
  (`isAccountPreview`). É só uma vista: os limites reais são os do Worker e do token.
- **Gerir os acessos** (`lib/access.ts`, `features/setup/AccessManager.tsx`, só para o dono):
  cada código fica no registo `acessos.yaml` do repositório de dados (id, nome, SHA-256 do
  token, fim do token, prazo, `active|paused|revoked`; nunca o token) e o código em si só no
  localStorage do dono e, com as contas ligadas, também no Worker (`worker/src/codes.js`,
  tabela `access_codes` cifrada com AES-GCM, só pelas rotas do dono; `lib/codeVault.ts`: ao
  abrir «Pessoas e acessos», o que só está neste browser sobe), por isso vêem-se em qualquer browser
  onde o dono entre. Nunca no repositório (quem só lê veria tokens que escrevem). Ver o código, mudar o nome (lápis: o registo e o código guardado,
  mesmo token; quem entra vê o nome novo em `GuestInfo.label`, que vai na faixa e nos
  commits, `guestName`; o `name` do código continua a dar a pasta das marcas), +1/+7 dias,
  mudar o prazo (nunca além do fim do token: `clampUntil`), suspender, reactivar, renovar
  com um token novo, terminar, juntar códigos antigos. Quem entra com um código é verificado ao entrar e de 2 em 2 minutos
  (`GitHubDataSource.guestAccess`, `GuestBanner`); se estiver suspenso ou terminado, sai com
  a razão no ecrã de entrada (`setFlash`). É um controlo da interface: o token continua a
  valer no GitHub até expirar ou ser apagado (a API não deixa mudá-lo nem apagá-lo).
- **Remover (caixote do lixo em «A rever»)** (`lib/removal.ts`,
  `features/review/RemoveDocuments.tsx`): grava `removed: {at, by}` no documento (formato 6),
  com as cópias exactas e os ficheiros do conjunto que se viam com ele. O motor não lhe mexe
  (`_reconcile_all`, `_assign_bundles`) e o índice dá-lhe o estado `removed` (só no índice,
  sem mudar o esquema): as consultas da interface excluem-no e `removed()` dá a lista
  «Removidos», com «Repor» (tira o campo; também na página do documento). Até o índice
  chegar, o que removeste esconde-se logo (`hideRemoved`/`settleRemovals`) e há «Desfazer».
  Depositar o mesmo ficheiro outra vez repõe-no (`_add_source`). O original nunca se apaga.
- **Banco de perguntas, fase A** (`nexus/questions.py`, `domain/questions.py`, skill
  `/extrair-perguntas` no template): só perguntas tal e qual dos enunciados de avaliação
  (tipo com `is_assessment` e papel `statement`, arrumado, sem revisão aberta). A IA propõe os
  blocos (`context` e `question`, com o número); o motor procura cada um no texto das páginas
  `native` (só os espaços contam como iguais), pela ordem, com pouco texto entre blocos
  (`GAP_MAX`) e depois do último (`TAIL_MAX`), sem nada que comece como uma pergunta nesses
  intervalos, numeração completa (1, 2… ou I.1, II.1…) e cada pergunta a começar pelo seu
  número; falhando alguma, não grava nada. Grava o texto do ficheiro, não o da proposta.
  Figuras, tabelas, anexos, matemática e texto estragado ficam guardados com `excluded` e não
  se mostram (uma pergunta cujo caso está excluído também não). Publica-se logo; quem
  verifica (dono, Editor, Gestor) confirma ou rejeita depois (`review`, mantida enquanto o
  `text_sha256` for o mesmo). `still_in_file` volta a confirmar o texto a cada índice.
  Índice: tabela `questions` (esquema 5; `status` visible, excluded, rejected ou missing, com
  o caso prático na mesma linha); no material público só as visíveis de enunciados públicos,
  sem quem as verificou. Interface (`features/questions/QuestionBank.tsx`): na página da
  cadeira, o separador «Material · Perguntas (N)» só aparece com perguntas (`?ver=perguntas`,
  o material fica igual); cada pergunta mostra o texto tal e qual, «Do enunciado» e «Ver no
  original (p. N)»; quem tem `can.verify` confirma, rejeita, desfaz ou «Confirmar todas» (um
  só commit, `DataSource.reviewQuestions`). Na página de um enunciado, «N perguntas deste
  enunciado»; em «A rever», o separador «Perguntas por verificar». O Organizador não grava
  `gerado/` (Worker). **Etiqueta de IA:** as perguntas tal e qual não a levam; o que a IA
  escrever no banco de perguntas (fases seguintes: respostas, flashcards) leva sempre, à
  vista, «Gerado por IA: não faz parte dos documentos da cadeira nem foi verificado pelos
  docentes». Só aí: no resto (classificação) continua «a IA é discreta».
- **Mudar o tipo na biblioteca:** arrastar um documento (ou a selecção) para outro cartão de
  tipo na cadeira grava `document_type` com `method: user`.
- **Classificação (regras que evitam erros conhecidos):**
  - Siglas só como siglas: em maiúsculas e palavra inteira no texto original (`Signal.text`;
    "SO" ≠ "só"); as de 2 letras não contam no corpo do texto.
  - Todas as cadeiras competem; a inscrição só dá bónus (antes uma inscrita com um sinal
    fraco ganhava à pasta da cadeira). Uma cadeira que só aparece no texto (corpo ou
    cabeçalho, sem apoio no nome do ficheiro, nas pastas nem nos metadados) fica abaixo do
    limiar (`BODY_ONLY_MAX`, razões `unit.body_only` e `unit.text_only`): os livros falam de
    outras cadeiras logo na 1.ª página. Excepção: um cabeçalho que diz "Unidade Curricular:
    X" (`UNIT_LABEL_RE`). Pela mesma razão, uma cadeira rival que só aparece no texto pesa
    metade (`TEXT_RIVAL_WEIGHT`) contra a que o nome do ficheiro, as pastas ou os metadados
    confirmam.
  - Tipo: `producers` nos termos (programa que criou o PDF: PowerPoint → slides), sem sinal
    de enunciado/resolução o tipo não é penalizado, e `type_prior` (0.4) só para o tipo; a
    cadeira continua com `prior` (0.6).
  - A pasta da cadeira (organização da origem) que nomeia outra cadeira impede arrumar
    sozinho (razão `unit.other_folder`). A pasta tem de conter o nome, a sigla ou um nome
    alternativo da cadeira ("Programação" não é "Programação Orientada a Objectos"). Essa
    pasta pesa `source_weights.layout` (3.0): "AP1" no nome não lhe tira a certeza.
  - Um documento arrumado que volta a ficar em dúvida (regras novas, opção desligada) sai da
    cadeira: volta a `classified`, sem `filed_name`, até ser revisto.
  - Opção do dono `classification.file_uncertain_type` (no `nexus.yaml`): com a cadeira certa,
    arruma com o tipo em dúvida (no mais provável, ou "Outros") e marca `type.to_confirm`;
    na biblioteca aparece «tipo por confirmar», com filtro e «Confirmar o tipo» (grava o tipo
    actual como `user`). Por defeito, desligada (regra 6).
  - `excluded_by` nos tipos de documento (vocabulário): palavras que, no nome do ficheiro,
    afastam o tipo (pautas, classificações, resultados e horários não são enunciados de
    avaliação; vão para «Informações»).
  - `normalize()` só unifica as grafias (cc/ct/pc/pt) em palavras com 4 letras ou mais: as
    siglas curtas ficam ("TPC" não é "TC"). Igual em `frontend/src/lib/normalize.ts`.
  - Pastas de arrumação sem significado (`neutral_folders` no vocabulário: "Geral",
    "Materiais diversos"…) contam como pastas de material: não juntam ficheiros num conjunto.
  - Medir antes de mudar: avaliar contra os campos `method: user` e contra as pastas da
    origem (cadeira) num repositório real; zero erros com certeza alta.
- **Propostas de catálogo** (`classify/proposals.py`): `acceptable()` recusa termos genéricos
  (`generic_terms` + palavras-chave do vocabulário), nomes de pessoas
  (`config/nomes-proprios.txt`), editoras e ruído de OCR; `_kind_of` reclassifica pela 1.ª
  palavra ("Licenciatura em …" → curso, "Centro de Estudos …" → instituição); títulos de
  provas ("Prova escrita de …") e "Curso de Formação …"; siglas só das pastas e que não sejam
  de nada do catálogo; continuações ("X II") só das pastas ou com numeração romana no nome do
  ficheiro. Cursos e instituições desconhecidos são propostos mesmo com outros no catálogo.
  Fora da organização da origem, a pasta onde está o ficheiro é proposta como cadeira quando
  o nome do ficheiro ou o início do texto a repete e tem duas palavras com significado
  (`folder_subjects`: "Direito Administrativo/manual direito administrativo.pdf").
  A cada execução, as propostas abertas que as regras já não criariam ficam rejeitadas e as
  de cadeiras que já existem ficam aceites (`Pipeline._close_known_proposals`).
- **Nomes alternativos acumulam:** nos pedidos de catálogo, `aliases` e `keywords` juntam-se
  aos existentes (`_ADDITIVE` em `catalog_io.py`); "Editar cadeira" acrescenta nomes
  alternativos (ex.: "Civil" para que a pasta «Civil» conte para "Direito Civil").
- **Vocabulário do repositório de dados:** `catalogo/vocabularios.yaml` substitui o da
  aplicação; ao mudar `config/vocabularios.yaml` (suba `version`), copiá-lo também para lá.
  Excepção só de apresentação: as cores (`color`) e as regras dos títulos (`title`) que
  faltam na cópia vêm da aplicação, pelo slug (`DataRepo.vocabularies`).
- **Mudança relevante na lógica de classificação:** subir `CLASSIFIER_VERSION`. Isso
  reclassifica o que não foi revisto pelo utilizador.
- **Testes:**
  - Os que precisam de ferramentas usam `requires_ocr`, `requires_soffice` e
    `requires_pandoc` (`tests/backend/conftest.py`).
  - O GitHub simulado para testes é `frontend/src/data/github/fake.ts`.

## Claude Code

- **Aqui:** `.claude/settings.json` com permissões para os comandos do projecto.
- **No repositório de dados** (template em `backend/nexus/scaffold/template/.claude/`):
  - skills `/processar-deposito`, `/rever-classificacoes`, `/inferir-catalogo` e
    `/extrair-perguntas`;
  - hook SessionStart que instala o `nexus` e as ferramentas;
  - para as actualizar: `nexus scaffold <repo> --dono <login> --actualizar`.
- **Fase 2:** `/enriquecer` e `/transcrever` (`/extrair-perguntas` já existe, fase A).

## Estado das fases

- **Fase 1 (concluída):** motor (etapas 1 a 5), índices, CLI, workflows, interface
  (ligação, configuração, início, depósito, biblioteca, documento, A rever, pesquisa),
  `nexus vigiar`, testes (backend, contrato, E2E).
- **Fase 2:** enriquecimento por skills, transcrição de manuscritos e matemática
  (páginas `needs_ai_transcription`), banco de perguntas.
- **Fase 3:** páginas das cadeiras, pesquisa semântica (sqlite-vec / transformers.js),
  flashcards FSRS, simulados.
- **Fase 4:** restantes ferramentas.
- **Fase 5:** abertura a outros utilizadores (backend, autenticação, grupos, limites de IA),
  partilha por utilizador ou por ligação (valores `user:<login>` e `link` já reservados).

## graphify

O grafo do projecto (graphify, https://github.com/safishamsi/graphify) está em `graphify-out/`:
os módulos centrais, as comunidades e as relações entre ficheiros (código e documentação).

- Quando existe `graphify-out/graph.json`, numa pergunta sobre o código corre primeiro
  `graphify query "<pergunta>"`, antes da primeira pesquisa ou leitura de ficheiros, e põe esta
  regra em cada prompt de subagente que explore o código. Lê os ficheiros só nas linhas que o
  grafo (ou uma leitura anterior) já localizou. `graphify path "<A>" "<B>"` mostra a ligação
  entre duas coisas e `graphify explain "<conceito>"` explica uma só. Pergunta com os nomes
  do código (`checkCommit proxy`, `Pipeline _remove_unit`), que estão em inglês: frases em
  português encontram pouco.
- `graphify-out/GRAPH_REPORT.md` só para uma revisão geral da arquitectura, ou quando
  query/path/explain não chegam. `graphify-out/graph.html` é o grafo interactivo (abre no browser).
- Depois de mudar código, `graphify update .` actualiza o grafo (só a estrutura do código, sem
  custo de IA). Ao mudar documentação (`docs/`, `CLAUDE.md`), `/graphify . --update` volta a
  extrair só os documentos alterados (a cache fica em `graphify-out/cache/`).
- O `graphify-out/graph.json` é reescrito inteiro a cada construção: um diff grande é normal.
- Instalar: `uv tool install 'graphifyy[sql]==0.9.102'` (a skill `/graphify` está em
  `.claude/skills/graphify/`). Nas sessões do Claude Code na nuvem, o hook `SessionStart`
  instala-o; sem ele, os hooks do `.claude/settings.json` não fazem nada. O que fica de fora do
  grafo está em `.graphifyignore`.
