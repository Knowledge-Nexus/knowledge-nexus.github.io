# Graph Report - knowledge-nexus.github.io  (2026-12-14)

## Corpus Check
- 271 files · ~214,303 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 1, .mako 1)

## Summary
- 3788 nodes · 11405 edges · 146 communities (103 shown, 43 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 1020 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `243f6acb`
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
- GitRepoBlobStore
- MetaIndex
- AdminPage.tsx
- AccessManager.tsx
- public.py
- icons.tsx
- DocumentQueue.tsx
- App.tsx
- Turtle
- test_questions.py
- raspberry-pi/instalar.sh
- types.ts
- Pipeline
- classification
- test_index_publish.py
- Testes da classificação
- context.tsx
- CodeEditor.tsx
- DataSource
- unpack.py
- document_types
- _Staging
- classifier.py
- useRunner.ts
- dependencies
- Contas no Worker
- API das contas (interface)
- GitHubDataSource
- deposito/<login>/<lote>/ (entrada e _erros)
- Catálogo de exemplo
- Layout
- normalize
- Workflow de CI
- Credencial GitHub do Worker
- read_yaml
- github.js
- r2.py
- _Screen
- conftest.py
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
- CurricularUnit
- util.js
- turtle.py
- Configuração TypeScript
- devDependencies
- pipeline.yml
- predefinicoes.yaml
- annotations.ts
- ._state
- Record
- DocumentRow
- Reader.tsx
- Privacidade e CSP
- ._goto
- Skill /rever-classificacoes
- gerar.py
- FakeGitHub
- pathlib
- queries.ts
- formats/__init__.py
- index.js
- Vec2D
- createTurtleView
- Workflow Pages
- publish.py
- test_domain.py
- yamlio.py
- env
- SKILL.md
- .run
- nexus.yml
- Scripts da interface
- Skills do Claude Code no repositório de dados
- Migração das contas (D1)
- PublicDataSource
- nexus.yaml do template
- builder.py
- Repositório de dados (privado)
- app-ref
- review.py
- vigiar-deposito.sh
- catalog_io.py
- unitGroups.test.ts
- screenshots.spec.ts
- vite.config.ts
- vocabularios.yaml
- index.ts
- build_indices
- ranks.js
- steps
- DocumentViewer.tsx
- Migração dos códigos (D1)
- search.ts
- Projecto Python
- title_parts
- extraction
- pipeline
- re
- ReadonlyDb
- Vocabularies
- steps
- remove_course
- _Channel
- group_folder
- main

## God Nodes (most connected - your core abstractions)
1. `DataRepo` - 128 edges
2. `useApp()` - 109 edges
3. `ErrorBox()` - 89 edges
4. `Button()` - 82 edges
5. `Pipeline` - 80 edges
6. `Document` - 74 edges
7. `Turtle` - 68 edges
8. `normalize()` - 56 edges
9. `GitHubDataSource` - 54 edges
10. `Record` - 53 edges

## Surprising Connections (you probably didn't know these)
- `A IA é discreta (certeza em palavras, sugestão automática)` --references--> `ConfidenceBadge()`  [INFERRED]
  CLAUDE.md → frontend/src/components/ui.tsx
- `Cadeira só no texto fica abaixo do limiar (BODY_ONLY_MAX)` --references--> `_text_only()`  [INFERRED]
  CLAUDE.md → backend/nexus/pipeline/classify/classifier.py
- `Versão do extractor (provoca nova extracção)` --references--> `expected_extractor()`  [INFERRED]
  CLAUDE.md → backend/nexus/pipeline/extract/__init__.py
- `Vocabulários` --references--> `Vocabularies`  [INFERRED]
  docs/modelo-dados.md → backend/nexus/domain/vocab.py
- `Documento (cópia lógica por utilizador)` --references--> `Document`  [INFERRED]
  docs/modelo-dados.md → backend/nexus/domain/documents.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Ciclo de revisão de classificações pela IA** — backend_nexus_scaffold_template__claude_skills_rever_classificacoes_skill_nexus_revisao_listar, backend_nexus_scaffold_template__claude_skills_rever_classificacoes_skill_nexus_documento_texto, backend_nexus_scaffold_template__claude_skills_rever_classificacoes_skill_proposal_json, backend_nexus_scaffold_template__claude_skills_rever_classificacoes_skill_nexus_revisao_propor, backend_nexus_scaffold_template__claude_skills_processar_deposito_skill_nexus_processar [EXTRACTED 1.00]
- **Pontos de troca preparados para a fase 5** — claude_pontos_de_troca, frontend_src_data_source_datasource, backend_nexus_storage_blobstore_blobstore, backend_nexus_index_search_searchbackend, backend_nexus_index_alembic_versions_0001_esquema_base_fase_1 [EXTRACTED 1.00]
- **Regras que nunca se quebram** — claude_regra_01_sem_material_real, claude_regra_02_repositorio_dados_privado, claude_regra_03_originais_imutaveis, claude_regra_04_pipeline_idempotente, claude_regra_05_deduplicacao_sha256, claude_regra_06_nunca_arrumar_a_sorte, claude_regra_07_nao_sobrepor_campos, claude_regra_08_ia_marcada, claude_regra_09_cursos_sao_dados, claude_regra_10_modo_tutor [EXTRACTED 1.00]
- **Skills do Claude Code no repositório de dados** — backend_nexus_scaffold_template_claude, backend_nexus_scaffold_template__claude_skills_processar_deposito_skill, backend_nexus_scaffold_template__claude_skills_rever_classificacoes_skill, backend_nexus_scaffold_template__claude_skills_inferir_catalogo_skill [EXTRACTED 1.00]
- **Etapas do pipeline nexus processar** — docs_arquitectura_pipeline_processar, docs_arquitectura_etapa_pedidos_catalogo, docs_arquitectura_etapa_recepcao, docs_arquitectura_etapa_reconciliacao, docs_arquitectura_publicacao [EXTRACTED 1.00]
- **Dados pessoais guardados na Cloudflare D1** — frontend_public_privacidade_account_data, frontend_public_privacidade_session_identifier, frontend_public_privacidade_reading_marks, frontend_public_privacidade_cloudflare_d1_storage [EXTRACTED 1.00]

## Communities (146 total, 43 thin omitted)

### Community 0 - "Testes do pipeline"
Cohesion: 0.09
Nodes (54): pdf_nativo(), deposit(), docs(), _lote(), run(), _split(), test_ai_proposal_never_overrides_user(), test_archive_with_too_many_entries_is_kept_whole() (+46 more)

### Community 1 - "LibraryPage.tsx"
Cohesion: 0.07
Nodes (63): BundleEditor(), save(), shortPath(), FileBadge(), fileFormat(), FORMATS, IconDownload(), IconLock() (+55 more)

### Community 2 - "Propostas de catálogo e texto"
Cohesion: 0.06
Nodes (40): Catalog, contains_unit_phrase(), _numbers_after(), roman(), sequel_after(), series_number(), acceptable(), _clean() (+32 more)

### Community 3 - "Estantes, cursos e configuração"
Cohesion: 0.08
Nodes (69): Biblioteca em estantes curso e ano, Editar no sítio (lápis, method: user), Sugestões ao registar (lista de referência pt.json), SuggestInput(), Button(), ErrorBox(), Notice(), unitColor() (+61 more)

### Community 4 - "cli.py"
Cohesion: 0.09
Nodes (34): catalogo_aceitar(), catalogo_exportar(), catalogo_importar(), catalogo_propostas(), catalogo_rejeitar(), documento_mostrar(), documento_texto(), exportar_arvore() (+26 more)

### Community 5 - "nexus/questions.py"
Cohesion: 0.06
Nodes (32): fixed(), now(), Generated, SourceRef, Question, QuestionContext, QuestionReview, QuestionSet (+24 more)

### Community 6 - "watch.py"
Cohesion: 0.05
Nodes (23): deep_merge(), _defaults(), load_settings(), GitHub, GitHubApiError, Repo, Api, batch_id() (+15 more)

### Community 8 - "MetaIndex"
Cohesion: 0.13
Nodes (7): MetaIndex, parse(), parsePages(), NearDuplicate, ProposalRow, UserRow, UnitChoice

### Community 9 - "AdminPage.tsx"
Cohesion: 0.09
Nodes (56): IconArrowRight(), IconCheckList(), IconGlobe(), IconShield(), AccountWatcher(), GuestBanner(), buttonClass(), Card() (+48 more)

### Community 10 - "AccessManager.tsx"
Cohesion: 0.06
Nodes (73): Acesso temporário (códigos KN1), Gestão dos acessos (acessos.yaml e cofre de códigos), Dar acesso temporário (acesso total ou só ver e descarregar), AccountSession, RepoInfo, RepoRef, GuestInfo, APP_REPOSITORY (+65 more)

### Community 11 - "public.py"
Cohesion: 0.09
Nodes (14): GitError, _auth_env(), build_public_site(), _check_target(), _digest(), github_slug(), PublicResult, publish_public() (+6 more)

### Community 12 - "icons.tsx"
Cohesion: 0.09
Nodes (57): Brand(), IconArchive(), IconBell(), IconBookOpen(), IconBooks(), IconChevronLeft(), IconChevronRight(), IconClearPage() (+49 more)

### Community 13 - "DocumentQueue.tsx"
Cohesion: 0.07
Nodes (56): Empty(), QuestionsToVerify, AcceptAll(), run(), catalogBundle(), CatalogTab(), defaultSlug(), Evidence() (+48 more)

### Community 14 - "App.tsx"
Cohesion: 0.05
Nodes (83): Identidade visual (pergaminho, azul-marinho e dourado), Página de apresentação e popups de entrada, App(), Home(), queryClient, Shell(), signOutAccount(), WelcomeOrHome() (+75 more)

### Community 16 - "test_questions.py"
Cohesion: 0.15
Nodes (21): DataRepo, DataRepoError, blocks(), exam(), make_exam(), refused(), _rows(), test_a_missing_question_or_text_between_blocks_is_refused() (+13 more)

### Community 17 - "raspberry-pi/instalar.sh"
Cohesion: 0.28
Nodes (14): Serviço knowledge-nexus no Raspberry Pi, Chave de deploy com escrita para o repositório de dados, Processar num Raspberry Pi (guia de instalação), as_nexus(), ask(), info(), install_all(), say() (+6 more)

### Community 18 - "types.ts"
Cohesion: 0.05
Nodes (82): Nome dado pelo dono (classification.title), PublicShell(), AlsoUnitsPicker(), ButtonVariant, certaintyLevel(), ConfidenceBadge(), EditButton(), methodKind() (+74 more)

### Community 19 - "Pipeline"
Cohesion: 0.10
Nodes (8): Document, HistoryEntry, Status, member_name(), eligibility(), pending(), pending(), Remover documentos (caixote do lixo, removed: {at, by})

### Community 20 - "classification"
Cohesion: 0.07
Nodes (30): Opção file_uncertain_type (tipo por confirmar), classification, academic_year_start_month, auto_file_threshold, body_pages, enrollment_boost, file_uncertain_type, header_chars (+22 more)

### Community 21 - "test_index_publish.py"
Cohesion: 0.12
Nodes (15): alembic_config(), shard_files(), git(), _prepare(), _row(), test_alembic_baseline_matches_schema(), test_cli_end_to_end(), test_meta_db_contents() (+7 more)

### Community 22 - "Testes da classificação"
Cohesion: 0.13
Nodes (26): _classifier(), _custom(), _doc(), test_acronym_must_be_written_as_acronym(), test_ambiguous_goes_to_review_with_alternatives(), test_assessment_date_variant_and_ordinal(), test_enrolled_units_are_preferred(), test_exam_statement_is_confident() (+18 more)

### Community 23 - "context.tsx"
Cohesion: 0.19
Nodes (9): ACTIVE, AppContext, AppData, DataProvider(), LAG_INTERVAL_MS, useSearchIndex(), WorkflowRun, searchFiles() (+1 more)

### Community 24 - "CodeEditor.tsx"
Cohesion: 0.07
Nodes (27): codemirror@6.0.2, @codemirror/commands@6.11.2, @codemirror/lang-cpp@6.0.3, @codemirror/lang-css@6.3.1, @codemirror/lang-html@6.4.12, @codemirror/lang-java@6.0.2, @codemirror/lang-javascript@6.2.5, @codemirror/lang-python@6.2.1 (+19 more)

### Community 26 - "unpack.py"
Cohesion: 0.06
Nodes (44): ArchiveSettings, _assemble(), expand_lotes(), _extract(), LoteError, LoteReport, _safe_member(), archive_format() (+36 more)

### Community 27 - "document_types"
Cohesion: 0.11
Nodes (19): document_types, color, excluded_by, extensions, is_assessment, is_fallback, is_submission, is_syllabus (+11 more)

### Community 28 - "_Staging"
Cohesion: 0.12
Nodes (14): uuid7(), BlobRef, DocumentKind, Review, Source, sha256_file(), DepositItem, default_cache_dir() (+6 more)

### Community 29 - "classifier.py"
Cohesion: 0.07
Nodes (32): Alternative, Classification, FieldValue, Reason, contains_phrase(), inherit(), Classifier, pick() (+24 more)

### Community 30 - "useRunner.ts"
Cohesion: 0.23
Nodes (13): runnerTexts(), useRunner(), onMessage(), cleanJavaDiagnostics(), cString(), HELPER_SOURCE, JAVA_HELPER, JAVA_STREAMS (+5 more)

### Community 31 - "dependencies"
Cohesion: 0.05
Nodes (37): dependencies, @bjorn3/browser_wasi_shim@0.4.2, fake-indexeddb@6.2.8, fflate@^0.8.3, @fontsource/cinzel@^5.3.0, @fontsource-variable/inter@^5.3.0, @fontsource-variable/source-serif-4@^5.3.0, katex@^0.18.9 (+29 more)

### Community 32 - "Contas no Worker"
Cohesion: 0.17
Nodes (36): admin(), applyInvite(), cleanEmail(), cleanName(), cleanPassword(), cleanRole(), cleanUntil(), clientIp() (+28 more)

### Community 34 - "GitHubDataSource"
Cohesion: 0.05
Nodes (29): Entry, getCached(), openDb(), putCached(), encodePath(), GitHubClient, toBase64(), TreeEntry (+21 more)

### Community 36 - "Catálogo de exemplo"
Cohesion: 0.06
Nodes (33): degree, name, slug, units, academic_year, assessment_method, assessments, lecturers (+25 more)

### Community 38 - "normalize"
Cohesion: 0.13
Nodes (16): ClassificationSettings, fix_spacing_accents(), normalize(), strip_accents(), _unify_spelling(), material_folder(), check(), compile_terms() (+8 more)

### Community 39 - "Workflow de CI"
Cohesion: 0.08
Nodes (31): runs-on, steps, runs-on, steps, name, runs-on, steps, jobs (+23 more)

### Community 40 - "Credencial GitHub do Worker"
Cohesion: 0.14
Nodes (9): resetGitHubCache(), call(), fakeGitHub(), HEAD, push(), setRole(), sha(), signup() (+1 more)

### Community 41 - "read_yaml"
Cohesion: 0.13
Nodes (22): read_yaml(), parse_visibility(), set_document_visibility(), set_type_visibility(), set_unit_visibility(), SharingError, search_doc_ids(), _configure() (+14 more)

### Community 42 - "github.js"
Cohesion: 0.16
Nodes (24): effectiveRole(), adminCache, adminLogin(), appJwt(), dataRepo(), der(), derLength(), github() (+16 more)

### Community 43 - "r2.py"
Cohesion: 0.06
Nodes (20): BlobStore, migrate_originals(), MigrationReport, _originals(), _sha256(), HybridBlobStore, missing_credentials(), QuotaExceeded (+12 more)

### Community 45 - "conftest.py"
Cohesion: 0.12
Nodes (9): catalog_root(), data_root(), fixed_clock(), git_root(), has(), isolated_cache(), repo(), build() (+1 more)

### Community 46 - "codeproject.py"
Cohesion: 0.14
Nodes (20): CodeProjectSettings, Manifest, ManifestFile, ManifestIgnored, build_bundle(), _code_ratio(), _dirs_of(), files_in() (+12 more)

### Community 47 - "CLAUDE.md do repositório de dados (template)"
Cohesion: 0.14
Nodes (19): Skill /processar-deposito, nexus processar --json, nexus verificar, Resumo do resultado em pt-PT (novos, deduplicados, arrumados, A rever, propostas, erros), Ferramentas de sistema (Tesseract com por, Pandoc, LibreOffice), CLAUDE.md do repositório de dados (template), Estrutura do repositório de dados, deposito/<login>/ (entrada) e _erros/ (falhas com .log) (+11 more)

### Community 48 - "sqlalchemy"
Cohesion: 0.07
Nodes (17): upgrade(), upgrade(), upgrade(), upgrade(), upgrade(), upgrade(), upgrade(), Fase 3: pesquisa semântica, flashcards FSRS e simulados (+9 more)

### Community 49 - "PracticeStudio.tsx"
Cohesion: 0.07
Nodes (37): Ask, codeText(), lastLanguage(), Output(), PracticeStudio(), PracticeView, RunStatus(), STREAM_CLASS (+29 more)

### Community 50 - "Configuração do Biome"
Cohesion: 0.08
Nodes (24): noAutofocus, noLabelWithoutControl, css, parser, files, includes, formatter, indentStyle (+16 more)

### Community 51 - "reclassificar"
Cohesion: 0.20
Nodes (10): reclassificar, on, push, workflow_dispatch, branches, paths, default, description (+2 more)

### Community 52 - "run.py"
Cohesion: 0.08
Nodes (22): BundleRef, slugify(), bundle_id(), choose_lead(), key(), folder_name(), folder_of(), FolderGroup (+14 more)

### Community 53 - "CLAUDE.md"
Cohesion: 0.14
Nodes (9): Excepção: material marcado Público (nexus visibilidade, nexus publicar, publishing.public_repo), Marcadores __OWNER__ e __APP_REPOSITORY__, README do repositório de dados (template), Canais de envio: interface, nexus vigiar ou deposito/__OWNER__/, Grafo do projecto (graphify), Acções no material ficam no histórico do repositório do dono (nome e email), Knowledge Nexus README, Interface em knowledge-nexus.github.io (só código) (+1 more)

### Community 54 - "UploadPage.tsx"
Cohesion: 0.10
Nodes (33): UploadEntry, DepositState, More(), NotificationList(), Notifications(), requestDate(), Section(), validDate() (+25 more)

### Community 55 - "test_serve.py"
Cohesion: 0.06
Nodes (29): app_checkout(), app_has_update(), EnvironmentBroken, is_broken(), is_offline(), PublicState, publish_public_if_due(), serve() (+21 more)

### Community 57 - "en"
Cohesion: 0.12
Nodes (21): assessment_types, keywords, labels, patterns, slug, labels, exam_seasons, keywords (+13 more)

### Community 58 - "CurricularUnit"
Cohesion: 0.13
Nodes (10): Course, CurricularUnit, unit_key(), UnitEdition, Cursos com cadeiras de outras instituições, Calendário e plano de estudo, Curso, Edição da cadeira (+2 more)

### Community 59 - "util.js"
Cohesion: 0.21
Nodes (19): encoder, ensureTable(), handleCodes(), key(), repoOf(), seal(), unseal(), base64url() (+11 more)

### Community 60 - "turtle.py"
Cohesion: 0.12
Nodes (9): _getpen(), _nexus_flush(), Screen(), _screen_function(), function(), Terminator, _turtle_function(), function() (+1 more)

### Community 61 - "Configuração TypeScript"
Cohesion: 0.11
Nodes (17): compilerOptions, isolatedModules, jsx, lib, module, moduleResolution, noEmit, noFallthroughCasesInSwitch (+9 more)

### Community 62 - "devDependencies"
Cohesion: 0.08
Nodes (32): devDependencies, @biomejs/biome@^2.5.14, jsdom@^30.1.1, tailwindcss@^4.3.3, @tailwindcss/vite@^4.3.3, @testing-library/jest-dom@^7.0.1, @testing-library/react@^16.3.3, @testing-library/user-event@^14.6.7 (+24 more)

### Community 63 - "pipeline.yml"
Cohesion: 0.20
Nodes (9): .github/workflows/nexus.yml do repositório de dados, jobs, processar, name, permissions, actions, contents, runs-on (+1 more)

### Community 64 - "predefinicoes.yaml"
Cohesion: 0.10
Nodes (19): archives, keep_whole, max_depth, max_entries, max_ratio, max_total_bytes, software_min_entries, software_other_ratio (+11 more)

### Community 65 - "annotations.ts"
Cohesion: 0.09
Nodes (45): MarksLayer(), StrokeShape(), ReaderPage(), finish(), onPointerDown(), onPointerMove(), draftKey(), dropDraft() (+37 more)

### Community 67 - "Record"
Cohesion: 0.08
Nodes (18): Record, Removal, ExtractionMeta, Evidence, Enrollments, Group, GroupMember, Preferences (+10 more)

### Community 68 - "DocumentRow"
Cohesion: 0.20
Nodes (7): Página da cadeira (UnitDetail), toDocument(), DocumentRow, compareInYear(), groupByYear(), naturalCompare(), YearGroup

### Community 69 - "Reader.tsx"
Cohesion: 0.18
Nodes (16): Modo de leitura (Reader), Marcas de leitura, MarkColor, PAGE_UNITS, StrokeSize, DEFAULT_PREFS, Fit, lastPage() (+8 more)

### Community 70 - "Privacidade e CSP"
Cohesion: 0.17
Nodes (13): index.html (entrada da interface), Ícones da marca (/brand/icon-32, icon-64, icon-192), Worker nexus-ficheiros.nightmareftw.workers.dev, CSP da interface (connect-src api.github.com e Worker nexus-ficheiros; wasm-unsafe-eval), Página de privacidade, Dados da conta (nome, email, datas, nível; palavra-passe só como resumo PBKDF2), Base de dados Cloudflare D1 (contas, sessões, marcas de leitura), Entrar com Google (nome, email confirmado, identificador da conta) (+5 more)

### Community 72 - "Skill /rever-classificacoes"
Cohesion: 0.19
Nodes (13): Skill /inferir-catalogo, Rascunho de catálogo (instituição, cursos, cadeiras), nexus catalogo aceitar / rejeitar <id>, nexus catalogo exportar (formato nexus-catalogo), nexus catalogo importar <ficheiro>, nexus catalogo propostas --json, Skill /rever-classificacoes, nexus documento texto <id> --paginas (+5 more)

### Community 73 - "gerar.py"
Cohesion: 0.23
Nodes (12): docx_com_equacao(), _font(), imagem_texto(), notebook(), pasta_exemplo(), pdf_bytes(), pdf_digitalizado(), pptx_slides() (+4 more)

### Community 74 - "FakeGitHub"
Cohesion: 0.11
Nodes (18): b64decode(), decoder, encoder, FakeGitHub, FakeRepo, json(), setup(), CORS (+10 more)

### Community 75 - "pathlib"
Cohesion: 0.05
Nodes (60): DedupSettings, ExtractionSettings, LimitSettings, PublishingSettings, _Section, Settings, SourceWeights, StorageSettings (+52 more)

### Community 76 - "queries.ts"
Cohesion: 0.17
Nodes (13): Procedimento para mudar o esquema do índice, SQLite WASM em memória no browser (cache IndexedDB), meta.db (índice de metadados), dir, hasIndex, vectors, Bind, sqlite() (+5 more)

### Community 77 - "formats/__init__.py"
Cohesion: 0.12
Nodes (10): current_version(), migrate(), _set_format_version(), _v1_visibility_inherits(), _v2_duplicate_of(), _v3_bundles(), _v4_bundle_lead_choice(), _v5_removed() (+2 more)

### Community 78 - "index.js"
Cohesion: 0.21
Nodes (17): canRead(), canWrite(), handleAccounts(), SESSION_PREFIX, sessionUser(), withCors(), allowed(), authCache (+9 more)

### Community 80 - "createTurtleView"
Cohesion: 0.13
Nodes (29): attach(), blobWorker(), createTurtleView(), apply(), color(), commit(), drawItem(), drawShape() (+21 more)

### Community 81 - "Workflow Pages"
Cohesion: 0.06
Nodes (33): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+25 more)

