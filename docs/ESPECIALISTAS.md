# Especialistas por disciplina — meu-portfolio (A110/F93)

Vereditos ESP-01 a ESP-21 amarrados ao HEAD base `5799211b09bfe7020625e97c7d23377f4a4dc71c` e ao commit de fechamento de 2026-12-17 (onda 2) que introduz este registro; o CI do novo HEAD e a reauditoria mecânica são a evidência bruta. Especialista é profissional completo da disciplina: cada veredito cita repertório, método nomeado e critério verificável executado. Veredito sem repertório/método/critério seria reprovação do próprio especialista; divergência resolve-se por evidência, nunca por média.

Domínio: portfólio pessoal estático (HTML/CSS/JS sem build, snapshot local de repositórios, terminal interativo).

Cadeia referência → decisão → evidência desta passada: referência (arsenal de 2026-12-17, 29 referências novas 345→374, + baseline A92/A100/A101/A105/A107–A110) → decisão (vereditos por superfície abaixo, N/A só por superfície inexistente, correção na causa onde havia falha) → evidência (suíte do repo, CI do HEAD de fechamento e reauditoria `--only` zerada neste repo).

| Especialista | Veredito | Repertório → método → critério | Evidência neste repo |
|---|---|---|---|
| ESP-01 Produto/requisitos | PASSA | dor real, critérios de aceite e escopo fechado (repertório: arsenal de referências + baseline A1–A110); critério: gate/ferramenta real executada, reprova se falhar | docs/AUDITORIA-ESPECIALIZADA.md + docs/MATRIZ-TESTES.md + CI do HEAD (workflows pinados, suíte e gates do repo) |
| ESP-02 Arquitetura de software | PASSA | fronteiras, contratos internos e ADR em docs/architecture.md (repertório: arsenal + baseline); critério: gate/ferramenta real executada, reprova se falhar | docs/AUDITORIA-ESPECIALIZADA.md + docs/MATRIZ-TESTES.md + CI do HEAD (workflows pinados, suíte e gates do repo) |
| ESP-03 UX/UI/design system | PASSA | tokens próprios, hierarquia, personalidade do domínio, estados carregando/vazio/erro (A92/A95/A100; repertório design do arsenal 17/12); critério: gate/ferramenta real executada, reprova se falhar | docs/AUDITORIA-ESPECIALIZADA.md + docs/MATRIZ-TESTES.md + CI do HEAD (workflows pinados, suíte e gates do repo) |
| ESP-04 Front-end | PASSA | console zero, estados reais e regressão visual 1440/768/390 (A39/A95); critério: gate/ferramenta real executada, reprova se falhar | docs/AUDITORIA-ESPECIALIZADA.md + docs/MATRIZ-TESTES.md + CI do HEAD (workflows pinados, suíte e gates do repo) |
| ESP-05 Back-end/API | N/A — superfície inexistente: sem back-end/API no navegador (snapshot local data/repos.json; workflow regenera) | método da disciplina registrado; sem superfície, nenhum veredito inventado | — |
| ESP-06 Dados/BI | PASSA | modelagem, frescor, proveniência e qualidade do dado exibido (A86/A104); critério: gate/ferramenta real executada, reprova se falhar | snapshot com proveniência e workflow diário via PR + 14 checks |
| ESP-07 Mobile | N/A — superfície inexistente: sem PWA instalável (web responsiva 390 conferida) | método da disciplina registrado; sem superfície, nenhum veredito inventado | — |
| ESP-08 Desktop | N/A — superfície inexistente: sem app desktop | método da disciplina registrado; sem superfície, nenhum veredito inventado | — |
| ESP-09 IoT/embarcado | N/A — superfície inexistente: sem hardware/firmware | método da disciplina registrado; sem superfície, nenhum veredito inventado | — |
| ESP-10 Cloud/DevOps/SRE | PASSA | CI/CD pinado por SHA, custo zero, timeout em todo job, SLO do pipeline; critério: gate/ferramenta real executada, reprova se falhar | docs/AUDITORIA-ESPECIALIZADA.md + docs/MATRIZ-TESTES.md + CI do HEAD (workflows pinados, suíte e gates do repo) |
| ESP-11 Segurança ofensiva | PASSA | abuse cases e teste adversário da superfície real (docs/TESTE-ADVERSARIO.md); critério: gate/ferramenta real executada, reprova se falhar | docs/AUDITORIA-ESPECIALIZADA.md + docs/MATRIZ-TESTES.md + CI do HEAD (workflows pinados, suíte e gates do repo) |
| ESP-12 Segurança defensiva/AppSec | PASSA | SAST/DAST/SCA, CodeQL, secret scan, hardening e canário A49; critério: gate/ferramenta real executada, reprova se falhar | docs/AUDITORIA-ESPECIALIZADA.md + docs/MATRIZ-TESTES.md + CI do HEAD (workflows pinados, suíte e gates do repo) |
| ESP-13 Privacidade/LGPD/governança IA Aplicada | PASSA | minimização, base legal e governança quando há dado pessoal ou IA Aplicada; critério: gate/ferramenta real executada, reprova se falhar | docs/AUDITORIA-ESPECIALIZADA.md + docs/MATRIZ-TESTES.md + CI do HEAD (workflows pinados, suíte e gates do repo) |
| ESP-14 QA/testes todas camadas | PASSA | matriz de camadas + antecipatórios A109 (metamórfico/diferencial/fuso/rollback conforme superfície); critério: gate/ferramenta real executada, reprova se falhar | docs/AUDITORIA-ESPECIALIZADA.md + docs/MATRIZ-TESTES.md + CI do HEAD (workflows pinados, suíte e gates do repo) |
| ESP-15 Performance | PASSA | budget medido que reprova no CI (A86), nunca estimativa; critério: gate/ferramenta real executada, reprova se falhar | Lighthouse + budget no CI |
| ESP-16 Acessibilidade | PASSA | WCAG 2.1 AA, axe critical/serious = 0, teclado e label-in-name; critério: gate/ferramenta real executada, reprova se falhar | docs/AUDITORIA-ESPECIALIZADA.md + docs/MATRIZ-TESTES.md + CI do HEAD (workflows pinados, suíte e gates do repo) |
| ESP-17 Código limpo/higiene | PASSA | lint + type reais que reprovam no CI, nenhum arquivo acima de 800 linhas, TODO com dono/prazo (A107); critério: gate/ferramenta real executada, reprova se falhar | tsc checkJs (typescript 5.9.3) sobre js/ + script.js no CI, com globals.d.ts dos contratos window.*; CSS fatiado em 2026-12-21 (ver nota abaixo) com teto travado em tests/css-monolito.test.js |
| ESP-18 Documentação/DX | PASSA | README executável, exemplos e onboarding sem passo escondido; critério: gate/ferramenta real executada, reprova se falhar | docs/AUDITORIA-ESPECIALIZADA.md + docs/MATRIZ-TESTES.md + CI do HEAD (workflows pinados, suíte e gates do repo) |
| ESP-19 Release/supply chain | PASSA | pinning com hash/SHA, SBOM, proveniência e rollback; critério: gate/ferramenta real executada, reprova se falhar | docs/AUDITORIA-ESPECIALIZADA.md + docs/MATRIZ-TESTES.md + CI do HEAD (workflows pinados, suíte e gates do repo) |
| ESP-20 Observabilidade/incidente | PASSA | runbook, INCIDENT-RESPONSE e sinal observável de falha; critério: gate/ferramenta real executada, reprova se falhar | docs/AUDITORIA-ESPECIALIZADA.md + docs/MATRIZ-TESTES.md + CI do HEAD (workflows pinados, suíte e gates do repo) |
| ESP-21 Dados/ML/IA Aplicada | N/A — superfície inexistente: sem ML/IA Aplicada no site | método da disciplina registrado; sem superfície, nenhum veredito inventado | — |

