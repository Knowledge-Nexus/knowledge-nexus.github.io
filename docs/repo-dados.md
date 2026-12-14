# Repositório de dados (privado)

Criado por `nexus scaffold <pasta> --dono <login>` ou pelo assistente da interface.
Formato versionado por `format_version` em `nexus.yaml` (migrações: `nexus migrar`).

```
nexus.yaml                           definições (sobrepõem config/predefinicoes.yaml)
CLAUDE.md, .claude/                  regras e skills para o Claude Code
.github/workflows/nexus.yml          chama o pipeline reutilizável da aplicação
catalogo/vocabularios.yaml           tipos de documento, papéis, origens, avaliações, épocas
catalogo/<inst>/instituicao.yaml
catalogo/<inst>/cursos/<curso>.yaml  curso + cadeiras (ano curricular, semestre; de outra instituição: <inst>/<slug>)
catalogo/<inst>/ucs/<uc>.yaml        cadeira: código, sigla, aliases, palavras-chave, docentes,
                                     tópicos, edições (ano lectivo, método, avaliações)
catalogo/_importar/*.yaml            pedidos da interface (aplicados e apagados pelo motor)
utilizadores/<login>.yaml            perfil, preferências (modo tutor), inscrições
grupos/<grupo>.yaml                  (fase 5)
deposito/<login>/<lote>/…            entrada; _erros/<lote>/… + .log
originais/<aa>/<sha256>.<ext>        imutáveis
documentos/<uuid7>.yaml              cópia lógica por utilizador
texto/<sha256>/                      documento.md, paginas/0001.md…, meta.json, render.pdf
revisao/propostas/<id>.yaml          cadeira/curso/instituição propostos, com evidência
acessos.yaml                         acessos temporários dados pelo dono (sem os tokens); o motor ignora-o
anotacoes/<login>/<id>.json          marcas de leitura de cada pessoa (convidados: anotacoes/convidados/…);
                                     o motor ignora-as e o `nexus servir` não processa por causa delas
anotacoes/programar/<id>/<pessoa>.json  resoluções do modo de programação (uma por pessoa e documento;
                                     quem tem acesso vê as dos outros); também ignoradas pelo motor
gerado/<sha256>/perguntas.yaml       banco de perguntas de um enunciado (tal e qual; só com
                                     `nexus perguntas propor`)
gerado/<sha256>/…                    (fase 2) material gerado, sempre com proveniência
ramo indices                         manifest.json, meta.db, pesquisa-00…0f.db.gz (derivados)
```

## Exemplos

`documentos/<id>.yaml` (resumido):

```yaml
id: 01a0effb-7de0-7267-b012-873ec5d758f0
owner: aluna
kind: file                     # file | archive | code_project
blob: {sha256: 2fdb…, size: 1834, ext: pdf, mime: application/pdf}
sources:
  - {via: upload, path: AM1/Exame_Recurso_2023-24.pdf, batch: 20251001T100000Z-abcd}
visibility: private            # private | group:<slug> | unit_edition
status: filed                  # received → extracted → classified → filed → enriched → reviewed
classification:
  unit:
    value: ufe/am1
    confidence: 0.893
    method: heuristic          # heuristic | user | ai:<agente>
    reasons:
      - {code: unit.name, params: {value: Análise Matemática I}, source: header, weight: 3.0}
    alternatives: []
  document_type: {value: enunciados-avaliacao, confidence: 0.804, …}
  academic_year: {value: 2023-2024, …}
  assessment_type: {value: exame, …}
  exam_season: {value: recurso, …}
  role: {value: statement, …}
classifier_version: 1
review: null                   # ou {status: open, reasons: [...], opened_at: …}
filed_name: 2023-2024_exame-recurso-enunciado.pdf
notes: ""
near_duplicates_dismissed: []
removed: null                  # caixote do lixo: {at: 2026-11-04T10:00:00Z, by: aluna}
```