### Community 82 - "publish.py"
Cohesion: 0.08
Nodes (19): Git, RemoteBusy, builder_fingerprint(), RunReport, commit_message(), indices_up_to_date(), process_and_publish(), ProcessResult (+11 more)

### Community 83 - "test_domain.py"
Cohesion: 0.19
Nodes (8): test_catalog_import_rejects_bad_slug(), test_catalog_import_rejects_unknown_unit_reference(), test_catalog_request_adds_aliases_without_losing_existing(), test_catalog_request_keeps_fields_it_does_not_mention(), test_document_visibility_values(), test_field_value_rejects_unknown_method(), test_migrations_apply_in_order(), test_normalize_unifies_spellings()

### Community 84 - "yamlio.py"
Cohesion: 0.15
Nodes (11): dump_yaml(), _Dumper, model_to_data(), _str_representer(), write_json_if_changed(), write_text_if_changed(), write_yaml_if_changed(), _render() (+3 more)

### Community 85 - "env"
Cohesion: 0.20
Nodes (10): GH_TOKEN, GIT_AUTHOR_EMAIL, GIT_AUTHOR_NAME, GIT_COMMITTER_EMAIL, GIT_COMMITTER_NAME, NEXUS_PUBLICO_TOKEN, NEXUS_R2_ACCESS_KEY_ID, NEXUS_R2_ENDPOINT (+2 more)

