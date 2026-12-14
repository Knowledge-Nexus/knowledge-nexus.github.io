# Configuração (utilizador)

## 1. Publicar a interface (uma vez)

No repositório `Knowledge-Nexus/knowledge-nexus.github.io`, vai a **Settings → Pages →
Build and deployment** e escolhe **Source: GitHub Actions**. O workflow `pages` publica a
interface a cada alteração em `main`.

## 2. Criar o repositório de dados (privado)

1. Cria um repositório **privado** e vazio, por exemplo `Knowledge-Nexus/estudo-dados`.
   Não actives o Pages nesse repositório.
2. Em **Settings → Branches**, protege o ramo `main` contra *force push* e contra a
   remoção. Não exijas pull requests: o pipeline faz push directamente.
3. Cria um **token fine-grained** em https://github.com/settings/personal-access-tokens/new:
   - **Repository access:** *Only select repositories* → o repositório de dados.
   - **Permissions:**
     - Contents: leitura e escrita;
     - Actions: leitura;
     - Workflows: leitura e escrita (só é preciso para criar a estrutura; depois podes
       gerar um token sem esta permissão);
     - Metadata: leitura.
   - **Expiration:** 90 dias, por exemplo. A interface avisa quando o token está a expirar.
4. Abre https://knowledge-nexus.github.io, indica `dono/nome` e o token, e escolhe
   **Criar estrutura**. Em alternativa, com o Claude Code ou em WSL2:
   `uv run nexus scaffold <clone> --dono <login>`, e depois commit e push.
5. Configura o catálogo de uma de três formas:
   - importa um YAML (vê `config/catalogo/exemplo.yaml`);
   - preenche a instituição, o curso e as cadeiras;
   - ou escolhe "inferir do material".

## 3. Página pública (opcional)

Só é preciso se quiseres tornar algum material público. Por defeito tudo é privado.

1. Cria um repositório **público** e vazio chamado `estudo-publico` (ex.:
   `Knowledge-Nexus/estudo-publico`). Não ponhas lá nada à mão: é reescrito a cada
   publicação.
2. Nesse repositório, em **Settings → Pages**, escolhe **Deploy from a branch**, ramo
   `main`, pasta `/ (root)`. Fica em `https://<dono>.github.io/estudo-publico/`.
3. Cria um **token fine-grained só para `estudo-publico`**, com Contents: leitura e escrita.
4. Guarda esse token onde corre o processamento, com o nome `NEXUS_PUBLICO_TOKEN`:
   - no **Actions**: no repositório de **dados**, em **Settings → Secrets and variables →
     Actions**, cria o segredo `NEXUS_PUBLICO_TOKEN`;
   - no **teu computador** (`vigiar-deposito.bat`): no Ubuntu, acrescenta ao `~/.bashrc`
     `export NEXUS_PUBLICO_TOKEN="<token>"` (como as credenciais do R2, em 4.2);
   - no **Raspberry Pi**: o instalador pede-o (fica em `/etc/knowledge-nexus/ambiente`).

   O GitHub não deixa ver um segredo depois de criado: se não guardaste o token, cria outro
   igual.
5. No `nexus.yaml` do repositório de dados:
   ```yaml
   publishing:
     public_repo: Knowledge-Nexus/estudo-publico
   ```
6. Escolhe o que é público, na **Biblioteca**:
   - em cada cadeira ("Visibilidade da cadeira");
   - em cada tipo de material dentro da cadeira (ex.: só as fichas), no cartão do tipo;
   - em documentos escolhidos: marca-os e usa "Tornar públicos" ou "Tornar privados";
   - em cada documento, na página dele (excepções).

   Também dá com o Claude Code: `nexus visibilidade cadeira <inst>/<cadeira> publico` ou
   `nexus visibilidade tipo <inst>/<cadeira> <tipo> publico`.

A página pública é `https://knowledge-nexus.github.io/#/publico`. Não aparece nos motores
de pesquisa (`noindex`), mas qualquer pessoa com a ligação a vê.

## 4. Depositar

- **Interface:** arrasta ficheiros ou pastas para **Depositar**.
- **GitHub:** larga ficheiros em `deposito/<login>/` pela interface web do GitHub (máximo
  25 MB por ficheiro) ou com git.
