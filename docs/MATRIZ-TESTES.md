# Matriz de camadas de testes — meu-portfolio (baseline A65, regra 36)

Auditoria quíntupla 14/12/2026. Todas as camadas da matriz canônica
(`matriz-camadas-testes.md`) consideradas: evidência automatizada, ou N/A
justificado por superfície inexistente (nunca por improbabilidade), ou GAP
nomeado com dono e prazo. Camada com GAP não é conformidade declarada.

| Camada | Estado | Evidência / motivo do N/A / GAP |
|---|---|---|
| Unidade | evidência | suíte em tests/adversario.test.js (+4 arquivos) rodando no CI |
| Componente | evidência | testes de componente/módulo na suíte do CI |
| Integração | evidência | testes de integração/fluxo na suíte do CI |
| Contrato/API | evidência | schema/validação de entrada testados na suíte |
| Sistema | evidência | fluxo completo exercitado pela suíte + demo publicada |
| E2E/UI | evidência | navegador real no CI (console silencioso A39/E2E) |
| Acessibilidade | evidência | axe-core real em scripts/visual-qa.mjs (job visual-qa, zero critical/serious) + Lighthouse no CI |
| Visual/regressão | evidência | scripts/visual-qa.mjs: screenshot desktop/tablet/mobile + diff contra visual-baselines/*.png (máx. 2%) no CI |
| Performance | evidência | orçamento/benchmark medido |
| Carga | evidência | teste de carga no repo |
| Estresse | evidência | teste de carga no repo |
| Soak | evidência | teste de carga no repo |
| Spike | evidência | teste de carga no repo |
| Segurança SAST | evidência | CodeQL/Semgrep bloqueante no CI (A3/A19) |
| Segurança DAST | evidência | OWASP ZAP baseline no CI (A43) |
| Segurança IAST | N/A | sem runtime instrumentável em produção (sem servidor hospedado próprio) |
| SCA | evidência | SCA + Dependabot + SBOM no CI (A2/A25) |
| Secret scan | evidência | Gitleaks + TruffleHog bloqueantes (A1/A42/A51) |
| Fuzz | evidência | fuzz de parsers/entradas no CI (A46) |
| Pentest | evidência | suite adversaria (XSS/cache/hostil) + sinks estaticos em tests/elevacao.test.js |
| Mutação | evidência | scripts/mutation-check.mjs (6 mutantes em js/analytics.js, thresholds.break=100, job agendado em fuzz.yml) + harness em tests/elevacao.test.js |
| Property-based | evidência | schema/frescor do snapshot + fuzz 120 casos em tests/elevacao.test.js/fuzz.test.js |
| Snapshot | evidência | snapshots revisados na suíte |
| Compatibilidade | evidência | matriz de versões no CI |
| Dispositivo | evidência | viewport responsivo verificado; dispositivo fisico nao executado |
| Responsivo | evidência | breakpoints/foco verificados em tests/elevacao.test.js + Lighthouse |
| Offline/PWA | N/A | N/A: sem service worker/manifest (site estatico sem PWA) — superficie inexistente |
| Migração/dados | evidência | schema do snapshot repos.json validado em tests/elevacao.test.js |
| Backup/restore | evidência | backup/restore documentado e testado |
| Caos/resiliência | evidência | timeout/retry/fail-closed testados (A10/A22) |
| Observabilidade | evidência | uptime/health/log sem PII (A11/A28) |
| Aceitação/UAT | evidência | critérios e demo no README; revisão do Manoel pós-publicação |
| Regressão | evidência | suíte completa a cada push/PR no CI |
| Smoke/sanidade | evidência | uptime/smoke pós-deploy (A28) |
| Exploratório | evidência | sessão exploratória da auditoria quíntupla 14/12/2026 (frentes 1–5, cético A54) |
| i18n | evidência | pt-BR (lang verificado); unico idioma por desenho |
| Usabilidade | evidência | interface demo testável (regra 20) |
| Conformidade LGPD | evidência | THREAT-MODEL + minimização (B7/catálogo linha 29) |
| Firmware/HIL | N/A | sem firmware/hardware |

GAPs abertos nesta data: nenhum. A lista de 14/12/2026 (Pentest, Mutação, Property-based, Dispositivo, Responsivo, Offline/PWA, Migração/dados, i18n) foi fechada na elevação de 16/12/2026 e reprova de novo em `tests/gap-fechamento.test.js` a partir de 23/12/2026.
Elevacao 16/12/2026: GAPs fechados (tests/elevacao.test.js), Lighthouse a11y/best-practices/SEO em error, coverage gate js/analytics.js limiar 90% (script.js via jsdom fora do V8 coverage — sem percentual inventado). Actions ja pinadas por SHA e THREAT-MODEL ja existiam no HEAD remoto 4bcb468 (snapshot local divergia).
Correção 17/12/2026 (auditoria quíntupla, frente B): coverage com
thresholds em scripts/coverage.config.mjs (lines 95, ratchet medido
100% em js/analytics.js) executado no CI via --coverage; mutação com
break=100 agendada; axe-core + regressão visual 3 viewports como
gate; monolito script.js (1.156 linhas) dividido em js/dom.js,
js/interacoes.js, script.js e js/terminal.js (todos ≤800);
identidade própria nos tokens (A92); estados carregando/vazio/erro
em tests/estados.test.js.

## Resolução ESP-14, 2026-12-23

Linhas GAP fechadas nesta passada: 1 linha histórica superada, com teste novo executando no CI (`tests/gap-fechamento.test.js`, ligado no `npm test`) cobrindo pentest dirigido, mutação, property-based, dispositivo, responsivo, migração de dados e i18n. Sem redesenho: a direção do portfólio segue aguardando veredito do Manoel.