### Community 87 - ".run"
Cohesion: 0.09
Nodes (17): CLASSIFIER_VERSION (reclassificação), Conjuntos (bundles), Detecção de cópias ao depositar (ownedSha), Organização da origem (<inst>/<ano>/<semestre>/<cadeira>), Versão do extractor (provoca nova extracção), Etapa 2: recepção (deduplicar, desempacotar, extrair), Etapa 3: reconciliação (classificar, arrumar ou rever), Fluxo de revisão (patch method: user, depois reviewed) (+9 more)

### Community 88 - "nexus.yml"
Cohesion: 0.25
Nodes (7): concurrency, cancel-in-progress, group, name, permissions, actions, contents

### Community 89 - "Scripts da interface"
Cohesion: 0.22
Nodes (9): scripts, build, dev, e2e, format, lint, preview, test (+1 more)

### Community 90 - "Skills do Claude Code no repositório de dados"
Cohesion: 0.20
Nodes (8): instalar.sh script, Fase 1 (concluída), Fase 2: enriquecimento, transcrição e banco de perguntas, Skills do Claude Code no repositório de dados, Extracção (texto/<sha>/meta.json), Pergunta (banco de perguntas), gerado/<sha256>/ (material gerado, fase 2), texto/<sha256>/ (documento.md, páginas, meta.json, render.pdf)

