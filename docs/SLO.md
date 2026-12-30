# SLO e recuperação — Portfólio — Manoel Victor Duarte

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Capacidade de uma página estática (29/12/2026)

Não há processo servidor, fila nem banco: são 0 instâncias residentes,
0 conexões para drenar e um snapshot local de repositórios regenerado
uma vez ao dia pelo workflow de atualização. A demanda de quem visita
é absorvida pela hospedagem estática e pelo cache de 6 horas no
navegador, então planejar capacidade aqui é manter o snapshot pequeno
e a página sem dependência de servidor, não dimensionar instância.
Sem Kubernetes, não existe orçamento de interrupção de pods. Revisão
obrigatória se a página ganhar busca em servidor, formulário ou
qualquer rota própria.

## Quando chamar uma pessoa (ESP-20, 2026-12-30)

So vira chamado o que junta pressa, conserto ao alcance e dano a
vista: a vitrine publicada sem projetos ou com a lista desatualizada
durante divulgacao ativa, o link de contato quebrado para quem quer
contratar, ou a foto principal sumida da primeira tela. Quem recebe
precisa poder republicar, corrigir o snapshot ou trocar o destino do
link na hora. Oscilacao de hospedagem que se resolve sozinha e
metrica de visita fora do padrao ficam registradas, sem chamar
ninguem.
