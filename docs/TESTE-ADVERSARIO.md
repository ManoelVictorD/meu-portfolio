# Teste adversário — meu-portfolio

Data: 2026-12-07 · Baseline v2.3 (A21) · Executor: teste automatizado
`tests/adversario.test.js` (13 testes, `jsdom`, mesmo estilo do
`dom.test.js`) — roda com `npm test`.

O adversário aqui é o **dado**: a lista de repositórios vem da API
pública do GitHub (qualquer pessoa pode criar um repo com
nome/descrição/URL hostis) e do `localStorage` (qualquer script na
origem pode gravar um cache envenenado). Cada vetor tem que resultar
em **texto na página** — nunca em HTML executável, link desviado ou
página travada.

## Vetores executados (todos passam)

| # | Vetor | Resultado |
|---|---|---|
| 1 | XSS no nome/descrição/linguagem (`<img onerror>`, `<script>`, `<svg onload>`) via API | Seguro: renderizado como texto literal (`textContent`/`createElement`); nenhum `<img>`/`<svg>` hostil criado; o HTML da grade escapa o payload (`&lt;script&gt;`). |
| 2 | Mesmo payload nos destaques | Seguro: o destaque também renderiza como texto. |
| 3 | `html_url` hostil (`javascript:`, `JaVaScRiPt:`, `data:text/html`, `//evil.com`, `HTTP://`, `HTTPS://`, `https:evil.com`, vazio, `null`, número) | Seguro: todos caem no fallback (link do perfil) — `urlSegura()` só aceita `https://` minúsculo no início. |
| 4 | `html_url` com `https://` externo (`https://evil.com/phishing`) | **Documentado, não bloqueado:** o `urlSegura()` permite QUALQUER `https://` (o `html_url` vem do GitHub, que sempre gera `github.com/...`). O que se prova é o `target _blank` + `rel noopener` (anti-tabnabbing). |
| 5 | Campos com tipos errados (`name: 12345`, `description: {a:1}`, `language: ["x"]`, `stargazers_count: "99"`, `updated_at: "não-é-data"`, entradas `null`/`42`/`"texto"` na lista) | Seguro: nada quebra; o repo válido continua na lista; nome numérico vira texto; nome `null` vira "Repositório". |
| 6 | `fork: "false"` (string) | **Documentado:** filtrado — o filtro usa truthiness (`!repo.fork`), não `=== true`. Uma string `"false"` é truthy e o repo some da lista. Comportamento atual, registrado. |
| 7 | String gigante (100 mil caracteres) em nome e descrição | Seguro: renderiza inteira, sem travar. |
| 8 | Cache com `__proto__` no repo (`{"__proto__": {"poluido": true}}`) | Seguro: `Object.prototype` NÃO é poluído (o JSON é lido como dado, nunca mesclado). |
| 9 | Cache com `repos` não-array | Seguro: ignorado; a API é chamada. |
| 10 | Cache com `salvoEm` de tipo errado | Seguro: ignorado; a API é chamada. |
| 11 | Cache fresco com entradas `null`/número/texto | Seguro: o repo válido renderiza; a API NÃO é chamada (cache fresco respeitado). |
| 12 | Cache expirado com XSS + API fora do ar | Seguro: a cópia em cache renderiza como texto + aviso "cópia em cache" visível. |
| 13 | Busca com `<script>alert(1)</script>` digitado no campo | Seguro: só filtra; nenhum `<script>` extra criado. |

## Achados

Nenhum vetor encontrou falha real — os controles (`textContent`,
`urlSegura`, validação de forma do cache) já existiam e o teste os
**prova**. Dois comportamentos foram registrados como documentação
(vetores 4 e 6), não como falha.

## Como rodar

```bash
node tests/adversario.test.js   # 13 testes
npm test                        # suíte completa (dom + p1 + p2 + adversário)
```

## Limitações (o que NÃO foi testado)

- O `Typed.js` do CDN não foi testado com conteúdo hostil: é um
  script de terceiro com SRI; o vetor de CDN comprometida é coberto
  pelo SRI + CSP, não por este teste.
- O comportamento real do GitHub Pages (headers, cache do CDN) não
  é exercitado — o teste roda no jsdom.