- **Pasta local vigiada (WSL2):**
  ```bash
  export NEXUS_TOKEN=…            # token fine-grained do repositório de dados
  uv run nexus vigiar ~/Deposito --repositorio Knowledge-Nexus/estudo-dados
  ```
  - Mantém a pasta dentro do WSL (ex.: `~/Deposito`) para a detecção ser imediata. Em
    `/mnt/c/...` também funciona, mas usa polling.
  - Os ficheiros saem da pasta só depois de processados: vão para `_enviados/` ou,
    se falharem, para `_erros/`.

## 4.1 Onde corre o processamento (Actions ou o teu computador)

Num repositório privado, o GitHub Actions tem uma quota mensal de minutos (2000 no plano
gratuito de uma organização). O OCR de um depósito grande gasta horas, por isso a quota
esgota-se depressa; quando acaba, as execuções falham logo ao arrancar ("The job was not
started because recent account payments have failed or your spending limit needs to be
increased").

- **No teu computador (recomendado para depósitos grandes):** `nexus servir` vigia o
  repositório de dados e processa cada envio da interface (no Windows, `vigiar-deposito.bat`;
  num Raspberry Pi, como serviço: ver 4.4). Vê de 10 em 10 segundos se há novidades; cada
  verificação é só uma pergunta pequena ao GitHub (o último commit do ramo), e só traz as
  alterações quando há alguma.
  Faz tudo o que o Actions fazia: actualiza o formato dos ficheiros quando a aplicação o
  muda, trata os depósitos grandes aos bocados (de 10 em 10 itens, para o que já está feito
  aparecer logo na biblioteca), publica os índices e o material público (com
  `NEXUS_PUBLICO_TOKEN`, ver 3; no máximo de 5 em 5 minutos e só quando alguma coisa mudou).
  Os commits que ele envia levam `[skip ci]`, por isso não põem o Actions a repetir o trabalho.
  Quando há alterações da interface, espera que fiquem uns 10 segundos sem mudanças (arrastar
  várias cadeiras seguidas são vários commits) e processa-as de uma vez. Se mesmo assim o
  repositório mudar durante o processamento, junta as alterações e processa de novo; nada se
  perde. A cada 10 minutos vê se há uma versão nova da aplicação; se houver, o `.bat` actualiza-a e
  volta a arrancar sozinho.
- **O `.bat` funciona em qualquer PC e em qualquer pasta** (`scripts/vigiar-deposito.sh`): a
  aplicação é a pasta onde ele está (por exemplo, `Documentos\knowledge-nexus.github.io`); uma
  cópia solta do `.bat` usa `~/nexus` no Ubuntu. O repositório de dados procura-se em
  `NEXUS_DADOS`, `~/dados` ou numa pasta `estudo-dados` ao lado da aplicação; se não houver,
  oferece-se para o clonar para `~/dados` (com o Git do Windows instalado, o login no GitHub
  faz-se no browser). Num PC novo, o Ubuntu precisa do `uv` e das ferramentas de extracção
  (secção 6; o `.bat` diz o que falta) e, para o material público e o R2, das variáveis no
  `~/.bashrc` (secções 3 e 4.2). Com outra distribuição do WSL: `set NEXUS_WSL=<nome>`.
- **«Could not resolve host: github.com»:** o Ubuntu do WSL ficou sem DNS (acontece depois de
  suspender o PC, mudar de rede ou ligar uma VPN). O `.bat` avisa ao arrancar e continua a
  tentar de 10 em 10 s. Para resolver já: no PowerShell do Windows, `wsl --shutdown`, e abre
  o `.bat` de novo. Para não voltar a acontecer, fixa o DNS no Ubuntu:
  ```bash
  printf '[network]\ngenerateResolvConf = false\n' | sudo tee -a /etc/wsl.conf
  ```
  depois `wsl --shutdown` no PowerShell, abre o Ubuntu e:
  ```bash
  sudo rm -f /etc/resolv.conf
  printf 'nameserver 1.1.1.1\nnameserver 8.8.8.8\n' | sudo tee /etc/resolv.conf
  getent hosts github.com   # tem de mostrar um endereço
  ```
  (Numa rede de empresa com nomes internos, usa os servidores de DNS dessa rede em vez destes.)
- **«OSError: [Errno 5] Input/output error: 'git'»:** o Ubuntu do WSL deixou de conseguir ler
  o próprio disco (acontece depois de o Windows suspender ou hibernar, ou com o disco C: cheio,
  onde fica o disco virtual do Ubuntu; às vezes o processo morre com «Bus error»). Não se
  resolve por dentro: ao fim de 3 tentativas seguidas, o `nexus servir` sai com o código 76
  (ou morre com o 135) e o `.bat` corre `wsl --shutdown` e volta a vigiar sozinho (até 4
  vezes; depois pára e pede para veres o disco). Se acontecer muitas vezes, vê o espaço livre no C: e, no Ubuntu,
  `sudo dmesg | grep -i -E "ext4|I/O error"` (erros do disco virtual).
- **Desligar o Actions:** cria a variável `NEXUS_PROCESSAMENTO` com o valor `local` em
  *Settings → Secrets and variables → Actions → Variables* do repositório de dados. O
  workflow passa a aparecer como "skipped" e não gasta minutos. Apaga a variável para voltar
  ao Actions (o `.github/workflows/nexus.yml` tem de ter a linha
  `if: vars.NEXUS_PROCESSAMENTO != 'local'`; actualiza-o com `nexus scaffold … --actualizar`).
- **No Actions:** uma correcção feita na interface (sem nada no depósito) não instala o OCR
  nem reconstrói os índices duas vezes, por isso custa pouco; o que gasta é o OCR.

## 4.2 Originais no Cloudflare R2

Com `storage.backend: r2` no `nexus.yaml` (e `storage.r2_bucket`, `storage.max_gb`), os
originais novos vão para o R2 em vez de `originais/`. O motor lê as credenciais do ambiente:

- `NEXUS_R2_ENDPOINT`, `NEXUS_R2_ACCESS_KEY_ID`, `NEXUS_R2_SECRET_ACCESS_KEY`.
- **Onde estão:** no painel da Cloudflare, *R2 → Manage R2 API Tokens → Create API token*
  (permissão *Object Read & Write*, só para o bucket). A página mostra o *Access Key ID*, o
  *Secret Access Key* (só uma vez) e o endpoint `https://<id da conta>.r2.cloudflarestorage.com`.
- **No teu computador (WSL), para o `vigiar-deposito.bat`:** acrescenta ao fim do
  `~/.bashrc` (abre com `nano ~/.bashrc`):

  ```bash
  export NEXUS_R2_ENDPOINT="https://<id da conta>.r2.cloudflarestorage.com"
  export NEXUS_R2_ACCESS_KEY_ID="<access key id>"
  export NEXUS_R2_SECRET_ACCESS_KEY="<secret access key>"
  ```

  Guarda, fecha a janela do `.bat` e abre-a de novo. Para confirmar, num terminal novo do
  Ubuntu: `env | grep NEXUS_R2` mostra as três. Sem elas, o `nexus servir` avisa ao arrancar.
- **Sem as credenciais**, os ficheiros novos ficam à espera no depósito (não vão para
  `_erros/`) e são processados quando elas existirem; o que versões anteriores mandaram para
  `_erros/` por esse motivo volta sozinho ao depósito.
- **No Actions:** cria-as como segredos do repositório de dados (*Settings → Secrets and
  variables → Actions → Secrets*); o workflow passa-as ao motor (`secrets: inherit`).
- Uma execução que não toca nos originais (ex.: uma correcção) corre sem elas.

## 4.3 Dar acesso temporário a outra pessoa

Para alguém entrar sem conta própria no GitHub. Há dois tipos de código:

- **Acesso total:** a pessoa vê, descarrega, deposita e organiza (cadeiras, cursos,
  instituições, «A rever»…), como tu.
- **Só ver e descarregar:** a pessoa vê e descarrega tudo, incluindo o que é privado, e não
  consegue mudar nada. Não é só a interface a esconder botões: o token tem apenas leitura
  (*Contents: Read-only*), por isso o próprio GitHub recusa qualquer alteração. O código só é
  gerado se o token não conseguir escrever. As marcas de leitura dessa pessoa ficam só no
  browser dela; «Depositar», «A rever» e o resto que muda o material não aparecem.

1. **Administração → Pessoas e acessos → Dar acesso temporário a outra pessoa:** escolhe o tipo de acesso e escreve
   o nome e o prazo.
2. **Criar o token no GitHub:** a página abre já preenchida (nome, prazo e permissões). Em
   *Repository access* escolhe *Only select repositories* e o repositório de dados; depois
   *Generate token* e copia-o.
3. **Cola o token e gera o código** (`KN1-…`). Envia-o só a essa pessoa, por um canal privado.
4. A pessoa abre o site, vai a **Entrar → Recebeste um código de acesso?** e cola-o.

- Com acesso total, quem tem o código faz tudo o que tu fazes no site (ver, depositar,
  organizar), até ao fim do prazo. Cada alteração fica no histórico com «Feito por: <nome>
  (acesso temporário)».
- Para acabar antes do prazo, apaga o token em *GitHub → Settings → Developer settings →
  Personal access tokens*.
- Para uma ajuda duradoura, é melhor convidar a pessoa como colaboradora do repositório de
  dados (com a conta dela): as alterações ficam com o nome dela e retiras o acesso quando
  quiseres.

**Gerir os códigos** (Administração → Pessoas e acessos → «Acessos que deste», só para ti): para cada código vês o
estado, o prazo e o fim do token, e podes:

- **ver o código** outra vez (no browser onde o criaste);
- **mudar o nome** (o lápis ao lado): o código que a pessoa já tem continua a servir, e ela
  passa a ver o nome novo, que também fica nas alterações que fizer;
- **dar mais tempo** (+1 dia, +7 dias) ou **mudar o prazo**: nunca para lá do fim do token;
  para ir além, **renova com um token novo** (gera um código novo para enviares);
- **tornar permanente**: o acesso deixa de ter prazo. Se o token desse código tiver fim (o
  GitHub não deixa prolongá-lo), o código acaba nessa data na mesma: renova-o com um token
  sem prazo (o link já vem assim) e envia o código novo. Na criação, «Sem prazo
  (permanente)» faz isto logo de início. Se a organização impuser um prazo máximo aos
  tokens (*Settings → Personal access tokens* da organização), o GitHub não deixa criar um
  token sem prazo;
- **suspender** e **reactivar**: quem tem o código sai em até 2 minutos e não volta a entrar
  enquanto estiver suspenso;
- **terminar**: deixa de entrar pela interface. Para cortar o acesso de vez, apaga também o
  token no GitHub (a interface leva-te à lista dos teus tokens);
- **juntar à lista** um código que deste antes de esta secção existir.

O registo fica em `acessos.yaml` no repositório de dados, sem os tokens (só uma impressão
SHA-256). Estes controlos valem para quem usa a interface: o token em si continua a funcionar
no GitHub até expirar ou ser apagado, porque o GitHub não deixa mudar o prazo de um token nem
apagá-lo por programa.

## 4.4 Processar num Raspberry Pi (sem o computador ligado)

O Pi faz o mesmo que o `vigiar-deposito.bat`, mas arranca sozinho com ele e actualiza-se
sozinho. Precisa de um **Pi 3, 4 ou 5** com sistema de **64 bits** (no DietPi, a imagem
*ARMv8 64-bit*; os Pi 1, 2 e Zero originais são de 32 bits e não servem), de
preferência **2 GB de memória ou mais** (com 1 GB de swap) e uns **10 GB livres** (o
repositório de dados ocupa perto de 6 GB). O OCR é mais lento do que num computador: uma
digitalização grande demora mais, mas acaba por ser processada.

Fica à parte do que mais corre no Pi: um utilizador próprio (`nexus`), as pastas dele
(`/home/nexus/nexus` e `/home/nexus/dados`), o Python dele e um serviço com prioridade baixa
no processador, no disco e na memória (os outros projectos passam sempre à frente). O OCR
faz uma ou duas páginas de cada vez (`NEXUS_OCR_WORKERS`). Não abre portas nem mexe no Node,
no npm, no cron ou noutras pastas; só acrescenta programas do sistema (OCR, Pandoc,
LibreOffice).

1. **Entrar no Pi:** no Windows, abre o *Terminal* (ou a *Linha de comandos*) e escreve
   `ssh root@DietPi` (ou `ssh root@<IP do Pi>`); a palavra-passe é a do root do DietPi.
2. **Ver se o Pi serve** (não instala nada):

   ```bash
   cd ~ && curl -fsSLO https://raw.githubusercontent.com/Knowledge-Nexus/knowledge-nexus.github.io/main/scripts/raspberry-pi/instalar.sh
   bash instalar.sh --verificar
   ```

3. **Instalar:** `bash instalar.sh`. Pelo caminho:
   - mostra uma chave **pública** e o endereço da página do GitHub onde a pões (*Settings →
     Deploy keys → Add deploy key* do repositório de dados, com *Allow write access*). Essa
     chave só abre o repositório de dados, não expira e retira-se nessa mesma página;
   - traz o repositório de dados sem o histórico (mais rápido e menos espaço);
   - pede o `NEXUS_PUBLICO_TOKEN`, se tiveres página pública (ver 3);
   - pede as credenciais do R2 (se os originais forem para o R2). No computador, vês as tuas
     no Ubuntu com `grep NEXUS_R2 ~/.bashrc`; ao colar a chave secreta não aparece nada no
     ecrã. Ficam em `/etc/knowledge-nexus/ambiente`, que só o root lê.
4. **Fecha o `vigiar-deposito.bat` no computador** (e tira-o do arranque do Windows, se o
   lá puseste): basta um a processar. Se os dois correrem ao mesmo tempo nada se perde, mas
   fazem o trabalho a dobrar.

No dia-a-dia:

- ver o que está a fazer: `journalctl -u knowledge-nexus -f` (Ctrl+C sai da vista, não pára
  o serviço);
- parar e voltar a arrancar: `systemctl stop knowledge-nexus` e `systemctl start knowledge-nexus`;
- actualizar o instalador ou mudar o repositório: corre `bash instalar.sh` outra vez (as
  versões novas da aplicação chegam sozinhas, a cada 10 minutos);
- retirar: `bash instalar.sh --desinstalar` (os dados ficam em `/home/nexus`).

## 4.5 Contas (entrar com email e palavra-passe, ou com o Google)

Com as contas, quem usa o site já não precisa de token nem de conta no GitHub: cria conta na
página de entrada (ícones no canto) e fica à espera até lhe dares acesso, ou entra logo com
um convite teu. Os códigos de acesso (`KN1-…`, 4.3) continuam a funcionar como até aqui, e
tu continuas a entrar como **Administrador** (repositório + token).

- **Como funciona:** o Worker do R2 (`worker/`) passa também a guardar as contas numa base
  de dados do Cloudflare (D1) e é ele que fala com o GitHub, com uma GitHub App instalada só
  no repositório de dados. O browser de quem entra só recebe uma sessão; a credencial do
  GitHub nunca sai do Worker. As palavras-passe e as sessões ficam só como resumos.
- **Níveis de acesso** (escolhes o de cada pessoa em Administração → Pessoas e acessos →
  Contas, e mudas quando quiseres; cada um pode tudo o que o anterior pode):
  - **À espera:** criou conta e ainda não tem acesso (só o material público).
  - **Observador:** vê e lê tudo, também o privado, sem descarregar (sem botões de descarga
    e com o nome da pessoa por cima das páginas). Para mostrar um ficheiro o browser tem de
    o receber, por isso quem souber usar as ferramentas do browser consegue guardá-lo.
  - **Leitor:** também descarrega (um a um ou em zip).
  - **Colaborador:** também deposita material novo (só no depósito).
  - **Organizador:** também arruma («A rever», classificação, nomes, cadeiras, cursos,
    conjuntos, remover), sem mudar o que é público.
  - **Editor:** tudo o que tu fazes na interface, incluindo o que é público.
  - **Gestor:** tudo o que o Editor faz e ainda gere as contas nas Definições: dá acesso a
    quem pede, muda níveis (até Editor), prazos e estados, convida e repõe palavras-passe.
    Não vê os códigos de acesso (levam os teus tokens do GitHub) e não mexe nas contas dos
    Gestores: dar o nível Gestor é só teu.
  Ninguém com conta mexe na configuração (`nexus.yaml`), nos códigos de acesso, nos workflows
  nem nos originais. Não é só a interface a esconder botões: o Worker verifica cada commit
  antes de o aceitar, e cada um leva `Feito por: <nome> (conta <email>)`. Mudar o nível,
  suspender ou pôr um prazo vale logo. Só tu e os Gestores vêem a lista das contas.
- **Ver como cada nível vê:** Administração → «Ver como…» mostra o site com os menus, as
  páginas e os botões de um nível (ou de um código de acesso). É só para veres: nada do que
  fizeres aí é gravado, e «Sair da pré-visualização», na faixa do topo, volta ao normal.
- **Marcas de leitura** de quem entra com conta: na D1, por pessoa (não no repositório).

**Ligar (uma vez, no Ubuntu/WSL, na pasta do repositório da aplicação):**

1. **Base de dados:** já criada (`nexus-contas`, com o `database_id` no `worker/wrangler.toml`).
   Num repositório novo: `cd worker`, `npx wrangler d1 create nexus-contas` e pôr o
   `database_id` nesse ficheiro (por um commit no repositório da aplicação, nunca só na
   cópia local: o `vigiar-deposito.bat` deixa de actualizar se houver alterações locais).
   Depois cria as tabelas: `npx wrangler d1 migrations apply nexus-contas --remote`.
2. **GitHub App** (deixa o Worker ler e escrever só no repositório de dados): abre
   [esta página, já preenchida](https://github.com/settings/apps/new?name=Knowledge%20Nexus%20contas&url=https%3A%2F%2Fknowledge-nexus.github.io&public=false&webhook_active=false&contents=write&actions=read&metadata=read)
   com a sessão do GitHub iniciada na conta dona do repositório de dados (`Knowledge-Nexus`,
   que é uma conta de utilizador: uma App privada só se instala na conta onde é criada) e
   carrega em *Create GitHub App*. Na página da App:
   - anota o **App ID** (no topo);
   - em *Private keys*, carrega em *Generate a private key* (descarrega um `.pem`);
   - em *Install App*, instala-a só no `estudo-dados` (*Only select repositories*).
3. **Segredos do Worker** (ainda em `worker/`):
   - `npx wrangler secret put GITHUB_APP_ID` e escreve o número;
   - `npx wrangler secret put GITHUB_APP_PRIVATE_KEY < /mnt/c/Users/<o teu utilizador>/Downloads/<nome>.pem`
     (o ficheiro que descarregaste; depois podes apagá-lo).
4. **Publicar:** `npx wrangler deploy`. Na página de entrada aparecem «Entrar» e «Criar conta»;
   na Administração («Pessoas e acessos») aparecem «Contas» (pedidos de acesso, papéis,
   prazos, suspender, repor a palavra-passe) e «Convites» (os Gestores vêem-nos nas
   Definições).

**Opcional:**
- **Entrar com Google:** na [Google Cloud Console](https://console.cloud.google.com/apis/credentials),
  *Create credentials → OAuth client ID → Web application*, com o endereço de retorno
  `https://nexus-ficheiros.nightmareftw.workers.dev/contas/google/volta`. Depois
  `npx wrangler secret put GOOGLE_CLIENT_ID`, `npx wrangler secret put GOOGLE_CLIENT_SECRET` e
  `npx wrangler deploy`. Só aceita emails confirmados pelo Google; o mesmo email liga-se à
  conta que já existia.
- **Só por convite:** `SIGNUP = "invite"` no `wrangler.toml` (por defeito, qualquer pessoa cria
  conta e fica à espera).
- **Sem GitHub App:** em vez dos passos 2 e 3, um token fine-grained só para o `estudo-dados`
  (*Contents* leitura e escrita, *Actions* leitura, sem prazo) em
  `npx wrangler secret put GITHUB_TOKEN`. Funciona igual, mas os commits ficam em teu nome.

**Códigos de acesso em qualquer browser:** com as contas ligadas, os códigos KN1-… que
deste ficam guardados no Worker, cifrados, e vês-los na Administração em qualquer browser
onde entres como administrador. Um código feito antes só está no browser onde o criaste: abre
lá a Administração («Pessoas e acessos») uma vez e ele fica guardado. Se já não estiver em lado nenhum, usa «Renovar com
um token novo».

**Esqueceram-se da palavra-passe?** Não há envio de emails: em «Contas», «Repor palavra-passe»
dá-te uma ligação (uma vez, 7 dias) para enviares à pessoa.

## 5. Claude Code sobre o repositório de dados

- Abre uma sessão do Claude Code (web ou WSL2) com o repositório de dados. O hook
  SessionStart instala o motor e as ferramentas.
- Skills disponíveis:
  - `/processar-deposito`: processa localmente (útil quando o Actions está sem minutos);
  - `/rever-classificacoes`: propõe classificações para a fila "A rever";
  - `/inferir-catalogo`: propõe a instituição, o curso e as cadeiras.

## 6. Uso local para desenvolvimento (Windows 11 + WSL2 / Ubuntu)

```bash
sudo apt install tesseract-ocr tesseract-ocr-por tesseract-ocr-eng pandoc p7zip-full \
  libreoffice-writer-nogui libreoffice-impress-nogui libreoffice-calc-nogui
curl -LsSf https://astral.sh/uv/install.sh | sh
corepack enable pnpm
./iniciar            # interface em http://localhost:5173
./iniciar verificar  # lint, tipos e testes
```