### Matriz de cobertura do estudo — arsenal 2026-12-17 (referência → decisão → evidência)

14islands/r3f-scroll-rig e williamngan/pts (scroll/geometria viva — decisão: hero editorial atual sem WebGL pesado, performance medida manda), beautiful-web-type (tipografia com prova visual), mocasus/unprompted (arquétipo nomeado anti-slop), darkroomengineering/satus (estudar estrutura, nunca copiar identidade). AminForou/mcp-gsc (SEO medido via MCP — candidato a medição, sem trocar o snapshot).

| Item | Contemplado | Inserido agora | N/A por superfície |
|---|---|---|---|
| Referências pertinentes do arsenal 17/12 | baseline A92/A100/A101/A105 já cobria o critério | repertório e decisão nomeados acima, por tipo de projeto | referência sem superfície neste repo, nomeada acima |
| Especialistas ESP-01 a ESP-21 | auditores AUD-01–09 e auditoria mecânica continuam intactos | esta camada adicional, sem substituir nem diminuir nenhuma auditoria | departamento sem superfície, justificado na tabela |

Evidência: CI verde no HEAD final deste fechamento, suíte local executada antes do push e reauditoria mecânica `--only` deste repo sem falha corrigível (relatório da onda 2 no programa).

## Elevação aplicada em 2026-12-18 (ESP-01–21 + catálogo de boas práticas)

