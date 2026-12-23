# Runbook de operação: meu-portfolio

Procedimento derivado do README, dos workflows em `.github/workflows/`
e de `docs/SLO.md` e `docs/ROLLBACK.md` deste repositório. Nada aqui
foi inventado: sem endpoint, contato ou etapa que o repositório não
tenha. A URL do canário de segurança nunca é acessada nem citada
neste roteiro.

## Escopo

Portfólio pessoal de Manoel Victor Duarte: site estático de uma página, sem build nem dependências de servidor, publicado em https://manoelvictord.github.io/meu-portfolio/. As listas de projetos leem o snapshot local `data/repos.json`, regenerado todo dia da API pública do GitHub pelo workflow `atualizar-repos.yml`.

## Subida local

```bash
npm ci
npm test
```

O site é HTML, CSS em fatias em `css/` com entrada em `style.css` e JavaScript em `script.js` e `js/`. Servir a raiz do repositório como site estático reproduz a página publicada.

## Publicação

Push na branch principal dispara `ci.yml`, `canary-trava.yml`, `fuzz.yml`, `pre-commit.yml`, `scorecard.yml`, `secret-scan.yml`, `socket.yml` e `zap.yml`; `release.yml` cuida das releases e `atualizar-repos.yml` regenera o snapshot de projetos todo dia às 07:00 no fuso de São Paulo e também manualmente.
Não publique com CI vermelho.

## Saúde e verificação

Confira `uptime.yml`, a página abrindo com console limpo, as duas listas de projetos carregando do snapshot local e a data da última atividade no GitHub coerente com `data/repos.json`.
O `docs/SLO.md` pede demonstração e serviço disponíveis e íntegros,
com orçamento de erro mensal de 1% das verificações de uptime.
Falha de uptime só fecha com recuperação verificada, nunca por
silêncio.

## Incidente

- Lista de projetos vazia ou velha: confira primeiro o workflow `atualizar-repos.yml` e o conteúdo de `data/repos.json`; o site lê só o snapshot local, sem chamada de rede em runtime.
- Quebra visual: reproduza servindo a raiz localmente e confira o console antes de mexer no CSS.
- Roteiro geral em `docs/INCIDENT-RESPONSE.md`.
- Registre o observado, o commit em produção e o horário antes de
  corrigir. Correção entra pelo fluxo normal, com CI verde, nunca por
  edição direta no artefato publicado.
- Vulnerabilidade ou segredo exposto nunca vai para issue pública:
  siga o canal privado de `SECURITY.md`.

## Rollback

- Identifique a última release ou tag boa em GitHub Releases.
- Restaure o artefato dela: no Pages, redeploy do commit da tag; no
  serviço, a imagem ou o binário da release, sem tocar dado do
  usuário, conforme `docs/ROLLBACK.md`.
- Verifique depois: demonstração abrindo, console limpo e suíte
  verde no commit restaurado.
- Registre causa e correção no `CHANGELOG.md` antes de nova release.
- Exercite este roteiro a cada release maior, como pede
  `docs/ROLLBACK.md`.

## Contatos e papéis

- Mantenedor: conta `ManoelVictorD` no GitHub, dona do repositório.
- Dúvida de uso e bug: templates de issue do repositório, sem dado
  pessoal nem segredo, conforme `SUPPORT.md`.
- Segurança: somente o relato privado descrito em `SECURITY.md`.
- Não há plantão, telefone nem e-mail de suporte publicados neste
  repositório; não prometa prazo fora de `SUPPORT.md` e `docs/SLO.md`.
