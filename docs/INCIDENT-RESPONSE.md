# Resposta a incidentes — meu-portfolio

Data: 2026-12-07 · Baseline v2.3 (A26)

## Quem age

O site é mantido por uma única pessoa (Manoel Victor Duarte). Não
há equipe de plantão: quem detecta, contém e registra é o
mantenedor. O site é estático e sem backend — a maioria dos
incidentes se resolve com revert + novo deploy.

## Como detectar

- Monitor de uptime (abre issue quando o site não responde 200).
- CI vermelho, Dependabot, secret scanning ou CodeQL com alerta
  novo.
- Visitante ou o próprio mantenedor vendo conteúdo errado na
  página (projeto falso, link trocado, layout quebrado).

## Contenção (nesta ordem)

1. **Reverta o commit suspeito** (revert no `main` + push). O
   GitHub Pages republica em minutos — é o caminho mais rápido
   para tirar conteúdo ruim do ar.
2. **Se o conteúdo ruim vier da API do GitHub** (repo com
   nome/descrição hostil aparecendo na lista): o filtro é por
   texto — o dano é visual. Se for grave, desative temporariamente
   a lista ao vivo (o fallback mostra só o e-book) e corrija o
   repo de origem.
3. **Se o CDN (Typed.js) servir conteúdo suspeito**: o SRI já
   bloqueia arquivo com hash diferente — se a página quebrou por
   isso, o incidente é o CDN, não o site; remova temporariamente
   o script do CDN e publique.
4. **Se uma chave/segredo vazar num commit**: revogue-a na origem
   imediatamente (não basta apagar do repo — o histórico guarda).

## Classificação e prazo

| Severidade | Exemplo | Prazo para conter |
|---|---|---|
| Crítica | Página desfigurada com phishing (link trocado para site malicioso); segredo vazado | Imediato (minutos) |
| Alta | Conteúdo falso na lista ao vivo; dependência comprometida | Até 4 h |
| Média | CI vermelho, alerta Dependabot, link quebrado | Até 24 h |
| Baixa | Documentação desatualizada, aviso de depreciação | Próxima janela de manutenção |

## Comunicação

- Não há usuários finais nem dados pessoais: a comunicação é o
  registro (abaixo). Se o incidente for phishing usando o domínio
  do portfólio, avise os contatos que possam ter clicado.

## Registro (obrigatório — nenhum incidente some sem registro)

Abra uma issue no repositório com:

- data/hora (America/Sao_Paulo), como foi detectado;
- o que aconteceu (URLs, commits, prints — sem colar segredos);
- contenção aplicada e horário de cada passo;
- causa raiz (quando conhecida) e correção aplicada (commit);
- o que muda para não repetir (teste, alerta, controle novo).

## Pós-incidente

- Rode a suíte completa (`npm test` + `npm run validate`) antes
  de republicar.
- Reavalie o `THREAT-MODEL.md` se o incidente revelar um vetor
  novo — o modelo de ameaça é atualizado, não arquivado.
