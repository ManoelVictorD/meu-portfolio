# Modelo de ameaça — meu-portfolio

Site estático de uma página (HTML, CSS e JavaScript), sem build e sem
dependências de servidor, publicado no GitHub Pages. O ativo aqui é a
**reputação profissional**: o portfólio é a vitrine pública de Manoel
Victor Duarte — uma página desfigurada, um link trocado ou um projeto
falso na lista valem mais que qualquer dado técnico, porque quem lê é
um recrutador, um cliente ou um parceiro em potencial.

## Ativos

| Ativo | Por que importa |
|---|---|
| **Reputação e veracidade do conteúdo** (projetos, serviços, contato) | Um projeto inventado ou um link trocado destrói a confiança de quem visita |
| **Lista ao vivo de repositórios** (snapshot local `data/repos.json`, gerado da API pública do GitHub) | É a prova de trabalho: mostra descrição, linguagem, estrelas e última atividade de cada repositório público |
| **Projetos em destaque** (snapshot local + e-book fixo) | Os destaques vêm do mesmo snapshot (não mais do `projects.json`, que segue no repositório sem ser lido em runtime) + o e-book, dado fixo no `script.js` — dado errado aqui é conteúdo errado no ar |
| **Cache local da lista** (`localStorage`, 6 h) | Evita uma requisição por visita; dado envenenado no cache aparece como se fosse do snapshot |

## Atacantes e vetores

| Atacante / vetor | O que pode fazer | Controle |
|---|---|---|
| **XSS via dados do snapshot** (nome, descrição ou linguagem de um repositório com `<script>`, `<img onerror>`, `javascript:`) | O dado vem do snapshot gerado da API pública (a descrição de qualquer repositório público aparece na página) e, se fosse interpolado como HTML, executaria no navegador do visitante | **Nunca `innerHTML` com dados**: toda a renderização usa `createElement` + `textContent` (`script.js`, `criarEl`/`criarCardRepo`); links passam por `urlSegura()` (só `https://`, qualquer outra coisa vira o link do perfil). Verificado pelo teste adversário (A21, 2026-12-07): payloads em nome, descrição, linguagem e `html_url` são renderizados como texto, nunca executados |
| **URL maliciosa no `html_url`** (`javascript:`, `data:`, `//evil.com`) | Levar o visitante a um site de phishing ao clicar em "Ver no GitHub" | `urlSegura()` só aceita `https://`; qualquer outro esquema cai no link do perfil. O e-book (único link fixo fora do snapshot) também passa pelo mesmo `urlSegura()` |
| **Cache envenenado** (outro script na mesma origem, extensão do navegador ou acesso físico escrevendo em `localStorage`) | A lista renderiza dado falso sem nenhuma requisição | O cache só existe na mesma origem (um atacante precisaria de XSS primeiro — bloqueado acima — ou de acesso à máquina); `lerCacheRepos()` valida a forma (`repos` é array, `salvoEm` é número) e ignora qualquer outra coisa; o conteúdo do cache passa pela mesma renderização por `textContent`. Não há dado sensível no cache (só metadados públicos de repositórios) |
| **Prototype pollution via cache** (`{"__proto__": ...}` no JSON do `localStorage`) | Poluir `Object.prototype` e alterar o comportamento do script | O JSON do cache é lido como dado e nunca mesclado em objetos (`Object.assign`/spread sobre o objeto parsed não existe no código); os itens são acessados por campo (`repo.name`, `repo.description`). Verificado no teste adversário |
| **CDN comprometida** (Typed.js via jsDelivr) | O único script de terceiro da página: se o CDN servir código malicioso, ele roda com os privilégios da página | SRI (`integrity="sha384-..."` + `crossorigin="anonymous"`): o navegador recusa o arquivo se o hash não bater. A CSP (`script-src 'self' https://cdn.jsdelivr.net`) impede qualquer outro script |
| **Dependência de desenvolvimento comprometida** (`jsdom`, `html-validate` — só testes/validação, nunca vão para o site) | Código malicioso rodando no CI ou na máquina de quem testa | Lockfile versionado (`package-lock.json`); Dependabot (npm); `npm audit --audit-level=high` bloqueante no CI; SBOM CycloneDX gerado a cada push/PR (job `sbom`) |
| **Push direto no main sem CI** | Código sem revisão e sem checks entra no main | Branch protection no `main`: status checks obrigatórios do CI, sem force-push, sem deleção. `enforce_admins: false` — o dono (admin) mantém bypass para os pushes via API, que são o fluxo de publicação deste projeto; a proteção vale contra deleção/force-push e contra colaboradores não-admin |
| **Segredo vazado no repo** | Não há segredo para vazar (site estático, sem backend, sem chave) — mas um commit descuidado poderia introduzir um | Gitleaks com histórico completo no CI (bloqueante) |
| **Links quebrados ou destino trocado** (link externo que muda de dono) | O visitante clica e cai em outro lugar | Lychee no CI verifica todos os links a cada push; LinkedIn/Instagram/armadaine.online são excluídos por retornarem 999/429/TLS-falha para verificadores (documentado no `ci.yml`) |

### Sondagem silenciosa do repositório — canary token (A49)

- **A49 (canary tokens):** PLANTADA 11/12 — URL: https://canarytokens.com/images/3njvq32jzpc5lx2j4wgtzsiu0/contact.php, alerta para victorduarterabelo@gmail.com (tipo URL, nunca credencial). Se a URL for acessada, um alerta vai para o e-mail de monitoramento.