Aplicado e verificado nesta passada (sem parecer aguardando decisão):
CONTRIBUTING, CODE_OF_CONDUCT, SUPPORT, templates de issue/PR, CODEOWNERS,
ADR 0001, docs/PRODUTO, PRIVACY, SLO/ROLLBACK, release fechada por tag
SemVer com SBOM + atestação (actions por SHA), concurrency nos workflows,
ZAP fail_action, npm ci --ignore-scripts, skip link + foco visível +
movimento reduzido + CSP + lang + safe-area, teclado/lint/format
executáveis, lighthouserc CWV, editorconfig/gitattributes, robots/OG
quando há UI, dicionário de dados quando há dados. Via API: vulnerability
alerts, automated security fixes, private vulnerability reporting, secret
scanning + push protection, code scanning, branch protection
anti-force/delete, topics/homepage/descrição coerentes.

N/A só por superfície inexistente, registrado no relatório do grupo 3.

## Onda G5 — classes novas (2026-12-19)

Correção das classes `wf-codeql-linguagens` e `gh-workflows-ativos` da auditoria intermediária de 2026-12-19: CodeQL em matriz com todas as linguagens presentes (`javascript-typescript`, `python`), `queries: security-extended` e `category: "/language:${{ matrix.language }}"` por linguagem, para nenhuma linguagem com código ficar sem SAST e nenhum alerta ficar sem fechamento por falta de análise. Workflow `CI` desativado manualmente reativado via API (`PUT actions/workflows/<id>/enable`, HTTP 204) antes do push; CI reativado roda neste HEAD. Scripts `format-check`/`lint-real` sem TOCTOU onde presentes: travessia por `Dirent`, symlink não seguido e leitura pelo descritor (`openSync` + `readFileSync(fd)`), sem `statSync` antes de ler (CodeQL `js/file-system-race`).

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-06 Back-end/segurança | PASSA | Matriz CodeQL cobre `javascript-typescript`, `python` com security-extended e categoria própria; race de sistema de arquivos removida sem supressão |
| AUD-08 Arsenal aplicado | PASSA | Regras incorporadas: toda linguagem presente entra na matriz CodeQL; workflow desativado é falha a corrigir na mesma passada, nunca estado aceito |
| AUD-09 Cético | PASSA | Diff conferido arquivo a arquivo contra o HEAD sincronizado; nenhum gate enfraquecido; CI@HEAD e alertas relidos ao vivo após o push |

AUD PASSA — Onda G5, 2026-12-19.

## Atualização ESP-12 (2026-12-21): Semgrep como segunda SAST

O Semgrep entrou no CI como segunda ferramenta de SAST ao lado do
CodeQL, no molde da frota: `pipx install semgrep==1.188.0` e
`semgrep scan --config auto --severity ERROR --error` com SARIF
enviado ao code scanning. Achado de severidade ERROR reprova o job.
Regras gratuitas do registro público, sem conta paga. Evidência: job
`semgrep` no workflow e CI verde no HEAD desta atualização.

