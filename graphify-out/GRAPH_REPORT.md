# Graph Report - knowledge-nexus.github.io  (2026-12-09)

## Corpus Check
- 251 files · ~186,577 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 1, .mako 1)

## Summary
- 3406 nodes · 10422 edges · 133 communities (109 shown, 24 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 990 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ac8082d7`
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
- R2BlobStore
- context.tsx
- useApp
- AccessManager.tsx
- r2.py
- icons.tsx
- Button
- WelcomePage.tsx
- Visibility.tsx
- test_questions.py
- raspberry-pi/instalar.sh
- types.ts
- PublicResult
- Regras de classificação contra erros conhecidos
- source.ts
- Testes da classificação
- units.py
- serve
- Fontes de dados e cache
- unpack.py
- document_types
- Pipeline
- classifier.py
- Course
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
- shutil
- config.py
- codeproject.py
- CLAUDE.md do repositório de dados (template)
- sqlalchemy
- DocumentViewer.tsx
- Configuração do Biome
- Visão geral «só GitHub»
- bundles.py
- CLAUDE.md
- UploadPage.tsx
- test_serve.py
- Document
- en
- GitRepoBlobStore
- Utilitários e cofre de códigos
- 0001_esquema_base_fase_1.py
- Configuração TypeScript
- devDependencies
- Git
- classification
- GitHubDataSource
- gerar.py
- Record
- ReaderPage
- Reader.tsx
- Privacidade e CSP
- annotations.ts
- Skill /rever-classificacoes
- github.js
- FakeGitHub
- pathlib
- index.html (entrada da interface)
- formats/__init__.py
- index.js
- vigiar-deposito.sh
- app.spec.ts
- Workflow Pages
- serve.py
- ErrorBox
- dataclasses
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
- run.py
- MarksLayer.tsx
- catalog_io.py
- ._catalog_requests
- _Corpus
- vite.config.ts
- vocabularios.yaml
- Simulado
- deposit.py
- title
- steps
- useDragScroll
- Migração dos códigos (D1)
- _QuietGit
- Projecto Python
- app-ref
- migrations.py
- solution_origins
- test_index_publish.py
- re
- builder_fingerprint
- assessment_types
- exam_seasons
- session.ts

## God Nodes (most connected - your core abstractions)
1. `DataRepo` - 126 edges
2. `useApp()` - 101 edges
3. `ErrorBox()` - 86 edges
4. `Button()` - 76 edges
5. `Document` - 72 edges
6. `Pipeline` - 70 edges
7. `normalize()` - 56 edges
8. `Record` - 53 edges
9. `Layout` - 52 edges
10. `deposit()` - 51 edges

## Surprising Connections (you probably didn't know these)
- `A IA é discreta (certeza em palavras, sugestão automática)` --references--> `ConfidenceBadge()`  [INFERRED]
  CLAUDE.md → frontend/src/components/ui.tsx
- `Processamento do depósito: identificar, deduplicar, extrair (OCR pt), classificar, arrumar` --semantically_similar_to--> `Skill /processar-deposito`  [INFERRED] [semantically similar]
  README.md → backend/nexus/scaffold/template/.claude/skills/processar-deposito/SKILL.md
- `Vocabulários` --references--> `Vocabularies`  [INFERRED]
  docs/modelo-dados.md → backend/nexus/domain/vocab.py
- `Ramo indices (órfão, um só commit)` --references--> `publish_index_branch()`  [INFERRED]
  docs/arquitectura.md → backend/nexus/publish.py
- `acessos.yaml (acessos temporários sem tokens)` --references--> `only_personal()`  [INFERRED]
  docs/repo-dados.md → backend/nexus/serve.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Ciclo de revisão de classificações pela IA** — backend_nexus_scaffold_template__claude_skills_rever_classificacoes_skill_nexus_revisao_listar, backend_nexus_scaffold_template__claude_skills_rever_classificacoes_skill_nexus_documento_texto, backend_nexus_scaffold_template__claude_skills_rever_classificacoes_skill_proposal_json, backend_nexus_scaffold_template__claude_skills_rever_classificacoes_skill_nexus_revisao_propor, backend_nexus_scaffold_template__claude_skills_processar_deposito_skill_nexus_processar [EXTRACTED 1.00]
- **Pontos de troca preparados para a fase 5** — claude_pontos_de_troca, frontend_src_data_source_datasource, backend_nexus_storage_blobstore_blobstore, backend_nexus_index_search_searchbackend, backend_nexus_index_alembic_versions_0001_esquema_base_fase_1 [EXTRACTED 1.00]
- **Regras que nunca se quebram** — claude_regra_01_sem_material_real, claude_regra_02_repositorio_dados_privado, claude_regra_03_originais_imutaveis, claude_regra_04_pipeline_idempotente, claude_regra_05_deduplicacao_sha256, claude_regra_06_nunca_arrumar_a_sorte, claude_regra_07_nao_sobrepor_campos, claude_regra_08_ia_marcada, claude_regra_09_cursos_sao_dados, claude_regra_10_modo_tutor [EXTRACTED 1.00]
- **Skills do Claude Code no repositório de dados** — backend_nexus_scaffold_template_claude, backend_nexus_scaffold_template__claude_skills_processar_deposito_skill, backend_nexus_scaffold_template__claude_skills_rever_classificacoes_skill, backend_nexus_scaffold_template__claude_skills_inferir_catalogo_skill [EXTRACTED 1.00]
- **Etapas do pipeline nexus processar** — docs_arquitectura_pipeline_processar, docs_arquitectura_etapa_pedidos_catalogo, docs_arquitectura_etapa_recepcao, docs_arquitectura_etapa_reconciliacao, docs_arquitectura_publicacao [EXTRACTED 1.00]
- **Dados pessoais guardados na Cloudflare D1** — frontend_public_privacidade_account_data, frontend_public_privacidade_session_identifier, frontend_public_privacidade_reading_marks, frontend_public_privacidade_cloudflare_d1_storage [EXTRACTED 1.00]

## Communities (133 total, 24 thin omitted)

### Community 0 - "Testes do pipeline"
Cohesion: 0.10
Nodes (55): DataRepo, resolve(), pdf_nativo(), deposit(), docs(), _lote(), run(), _split() (+47 more)

### Community 1 - "LibraryPage.tsx"
Cohesion: 0.08
Nodes (49): Página da cadeira (UnitDetail), Nome dado pelo dono (classification.title), BundleEditor(), save(), shortPath(), FileBadge(), fileFormat(), FORMATS (+41 more)

### Community 2 - "Propostas de catálogo e texto"
Cohesion: 0.06
Nodes (43): Catalog, contains_phrase(), contains_unit_phrase(), fix_spacing_accents(), normalize(), _numbers_after(), roman(), sequel_after() (+35 more)

### Community 3 - "Estantes, cursos e configuração"
Cohesion: 0.07
Nodes (64): Biblioteca em estantes curso e ano, Editar no sítio (lápis, method: user), Sugestões ao registar (lista de referência pt.json), SuggestInput(), Notice(), unitColor(), CatalogBundle, CourseRow (+56 more)

### Community 4 - "cli.py"
Cohesion: 0.07
Nodes (43): catalogo_aceitar(), catalogo_exportar(), catalogo_importar(), catalogo_propostas(), catalogo_rejeitar(), documento_mostrar(), documento_texto(), exportar_arvore() (+35 more)

### Community 5 - "nexus/questions.py"
Cohesion: 0.09
Nodes (27): fixed(), now(), Question, QuestionContext, QuestionReview, QuestionSet, _question_rows(), kept() (+19 more)

### Community 6 - "watch.py"
Cohesion: 0.06
Nodes (17): GitHub, GitHubApiError, Repo, Api, batch_id(), candidate_files(), _move(), Pending (+9 more)

### Community 7 - "R2BlobStore"
Cohesion: 0.10
Nodes (13): migrate_originals(), MigrationReport, _originals(), _sha256(), QuotaExceeded, R2BlobStore, FakeS3, _file() (+5 more)

### Community 8 - "context.tsx"
Cohesion: 0.06
Nodes (36): Procedimento para mudar o esquema do índice, ACTIVE, AppContext, LAG_INTERVAL_MS, useSearchIndex(), dir, hasIndex, vectors (+28 more)

### Community 9 - "useApp"
Cohesion: 0.09
Nodes (36): IconBell(), useApp(), DepositState, ProposalRow, UnitEditor(), remove(), save(), send() (+28 more)

### Community 10 - "AccessManager.tsx"
Cohesion: 0.08
Nodes (52): Acesso temporário (códigos KN1), Gestão dos acessos (acessos.yaml e cofre de códigos), Dar acesso temporário (acesso total ou só ver e descarregar), acessos.yaml (acessos temporários sem tokens), accessesKey(), AccessManager(), change(), remember() (+44 more)

### Community 11 - "r2.py"
Cohesion: 0.09
Nodes (10): export_tree(), ExportReport, BlobStore, HybridBlobStore, open_blob_store(), _s3_client(), StorageUnavailable, unavailable_message() (+2 more)

### Community 12 - "icons.tsx"
Cohesion: 0.13
Nodes (33): Identidade visual (pergaminho, azul-marinho e dourado), Página de apresentação e popups de entrada, IconArchive(), IconBookOpen(), IconChevronLeft(), IconChevronRight(), IconClearPage(), IconClose() (+25 more)

### Community 13 - "Button"
Cohesion: 0.12
Nodes (37): DocumentPreview(), hasOriginalView(), TextPane(), IconTrash(), Button(), TitleEditor(), DocumentPage(), Reader() (+29 more)

### Community 14 - "WelcomePage.tsx"
Cohesion: 0.10
Nodes (45): BrandBanner(), IconGoogle(), IconShield(), IconTicket(), IconUser(), IconUserPlus(), Modal(), AccountError (+37 more)

### Community 15 - "Visibility.tsx"
Cohesion: 0.24
Nodes (15): IconGlobe(), IconLock(), Choice, ConfirmPublic(), DocChoice, DocumentVisibility(), choose(), save() (+7 more)

### Community 16 - "test_questions.py"
Cohesion: 0.10
Nodes (27): shard_files(), catalog_root(), data_root(), fixed_clock(), git_root(), has(), isolated_cache(), repo() (+19 more)

### Community 17 - "raspberry-pi/instalar.sh"
Cohesion: 0.25
Nodes (15): Serviço knowledge-nexus no Raspberry Pi, Chave de deploy com escrita para o repositório de dados, Segredo NEXUS_PUBLICO_TOKEN, Processar num Raspberry Pi (guia de instalação), as_nexus(), ask(), info(), install_all() (+7 more)

### Community 18 - "types.ts"
Cohesion: 0.05
Nodes (77): buttonClass(), ButtonVariant, certaintyLevel(), ConfidenceBadge(), methodKind(), ReasonList(), ReasonText(), SPINES (+69 more)

### Community 20 - "Regras de classificação contra erros conhecidos"
Cohesion: 0.11
Nodes (15): CLASSIFIER_VERSION (reclassificação), Opção file_uncertain_type (tipo por confirmar), file_uncertain_type, prior, type_prior, neutral_folders, Classificação heurística e explicável, Etapa 3: reconciliação (classificar, arrumar ou rever) (+7 more)

### Community 21 - "source.ts"
Cohesion: 0.10
Nodes (24): AccountSession, AppData, RepoInfo, RepoRef, GuestInfo, APP_REPOSITORY, buildLotes(), IndexLag (+16 more)

### Community 22 - "Testes da classificação"
Cohesion: 0.11
Nodes (29): _classifier(), _custom(), _doc(), _signal(), test_acronym_must_be_written_as_acronym(), test_ambiguous_goes_to_review_with_alternatives(), test_assessment_date_variant_and_ordinal(), test_enrolled_units_are_preferred() (+21 more)

### Community 23 - "units.py"
Cohesion: 0.22
Nodes (11): CurricularUnit, unit_features(), _acronym_in(), compile_unit(), add(), score_unit(), score_units(), UnitFeatures (+3 more)

### Community 24 - "serve"
Cohesion: 0.17
Nodes (7): app_checkout(), app_has_update(), EnvironmentBroken, is_broken(), PublicState, publish_public_if_due(), serve()

### Community 25 - "Fontes de dados e cache"
Cohesion: 0.07
Nodes (16): clearCache(), Entry, getCached(), openDb(), putCached(), WorkflowRun, get(), pad() (+8 more)

### Community 26 - "unpack.py"
Cohesion: 0.09
Nodes (33): ArchiveSettings, archive_format(), archive_names(), ArchiveToolMissing, _bad(), BadArchiveError, _Budget, _collect_staged() (+25 more)

### Community 27 - "document_types"
Cohesion: 0.15
Nodes (13): document_types, color, excluded_by, extensions, is_assessment, is_fallback, is_submission, is_syllabus (+5 more)

### Community 28 - "Pipeline"
Cohesion: 0.10
Nodes (15): uuid7(), BlobRef, Review, Source, sha256_file(), DepositItem, default_cache_dir(), ItemError (+7 more)

### Community 29 - "classifier.py"
Cohesion: 0.07
Nodes (37): ClassificationSettings, Alternative, Classification, DocumentKind, FieldValue, Reason, ExtractionMeta, strip_accents() (+29 more)

### Community 30 - "Course"
Cohesion: 0.20
Nodes (5): Course, unit_key(), Cursos com cadeiras de outras instituições, Curso, Instituição

### Community 31 - "package.json"
Cohesion: 0.07
Nodes (36): dependencies, fflate@^0.8.3, @fontsource/cinzel@^5.3.0, @fontsource-variable/inter@^5.3.0, @fontsource-variable/source-serif-4@^5.3.0, i18next@^26.4.2, katex@^0.18.9, pdfjs-dist@^6.3.289 (+28 more)

### Community 32 - "Contas no Worker"
Cohesion: 0.17
Nodes (36): admin(), applyInvite(), cleanEmail(), cleanName(), cleanPassword(), cleanRole(), cleanUntil(), clientIp() (+28 more)

### Community 34 - "Cliente da API GitHub"
Cohesion: 0.09
Nodes (15): COMPARE_MAX_FILES, Comparison, encodePath(), GitHubClient, GitHubError, toBase64(), TreeEntry, BranchBusyError (+7 more)

### Community 35 - "deposito/<login>/<lote>/ (entrada e _erros)"
Cohesion: 0.14
Nodes (9): Depósito (envio sem organizar), Knowledge Nexus (plataforma de estudo), Repositório da aplicação (público, GitHub Pages), Fluxo de depósito (browser para deposito/<login>/<lote>), Formas de depositar (interface, GitHub, pasta vigiada), Uso local para desenvolvimento (WSL2), deposito/<login>/<lote>/ (entrada e _erros), Referência *.ref.yaml (conteúdo já existente) (+1 more)

### Community 36 - "Catálogo de exemplo"
Cohesion: 0.06
Nodes (33): degree, name, slug, units, academic_year, assessment_method, assessments, lecturers (+25 more)

### Community 38 - "test_extract.py"
Cohesion: 0.13
Nodes (13): detect_extension(), _sniff(), test_detect_extension_without_name(), test_docx_equation_becomes_latex(), test_image_ocr(), test_latex_style_accents_are_joined(), test_legacy_doc_is_converted(), test_native_pdf() (+5 more)

### Community 39 - "Workflow de CI"
Cohesion: 0.08
Nodes (31): runs-on, steps, runs-on, steps, name, runs-on, steps, jobs (+23 more)

### Community 40 - "Credencial GitHub do Worker"
Cohesion: 0.15
Nodes (8): call(), fakeGitHub(), HEAD, push(), setRole(), sha(), signup(), env()

### Community 41 - "read_yaml"
Cohesion: 0.12
Nodes (23): read_yaml(), User, type_key(), parse_visibility(), set_document_visibility(), set_type_visibility(), set_unit_visibility(), SharingError (+15 more)

### Community 42 - "proxy.js"
Cohesion: 0.14
Nodes (24): Contas no Worker do Cloudflare (D1), Níveis de conta (none, viewer, reader, contributor, organizer, editor), Ligar as contas (D1, GitHub App, segredos do Worker), Entrar com Google (OAuth), GitHub App do Worker (Knowledge Nexus contas), Só por convite (SIGNUP = invite), effectiveRole(), github() (+16 more)

### Community 43 - "Layout.tsx"
Cohesion: 0.16
Nodes (24): BRAND, Brand(), BrandIcon(), DefaultMark(), IconBooks(), IconCheckList(), IconHelp(), IconHome() (+16 more)

### Community 44 - "shutil"
Cohesion: 0.18
Nodes (11): Check, _libreoffice_works(), run_checks(), _tesseract_langs(), _version(), _assemble(), expand_lotes(), _extract() (+3 more)

### Community 45 - "config.py"
Cohesion: 0.20
Nodes (13): DedupSettings, deep_merge(), _defaults(), LimitSettings, load_settings(), PublishingSettings, _Section, Settings (+5 more)

### Community 46 - "codeproject.py"
Cohesion: 0.09
Nodes (25): CodeProjectSettings, Manifest, ManifestFile, ManifestIgnored, build_bundle(), _code_ratio(), _dirs_of(), files_in() (+17 more)

### Community 47 - "CLAUDE.md do repositório de dados (template)"
Cohesion: 0.16
Nodes (18): Skill /processar-deposito, nexus processar --json, nexus verificar, Resumo do resultado em pt-PT (novos, deduplicados, arrumados, A rever, propostas, erros), Ferramentas de sistema (Tesseract com por, Pandoc, LibreOffice), CLAUDE.md do repositório de dados (template), Estrutura do repositório de dados, deposito/<login>/ (entrada) e _erros/ (falhas com .log) (+10 more)

### Community 48 - "sqlalchemy"
Cohesion: 0.12
Nodes (6): upgrade(), upgrade(), upgrade(), upgrade(), upgrade(), upgrade()

### Community 49 - "DocumentViewer.tsx"
Cohesion: 0.13
Nodes (25): IMAGE_EXTS, OriginalPane(), useBinary(), Drag, pageUnitsHeight(), closeOnRemoval(), openPdf(), pageSize() (+17 more)

### Community 50 - "Configuração do Biome"
Cohesion: 0.08
Nodes (24): noAutofocus, noLabelWithoutControl, css, parser, files, includes, formatter, indentStyle (+16 more)

### Community 51 - "Visão geral «só GitHub»"
Cohesion: 0.18
Nodes (6): GitHub Actions como worker (concurrency), Pesquisa FTS5 (texto original e normalizado), Ramo indices (órfão, um só commit), SQLite WASM em memória no browser (cache IndexedDB), meta.db (índice de metadados), pesquisa.db.gz (FTS5 pages_fts)

### Community 52 - "bundles.py"
Cohesion: 0.14
Nodes (11): bundle_id(), folder_name(), folder_of(), FolderGroup, project_folders(), _qualifies(), group_folder(), Layout (+3 more)

### Community 53 - "CLAUDE.md"
Cohesion: 0.14
Nodes (8): Excepção: material marcado Público (nexus visibilidade, nexus publicar, publishing.public_repo), Marcadores __OWNER__ e __APP_REPOSITORY__, README do repositório de dados (template), Grafo do projecto (graphify), Acções no material ficam no histórico do repositório do dono (nome e email), Knowledge Nexus README, Knowledge Nexus (plataforma de estudo para o ensino superior), Repositório de dados privado processado pelo GitHub Actions

### Community 54 - "UploadPage.tsx"
Cohesion: 0.16
Nodes (23): UploadEntry, Known, prepareUpload(), Row, State, UploadPage(), add(), onDrop() (+15 more)

### Community 55 - "test_serve.py"
Cohesion: 0.11
Nodes (15): _git(), test_a_broken_disk_exits_for_the_bat_to_restart_wsl(), test_a_broken_disk_in_the_update_check_also_exits(), test_app_update_is_seen_only_when_pull_is_safe(), test_busy_remote_is_not_an_error(), test_public_material_is_published_when_it_may_have_changed(), failing(), test_quiet_remote_is_checked_without_fetching() (+7 more)

### Community 56 - "Document"
Cohesion: 0.07
Nodes (11): Document, HistoryEntry, Status, choose_lead(), key(), member_name(), eligibility(), pending() (+3 more)

### Community 57 - "en"
Cohesion: 0.21
Nodes (12): labels, labels, en, pt-PT, roles, keywords, labels, patterns (+4 more)

### Community 59 - "Utilitários e cofre de códigos"
Cohesion: 0.21
Nodes (19): encoder, ensureTable(), handleCodes(), key(), repoOf(), seal(), unseal(), base64url() (+11 more)

### Community 60 - "0001_esquema_base_fase_1.py"
Cohesion: 0.25
Nodes (7): upgrade(), Fase 5: abertura a outros utilizadores, Envio em partes de ficheiros grandes (> 10 MB), Lotes zip para muitos ficheiros (>= 20), Limites conhecidos (tamanho, tempo, privacidade, índice), Questões por decidir, Esquema relacional de partida para a fase 5

### Community 61 - "Configuração TypeScript"
Cohesion: 0.11
Nodes (17): compilerOptions, isolatedModules, jsx, lib, module, moduleResolution, noEmit, noFallthroughCasesInSwitch (+9 more)

### Community 62 - "devDependencies"
Cohesion: 0.09
Nodes (22): devDependencies, @biomejs/biome@^2.5.14, jsdom@^30.1.1, tailwindcss@^4.3.3, @testing-library/jest-dom@^7.0.1, @testing-library/react@^16.3.3, @testing-library/user-event@^14.6.7, @types/node@^26.6.3 (+14 more)

### Community 63 - "Git"
Cohesion: 0.10
Nodes (11): Git, publish_public(), commit_message(), indices_up_to_date(), process_and_publish(), ProcessResult, publish_index_branch(), _remote_indices_source() (+3 more)

### Community 64 - "classification"
Cohesion: 0.04
Nodes (44): archives, keep_whole, max_depth, max_entries, max_ratio, max_total_bytes, software_min_entries, software_other_ratio (+36 more)

### Community 65 - "GitHubDataSource"
Cohesion: 0.12
Nodes (8): manifest.json (built_from, built_at, SHA-256), readCurrent(), guestName(), GitHubDataSource, nowIso(), pad(), yamlUpdate(), IndexManifest

### Community 66 - "gerar.py"
Cohesion: 0.10
Nodes (16): _auth_env(), docx_com_equacao(), _font(), imagem_texto(), notebook(), pasta_exemplo(), pdf_bytes(), pdf_digitalizado() (+8 more)

### Community 67 - "Record"
Cohesion: 0.07
Nodes (19): Assessment, CatalogBundle, CourseUnitLink, UnitEdition, Record, BundleRef, Removal, Evidence (+11 more)

### Community 68 - "ReaderPage"
Cohesion: 0.33
Nodes (9): ReaderPage(), finish(), onPointerDown(), onPointerMove(), newStrokeId(), simplify(), straighten(), strokeWidth() (+1 more)

### Community 69 - "Reader.tsx"
Cohesion: 0.11
Nodes (28): Modo de leitura (Reader), Markdown(), OutlineEntry, ChromeButton(), imageSource(), OutlineList(), PageSource, ReaderText() (+20 more)

### Community 70 - "Privacidade e CSP"
Cohesion: 0.36
Nodes (8): Página de privacidade, Dados da conta (nome, email, datas, nível; palavra-passe só como resumo PBKDF2), Base de dados Cloudflare D1 (contas, sessões, marcas de leitura), Entrar com Google (nome, email confirmado, identificador da conta), Marcas de leitura (marcador, sublinhado, caneta), Sessão (identificador aleatório no browser; servidor guarda só um resumo), Tokens de cor da interface (paper, sheet, ink, pen, navy, gold, line), Pedidos do utilizador (mudar nome e palavra-passe; apagar a conta pelo dono)

### Community 71 - "annotations.ts"
Cohesion: 0.13
Nodes (30): draftKey(), dropDraft(), marksKey(), readDraft(), SAVE_DELAY_MS, SaveState, scope(), useMarkEditor() (+22 more)

### Community 72 - "Skill /rever-classificacoes"
Cohesion: 0.19
Nodes (13): Skill /inferir-catalogo, Rascunho de catálogo (instituição, cursos, cadeiras), nexus catalogo aceitar / rejeitar <id>, nexus catalogo exportar (formato nexus-catalogo), nexus catalogo importar <ficheiro>, nexus catalogo propostas --json, Skill /rever-classificacoes, nexus documento texto <id> --paginas (+5 more)

### Community 73 - "github.js"
Cohesion: 0.21
Nodes (15): adminCache, adminLogin(), appJwt(), dataRepo(), der(), derLength(), HEADERS, importAppKey() (+7 more)

### Community 74 - "FakeGitHub"
Cohesion: 0.22
Nodes (7): b64decode(), decoder, encoder, FakeGitHub, FakeRepo, json(), setup()

### Community 75 - "pathlib"
Cohesion: 0.09
Nodes (37): ExtractionSettings, PageMeta, clean_text(), ExtractionError, ExtractionResult, looks_mathematical(), MissingToolError, PageText (+29 more)

### Community 76 - "index.html (entrada da interface)"
Cohesion: 0.20
Nodes (8): Canais de envio: interface, nexus vigiar ou deposito/__OWNER__/, index.html (entrada da interface), Ícones da marca (/brand/icon-32, icon-64, icon-192), Worker nexus-ficheiros.nightmareftw.workers.dev, CSP da interface (connect-src api.github.com e Worker nexus-ficheiros; wasm-unsafe-eval), Montagem da aplicação (#root e /src/main.tsx), CSP restrita da página de privacidade (default-src none), Interface em knowledge-nexus.github.io (só código)

### Community 77 - "formats/__init__.py"
Cohesion: 0.14
Nodes (8): current_version(), migrate(), _set_format_version(), _v1_visibility_inherits(), _v3_bundles(), _v4_bundle_lead_choice(), _v5_removed(), Procedimento para mudar FORMAT_VERSION do repositório de dados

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
Nodes (34): Publicar a interface (Pages com GitHub Actions), runs-on, steps, concurrency, cancel-in-progress, group, environment, needs (+26 more)

### Community 82 - "serve.py"
Cohesion: 0.12
Nodes (9): GitError, RemoteBusy, is_offline(), only_personal(), remote_has_news(), Processamento local (nexus servir), test_push_logs_rejection_reason(), busy() (+1 more)

### Community 83 - "ErrorBox"
Cohesion: 0.12
Nodes (46): Home(), PublicShell(), queryClient, Shell(), IconArrowRight(), Card(), Empty(), ErrorBox() (+38 more)

### Community 84 - "dataclasses"
Cohesion: 0.14
Nodes (7): _Dumper, _str_representer(), write_json_if_changed(), write_text_if_changed(), _render(), scaffold(), ScaffoldReport

### Community 85 - "env"
Cohesion: 0.20
Nodes (10): GH_TOKEN, GIT_AUTHOR_EMAIL, GIT_AUTHOR_NAME, GIT_COMMITTER_EMAIL, GIT_COMMITTER_NAME, NEXUS_PUBLICO_TOKEN, NEXUS_R2_ACCESS_KEY_ID, NEXUS_R2_ENDPOINT (+2 more)

### Community 87 - "Documento (cópia lógica por utilizador)"
Cohesion: 0.16
Nodes (10): _v2_duplicate_of(), Detecção de cópias ao depositar (ownedSha), Etapa 2: recepção (deduplicar, desempacotar, extrair), Guarda de originais no workflow do repositório de dados, Blob, Cópias e duplicados (duplicate_of, near_duplicates_dismissed), Documento (cópia lógica por utilizador), Grupo (fase 5) (+2 more)

### Community 88 - "nexus.yml"
Cohesion: 0.08
Nodes (25): concurrency, cancel-in-progress, group, reclassificar, jobs, pipeline, name, on (+17 more)

### Community 89 - "Scripts da interface"
Cohesion: 0.22
Nodes (9): scripts, build, dev, e2e, format, lint, preview, test (+1 more)

### Community 90 - "Repositório de dados (privado)"
Cohesion: 0.15
Nodes (12): instalar.sh script, Fase 1 (concluída), Fase 2: enriquecimento, transcrição e banco de perguntas, Skills do Claude Code no repositório de dados, Token fine-grained guardado no browser, Criar o repositório de dados privado, Permissões do token fine-grained (Contents, Actions, Workflows, Metadata), Extracção (texto/<sha>/meta.json) (+4 more)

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
Cohesion: 0.05
Nodes (37): Topic, effective_visibility(), is_public(), Visibility, build_indices(), BuildResult, _dump(), _file_info() (+29 more)

### Community 95 - "Material público num repositório público à parte"
Cohesion: 0.25
Nodes (5): CSP estrita e noindex, Material público num repositório público à parte, Pipeline nexus processar, Publicação incremental (commit por item, índices a cada dez), Segurança e privacidade

### Community 96 - "pipeline.yml"
Cohesion: 0.20
Nodes (9): .github/workflows/nexus.yml do repositório de dados, jobs, processar, name, permissions, actions, contents, runs-on (+1 more)

### Community 97 - "run.py"
Cohesion: 0.11
Nodes (13): CatalogProposal, slugify(), inherit(), weak(), filed_name(), original_stem(), unique_name(), accept_unit_proposal() (+5 more)

### Community 98 - "MarksLayer.tsx"
Cohesion: 0.33
Nodes (8): Marcas de leitura, MarksLayer(), StrokeShape(), PAGE_UNITS, rotatedBox(), rotationTransform(), Stroke, strokePath()

### Community 99 - "catalog_io.py"
Cohesion: 0.09
Nodes (29): CatalogError, _check_slug(), export_bundle(), _given(), import_bundle(), ImportReport, load_catalog(), _merge() (+21 more)

### Community 102 - "_Corpus"
Cohesion: 0.22
Nodes (3): _Corpus, spy(), spy()

### Community 103 - "vite.config.ts"
Cohesion: 0.25
Nodes (7): @tailwindcss/vite@^4.3.3, vite@^8.3.1, @vitejs/plugin-react@^6.1.1, devWithoutCsp, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 104 - "vocabularios.yaml"
Cohesion: 0.43
Nodes (5): Vocabulário do repositório de dados substitui o da aplicação, generic_terms, version, Vocabulários, catalogo/ (instituições, cursos, cadeiras, vocabulários)

### Community 105 - "Simulado"
Cohesion: 0.40
Nodes (5): Fase 3: pesquisa semântica, flashcards FSRS e simulados, Flashcard (estado FSRS), Simulado, Tentativa (o modo tutor conta as dicas), Utilizador

### Community 106 - "deposit.py"
Cohesion: 0.26
Nodes (5): _catalog_failed(), deposit_status(), _failed(), _log_fields(), _short()

### Community 107 - "title"
Cohesion: 0.33
Nodes (6): title, en, pt-PT, noun, words, work

### Community 108 - "steps"
Cohesion: 0.14
Nodes (14): steps, id, if, name, run, uses, with, fetch-depth (+6 more)

### Community 117 - "app-ref"
Cohesion: 0.20
Nodes (10): default, description, type, app-ref, reclassify, on, workflow_call, default (+2 more)

### Community 121 - "solution_origins"
Cohesion: 0.40
Nodes (5): solution_origins, is_fallback, keywords, labels, slug

### Community 126 - "test_index_publish.py"
Cohesion: 0.21
Nodes (13): git(), _prepare(), _row(), test_alembic_baseline_matches_schema(), test_cli_end_to_end(), test_meta_db_contents(), test_process_and_publish_commits_and_indexes_each_batch(), test_process_and_publish_with_git() (+5 more)

### Community 127 - "re"
Cohesion: 0.09
Nodes (19): config_dir(), TitleRule, _author_strength(), _authors(), _clean(), _from_file_name(), _has_phrase(), _plausible_author() (+11 more)

### Community 129 - "assessment_types"
Cohesion: 0.50
Nodes (4): assessment_types, keywords, patterns, slug

### Community 130 - "exam_seasons"
Cohesion: 0.50
Nodes (4): exam_seasons, keywords, labels, slug

### Community 133 - "session.ts"
Cohesion: 0.24
Nodes (9): App(), signOutAccount(), WelcomeOrHome(), WelcomeRoute(), clearSession(), hasFlash(), loadSession(), read() (+1 more)

## Knowledge Gaps
- **12 isolated node(s):** `nexus`, `UV_PROJECT_ENVIRONMENT`, `Ferramentas de sistema (Tesseract com por, Pandoc, LibreOffice)`, `_LEIA-ME.txt da pasta de depósito`, `Excepção: material marcado Público (nexus visibilidade, nexus publicar, publishing.public_repo)` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 937 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `normalize()` connect `Propostas de catálogo e texto` to `run.py`, `Estantes, cursos e configuração`, `catalog_io.py`, `pathlib`, `Visão geral «só GitHub»`, `Testes da classificação`, `units.py`, `Document`, `classifier.py`, `builder.py`, `re`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **Are the 61 inferred relationships involving `DataRepo` (e.g. with `Vocabularies` and `export_tree()`) actually correct?**
  _`DataRepo` has 61 INFERRED edges - model-reasoned connections that need verification._
- **What connects `nexus`, `UV_PROJECT_ENVIRONMENT`, `Ferramentas de sistema (Tesseract com por, Pandoc, LibreOffice)` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Testes do pipeline` be split into smaller, more focused modules?**
  _Cohesion score 0.09754385964912281 - nodes in this community are weakly interconnected._
- **Why does `normalize()` connect `Estantes, cursos e configuração` to `LibraryPage.tsx`, `Propostas de catálogo e texto`, `context.tsx`, `types.ts`, `Visão geral «só GitHub»`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Are the 23 inferred relationships involving `Document` (e.g. with `effective_visibility()` and `is_public()`) actually correct?**
  _`Document` has 23 INFERRED edges - model-reasoned connections that need verification._
- **Should `LibraryPage.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0763888888888889 - nodes in this community are weakly interconnected._