## OSSF Scorecard

- Alertas abertos no code scanning (2026-12-07, verificação via API):
  - `CIIBestPracticesID` — **por desenho**: exige cadastro manual no
    OpenSSF Best Practices (badge). Não é um defeito do código; é um
    processo externo que ainda não foi feito. Item de melhoria
    registrado, não falha de CI.
  - `CodeReviewID` — **por desenho**: o repositório tem um único
    mantenedor e os pushes são diretos no `main` (a branch protection
    exige só status checks, sem revisão por PR, por decisão — ver
    §"Decisão" abaixo). Não há revisor para revisar.
  - `FuzzingID` — **por desenho**: não há infraestrutura de fuzzing.
    O site não interpreta entrada não confiável (não há parser, não há
    backend, não há `eval`): a única entrada externa é o JSON da API
    do GitHub e o `projects.json`, ambos tratados como texto.
- **Decisão (branch protection só com status checks, sem PR
  obrigatório):** o portfólio é um site pessoal de um único autor; o
  fluxo de publicação é push direto no `main` via API (o mesmo fluxo
  dos demais repositórios do programa). Exigir revisão por PR travaria
  o fluxo sem adicionar revisor real (não há segundo revisor). O
  portão continua sendo o CI verde (status checks obrigatórios).
- O Scorecard é somente leitura (medição, não portão): um score baixo
  numa checagem vira item de melhoria registrado aqui, não falha de CI.

## zizmor (auditoria de workflows, A34)

- Primeira execução: 2026-12-07, `zizmor 1.33.1`, sobre
  `.github/workflows/` (modo offline — algumas auditorias online
  indisponíveis).
- Achados e correção:
  - `artipacked` (médio, 8 ocorrências): checkouts sem
    `persist-credentials: false` — **corrigido** em todos os jobs
    (o token não precisa persistir no `.git/config` depois do checkout).
  - `template-injection` (informativo, 2 ocorrências, `uptime.yml`):
    `${{ steps.check.outputs.http_code }}` interpolado direto no
    `run:` — **corrigido**: o valor vai por variável de ambiente
    (`HTTP_CODE`) e o `run:` usa `$HTTP_CODE`. O valor é um código
    HTTP de 3 dígitos vindo do `curl`, mas a interpolação direta em
    `run:` é o padrão que a baseline proíbe.
- Após as correções, nova execução do zizmor: **0 achados**.

## O que este projeto NÃO protege (fora de escopo, declarado)

- **O GitHub Pages e a API do GitHub**: a hospedagem é serviço de terceiros; a API é a fonte do snapshot (gerado diariamente pelo workflow) — se a API cair, o snapshot anterior continua servindo e o site não depende dela em runtime (o uptime é monitorado e abre issue quando o site cai).
- **O navegador do visitante**: a CSP é enviada via `<meta>` (o Pages
  não permite headers customizados), então `frame-ancestors` não se
  aplica — o site não pode impedir que outra página o embuta em
  iframe por header; a defesa é não haver nada sensível para roubar
  (não há login, não há dado pessoal, não há formulário).

## Controles resumidos

Site estático · sem backend · sem segredo · sem dado pessoal ·
renderização só por `textContent`/`createElement` (nunca `innerHTML`
com dados) · `urlSegura()` em todo link externo · CSP via `<meta>`
(`script-src 'self' https://cdn.jsdelivr.net`, SRI no Typed.js) ·
`localStorage` validado e sem dado sensível · Gitleaks + Dependabot +
`npm audit` + Trivy + CodeQL `security-extended` + Semgrep + Lychee +
Lighthouse no CI · SBOM CycloneDX por push/PR · actions fixadas por
SHA + `actions.lock` verificado no CI · branch protection no `main` ·
zizmor limpo.

## Correção da auditoria de baseline v2.3 — 2026-12-07

- **A34 (`actions.lock`) — corrigido:** `.github/workflows/actions.lock`
  gerado a partir dos workflows (cada commit verificado via API) + job
  `lockfile` no CI (`gh actions-lock --verify`, bloqueante).
- **THREAT-MODEL.md — corrigido:** este documento (não existia).
- **A21 (teste adversário) — corrigido:** `docs/TESTE-ADVERSARIO.md`
  com os vetores tentados e o resultado de cada um + testes
  executáveis em `tests/adversario.test.js` (rodam com `npm test`).
- **A26 (plano de incidente) — corrigido:** `docs/INCIDENT-RESPONSE.md`.
- **A25 (SBOM) — corrigido:** job `sbom` no CI (`npm sbom`
  `--sbom-format cyclonedx` + artefato, retenção 90 dias).
- **Scorecard — investigado:** os 3 checks abertos são por desenho
  (ver §OSSF Scorecard acima) — não é detecção desatualizada, e não
  há correção de código a aplicar; o registro aqui é a evidência.


- **A46 (fuzzing):** N/A registrado na auditoria integral de 13/12/2026 — site estático; a única entrada é o snapshot local `data/repos.json` gerado pelo workflow — sem parser de arquivo/API de terceiro no cliente. Se entrar parser de arquivo, descompactação ou API com dado externo, o fuzzing em CI vira obrigatório na mesma passada.


## Elevacao 16/12/2026
Snapshot repos.json com schema/frescor guardados em teste; sinks innerHTML/eval/document.write proibidos por teste estatico; Lighthouse acessibilidade/boas praticas/SEO bloqueantes (error); coverage gate em js/analytics.js.
