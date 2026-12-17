# Como contribuir — meu-portfolio

Portfólio pessoal de Manoel Victor Duarte. Site **100% estático**
(HTML, CSS e JavaScript puro): sem build, sem backend, sem banco
de dados e sem custo. O GitHub Pages publica a branch `main`
direto.

## Antes de mudar qualquer coisa

1. Leia o [README](README.md) (como o portfólio vivo funciona) e
   [`docs/architecture.md`](docs/architecture.md) (estrutura e
   decisões).
2. Mudança de **conteúdo** (textos, projetos em destaque, serviços)
   é decisão do Manoel — proponha, não publique direto. Para
   adicionar um projeto em destaque, edite `projects.json` (ver
   "Como adicionar um projeto" no README); repositórios públicos
   novos aparecem sozinhos na lista ao vivo.
3. **Identidade própria do portfólio** (A92/F72, 17/12/2026 — não
   mudar sem ele pedir): navy `#0B1D2E`, teal `#2BD9BE`, amber
   `#F5B544`, Montserrat (títulos) + Inter (texto), distinta da
   paleta da Armadaine. Os tokens vivem em `css/tokens.css`, só
   deste repositório (o site-lafaiat mantém a cópia dele).

## Rodando localmente

```bash
python3 -m http.server 8000   # abrir http://localhost:8000
npm ci                         # instala html-validate + jsdom
npm test                       # suíte jsdom (dom + P1 + P2)
npm run test:nojs              # checagens com JS desligado
npm run validate               # html-validate em index.html
node --check script.js         # sintaxe do JS
node --check js/analytics.js
```

O servidor local é obrigatório para os projetos carregarem — o
navegador bloqueia `fetch` de arquivos locais via `file://`.

## Regras

- **Nunca apague nada; nunca remova stack; nunca desfaça o que
  funciona.** Correção é aditiva ou cirúrgica, com teste.
- **Sem dados inventados:** todo conteúdo usa só informações
  verificáveis do perfil e dos repositórios públicos.
- **Sem `innerHTML` com dados externos:** renderizar via DOM
  (`createElement`/`textContent`).
- **Sem segredos** em código, logs ou commits (o CI roda gitleaks
  em todo o histórico).
- **Acessibilidade:** manter `lang="pt-BR"`, um único `h1`,
  hierarquia de títulos sem saltos, `alt` em imagens, nome
  acessível em todo link/botão e respeito a
  `prefers-reduced-motion`. O checklist está em
  [`docs/a11y-checklist.md`](docs/a11y-checklist.md).
- **Nunca edite `AUDIT-FIX-REPORT.md`** — é registro histórico.
- Commits em pt-BR, diretos. Um commit por mudança lógica.

## O que o CI verifica (`.github/workflows/ci.yml`)

Testes jsdom, `node --check`, validação de HTML, links (lychee),
Lighthouse, CodeQL e gitleaks. Se o CI ficar vermelho, o problema
é da mudança — não desative a checagem para "resolver".
