# Matriz de cobertura das skills · Skill coverage matrix

Gerado por `npm run coverage:matrix` a partir de `src/data/regions.js` e `src/data/labs.json`. Não edite à mão.

Fonte: EloNext AI-LABS, commit `9b0454a`. 400 skills próprias em 20 departamentos.

| Situação | Skills | Significado |
|---|---:|---|
| usada | 67 | Aplicada no desenvolvimento deste site (procedimento seguido e resultado no código, nos testes ou nos documentos). |
| demonstrada | 36 | Mostrada por uma demonstração funcional na região do departamento. |
| não se aplica | 297 | Fora do escopo de um site estático sem backend; motivo por departamento abaixo. |

Agentes: os perfis do AI-LABS foram usados como contratos de papel. Os auditores `graphics_auditor`, `frontend_auditor`, `udp_security` e `udp_accessibility` revisaram o código de forma independente do autor e seus achados estão em [testes.md](testes.md). Planejadores e executores foram seguidos como checklists pelo agente autor; não houve execução separada para eles.

## 01 · Inteligência artificial e orquestração

Agentes: planejador `ai_solution_architect`, executor `ai_systems_engineer`, auditor `ai_evaluation_auditor`.

- Usadas (5): `agent-handoff`, `checkpoint-recovery`, `context-engineering`, `structured-output`, `token-optimization`
- Demonstradas (2): `model-routing`, `rag-engineering`
- Não se aplicam (13): `agent-memory`, `agent-tool-design`, `agent-workflow-design`, `cross-agent-review`, `llm-cost-control`, `llm-evaluation`, `llm-observability`, `mlops-lifecycle`, `model-fine-tuning`, `multi-ai-orchestration`, `prompt-engineering`, `udp-learn`, `udp-universal-v6`
- Motivo: Treino, ajuste fino, RAG e observabilidade de modelos não se aplicam a um site estático sem modelo de linguagem.

## 02 · Engenharia de software

Agentes: planejador `udp_architecture`, executor `software_engineer`, auditor `udp_review`.

- Usadas (7): `architecture-decision-records`, `code-preservation`, `error-handling-design`, `modular-design`, `project-preservation`, `requirements-engineering`, `software-architecture`
- Demonstradas (1): `distributed-systems-design`
- Não se aplicam (12): `cli-tool-design`, `concurrency-engineering`, `domain-driven-design`, `legacy-migration`, `library-api-design`, `reliability-engineering`, `root-cause-analysis`, `safe-refactoring`, `static-analysis`, `technical-debt-management`, `technology-update-audit`, `type-system-adoption`
- Motivo: Sistema distribuído, concorrência e migração de legado não existem neste projeto.

## 03 · Frontend e desenvolvimento web

Agentes: planejador `frontend_architect`, executor `udp_frontend`, auditor `frontend_auditor`.

- Usadas (9): `browser-compatibility`, `client-routing`, `client-side-storage`, `frontend-build-tooling`, `interactive-portfolio`, `professional-web-builder`, `progressive-web-app`, `rendering-strategies`, `responsive-design`
- Demonstradas (1): `large-list-rendering`
- Não se aplicam (10): `css-architecture`, `file-upload-ui`, `frontend-engineering`, `frontend-observability`, `fullstack-development`, `landing-page-builder`, `realtime-web-ui`, `third-party-scripts`, `web-components`, `web-internationalization`
- Motivo: Sem upload de arquivos para servidor, tempo real, i18n ou scripts de terceiros.

## 04 · Backend e APIs

Agentes: planejador `backend_architect`, executor `udp_backend`, auditor `backend_auditor`.

- Usadas (0): —
- Demonstradas (2): `api-engineering`, `input-validation`
- Não se aplicam (18): `api-authorization`, `backend-engineering`, `backend-for-frontend`, `backend-observability`, `backend-performance`, `data-import-export`, `event-streaming`, `graphql-api-design`, `grpc-services`, `notification-delivery`, `object-storage`, `payment-integration`, `realtime-backend`, `saas-development`, `server-caching`, `service-authentication`, `service-lifecycle`, `webhook-delivery`
- Motivo: Não há servidor: a API é simulada no navegador.

## 05 · Banco de dados

Agentes: planejador `database_architect`, executor `udp_database`, auditor `database_auditor`.

