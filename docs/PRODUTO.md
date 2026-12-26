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