### Community 91 - "Migração das contas (D1)"
Cohesion: 0.33
Nodes (8): attempts, attempts_key, invites, marks, sessions, sessions_user, tickets, users

### Community 92 - "PublicDataSource"
Cohesion: 0.19
Nodes (4): get(), pad(), PublicDataSource, PublicUnavailable

### Community 93 - "nexus.yaml do template"
Cohesion: 0.25
Nodes (7): app, ref, repository, classification, auto_file_threshold, format_version, owner

### Community 94 - "builder.py"
Cohesion: 0.07
Nodes (18): export_tree(), build_match(), _code_fingerprint(), create_search_db(), _gzip(), merge_hits(), PageRow, _prune_cache() (+10 more)

### Community 95 - "Repositório de dados (privado)"
Cohesion: 0.07
Nodes (22): Depósito (envio sem organizar), Envio em partes de ficheiros grandes (> 10 MB), Knowledge Nexus (plataforma de estudo), Lotes zip para muitos ficheiros (>= 20), Repositório da aplicação (público, GitHub Pages), GitHub Actions como worker (concurrency), CSP estrita e noindex, Fluxo de depósito (browser para deposito/<login>/<lote>) (+14 more)

### Community 96 - "app-ref"
Cohesion: 0.20
Nodes (10): default, description, type, app-ref, reclassify, on, workflow_call, default (+2 more)

