# Produto — Portfólio — Manoel Victor Duarte

Portfólio de Manoel Victor Duarte — site estático (HTML, CSS e JavaScript), com lista de projetos via snapshot local (data/repos.json, atualizado diariamente da API pública do GitHub).

## Persona
Quem sente a dor que este projeto resolve, no contexto de uso real
descrito no README. Sem persona inventada além do uso documentado.

## Métrica de sucesso
A tarefa principal conclui sem erro e sem vazamento: suíte verde,
console limpo, demonstração abrindo e fluxo principal executável de
ponta a ponta por um usuário novo seguindo o "Como usar".

## Critérios de aceite
- Fluxo principal funciona como documentado, com estados de erro claros.
- Nenhum dado sai do dispositivo/serviço sem necessidade declarada
  (ver PRIVACY.md quando aplicável).
- Acessível por teclado, com foco visível e movimento reduzido.
- Regressão coberta por teste automatizado no CI.

## ESP-01 Produto: práticas vigentes (passada de 26/12/2026)

Registro de produto sem número inventado: hipótese aparece como hipótese, sem amostra, usuário ou métrica afirmada. Medição é local quando existir, sem telemetria de terceiros.

### Feature toggles com ciclo de vida

Fonte: Hodgson e Fowler, Feature Toggles. Todo toggle admitido tem tipo, dono, prazo ou condição de remoção e teste nos dois estados; experimento só liga com hipótese e métrica de guarda registradas antes.

| Toggle | Tipo | Dono | Remoção | Teste nos dois estados |
|---|---|---|---|---|
| terminal de easter egg aberto por tecla ou botão | permissão | mantenedor | remover se deixar de ser descoberto e só somar peso, por decisão registrada | aberto e fechado testados sem quebrar a navegação |
| filtro de projetos por categoria, busca e chip de tecnologia | ops | mantenedor | sem remoção, é navegação central revisada a cada seção nova | filtro aplicado e limpo testados com lista completa de volta |

### Árvore de oportunidade e solução (OST)

North Star (definição registrada, sem telemetria afirmada): visitas que chegam a um projeto real ou a um canal de contato, com a lista de projetos sempre igual aos repositórios públicos atuais. Definição registrada sem telemetria coletada hoje; medição local, sem inventar dado.

Oportunidades a partir da dor real:
- projeto novo publicado não aparece no portfólio e some da vitrine
- lista manual envelhece e mostra projeto que já mudou
- visitante não acha projeto por tecnologia nem por nome
- serviço oferecido se mistura com projeto e confunde a oferta

Soluções comparadas:

| Solução | Decisão | Motivo |
|---|---|---|
| snapshot local regenerado todo dia da API pública do GitHub | adotada | projeto novo entra sozinho sem editar o site |
| editar o HTML a cada projeto novo | descartada | lista manual envelhece e esquece projeto |
| chamar a API do GitHub no navegador do visitante | descartada | snapshot local é rápido e não depende de limite da API |
| esconder projeto antigo para a lista parecer curta | descartada | arquivo completo é a prova, curadoria não esconde |

Hipótese e teste de suposição com limiar antes de construir: destaque com busca e filtro faz o visitante chegar a um projeto real sem rolar a lista inteira. Teste: procurar uma tecnologia conhecida na página; limiar hipotético de achar projeto correspondente e abrir o repositório. Sem amostra coletada e sem visita afirmada.

### Kano (hipótese, sem amostra)

Classificação hipotética nas classes obrigatória, desempenho, atrativa, indiferente e reversa, sem questionário aplicado e sem coeficiente inventado. Regra de decisão: obrigatória incompleta reprova lançamento; indiferente e reversa só permanecem ou são recusadas com a justificativa registrada.

