# Graph Report - knowledge-nexus.github.io  (2026-12-14)

## Corpus Check
- 276 files · ~217,890 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 1, .mako 1)

## Summary
- 3805 nodes · 11523 edges · 175 communities (130 shown, 45 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 1025 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5315cee0`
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
- useApp
- AccessManager.tsx
- builder.py
- icons.tsx
- DocumentQueue.tsx
- App.tsx
- Turtle
- test_questions.py
- raspberry-pi/instalar.sh
- types.ts
- ._review_and_file
- classification
- test_index_publish.py
- Testes da classificação
- Layout.tsx
- CodeEditor.tsx
- BlobStore
- unpack.py
- document_types
- _Staging
- classifier.py
- useRunner.ts
- dependencies
- Contas no Worker
- API das contas (interface)
- GitHubClient
- Repositório da aplicação (público, GitHub Pages)
- Catálogo de exemplo
- Layout
- normalize
- Workflow de CI
- Credencial GitHub do Worker
- read_yaml
- github.js
- R2BlobStore
- _Screen
- conftest.py
- codeproject.py
- CLAUDE.md do repositório de dados (template)
- sqlalchemy
- DataSource
- Configuração do Biome
- reclassificar
- filetypes.py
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
- source.ts
- Reader.tsx
- Privacidade e CSP
- ._goto
- Skill /rever-classificacoes
- gerar.py
- FakeGitHub
- extract/__init__.py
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
- Repositório de dados (privado)
- Migração das contas (D1)
- ranks.ts
- nexus.yaml do template
- builder.py
- visibility.py
- app-ref
- review.py
- vigiar-deposito.sh
- catalog_io.py
- unitGroups.test.ts
- screenshots.spec.ts
- vite.config.ts
- vocabularios.yaml
- main.tsx
- deposit.py
- proxy.js
- steps
- DocumentPage.tsx
- Migração dos códigos (D1)
- search.ts
- Projecto Python
- extract_file
- extraction
- pipeline
- re
- ReadonlyDb
- ocr.py
- steps
- remove_course
- access.ts
- _Channel
- bundles.py
- main
- run.py
- test_turtle.py
- config.py
- ReaderPage
- r2.py
- CatalogTab.tsx
- pages.yml
- .run
- shutil
- AccountsManager.tsx
- nexus.yaml (definições e format_version)
- Visão geral «só GitHub»
- 0001_esquema_base_fase_1.py
- FakeS3
- HybridBlobStore
- Envio em partes de ficheiros grandes (> 10 MB)
- index.html (entrada da interface)
- Estrutura do repositório de dados
- code_projects
- title
- .check_format
- solution_origins
- useDragScroll
- Skills do Claude Code no repositório de dados
- assessment_types
- exam_seasons
- ProposalRow
- Projectos de código (pasta com marcador)

## God Nodes (most connected - your core abstractions)
1. `DataRepo` - 128 edges
2. `useApp()` - 115 edges
3. `ErrorBox()` - 91 edges
4. `Button()` - 82 edges
5. `Pipeline` - 80 edges
6. `Document` - 74 edges
7. `Turtle` - 68 edges
8. `normalize()` - 56 edges
9. `GitHubDataSource` - 55 edges
10. `react` - 54 edges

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

## Communities (175 total, 45 thin omitted)

### Community 0 - "Testes do pipeline"
Cohesion: 0.09
Nodes (54): pdf_nativo(), deposit(), docs(), _lote(), run(), _split(), test_ai_proposal_never_overrides_user(), test_archive_with_too_many_entries_is_kept_whole() (+46 more)

### Community 1 - "LibraryPage.tsx"
Cohesion: 0.05
Nodes (70): Página da cadeira (UnitDetail), Nome dado pelo dono (classification.title), BundleEditor(), save(), shortPath(), FileBadge(), fileFormat(), FORMATS (+62 more)

### Community 2 - "Propostas de catálogo e texto"
Cohesion: 0.07
Nodes (35): Catalog, roman(), sequel_after(), series_number(), acceptable(), _clean(), detect(), add() (+27 more)

### Community 3 - "Estantes, cursos e configuração"
Cohesion: 0.08
Nodes (68): Biblioteca em estantes curso e ano, Editar no sítio (lápis, method: user), Sugestões ao registar (lista de referência pt.json), SuggestInput(), Button(), ErrorBox(), Notice(), unitColor() (+60 more)

### Community 4 - "cli.py"
Cohesion: 0.09
Nodes (34): catalogo_aceitar(), catalogo_exportar(), catalogo_importar(), catalogo_propostas(), catalogo_rejeitar(), documento_mostrar(), documento_texto(), exportar_arvore() (+26 more)

### Community 5 - "nexus/questions.py"
Cohesion: 0.06
Nodes (33): fixed(), now(), Generated, SourceRef, Question, QuestionContext, QuestionReview, QuestionSet (+25 more)

### Community 6 - "watch.py"
Cohesion: 0.06
Nodes (17): GitHub, GitHubApiError, Repo, Api, batch_id(), candidate_files(), _move(), Pending (+9 more)

### Community 8 - "MetaIndex"
Cohesion: 0.16
Nodes (3): MetaIndex, parse(), toDocument()

### Community 9 - "useApp"
Cohesion: 0.07
Nodes (78): Home(), PublicShell(), queryClient, Shell(), IconArrowRight(), IconCheckList(), buttonClass(), Card() (+70 more)

### Community 10 - "AccessManager.tsx"
Cohesion: 0.15
Nodes (31): accessesKey(), AccessManager(), change(), AccessRow(), addDays(), rename(), renew(), setUntil() (+23 more)

### Community 11 - "builder.py"
Cohesion: 0.07
Nodes (24): export_tree(), build_indices(), BuildResult, _dump(), _file_info(), _flatten_topics(), near_duplicate_pairs(), _required_confidence() (+16 more)

### Community 12 - "icons.tsx"
Cohesion: 0.16
Nodes (29): IconArchive(), IconBell(), IconBookOpen(), IconChevronLeft(), IconChevronRight(), IconClearPage(), IconClose(), IconEraser() (+21 more)

### Community 13 - "DocumentQueue.tsx"
Cohesion: 0.13
Nodes (32): IconTrash(), labelOf(), Removal, RemoveButton(), remove(), RemoveDialog(), remove(), RemovedList() (+24 more)

### Community 14 - "App.tsx"
Cohesion: 0.08
Nodes (55): Página de apresentação e popups de entrada, App(), signOutAccount(), WelcomeOrHome(), WelcomeRoute(), BrandBanner(), IconGoogle(), IconShield() (+47 more)

### Community 16 - "test_questions.py"
Cohesion: 0.19
Nodes (20): DataRepo, blocks(), exam(), make_exam(), refused(), _rows(), test_a_missing_question_or_text_between_blocks_is_refused(), test_a_question_rewritten_by_the_ai_is_refused() (+12 more)

### Community 17 - "raspberry-pi/instalar.sh"
Cohesion: 0.28
Nodes (14): Serviço knowledge-nexus no Raspberry Pi, Chave de deploy com escrita para o repositório de dados, Processar num Raspberry Pi (guia de instalação), as_nexus(), ask(), info(), install_all(), say() (+6 more)

### Community 18 - "types.ts"
Cohesion: 0.06
Nodes (76): AlsoUnitsPicker(), ButtonVariant, certaintyLevel(), ConfidenceBadge(), EditButton(), methodKind(), ReasonList(), ReasonText() (+68 more)

### Community 19 - "._review_and_file"
Cohesion: 0.14
Nodes (6): HistoryEntry, Review, Status, expected_extractor(), eligibility(), pending()

### Community 20 - "classification"
Cohesion: 0.07
Nodes (28): CLASSIFIER_VERSION (reclassificação), Opção file_uncertain_type (tipo por confirmar), classification, academic_year_start_month, auto_file_threshold, body_pages, enrollment_boost, file_uncertain_type (+20 more)

### Community 21 - "test_index_publish.py"
Cohesion: 0.12
Nodes (15): alembic_config(), shard_files(), git(), _prepare(), _row(), test_alembic_baseline_matches_schema(), test_cli_end_to_end(), test_meta_db_contents() (+7 more)

### Community 22 - "Testes da classificação"
Cohesion: 0.14
Nodes (25): _classifier(), _custom(), _doc(), test_acronym_must_be_written_as_acronym(), test_ambiguous_goes_to_review_with_alternatives(), test_assessment_date_variant_and_ordinal(), test_enrolled_units_are_preferred(), test_exam_statement_is_confident() (+17 more)

### Community 23 - "Layout.tsx"
Cohesion: 0.18
Nodes (23): Identidade visual (pergaminho, azul-marinho e dourado), BRAND, Brand(), BrandIcon(), DefaultMark(), IconBooks(), IconEye(), IconHelp() (+15 more)

### Community 24 - "CodeEditor.tsx"
Cohesion: 0.07
Nodes (27): codemirror@6.0.2, @codemirror/commands@6.11.2, @codemirror/lang-cpp@6.0.3, @codemirror/lang-css@6.3.1, @codemirror/lang-html@6.4.12, @codemirror/lang-java@6.0.2, @codemirror/lang-javascript@6.2.5, @codemirror/lang-python@6.2.1 (+19 more)

### Community 25 - "BlobStore"
Cohesion: 0.20
Nodes (3): BlobStore, Originais no Cloudflare R2 (opcional), Abertura de PDFs por partes (PDFDataRangeTransport)

### Community 26 - "unpack.py"
Cohesion: 0.10
Nodes (30): ArchiveSettings, archive_format(), archive_names(), ArchiveToolMissing, _bad(), BadArchiveError, _Budget, _collect_staged() (+22 more)

### Community 27 - "document_types"
Cohesion: 0.15
Nodes (13): document_types, color, excluded_by, extensions, is_assessment, is_fallback, is_submission, is_syllabus (+5 more)

### Community 28 - "_Staging"
Cohesion: 0.17
Nodes (8): uuid7(), BlobRef, Document, Source, default_cache_dir(), Pipeline, _Staging, is_archive_name()

### Community 29 - "classifier.py"
Cohesion: 0.08
Nodes (34): Alternative, Classification, FieldValue, Reason, ExtractionMeta, contains_phrase(), contains_unit_phrase(), inherit() (+26 more)

### Community 30 - "useRunner.ts"
Cohesion: 0.16
Nodes (19): OutputChunk, RUNNER_URL, RunnerMessage, runnerTexts(), RunState, Stream, useRunner(), onMessage() (+11 more)

### Community 31 - "dependencies"
Cohesion: 0.06
Nodes (39): dependencies, @bjorn3/browser_wasi_shim@0.4.2, fake-indexeddb@6.2.8, fflate@^0.8.3, @fontsource/cinzel@^5.3.0, @fontsource-variable/inter@^5.3.0, @fontsource-variable/source-serif-4@^5.3.0, i18next@^26.4.2 (+31 more)

### Community 32 - "Contas no Worker"
Cohesion: 0.14
Nodes (39): admin(), applyInvite(), cleanEmail(), cleanName(), cleanPassword(), cleanRole(), cleanUntil(), clientIp() (+31 more)

### Community 33 - "API das contas (interface)"
Cohesion: 0.10
Nodes (13): AccountsApi, submit(), submit(), remember(), codesKey(), storeCode(), storedCodes(), api (+5 more)

### Community 34 - "GitHubClient"
Cohesion: 0.08
Nodes (16): COMPARE_MAX_FILES, Comparison, encodePath(), GitHubClient, GitHubError, toBase64(), TreeEntry, BranchBusyError (+8 more)

### Community 35 - "Repositório da aplicação (público, GitHub Pages)"
Cohesion: 0.17
Nodes (6): Depósito (envio sem organizar), Knowledge Nexus (plataforma de estudo), Repositório da aplicação (público, GitHub Pages), Publicar a interface (Pages com GitHub Actions), Uso local para desenvolvimento (WSL2), guarda-binarios.sh script

### Community 36 - "Catálogo de exemplo"
Cohesion: 0.06
Nodes (33): degree, name, slug, units, academic_year, assessment_method, assessments, lecturers (+25 more)

### Community 37 - "Layout"
Cohesion: 0.15
Nodes (3): remove_unit(), write_unit(), Layout

### Community 38 - "normalize"
Cohesion: 0.11
Nodes (19): ClassificationSettings, fix_spacing_accents(), normalize(), _numbers_after(), strip_accents(), _unify_spelling(), material_folder(), check() (+11 more)

### Community 39 - "Workflow de CI"
Cohesion: 0.08
Nodes (31): runs-on, steps, runs-on, steps, name, runs-on, steps, jobs (+23 more)

### Community 40 - "Credencial GitHub do Worker"
Cohesion: 0.15
Nodes (8): call(), fakeGitHub(), HEAD, push(), setRole(), sha(), signup(), env()

### Community 41 - "read_yaml"
Cohesion: 0.15
Nodes (20): read_yaml(), parse_visibility(), set_document_visibility(), set_type_visibility(), set_unit_visibility(), SharingError, search_doc_ids(), _configure() (+12 more)

### Community 42 - "github.js"
Cohesion: 0.15
Nodes (19): Ligar as contas (D1, GitHub App, segredos do Worker), Entrar com Google (OAuth), GitHub App do Worker (Knowledge Nexus contas), Só por convite (SIGNUP = invite), adminCache, adminLogin(), appJwt(), dataRepo() (+11 more)

### Community 43 - "R2BlobStore"
Cohesion: 0.29
Nodes (7): migrate_originals(), R2BlobStore, _file(), test_client_only_when_needed(), test_hard_cut_when_over_limit(), test_migrate_originals(), test_put_materialize_and_dedup()

### Community 45 - "conftest.py"
Cohesion: 0.12
Nodes (9): catalog_root(), data_root(), fixed_clock(), git_root(), has(), isolated_cache(), repo(), build() (+1 more)

### Community 46 - "codeproject.py"
Cohesion: 0.13
Nodes (21): CodeProjectSettings, Manifest, ManifestFile, ManifestIgnored, build_bundle(), _code_ratio(), _dirs_of(), files_in() (+13 more)

### Community 47 - "CLAUDE.md do repositório de dados (template)"
Cohesion: 0.16
Nodes (12): Skill /processar-deposito, nexus verificar, Resumo do resultado em pt-PT (novos, deduplicados, arrumados, A rever, propostas, erros), Ferramentas de sistema (Tesseract com por, Pandoc, LibreOffice), CLAUDE.md do repositório de dados (template), deposito/<login>/ (entrada) e _erros/ (falhas com .log), CLI nexus, Português europeu, grafia pré-Acordo (+4 more)

### Community 48 - "sqlalchemy"
Cohesion: 0.16
Nodes (6): upgrade(), upgrade(), upgrade(), upgrade(), upgrade(), upgrade()

### Community 49 - "DataSource"
Cohesion: 0.04
Nodes (29): manifest.json (built_from, built_at, SHA-256), Entry, getCached(), openDb(), putCached(), AppData, WorkflowRun, fetchPublicManifest() (+21 more)

### Community 50 - "Configuração do Biome"
Cohesion: 0.08
Nodes (24): noAutofocus, noLabelWithoutControl, css, parser, files, includes, formatter, indentStyle (+16 more)

### Community 51 - "reclassificar"
Cohesion: 0.20
Nodes (10): reclassificar, on, push, workflow_dispatch, branches, paths, default, description (+2 more)

### Community 52 - "filetypes.py"
Cohesion: 0.17
Nodes (7): choose_lead(), key(), Category, category_of(), detect_extension(), mime_of(), _sniff()

### Community 53 - "CLAUDE.md"
Cohesion: 0.14
Nodes (9): Excepção: material marcado Público (nexus visibilidade, nexus publicar, publishing.public_repo), Marcadores __OWNER__ e __APP_REPOSITORY__, README do repositório de dados (template), Canais de envio: interface, nexus vigiar ou deposito/__OWNER__/, Grafo do projecto (graphify), Acções no material ficam no histórico do repositório do dono (nome e email), Knowledge Nexus README, Interface em knowledge-nexus.github.io (só código) (+1 more)

### Community 54 - "UploadPage.tsx"
Cohesion: 0.14
Nodes (22): UploadEntry, Known, prepareUpload(), Row, State, add(), onDrop(), send() (+14 more)

### Community 55 - "test_serve.py"
Cohesion: 0.06
Nodes (25): EnvironmentBroken, is_broken(), PublicState, serve(), _git(), _QuietGit, test_a_broken_disk_exits_for_the_bat_to_restart_wsl(), test_a_broken_disk_in_the_update_check_also_exits() (+17 more)

### Community 57 - "en"
Cohesion: 0.21
Nodes (12): labels, labels, en, pt-PT, roles, keywords, labels, patterns (+4 more)

### Community 58 - "CurricularUnit"
Cohesion: 0.18
Nodes (6): Course, CourseUnitLink, unit_key(), Cursos com cadeiras de outras instituições, Curso, Instituição

### Community 59 - "util.js"
Cohesion: 0.33
Nodes (12): dummyHash(), base64url(), checkPassword(), encoder, fromBase64url(), hashPassword(), hmacKey(), pbkdf2() (+4 more)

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
Cohesion: 0.14
Nodes (13): archives, keep_whole, max_depth, max_entries, max_ratio, max_total_bytes, software_min_entries, software_other_ratio (+5 more)

### Community 65 - "annotations.ts"
Cohesion: 0.10
Nodes (35): draftKey(), dropDraft(), LoadedMarks, marksKey(), readDraft(), SAVE_DELAY_MS, scope(), useMarkEditor() (+27 more)

### Community 67 - "Record"
Cohesion: 0.06
Nodes (24): Assessment, CurricularUnit, Topic, UnitEdition, Record, DocumentKind, Removal, Evidence (+16 more)

### Community 68 - "source.ts"
Cohesion: 0.10
Nodes (20): AccountSession, RepoInfo, RepoRef, guestName(), APP_REPOSITORY, buildLotes(), GitHubDataSource, IndexLag (+12 more)

### Community 69 - "Reader.tsx"
Cohesion: 0.11
Nodes (29): Modo de leitura (Reader), Marcas de leitura, OutlineEntry, ChromeButton(), imageSource(), OutlineList(), PageSource, saveLabel() (+21 more)

### Community 70 - "Privacidade e CSP"
Cohesion: 0.36
Nodes (8): Página de privacidade, Dados da conta (nome, email, datas, nível; palavra-passe só como resumo PBKDF2), Base de dados Cloudflare D1 (contas, sessões, marcas de leitura), Entrar com Google (nome, email confirmado, identificador da conta), Marcas de leitura (marcador, sublinhado, caneta), Sessão (identificador aleatório no browser; servidor guarda só um resumo), Tokens de cor da interface (paper, sheet, ink, pen, navy, gold, line), Pedidos do utilizador (mudar nome e palavra-passe; apagar a conta pelo dono)

### Community 72 - "Skill /rever-classificacoes"
Cohesion: 0.19
Nodes (13): Skill /inferir-catalogo, Rascunho de catálogo (instituição, cursos, cadeiras), nexus catalogo aceitar / rejeitar <id>, nexus catalogo exportar (formato nexus-catalogo), nexus catalogo importar <ficheiro>, nexus catalogo propostas --json, Skill /rever-classificacoes, nexus documento texto <id> --paginas (+5 more)

### Community 73 - "gerar.py"
Cohesion: 0.23
Nodes (12): docx_com_equacao(), _font(), imagem_texto(), notebook(), pasta_exemplo(), pdf_bytes(), pdf_digitalizado(), pptx_slides() (+4 more)

### Community 74 - "FakeGitHub"
Cohesion: 0.10
Nodes (20): yaml@^2.9.1, b64decode(), decoder, encoder, FakeGitHub, FakeRepo, json(), setup() (+12 more)

### Community 75 - "extract/__init__.py"
Cohesion: 0.14
Nodes (25): ExtractionSettings, clean_text(), ExtractionError, ExtractionResult, looks_mathematical(), PageText, archive_listing(), code_project_text() (+17 more)

### Community 76 - "queries.ts"
Cohesion: 0.17
Nodes (12): Procedimento para mudar o esquema do índice, dir, hasIndex, vectors, DocumentFilter, JSON_DOC_COLUMNS, MIN_SCHEMA_VERSION, parsePages() (+4 more)

### Community 77 - "formats/__init__.py"
Cohesion: 0.12
Nodes (11): current_version(), migrate(), _set_format_version(), _v1_visibility_inherits(), _v2_duplicate_of(), _v3_bundles(), _v4_bundle_lead_choice(), _v5_removed() (+3 more)

### Community 78 - "index.js"
Cohesion: 0.22
Nodes (16): handleAccounts(), SESSION_PREFIX, sessionUser(), withCors(), allowed(), authCache, handle(), handleBlob() (+8 more)

### Community 80 - "createTurtleView"
Cohesion: 0.13
Nodes (29): attach(), blobWorker(), createTurtleView(), apply(), color(), commit(), drawItem(), drawShape() (+21 more)

### Community 81 - "Workflow Pages"
Cohesion: 0.11
Nodes (20): runs-on, steps, environment, needs, runs-on, steps, name, url (+12 more)

### Community 82 - "publish.py"
Cohesion: 0.06
Nodes (22): Git, GitError, RemoteBusy, builder_fingerprint(), commit_message(), indices_up_to_date(), process_and_publish(), ProcessResult (+14 more)

### Community 83 - "test_domain.py"
Cohesion: 0.18
Nodes (13): CatalogError, _check_slug(), import_bundle(), load_catalog(), test_catalog_import_is_idempotent(), test_catalog_import_rejects_bad_slug(), test_catalog_import_rejects_unknown_unit_reference(), test_catalog_request_adds_aliases_without_losing_existing() (+5 more)

### Community 84 - "yamlio.py"
Cohesion: 0.16
Nodes (10): dump_yaml(), _Dumper, _str_representer(), write_json_if_changed(), write_text_if_changed(), write_yaml_if_changed(), _render(), scaffold() (+2 more)

### Community 85 - "env"
Cohesion: 0.20
Nodes (10): GH_TOKEN, GIT_AUTHOR_EMAIL, GIT_AUTHOR_NAME, GIT_COMMITTER_EMAIL, GIT_COMMITTER_NAME, NEXUS_PUBLICO_TOKEN, NEXUS_R2_ACCESS_KEY_ID, NEXUS_R2_ENDPOINT (+2 more)

### Community 87 - ".run"
Cohesion: 0.09
Nodes (17): BundleRef, upload_bundle_id(), Conjuntos (bundles), Detecção de cópias ao depositar (ownedSha), Organização da origem (<inst>/<ano>/<semestre>/<cadeira>), Versão do extractor (provoca nova extracção), Etapa 2: recepção (deduplicar, desempacotar, extrair), Etapa 3: reconciliação (classificar, arrumar ou rever) (+9 more)

### Community 88 - "nexus.yml"
Cohesion: 0.25
Nodes (7): concurrency, cancel-in-progress, group, name, permissions, actions, contents

### Community 89 - "Scripts da interface"
Cohesion: 0.22
Nodes (9): scripts, build, dev, e2e, format, lint, preview, test (+1 more)

### Community 90 - "Repositório de dados (privado)"
Cohesion: 0.16
Nodes (12): Fase 1 (concluída), Fase 2: enriquecimento, transcrição e banco de perguntas, Fase 3: pesquisa semântica, flashcards FSRS e simulados, Extracção (texto/<sha>/meta.json), Flashcard (estado FSRS), Pergunta (banco de perguntas), Simulado, Tentativa (o modo tutor conta as dicas) (+4 more)

### Community 91 - "Migração das contas (D1)"
Cohesion: 0.33
Nodes (8): attempts, attempts_key, invites, marks, sessions, sessions_user, tickets, users

### Community 92 - "ranks.ts"
Cohesion: 0.11
Nodes (22): Níveis de conta (none, viewer, reader, contributor, organizer, editor), PreviewDataSource, readOnlyFetch(), GUIDE_FAQ, GUIDE_STEPS, GuideFaq, guideFor(), GuideStep (+14 more)

### Community 93 - "nexus.yaml do template"
Cohesion: 0.25
Nodes (7): app, ref, repository, classification, auto_file_threshold, format_version, owner

### Community 94 - "builder.py"
Cohesion: 0.10
Nodes (16): build_match(), _code_fingerprint(), create_search_db(), _gzip(), merge_hits(), PageRow, _prune_cache(), SearchBackend (+8 more)

### Community 95 - "visibility.py"
Cohesion: 0.12
Nodes (13): effective_visibility(), is_public(), type_key(), Visibility, CSP estrita e noindex, Material público num repositório público à parte, Segurança e privacidade, Token fine-grained guardado no browser (+5 more)

### Community 96 - "app-ref"
Cohesion: 0.20
Nodes (10): default, description, type, app-ref, reclassify, on, workflow_call, default (+2 more)

### Community 97 - "review.py"
Cohesion: 0.10
Nodes (11): CatalogProposal, accept_unit_proposal(), describe(), _get(), pending(), propose(), resolve(), ReviewError (+3 more)

### Community 98 - "vigiar-deposito.sh"
Cohesion: 0.29
Nodes (7): Correcção do DNS do WSL («Could not resolve host»), Variável NEXUS_PROCESSAMENTO=local (desligar o Actions), Onde corre o processamento (Actions ou computador), vigiar-deposito.bat (qualquer PC e pasta), git_app(), vigiar-deposito.sh script, UV_PROJECT_ENVIRONMENT

### Community 99 - "catalog_io.py"
Cohesion: 0.16
Nodes (13): export_bundle(), _given(), ImportReport, _merge(), _write_entity(), model_to_data(), CatalogBundle, Institution (+5 more)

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
Cohesion: 0.43
Nodes (5): Vocabulário do repositório de dados substitui o da aplicação, generic_terms, version, Vocabulários, catalogo/ (instituições, cursos, cadeiras, vocabulários)

### Community 106 - "deposit.py"
Cohesion: 0.22
Nodes (6): _catalog_failed(), deposit_status(), _failed(), _log_fields(), _short(), public_documents()

### Community 107 - "proxy.js"
Cohesion: 0.16
Nodes (24): Contas no Worker do Cloudflare (D1), canRead(), canWrite(), effectiveRole(), requireAdmin(), github(), ownerLogin(), accountTrailer() (+16 more)

### Community 108 - "steps"
Cohesion: 0.25
Nodes (8): with, fetch-depth, filter, key, path, restore-keys, sparse-checkout, sparse-checkout-cone-mode

### Community 109 - "DocumentPage.tsx"
Cohesion: 0.07
Nodes (55): DocumentPreview(), hasOriginalView(), IMAGE_EXTS, OriginalPane(), TextPane(), useBinary(), Drag, IconCode() (+47 more)

### Community 113 - "search.ts"
Cohesion: 0.24
Nodes (9): Pesquisa FTS5 (texto original e normalizado), pesquisa.db.gz (FTS5 pages_fts), buildMatch(), HIGHLIGHT_END, HIGHLIGHT_START, mergeHits(), SearchIndex, SearchFilters (+1 more)

### Community 117 - "extract_file"
Cohesion: 0.12
Nodes (16): PageMeta, extract_file(), write_extraction(), simhash(), test_detect_extension_without_name(), test_docx_equation_becomes_latex(), test_image_ocr(), test_latex_style_accents_are_joined() (+8 more)

### Community 118 - "extraction"
Cohesion: 0.22
Nodes (9): extraction, ai_transcription_confidence, max_xlsx_cols, max_xlsx_rows, min_native_chars_per_page, ocr_dpi, ocr_languages, ocr_timeout_seconds (+1 more)

### Community 126 - "pipeline"
Cohesion: 0.25
Nodes (8): jobs, pipeline, if, secrets, uses, with, app-ref, reclassify

### Community 127 - "re"
Cohesion: 0.09
Nodes (19): config_dir(), TitleRule, _author_strength(), _authors(), _clean(), _from_file_name(), _has_phrase(), _plausible_author() (+11 more)

### Community 135 - "ReadonlyDb"
Cohesion: 0.20
Nodes (5): Bind, OoDb, ReadonlyDb, sqlite(), Sqlite3

### Community 136 - "ocr.py"
Cohesion: 0.17
Nodes (12): Check, _libreoffice_works(), run_checks(), _tesseract_langs(), _version(), MissingToolError, require(), which() (+4 more)

### Community 137 - "steps"
Cohesion: 0.33
Nodes (6): steps, id, if, name, run, uses

### Community 139 - "access.ts"
Cohesion: 0.16
Nodes (16): Acesso temporário (códigos KN1), Gestão dos acessos (acessos.yaml e cofre de códigos), Dar acesso temporário (acesso total ou só ver e descarregar), acessos.yaml (acessos temporários sem tokens), GuestInfo, ACCESS_FILE, AccessEntry, AccessState (+8 more)

### Community 141 - "bundles.py"
Cohesion: 0.14
Nodes (10): bundle_id(), folder_name(), folder_of(), FolderGroup, project_folders(), _qualifies(), full_path(), group_folder() (+2 more)

### Community 146 - "run.py"
Cohesion: 0.13
Nodes (10): slugify(), member_name(), filed_name(), original_stem(), unique_name(), sha256_file(), ItemError, PartsIncomplete (+2 more)

### Community 147 - "test_turtle.py"
Cohesion: 0.15
Nodes (8): moves(), test_circle_closes_and_uses_the_same_steps(), test_colors(), test_logo_mode_and_radians(), test_pen_up_moves_without_drawing(), test_square_returns_home(), test_tracer_off_draws_at_once(), turtle()

### Community 148 - "config.py"
Cohesion: 0.20
Nodes (13): DedupSettings, deep_merge(), _defaults(), LimitSettings, load_settings(), PublishingSettings, _Section, Settings (+5 more)

### Community 149 - "ReaderPage"
Cohesion: 0.19
Nodes (16): MarksLayer(), pageUnitsHeight(), StrokeShape(), ReaderPage(), finish(), onPointerDown(), onPointerMove(), newStrokeId() (+8 more)

### Community 150 - "r2.py"
Cohesion: 0.18
Nodes (5): MigrationReport, _originals(), _sha256(), QuotaExceeded, StorageUnavailable

### Community 151 - "CatalogTab.tsx"
Cohesion: 0.26
Nodes (13): AcceptAll(), run(), catalogBundle(), CatalogTab(), defaultSlug(), Evidence(), InstitutionChoice, institutionChoices() (+5 more)

### Community 152 - "pages.yml"
Cohesion: 0.14
Nodes (13): concurrency, cancel-in-progress, group, name, on, push, workflow_dispatch, permissions (+5 more)

### Community 154 - "shutil"
Cohesion: 0.28
Nodes (6): _assemble(), expand_lotes(), _extract(), LoteError, LoteReport, _safe_member()

### Community 155 - "AccountsManager.tsx"
Cohesion: 0.36
Nodes (10): siteLink(), AccountsManager(), accountState(), CopyField(), dateOnly(), endOfDay(), InvitesCard(), RankSelect() (+2 more)

### Community 156 - "nexus.yaml (definições e format_version)"
Cohesion: 0.22
Nodes (6): missing_credentials(), _s3_client(), unavailable_message(), Campos obrigatórios para arrumar, Credenciais NEXUS_R2_* (R2 API token), nexus.yaml (definições e format_version)

### Community 157 - "Visão geral «só GitHub»"
Cohesion: 0.24
Nodes (4): GitHub Actions como worker (concurrency), Ramo indices (órfão, um só commit), SQLite WASM em memória no browser (cache IndexedDB), meta.db (índice de metadados)

### Community 158 - "0001_esquema_base_fase_1.py"
Cohesion: 0.28
Nodes (5): upgrade(), Fase 5: abertura a outros utilizadores, Esquema relacional de partida para a fase 5, Grupo (fase 5), Trabalho (enunciado, tarefas, membros)

### Community 161 - "Envio em partes de ficheiros grandes (> 10 MB)"
Cohesion: 0.32
Nodes (7): Envio em partes de ficheiros grandes (> 10 MB), Lotes zip para muitos ficheiros (>= 20), Fluxo de depósito (browser para deposito/<login>/<lote>), Limites conhecidos (tamanho, tempo, privacidade, índice), Formas de depositar (interface, GitHub, pasta vigiada), deposito/<login>/<lote>/ (entrada e _erros), Referência *.ref.yaml (conteúdo já existente)

### Community 162 - "index.html (entrada da interface)"
Cohesion: 0.25
Nodes (6): index.html (entrada da interface), Ícones da marca (/brand/icon-32, icon-64, icon-192), Worker nexus-ficheiros.nightmareftw.workers.dev, CSP da interface (connect-src api.github.com e Worker nexus-ficheiros; wasm-unsafe-eval), Montagem da aplicação (#root e /src/main.tsx), CSP restrita da página de privacidade (default-src none)

### Community 163 - "Estrutura do repositório de dados"
Cohesion: 0.43
Nodes (7): nexus processar --json, Estrutura do repositório de dados, documentos/<id>.yaml (cópia lógica por utilizador), Ramo indices (meta.db e pesquisa.db.gz, derivados), revisao/propostas/ (propostas de catálogo), texto/<sha256>/ (páginas em Markdown + LaTeX, meta.json), Workflow nexus (processa o depósito a cada envio)

### Community 165 - "code_projects"
Cohesion: 0.33
Nodes (6): code_projects, code_extensions, code_ratio, ignored_dirs, markers, min_code_files

### Community 166 - "title"
Cohesion: 0.33
Nodes (6): title, en, pt-PT, noun, words, work

### Community 168 - "solution_origins"
Cohesion: 0.40
Nodes (5): solution_origins, is_fallback, keywords, labels, slug

### Community 171 - "assessment_types"
Cohesion: 0.50
Nodes (4): assessment_types, keywords, patterns, slug

### Community 172 - "exam_seasons"
Cohesion: 0.50
Nodes (4): exam_seasons, keywords, labels, slug

## Knowledge Gaps
- **12 isolated node(s):** `nexus`, `UV_PROJECT_ENVIRONMENT`, `Chave de deploy com escrita para o repositório de dados`, `Ferramentas de sistema (Tesseract com por, Pandoc, LibreOffice)`, `Português europeu, grafia pré-Acordo` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1041 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **45 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `normalize()` connect `normalize` to `review.py`, `Propostas de catálogo e texto`, `Estantes, cursos e configuração`, `builder.py`, `run.py`, `test_domain.py`, `classification`, `extract_file`, `Testes da classificação`, `_Staging`, `classifier.py`, `builder.py`, `re`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Are the 59 inferred relationships involving `DataRepo` (e.g. with `Vocabularies` and `export_tree()`) actually correct?**
  _`DataRepo` has 59 INFERRED edges - model-reasoned connections that need verification._
- **What connects `nexus`, `UV_PROJECT_ENVIRONMENT`, `Chave de deploy com escrita para o repositório de dados` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Testes do pipeline` be split into smaller, more focused modules?**
  _Cohesion score 0.09218807848944835 - nodes in this community are weakly interconnected._
- **Why does `normalize()` connect `Estantes, cursos e configuração` to `LibraryPage.tsx`, `normalize`, `queries.ts`, `search.ts`, `types.ts`, `classification`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Are the 31 inferred relationships involving `Pipeline` (e.g. with `BlobRef` and `BundleRef`) actually correct?**
  _`Pipeline` has 31 INFERRED edges - model-reasoned connections that need verification._
- **Should `LibraryPage.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05303392259913999 - nodes in this community are weakly interconnected._