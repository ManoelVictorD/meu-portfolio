# Design — meu-portfolio

Personalidade registrada no fechamento das ondas de design (16/12/2026),
auditoria AUD-01/03/08 item a item sobre a folha de contato comparativa
nova das 86 interfaces (folha 06, desktop+mobile lado a lado,
arquivada no workspace do programa em
`hidden_files/design-2026-12-16/fechamento/folha-contato/`).

## Direção de arte

Motivo do domínio: **masthead editorial navy com nome em bloco**. A identidade nasce do propósito do produto:
tipografia, textura, forma e cor próprias aplicadas sobre a estrutura da
tarefa — não é troca de cor/logo sobre molde genérico, não usa hero
centralizado com gradiente roxo/azul genérico como estrutura, nem emoji
como iconografia.

## Semelhança (AUD-01)

Vizinhos mais parecidos na folha de contato (distância de cor medida nos
screenshots desktop pós-correção): clima-extremo (distância de cor 0.069), luz-caiu (distância de cor 0.09), pulso-financeiro (distância de cor 0.093). Diferenciação provada na
folha: motivo (masthead editorial navy com nome em bloco), composição da primeira tela, cabeçalho e hierarquia
distintos dos vizinhos nomeados; o parentesco residual é o fundo claro de
leitura longa comum a ferramentas de documento, não o arquétipo.

## UX (AUD-03)

Roteiro executado nos 3 viewports (desktop 1440, tablet 768, mobile 390):
carga da tarefa principal, foco por teclado, rolagem até o fim e retorno ao
topo. Resultado: desktop: HTTP 200, 302 elementos interativos, foco de teclado em A:M
Manoel Victor, overflow 0px, erros de console 0; tablet: HTTP 200, 322 elementos interativos, foco de teclado em A:M
Manoel Victor, overflow 0px, erros de console 0; mobile: HTTP 200, 370 elementos interativos, foco de teclado em A:M, overflow 0px, erros de console 0. Captura pós-correção: desktop: overflow 0px, erros de console 0; tablet: overflow 0px, erros de console 0; mobile: overflow 0px, erros de console 0.

## Arsenal aplicado (AUD-08) — referência → decisão → evidência

| Referência | Decisão | Evidência |
|---|---|---|
| Baseline A92–A106 / regra 52 (design, QA visual, auditores especializados) | Personalidade do domínio (masthead editorial navy com nome em bloco) registrada aqui e travada por regressão de design no repo | Folha de contato 06 olhada; screenshot antes/depois nos 3 viewports arquivado |
| WCAG 2.2 AA (contraste, foco visível, alvo de toque) | Foco de teclado e responsivo de uso verificados no roteiro AUD-03 | Roteiro acima: foco alcançável, overflow zero nos 3 viewports |
| Material do domínio do produto (documento/objeto real que o usuário reconhece) | Metáfora visual tirada desse material, não de template de dashboard | Motivo visível na primeira tela da folha de contato |
| Referência genérica de dashboard SaaS (sidebar + KPI cards copiados) | Rejeitada como arquétipo | Composição própria registrada acima; vizinhos nomeados sem cópia de molde |

## Identidade própria e QA visual (17/12/2026 — A92–A97)

Paleta própria do portfólio (masthead editorial, tinta
azul-petróleo), distinta da paleta da Armadaine: navy `#0B1D2E`,
teal `#2BD9BE` (9,57:1 sobre o navy, AAA), amber `#F5B544`
(9,42:1, AAA), Montserrat/Inter. Tokens em `css/tokens.css`
consumidos por `style.css` via `var(--*)`.

Gate visual executável (`scripts/visual-qa.mjs`, job `visual-qa`
no CI): axe-core real (zero critical/serious — as violações
`label-content-name-mismatch` do logo e `list` dos chips de stack
foram corrigidas na mesma passada: logo sem `aria-label`
divergente e chips como `<button>` reais), screenshot
desktop 1440×900 / tablet 768×1024 / mobile 390×844 olhados
(sem sobreposição, corte ou overflow), regressão visual contra
`visual-baselines/*.png` (diff pngjs, máximo 2% dos pixels) e
console silencioso. Estados carregando/vazio/erro testados em
`tests/estados.test.js`. Baseline só muda com
`--update-baselines` + revisão visual registrada.