| Funcionalidade | Classe Kano | Justificativa |
|---|---|---|
| todo repositório público novo entra sozinho na lista completa | obrigatória | vitrine desatualizada é o dano central |
| serviços nomeados só os três reais da Armadaine | obrigatória | oferta inventada quebra confiança |
| busca por nome, tecnologia ou descrição | desempenho | quanto mais rápido achar, mais projeto é visto |
| destaque com os projetos mais atualizados | desempenho | começo forte sem esconder o arquivo completo |
| chip de tecnologia clicável que filtra projetos | atrativa | liga trajetória e prova sem a pessoa pedir |
| terminal de easter egg com comandos do portfólio | atrativa | recompensa quem explora e mostra repertório |
| efeito visual novo na abertura | indiferente | não decide contato; mantido só se não pesar |
| exportar a lista de projetos em arquivo | indiferente | a página resolve; justificativa registrada |
| rastreador de visitante de terceiro | reversa | portfólio não precisa vigiar quem visita; recusada |
| esconder projeto do arquivo completo por curadoria | reversa | arquivo incompleto vira vitrine maquiada; recusada |

### CD3: custo de atraso dividido pela duração

Custo de atraso por semana em ordem de grandeza declarada como estimativa de produto, unidade relativa de 1 a 10, sem dado financeiro medido. Duração até resultado utilizável em semanas. Fila ordenada da maior para a menor razão; dependência obrigatória e item de data fixa não são substituídos pela razão.

| Item candidato | Custo de atraso por semana (estimativa) | Duração até utilizável (semanas) | CD3 |
|---|---:|---:|---:|
| prova visual de cada projeto em destaque com captura real | 9 | 1 | 9,00 |
| filtro combinado de categoria e tecnologia com contagem visível | 8 | 2 | 4,00 |
| página de projeto com problema, solução e prova a partir do repositório | 6 | 2 | 3,00 |
| conferência diária da contagem contra o GitHub com alerta | 6 | 3 | 2,00 |
| atalho de contato por serviço nomeado | 4 | 2 | 2,00 |

### Pré-mortem

Premissa: daqui a um ano o produto fracassou de forma espetacular e pública. Causas plausíveis específicas, cada uma convertida em mitigação, sinal de alerta precoce ou decisão registrada, com dono:

- Causa: snapshot diário falha e a lista congela sem ninguém notar. Resposta: mitigação: data da última atividade visível e regeneração diária registrada; dono: mantenedor.
- Causa: projeto em destaque mostra descrição velha do repositório. Resposta: sinal precoce: snapshot regenerado da API pública; decisão: descrição vem da fonte, nunca digitada de novo; dono: mantenedor.
- Causa: efeito visual pesa no celular e espanta o visitante. Resposta: mitigação: orçamento de performance e degradação sem quebrar; dono: mantenedor.
- Causa: serviço novo é anunciado antes de existir de verdade. Resposta: mitigação: só os três serviços reais nomeados na seção; dono: mantenedor.
- Causa: link de contato quebra e o visitante desiste. Resposta: sinal precoce: conferência de links vivos; decisão: link quebrado corrige na mesma passada; dono: mantenedor.

### Mapeamento de suposições

Cada crença classificada em desejabilidade, viabilidade ou factibilidade e posicionada por importância e evidência observável. O quadrante importante e sem evidência é testado primeiro; opinião sem observação conta como ausência de evidência.

| Suposição | Tipo | Importância | Evidência | Teste do quadrante importante sem evidência | Decisão registrada |
|---|---|---|---|---|---|
| visitante quer prova de projeto antes de qualquer conversa | desejabilidade | alta | baixa | tarefa de achar um projeto por tecnologia na página | perseverar se a prova for achada rápido; pivotar a ordem das seções se não for |
| snapshot diário mantém a lista igual ao GitHub sem trabalho manual | viabilidade | alta | média | conferir contagem do snapshot contra os repositórios públicos | corrigir a sincronia na mesma passada se divergir |
| site estático sem build sustenta a experiência imersiva | factibilidade | média | média | matriz de larguras rolando até o fim sem overflow | simplificar efeito que quebrar largura alguma |
| destaque automático mostra o trabalho certo primeiro | desejabilidade | alta | baixa | ler o destaque como visitante e nomear o que ficou faltando | ajustar o critério se o destaque esconder o melhor |
| terminal de easter egg é descoberto sem atrapalhar | viabilidade | baixa | baixa | abrir pelo botão do rodapé e usar um comando | remover se só somar peso sem descoberta |
| contato por serviço nomeado reduz conversa sem rumo | factibilidade | média | baixa | seguir o atalho de um serviço até o canal | reescrever o atalho se ele confundir a oferta |

