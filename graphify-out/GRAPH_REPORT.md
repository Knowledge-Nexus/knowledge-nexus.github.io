# Graph Report - knowledge-nexus.github.io  (2026-11-28)

## Corpus Check
- 247 files · ~183,767 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 1, .mako 1)

## Summary
- 3351 nodes · 10290 edges · 136 communities (111 shown, 25 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 990 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6d939433`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Testes do pipeline
- LibraryPage.tsx
- Propostas de catálogo e texto
- Estantes, cursos e configuração
- _repo
- Record
- watch.py
- r2.py
- MetaIndex
- useApp
- AccessManager.tsx
- write_yaml_if_changed
- icons.tsx
- RemoveDocuments.tsx
- WelcomePage.tsx
- ._register
- test_questions.py
- Pipeline
- types.ts
- public.py
- Regras de classificação contra erros conhecidos
- source.ts
- Testes da classificação
- text.py
- Repo
- Fontes de dados e cache
- unpack.py
- document_types
- ._intake_file
- classifier.py
- package.json
- Contas no Worker
- API das contas (interface)
- Cliente da API GitHub
- Repositório de dados (privado)
- Catálogo de exemplo
- Layout
- extract_file
- Workflow de CI
- Credencial GitHub do Worker
- read_yaml
- proxy.js
- Layout.tsx
- base.py
- config.py
- codeproject.py
- Skill /processar-deposito
- sqlalchemy
- pdf.ts
- Configuração do Biome
- api.py
- bundles.py
- CLAUDE.md
- UploadPage.tsx
- test_serve.py
- Document
- CatalogTab.tsx
- GitRepoBlobStore
- Utilitários e cofre de códigos
- ._expand_archive
- Configuração TypeScript
- devDependencies
- Git
- extraction
- GitHubDataSource
- json
- Record
- ReaderPage
- Reader.tsx
- Privacidade e CSP
- annotations.ts
- Skill /rever-classificacoes
- github.js
- FakeGitHub
- extract/__init__.py
- build_match
- formats/__init__.py
- index.js
- vigiar-deposito.sh
- app.spec.ts
- Workflow Pages
- serve.py
- useApp
- run.py
- env
- SKILL.md
- Documento (cópia lógica por utilizador)
- reclassificar
- Scripts da interface
- Fase 2: enriquecimento, transcrição e banco de perguntas
- Migração das contas (D1)
- screenshots.spec.ts
- nexus.yaml do template
- search.py
- publish.py
- pipeline.yml
- review.py
- nexus.yml
- store.py
- load_settings
- _Corpus
- pt-PT com grafia pré-Acordo (nunca PT-BR)
- archives
- classification
- builder.py
- source_weights
- with
- useDragScroll
- Migração dos códigos (D1)
- _QuietGit
- Projecto Python
- app-ref
- predefinicoes.yaml
- code_projects
- test_index_publish.py
- main
- pipeline
- steps
- yaml
- main.tsx
- choose_lead

## God Nodes (most connected - your core abstractions)
1. `DataRepo` - 126 edges
2. `useApp()` - 101 edges
3. `ErrorBox()` - 86 edges
4. `Button()` - 76 edges
5. `Document` - 72 edges
6. `Pipeline` - 70 edges
7. `Layout` - 52 edges
8. `Record` - 51 edges
9. `deposit()` - 51 edges
10. `normalize()` - 51 edges

## Surprising Connections (you probably didn't know these)
- `A IA é discreta (certeza em palavras, sugestão automática)` --references--> `ConfidenceBadge()`  [INFERRED]
  CLAUDE.md → frontend/src/components/ui.tsx
- `Versão do extractor (provoca nova extracção)` --references--> `expected_extractor()`  [INFERRED]
  CLAUDE.md → backend/nexus/pipeline/extract/__init__.py
- `Blob` --references--> `BlobRef`  [INFERRED]
  docs/modelo-dados.md → backend/nexus/domain/documents.py
- `Extracção (texto/<sha>/meta.json)` --references--> `ExtractionMeta`  [INFERRED]
  docs/modelo-dados.md → backend/nexus/domain/extraction.py
- `Vocabulários` --references--> `Vocabularies`  [INFERRED]
  docs/modelo-dados.md → backend/nexus/domain/vocab.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Ciclo de revisão de classificações pela IA** — backend_nexus_scaffold_template__claude_skills_rever_classificacoes_skill_nexus_revisao_listar, backend_nexus_scaffold_template__claude_skills_rever_classificacoes_skill_nexus_documento_texto, backend_nexus_scaffold_template__claude_skills_rever_classificacoes_skill_proposal_json, backend_nexus_scaffold_template__claude_skills_rever_classificacoes_skill_nexus_revisao_propor, backend_nexus_scaffold_template__claude_skills_processar_deposito_skill_nexus_processar [EXTRACTED 1.00]
- **Pontos de troca preparados para a fase 5** — claude_pontos_de_troca, frontend_src_data_source_datasource, backend_nexus_storage_blobstore_blobstore, backend_nexus_index_search_searchbackend, backend_nexus_index_alembic_versions_0001_esquema_base_fase_1 [EXTRACTED 1.00]
- **Regras que nunca se quebram** — claude_regra_01_sem_material_real, claude_regra_02_repositorio_dados_privado, claude_regra_03_originais_imutaveis, claude_regra_04_pipeline_idempotente, claude_regra_05_deduplicacao_sha256, claude_regra_06_nunca_arrumar_a_sorte, claude_regra_07_nao_sobrepor_campos, claude_regra_08_ia_marcada, claude_regra_09_cursos_sao_dados, claude_regra_10_modo_tutor [EXTRACTED 1.00]
- **Skills do Claude Code no repositório de dados** — backend_nexus_scaffold_template_claude, backend_nexus_scaffold_template__claude_skills_processar_deposito_skill, backend_nexus_scaffold_template__claude_skills_rever_classificacoes_skill, backend_nexus_scaffold_template__claude_skills_inferir_catalogo_skill [EXTRACTED 1.00]
- **Etapas do pipeline nexus processar** — docs_arquitectura_pipeline_processar, docs_arquitectura_etapa_pedidos_catalogo, docs_arquitectura_etapa_recepcao, docs_arquitectura_etapa_reconciliacao, docs_arquitectura_publicacao [EXTRACTED 1.00]
- **Dados pessoais guardados na Cloudflare D1** — frontend_public_privacidade_account_data, frontend_public_privacidade_session_identifier, frontend_public_privacidade_reading_marks, frontend_public_privacidade_cloudflare_d1_storage [EXTRACTED 1.00]

## Communities (136 total, 25 thin omitted)

### Community 0 - "Testes do pipeline"
Cohesion: 0.10
Nodes (52): pdf_nativo(), deposit(), docs(), _lote(), run(), _split(), test_ai_proposal_never_overrides_user(), test_archive_with_too_many_entries_is_kept_whole() (+44 more)

### Community 1 - "LibraryPage.tsx"
Cohesion: 0.06
Nodes (66): BundleEditor(), save(), shortPath(), FileBadge(), fileFormat(), FORMATS, IconArrowRight(), IconDownload() (+58 more)

### Community 2 - "Propostas de catálogo e texto"
Cohesion: 0.06
Nodes (39): config_dir(), Catalog, fix_spacing_accents(), normalize(), roman(), sequel_after(), series_number(), acceptable() (+31 more)

### Community 3 - "Estantes, cursos e configuração"
Cohesion: 0.09
Nodes (46): Biblioteca em estantes curso e ano, Editar no sítio (lápis, method: user), Página da cadeira (UnitDetail), Sugestões ao registar (lista de referência pt.json), CatalogBundle, CourseRow, CourseCreator(), save() (+38 more)

### Community 4 - "_repo"
Cohesion: 0.09
Nodes (36): catalogo_aceitar(), catalogo_exportar(), catalogo_importar(), catalogo_propostas(), catalogo_rejeitar(), documento_mostrar(), documento_texto(), exportar_arvore() (+28 more)

### Community 5 - "Record"
Cohesion: 0.11
Nodes (23): Question, QuestionContext, QuestionSet, _question_rows(), _blocks(), build(), _check_numbering(), describe() (+15 more)

### Community 6 - "watch.py"
Cohesion: 0.17
Nodes (8): batch_id(), _move(), Pending, _remove_empty_dirs(), _stable(), watch(), Watcher, WatchState

### Community 7 - "r2.py"
Cohesion: 0.05
Nodes (34): migrate_originals(), MigrationReport, _originals(), _sha256(), HybridBlobStore, QuotaExceeded, R2BlobStore, _s3_client() (+26 more)

### Community 8 - "MetaIndex"
Cohesion: 0.05
Nodes (29): Procedimento para mudar o esquema do índice, Pesquisa FTS5 (texto original e normalizado), SQLite WASM em memória no browser (cache IndexedDB), pesquisa.db.gz (FTS5 pages_fts), dir, hasIndex, vectors, Bind (+21 more)

### Community 9 - "useApp"
Cohesion: 0.11
Nodes (33): IconBell(), Button(), siteLink(), DepositState, UnitEditor(), remove(), save(), send() (+25 more)

### Community 10 - "AccessManager.tsx"
Cohesion: 0.09
Nodes (48): Acesso temporário (códigos KN1), Gestão dos acessos (acessos.yaml e cofre de códigos), Dar acesso temporário (acesso total ou só ver e descarregar), acessos.yaml (acessos temporários sem tokens), GuestInfo, accessesKey(), AccessManager(), change() (+40 more)

### Community 11 - "write_yaml_if_changed"
Cohesion: 0.13
Nodes (13): now(), dump_yaml(), model_to_data(), write_yaml_if_changed(), type_key(), parse_visibility(), set_document_visibility(), set_type_visibility() (+5 more)

### Community 12 - "icons.tsx"
Cohesion: 0.15
Nodes (31): IconArchive(), IconBookOpen(), IconChevronLeft(), IconChevronRight(), IconClearPage(), IconClose(), IconCode(), IconEraser() (+23 more)

### Community 13 - "RemoveDocuments.tsx"
Cohesion: 0.13
Nodes (30): IconTrash(), labelOf(), Removal, RemoveButton(), remove(), RemoveDialog(), remove(), RemovedNotice() (+22 more)

### Community 14 - "WelcomePage.tsx"
Cohesion: 0.09
Nodes (48): Página de apresentação e popups de entrada, App(), signOutAccount(), WelcomeOrHome(), WelcomeRoute(), BrandBanner(), IconShield(), IconTicket() (+40 more)

### Community 15 - "._register"
Cohesion: 0.20
Nodes (4): uuid7(), BlobRef, mime_of(), test_uuid7_is_version_7_and_sortable()

### Community 16 - "test_questions.py"
Cohesion: 0.12
Nodes (22): DataRepo, export_tree(), _required_confidence(), blocks(), exam(), make_exam(), refused(), _rows() (+14 more)

### Community 17 - "Pipeline"
Cohesion: 0.15
Nodes (3): Pipeline, public_documents(), Remover documentos (caixote do lixo, removed: {at, by})

### Community 18 - "types.ts"
Cohesion: 0.05
Nodes (80): Nome dado pelo dono (classification.title), ButtonVariant, certaintyLevel(), ConfidenceBadge(), EditButton(), methodKind(), ReasonList(), ReasonText() (+72 more)

### Community 19 - "public.py"
Cohesion: 0.13
Nodes (13): _auth_env(), build_public_site(), _check_target(), _digest(), github_slug(), PublicResult, publish_public(), PublishError (+5 more)

### Community 20 - "Regras de classificação contra erros conhecidos"
Cohesion: 0.08
Nodes (16): contains_unit_phrase(), _numbers_after(), _text_only(), CLASSIFIER_VERSION (reclassificação), Versão do extractor (provoca nova extracção), prior, type_prior, Classificação heurística e explicável (+8 more)

### Community 21 - "source.ts"
Cohesion: 0.06
Nodes (38): fflate@^0.8.3, yaml@^2.9.1, AccountError, AccountInvite, ACCOUNTS_URL, AccountsConfig, AccountSession, FetchLike (+30 more)

### Community 22 - "Testes da classificação"
Cohesion: 0.11
Nodes (29): _classifier(), _custom(), _doc(), _signal(), test_acronym_must_be_written_as_acronym(), test_ambiguous_goes_to_review_with_alternatives(), test_assessment_date_variant_and_ordinal(), test_enrolled_units_are_preferred() (+21 more)

### Community 23 - "text.py"
Cohesion: 0.09
Nodes (17): slugify(), strip_accents(), _unify_spelling(), Term, Vocabularies, material_folder(), check(), unit_features() (+9 more)

### Community 24 - "Repo"
Cohesion: 0.15
Nodes (4): Repo, Api, FakeApi, test_watcher_sends_once_and_settles_after_pipeline()

### Community 25 - "Fontes de dados e cache"
Cohesion: 0.06
Nodes (21): Abertura de PDFs por partes (PDFDataRangeTransport), manifest.json (built_from, built_at, SHA-256), clearCache(), Entry, getCached(), openDb(), putCached(), AppData (+13 more)

### Community 26 - "unpack.py"
Cohesion: 0.10
Nodes (31): ArchiveSettings, archive_format(), archive_names(), ArchiveToolMissing, _bad(), BadArchiveError, _Budget, _collect_staged() (+23 more)

### Community 27 - "document_types"
Cohesion: 0.06
Nodes (41): Vocabulário do repositório de dados substitui o da aplicação, assessment_types, keywords, labels, patterns, slug, document_types, color (+33 more)

### Community 28 - "._intake_file"
Cohesion: 0.25
Nodes (4): Source, DepositItem, ItemError, PartsIncomplete

### Community 29 - "classifier.py"
Cohesion: 0.09
Nodes (32): ClassificationSettings, Alternative, Classification, DocumentKind, FieldValue, Reason, ExtractionMeta, contains_phrase() (+24 more)

### Community 31 - "package.json"
Cohesion: 0.09
Nodes (26): dependencies, @fontsource/cinzel@^5.3.0, @fontsource-variable/inter@^5.3.0, @fontsource-variable/source-serif-4@^5.3.0, i18next@^26.4.2, katex@^0.18.9, pdfjs-dist@^6.3.289, react@^19.3.0 (+18 more)

### Community 32 - "Contas no Worker"
Cohesion: 0.17
Nodes (36): admin(), applyInvite(), cleanEmail(), cleanName(), cleanPassword(), cleanRole(), cleanUntil(), clientIp() (+28 more)

### Community 33 - "API das contas (interface)"
Cohesion: 0.11
Nodes (8): AccountsApi, connectAccount(), api, loadCodes(), LoadedCodes, repoName(), saveCode(), vaultReady()

### Community 34 - "Cliente da API GitHub"
Cohesion: 0.10
Nodes (9): encodePath(), GitHubClient, toBase64(), BranchBusyError, buildTree(), commitChanges(), readCurrent(), wait() (+1 more)

### Community 35 - "Repositório de dados (privado)"
Cohesion: 0.05
Nodes (29): Depósito (envio sem organizar), Envio em partes de ficheiros grandes (> 10 MB), Knowledge Nexus (plataforma de estudo), Lotes zip para muitos ficheiros (>= 20), Repositório da aplicação (público, GitHub Pages), GitHub Actions como worker (concurrency), CSP estrita e noindex, Etapa 1: pedidos de catálogo (+21 more)

### Community 36 - "Catálogo de exemplo"
Cohesion: 0.06
Nodes (33): degree, name, slug, units, academic_year, assessment_method, assessments, lecturers (+25 more)

### Community 37 - "Layout"
Cohesion: 0.13
Nodes (6): remove_course(), Layout, _render(), scaffold(), ScaffoldReport, Criar e remover cursos (courses_remove)

### Community 38 - "extract_file"
Cohesion: 0.17
Nodes (13): extract_file(), test_detect_extension_without_name(), test_docx_equation_becomes_latex(), test_image_ocr(), test_latex_style_accents_are_joined(), test_legacy_doc_is_converted(), test_native_pdf(), test_ocr_workers_respect_the_machine_limit() (+5 more)

### Community 39 - "Workflow de CI"
Cohesion: 0.08
Nodes (31): runs-on, steps, runs-on, steps, name, runs-on, steps, jobs (+23 more)

### Community 40 - "Credencial GitHub do Worker"
Cohesion: 0.14
Nodes (9): resetGitHubCache(), call(), fakeGitHub(), HEAD, push(), setRole(), sha(), signup() (+1 more)

### Community 41 - "read_yaml"
Cohesion: 0.12
Nodes (20): data_root(), fixed_clock(), git_root(), has(), isolated_cache(), repo(), search_doc_ids(), _configure() (+12 more)

### Community 42 - "proxy.js"
Cohesion: 0.14
Nodes (24): Contas no Worker do Cloudflare (D1), Níveis de conta (none, viewer, reader, contributor, organizer, editor), Ligar as contas (D1, GitHub App, segredos do Worker), Entrar com Google (OAuth), GitHub App do Worker (Knowledge Nexus contas), Só por convite (SIGNUP = invite), effectiveRole(), github() (+16 more)

### Community 43 - "Layout.tsx"
Cohesion: 0.15
Nodes (25): Identidade visual (pergaminho, azul-marinho e dourado), BRAND, Brand(), BrandIcon(), DefaultMark(), IconBooks(), IconCheckList(), IconHelp() (+17 more)

### Community 44 - "base.py"
Cohesion: 0.12
Nodes (13): Check, _libreoffice_works(), run_checks(), _tesseract_langs(), _version(), MissingToolError, require(), which() (+5 more)

### Community 45 - "config.py"
Cohesion: 0.24
Nodes (7): DedupSettings, LimitSettings, PublishingSettings, _Section, Settings, SourceWeights, StorageSettings

### Community 46 - "codeproject.py"
Cohesion: 0.08
Nodes (30): CodeProjectSettings, Manifest, ManifestFile, ManifestIgnored, bundle_id(), folder_name(), folder_of(), project_folders() (+22 more)

### Community 47 - "Skill /processar-deposito"
Cohesion: 0.15
Nodes (16): Skill /processar-deposito, nexus processar --json, nexus verificar, Resumo do resultado em pt-PT (novos, deduplicados, arrumados, A rever, propostas, erros), Ferramentas de sistema (Tesseract com por, Pandoc, LibreOffice), Estrutura do repositório de dados, deposito/<login>/ (entrada) e _erros/ (falhas com .log), documentos/<id>.yaml (cópia lógica por utilizador) (+8 more)

### Community 48 - "sqlalchemy"
Cohesion: 0.10
Nodes (10): upgrade(), upgrade(), upgrade(), upgrade(), upgrade(), upgrade(), Fase 5: abertura a outros utilizadores, Esquema relacional de partida para a fase 5 (+2 more)

### Community 49 - "pdf.ts"
Cohesion: 0.14
Nodes (20): Drag, pageUnitsHeight(), closeOnRemoval(), openPdf(), pageSize(), PdfDocument, pdfOutline(), PdfPage (+12 more)

### Community 50 - "Configuração do Biome"
Cohesion: 0.08
Nodes (24): noAutofocus, noLabelWithoutControl, css, parser, files, includes, formatter, indentStyle (+16 more)

### Community 52 - "bundles.py"
Cohesion: 0.11
Nodes (11): BundleRef, FolderGroup, inherit(), weak(), collect_signals(), full_path(), group_folder(), Layout (+3 more)

### Community 53 - "CLAUDE.md"
Cohesion: 0.14
Nodes (9): Excepção: material marcado Público (nexus visibilidade, nexus publicar, publishing.public_repo), Marcadores __OWNER__ e __APP_REPOSITORY__, README do repositório de dados (template), Canais de envio: interface, nexus vigiar ou deposito/__OWNER__/, Grafo do projecto (graphify), Acções no material ficam no histórico do repositório do dono (nome e email), Knowledge Nexus README, Interface em knowledge-nexus.github.io (só código) (+1 more)

### Community 54 - "UploadPage.tsx"
Cohesion: 0.14
Nodes (22): UploadEntry, Known, prepareUpload(), Row, State, add(), onDrop(), send() (+14 more)

### Community 55 - "test_serve.py"
Cohesion: 0.10
Nodes (17): _git(), test_a_broken_disk_exits_for_the_bat_to_restart_wsl(), test_a_broken_disk_in_the_update_check_also_exits(), test_app_update_is_seen_only_when_pull_is_safe(), test_busy_remote_is_not_an_error(), busy(), test_public_material_is_published_when_it_may_have_changed(), failing() (+9 more)

### Community 56 - "Document"
Cohesion: 0.13
Nodes (6): Document, HistoryEntry, Status, member_name(), eligibility(), pending()

### Community 57 - "CatalogTab.tsx"
Cohesion: 0.23
Nodes (15): ProposalRow, AcceptAll(), run(), catalogBundle(), CatalogTab(), defaultSlug(), Evidence(), InstitutionChoice (+7 more)

### Community 59 - "Utilitários e cofre de códigos"
Cohesion: 0.21
Nodes (19): encoder, ensureTable(), handleCodes(), key(), repoOf(), seal(), unseal(), base64url() (+11 more)

### Community 60 - "._expand_archive"
Cohesion: 0.27
Nodes (3): Review, _Staging, is_archive_name()

### Community 61 - "Configuração TypeScript"
Cohesion: 0.11
Nodes (17): compilerOptions, isolatedModules, jsx, lib, module, moduleResolution, noEmit, noFallthroughCasesInSwitch (+9 more)

### Community 62 - "devDependencies"
Cohesion: 0.08
Nodes (33): devDependencies, @biomejs/biome@^2.5.14, jsdom@^30.1.1, tailwindcss@^4.3.3, @tailwindcss/vite@^4.3.3, @testing-library/jest-dom@^7.0.1, @testing-library/react@^16.3.3, @testing-library/user-event@^14.6.7 (+25 more)

### Community 63 - "Git"
Cohesion: 0.20
Nodes (3): Git, public_key(), wait_until_quiet()

### Community 64 - "extraction"
Cohesion: 0.22
Nodes (9): extraction, ai_transcription_confidence, max_xlsx_cols, max_xlsx_rows, min_native_chars_per_page, ocr_dpi, ocr_languages, ocr_timeout_seconds (+1 more)

### Community 65 - "GitHubDataSource"
Cohesion: 0.16
Nodes (5): guestName(), GitHubDataSource, nowIso(), pad(), yamlUpdate()

### Community 66 - "json"
Cohesion: 0.11
Nodes (14): docx_com_equacao(), _font(), imagem_texto(), notebook(), pasta_exemplo(), pdf_bytes(), pdf_digitalizado(), pptx_slides() (+6 more)

### Community 67 - "Record"
Cohesion: 0.06
Nodes (20): Record, Removal, Evidence, Generated, SourceRef, QuestionReview, Enrollments, Group (+12 more)

### Community 68 - "ReaderPage"
Cohesion: 0.20
Nodes (15): MarksLayer(), StrokeShape(), ReaderPage(), finish(), onPointerDown(), onPointerMove(), newStrokeId(), rotatedBox() (+7 more)

### Community 69 - "Reader.tsx"
Cohesion: 0.11
Nodes (29): Modo de leitura (Reader), Marcas de leitura, OutlineEntry, ChromeButton(), imageSource(), OutlineList(), PageSource, saveLabel() (+21 more)

### Community 70 - "Privacidade e CSP"
Cohesion: 0.17
Nodes (13): index.html (entrada da interface), Ícones da marca (/brand/icon-32, icon-64, icon-192), Worker nexus-ficheiros.nightmareftw.workers.dev, CSP da interface (connect-src api.github.com e Worker nexus-ficheiros; wasm-unsafe-eval), Página de privacidade, Dados da conta (nome, email, datas, nível; palavra-passe só como resumo PBKDF2), Base de dados Cloudflare D1 (contas, sessões, marcas de leitura), Entrar com Google (nome, email confirmado, identificador da conta) (+5 more)

### Community 71 - "annotations.ts"
Cohesion: 0.13
Nodes (29): draftKey(), dropDraft(), marksKey(), readDraft(), SAVE_DELAY_MS, scope(), useMarkEditor(), useSavedMarks() (+21 more)

### Community 72 - "Skill /rever-classificacoes"
Cohesion: 0.17
Nodes (16): Skill /inferir-catalogo, Rascunho de catálogo (instituição, cursos, cadeiras), nexus catalogo aceitar / rejeitar <id>, nexus catalogo exportar (formato nexus-catalogo), nexus catalogo importar <ficheiro>, nexus catalogo propostas --json, Skill /rever-classificacoes, nexus documento texto <id> --paginas (+8 more)

### Community 73 - "github.js"
Cohesion: 0.23
Nodes (14): adminCache, adminLogin(), appJwt(), dataRepo(), der(), derLength(), HEADERS, importAppKey() (+6 more)

### Community 74 - "FakeGitHub"
Cohesion: 0.22
Nodes (7): b64decode(), decoder, encoder, FakeGitHub, FakeRepo, json(), setup()

### Community 75 - "extract/__init__.py"
Cohesion: 0.13
Nodes (26): ExtractionSettings, PageMeta, clean_text(), ExtractionError, ExtractionResult, looks_mathematical(), PageText, archive_listing() (+18 more)

### Community 76 - "build_match"
Cohesion: 0.22
Nodes (5): build_match(), merge_hits(), SearchBackend, SearchHit, test_build_match_is_safe()

### Community 77 - "formats/__init__.py"
Cohesion: 0.14
Nodes (9): current_version(), migrate(), _set_format_version(), _v1_visibility_inherits(), _v3_bundles(), _v4_bundle_lead_choice(), _v5_removed(), Procedimento para mudar FORMAT_VERSION do repositório de dados (+1 more)

### Community 78 - "index.js"
Cohesion: 0.22
Nodes (16): canRead(), canWrite(), handleAccounts(), SESSION_PREFIX, withCors(), allowed(), authCache, handle() (+8 more)

### Community 79 - "vigiar-deposito.sh"
Cohesion: 0.29
Nodes (7): Correcção do DNS do WSL («Could not resolve host»), Variável NEXUS_PROCESSAMENTO=local (desligar o Actions), Onde corre o processamento (Actions ou computador), vigiar-deposito.bat (qualquer PC e pasta), git_app(), vigiar-deposito.sh script, UV_PROJECT_ENVIRONMENT

### Community 80 - "app.spec.ts"
Cohesion: 0.21
Nodes (10): CORS, decode(), routeGitHub(), routeWorker(), snapshot, withFakeGitHub(), workerEnv(), workerEnvs (+2 more)

### Community 81 - "Workflow Pages"
Cohesion: 0.06
Nodes (33): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+25 more)

### Community 82 - "serve.py"
Cohesion: 0.14
Nodes (12): app_checkout(), app_has_update(), EnvironmentBroken, is_broken(), is_offline(), only_personal(), PublicState, publish_public_if_due() (+4 more)

### Community 83 - "useApp"
Cohesion: 0.09
Nodes (65): Home(), PublicShell(), queryClient, Shell(), DocumentPreview(), hasOriginalView(), IMAGE_EXTS, OriginalPane() (+57 more)

### Community 84 - "run.py"
Cohesion: 0.08
Nodes (15): fixed(), _Dumper, _str_representer(), write_json_if_changed(), write_text_if_changed(), kept(), write_extraction(), sha256_file() (+7 more)

### Community 85 - "env"
Cohesion: 0.20
Nodes (10): GH_TOKEN, GIT_AUTHOR_EMAIL, GIT_AUTHOR_NAME, GIT_COMMITTER_EMAIL, GIT_COMMITTER_NAME, NEXUS_PUBLICO_TOKEN, NEXUS_R2_ACCESS_KEY_ID, NEXUS_R2_ENDPOINT (+2 more)

### Community 87 - "Documento (cópia lógica por utilizador)"
Cohesion: 0.19
Nodes (9): _v2_duplicate_of(), Detecção de cópias ao depositar (ownedSha), Etapa 2: recepção (deduplicar, desempacotar, extrair), Guarda de originais no workflow do repositório de dados, Blob, Cópias e duplicados (duplicate_of, near_duplicates_dismissed), Documento (cópia lógica por utilizador), Estados do documento (received, extracted, classified, filed, enriched, reviewed) (+1 more)

### Community 88 - "reclassificar"
Cohesion: 0.20
Nodes (10): reclassificar, on, push, workflow_dispatch, branches, paths, default, description (+2 more)

### Community 89 - "Scripts da interface"
Cohesion: 0.22
Nodes (9): scripts, build, dev, e2e, format, lint, preview, test (+1 more)

### Community 90 - "Fase 2: enriquecimento, transcrição e banco de perguntas"
Cohesion: 0.15
Nodes (12): instalar.sh script, Fase 1 (concluída), Fase 2: enriquecimento, transcrição e banco de perguntas, Fase 3: pesquisa semântica, flashcards FSRS e simulados, Skills do Claude Code no repositório de dados, Extracção (texto/<sha>/meta.json), Flashcard (estado FSRS), Pergunta (banco de perguntas) (+4 more)

### Community 91 - "Migração das contas (D1)"
Cohesion: 0.33
Nodes (8): attempts, attempts_key, invites, marks, sessions, sessions_user, tickets, users

### Community 92 - "screenshots.spec.ts"
Cohesion: 0.18
Nodes (5): @playwright/test@^1.63.0, snapshot, @playwright/test, fakeD1(), migrations

### Community 93 - "nexus.yaml do template"
Cohesion: 0.25
Nodes (7): app, ref, repository, classification, auto_file_threshold, format_version, owner

### Community 94 - "search.py"
Cohesion: 0.12
Nodes (14): _code_fingerprint(), create_search_db(), _gzip(), PageRow, _prune_cache(), shard_files(), shard_key(), shard_name() (+6 more)

### Community 95 - "publish.py"
Cohesion: 0.11
Nodes (12): GitError, RemoteBusy, default_cache_dir(), RunReport, commit_message(), indices_up_to_date(), process_and_publish(), ProcessResult (+4 more)

### Community 96 - "pipeline.yml"
Cohesion: 0.20
Nodes (9): .github/workflows/nexus.yml do repositório de dados, jobs, processar, name, permissions, actions, contents, runs-on (+1 more)

### Community 97 - "review.py"
Cohesion: 0.15
Nodes (12): write_unit(), CurricularUnit, CatalogProposal, accept_unit_proposal(), describe(), _get(), pending(), propose() (+4 more)

### Community 98 - "nexus.yml"
Cohesion: 0.22
Nodes (8): concurrency, cancel-in-progress, group, jobs, name, permissions, actions, contents

### Community 99 - "store.py"
Cohesion: 0.07
Nodes (37): CatalogError, _check_slug(), export_bundle(), _given(), import_bundle(), ImportReport, load_catalog(), _merge() (+29 more)

### Community 100 - "load_settings"
Cohesion: 0.32
Nodes (7): deep_merge(), _defaults(), load_settings(), candidate_files(), test_settings_merge_overrides(), test_code_project_detection(), test_folder_of_courses_is_not_one_code_project()

### Community 102 - "_Corpus"
Cohesion: 0.22
Nodes (3): _Corpus, spy(), spy()

### Community 103 - "pt-PT com grafia pré-Acordo (nunca PT-BR)"
Cohesion: 0.29
Nodes (4): Opção file_uncertain_type (tipo por confirmar), file_uncertain_type, Campos obrigatórios para arrumar, nexus.yaml (definições e format_version)

### Community 104 - "archives"
Cohesion: 0.25
Nodes (8): archives, keep_whole, max_depth, max_entries, max_ratio, max_total_bytes, software_min_entries, software_other_ratio

### Community 105 - "classification"
Cohesion: 0.25
Nodes (8): classification, academic_year_start_month, auto_file_threshold, body_pages, enrollment_boost, header_chars, required_fields, required_for_assessments

### Community 106 - "builder.py"
Cohesion: 0.12
Nodes (15): Topic, build_indices(), BuildResult, _dump(), _file_info(), _flatten_topics(), near_duplicate_pairs(), _strip_reasons() (+7 more)

### Community 107 - "source_weights"
Cohesion: 0.25
Nodes (8): source_weights, archive, body, filename, header, layout, metadata, path

### Community 108 - "with"
Cohesion: 0.25
Nodes (8): with, fetch-depth, filter, key, path, restore-keys, sparse-checkout, sparse-checkout-cone-mode

### Community 117 - "app-ref"
Cohesion: 0.20
Nodes (10): default, description, type, app-ref, reclassify, on, workflow_call, default (+2 more)

### Community 118 - "predefinicoes.yaml"
Cohesion: 0.33
Nodes (5): dedup, min_words, near_duplicate_max_hamming, limits, max_file_bytes

### Community 121 - "code_projects"
Cohesion: 0.33
Nodes (6): code_projects, code_extensions, code_ratio, ignored_dirs, markers, min_code_files

### Community 126 - "test_index_publish.py"
Cohesion: 0.18
Nodes (11): alembic_config(), git(), _prepare(), test_alembic_baseline_matches_schema(), test_cli_end_to_end(), test_meta_db_contents(), test_process_and_publish_commits_and_indexes_each_batch(), test_process_and_publish_with_git() (+3 more)

### Community 129 - "pipeline"
Cohesion: 0.29
Nodes (7): pipeline, if, secrets, uses, with, app-ref, reclassify

### Community 131 - "steps"
Cohesion: 0.33
Nodes (6): steps, id, if, name, run, uses

### Community 133 - "main.tsx"
Cohesion: 0.40
Nodes (3): Montagem da aplicação (#root e /src/main.tsx), react-dom@^19.3.0, react-dom

## Knowledge Gaps
- **12 isolated node(s):** `nexus`, `UV_PROJECT_ENVIRONMENT`, `Chave de deploy com escrita para o repositório de dados`, `Tokens de cor da interface (paper, sheet, ink, pen, navy, gold, line)`, `Ferramentas de sistema (Tesseract com por, Pandoc, LibreOffice)` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 918 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `normalize()` connect `Propostas de catálogo e texto` to `Estantes, cursos e configuração`, `store.py`, `MetaIndex`, `build_match`, `public.py`, `Regras de classificação contra erros conhecidos`, `run.py`, `Testes da classificação`, `text.py`, `Document`, `classifier.py`, `search.py`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Are the 61 inferred relationships involving `DataRepo` (e.g. with `Vocabularies` and `export_tree()`) actually correct?**
  _`DataRepo` has 61 INFERRED edges - model-reasoned connections that need verification._
- **What connects `nexus`, `UV_PROJECT_ENVIRONMENT`, `Chave de deploy com escrita para o repositório de dados` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Testes do pipeline` be split into smaller, more focused modules?**
  _Cohesion score 0.096579476861167 - nodes in this community are weakly interconnected._
- **Why does `normalize()` connect `Estantes, cursos e configuração` to `LibraryPage.tsx`, `Propostas de catálogo e texto`, `MetaIndex`, `types.ts`, `useApp`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Are the 23 inferred relationships involving `Document` (e.g. with `effective_visibility()` and `is_public()`) actually correct?**
  _`Document` has 23 INFERRED edges - model-reasoned connections that need verification._
- **Should `LibraryPage.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06470588235294118 - nodes in this community are weakly interconnected._