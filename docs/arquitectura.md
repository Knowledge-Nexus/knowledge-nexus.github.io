# Arquitectura

## Visão geral ("só GitHub")

```
Browser ─ https://knowledge-nexus.github.io (SPA React, código público, CSP estrita, noindex)
  │  token fine-grained (só o repositório de dados; guardado apenas neste browser)
  ├─ lê  ramo `indices` → meta.db + pesquisa-*.db.gz → SQLite WASM em memória (cache IndexedDB)
  ├─ lê  originais/ e texto/ → pdf.js na página citada; Markdown + KaTeX
  └─ escreve commits (Git Data API): deposito/, documentos/, utilizadores/, catalogo/_importar/
                       │ push
                       ▼
Repositório PRIVADO de dados ── .github/workflows/nexus.yml ──► pipeline.yml (este repositório)
                       ▲                                          │ nexus processar
                       └──────────── commit + push ───────────────┘ + ramo indices reescrito
Claude Code (web ou WSL2) sobre o repositório de dados: skills → CLI `nexus` → commit
`nexus vigiar <pasta>` (WSL2): pasta local → API do GitHub → deposito/
```

Porque é assim:
- **O GitHub Pages não tem servidor e é público.** Só pode servir o código da interface.
  Os dados e o processamento vivem num repositório privado e no respectivo Actions.
- **Não há base de dados central.** O estado está em ficheiros YAML e Markdown no
  repositório de dados: legíveis, com diffs e fáceis de fundir. O SQLite é derivado e
  publica-se num ramo órfão de um só commit (`indices`), reescrito a cada execução, para
  não inchar o histórico.
- **Contas sem servidor próprio:** um Worker do Cloudflare (o mesmo dos originais no R2)
  guarda as contas numa D1 e fala com o GitHub por uma GitHub App instalada só no
  repositório de dados. A interface usa a API do GitHub através dele, com a sessão da conta;
  o Worker só deixa passar o que a interface usa e impõe o papel (leitor só lê). O
  repositório continua a ser a fonte de verdade; o dono continua a entrar com o token.
- **O "worker" é o GitHub Actions**, com `concurrency` para uma execução de cada vez.
  O pipeline é um ciclo de reconciliação idempotente: calcula o que falta a partir do
  estado. Por isso, uma execução interrompida ou repetida não estraga nada.

## Fluxos

### Depósito
1. O browser calcula o SHA-256 de cada ficheiro e ignora lixo de sistema (Thumbs.db,
   .DS_Store) e pastas geradas (node_modules, .git…).
2. Se o conteúdo já existir, envia só uma referência `*.ref.yaml`.
3. Cada lote é um único commit em `deposito/<login>/<lote>/<caminho original>`.
4. Esse push dispara o workflow do repositório de dados.

### Pipeline (`nexus processar`)

**Etapas:**
1. **Pedidos de catálogo:** aplica `catalogo/_importar/*.yaml` (vindos da interface).
2. **Recepção:** para cada item do depósito (ficheiro, projecto de código ou referência):
   - calcula o SHA-256 e deduplica: com o mesmo dono e o mesmo conteúdo, só acrescenta
     uma origem; com outro dono, cria uma cópia lógica nova;
   - **desempacota** zip/tar/7z com limites de segurança, pelo formato do conteúdo (um `.rar`
     que é um zip abre-se como zip). Os projectos de código ficam como uma unidade, num zip
     determinístico com manifesto. Os formatos de `archives.keep_whole` (o `.rar`) guardam-se
     inteiros, só com a listagem dos nomes, a menos que o envio peça para os abrir
     («Extrair os ficheiros dos .rar», `.nexus-opcoes.yaml` com `open_archives: true` na pasta
     do lote). Com `bundle: <nome>` nas mesmas opções («Enviar como conjunto»), o que o lote
     trouxe fica num conjunto do utilizador (`Pipeline._join_upload_bundle`). Um arquivo com mais de `archives.max_entries` ficheiros também se guarda
     inteiro, em vez de dar erro;
   - **extrai** o texto por conteúdo, com cache, e grava-o em `texto/<sha>/`;
   - só no fim, e se tudo correu bem, move o original para `originais/`. Se falhar, vai
     para `deposito/<login>/_erros/` com um `.log`. Se faltar uma ferramenta, fica no
     depósito para a próxima execução.