### Mapa de impacto

Objetivo mensurável no centro, atores que podem ajudar ou bloquear, impacto como mudança de comportamento observável, entregável ligado a impacto nomeado e suposição testável, sem entrega órfã. Fonte: Gojko Adzic, Impact Mapping. Replanejamento registrado quando o impacto for atingido ou a entrega não mover o comportamento.

Objetivo: visitas que chegam a um projeto real ou a um canal de contato, com a lista de projetos sempre igual aos repositórios públicos atuais.

| Ator | Impacto (comportamento observável) | Entregável | Suposição testável |
|---|---|---|---|
| visitante que avalia o trabalho | abre um projeto real a partir do destaque ou da busca | destaque com prova visual e busca | a tarefa de achar projeto fecha sem ajuda |
| Manoel, dono do portfólio | publica repositório novo e ele aparece sozinho | snapshot diário da API pública | contagem do site iguala a do GitHub |
| decisor que procura serviço | chega ao canal certo pelo serviço nomeado | seção de serviços com os três reais | o atalho não promete serviço inexistente |
| mantenedor | corrige link ou sincronia na mesma passada do alerta | conferência de links e contagem | divergência vira correção, nunca nota esquecida |

## ESP-01 Produto: teste de porta falsa e sensibilidade de preço de Van Westendorp (passada de 29/12/2026)

Registro de produto sem número inventado: hipótese aparece como hipótese, sem exposição feita, sem amostra coletada e sem demanda, clique ou preço afirmado como fato. As duas práticas desta passada completam as nove do catálogo ESP-01 neste repo.

### Teste de porta falsa

Candidata ainda sem demanda provada: conversa inicial agendada a partir da seção de serviços sobre o Diagnóstico LGPD + Shadow AI já apresentado no portfólio, com a lista do que levar para a conversa. Ponto de entrada real na seção de serviços do portfólio, junto às três ofertas da Armadaine e aos canais de contato, sugerindo disponibilidade sem cobrar por algo inexistente. Fonte: Testing Business Ideas, seção 2.5 Fake Door.

- Hipótese declarada antes da exposição: o decisor que leu os projetos e os serviços quer um caminho direto para a primeira conversa sobre o diagnóstico, sem caçar o canal certo entre e-mail, WhatsApp e LinkedIn.
- Limiar de decisão definido antes da exposição: construir só se, na janela registrada, os pedidos de aviso forem a maioria dos cliques na porta e vierem da seção de serviços, e não da lista de projetos; expostos, cliques e pedidos anotados antes de decidir, sem promessa de agenda que ainda não existe.
- Clique leva a aviso honesto de que ainda não existe, com pedido de aviso opcional, sem cobrança e sem coleta além do pedido.
- Registro do resultado: hipótese, limiar, expostos, cliques e pedidos anotados nesta seção ao fim da janela; sem exposição feita até 29/12/2026, nenhum número é afirmado e a decisão fica pendente da janela.
- Retirada do artefato: a porta sai do ar ao fim da janela do teste, construída ou não a candidata, sem manter promessa no lugar onde a necessidade aparece.

### Sensibilidade de preço de Van Westendorp

Decisão de preço ainda sem faixa provada. Conceito precificado declarado antes da coleta: Diagnóstico LGPD + Shadow AI já apresentado na seção de serviços do portfólio, com levantamento de sistemas, fluxos e uso de inteligência artificial fora do controle da empresa. Unidade de cobrança declarada: reais por diagnóstico, por empresa. Perfil e tamanho da amostra: dono e gestor de pequena e média empresa sem encarregado de dados próprio, que chega ao portfólio pelos projetos; amostra alvo declarada como estimativa de coleta: 20 respondentes desse perfil, sem amostra coletada até 29/12/2026 e sem preço afirmado nesta seção. Fonte: CRAN, pacote pricesensitivitymeter, Van Westendorp Price Sensitivity Meter Analysis.