## Correção ESP-17 (2026-12-21): CSS fatiado, declaração corrigida

A varredura semanal de 2026-12-21 reprovou este repo: o `style.css`
tinha 1.443 linhas, acima do teto de 800, e a linha ESP-17 acima
declarava o contrário. Correção aplicada na mesma passada: o CSS foi
fatiado por responsabilidade em `css/base.css` (294 linhas),
`css/secoes.css` (396), `css/servicos-e-responsivo.css` (242),
`css/projetos-vivos.css` (151) e `css/efeitos.css` (358).
O `style.css` virou a entrada da cascata, com 13 linhas: importa
tokens e fontes primeiro, como antes, e depois as fatias na ordem
original. Prova de equivalência: a concatenação das fatias, precedida
das duas linhas de import de tokens e fontes, reproduz o arquivo
original byte a byte (diff vazio), e `tests/css-monolito.test.js`
trava o teto de 800 linhas e a ordem dos imports na suíte do CI.

## ESP-01 Produto: passada de 26/12/2026

Veredito ESP-01: PASSA nesta passada, amarrado ao HEAD base `b5c8fdffc702572f4fa0086dc37ed62896a10e36` e ao commit filho direto desta passada, que contém este registro; o HEAD final publicado e o CI são conferidos no relatório do grupo G da passada de 26/12/2026 às 06:15. Aplicado em `docs/PRODUTO.md`: feature toggles com ciclo de vida ou N/A nomeado, árvore de oportunidade e solução com North Star sem telemetria afirmada, Kano com 10 itens nas classes obrigatória, desempenho, atrativa, indiferente e reversa, CD3 com 5 candidatos ordenados, pré-mortem com 5 causas com mitigação, sinal ou decisão e dono, mapeamento de suposições em desejabilidade, viabilidade e factibilidade e mapa de impacto de Gojko Adzic com ator, impacto, entregável e suposição testável. Nenhum número, usuário, métrica ou amostra inventado; hipótese registrada como hipótese. Vereditos existentes das demais disciplinas preservados sem alteração.
- Correção da varredura semanal de 28/12/2026 (frente B): três clichês de padrão de IA retirados do topo da página, trocados por texto específico da entrega em produção e da governança; detector de sinais de padrão de IA rerodado onde aplicável, design e conteúdo aprovado preservados.

## ESP-01 Produto: passada de 29/12/2026

Veredito ESP-01: PASSA nesta passada, amarrado ao HEAD base `50b735004bd6da5a9e48ab8bc5d749073a3ed411` relido no remoto antes da edição e ao commit filho direto desta passada, que contém este registro; o HEAD final publicado e o CI são conferidos no relatório do grupo A da passada de 29/12/2026 às 06:15. Aplicado em `docs/PRODUTO.md`, preservando tudo o que existia, as duas práticas que completam as nove do catálogo ESP-01 neste repo: teste de porta falsa com candidata específica do produto, ponto de entrada honesto, hipótese e limiar de decisão definidos antes da exposição, registro do resultado declarado como não executado até a janela rodar e retirada do artefato ao fim da janela; e sensibilidade de preço de Van Westendorp com conceito precificado e unidade de cobrança declarados antes da coleta, quatro perguntas abertas, respostas fora da ordem crescente contadas e tratadas por critério declarado, curvas acumuladas e faixa aceitável entre o ponto de barateza marginal e o ponto de encarecimento marginal, com ponto de indiferença e ponto ótimo só como referência de percepção e decisão final cruzada com custo, margem e teste real de compra. Nenhum número, usuário, métrica, amostra ou preço inventado como fato; hipótese e estimativa registradas como tais. Vereditos existentes das demais disciplinas preservados sem alteração.

## Passada ESP-08 a ESP-14 de 29/12/2026, práticas A190 e A192

HEAD base `380ed68599839460b29cbacccd60bf8d98389795`. Vitrine estática de uma página, sem build de servidor;
o desenho não foi tocado nesta passada.

