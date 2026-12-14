# Graph Report - knowledge-nexus.github.io  (2026-12-14)

## Corpus Check
- 262 files · ~203,770 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 1, .mako 1)

## Summary
- 3573 nodes · 10891 edges · 135 communities (109 shown, 26 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 1009 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f6dc1528`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Testes do pipeline
- LibraryPage.tsx
- Propostas de catálogo e texto
- Estantes, cursos e configuração
- cli.py
- nexus/questions.py
- watch.py
- pathlib
- context.tsx
- Layout.tsx
- AccessManager.tsx
- public.py
- icons.tsx
- RemoveDocuments.tsx
- WelcomePage.tsx
- AccountsManager.tsx
- test_questions.py
- raspberry-pi/instalar.sh
- types.ts
- Pipeline
- classification
- source.ts
- Testes da classificação
- GitHubDataSource
- pdf.ts
- Fontes de dados e cache
- unpack.py
- document_types
- _Staging
- classifier.py
- useRunner.ts
- package.json
- Contas no Worker
- API das contas (interface)
- Cliente da API GitHub
- deposito/<login>/<lote>/ (entrada e _erros)
- Catálogo de exemplo
- Layout
- Visibility.tsx
- Workflow de CI
- Credencial GitHub do Worker
- read_yaml
- proxy.js
- test_r2.py
- R2BlobStore
- CatalogTab.tsx
- codeproject.py
- CLAUDE.md do repositório de dados (template)
- sqlalchemy
- PracticeStudio.tsx
- Configuração do Biome
- reclassificar
- run.py
- CLAUDE.md
- UploadPage.tsx
- test_serve.py
- en
- filetypes.py
- util.js
- Envio em partes de ficheiros grandes (> 10 MB)
- Configuração TypeScript
- devDependencies
- pipeline.yml
- predefinicoes.yaml
- annotations.ts
- 0001_esquema_base_fase_1.py
- Record
- nexus.yaml (definições e format_version)
- Reader.tsx
- Privacidade e CSP
- ReaderPage
- Skill /rever-classificacoes
- archives
- FakeGitHub
- pathlib
- index.html (entrada da interface)
- formats/__init__.py
- index.js
- Originais no Cloudflare R2 (opcional)
- runner.js
- Workflow Pages
- publish.py
- useApp
- yamlio.py
- env
- SKILL.md
- .run
- nexus.yml
- Scripts da interface
- Visão geral «só GitHub»
- Migração das contas (D1)
- HybridBlobStore
- nexus.yaml do template
- builder.py
- User
- app-ref
- review.py
- vigiar-deposito.sh
- catalog_io.py
- title
- _Corpus
- vite.config.ts
- vocabularios.yaml
- index.ts
- intake.py
- ranks.js
- steps
- PdfViewer.tsx
- Migração dos códigos (D1)
- roles
- Projecto Python
- solution_origins
- builder.py
- re

## God Nodes (most connected - your core abstractions)
1. `DataRepo` - 128 edges
2. `useApp()` - 104 edges
3. `ErrorBox()` - 89 edges
4. `Pipeline` - 80 edges
5. `Button()` - 79 edges
6. `Document` - 74 edges
7. `normalize()` - 56 edges
8. `Record` - 53 edges
9. `deposit()` - 53 edges
10. `Layout` - 52 edges

## Surprising Connections (you probably didn't know these)
- `Processamento do depósito: identificar, deduplicar, extrair (OCR pt), classificar, arrumar` --semantically_similar_to--> `Skill /processar-deposito`  [INFERRED] [semantically similar]
  README.md → backend/nexus/scaffold/template/.claude/skills/processar-deposito/SKILL.md
- `Vocabulários` --references--> `Vocabularies`  [INFERRED]
  docs/modelo-dados.md → backend/nexus/domain/vocab.py
- `Blob` --references--> `BlobRef`  [INFERRED]
  docs/modelo-dados.md → backend/nexus/domain/documents.py
- `Documento (cópia lógica por utilizador)` --references--> `Document`  [INFERRED]
  docs/modelo-dados.md → backend/nexus/domain/documents.py
- `Extracção (texto/<sha>/meta.json)` --references--> `ExtractionMeta`  [INFERRED]
  docs/modelo-dados.md → backend/nexus/domain/extraction.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Ciclo de revisão de classificações pela IA** — backend_nexus_scaffold_template__claude_skills_rever_classificacoes_skill_nexus_revisao_listar, backend_nexus_scaffold_template__claude_skills_rever_classificacoes_skill_nexus_documento_texto, backend_nexus_scaffold_template__claude_skills_rever_classificacoes_skill_proposal_json, backend_nexus_scaffold_template__claude_skills_rever_classificacoes_skill_nexus_revisao_propor, backend_nexus_scaffold_template__claude_skills_processar_deposito_skill_nexus_processar [EXTRACTED 1.00]
- **Pontos de troca preparados para a fase 5** — claude_pontos_de_troca, frontend_src_data_source_datasource, backend_nexus_storage_blobstore_blobstore, backend_nexus_index_search_searchbackend, backend_nexus_index_alembic_versions_0001_esquema_base_fase_1 [EXTRACTED 1.00]
- **Regras que nunca se quebram** — claude_regra_01_sem_material_real, claude_regra_02_repositorio_dados_privado, claude_regra_03_originais_imutaveis, claude_regra_04_pipeline_idempotente, claude_regra_05_deduplicacao_sha256, claude_regra_06_nunca_arrumar_a_sorte, claude_regra_07_nao_sobrepor_campos, claude_regra_08_ia_marcada, claude_regra_09_cursos_sao_dados, claude_regra_10_modo_tutor [EXTRACTED 1.00]
- **Skills do Claude Code no repositório de dados** — backend_nexus_scaffold_template_claude, backend_nexus_scaffold_template__claude_skills_processar_deposito_skill, backend_nexus_scaffold_template__claude_skills_rever_classificacoes_skill, backend_nexus_scaffold_template__claude_skills_inferir_catalogo_skill [EXTRACTED 1.00]
- **Etapas do pipeline nexus processar** — docs_arquitectura_pipeline_processar, docs_arquitectura_etapa_pedidos_catalogo, docs_arquitectura_etapa_recepcao, docs_arquitectura_etapa_reconciliacao, docs_arquitectura_publicacao [EXTRACTED 1.00]
- **Dados pessoais guardados na Cloudflare D1** — frontend_public_privacidade_account_data, frontend_public_privacidade_session_identifier, frontend_public_privacidade_reading_marks, frontend_public_privacidade_cloudflare_d1_storage [EXTRACTED 1.00]

## Communities (135 total, 26 thin omitted)

### Community 0 - "Testes do pipeline"
Cohesion: 0.05
Nodes (79): docx_com_equacao(), _font(), imagem_texto(), notebook(), pasta_exemplo(), pdf_bytes(), pdf_digitalizado(), pdf_nativo() (+71 more)

### Community 1 - "LibraryPage.tsx"
Cohesion: 0.07
Nodes (50): Página da cadeira (UnitDetail), Nome dado pelo dono (classification.title), BundleEditor(), save(), shortPath(), FileBadge(), fileFormat(), FORMATS (+42 more)

### Community 2 - "Propostas de catálogo e texto"
Cohesion: 0.05
Nodes (45): Catalog, contains_unit_phrase(), fix_spacing_accents(), normalize(), _numbers_after(), roman(), sequel_after(), series_number() (+37 more)

### Community 3 - "Estantes, cursos e configuração"
Cohesion: 0.08
Nodes (63): Biblioteca em estantes curso e ano, Editar no sítio (lápis, method: user), Sugestões ao registar (lista de referência pt.json), SuggestInput(), Button(), Notice(), CatalogBundle, CourseRow (+55 more)

### Community 4 - "cli.py"
Cohesion: 0.09
Nodes (36): catalogo_aceitar(), catalogo_exportar(), catalogo_importar(), catalogo_propostas(), catalogo_rejeitar(), documento_mostrar(), documento_texto(), exportar_arvore() (+28 more)

### Community 5 - "nexus/questions.py"
Cohesion: 0.06
Nodes (39): now(), DataRepo, DataRepoError, read_yaml(), Question, QuestionContext, QuestionReview, QuestionSet (+31 more)

### Community 6 - "watch.py"
Cohesion: 0.07
Nodes (15): GitHub, GitHubApiError, Repo, Api, batch_id(), candidate_files(), _move(), Pending (+7 more)

### Community 7 - "pathlib"
Cohesion: 0.06
Nodes (21): config_dir(), DedupSettings, deep_merge(), _defaults(), LimitSettings, load_settings(), PublishingSettings, _Section (+13 more)

### Community 8 - "context.tsx"
Cohesion: 0.06
Nodes (38): Procedimento para mudar o esquema do índice, Pesquisa FTS5 (texto original e normalizado), SQLite WASM em memória no browser (cache IndexedDB), meta.db (índice de metadados), pesquisa.db.gz (FTS5 pages_fts), ACTIVE, AppContext, DataProvider() (+30 more)

### Community 9 - "Layout.tsx"
Cohesion: 0.10
Nodes (36): Brand(), IconBell(), IconBooks(), IconCheckList(), IconHelp(), IconHome(), IconInbox(), IconSearch() (+28 more)

### Community 10 - "AccessManager.tsx"
Cohesion: 0.10
Nodes (45): Acesso temporário (códigos KN1), Gestão dos acessos (acessos.yaml e cofre de códigos), Dar acesso temporário (acesso total ou só ver e descarregar), acessos.yaml (acessos temporários sem tokens), FetchLike, accessesKey(), AccessManager(), change() (+37 more)

### Community 11 - "public.py"
Cohesion: 0.07
Nodes (17): GitError, _auth_env(), build_public_site(), _check_target(), _digest(), github_slug(), PublicResult, publish_public() (+9 more)

### Community 12 - "icons.tsx"
Cohesion: 0.16
Nodes (30): IconArchive(), IconBookOpen(), IconChevronLeft(), IconChevronRight(), IconClearPage(), IconClose(), IconCode(), IconEraser() (+22 more)

### Community 13 - "RemoveDocuments.tsx"
Cohesion: 0.16
Nodes (25): IconTrash(), labelOf(), RemoveButton(), remove(), RemoveDialog(), remove(), RemovedNotice(), undo() (+17 more)

### Community 14 - "WelcomePage.tsx"
Cohesion: 0.10
Nodes (45): Identidade visual (pergaminho, azul-marinho e dourado), Página de apresentação e popups de entrada, App(), signOutAccount(), WelcomeOrHome(), WelcomeRoute(), BRAND, BrandBanner() (+37 more)

### Community 15 - "AccountsManager.tsx"
Cohesion: 0.11
Nodes (24): AccountError, AccountInvite, ACCOUNTS_URL, AccountsConfig, AccountUser, FetchLike, siteLink(), STORAGE_URL (+16 more)

### Community 16 - "test_questions.py"
Cohesion: 0.23
Nodes (16): blocks(), exam(), make_exam(), refused(), _rows(), test_a_missing_question_or_text_between_blocks_is_refused(), test_a_question_rewritten_by_the_ai_is_refused(), test_a_question_using_an_excluded_case_is_not_shown_either() (+8 more)

### Community 17 - "raspberry-pi/instalar.sh"
Cohesion: 0.37
Nodes (11): as_nexus(), ask(), info(), install_all(), say(), set_env(), instalar.sh script, uninstall() (+3 more)

### Community 18 - "types.ts"
Cohesion: 0.05
Nodes (84): AlsoUnitsPicker(), ButtonVariant, certaintyLevel(), ConfidenceBadge(), EditButton(), methodKind(), ReasonList(), ReasonText() (+76 more)

### Community 19 - "Pipeline"
Cohesion: 0.16
Nodes (6): Document, HistoryEntry, Review, Status, member_name(), Pipeline

### Community 20 - "classification"
Cohesion: 0.06
Nodes (29): _text_only(), CLASSIFIER_VERSION (reclassificação), Opção file_uncertain_type (tipo por confirmar), classification, academic_year_start_month, auto_file_threshold, body_pages, enrollment_boost (+21 more)

### Community 21 - "source.ts"
Cohesion: 0.12
Nodes (20): fflate@^0.8.3, yaml@^2.9.1, AccountSession, RepoInfo, GuestInfo, APP_REPOSITORY, buildLotes(), IndexLag (+12 more)

### Community 22 - "Testes da classificação"
Cohesion: 0.11
Nodes (31): Enrollments, UnitEnrollment, _classifier(), _custom(), _doc(), _signal(), test_acronym_must_be_written_as_acronym(), test_ambiguous_goes_to_review_with_alternatives() (+23 more)

### Community 23 - "GitHubDataSource"
Cohesion: 0.13
Nodes (7): readCurrent(), guestName(), GitHubDataSource, nowIso(), pad(), yamlUpdate(), markRemoved()

### Community 24 - "pdf.ts"
Cohesion: 0.24
Nodes (10): closeOnRemoval(), openPdf(), PdfDocument, pdfOutline(), PdfPage, pdfPath(), RANGE_CHUNK_BYTES, RANGE_MIN_BYTES (+2 more)

### Community 25 - "Fontes de dados e cache"
Cohesion: 0.06
Nodes (19): manifest.json (built_from, built_at, SHA-256), clearCache(), Entry, getCached(), openDb(), putCached(), AppData, WorkflowRun (+11 more)

### Community 26 - "unpack.py"
Cohesion: 0.07
Nodes (37): ArchiveSettings, _assemble(), expand_lotes(), _extract(), LoteError, LoteReport, _safe_member(), archive_format() (+29 more)

### Community 27 - "document_types"
Cohesion: 0.15
Nodes (13): document_types, color, excluded_by, extensions, is_assessment, is_fallback, is_submission, is_syllabus (+5 more)

### Community 28 - "_Staging"
Cohesion: 0.14
Nodes (6): BlobRef, Source, DepositItem, ItemError, PartsIncomplete, _Staging

### Community 29 - "classifier.py"
Cohesion: 0.08
Nodes (36): ClassificationSettings, Alternative, Classification, DocumentKind, FieldValue, Reason, ExtractionMeta, contains_phrase() (+28 more)

### Community 30 - "useRunner.ts"
Cohesion: 0.16
Nodes (19): OutputChunk, RUNNER_URL, RunnerMessage, runnerTexts(), RunState, Stream, useRunner(), onMessage() (+11 more)

### Community 31 - "package.json"
Cohesion: 0.05
Nodes (68): dependencies, @bjorn3/browser_wasi_shim@0.4.2, codemirror@6.0.2, @codemirror/commands@6.11.2, @codemirror/lang-cpp@6.0.3, @codemirror/lang-css@6.3.1, @codemirror/lang-html@6.4.12, @codemirror/lang-java@6.0.2 (+60 more)

### Community 32 - "Contas no Worker"
Cohesion: 0.19
Nodes (31): admin(), applyInvite(), cleanEmail(), cleanName(), cleanPassword(), cleanRole(), cleanUntil(), clientIp() (+23 more)

### Community 33 - "API das contas (interface)"
Cohesion: 0.10
Nodes (13): AccountsApi, submit(), submit(), remember(), codesKey(), storeCode(), storedCodes(), api (+5 more)

### Community 34 - "Cliente da API GitHub"
Cohesion: 0.08
Nodes (19): COMPARE_MAX_FILES, Comparison, encodePath(), GitHubClient, GitHubError, toBase64(), TreeEntry, BranchBusyError (+11 more)

### Community 35 - "deposito/<login>/<lote>/ (entrada e _erros)"
Cohesion: 0.18
Nodes (5): Depósito (envio sem organizar), Knowledge Nexus (plataforma de estudo), Repositório da aplicação (público, GitHub Pages), Uso local para desenvolvimento (WSL2), guarda-binarios.sh script

### Community 36 - "Catálogo de exemplo"
Cohesion: 0.06
Nodes (33): degree, name, slug, units, academic_year, assessment_method, assessments, lecturers (+25 more)

### Community 37 - "Layout"
Cohesion: 0.08
Nodes (14): remove_course(), Layout, _render(), scaffold(), ScaffoldReport, _originals(), Criar e remover cursos (courses_remove), Fase 1 (concluída) (+6 more)

### Community 38 - "Visibility.tsx"
Cohesion: 0.20
Nodes (18): IconArrowRight(), IconGlobe(), IconLock(), unitColor(), Choice, ConfirmPublic(), DocChoice, DocumentVisibility() (+10 more)

### Community 39 - "Workflow de CI"
Cohesion: 0.08
Nodes (31): runs-on, steps, runs-on, steps, name, runs-on, steps, jobs (+23 more)

### Community 40 - "Credencial GitHub do Worker"
Cohesion: 0.10
Nodes (20): adminCache, appJwt(), der(), derLength(), HEADERS, importAppKey(), installation, ownerCache (+12 more)

### Community 41 - "read_yaml"
Cohesion: 0.11
Nodes (21): catalog_root(), data_root(), fixed_clock(), git_root(), has(), isolated_cache(), repo(), search_doc_ids() (+13 more)

### Community 42 - "proxy.js"
Cohesion: 0.24
Nodes (18): canRead(), canWrite(), effectiveRole(), requireAdmin(), requireUser(), sessionUser(), adminLogin(), dataRepo() (+10 more)

### Community 43 - "test_r2.py"
Cohesion: 0.18
Nodes (7): QuotaExceeded, FakeS3, _file(), _NotFound, test_hard_cut_when_over_limit(), test_migrate_originals(), test_put_materialize_and_dedup()

### Community 44 - "R2BlobStore"
Cohesion: 0.23
Nodes (5): migrate_originals(), MigrationReport, R2BlobStore, _s3_client(), test_client_only_when_needed()

### Community 45 - "CatalogTab.tsx"
Cohesion: 0.23
Nodes (15): ProposalRow, AcceptAll(), run(), catalogBundle(), CatalogTab(), defaultSlug(), Evidence(), InstitutionChoice (+7 more)

### Community 46 - "codeproject.py"
Cohesion: 0.17
Nodes (14): CodeProjectSettings, ManifestFile, ManifestIgnored, build_bundle(), _code_ratio(), _dirs_of(), files_in(), find_projects() (+6 more)

### Community 47 - "CLAUDE.md do repositório de dados (template)"
Cohesion: 0.16
Nodes (18): Skill /processar-deposito, nexus processar --json, nexus verificar, Resumo do resultado em pt-PT (novos, deduplicados, arrumados, A rever, propostas, erros), Ferramentas de sistema (Tesseract com por, Pandoc, LibreOffice), CLAUDE.md do repositório de dados (template), Estrutura do repositório de dados, deposito/<login>/ (entrada) e _erros/ (falhas com .log) (+10 more)

### Community 48 - "sqlalchemy"
Cohesion: 0.12
Nodes (6): upgrade(), upgrade(), upgrade(), upgrade(), upgrade(), upgrade()

### Community 49 - "PracticeStudio.tsx"
Cohesion: 0.09
Nodes (32): Ask, codeText(), lastLanguage(), Output(), PracticeStudio(), PracticeView, RunStatus(), STREAM_CLASS (+24 more)

### Community 50 - "Configuração do Biome"
Cohesion: 0.08
Nodes (24): noAutofocus, noLabelWithoutControl, css, parser, files, includes, formatter, indentStyle (+16 more)

### Community 51 - "reclassificar"
Cohesion: 0.20
Nodes (10): reclassificar, on, push, workflow_dispatch, branches, paths, default, description (+2 more)

### Community 52 - "run.py"
Cohesion: 0.07
Nodes (28): BundleRef, slugify(), bundle_id(), choose_lead(), key(), folder_name(), folder_of(), FolderGroup (+20 more)

### Community 53 - "CLAUDE.md"
Cohesion: 0.14
Nodes (8): Excepção: material marcado Público (nexus visibilidade, nexus publicar, publishing.public_repo), Marcadores __OWNER__ e __APP_REPOSITORY__, README do repositório de dados (template), Grafo do projecto (graphify), Acções no material ficam no histórico do repositório do dono (nome e email), Knowledge Nexus README, Knowledge Nexus (plataforma de estudo para o ensino superior), Repositório de dados privado processado pelo GitHub Actions

### Community 54 - "UploadPage.tsx"
Cohesion: 0.15
Nodes (25): UploadEntry, Known, prepareUpload(), Row, State, UploadPage(), add(), onDrop() (+17 more)

### Community 55 - "test_serve.py"
Cohesion: 0.06
Nodes (32): migrate(), app_checkout(), app_has_update(), EnvironmentBroken, is_broken(), is_offline(), only_personal(), PublicState (+24 more)

### Community 57 - "en"
Cohesion: 0.24
Nodes (11): labels, labels, exam_seasons, keywords, labels, slug, en, pt-PT (+3 more)

### Community 58 - "filetypes.py"
Cohesion: 0.31
Nodes (3): detect_extension(), mime_of(), _sniff()

### Community 59 - "util.js"
Cohesion: 0.19
Nodes (21): dummyHash(), encoder, ensureTable(), handleCodes(), key(), repoOf(), seal(), unseal() (+13 more)

### Community 60 - "Envio em partes de ficheiros grandes (> 10 MB)"
Cohesion: 0.32
Nodes (7): Envio em partes de ficheiros grandes (> 10 MB), Lotes zip para muitos ficheiros (>= 20), Fluxo de depósito (browser para deposito/<login>/<lote>), Limites conhecidos (tamanho, tempo, privacidade, índice), Formas de depositar (interface, GitHub, pasta vigiada), deposito/<login>/<lote>/ (entrada e _erros), Referência *.ref.yaml (conteúdo já existente)

### Community 61 - "Configuração TypeScript"
Cohesion: 0.11
Nodes (17): compilerOptions, isolatedModules, jsx, lib, module, moduleResolution, noEmit, noFallthroughCasesInSwitch (+9 more)

### Community 62 - "devDependencies"
Cohesion: 0.09
Nodes (22): devDependencies, @biomejs/biome@^2.5.14, jsdom@^30.1.1, tailwindcss@^4.3.3, @testing-library/jest-dom@^7.0.1, @testing-library/react@^16.3.3, @testing-library/user-event@^14.6.7, @types/node@^26.6.3 (+14 more)

### Community 63 - "pipeline.yml"
Cohesion: 0.22
Nodes (8): jobs, processar, name, permissions, actions, contents, runs-on, timeout-minutes

### Community 64 - "predefinicoes.yaml"
Cohesion: 0.10
Nodes (20): code_projects, code_extensions, code_ratio, ignored_dirs, markers, min_code_files, dedup, min_words (+12 more)

### Community 65 - "annotations.ts"
Cohesion: 0.09
Nodes (34): draftKey(), dropDraft(), LoadedMarks, marksKey(), readDraft(), SAVE_DELAY_MS, scope(), useMarkEditor() (+26 more)

### Community 66 - "0001_esquema_base_fase_1.py"
Cohesion: 0.32
Nodes (5): upgrade(), Fase 5: abertura a outros utilizadores, Esquema relacional de partida para a fase 5, Grupo (fase 5), Trabalho (enunciado, tarefas, membros)

### Community 67 - "Record"
Cohesion: 0.09
Nodes (13): Assessment, Record, uuid7(), Removal, Evidence, Generated, SourceRef, Group (+5 more)

### Community 68 - "nexus.yaml (definições e format_version)"
Cohesion: 0.18
Nodes (9): missing_credentials(), unavailable_message(), Serviço knowledge-nexus no Raspberry Pi, Campos obrigatórios para arrumar, Credenciais NEXUS_R2_* (R2 API token), Chave de deploy com escrita para o repositório de dados, Segredo NEXUS_PUBLICO_TOKEN, Processar num Raspberry Pi (guia de instalação) (+1 more)

### Community 69 - "Reader.tsx"
Cohesion: 0.10
Nodes (31): Modo de leitura (Reader), Marcas de leitura, Markdown(), OutlineEntry, ChromeButton(), imageSource(), OutlineList(), PageSource (+23 more)

### Community 70 - "Privacidade e CSP"
Cohesion: 0.36
Nodes (8): Página de privacidade, Dados da conta (nome, email, datas, nível; palavra-passe só como resumo PBKDF2), Base de dados Cloudflare D1 (contas, sessões, marcas de leitura), Entrar com Google (nome, email confirmado, identificador da conta), Marcas de leitura (marcador, sublinhado, caneta), Sessão (identificador aleatório no browser; servidor guarda só um resumo), Tokens de cor da interface (paper, sheet, ink, pen, navy, gold, line), Pedidos do utilizador (mudar nome e palavra-passe; apagar a conta pelo dono)

### Community 71 - "ReaderPage"
Cohesion: 0.33
Nodes (9): ReaderPage(), finish(), onPointerDown(), onPointerMove(), newStrokeId(), simplify(), straighten(), strokeWidth() (+1 more)

### Community 72 - "Skill /rever-classificacoes"
Cohesion: 0.19
Nodes (13): Skill /inferir-catalogo, Rascunho de catálogo (instituição, cursos, cadeiras), nexus catalogo aceitar / rejeitar <id>, nexus catalogo exportar (formato nexus-catalogo), nexus catalogo importar <ficheiro>, nexus catalogo propostas --json, Skill /rever-classificacoes, nexus documento texto <id> --paginas (+5 more)

### Community 73 - "archives"
Cohesion: 0.25
Nodes (8): archives, keep_whole, max_depth, max_entries, max_ratio, max_total_bytes, software_min_entries, software_other_ratio

### Community 74 - "FakeGitHub"
Cohesion: 0.08
Nodes (23): @playwright/test@^1.63.0, b64decode(), decoder, encoder, FakeGitHub, FakeRepo, json(), setup() (+15 more)

### Community 75 - "pathlib"
Cohesion: 0.08
Nodes (41): ExtractionSettings, Check, _libreoffice_works(), run_checks(), _tesseract_langs(), _version(), Manifest, PageMeta (+33 more)

### Community 76 - "index.html (entrada da interface)"
Cohesion: 0.17
Nodes (8): Canais de envio: interface, nexus vigiar ou deposito/__OWNER__/, index.html (entrada da interface), Ícones da marca (/brand/icon-32, icon-64, icon-192), Worker nexus-ficheiros.nightmareftw.workers.dev, CSP da interface (connect-src api.github.com e Worker nexus-ficheiros; wasm-unsafe-eval), Montagem da aplicação (#root e /src/main.tsx), CSP restrita da página de privacidade (default-src none), Interface em knowledge-nexus.github.io (só código)

### Community 77 - "formats/__init__.py"
Cohesion: 0.16
Nodes (7): current_version(), _set_format_version(), _v1_visibility_inherits(), _v3_bundles(), _v4_bundle_lead_choice(), _v5_removed(), Procedimento para mudar FORMAT_VERSION do repositório de dados

### Community 78 - "index.js"
Cohesion: 0.25
Nodes (14): handleAccounts(), SESSION_PREFIX, withCors(), allowed(), authCache, handle(), handleBlob(), keyFor() (+6 more)

### Community 79 - "Originais no Cloudflare R2 (opcional)"
Cohesion: 0.25
Nodes (3): StorageUnavailable, Originais no Cloudflare R2 (opcional), Abertura de PDFs por partes (PDFDataRangeTransport)

### Community 80 - "runner.js"
Cohesion: 0.26
Nodes (11): attach(), blobWorker(), finish(), loadJava(), patchCheerpFrame(), runHtml(), runJava(), runJavaScript() (+3 more)

### Community 81 - "Workflow Pages"
Cohesion: 0.06
Nodes (34): Publicar a interface (Pages com GitHub Actions), runs-on, steps, concurrency, cancel-in-progress, group, environment, needs (+26 more)

### Community 82 - "publish.py"
Cohesion: 0.09
Nodes (15): Git, RemoteBusy, builder_fingerprint(), default_cache_dir(), RunReport, commit_message(), indices_up_to_date(), process_and_publish() (+7 more)

### Community 83 - "useApp"
Cohesion: 0.11
Nodes (52): Home(), PublicShell(), queryClient, Shell(), DocumentPreview(), hasOriginalView(), IMAGE_EXTS, OriginalPane() (+44 more)

### Community 84 - "yamlio.py"
Cohesion: 0.19
Nodes (8): dump_yaml(), _Dumper, model_to_data(), _str_representer(), write_json_if_changed(), write_text_if_changed(), write_yaml_if_changed(), test_yaml_is_deterministic_and_keeps_unknown_fields()

### Community 85 - "env"
Cohesion: 0.20
Nodes (10): GH_TOKEN, GIT_AUTHOR_EMAIL, GIT_AUTHOR_NAME, GIT_COMMITTER_EMAIL, GIT_COMMITTER_NAME, NEXUS_PUBLICO_TOKEN, NEXUS_R2_ACCESS_KEY_ID, NEXUS_R2_ENDPOINT (+2 more)

### Community 87 - ".run"
Cohesion: 0.09
Nodes (14): _v2_duplicate_of(), Detecção de cópias ao depositar (ownedSha), Remover documentos (caixote do lixo, removed: {at, by}), Etapa 2: recepção (deduplicar, desempacotar, extrair), Fluxo de revisão (patch method: user, depois reviewed), Guarda de originais no workflow do repositório de dados, Pipeline nexus processar, Publicação incremental (commit por item, índices a cada dez) (+6 more)

### Community 88 - "nexus.yml"
Cohesion: 0.12
Nodes (16): concurrency, cancel-in-progress, group, jobs, pipeline, name, permissions, actions (+8 more)

### Community 89 - "Scripts da interface"
Cohesion: 0.22
Nodes (9): scripts, build, dev, e2e, format, lint, preview, test (+1 more)

### Community 90 - "Visão geral «só GitHub»"
Cohesion: 0.18
Nodes (4): instalar.sh script, Skills do Claude Code no repositório de dados, GitHub Actions como worker (concurrency), Ramo indices (órfão, um só commit)

### Community 91 - "Migração das contas (D1)"
Cohesion: 0.33
Nodes (8): attempts, attempts_key, invites, marks, sessions, sessions_user, tickets, users

### Community 93 - "nexus.yaml do template"
Cohesion: 0.25
Nodes (7): app, ref, repository, classification, auto_file_threshold, format_version, owner

### Community 94 - "builder.py"
Cohesion: 0.06
Nodes (30): alembic_config(), build_match(), _code_fingerprint(), create_search_db(), _gzip(), merge_hits(), PageRow, _prune_cache() (+22 more)

### Community 95 - "User"
Cohesion: 0.08
Nodes (23): User, effective_visibility(), is_public(), type_key(), Visibility, parse_visibility(), set_document_visibility(), set_type_visibility() (+15 more)

### Community 96 - "app-ref"
Cohesion: 0.20
Nodes (10): default, description, type, app-ref, reclassify, on, workflow_call, default (+2 more)

### Community 97 - "review.py"
Cohesion: 0.13
Nodes (9): CatalogProposal, accept_unit_proposal(), describe(), _get(), propose(), resolve(), ReviewError, set_proposal_status() (+1 more)

### Community 98 - "vigiar-deposito.sh"
Cohesion: 0.29
Nodes (7): Correcção do DNS do WSL («Could not resolve host»), Variável NEXUS_PROCESSAMENTO=local (desligar o Actions), Onde corre o processamento (Actions ou computador), vigiar-deposito.bat (qualquer PC e pasta), git_app(), vigiar-deposito.sh script, UV_PROJECT_ENVIRONMENT

### Community 99 - "catalog_io.py"
Cohesion: 0.07
Nodes (38): CatalogError, _check_slug(), export_bundle(), _given(), import_bundle(), ImportReport, load_catalog(), _merge() (+30 more)

### Community 100 - "title"
Cohesion: 0.33
Nodes (6): title, en, pt-PT, noun, words, work

### Community 102 - "_Corpus"
Cohesion: 0.22
Nodes (3): _Corpus, spy(), spy()

### Community 103 - "vite.config.ts"
Cohesion: 0.12
Nodes (15): @tailwindcss/vite@^4.3.3, vite@^8.3.1, @vitejs/plugin-react@^6.1.1, devWithoutCsp, gzipped, GZIPPED_FILES, MIME, nodeModule() (+7 more)

### Community 104 - "vocabularios.yaml"
Cohesion: 0.21
Nodes (10): Vocabulário do repositório de dados substitui o da aplicação, assessment_types, keywords, patterns, slug, generic_terms, version, Instituição (+2 more)

### Community 106 - "intake.py"
Cohesion: 0.19
Nodes (12): _catalog_failed(), deposit_status(), _failed(), _log_fields(), _short(), is_junk(), _batch_items(), _batch_options() (+4 more)

### Community 107 - "ranks.js"
Cohesion: 0.15
Nodes (16): Contas no Worker do Cloudflare (D1), Níveis de conta (none, viewer, reader, contributor, organizer, editor), Ligar as contas (D1, GitHub App, segredos do Worker), Entrar com Google (OAuth), GitHub App do Worker (Knowledge Nexus contas), Só por convite (SIGNUP = invite), rankCapabilities(), atLeast() (+8 more)

### Community 108 - "steps"
Cohesion: 0.14
Nodes (14): steps, id, if, name, run, uses, with, fetch-depth (+6 more)

### Community 109 - "PdfViewer.tsx"
Cohesion: 0.14
Nodes (18): Drag, useDragScroll(), MarksLayer(), pageUnitsHeight(), StrokeShape(), pageSize(), renderPage(), PdfViewer() (+10 more)

### Community 113 - "roles"
Cohesion: 0.40
Nodes (5): roles, keywords, labels, patterns, slug

### Community 117 - "solution_origins"
Cohesion: 0.40
Nodes (5): solution_origins, is_fallback, keywords, labels, slug

### Community 126 - "builder.py"
Cohesion: 0.10
Nodes (10): fixed(), Topic, BuildResult, _dump(), _file_info(), _flatten_topics(), _strip_reasons(), kept() (+2 more)

### Community 127 - "re"
Cohesion: 0.07
Nodes (24): _label(), Term, TitleRule, TitleVariant, Vocabularies, _author_strength(), _authors(), _clean() (+16 more)

## Knowledge Gaps
- **12 isolated node(s):** `nexus`, `UV_PROJECT_ENVIRONMENT`, `Ferramentas de sistema (Tesseract com por, Pandoc, LibreOffice)`, `Português europeu, grafia pré-Acordo`, `Modo tutor (sem resoluções completas sem pedido explícito)` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 975 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **26 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `normalize()` connect `Propostas de catálogo e texto` to `review.py`, `Estantes, cursos e configuração`, `catalog_io.py`, `public.py`, `Pipeline`, `run.py`, `classification`, `Testes da classificação`, `builder.py`, `classifier.py`, `builder.py`, `re`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **Are the 59 inferred relationships involving `DataRepo` (e.g. with `Vocabularies` and `export_tree()`) actually correct?**
  _`DataRepo` has 59 INFERRED edges - model-reasoned connections that need verification._
- **What connects `nexus`, `UV_PROJECT_ENVIRONMENT`, `Ferramentas de sistema (Tesseract com por, Pandoc, LibreOffice)` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Testes do pipeline` be split into smaller, more focused modules?**
  _Cohesion score 0.05420353982300885 - nodes in this community are weakly interconnected._
- **Why does `normalize()` connect `Estantes, cursos e configuração` to `LibraryPage.tsx`, `Propostas de catálogo e texto`, `context.tsx`, `types.ts`, `classification`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Are the 31 inferred relationships involving `Pipeline` (e.g. with `BlobRef` and `BundleRef`) actually correct?**
  _`Pipeline` has 31 INFERRED edges - model-reasoned connections that need verification._
- **Should `LibraryPage.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07211538461538461 - nodes in this community are weakly interconnected._