3. **Reconciliação:** para cada documento:
   - volta a extrair se o extractor mudou de versão;
   - classifica, sem sobrepor campos do utilizador nem da IA;
   - decide entre arrumar (nome normalizado) e abrir revisão (com motivos e alternativas);
   - regista propostas de catálogo.

**Publicação:** o Actions processa um item do depósito de cada vez e faz commit/push.
Reconstrói o ramo `indices` no início de cada execução e após cada dez itens concluídos
(ou no fim, se restarem menos). O resumo identifica cada item terminado; itens adiados ficam
no depósito sem bloquear os seguintes. Se o remoto tiver avançado, repete a partir do
remoto, sem nunca perder ficheiros locais. O workflow continua automaticamente noutra
execução se se aproximar do limite de seis horas. Só no fim publica o material marcado
como público.

### Revisão
1. A interface grava um patch no `documentos/<id>.yaml`: os campos escolhidos ficam com
   `method: user` e a revisão fica `resolved`.
2. O próximo processamento arruma o documento e marca-o como `reviewed`.
3. As propostas de cadeira são aceites através de um pedido de catálogo. O motor cria a cadeira e
   reclassifica o que estava à espera dela.

### Pesquisa
- O FTS5 (`unicode61 remove_diacritics 2`) indexa duas colunas: o texto original e a
  versão normalizada (sem acentos, com as grafias pré-AO e AO90 unificadas).
- A consulta é construída da mesma forma em Python (`index/search.py`) e em TypeScript
  (`data/sqlite/search.ts`). O teste de contrato garante que ambos dão resultados iguais.
- Cada resultado aponta para o documento e a página, e o PDF abre nessa página.
- **Dentro de uma cadeira** há uma caixa «Procurar nesta cadeira…» (`?procurar=` no
  endereço, `lib/unitSearch.ts`): filtra, sem ir ao índice, o material que se vê (título,
  nome original, tipo, ano lectivo e nome do conjunto) e, no separador «Perguntas», o texto
  das perguntas. Cada palavra escrita tem de começar uma palavra do texto, com a mesma
  `normalize()` da pesquisa (sem acentos, grafias unificadas). Um conjunto aparece inteiro
  quando algum dos ficheiros corresponde.

### Modo de programação («Programar» na página do documento)
- O enunciado (ou o ficheiro de código) ao lado de um editor CodeMirror 6 com tema escuro
  (`features/practice/`), em páginas de exercícios com título («Exercício 1»…). Quatro vistas:
  original e resoluções, só o original, só as resoluções pessoais e as de outras pessoas (só
  para ver, correr e copiar).
- O código corre no browser, num **executor isolado** (`public/runner/`): um iframe com
  `sandbox="allow-scripts"` (origem opaca, sem acesso ao token, ao localStorage nem ao
  IndexedDB da aplicação), com workers que se terminam em «Parar». Python com o Pyodide
  (worker clássico; um worker de módulo feito de um blob não arranca numa origem opaca),
  JavaScript, SQL com o sql.js (base nova em memória) e HTML num iframe dentro do executor,
  com a consola ligada à aplicação. O Pyodide, o sql.js, o Clang e o resto vêm de
  `node_modules` e são copiados para `runner/` na construção (`vite.config.ts`); como o
  executor tem origem opaca, precisam de CORS (o GitHub Pages responde com
  `Access-Control-Allow-Origin: *` e comprime o `.wasm`; o `.tar` dos recursos do Clang, que
  ele não comprime, vai já em `.tar.gz` e o executor descomprime-o se o servidor não o tiver
  feito).
