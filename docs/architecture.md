# Arquitetura — meu-portfolio

Portfólio pessoal de Manoel Victor Duarte. Site **100% estático** — HTML, CSS
e JavaScript puro, sem build, sem backend, sem banco de dados e sem custo.
Publicado no GitHub Pages (branch `main`, pasta `/`).

## Visão geral

```
Visitante
   │
   ▼
index.html ──► style.css (identidade + layout)
   │            script.js (interações + dados)
   │                ├─► projects.json ......... destaques (curadoria)
   │                └─► api.github.com ........ lista ao vivo (sem chave)
   └─► favicon.svg, img/background.jpg
```

Tudo o que o visitante vê é arquivo estático servido pelo GitHub Pages. As
duas únicas requisições de dados acontecem no navegador, em tempo de execução
(`fetch` em `script.js`); se falharem, o site continua inteiro — só as seções
de projetos mostram uma nota honesta (ver "Resiliência").

## Estrutura de arquivos

| Arquivo / pasta | Papel |
|---|---|
| `index.html` (304 linhas) | Estrutura e conteúdo. Seções: hero (`#home`), Sobre (`#sobre`), Projetos (`#projetos`), Todos os Projetos (`#todos-projetos`), Serviços (`#servicos`), Contato (`#contato`). Grades de projetos vazias no HTML — são preenchidas por JS. |
| `style.css` (1.321 linhas) | Toda a apresentação. Variáveis CSS, grid responsivo, animações, `prefers-reduced-motion`, menu mobile. |
| `script.js` (798 linhas) | Todas as interações + carregamento dos projetos. IIFE, `'use strict'`, sem framework. |
| `projects.json` | Projetos em destaque (curadoria). Ver abaixo. |
| `favicon.svg` | Monograma "M" (navy + teal). |
| `img/background.jpg` | Foto de Manoel Victor Duarte, usada na seção Sobre. |
| `tests/dom.test.js` | Suite jsdom (36 testes): caminho ao vivo, fallback, cache da API (P3-11), busca/filtro, menu, terminal, spotlight. Roda com `npm test`. |
| `tests/nojs.test.js` | 11 checagens com JS desligado (correção F-01). Roda com `npm run test:nojs`. |
| `docs/architecture.md` | Este documento. |
| `.github/workflows/ci.yml` | CI: testes jsdom, `node --check`, lychee, html-validate, Lighthouse, CodeQL, gitleaks. |
| `.github/dependabot.yml` | Atualizações semanais de npm e GitHub Actions. |

## O portfólio vivo: duas fontes de projetos

### 1. Destaques — `projects.json` (curadoria)

Array `projetos` com 5 objetos hoje (Bot de Trading LSTM, TalentPulseAI,
Sistema de Reconhecimento Facial, Site Lafaiat, e-book "IA — O Futuro é
Agora"). Cada objeto tem: `id`, `titulo`, `categoria` (`ia-dados` | `web` |
`publicacoes`), `categoriaRotulo`, `descricao`, `tecnologias`, `url`,
`rotuloLink` e `tipo` (`github` | `publicacao`).

**Adicionar um projeto em destaque = adicionar um objeto ao JSON.** O HTML
nunca é reescrito para isso. O `script.js` (`carregarDestaque()`) busca o
JSON, renderiza os cards com `createElement`/`textContent` e aplica busca +
filtro. Se for criada uma categoria nova, também é preciso adicionar um botão
de filtro correspondente em `index.html` (ver README).

### 2. Todos os Projetos — API pública do GitHub (ao vivo)

`GET https://api.github.com/users/ManoelVictorD/repos?per_page=100&sort=updated`
(`script.js`, `carregarTodos()`), no máximo 1 requisição por visita —
zero quando há cache fresco — **sem autenticação, sem chave, sem
custo**. Limite da API sem autenticação: **60 requisições/hora por
IP** — suficiente para um portfólio, e o fallback cobre o estouro
do limite. Cache (P3-11): a resposta fica em `localStorage`
(chave `portfolio:repos:v1`) por 6 h; com a API fora e o cache
expirado, a cópia em cache é exibida com aviso de que pode estar
desatualizada.

O script filtra **fora** da lista:

- o repositório de perfil (`ManoelVictorD`);
- o próprio portfólio (`meu-portfolio`, constante `REPO_PORTFOLIO`);
- forks (`repo.fork`).

Depois ordena por `updated_at` decrescente e renderiza nome, descrição real
do repositório (ou "Sem descrição no repositório."), linguagem principal com
ponto colorido (cores oficiais do linguist, mapa `CORES_LINGUAGEM`), estrelas
(só quando `> 0`) e data da última atualização em pt-BR. A linha "Última
atividade no GitHub" mostra a data do repositório mais atualizado da lista.

Um repositório público novo aparece sozinho nessa seção — sem editar o site.

### Resiliência (fallback honesto)

Os dois `fetch` usam `fetchComTimeout()` (`AbortController`, 8 s). Se
`projects.json` falhar, a grade de destaques mostra uma nota com link para o
GitHub; se a API falhar (offline, rate limit, erro HTTP), a seção "Todos os
Projetos" mostra: *"Não foi possível carregar a lista ao vivo agora (GitHub
indisponível ou limite de requisições). Os projetos em destaque acima
continuam disponíveis."* — e 0 cards ao vivo. O resto do site nunca depende
dessas requisições. Nenhum erro técnico é exibido ao visitante.

## Interações (`script.js`)

- **Typed.js 2.0.12** (CDN, com SRI) — efeito de digitação dos papéis no
  hero; se o CDN falhar, o texto padrão do HTML permanece.
- **Menu mobile** — abre/fecha com `aria-expanded`, fecha com Escape e ao
  clicar num link.