`deposito/<login>/<lote>/<nome>.ref.yaml` (conteúdo já existente):

```yaml
sha256: 2fdb509932681fda6e9235c766ab56a593dd3dd49ea45bb5a52e2733bc40ee13
path: AM1/exame.pdf
```

Ficheiros com mais de 10 MB enviados pela interface ou pelo `nexus vigiar` chegam em
partes, porque a API do GitHub recusa blobs grandes. O motor junta-as, confirma o tamanho
e o SHA-256, e só então recebe o ficheiro; se faltarem partes, espera pela próxima execução.

```
deposito/<login>/<lote>/AM1/slides.pdf.nexus-part-0001   (10 MB)
deposito/<login>/<lote>/AM1/slides.pdf.nexus-part-0002   (resto)
deposito/<login>/<lote>/AM1/slides.pdf.nexus-parts.yaml
```

```yaml
path: AM1/slides.pdf
size: 15728640
sha256: 9c1f…
parts: 2
```

`catalogo/_importar/<data>.yaml` (pedido da interface):

```yaml
format: nexus-catalogo
version: 1
institutions:
  - slug: ufe
    name: Universidade Fictícia de Exemplo
    units: [{slug: tgi, name: Teoria dos Grafos Imaginários}]
proposals: {accept: [unit-teoria-dos-grafos-imaginarios]}
```

## Índices (`meta.db`, `pesquisa-*.db.gz`)

- **`meta.db`** tem as tabelas `meta`, `institutions`, `courses`, `units`, `course_units`,
  `unit_editions`, `topics`, `vocab_terms`, `users`, `documents`, `near_duplicates`,
  `proposals` e `extractions`. O esquema está em `backend/nexus/index/schema.py`.
- **`pesquisa-00.db.gz` … `pesquisa-0f.db.gz`**: a pesquisa em partes (esquema de pesquisa
  2). Cada documento vai para a parte dada pelo início do seu SHA-256; cada parte é uma base
  SQLite comprimida com gzip, com a tabela `pages` (o texto de cada página, uma vez, e as
  colunas para filtros e visibilidade) e o índice FTS5 `pages_fts` com conteúdo externo
  (`text` e `norm`, a versão normalizada, que só fica no índice). Sem datas lá dentro: uma
  parte cujas páginas não mudaram fica igual byte a byte, não volta a ser enviada para o
  GitHub nem descarregada pelo browser. Se uma parte passar dos 90 MB comprimida, o número
  de partes dobra (o GitHub recusa ficheiros acima de 100 MB). A interface descarrega as
  partes, abre-as no browser e junta os resultados como o motor (`merge_hits`). O motor guarda
  as partes que constrói na sua cache (`~/.cache/nexus/pesquisa/`, que o Actions também guarda
  entre execuções) e, na vez seguinte, copia as que têm o mesmo conteúdo em vez de as refazer
  (normalizar o texto e criar o índice é o mais demorado: com 19 500 páginas, 23 s para tudo,
  2 s quando muda um documento); as que não se usam há duas semanas saem da cache.
- **`manifest.json`** guarda `built_from` (o commit de `main`), `built_at`, `search.shards`
  (as partes, por ordem) e o SHA-256 de cada ficheiro. É com ele que a interface decide se precisa de descarregar de novo.
  Nos índices privados leva ainda `deposit` (`nexus/index/deposit.py`): o que ficou no
  depósito depois de processar (`waiting`; com `kind` e `reason` os que estão parados:
  `storage` sem onde guardar o original, `tool` falta uma ferramenta, `parts` envio incompleto,
  `error` lote que não abre), o que foi para `_erros/` (`failed`, com o erro do `.log`, sem os
  caminhos do computador que processou) e os pedidos de catálogo recusados (`catalog_failed`).
  Listam-se no máximo 100 de cada, com os totais. Os índices públicos não o têm.
