# Checklist de acessibilidade — meu-portfolio (a11yproject)

Passe completo feito em 2026-12-05 (P1 do arsenal), com base no
[checklist do a11yproject](https://www.a11yproject.com/checklist/).
Itens automatizáveis estão travados em `tests/p1.test.js`; o resto
foi verificado por leitura do código. O que exige navegador real
está marcado como **PENDENTE** no fim.

## Conteúdo

- [x] `lang="pt-BR"` no `<html>`; título único por página.
- [x] Um único `<h1>` ("Olá, eu sou Manoel Victor Duarte"); hierarquia
      sem saltos (`h1 → h2` por seção → `h3` em stack/serviços/cards).
- [x] A única imagem de conteúdo (foto do Sobre) tem `alt` descritivo
      e `width`/`height` (sem salto de layout). Não há screenshots de
      projetos no site — os cards são texto, então o item "alt nos
      screenshots" do plano não se aplica aqui.
- [x] Imagens decorativas (orbes, spotlight, barra de progresso) com
      `aria-hidden="true"`; ícones decorativos (Lucide/Simple Icons)
      com `aria-hidden="true"` e o nome acessível no link/botão.
- [x] Sem overlays de acessibilidade (nunca usar — a11yproject).

## Cor e contraste (WCAG AAA no tema escuro, calculado em 2026-12-05)

| Par | Razão | Veredito |
|---|---|---|
| teal `#00D4B8` sobre navy `#0A1628` | 9,59:1 | AAA |
| amber `#FFB020` sobre navy | 9,91:1 | AAA |
| texto `#E8EEF5` sobre navy | 15,52:1 | AAA |
| texto atenuado `#A9B8C9` sobre navy | 8,97:1 | AAA |
| navy sobre teal (botão primário) | 9,59:1 | AAA |
| navy sobre amber (foco/ícones) | 9,91:1 | AAA |

- [x] Links no meio de texto são sublinhados (`p a` em `style.css`):
      teal vs. texto do corpo tem só 1,62:1, abaixo dos 3:1 que
      dispensariam outro sinal (WCAG 1.4.1). Botões, navegação e cards
      são elementos de UI distintos e não precisam do sublinhado.
- [x] Informação nunca depende só de cor: o ponto de linguagem dos
      repositórios tem o nome da linguagem como texto ao lado (o ponto
      é `aria-hidden`); filtros mostram estado por `aria-pressed` +
      estilo; o link ativo do nav tem borda inferior, não só cor.

## Teclado e foco

- [x] Skip link "Pular para o conteúdo" → `#conteudo`, visível ao
      receber foco.
- [x] Tudo é alcançável por teclado: navegação, menu (botão nativo),
      filtros (botões com `aria-pressed`), busca (`<label>` sr-only),
      terminal (botão + atalho `` ` `` + `Escape` fecha).
- [x] Foco visível: `:focus-visible` com contorno âmbar de 3px em
      todo o site (`style.css`).
- [x] Terminal é `role="dialog" aria-modal="true"`, com armadilha de
      foco e restauração do foco ao fechar (revisão de código).
- [x] `Escape` fecha o menu mobile e o terminal.

## Formulários e interatividade

- [x] Busca tem `<label class="sr-only">`; entrada do terminal tem
      `aria-label`; filtro é `role="group"` com `aria-label`.
- [x] Grades de projetos têm `aria-live="polite"`; mensagens de
      estado ("Carregando…", fallback honesto) são texto, não erro
      técnico.
- [x] Zoom não é desativado (sem `user-scalable=no` / `maximum-scale`).

## Movimento

- [x] `prefers-reduced-motion: reduce` desliga animações e transições
      (`style.css`) e o JS pula o observador de revelação e o spotlight
      (`script.js`).
- [x] Marquee e spotlight são `aria-hidden` / só visuais.

## PENDENTE — exige navegador real (sem Chrome/Firefox nesta VM)

- [ ] Passeio só por teclado no navegador (ordem de tabulação visual,
      armadilha de foco do terminal na prática).
- [ ] Zoom de 200% e reflow em 320px (sem rolagem horizontal).
- [ ] Leitor de tela (NVDA/VoiceOver) nas grades ao vivo e no terminal.

Re-verificar estes itens quando houver um navegador real disponível;
nada aqui foi marcado como feito sem verificação.

## Re-verificação P3 (2026-12-06)

Itens que NÃO exigem navegador, re-checados por leitura do código
(continuam como acima, sem mudança):

- [x] `lang="pt-BR"`, um único `<h1>`, hierarquia sem saltos
      (`h1 → h2 → h3`); a única `<img>` tem `alt` descritivo e
      `width`/`height`; todo link tem texto visível ou `aria-label`
      (ícones sociais do topo e cards de contato); skip link para
      `#conteudo`; sem `javascript:`; `target="_blank"` com
      `rel="noopener"`.
- [x] Lighthouse de acessibilidade agora roda no CI (job `lighthouse`
      em `.github/workflows/ci.yml`, assertion
      `categories:accessibility` ≥ 0,9 em nível `warn` — ver
      `lighthouserc.json`). O item "Lighthouse de acessibilidade
      (sem Chrome nesta VM)" da lista de pendências acima passa a ser
      coberto pelo CI; o passeio por teclado e o leitor de tela
      continuam pendentes de navegador real.
- [x] O cache da API do GitHub (P3-11) não muda nada de a11y: a
      grade ao vivo continua com `aria-live="polite"` e a nota de
      "cópia em cache" é texto comum, como a nota honesta anterior.