- **C e C++** compilam-se no browser com o Clang em WebAssembly (`@yowasp/clang`: LLVM, a
  libc do wasi e a libc++). O compilador fica num worker que se mantém entre execuções (a
  primeira descarrega cerca de 27 MB comprimidos) e o programa compilado corre noutro worker,
  com `@bjorn3/browser_wasi_shim` (sistema de ficheiros em memória; o stdin entrega uma linha
  de cada vez e mostra-a no resultado). Com o código do aluno compila-se um ficheiro de apoio
  (`nativeSupport` em `lib/compiled.ts`) que tira o buffer ao stdout, para as perguntas
  aparecerem antes da resposta, e, no C++, substitui `__cxa_throw`: esta libc++ não tem
  excepções, por isso um `throw` mostra o tipo da excepção e termina o programa (o `catch`
  não apanha nada). As falhas do WebAssembly (abort, memória, divisão por zero, pilha) dão
  uma frase em português.
- **Java** corre com o CheerpJ 5 (uma JVM com o JDK 21 em WebAssembly). A licença gratuita
  obriga a carregá-lo do CDN da Leaning Technologies (`cjrtnc.leaningtech.com`) e a mostrar
  «Built with CheerpJ», que aparece no resultado. O código do aluno não sai do browser: o
  lançador de um só ficheiro do javac compila-o em memória. `prepareJava` apaga a linha
  `package`, descobre a classe com `main` e acrescenta, na linha do último import, uma classe
  `NexusExecutor` que redirecciona `System.out`, `System.err` e `System.in` para uma função
  nativa do executor (assim as linhas dos erros não mudam; `cleanJavaDiagnostics` tira-a das
  mensagens). Numa origem opaca o CheerpJ não arranca sozinho: não há IndexedDB (usa-se o
  `fake-indexeddb`, em memória) e as mensagens para o iframe auxiliar dele, que levam a
  origem do executor, perdem-se (`patchCheerpFrame` envia-as com `"*"`, só para esse
  iframe). Uma JVM não se pára por dentro, por isso «Parar» recarrega o executor.
  Limitações do CheerpJ: os erros de execução não têm número de linha e algumas mensagens
  de excepção vêm vazias.
- **Turtle (Python):** o Pyodide não traz o módulo `turtle` (precisa do Tk), por isso o
  executor tem o seu (`public/runner/turtle.py`, em Python puro, com a mesma API: `Turtle`,
  `Screen`, as funções do módulo, cores, preenchimentos, `circle`, `write`, `stamp`,
  `tracer`, modos `standard`/`logo`/`world`). O worker escreve-o em `/nexus/turtle.py` e os
  desenhos saem em lotes de comandos JSON por um módulo JavaScript (`_nexus_canvas`); o
  executor anima-os num `<canvas>` ao lado da consola (a velocidade de cada tartaruga conta,
  `speed(0)` desenha logo, a vista ajusta-se ao desenho) e avisa a aplicação (mensagem
  `graphics`) para mostrar a pré-visualização, com «Ampliar». Como o programa já terminou
  quando o desenho aparece, os eventos (`onkey`, `onclick`, `ontimer`…) não respondem: a
  primeira chamada escreve um aviso na consola. `textinput`/`numinput` lêem do stdin.
- As resoluções ficam em `anotacoes/programar/<documento>/<pessoa>.json`. Antes de passar a
  outro exercício ou de sair com alterações por guardar, a interface pergunta se as queres
  guardar; até lá ficam num rascunho no browser.

### Administração e «Ver como» (só o dono)
- A página `/admin` (`features/admin/AdminPage.tsx`), em terracota (`clay`) na barra
  lateral, junta o que só o dono faz, em separadores (`?sec=`): «Visão geral» (números,
  processamento e atalhos), «Pessoas e acessos» (contas, convites e códigos de acesso, que
  saíram das Definições; os Gestores continuam a gerir as contas nas Definições), «Material
  público», «Repositório e processamento» (configuração, cache, estado e avisos) e «Ver
  como…».