### Community 97 - "review.py"
Cohesion: 0.15
Nodes (9): CatalogProposal, accept_unit_proposal(), describe(), _get(), propose(), resolve(), ReviewError, set_proposal_status() (+1 more)

### Community 98 - "vigiar-deposito.sh"
Cohesion: 0.29
Nodes (7): Correcção do DNS do WSL («Could not resolve host»), Variável NEXUS_PROCESSAMENTO=local (desligar o Actions), Onde corre o processamento (Actions ou computador), vigiar-deposito.bat (qualquer PC e pasta), git_app(), vigiar-deposito.sh script, UV_PROJECT_ENVIRONMENT

### Community 99 - "catalog_io.py"
Cohesion: 0.11
Nodes (22): CatalogError, _check_slug(), export_bundle(), _given(), import_bundle(), ImportReport, load_catalog(), _merge() (+14 more)

### Community 100 - "unitGroups.test.ts"
Cohesion: 0.15
Nodes (7): CourseUnitRow, InstitutionRow, am, dpc, isec, so, solta

### Community 102 - "screenshots.spec.ts"
Cohesion: 0.18
Nodes (5): @playwright/test@^1.63.0, snapshot, @playwright/test, fakeD1(), migrations

### Community 103 - "vite.config.ts"
Cohesion: 0.20
Nodes (9): devWithoutCsp, gzipped, GZIPPED_FILES, MIME, nodeModule(), RUNTIME_FILES, runtimeFile(), runtimeFiles (+1 more)