- Usadas (0): —
- Demonstradas (2): `full-text-search`, `sql-query-tuning`
- Não se aplicam (18): `backup-and-recovery`, `change-data-capture`, `database-architecture`, `database-security`, `database-sharding`, `database-testing`, `database-upgrade`, `document-database-modeling`, `embedded-sqlite`, `locking-and-deadlocks`, `orm-data-access`, `personal-data-retention`, `postgres-maintenance`, `redis-data-structures`, `replication-failover`, `table-partitioning`, `time-series-data`, `vector-search`
- Motivo: Não há banco de dados; a demonstração usa registros sintéticos em memória.

## 06 · Design e experiência do usuário

Agentes: planejador `udp_ux`, executor `product_designer`, auditor `udp_accessibility`.

- Usadas (10): `accessibility-engineering`, `data-visualization-design`, `design-system`, `heuristic-evaluation`, `iconography`, `information-architecture`, `liquid-glass-design`, `premium-web-design`, `typography-engineering`, `ux-writing`
- Demonstradas (0): —
- Não se aplicam (10): `advanced-ui-ux`, `chat-design`, `design-handoff`, `form-design`, `image-brief`, `ui-ux-designer`, `usability-testing`, `user-interviews`, `visual-benchmarking`, `wireframing-prototyping`
- Motivo: Sem pesquisa com usuários reais nesta versão (entrevistas e testes de usabilidade pendentes).

## 07 · Gráficos 3D e animações

Agentes: planejador `udp_motion`, executor `udp_graphics`, auditor `graphics_auditor`.

- Usadas (12): `canvas-2d-graphics`, `cinematic-scroll`, `css-animation`, `gsap-motion`, `interaction-3d`, `motion-performance`, `parallax-engineering`, `particle-systems`, `procedural-graphics`, `shader-development`, `threejs-engineering`, `webgl-webgpu`
- Demonstradas (1): `pbr-materials`
- Não se aplicam (7): `asset-pipeline-3d`, `lottie-animation`, `motion-design`, `postprocessing-effects`, `skeletal-animation`, `svg-animation`, `webxr-experiences`
- Motivo: Sem modelos glTF, esqueletos, Lottie, SVG animado ou WebXR nesta versão.

## 08 · Desenvolvimento mobile

Agentes: planejador `mobile_architect`, executor `mobile_engineer`, auditor `mobile_auditor`.

- Usadas (1): `mobile-performance`
- Demonstradas (2): `capacitor-hybrid-apps`, `mobile-accessibility`
- Não se aplicam (17): `android-engineer`, `android-signing`, `android-updater`, `app-store-release`, `flutter-engineering`, `in-app-purchases`, `ios-app-engineering`, `mobile-app-engineering`, `mobile-crash-monitoring`, `mobile-deep-links`, `mobile-offline-sync`, `mobile-privacy-permissions`, `mobile-push-notifications`, `mobile-secure-storage`, `mobile-testing`, `react-native-engineering`, `udp-android-oauth-check`
- Motivo: Sem app nativo, loja, notificações ou compras.

## 09 · Cibersegurança defensiva

Agentes: planejador `security_architect`, executor `security_engineer`, auditor `udp_security`.

- Usadas (5): `browser-security-headers`, `secrets-management`, `security-testing-pipeline`, `supply-chain-security`, `threat-modeling`
- Demonstradas (2): `cryptography-practices`, `xss-prevention`
- Não se aplicam (13): `abuse-rate-limiting`, `authentication-security`, `csrf-protection`, `dependency-intelligence`, `incident-response`, `injection-prevention`, `secure-file-upload`, `security-audit`, `security-auditor`, `security-logging-detection`, `ssrf-prevention`, `vulnerability-disclosure`, `vulnerability-management`
- Motivo: Sem autenticação, uploads ao servidor, SSRF ou resposta a incidentes neste site.

## 10 · Cloud e infraestrutura

Agentes: planejador `cloud_architect`, executor `udp_infrastructure`, auditor `cloud_auditor`.