- **«Ver como»** mostra o site com as capacidades de outro nível (os seis níveis das
  contas e os dois tipos de código; o visitante abre a página pública). A fonte de dados
  passa a ser uma `PreviewDataSource` (`data/preview.ts`): as mesmas leituras, com as
  `capabilities` do nível escolhido (`lib/preview.ts`), e um cliente do GitHub cujos pedidos
  que não são GET/HEAD recebem logo um 403 local («nada foi gravado»), por isso nada chega
  ao repositório. O nível fica em `sessionStorage` (`nexus.preview`), uma faixa no topo
  (`PreviewBanner`) diz como quem se está a ver, troca de nível e sai. É só uma vista da
  interface: os limites a sério são os do Worker (`checkCommit`) e os do token.

### O que cada perfil vê
- O perfil vem das capacidades (`lib/profile.ts`, `accessProfile`): dono, organizador
  (`organize`: contas Organizador, Editor e Gestor, e o código «Acesso total»), colaborador
  (`upload`), leitor (`download`: conta Leitor e código «Só ver e descarregar»), observador
  (nem descarregar) e visitante (página pública). «Ver como» usa o mesmo cálculo.
- **«Por arrumar»** (`features/library/UnfiledPage.tsx`, `/por-arrumar` e
  `/publico/por-arrumar`): quem não arruma não abre «A rever», por isso o material que ainda
  não está numa cadeira tem um separador próprio na barra lateral (com o número), agrupado
  pela cadeira sugerida e com uma caixa de pesquisa. Na biblioteca fica só uma ligação, e as
  listas mostram «Por arrumar» em vez de «A rever». Quem arruma é levado para `/rever`.
- **«Como funciona»** (`features/help/HelpPage.tsx`, `lib/guide.ts`): quatro passos e
  perguntas frequentes por perfil (`guide.subtitle.<perfil>`, `guide.step.<id>`,
  `guide.faq.<id>`); só ligam a páginas que esse perfil abre (há um teste). O do organizador
  muda com a partilha (`visibility`) e com a gestão de contas (Gestor). A página pública
  também o tem (`/publico/ajuda`).
- **Início** (`HomePage.tsx`): subtítulo por perfil; «Primeiros passos» só para quem
  configura; o terceiro número é «por rever» (quem arruma) ou «por arrumar» (os outros).
- **Definições** na pré-visualização: um nível de conta não vê inscrições nem partilha, e o
  Gestor vê onde ficaria a lista das contas (`isAccountPreview`).

## Classificação (heurística, explicável)

- **Sinais:** cada um tem um peso configurável.
  - nome do ficheiro;
  - pastas do lote;
  - arquivo de origem;
  - cabeçalho da 1.ª página;
  - texto das primeiras páginas;
  - metadados do PDF.
- **Cadeira:** código, sigla, nome, aliases, palavras-chave e docentes do catálogo. Primeiro
  entre as inscrições do utilizador (com bónus) e só depois no catálogo todo.
- **Tipo de documento:** famílias de tipos com as mesmas palavras-chave. Dentro da
  família, o papel (enunciado ou resolução) decide o tipo. O formato (ex.: .pptx → slides)
  e a condição de projecto de código também contam como indícios.
- **Papel (enunciado ou resolução):** decide-se só pelo nome do ficheiro, pelas pastas,
  pelos metadados e pelo título (as primeiras palavras da página 1), sem o nome da
  cadeira. O texto das perguntas ("indique uma solução…") não conta. Abreviaturas como
  `res_`, `corr_`, `sol_` e `fre1`/`freq` estão nos vocabulários (`patterns`).
- **Cadeiras e instituições em falta:** além dos cabeçalhos ("Unidade Curricular: …"), as
  siglas das pastas e dos nomes dos ficheiros (`UC/ED/…`, `IPRP_Teste1.pdf`) são ligadas a
  frases do início do documento com essas iniciais ("Estruturas Discretas"). Resultam
  propostas agrupadas (uma por cadeira, com as evidências), que a interface cria de uma vez.
  Listagens de arquivos e de projectos de código nunca geram propostas.
