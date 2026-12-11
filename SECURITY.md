# Política de Segurança

## Versões suportadas

| Version | Supported |
| ------- | --------- |
| `main` (versão atual do site) | ✅ |
| Commits anteriores | ❌ |

O site é estático e publicado direto da branch `main` via GitHub Pages.
Não há versões numeradas nem releases — a versão suportada é sempre o
estado atual de `main`.

## Reportar uma vulnerabilidade

**Não abra uma issue pública para reportar uma vulnerabilidade.**

Reporte de forma privada, por um destes canais:

1. **GitHub Security Advisories** (preferido): na página do repositório,
   **Security → Report a vulnerability**.
2. **E-mail:** victorduarterabelo@live.com, com o assunto
   `[SECURITY] meu-portfolio — <resumo curto>`.

O que incluir no reporte: o que você encontrou, onde (arquivo/linha ou URL),
como reproduzir, e o impacto que você avalia. Prints ou um PoC mínimo ajudam.

**Prazos:** confirmação de recebimento em até **72 horas**; avaliação e
plano de correção informados na sequência. Correções de vulnerabilidades
confirmadas são publicadas direto na `main` (o site vai ao ar no push) e o
reporte é reconhecido publicamente, se o reporter quiser.

## Escopo

O que este repositório **é**:

- Um site **100% estático** (HTML, CSS e JavaScript puro), sem build.
- Hospedado no **GitHub Pages**, a partir da branch `main`.
- Sem backend, sem banco de dados, sem autenticação, sem formulário e sem
  coleta de dados de visitantes. O site não envia nada para lugar nenhum.
- A única requisição de dados é client-side, para a **API pública do GitHub**
  (`GET https://api.github.com/users/ManoelVictorD/repos`), **sem
  autenticação e sem token** — repositórios públicos, 1 requisição por
  visita, dentro do limite de **60 req/h** sem autenticação.
- **Sem segredos no repositório.** Não há `.env`, token, chave de API ou
  credencial de nenhum tipo — e nunca deve haver. O CI roda gitleaks em
  todo push e pull request para garantir isso.

O que este repositório **não é** (fora de escopo para reportes aqui):

- A conta pessoal do GitHub, o LinkedIn, o Instagram, o WhatsApp, o site
  `armadaine.online` e a Hotmart — são serviços de terceiros, com seus
  próprios canais de reporte de segurança.
- Vulnerabilidades nas dependências de CDN (Font Awesome, Typed.js, Google
  Fonts) devem ser reportadas aos respectivos projetos; aqui, o que cabe é
  atualizar o pin da versão (o Dependabot cobre npm e GitHub Actions; os
  CDNs são versionados manualmente no `index.html`/`style.css`).

## Boas práticas já aplicadas no código

- Dados da API do GitHub e de `projects.json` são renderizados só via
  `createElement`/`textContent` — nenhum `innerHTML` com dados, nenhum
  `eval`, nenhum handler inline.
- `urlSegura()` só aceita URLs `https://`.
- Todo `target="_blank"` tem `rel="noopener"` (no HTML e nos links criados
  por `script.js`).
- Recursos externos por HTTPS, com SRI (Subresource Integrity) onde o CDN
  fornece (Typed.js, Font Awesome).
- Content-Security-Policy via `<meta>` no `index.html` (2026-12-06 — o
  GitHub Pages não permite headers customizados): `script-src` restrito
  (sem `unsafe-inline`/`unsafe-eval`; `style-src` mantém `unsafe-inline`
  só pelo `<noscript><style>` de fallback), `object-src 'none'`,
  `base-uri 'self'`, `connect-src` só para a API pública do GitHub.
  `Referrer-Policy: strict-origin-when-cross-origin` via `<meta>`.
  Limitação: `X-Content-Type-Options`, `Permissions-Policy`,
  `Strict-Transport-Security` e `frame-ancestors`/`X-Frame-Options` NÃO
  podem ser definidos via `<meta>` — só por header HTTP real, que o Pages
  não oferece. Mitigação: o site não tem login, formulário nem ação
  sensível, então o risco de framing/MIME-sniffing aqui é mínimo.
- Dependências de desenvolvimento (jsdom, só para os testes) são mantidas
  pelo Dependabot; `node_modules/` nunca é commitado.
- CodeQL com queries `security-extended` (2026-12-06); job de
  `dependency-review` no CI falha o PR que introduzir dependência
  vulnerável; todas as Actions do CI estão pinadas por hash de commit
  (com a tag em comentário) e os jobs rodam com permissões mínimas
  (`contents: read` no workflow; `security-events: write` só no job
  codeql, que precisa enviar o SARIF).
- Branch `main` protegida (2026-12-06): force-push e deleção bloqueados;
  PRs só entram com os 7 jobs do CI verdes (status checks obrigatórios,
  `strict`). Não há exigência de PR para push direto: o mantenedor
  (admin) continua podendo pushar direto, e o fluxo de push via API
  segue funcionando — verificado por push após a ativação.

## Resposta a incidente

Se uma vulnerabilidade ou incidente for encontrado neste repositório:

1. **Quem age:** Manoel Victor Duarte (mantenedor) — ou quem ele designar.
2. **Conter:** revogar o segredo/credencial afetado imediatamente (se houver);
   reverter o commit problemático; se o site estiver afetado, corrigir na
   `main` (o Pages republica no push).
3. **Prazo:** vulnerabilidade confirmada de severidade alta/crítica — correção
   em até **24h**; confirmação de recebimento do reporte em até **72h**
   (ver "Reporting a Vulnerability" acima).
4. **Comunicar:** avisar quem reportou e, se houver visitante afetado,
   comunicar pelo canal do reporte; registrar a correção no CHANGELOG.md.
5. **Registrar:** post-mortem curto no CHANGELOG.md (o que aconteceu, causa,
   correção, como evitar de novo).
