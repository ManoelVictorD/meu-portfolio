# Changelog — meu-portfolio

Formato simples: o mais recente primeiro, em pt-BR. Datas em
`AAAA-MM-DD`. O detalhe de cada entrega está em
`AUDIT-FIX-REPORT.md` (registro histórico — não editar).

## [Não lançado]

### Corrigido — 2026-12-21 (ESP-17, código limpo)
- `style.css` de 1.443 linhas fatiado por responsabilidade em
  `css/base.css`, `css/secoes.css`, `css/servicos-e-responsivo.css`,
  `css/projetos-vivos.css` e `css/efeitos.css`, cada fatia abaixo do
  teto de 800 linhas. A entrada importa as fatias na ordem original
  da cascata, com concatenação idêntica ao arquivo anterior, e
  `tests/css-monolito.test.js` trava teto e ordem na suíte.


### Corrigido — 2026-12-17 (auditoria quíntupla, frente B)
- Coverage com thresholds (ratchet 95, medido 100%) em
  `scripts/coverage.config.mjs`, executado no CI; mutação dirigida
  com `thresholds.break = 100` agendada em `fuzz.yml`.
- Axe-core real + regressão visual desktop/tablet/mobile com
  baselines versionadas (`scripts/visual-qa.mjs`, job `visual-qa`);
  violações serious do logo e dos chips corrigidas.
- `script.js` (1.156 linhas) dividido em `js/dom.js`,
  `js/interacoes.js`, `script.js` e `js/terminal.js`.
- Identidade própria do portfólio nos tokens (A92), distinta da
  paleta da Armadaine; estados carregando/vazio/erro testados.

### Adicionado — 2026-12-16 (elevacao Frente A)
- tests/elevacao.test.js (property/mutacao/a11y/snapshot/frescor/
  sinks), coverage gate js/analytics.js (limiar 90%) no CI e
  Lighthouse acessibilidade/boas praticas/SEO em nivel error.

### Corrigido — 2026-12-10 (A39)

- **Console silencioso (A39):** a lista de projetos não é mais buscada ao vivo no navegador (`api.github.com` sem autenticação devolvia 403 com o limite de 60 req/h por IP esgotado, e o Chrome registrava "Failed to load resource" no console). A página agora lê o snapshot local `data/repos.json`, regenerado todo dia às 07:00 -03 pelo workflow `.github/workflows/atualizar-repos.yml` (`scripts/atualizar-repos.py`, com o token do GitHub Actions). Testes jsdom atualizados para o novo desenho (mock do snapshot em vez da API); `README.md`, `docs/architecture.md` e `docs/THREAT-MODEL.md` atualizados.

### Adicionado — 2026-12-06 (P3)

- Job de **Lighthouse** no CI (`treosh/lighthouse-ci-action`),
  com budgets em `lighthouserc.json` (performance ≥ 0,8;
  acessibilidade, boas práticas e SEO ≥ 0,9 — em nível `warn`, sem
  quebrar o CI por flutuação de score).
- **Cache da API do GitHub** (`localStorage`, TTL de 6 h) na lista
  ao vivo de projetos: cache fresco evita a requisição; API fora
  com cache expirado mostra a cópia com aviso; sem cache, a nota
  honesta de sempre. 3 testes novos em `tests/dom.test.js` (36
  no total).
- `CONTRIBUTING.md` e este `CHANGELOG.md`.

## [1.0.0] — 2026-12-05

### Adicionado

- Reformulação nível sênior do portfólio: `index.html`, `style.css`
  e `script.js` reescritos (detalhes em `AUDIT-FIX-REPORT.md` §2).
- Portfólio vivo: destaques em `projects.json` + lista ao vivo da
  API pública do GitHub, com fallback honesto quando a API falha.
- CI: testes jsdom, validação de HTML (`html-validate`), checagem
  de links (lychee), CodeQL e gitleaks.
- Checklist de acessibilidade (`docs/a11y-checklist.md`) e
  checagens sem-JS (`tests/nojs.test.js`).

### P1 — 2026-12-05

- Fundação: suíte jsdom recriada (33 testes), `robots.txt`,
  `sitemap.xml`, `SECURITY.md`, validação de HTML no CI.

### P2 — 2026-12-05

- `css/tokens.css` compartilhado com o site-lafaiat; ícones Lucide
  normalizados para o lucide-static 0.469.0; carregador de
  analytics (Plausible/Umami) com flag desligada por padrão.