- **Projectos de código:** uma pasta com marcador (`pyproject.toml`, `package.json`…) é um
  projecto inteiro. Sem marcador, só é projecto se tiver sobretudo código e nenhum
  documento de estudo (PDF, Word…): pastas de arrumação (`<instituição>/<cadeira>/`) nunca
  são engolidas, e os enunciados ficam como documentos próprios.
- **Arquivos de software** (sobretudo binários, sem extensão…): guardados inteiros, com a
  listagem, sem criar um documento por entrada.
- **Ano lectivo:** padrões como "2023/24" ou "Ano Lectivo 2023-2024", ou então datas. O
  ano começa em Setembro (configurável).
- **Confiança:** `melhor / (melhor + segundo + prior)`. Um sinal forte e isolado dá
  confiança alta; dois candidatos próximos ou um sinal fraco dão confiança baixa.
- **Obrigatórios para arrumar:** cadeira e tipo; nas avaliações, também o ano e o tipo de
  avaliação. Tudo configurável em `nexus.yaml`.
- **Casos ambíguos:** vão para "A rever". A skill `/rever-classificacoes` (Claude Code)
  propõe classificações com justificação, e quem confirma é o utilizador.

## Segurança e privacidade

- **Site público, mas só com código.** Tem `robots noindex`, e a CSP limita
  `connect-src` à própria origem, a `api.github.com` e ao Worker (R2, contas e proxy), sem
  scripts de terceiros.
- **Token:** fine-grained e limitado ao repositório de dados. Fica em `sessionStorage`,
  ou em `localStorage` se o utilizador pedir "lembrar".
- **Recusa de repositórios públicos:** a interface, o `nexus vigiar` e o workflow.
- **Material público (opcional, por escolha do dono):** o que tiver visibilidade `public`
  (por cadeira ou por documento) é copiado por `nexus publicar` para um repositório
  **público à parte** (`publishing.public_repo`, ex.: `estudo-publico`) servido pelo Pages
  em `/<nome>/`; a interface lê-o em `#/publico` sem token (mesma origem, `connect-src
  'self'`). Esse repositório tem um só commit, reescrito a cada publicação: o que volta a
  ser privado sai de lá sem ficar no histórico. Não leva notas, caminhos de origem,
  histórico, revisões, propostas nem justificações. O `nexus publicar` recusa publicar no
  repositório de dados ou no da aplicação, e só faz push se o conteúdo mudou.
- **Código dos exercícios:** corre só quando se carrega em «Executar», no executor com
  origem opaca (ver «Modo de programação»); a CSP da aplicação só lhe dá `frame-src 'self'`.
  O executor do Java carrega o CheerpJ do CDN dele, mas fica dentro do mesmo iframe isolado:
  não vê o token nem os dados da aplicação, e o código do aluno não é enviado a ninguém.
- **Neste repositório:** a guarda de binários impede commits de documentos.
- **No workflow do repositório de dados:** uma guarda falha se algum commit alterar ou
  apagar ficheiros em `originais/`.

## Limites conhecidos

- **Tamanho:** o GitHub recomenda repositórios abaixo de 1–5 GB e aceita no máximo
  100 MB por ficheiro (a interface limita a 95 MB). Não há LFS, porque o browser não
  consegue enviar para o LFS.
  - Mitigações: vários repositórios de dados (por ano lectivo), ou originais em S3 na fase 5.
- **Tempo e custo:** cada envio demora 1–3 minutos a ser processado, e os repositórios
  privados têm uma quota de minutos de Actions. O LibreOffice só é instalado quando há
  documentos Office no lote.
- **Privacidade dentro do repositório:** entre utilizadores do mesmo repositório,
  "privado" não se garante (quem lê o repositório lê tudo). Na fase 5 a solução passa por
  repositórios por grupo ou por um backend.
- **Crescimento do índice:** o browser descarrega os índices inteiros. Quando crescerem,
  reparte-se o índice comprimido por cadeira ou por ano lectivo.