### Community 104 - "vocabularios.yaml"
Cohesion: 0.24
Nodes (9): Vocabulário do repositório de dados substitui o da aplicação, generic_terms, solution_origins, is_fallback, keywords, slug, version, Vocabulários (+1 more)

### Community 105 - "index.ts"
Cohesion: 0.20
Nodes (5): Montagem da aplicação (#root e /src/main.tsx), i18next@^26.4.2, react-dom@^19.3.0, i18next, react-dom

### Community 106 - "build_indices"
Cohesion: 0.10
Nodes (15): build_indices(), BuildResult, _dump(), _file_info(), _flatten_topics(), near_duplicate_pairs(), _question_rows(), _required_confidence() (+7 more)

### Community 107 - "ranks.js"
Cohesion: 0.18
Nodes (14): Contas no Worker do Cloudflare (D1), Níveis de conta (none, viewer, reader, contributor, organizer, editor), Ligar as contas (D1, GitHub App, segredos do Worker), Entrar com Google (OAuth), GitHub App do Worker (Knowledge Nexus contas), Só por convite (SIGNUP = invite), changesVisibility(), checkCommit() (+6 more)

### Community 108 - "steps"
Cohesion: 0.25
Nodes (8): with, fetch-depth, filter, key, path, restore-keys, sparse-checkout, sparse-checkout-cone-mode

### Community 109 - "DocumentViewer.tsx"
Cohesion: 0.10
Nodes (32): DocumentPreview(), hasOriginalView(), IMAGE_EXTS, OriginalPane(), TextPane(), useBinary(), Drag, useDragScroll() (+24 more)

### Community 113 - "search.ts"
Cohesion: 0.27
Nodes (9): Pesquisa FTS5 (texto original e normalizado), pesquisa.db.gz (FTS5 pages_fts), buildMatch(), HIGHLIGHT_END, HIGHLIGHT_START, mergeHits(), SearchIndex, SearchFilters (+1 more)

### Community 117 - "title_parts"
Cohesion: 0.27
Nodes (5): title_parts(), test_sheet_parts(), test_solutions_use_the_same_rule(), test_types_without_a_rule_have_no_parts(), test_work_parts()

### Community 118 - "extraction"
Cohesion: 0.22
Nodes (9): extraction, ai_transcription_confidence, max_xlsx_cols, max_xlsx_rows, min_native_chars_per_page, ocr_dpi, ocr_languages, ocr_timeout_seconds (+1 more)

### Community 126 - "pipeline"
Cohesion: 0.25
Nodes (8): jobs, pipeline, if, secrets, uses, with, app-ref, reclassify

### Community 127 - "re"
Cohesion: 0.11
Nodes (15): config_dir(), _label(), TitleRule, _author_strength(), _authors(), _clean(), _from_file_name(), _has_phrase() (+7 more)

### Community 137 - "steps"
Cohesion: 0.33
Nodes (6): steps, id, if, name, run, uses

## Knowledge Gaps
- **12 isolated node(s):** `nexus`, `UV_PROJECT_ENVIRONMENT`, `Chave de deploy com escrita para o repositório de dados`, `Ferramentas de sistema (Tesseract com por, Pandoc, LibreOffice)`, `Português europeu, grafia pré-Acordo` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1042 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **43 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `normalize()` connect `normalize` to `review.py`, `Propostas de catálogo e texto`, `Estantes, cursos e configuração`, `pathlib`, `pt-PT com grafia pré-Acordo (nunca PT-BR)`, `public.py`, `Pipeline`, `run.py`, `test_domain.py`, `Testes da classificação`, `classifier.py`, `builder.py`, `re`?**
  _High betweenness centrality (0.102) - this node is a cross-community bridge._
- **Are the 59 inferred relationships involving `DataRepo` (e.g. with `Vocabularies` and `export_tree()`) actually correct?**
  _`DataRepo` has 59 INFERRED edges - model-reasoned connections that need verification._
- **What connects `nexus`, `UV_PROJECT_ENVIRONMENT`, `Chave de deploy com escrita para o repositório de dados` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Testes do pipeline` be split into smaller, more focused modules?**
  _Cohesion score 0.09398782343987823 - nodes in this community are weakly interconnected._
- **Why does `normalize()` connect `Estantes, cursos e configuração` to `LibraryPage.tsx`, `normalize`, `pt-PT com grafia pré-Acordo (nunca PT-BR)`, `queries.ts`, `DocumentQueue.tsx`, `search.ts`, `types.ts`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Are the 31 inferred relationships involving `Pipeline` (e.g. with `BlobRef` and `BundleRef`) actually correct?**
  _`Pipeline` has 31 INFERRED edges - model-reasoned connections that need verification._
- **Should `LibraryPage.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06593406593406594 - nodes in this community are weakly interconnected._