Quatro perguntas abertas, nesta ordem, sem valor sugerido na pergunta:
1. Barato demais a ponto de duvidar da qualidade: abaixo de que valor por diagnóstico você duvidaria que sistemas, fluxos e ferramentas de inteligência artificial da empresa foram levantados de verdade?
2. Barato: a partir de que valor o diagnóstico pareceria barato diante de descobrir o uso escondido de inteligência artificial só num incidente?
3. Caro: a partir de que valor ele começaria a parecer caro, mas ainda cogitável para saber o que corrigir primeiro na LGPD?
4. Caro demais para considerar: acima de que valor você nem cogitaria contratar e deixaria a adequação para quando a ANPD ou um cliente grande cobrar?

- Respostas fora da ordem crescente entre as quatro perguntas são contadas como inválidas, registradas com a contagem e excluídas das curvas por critério declarado antes da coleta, sem correção silenciosa do valor respondido.
- Leitura: curvas acumuladas das quatro respostas sobre a mesma escala de preço; faixa aceitável entre o ponto de barateza marginal e o ponto de encarecimento marginal; ponto de indiferença e ponto ótimo lidos só como referência de percepção, nunca como demanda provada.
- Decisão final cruzada com custo de manter o conceito, margem necessária e teste real de compra antes de qualquer preço virar oferta; percepção de preço sozinha não autoriza cobrar.
- Registro do resultado: conceito, unidade, perfil, tamanho da amostra, respostas inválidas, curvas, os quatro pontos e a decisão tomada anotados nesta seção quando a coleta rodar; sem coleta feita até 29/12/2026, nenhuma faixa é afirmada.

## ESP-01 Produto: análise conjunta, MoSCoW, RICE, OKR e mapeamento de histórias (passada de 02/01/2027)

### Análise conjunta de escolha

Desenho de análise conjunta (conjoint analysis) deste produto, com atributos e níveis para a escolha do dono de pequena e média empresa que chega pelos projetos: prova apresentada (lista de projetos, projetos com descrição de problema e solução, projetos com prova real de interface e links vivos), caminho até o serviço (só projetos, projetos e seção de serviços com o Diagnóstico LGPD e Shadow AI, projetos, serviços e convite direto para conversa), atualização da vitrine (manual, snapshot local atualizado diariamente da API pública do GitHub, diária com falha de sincronia alertada e corrigida), custo para quem visita (grátis sempre, sem faixa paga para visitante). Tarefas de escolha com três jeitos completos de apresentar o trabalho e a opção de fechar a página sem conversar, que é o comportamento real de quem só estava olhando. Aqui a análise conjunta mede atenção e confiança, não preço de visitante: separa o valor da prova real do valor do convite direto, e onde a lista longa de projetos cansa antes do serviço aparecer. Desenho sem coleta até aqui, registrado antes de mexer na vitrine por gosto. Fonte do método: Green e Srinivasan, Conjoint Analysis in Consumer Research. Nenhum número de preferência é afirmado antes da coleta: atributo, nível e tarefa ficam declarados para a utilidade parcial nascer da escolha, e não de opinião sobre item solto.

### Priorização MoSCoW por prazo fixo

Prazo fixo que manda nesta priorização: vitrine viva com snapshot de projetos atualizado diariamente, sincronia conferida e os projetos do dia entrando automaticamente sem esconder nenhum do arquivo completo. Fonte do método: Clegg e Barker, MoSCoW prioritisation do método DSDM. Com data que não anda, a pergunta deixa de ser o que é bom e passa a ser o que precisa existir quando o prazo chegar.

Must have, sem o que o prazo chega e o produto falha: lista completa de projetos via snapshot local, filtro por categoria, busca e chip de tecnologia funcionando e limpando de volta para a lista inteira.
Should have, importante e esperado, mas o prazo não quebra sem ele: apresentação de cada projeto com problema, solução, tecnologias, prova e links, coerente com a identidade dele e sem card genérico recolordido.
Could have, entra se sobrar fôlego depois do Must e do Should provados: experiência imersiva por projeto com imagem real da interface e vídeo curto da demonstração quando gerável da demo real.
Won't have neste ciclo, fora por decisão registrada e não por esquecimento: prova inventada, projeto escondido por curadoria e preço de serviço afirmado na vitrine sem aprovação, porque portfólio mostra trabalho real e não fabrica confiança.

### Pontuação RICE