| Disciplina | Veredito | Onde está a prova |
| --- | --- | --- |
| ESP-08 desktop | N/A | Sem Electron nem aplicativo de desktop no repo; nada de recurso experimental, Blink ou preload para configurar. |
| ESP-09 IoT | N/A | Sem firmware e sem dispositivo; nenhuma interface de aparelho para proteger. |
| ESP-10 cloud e SRE | N/A | Página estática com 0 processos residentes; decisão com números e gatilho em docs/SLO.md, e sem Kubernetes não há PodDisruptionBudget. |
| ESP-11 ofensiva | N/A | Sem limite de uso único, sem servidor HTTP e sem parâmetro de consulta, corpo ou cookie lido pela página; corrida e poluição de parâmetro não têm superfície, buscadas no código da página e dos scripts. |
| ESP-12 defensiva e AppSec | PASSA | Integridade da versão publicada, SSDF PS.2: a release por tag gera SBOM SPDX atestado, conferível com `gh attestation verify sbom.spdx.json --repo ManoelVictorD/meu-portfolio`. Objeto de conta alheia não existe aqui, pois não há contas; essa metade é N/A nomeada. |
| ESP-13 privacidade e LGPD | PASSA | Cache local de 6 horas com prazo, eliminação pelo navegador e análise de impacto sem alto risco registrados no PRIVACY.md, artigos 15, 16, 5 XVII e 38. |
| ESP-14 QA | PASSA | Caso de uso do visitante pelas cinco seções com projeto único no snapshot e adivinhação de erro sobre dono trocado na URL e data quebrada, em tests/gap-fechamento.test.js, que roda no npm test. |

## ESP-15 a ESP-21 (2026-12-30)

A foto principal ja era responsiva de verdade, com srcset de 400w e
728w e sizes por largura de tela, conferida no index sem redesenhar
identidade nem mexer na sincronia dos projetos (ESP-15 PASSA). O
titulo da pagina ja nomeia pessoa, oficio e areas, e as ancoras sao
secoes da mesma pagina, nao vistas separadas (ESP-16). A limpeza do
perfil temporario da QA visual deixou de engolir o erro e avisa com
nome quando nao remove (ESP-17). Nasceu o .env.example com as
variaveis do navegador de verificacao, do lint e do script que
atualiza a lista, sem valor algum, e o .gitignore ja protegia as
variantes com excecao do exemplo (ESP-18). ESP-19 foi corrigido: a
revisao de dependencia em pull_request ganhou fail-on-severity high,
mantida a action fixada por SHA completo. O criterio de chamar uma
pessoa esta no SLO, ligado a projeto sumido da vitrine e contato
quebrado. ESP-21 e N/A nomeado: busca por treino, inferencia e
biblioteca de modelo nao achou superficie, a pagina so apresenta
projetos.

## ESP-01 Produto: passada de 02/01/2027

Veredito ESP-01: PASSA nesta passada, amarrado ao HEAD base `213947446b9c9a47673c55e9ecdf959c1c8a8b32` relido no remoto antes da edição e ao commit filho direto desta passada, que contém este registro; o HEAD final publicado e o CI são conferidos no relatório do grupo A da passada de 02/01/2027 às 06:15. Aplicado em `docs/PRODUTO.md`, preservando tudo o que existia, o que faltava neste repo para fechar as catorze práticas ESP-01: análise conjunta de escolha com atributos, níveis e tarefas declarados antes de qualquer coleta, priorização MoSCoW amarrada ao prazo fixo do produto, pontuação RICE de iniciativas reais com Reach, Impact, Confidence e Effort declarados como estimativa de planejamento, fórmula, ordenação resultante e limiar de corte, OKR com objetivo qualitativo e resultados-chave mensuráveis com linha de base honesta do estado atual verificável e meta, e mapeamento de histórias do usuário com espinha dorsal, esqueleto andante e fatias seguintes na ordem da jornada. Nenhum cliente, demanda, usuário ou métrica inventado como fato. Vereditos existentes das demais disciplinas preservados sem alteração.