- Usadas (2): `cost-optimization`, `deployment-engineering`
- Demonstradas (1): `autoscaling-capacity`
- Não se aplicam (17): `cloud-iam-least-privilege`, `cloud-migration-planning`, `cloud-networking`, `cloudflare-engineer`, `cloudflare-engineering`, `disaster-recovery-planning`, `dns-tls-certificates`, `docker-containers`, `environment-management`, `firebase-engineering`, `firebase-zero-cost`, `gitops-deployments`, `infrastructure-as-code`, `kubernetes-workloads`, `linux-server-operations`, `load-balancing`, `serverless-functions`
- Motivo: Hospedagem estática gratuita: sem contêineres, Kubernetes, IAM ou balanceadores.

## 11 · Comunicação e transmissão digital

Agentes: planejador `communication_architect`, executor `communication_engineer`, auditor `communication_auditor`.

- Usadas (0): —
- Demonstradas (1): `voice-audio-processing`
- Não se aplicam (19): `adaptive-bitrate-streaming`, `call-quality-telemetry`, `call-recording`, `chat-messaging-systems`, `competitive-benchmarking`, `live-captions-transcription`, `live-ingest-protocols`, `media-device-management`, `media-encryption-e2ee`, `multi-stream-rendering`, `performance-engineer`, `screen-sharing`, `sfu-media-servers`, `simulcast-bandwidth`, `sip-telephony`, `turn-server-operations`, `video-player-engineering`, `video-transcoding`, `webrtc-engineer`
- Motivo: Sem chamadas, streaming, gravação ou telefonia.

## 12 · Jogos e experiências interativas

Agentes: planejador `game_designer`, executor `game_engineer`, auditor `game_auditor`.

- Usadas (0): —
- Demonstradas (4): `game-accessibility`, `game-input-controls`, `game-loop`, `game-physics-collision`
- Não se aplicam (16): `ecs-architecture`, `game-ai-behavior`, `game-audio-design`, `game-balancing-economy`, `game-design-fundamentals`, `game-performance-profiling`, `game-release-ratings`, `game-save-systems`, `game-ui-hud`, `godot-engineering`, `multiplayer-netcode`, `playtesting-analytics`, `procedural-content-generation`, `unity-engineering`, `unreal-engineering`, `web-game-engines`
- Motivo: Sem motor de jogo, multiplayer, economia ou classificação etária.

## 13 · Automação e produtividade

Agentes: planejador `automation_architect`, executor `automation_engineer`, auditor `automation_auditor`.

- Usadas (2): `browser-automation`, `github-actions-workflows`
- Demonstradas (2): `automation-error-recovery`, `human-in-the-loop-approvals`
- Não se aplicam (16): `airflow-pipelines`, `background-job-queues`, `chatops-bots`, `document-generation`, `google-apps-script`, `mcp-servers`, `n8n-workflows`, `pdf-ocr`, `process-discovery`, `saas-api-integrations`, `scheduled-jobs`, `shell-scripting`, `task-runners`, `temporal-durable-workflows`, `web-scraping`, `workflow-monitoring`
- Motivo: Sem filas, agendamentos, OCR ou integrações SaaS.

## 14 · Testes, qualidade e desempenho

Agentes: planejador `udp_performance`, executor `udp_testing`, auditor `quality_auditor`.

- Usadas (7): `automated-testing`, `memory-leak-profiling`, `performance-engineering`, `quality-metrics`, `regression-testing`, `risk-based-test-planning`, `visual-regression`
- Demonstradas (1): `self-verification`
- Não se aplicam (12): `api-testing`, `bug-reporting-triage`, `chaos-engineering`, `code-coverage-analysis`, `contract-testing`, `exploratory-testing`, `load-testing`, `mutation-testing`, `property-based-testing`, `regression-tester`, `service-virtualization-mocking`, `test-data-management`
- Motivo: Sem API real para contrato, sem carga de servidor e sem testes de mutação nesta versão.

## 15 · Gestão de projetos e publicação

Agentes: planejador `delivery_manager`, executor `delivery_coordinator`, auditor `udp_release`.

- Usadas (3): `github-maintainer`, `release-check`, `release-engineering`
- Demonstradas (2): `estimation-forecasting`, `kanban-flow`
- Não se aplicam (15): `backlog-management`, `capacity-planning-teams`, `change-management-adoption`, `cross-team-dependencies`, `feature-flags`, `meeting-facilitation`, `okr-goal-setting`, `project-charter-scoping`, `project-risk-management`, `raci-decision-rights`, `release-manager`, `retrospectives`, `roadmap-planning`, `scrum-practices`, `stakeholder-communication`
- Motivo: Sem time, sprints ou OKRs gerenciados por este repositório.