Pontuação RICE das iniciativas reais deste produto, na fórmula Reach vezes Impact vezes Confidence dividido por Effort. Reach é alcance estimado por trimestre, Impact segue a escala de 0,25 a 3, Confidence é percentual de confiança na estimativa e Effort é semanas-pessoa. Todos os números são estimativa de planejamento declarada para ordenar o trabalho, nunca métrica de usuário coletada, porque nenhuma telemetria de uso existe hoje neste produto. Fonte do método: Intercom, RICE scoring model.

| Iniciativa | Reach | Impact | Confidence | Effort | RICE | Leitura |
|---|---|---|---|---|---|---|
| sincronia diária com alerta e correção na mesma passada | 500 | 2 | 90% | 1 | 900 | projeto do dia fora da vitrine é trabalho feito que ninguém vê |
| filtro por categoria com contagem e estado vazio explicado | 650 | 1 | 90% | 1 | 585 | lista longa sem filtro cansa antes de o visitante achar o que procura |
| prova real de interface por projeto com procedência declarada | 700 | 3 | 80% | 3 | 560 | projeto sem prova vira promessa, e promessa é o que a vitrine não vende |
| seção de serviços amarrada aos projetos que provam cada serviço | 450 | 2 | 70% | 2 | 315 | serviço sem projeto ao lado pede confiança que a prova já daria |
| terminal de easter egg com comandos dos projetos | 400 | 0,5 | 90% | 1 | 180 | charme para quem já ficou, não decide a conversa de quem chegou |

Ordenação resultante: 1º sincronia diária com alerta e correção na mesma passada (900); 2º filtro por categoria com contagem e estado vazio explicado (585); 3º prova real de interface por projeto com procedência declarada (560); 4º seção de serviços amarrada aos projetos que provam cada serviço (315); 5º terminal de easter egg com comandos dos projetos (180). Limiar de corte deste ciclo: RICE de pelo menos 438; acima dele a iniciativa entra na fila do ciclo, abaixo espera a próxima rodada de pontuação, sem entrar por entusiasmo informal. Recalcular qualquer número pede registro nesta seção com motivo, para a ordenação não mudar em silêncio.

### OKR do ciclo

Objetivo: Visitante entendendo, pela prova real dos projetos, o que Manoel Victor Duarte constrói e qual serviço contratar, sem card genérico nem prova fabricada.
Resultados-chave: (1) linha de base hoje, lista completa via snapshot diário e filtro entregues, sem prova real de interface por projeto com procedência; meta, prova com projeto, HEAD e data declarados nos projetos apresentados, sem inventar captura. (2) linha de base hoje, nenhuma contagem publicada de projetos na vitrine contra o GitHub; meta, contagem conferida contra a API pública e divergência corrigida na mesma passada. (3) linha de base hoje, zero iniciativas acima do corte RICE entregues; meta, as três primeiras da ordenação entregues com CI verde e nenhum projeto escondido do arquivo completo.
Sem coleta de visitante hoje, nenhum KR fala em lead ou conversão: mede-se prova apresentada e sincronia conferida. Fonte do método: Doerr, Measure What Matters, sobre objetivos e resultados-chave.

### Mapeamento de histórias do usuário

Mapa de histórias (story mapping) deste produto, lido da esquerda para a direita na ordem em que a pessoa vive a tarefa. Espinha dorsal, as atividades em sequência: chegar pela indicação ou pela busca, entender quem é e o que constrói, filtrar os projetos pelo problema parecido com o seu, abrir a prova de um projeto e decidir conversar sobre o serviço. Fonte do método: Patton, User Story Mapping.

Esqueleto andante, a primeira fatia horizontal que atravessa a espinha inteira e já entrega valor de ponta a ponta: vitrine completa com lista sincronizada, filtro funcionando e identidade própria, porque é o menor caminho que já prova trabalho real.
Fatias seguintes, em ordem de liberação e sempre cortando a espinha inteira em vez de aprofundar um ponto só: a fatia seguinte aprofunda cada projeto com problema, solução e prova real de interface; depois entra a experiência imersiva com vídeo curto da demo, que só existe sobre prova já coletada. História nova entra no mapa na atividade certa antes de entrar na fila, para nenhuma funcionalidade nascer fora da jornada de quem usa.
