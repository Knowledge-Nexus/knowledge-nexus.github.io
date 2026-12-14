# Graph Report - knowledge-nexus.github.io  (2026-12-14)

## Corpus Check
- 260 files · ~198,106 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 1, .mako 1)

## Summary
- 3539 nodes · 10825 edges · 135 communities (108 shown, 27 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 1008 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b8a0e8ee`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Testes do pipeline
- UnitDetail
- Propostas de catálogo e texto
- Estantes, cursos e configuração
- cli.py
- nexus/questions.py
- watch.py
- R2BlobStore
- context.tsx
- context.tsx
- AccessManager.tsx
- pathlib
- icons.tsx
- useApp
- WelcomePage.tsx
- AccountsManager.tsx
- test_questions.py
- raspberry-pi/instalar.sh
- types.ts
- CodeEditor.tsx
- Regras de classificação contra erros conhecidos
- source.ts
- Testes da classificação
- normalize
- Reader.tsx
- Fontes de dados e cache
- unpack.py
- document_types
- Pipeline
- classifier.py
- ocr.py
- package.json
- Contas no Worker
- API das contas (interface)
- Cliente da API GitHub
- deposito/<login>/<lote>/ (entrada e _erros)
- Catálogo de exemplo
- Layout
- test_extract.py
- Workflow de CI
- Credencial GitHub do Worker
- read_yaml
- proxy.js
- Layout.tsx
- run.py
- config.py
- codeproject.py
- CLAUDE.md do repositório de dados (template)
- sqlalchemy
- DocumentPage.tsx
- Configuração do Biome
- classification
- bundles.py
- CLAUDE.md
- UploadPage.tsx
- test_serve.py
- .classify
- en
- extraction
- Utilitários e cofre de códigos
- Envio em partes de ficheiros grandes (> 10 MB)
- Configuração TypeScript
- devDependencies
- Git
- predefinicoes.yaml
- useMarks.ts
- gerar.py
- Record
- nexus.yaml (definições e format_version)
- Reader.tsx
- Privacidade e CSP
- annotations.ts
- Skill /rever-classificacoes
- archives
- FakeGitHub
- pathlib
- index.html (entrada da interface)
- formats/__init__.py
- index.js
- source_weights
- runner.js
- Workflow Pages
- publish.py
- LibraryPage.tsx
- yamlio.py
- env
- SKILL.md
- Documento (cópia lógica por utilizador)
- nexus.yml
- Scripts da interface
- Repositório de dados (privado)
- Migração das contas (D1)
- screenshots.spec.ts
- nexus.yaml do template
- builder.py
- Material público num repositório público à parte
- pipeline.yml
- review.py
- Estrutura do repositório de dados
- catalog_io.py
- Skills do Claude Code no repositório de dados
- _Corpus
- vite.config.ts
- vocabularios.yaml
- Simulado
- deposit.py
- Ligar as contas (D1, GitHub App, segredos do Worker)
- steps
- useDragScroll
- Migração dos códigos (D1)
- main
- Projecto Python
- DataRepoError
- migrations.py
- DataRepo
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
- `A IA é discreta (certeza em palavras, sugestão automática)` --references--> `ConfidenceBadge()`  [INFERRED]
  CLAUDE.md → frontend/src/components/ui.tsx
- `Blob` --references--> `BlobRef`  [INFERRED]
  docs/modelo-dados.md → backend/nexus/domain/documents.py
- `Documento (cópia lógica por utilizador)` --references--> `Document`  [INFERRED]
  docs/modelo-dados.md → backend/nexus/domain/documents.py
- `Nome dado pelo dono (classification.title)` --references--> `TitleEditor()`  [INFERRED]
  docs/modelo-dados.md → frontend/src/features/document/DocumentFields.tsx
- `Unidade curricular (cadeira)` --references--> `CurricularUnit`  [INFERRED]
  docs/modelo-dados.md → backend/nexus/domain/catalog.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Ciclo de revisão de classificações pela IA** — backend_nexus_scaffold_template__claude_skills_rever_classificacoes_skill_nexus_revisao_listar, backend_nexus_scaffold_template__claude_skills_rever_classificacoes_skill_nexus_documento_texto, backend_nexus_scaffold_template__claude_skills_rever_classificacoes_skill_proposal_json, backend_nexus_scaffold_template__claude_skills_rever_classificacoes_skill_nexus_revisao_propor, backend_nexus_scaffold_template__claude_skills_processar_deposito_skill_nexus_processar [EXTRACTED 1.00]
- **Pontos de troca preparados para a fase 5** — claude_pontos_de_troca, frontend_src_data_source_datasource, backend_nexus_storage_blobstore_blobstore, backend_nexus_index_search_searchbackend, backend_nexus_index_alembic_versions_0001_esquema_base_fase_1 [EXTRACTED 1.00]
- **Regras que nunca se quebram** — claude_regra_01_sem_material_real, claude_regra_02_repositorio_dados_privado, claude_regra_03_originais_imutaveis, claude_regra_04_pipeline_idempotente, claude_regra_05_deduplicacao_sha256, claude_regra_06_nunca_arrumar_a_sorte, claude_regra_07_nao_sobrepor_campos, claude_regra_08_ia_marcada, claude_regra_09_cursos_sao_dados, claude_regra_10_modo_tutor [EXTRACTED 1.00]
- **Skills do Claude Code no repositório de dados** — backend_nexus_scaffold_template_claude, backend_nexus_scaffold_template__claude_skills_processar_deposito_skill, backend_nexus_scaffold_template__claude_skills_rever_classificacoes_skill, backend_nexus_scaffold_template__claude_skills_inferir_catalogo_skill [EXTRACTED 1.00]
- **Etapas do pipeline nexus processar** — docs_arquitectura_pipeline_processar, docs_arquitectura_etapa_pedidos_catalogo, docs_arquitectura_etapa_recepcao, docs_arquitectura_etapa_reconciliacao, docs_arquitectura_publicacao [EXTRACTED 1.00]
- **Dados pessoais guardados na Cloudflare D1** — frontend_public_privacidade_account_data, frontend_public_privacidade_session_identifier, frontend_public_privacidade_reading_marks, frontend_public_privacidade_cloudflare_d1_storage [EXTRACTED 1.00]

## Communities (135 total, 27 thin omitted)

### Community 0 - "Testes do pipeline"
Cohesion: 0.09
Nodes (56): pdf_nativo(), deposit(), docs(), _lote(), run(), _split(), test_ai_proposal_never_overrides_user(), test_archive_with_code_project_and_nested_zip() (+48 more)

### Community 1 - "UnitDetail"
Cohesion: 0.12
Nodes (26): BundleEditor(), save(), shortPath(), FileBadge(), fileFormat(), FORMATS, IconStack(), bundleEntries() (+18 more)

### Community 2 - "Propostas de catálogo e texto"
Cohesion: 0.06
Nodes (34): Catalog, roman(), sequel_after(), series_number(), acceptable(), _clean(), detect(), add() (+26 more)

### Community 3 - "Estantes, cursos e configuração"
Cohesion: 0.07
Nodes (70): Biblioteca em estantes curso e ano, Criar e remover cursos (courses_remove), Editar no sítio (lápis, method: user), Sugestões ao registar (lista de referência pt.json), SuggestInput(), Button(), Card(), ErrorBox() (+62 more)

### Community 4 - "cli.py"
Cohesion: 0.09
Nodes (34): catalogo_aceitar(), catalogo_exportar(), catalogo_importar(), catalogo_propostas(), catalogo_rejeitar(), documento_mostrar(), documento_texto(), exportar_arvore() (+26 more)

### Community 5 - "nexus/questions.py"
Cohesion: 0.08
Nodes (29): Generated, SourceRef, Question, QuestionContext, QuestionReview, QuestionSet, _question_rows(), _blocks() (+21 more)

### Community 6 - "watch.py"
Cohesion: 0.07
Nodes (15): GitHub, GitHubApiError, Repo, Api, batch_id(), candidate_files(), _move(), Pending (+7 more)

### Community 7 - "R2BlobStore"
Cohesion: 0.05
Nodes (21): BlobStore, GitRepoBlobStore, migrate_originals(), MigrationReport, _originals(), _sha256(), HybridBlobStore, missing_credentials() (+13 more)

### Community 8 - "context.tsx"
Cohesion: 0.07
Nodes (30): Procedimento para mudar o esquema do índice, Página da cadeira (UnitDetail), Nome dado pelo dono (classification.title), DocumentFilter, JSON_DOC_COLUMNS, MetaIndex, MIN_SCHEMA_VERSION, parse() (+22 more)

### Community 9 - "context.tsx"
Cohesion: 0.06
Nodes (37): Pesquisa FTS5 (texto original e normalizado), SQLite WASM em memória no browser (cache IndexedDB), meta.db (índice de metadados), pesquisa.db.gz (FTS5 pages_fts), IconBell(), ACTIVE, AppContext, LAG_INTERVAL_MS (+29 more)

### Community 10 - "AccessManager.tsx"
Cohesion: 0.10
Nodes (45): Acesso temporário (códigos KN1), Gestão dos acessos (acessos.yaml e cofre de códigos), Dar acesso temporário (acesso total ou só ver e descarregar), acessos.yaml (acessos temporários sem tokens), GuestInfo, AccessRow(), addDays(), rename() (+37 more)

### Community 11 - "pathlib"
Cohesion: 0.10
Nodes (10): _auth_env(), _digest(), catalog_root(), data_root(), fixed_clock(), git_root(), isolated_cache(), repo() (+2 more)

### Community 12 - "icons.tsx"
Cohesion: 0.13
Nodes (33): IconArchive(), IconBookOpen(), IconChevronLeft(), IconChevronRight(), IconClearPage(), IconClose(), IconEraser(), IconExpand() (+25 more)

### Community 13 - "useApp"
Cohesion: 0.07
Nodes (64): IconTrash(), Empty(), useApp(), ProposalRow, QuestionsToVerify, AcceptAll(), run(), catalogBundle() (+56 more)

### Community 14 - "WelcomePage.tsx"
Cohesion: 0.13
Nodes (37): BrandBanner(), IconShield(), IconTicket(), IconUser(), IconUserPlus(), Modal(), AccountUser, SignedIn (+29 more)

### Community 15 - "AccountsManager.tsx"
Cohesion: 0.10
Nodes (25): Contas no Worker do Cloudflare (D1), Níveis de conta (none, viewer, reader, contributor, organizer, editor), AccountError, AccountInvite, ACCOUNTS_URL, AccountsConfig, FetchLike, siteLink() (+17 more)

### Community 16 - "test_questions.py"
Cohesion: 0.19
Nodes (19): blocks(), exam(), make_exam(), refused(), _rows(), test_a_missing_question_or_text_between_blocks_is_refused(), test_a_question_rewritten_by_the_ai_is_refused(), test_a_question_using_an_excluded_case_is_not_shown_either() (+11 more)

### Community 17 - "raspberry-pi/instalar.sh"
Cohesion: 0.37
Nodes (11): as_nexus(), ask(), info(), install_all(), say(), set_env(), instalar.sh script, uninstall() (+3 more)

### Community 18 - "types.ts"
Cohesion: 0.05
Nodes (70): AlsoUnitsPicker(), ConfidenceBadge(), EditButton(), ReasonList(), UnitOptions(), dir, hasIndex, vectors (+62 more)

### Community 19 - "CodeEditor.tsx"
Cohesion: 0.07
Nodes (27): codemirror@6.0.2, @codemirror/commands@6.11.2, @codemirror/lang-cpp@6.0.3, @codemirror/lang-css@6.3.1, @codemirror/lang-html@6.4.12, @codemirror/lang-java@6.0.2, @codemirror/lang-javascript@6.2.5, @codemirror/lang-python@6.2.1 (+19 more)

### Community 20 - "Regras de classificação contra erros conhecidos"
Cohesion: 0.10
Nodes (12): _text_only(), CLASSIFIER_VERSION (reclassificação), prior, Classificação heurística e explicável, Etapa 3: reconciliação (classificar, arrumar ou rever), Fluxo de revisão (patch method: user, depois reviewed), Confiança: melhor / (melhor + segundo + prior), Sinais de classificação com pesos configuráveis (+4 more)

### Community 21 - "source.ts"
Cohesion: 0.08
Nodes (25): AccountSession, RepoInfo, Change, RepoRef, guestName(), APP_REPOSITORY, buildLotes(), GitHubDataSource (+17 more)

### Community 22 - "Testes da classificação"
Cohesion: 0.13
Nodes (26): _classifier(), _custom(), _doc(), test_acronym_must_be_written_as_acronym(), test_ambiguous_goes_to_review_with_alternatives(), test_assessment_date_variant_and_ordinal(), test_enrolled_units_are_preferred(), test_exam_statement_is_confident() (+18 more)

### Community 23 - "normalize"
Cohesion: 0.10
Nodes (18): ClassificationSettings, fix_spacing_accents(), normalize(), _numbers_after(), strip_accents(), _unify_spelling(), material_folder(), check() (+10 more)

### Community 24 - "Reader.tsx"
Cohesion: 0.14
Nodes (23): Markdown(), closeOnRemoval(), openPdf(), OutlineEntry, pageSize(), PdfDocument, pdfOutline(), PdfPage (+15 more)

### Community 25 - "Fontes de dados e cache"
Cohesion: 0.05
Nodes (20): Abertura de PDFs por partes (PDFDataRangeTransport), manifest.json (built_from, built_at, SHA-256), clearCache(), Entry, getCached(), openDb(), putCached(), AppData (+12 more)

### Community 26 - "unpack.py"
Cohesion: 0.10
Nodes (31): ArchiveSettings, archive_format(), archive_names(), ArchiveToolMissing, _bad(), BadArchiveError, _Budget, _collect_staged() (+23 more)

### Community 27 - "document_types"
Cohesion: 0.11
Nodes (19): document_types, color, excluded_by, extensions, is_assessment, is_fallback, is_submission, is_syllabus (+11 more)

### Community 28 - "Pipeline"
Cohesion: 0.06
Nodes (23): BlobRef, Document, DocumentKind, HistoryEntry, Review, Source, Status, choose_lead() (+15 more)

### Community 29 - "classifier.py"
Cohesion: 0.10
Nodes (29): CurricularUnit, Alternative, FieldValue, Reason, contains_phrase(), contains_unit_phrase(), Classifier, pick() (+21 more)

### Community 30 - "ocr.py"
Cohesion: 0.17
Nodes (12): Check, _libreoffice_works(), run_checks(), _tesseract_langs(), _version(), MissingToolError, require(), which() (+4 more)

### Community 31 - "package.json"
Cohesion: 0.06
Nodes (33): dependencies, fflate@^0.8.3, @fontsource/cinzel@^5.3.0, @fontsource-variable/inter@^5.3.0, @fontsource-variable/source-serif-4@^5.3.0, i18next@^26.4.2, katex@^0.18.9, pdfjs-dist@^6.3.289 (+25 more)

### Community 32 - "Contas no Worker"
Cohesion: 0.14
Nodes (43): admin(), applyInvite(), cleanEmail(), cleanName(), cleanPassword(), cleanRole(), cleanUntil(), clientIp() (+35 more)

### Community 33 - "API das contas (interface)"
Cohesion: 0.09
Nodes (16): AccountsApi, submit(), submit(), accessesKey(), AccessManager(), change(), remember(), codesKey() (+8 more)

### Community 34 - "Cliente da API GitHub"
Cohesion: 0.08
Nodes (16): COMPARE_MAX_FILES, Comparison, encodePath(), GitHubClient, GitHubError, toBase64(), TreeEntry, BranchBusyError (+8 more)

### Community 35 - "deposito/<login>/<lote>/ (entrada e _erros)"
Cohesion: 0.18
Nodes (5): Depósito (envio sem organizar), Knowledge Nexus (plataforma de estudo), Repositório da aplicação (público, GitHub Pages), Uso local para desenvolvimento (WSL2), guarda-binarios.sh script

### Community 36 - "Catálogo de exemplo"
Cohesion: 0.06
Nodes (33): degree, name, slug, units, academic_year, assessment_method, assessments, lecturers (+25 more)

### Community 37 - "Layout"
Cohesion: 0.12
Nodes (5): config_dir(), Layout, _render(), scaffold(), ScaffoldReport

### Community 38 - "test_extract.py"
Cohesion: 0.17
Nodes (13): extract_file(), test_detect_extension_without_name(), test_docx_equation_becomes_latex(), test_image_ocr(), test_latex_style_accents_are_joined(), test_legacy_doc_is_converted(), test_native_pdf(), test_ocr_workers_respect_the_machine_limit() (+5 more)

### Community 39 - "Workflow de CI"
Cohesion: 0.08
Nodes (31): runs-on, steps, runs-on, steps, name, runs-on, steps, jobs (+23 more)

### Community 40 - "Credencial GitHub do Worker"
Cohesion: 0.10
Nodes (20): adminCache, appJwt(), der(), derLength(), HEADERS, importAppKey(), installation, ownerCache (+12 more)

### Community 41 - "read_yaml"
Cohesion: 0.14
Nodes (21): read_yaml(), parse_visibility(), set_document_visibility(), set_unit_visibility(), SharingError, search_doc_ids(), _configure(), _doc_of() (+13 more)

### Community 42 - "proxy.js"
Cohesion: 0.16
Nodes (25): canRead(), canWrite(), effectiveRole(), requireAdmin(), adminLogin(), dataRepo(), github(), ownerLogin() (+17 more)

### Community 43 - "Layout.tsx"
Cohesion: 0.21
Nodes (20): BRAND, Brand(), BrandIcon(), DefaultMark(), IconBooks(), IconCheckList(), IconEye(), IconHelp() (+12 more)

### Community 44 - "run.py"
Cohesion: 0.09
Nodes (13): uuid7(), export_tree(), ExportReport, sha256_file(), _assemble(), expand_lotes(), _extract(), LoteError (+5 more)

### Community 45 - "config.py"
Cohesion: 0.20
Nodes (13): DedupSettings, deep_merge(), _defaults(), LimitSettings, load_settings(), PublishingSettings, _Section, Settings (+5 more)

### Community 46 - "codeproject.py"
Cohesion: 0.10
Nodes (24): CodeProjectSettings, Manifest, ManifestFile, ManifestIgnored, build_bundle(), _code_ratio(), _dirs_of(), files_in() (+16 more)

### Community 47 - "CLAUDE.md do repositório de dados (template)"
Cohesion: 0.16
Nodes (12): Skill /processar-deposito, nexus verificar, Resumo do resultado em pt-PT (novos, deduplicados, arrumados, A rever, propostas, erros), Ferramentas de sistema (Tesseract com por, Pandoc, LibreOffice), CLAUDE.md do repositório de dados (template), deposito/<login>/ (entrada) e _erros/ (falhas com .log), CLI nexus, Português europeu, grafia pré-Acordo (+4 more)

### Community 48 - "sqlalchemy"
Cohesion: 0.10
Nodes (9): upgrade(), upgrade(), upgrade(), upgrade(), upgrade(), upgrade(), upgrade(), Fase 5: abertura a outros utilizadores (+1 more)

### Community 49 - "DocumentPage.tsx"
Cohesion: 0.05
Nodes (64): DocumentPreview(), hasOriginalView(), IMAGE_EXTS, OriginalPane(), TextPane(), useBinary(), Drag, IconCode() (+56 more)

### Community 50 - "Configuração do Biome"
Cohesion: 0.08
Nodes (24): noAutofocus, noLabelWithoutControl, css, parser, files, includes, formatter, indentStyle (+16 more)

### Community 51 - "classification"
Cohesion: 0.22
Nodes (9): classification, academic_year_start_month, auto_file_threshold, body_pages, enrollment_boost, header_chars, required_fields, required_for_assessments (+1 more)

### Community 52 - "bundles.py"
Cohesion: 0.12
Nodes (12): BundleRef, Removal, bundle_id(), folder_name(), folder_of(), FolderGroup, project_folders(), _qualifies() (+4 more)

### Community 53 - "CLAUDE.md"
Cohesion: 0.14
Nodes (9): Excepção: material marcado Público (nexus visibilidade, nexus publicar, publishing.public_repo), Marcadores __OWNER__ e __APP_REPOSITORY__, README do repositório de dados (template), Canais de envio: interface, nexus vigiar ou deposito/__OWNER__/, Grafo do projecto (graphify), Acções no material ficam no histórico do repositório do dono (nome e email), Knowledge Nexus README, Interface em knowledge-nexus.github.io (só código) (+1 more)

### Community 54 - "UploadPage.tsx"
Cohesion: 0.16
Nodes (22): UploadEntry, Known, prepareUpload(), Row, State, UploadPage(), add(), onDrop() (+14 more)

### Community 55 - "test_serve.py"
Cohesion: 0.07
Nodes (21): PublicResult, PublishError, _git(), _QuietGit, test_a_broken_disk_exits_for_the_bat_to_restart_wsl(), test_a_broken_disk_in_the_update_check_also_exits(), test_app_update_is_seen_only_when_pull_is_safe(), test_busy_remote_is_not_an_error() (+13 more)

### Community 56 - ".classify"
Cohesion: 0.11
Nodes (10): Classification, ExtractionMeta, weak(), Outcome, _producer(), folder_subjects(), collect_signals(), full_path() (+2 more)

### Community 57 - "en"
Cohesion: 0.12
Nodes (21): labels, labels, exam_seasons, keywords, labels, slug, en, pt-PT (+13 more)

### Community 58 - "extraction"
Cohesion: 0.22
Nodes (9): extraction, ai_transcription_confidence, max_xlsx_cols, max_xlsx_rows, min_native_chars_per_page, ocr_dpi, ocr_languages, ocr_timeout_seconds (+1 more)

### Community 59 - "Utilitários e cofre de códigos"
Cohesion: 0.40
Nodes (10): base64url(), checkPassword(), encoder, fromBase64url(), hashPassword(), hmacKey(), pbkdf2(), sameText() (+2 more)

### Community 60 - "Envio em partes de ficheiros grandes (> 10 MB)"
Cohesion: 0.32
Nodes (7): Envio em partes de ficheiros grandes (> 10 MB), Lotes zip para muitos ficheiros (>= 20), Fluxo de depósito (browser para deposito/<login>/<lote>), Limites conhecidos (tamanho, tempo, privacidade, índice), Formas de depositar (interface, GitHub, pasta vigiada), deposito/<login>/<lote>/ (entrada e _erros), Referência *.ref.yaml (conteúdo já existente)

### Community 61 - "Configuração TypeScript"
Cohesion: 0.11
Nodes (17): compilerOptions, isolatedModules, jsx, lib, module, moduleResolution, noEmit, noFallthroughCasesInSwitch (+9 more)

### Community 62 - "devDependencies"
Cohesion: 0.09
Nodes (30): devDependencies, @biomejs/biome@^2.5.14, jsdom@^30.1.1, tailwindcss@^4.3.3, @tailwindcss/vite@^4.3.3, @testing-library/jest-dom@^7.0.1, @testing-library/react@^16.3.3, @testing-library/user-event@^14.6.7 (+22 more)

### Community 63 - "Git"
Cohesion: 0.09
Nodes (18): Git, _check_target(), github_slug(), publish_public(), app_checkout(), app_has_update(), EnvironmentBroken, is_broken() (+10 more)

### Community 64 - "predefinicoes.yaml"
Cohesion: 0.17
Nodes (11): code_projects, code_extensions, code_ratio, ignored_dirs, markers, min_code_files, dedup, min_words (+3 more)

### Community 65 - "useMarks.ts"
Cohesion: 0.16
Nodes (19): draftKey(), dropDraft(), LoadedMarks, marksKey(), readDraft(), SAVE_DELAY_MS, SaveState, scope() (+11 more)

### Community 66 - "gerar.py"
Cohesion: 0.23
Nodes (11): docx_com_equacao(), _font(), imagem_texto(), notebook(), pasta_exemplo(), pdf_bytes(), pdf_digitalizado(), pptx_slides() (+3 more)

### Community 67 - "Record"
Cohesion: 0.08
Nodes (18): Assessment, Topic, Record, PageMeta, Evidence, Enrollments, Group, GroupMember (+10 more)

### Community 68 - "nexus.yaml (definições e format_version)"
Cohesion: 0.25
Nodes (8): Opção file_uncertain_type (tipo por confirmar), Serviço knowledge-nexus no Raspberry Pi, file_uncertain_type, Campos obrigatórios para arrumar, Credenciais NEXUS_R2_* (R2 API token), Chave de deploy com escrita para o repositório de dados, Processar num Raspberry Pi (guia de instalação), nexus.yaml (definições e format_version)

### Community 69 - "Reader.tsx"
Cohesion: 0.15
Nodes (18): Modo de leitura (Reader), Marcas de leitura, MarkColor, PAGE_UNITS, StrokeSize, DEFAULT_PREFS, Fit, lastPage() (+10 more)

### Community 70 - "Privacidade e CSP"
Cohesion: 0.36
Nodes (8): Página de privacidade, Dados da conta (nome, email, datas, nível; palavra-passe só como resumo PBKDF2), Base de dados Cloudflare D1 (contas, sessões, marcas de leitura), Entrar com Google (nome, email confirmado, identificador da conta), Marcas de leitura (marcador, sublinhado, caneta), Sessão (identificador aleatório no browser; servidor guarda só um resumo), Tokens de cor da interface (paper, sheet, ink, pen, navy, gold, line), Pedidos do utilizador (mudar nome e palavra-passe; apagar a conta pelo dono)

### Community 71 - "annotations.ts"
Cohesion: 0.11
Nodes (30): MarksLayer(), StrokeShape(), ReaderPage(), finish(), onPointerDown(), onPointerMove(), BASE_WIDTH, COLORS (+22 more)

### Community 72 - "Skill /rever-classificacoes"
Cohesion: 0.19
Nodes (13): Skill /inferir-catalogo, Rascunho de catálogo (instituição, cursos, cadeiras), nexus catalogo aceitar / rejeitar <id>, nexus catalogo exportar (formato nexus-catalogo), nexus catalogo importar <ficheiro>, nexus catalogo propostas --json, Skill /rever-classificacoes, nexus documento texto <id> --paginas (+5 more)

### Community 73 - "archives"
Cohesion: 0.25
Nodes (8): archives, keep_whole, max_depth, max_entries, max_ratio, max_total_bytes, software_min_entries, software_other_ratio

### Community 74 - "FakeGitHub"
Cohesion: 0.12
Nodes (17): b64decode(), decoder, encoder, FakeGitHub, FakeRepo, json(), setup(), CORS (+9 more)

### Community 75 - "pathlib"
Cohesion: 0.14
Nodes (25): ExtractionSettings, clean_text(), ExtractionError, ExtractionResult, looks_mathematical(), PageText, archive_listing(), code_project_text() (+17 more)

### Community 76 - "index.html (entrada da interface)"
Cohesion: 0.25
Nodes (6): index.html (entrada da interface), Ícones da marca (/brand/icon-32, icon-64, icon-192), Worker nexus-ficheiros.nightmareftw.workers.dev, CSP da interface (connect-src api.github.com e Worker nexus-ficheiros; wasm-unsafe-eval), Montagem da aplicação (#root e /src/main.tsx), CSP restrita da página de privacidade (default-src none)

### Community 77 - "formats/__init__.py"
Cohesion: 0.14
Nodes (9): current_version(), migrate(), _set_format_version(), _v1_visibility_inherits(), _v3_bundles(), _v4_bundle_lead_choice(), _v5_removed(), Procedimento para mudar FORMAT_VERSION do repositório de dados (+1 more)

### Community 78 - "index.js"
Cohesion: 0.23
Nodes (15): handleAccounts(), SESSION_PREFIX, sessionUser(), withCors(), allowed(), authCache, handle(), handleBlob() (+7 more)

### Community 79 - "source_weights"
Cohesion: 0.25
Nodes (8): source_weights, archive, body, filename, header, layout, metadata, path

### Community 80 - "runner.js"
Cohesion: 0.54
Nodes (7): attach(), blobWorker(), finish(), runHtml(), runJavaScript(), runPython(), runSql()

### Community 81 - "Workflow Pages"
Cohesion: 0.06
Nodes (34): Publicar a interface (Pages com GitHub Actions), runs-on, steps, concurrency, cancel-in-progress, group, environment, needs (+26 more)

### Community 82 - "publish.py"
Cohesion: 0.08
Nodes (16): _main(), GitError, RemoteBusy, builder_fingerprint(), default_cache_dir(), RunReport, _read_original(), commit_message() (+8 more)

### Community 83 - "LibraryPage.tsx"
Cohesion: 0.07
Nodes (61): App(), Home(), PublicShell(), queryClient, Shell(), signOutAccount(), WelcomeOrHome(), WelcomeRoute() (+53 more)

### Community 84 - "yamlio.py"
Cohesion: 0.15
Nodes (7): _Dumper, _str_representer(), write_json_if_changed(), write_text_if_changed(), split_for_upload(), write_extraction(), test_large_files_are_sent_in_parts()

### Community 85 - "env"
Cohesion: 0.20
Nodes (10): GH_TOKEN, GIT_AUTHOR_EMAIL, GIT_AUTHOR_NAME, GIT_COMMITTER_EMAIL, GIT_COMMITTER_NAME, NEXUS_PUBLICO_TOKEN, NEXUS_R2_ACCESS_KEY_ID, NEXUS_R2_ENDPOINT (+2 more)

### Community 87 - "Documento (cópia lógica por utilizador)"
Cohesion: 0.16
Nodes (10): _v2_duplicate_of(), Detecção de cópias ao depositar (ownedSha), Etapa 2: recepção (deduplicar, desempacotar, extrair), Guarda de originais no workflow do repositório de dados, Blob, Cópias e duplicados (duplicate_of, near_duplicates_dismissed), Documento (cópia lógica por utilizador), Grupo (fase 5) (+2 more)

### Community 88 - "nexus.yml"
Cohesion: 0.06
Nodes (32): concurrency, cancel-in-progress, group, reclassificar, jobs, pipeline, name, on (+24 more)

### Community 89 - "Scripts da interface"
Cohesion: 0.22
Nodes (9): scripts, build, dev, e2e, format, lint, preview, test (+1 more)

### Community 90 - "Repositório de dados (privado)"
Cohesion: 0.13
Nodes (12): Fase 1 (concluída), Fase 2: enriquecimento, transcrição e banco de perguntas, GitHub Actions como worker (concurrency), Ramo indices (órfão, um só commit), Token fine-grained guardado no browser, Criar o repositório de dados privado, Permissões do token fine-grained (Contents, Actions, Workflows, Metadata), Extracção (texto/<sha>/meta.json) (+4 more)

### Community 91 - "Migração das contas (D1)"
Cohesion: 0.33
Nodes (8): attempts, attempts_key, invites, marks, sessions, sessions_user, tickets, users

### Community 92 - "screenshots.spec.ts"
Cohesion: 0.18
Nodes (5): @playwright/test@^1.63.0, snapshot, @playwright/test, fakeD1(), migrations

### Community 93 - "nexus.yaml do template"
Cohesion: 0.25
Nodes (7): app, ref, repository, classification, auto_file_threshold, format_version, owner

### Community 94 - "builder.py"
Cohesion: 0.07
Nodes (19): fixed(), build_match(), _code_fingerprint(), create_search_db(), _gzip(), merge_hits(), PageRow, _prune_cache() (+11 more)

### Community 95 - "Material público num repositório público à parte"
Cohesion: 0.17
Nodes (9): Identidade visual (pergaminho, azul-marinho e dourado), Página de apresentação e popups de entrada, CSP estrita e noindex, Material público num repositório público à parte, Pipeline nexus processar, Publicação incremental (commit por item, índices a cada dez), Segurança e privacidade, Segredo NEXUS_PUBLICO_TOKEN (+1 more)

### Community 96 - "pipeline.yml"
Cohesion: 0.10
Nodes (19): .github/workflows/nexus.yml do repositório de dados, default, description, type, app-ref, reclassify, jobs, processar (+11 more)

### Community 97 - "review.py"
Cohesion: 0.10
Nodes (9): CatalogProposal, accept_unit_proposal(), describe(), _get(), propose(), resolve(), ReviewError, set_proposal_status() (+1 more)

### Community 98 - "Estrutura do repositório de dados"
Cohesion: 0.43
Nodes (7): nexus processar --json, Estrutura do repositório de dados, documentos/<id>.yaml (cópia lógica por utilizador), Ramo indices (meta.db e pesquisa.db.gz, derivados), revisao/propostas/ (propostas de catálogo), texto/<sha256>/ (páginas em Markdown + LaTeX, meta.json), Workflow nexus (processa o depósito a cada envio)

### Community 99 - "catalog_io.py"
Cohesion: 0.06
Nodes (40): CatalogError, _check_slug(), export_bundle(), _given(), import_bundle(), ImportReport, load_catalog(), _merge() (+32 more)

### Community 102 - "_Corpus"
Cohesion: 0.22
Nodes (3): _Corpus, spy(), spy()

### Community 103 - "vite.config.ts"
Cohesion: 0.22
Nodes (6): @vitejs/plugin-react@^6.1.1, devWithoutCsp, MIME, RUNTIME_FILES, runtimeFiles, @vitejs/plugin-react

### Community 104 - "vocabularios.yaml"
Cohesion: 0.18
Nodes (12): Vocabulário do repositório de dados substitui o da aplicação, assessment_types, keywords, patterns, slug, generic_terms, neutral_folders, version (+4 more)

### Community 105 - "Simulado"
Cohesion: 0.67
Nodes (4): Fase 3: pesquisa semântica, flashcards FSRS e simulados, Flashcard (estado FSRS), Simulado, Tentativa (o modo tutor conta as dicas)

### Community 106 - "deposit.py"
Cohesion: 0.38
Nodes (5): _catalog_failed(), deposit_status(), _failed(), _log_fields(), _short()

### Community 107 - "Ligar as contas (D1, GitHub App, segredos do Worker)"
Cohesion: 0.50
Nodes (4): Ligar as contas (D1, GitHub App, segredos do Worker), Entrar com Google (OAuth), GitHub App do Worker (Knowledge Nexus contas), Só por convite (SIGNUP = invite)

### Community 108 - "steps"
Cohesion: 0.14
Nodes (14): steps, id, if, name, run, uses, with, fetch-depth (+6 more)

### Community 126 - "DataRepo"
Cohesion: 0.07
Nodes (29): now(), DataRepo, build_indices(), BuildResult, _dump(), _file_info(), _flatten_topics(), near_duplicate_pairs() (+21 more)

### Community 127 - "re"
Cohesion: 0.07
Nodes (26): slugify(), _label(), Term, TitleRule, TitleVariant, Vocabularies, _author_strength(), _authors() (+18 more)

## Knowledge Gaps
- **12 isolated node(s):** `nexus`, `UV_PROJECT_ENVIRONMENT`, `Chave de deploy com escrita para o repositório de dados`, `Calendário e plano de estudo`, `Ferramentas de sistema (Tesseract com por, Pandoc, LibreOffice)` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 967 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `normalize()` connect `normalize` to `review.py`, `Propostas de catálogo e texto`, `Estantes, cursos e configuração`, `pathlib`, `run.py`, `Regras de classificação contra erros conhecidos`, `Testes da classificação`, `.classify`, `Pipeline`, `classifier.py`, `builder.py`, `re`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Are the 59 inferred relationships involving `DataRepo` (e.g. with `Vocabularies` and `export_tree()`) actually correct?**
  _`DataRepo` has 59 INFERRED edges - model-reasoned connections that need verification._
- **What connects `nexus`, `UV_PROJECT_ENVIRONMENT`, `Chave de deploy com escrita para o repositório de dados` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Testes do pipeline` be split into smaller, more focused modules?**
  _Cohesion score 0.08783321941216678 - nodes in this community are weakly interconnected._
- **Why does `normalize()` connect `Estantes, cursos e configuração` to `UnitDetail`, `context.tsx`, `useApp`, `types.ts`, `Regras de classificação contra erros conhecidos`, `normalize`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Are the 31 inferred relationships involving `Pipeline` (e.g. with `BlobRef` and `BundleRef`) actually correct?**
  _`Pipeline` has 31 INFERRED edges - model-reasoned connections that need verification._
- **Should `UnitDetail` be split into smaller, more focused modules?**
  _Cohesion score 0.11693548387096774 - nodes in this community are weakly interconnected._