## 16 · Educação

Agentes: planejador `learning_designer`, executor `education_developer`, auditor `education_auditor`.

- Usadas (0): —
- Demonstradas (3): `assessment-item-writing`, `formative-feedback`, `spaced-retrieval-practice`
- Não se aplicam (17): `academic-integrity`, `ai-in-education`, `curriculum-mapping`, `digital-credentials`, `educational-video`, `elearning-packaging`, `learning-analytics`, `lesson-design`, `lms-course-setup`, `lti-tool-integration`, `project-based-learning`, `rubric-grading`, `student-data-privacy`, `training-evaluation`, `training-needs-analysis`, `tutoring-mentoring`, `universal-design-learning`
- Motivo: Sem curso, LMS, credenciais ou dados de estudantes.

## 17 · Marketing e produção de conteúdo

Agentes: planejador `marketing_strategist`, executor `marketing_specialist`, auditor `udp_seo`.

- Usadas (3): `brand-voice`, `structured-data-markup`, `technical-seo`
- Demonstradas (1): `utm-campaign-tracking`
- Não se aplicam (16): `blog-editor`, `content-strategy`, `conversion-rate-optimization`, `email-deliverability`, `ga4-analytics`, `influencer-marketing`, `keyword-search-intent`, `lifecycle-email`, `local-seo`, `marketing-attribution`, `marketing-consent`, `online-reviews`, `press-relations`, `search-ads`, `social-ads`, `social-media-calendar`
- Motivo: Sem campanhas pagas, e-mail, influenciadores ou analytics (o site não rastreia visitantes).

## 18 · Administração empresarial

Agentes: planejador `business_planner`, executor `business_operations`, auditor `business_auditor`.

- Usadas (1): `lgpd-governance`
- Demonstradas (1): `customer-satisfaction-nps`
- Não se aplicam (18): `balanced-scorecard`, `business-model-canvas`, `business-plan`, `compliance-program`, `consumer-rights-cdc`, `continuous-improvement-pdca`, `contract-management`, `customer-service-sac`, `employee-onboarding`, `inventory-control`, `iso9001-quality-system`, `performance-review`, `purchasing-procurement`, `recruitment-selection`, `sales-pipeline-crm`, `standard-operating-procedures`, `strategic-planning-swot`, `supplier-management`
- Motivo: Sem operação empresarial real: contratos, RH, estoque e compras não se aplicam.

## 19 · Análise de dados e pesquisa de mercado

Agentes: planejador `udp_research`, executor `data_analyst`, auditor `data_auditor`.

- Usadas (0): —
- Demonstradas (4): `data-quality-checks`, `descriptive-statistics`, `exploratory-data-analysis`, `regression-analysis`
- Não se aplicam (16): `cohort-retention-analysis`, `competitive-research`, `customer-segmentation`, `data-cleaning-pandas`, `data-dictionary`, `hypothesis-testing`, `ibge-public-data`, `market-sizing`, `predictive-model-evaluation`, `qualitative-market-research`, `reproducible-notebooks`, `sampling-design`, `spreadsheet-report`, `sql-analytics-queries`, `survey-questionnaire-design`, `time-series-forecasting`
- Motivo: Sem pesquisa de mercado, amostragem ou modelos preditivos com dados reais.

## 20 · Gestão financeira

Agentes: planejador `finance_planner`, executor `finance_operations`, auditor `finance_auditor`.

- Usadas (0): —
- Demonstradas (3): `business-credit-financing`, `cash-flow-management`, `investment-appraisal`
- Não se aplicam (17): `accounts-payable`, `accounts-receivable`, `balance-sheet-analysis`, `bank-reconciliation`, `business-budgeting`, `cost-accounting`, `electronic-invoicing`, `financial-ratios`, `financial-statements-sme`, `income-statement-dre`, `internal-financial-controls`, `monthly-financial-close`, `payment-fraud-prevention`, `product-pricing-markup`, `tax-regime-planning`, `treasury-cash-investments`, `working-capital-cycle`
- Motivo: Sem contabilidade, notas fiscais ou tributos; os cálculos são educativos.