- **Link ativo na rolagem** — `IntersectionObserver`; só seções com link no
  nav são observadas (`#todos-projetos` não tem link e não é observada).
- **Busca + filtro combinados** — a busca filtra as duas grades por nome,
  descrição e tecnologia/linguagem (`data-busca`, minúsculas); a categoria
  filtra só os destaques. Estados vazios tratados (`#vazio-destaque`,
  `#vazio-todos`).
- **Chips de stack clicáveis** — clicar numa tecnologia no Sobre preenche a
  busca e filtra os projetos (`role="button"`, `tabindex`, teclado).
- **Terminal (easter egg)** — tecla `` ` `` (ou `e.code === 'Backquote'`,
  para teclados ABNT2) ou botão no rodapé. Comandos: `help`, `projetos`
  (lê a lista já carregada de `projects.json`), `sobre`, `servicos`,
  `contato`, `github`, `linkedin`, `clear`, `sair`. Tem armadilha de foco
  (`role="dialog" aria-modal="true"`) e restaura o foco ao fechar.
- **Spotlight do cursor** — brilho radial teal que segue o mouse (só com
  ponteiro fino; desligado com `prefers-reduced-motion` ou touch).
- **Barra de progresso de rolagem**, **botões magnéticos**, **animação de
  entrada** por `IntersectionObserver` (`.revelar` → `.visivel`).
- **Ano dinâmico** no rodapé.
- **Ícones inline (Lucide + Simple Icons)** — SVG embutido no HTML/JS,
  sem CDN nem fonte de ícones; nada para falhar e nada para detectar.
  O botão do menu tem os dois SVGs (menu e X) e alterna o atributo
  `hidden` entre eles.
- **Sem JavaScript** — `<noscript><style>` no `<head>` anula o
  `.revelar { opacity: 0 }`, então o conteúdo continua legível; as grades de
  projetos mostram a mensagem "Ative o JavaScript para ver…" (correção
  F-01, verificada em `tests/nojs.test.js`).

## Segurança

- **Renderização sem `innerHTML` com dados.** Tudo que vem de
  `projects.json` ou da API do GitHub é renderizado via `createElement` /
  `textContent`. `eval` = 0, sem handlers inline.
- **URLs validadas** — `urlSegura()` só aceita `https://`; qualquer outro
  valor cai para o perfil do GitHub.
- **Links externos** — todo `target="_blank"` tem `rel="noopener"`, no HTML
  e no JS.
- **Sem segredos.** O site não tem backend, não tem credencial e não envia
  nada para lugar nenhum. A API do GitHub é chamada sem token (só o header
  `Accept: application/vnd.github+json`). Ver `SECURITY.md`.
- **Dependências externas** (todas HTTPS; SRI onde o CDN fornece):
  Typed.js 2.0.12 (único CDN em runtime). Fontes (Montserrat + Inter)
  são auto-hospedadas em `fonts/` e os ícones são SVG embutidos
  (Lucide + Simple Icons) — nada disso depende de terceiro em runtime.
  Se o CDN do Typed.js cair, o site degrada com elegância (texto
  padrão no hero, fontes do sistema se as woff2 falharem).

## Design tokens

Identidade visual travada (não mudar sem decisão do Manoel):

| Token | Valor | Uso |
|---|---|---|
| `--navy` | `#0A1628` | Fundo, cor base |
| `--teal` | `#00D4B8` | Acento principal, links, destaques |
| `--amber` | `#FFB020` | Alertas, contorno de foco, acento secundário |
| `--font-head` | Montserrat (700/800/900) | Títulos, em caixa alta onde indicado |
| `--font-body` | Inter (400/500/600/700) | Texto |

Fontes auto-hospedadas em `fonts/` (`@font-face` em `css/fonts.css`,
com `font-display: swap` e fallback para fontes do sistema). Tokens
de design em `css/tokens.css` (fonte única de verdade dos valores
visuais). Física de movimento: `cubic-bezier(0.34, 1.56, 0.64, 1)`
(mola) em hovers, cards e botões. Breakpoints: 900px, 768px, 480px.

## Hospedagem

**GitHub Pages** — Settings → Pages → Deploy from a branch → branch `main`,
pasta `/(root)`. URL: `https://manoelvictord.github.io/meu-portfolio/` (a
mesma usada nas tags Open Graph do `index.html`). Não há build: o que está
no `main` é o que vai ao ar. Publicar = `git push` para `main`.

Desenvolvimento local (o navegador bloqueia `fetch` via `file://`):

```bash
python3 -m http.server 8000
# abrir http://localhost:8000
```

## Testes e CI

- `npm test` — suite jsdom (`tests/dom.test.js`, 36 testes).
- `npm run test:nojs` — 11 checagens com JS desligado.
- `node --check script.js` — sintaxe.
- CI (`.github/workflows/ci.yml`, em todo push e pull request): testes +
  `node --check`, lychee (links locais e externos), html-validate,
  Lighthouse (budgets em `lighthouserc.json`), CodeQL (JavaScript)
  e gitleaks (segredos no histórico).
- Dependabot (`.github/dependabot.yml`): npm + GitHub Actions, semanal,
  máx. 5 PRs abertos por ecossistema.

## O que este documento NÃO cobre (decisões pendentes do Manoel)

Foto do Sobre (selfie de evento vs. foto profissional), e-mail público de
contato (o terminal e a seção Contato hoje usam `victorduarterabelo@live.com`
— confirmar), descrição do e-book em `projects.json`, descrição do repo
Site Lafaiat no GitHub, formulário de contato (precisaria de backend),
preços dos serviços, licença MIT (confirmar) e manter terminal + marquee.
Detalhes no `AUDIT-FIX-REPORT.md` §8.4.
