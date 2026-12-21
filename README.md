# Portfólio — Manoel Victor Duarte

Portfólio pessoal de **Manoel Victor Duarte** — Software Engineer & AI Specialist, Fundador da [Armadaine](https://armadaine.online). Site estático de uma página, sem build nem dependências de servidor.

## Captura de tela

![Captura de tela da interface do projeto](visual-baselines/desktop.png)

## Demonstração

Após ativar o GitHub Pages (abaixo), o site fica disponível em:

**https://manoelvictord.github.io/meu-portfolio/**

## Seções

- **Início** — apresentação com efeito de digitação dos papéis (Software Engineer, AI Specialist, Fundador da Armadaine, IA Aplicada & Dados), título com revelação cinética palavra por palavra, marca d'água gigante, faixa marquee com o ecossistema (IA Aplicada, Dados, Cloud, Cybersecurity, LGPD…), spotlight que segue o cursor e barra de progresso de rolagem
- **Sobre** — trajetória, formação e stack principal; os chips da stack são clicáveis e filtram os projetos por aquela tecnologia
- **Projetos** — duas listas que se atualizam sozinhas:
  - **Em destaque** — os repositórios públicos mais atualizados, lidos do snapshot local [`data/repos.json`](data/repos.json), + o e-book fixo. Filtro por categoria (IA & Dados, Web, Publicações) + busca por nome, tecnologia ou descrição.
  - **Todos os projetos** — lista do snapshot local (regenerado todo dia da API pública do GitHub): todo repositório público novo aparece sozinho, sem editar o site (no máximo 1 dia depois de criado). Mostra descrição, linguagem principal, estrelas e data da última atualização. Uma linha mostra a data da última atividade no GitHub.
- **Serviços** — as 3 ofertas da Armadaine (Diagnóstico LGPD + Shadow AI, Adequação LGPD + Governança de IA Aplicada, DPO as a Service)
- **Contato** — e-mail, WhatsApp, LinkedIn, GitHub e Instagram
- **Terminal (easter egg)** — pressione `` ` `` ou o botão “Abrir terminal” no rodapé: um terminal funcional com comandos (`help`, `projetos`, `sobre`, `servicos`, `contato`, `github`, `linkedin`, `clear`, `sair`)

## Estrutura

```
.
├── index.html          # Estrutura e conteúdo (HTML semântico, pt-BR)
├── data/repos.json     # Lista de repositórios (snapshot — gerado por scripts/atualizar-repos.py)
├── scripts/
│   └── atualizar-repos.py  # Gera data/repos.json a partir da API do GitHub
├── .github/workflows/
│   └── atualizar-repos.yml # Regenera o snapshot todo dia (07:00 -03) + manual
├── projects.json       # Referência antiga de destaques — NÃO é lido em runtime
├── style.css           # Entrada da cascata: importa tokens, fontes e as fatias em css/
├── css/                # Fatias do CSS por responsabilidade (base, secoes, servicos, projetos, efeitos)
├── script.js           # Projetos do snapshot local + filtro/busca + chips (js/dom.js, js/interacoes.js, js/terminal.js completam a UI)
├── favicon.svg         # Monograma "M" (navy + teal)
├── img/
│   └── background.jpg  # Foto de Manoel Victor Duarte (usada na seção Sobre)
├── README.md
├── .gitignore
└── LICENSE
```

## Como adicionar um projeto

O portfólio é vivo: ele se atualiza de dois jeitos, e nenhum dos dois exige reescrever o HTML.

**Opção A — publicar um repositório novo (automático).** Basta subir um repositório público no GitHub (`ManoelVictorD`). Ele aparece sozinho na seção **“Todos os Projetos”** (e, se for um dos mais atualizados, também em **“Em destaque”**), ordenado pelo mais atualizado, com descrição, linguagem, estrelas e data. O repositório do próprio perfil (`ManoelVictorD`), o próprio portfólio (`meu-portfolio`) e forks são excluídos da lista. Nada para configurar — o workflow diário (`.github/workflows/atualizar-repos.yml`, 07:00 -03) regenera o snapshot `data/repos.json` a partir da API pública do GitHub, sem chave e sem custo; o site lê o arquivo local. Um repo novo aparece no site no máximo 1 dia depois de criado (ou na hora, rodando `python3 scripts/atualizar-repos.py` e publicando o arquivo gerado).

**Opção B — destacar um projeto.** Os destaques são automáticos: os repositórios mais atualizados do snapshot + o e-book fixo. Não há curadoria manual — o `projects.json` antigo segue no repositório como referência, mas **não é lido em runtime** (desde 2026-12-06 os destaques vêm da lista de repositórios, não dele). Para destacar algo que não é repositório, o único item fixo é o e-book (`EBOOK_DESTAQUE` em `script.js`).

## Design — referências e padrões aplicados

O design foi elevado a partir do estudo de portfólios premiados e inovadores (pesquisa web, dezembro de 2026). As referências informam **layout, interação e movimento** — a identidade visual própria do portfólio (navy `#0B1D2E`, teal `#2BD9BE`, amber `#F5B544`, Montserrat + Inter; A92, 17/12/2026) permanece travada.

| Referência | Padrão extraído | Como foi aplicado aqui |
|---|---|---|
| **Brittany Chiang** (brittanychiang.com) | Spotlight do cursor; seções numeradas; densidade de informação; micro-interações em todos os estados; datas em mono | Spotlight radial teal que segue o mouse; rótulos `01–05` nas seções; números `01–05` nos cards; datas e números em fonte mono; hover com acento teal/amber |
| **Josh Comeau** (joshwcomeau.com) | Widgets interativos no conteúdo; física de mola no movimento; easter eggs; "entender vem de brincar" | Física de mola (`cubic-bezier(0.34, 1.56, 0.64, 1)`) em hovers e botões; chips de stack clicáveis que filtram os projetos; botões magnéticos; terminal escondido (tecla `` ` ``) |
| **Bruno Simon** (bruno-simon.com) | A navegação/interação É o conceito — o portfólio é uma experiência, não uma vitrine | O conceito aqui é o portfólio **vivo**: ele se atualiza sozinho a partir do GitHub; o terminal é a peça interativa de assinatura (sem WebGL pesado) |
| **Robby Leonardi** (rleonardi.com) | A rolagem é o controlador; o conteúdo conduz o visitante | Barra de progresso de rolagem no topo; revelação escalonada ao rolar; sempre com caminho rápido e direto (nada bloqueia a leitura) |
| **Lynn Fisher** (lynnandtonic.com) | Restrição como conceito — uma premissa técnica sustenta o design | A premissa é "o portfólio se atualiza sozinho": tudo (destaques, lista ao vivo, última atividade) deriva de dados, nunca de HTML reescrito |
| **Lee Robinson** (leerob.io) | Brevidade radical; prova de atividade contínua; bio que sobrevive a mudanças de emprego | Primeira tela com uma frase + imagem; a linha "Última atividade no GitHub" prova que o portfólio está vivo; bio em primeira pessoa, focada no que ele faz |
| **Awwwards 2026** (vencedores) | Tipografia cinética que vale o movimento; marquee; beleza a 60fps mas rápido | Revelação cinética do título palavra por palavra; marquee do ecossistema; orbes animados só com CSS; tudo respeita `prefers-reduced-motion` |

Tudo em CSS/JS puro, sem engine 3D, sem build e sem custo. O movimento é decorativo e opcional: com `prefers-reduced-motion`, animações e spotlight são desligados.

## Arquitetura do portfólio vivo

- **Fonte dos destaques:** o snapshot local `data/repos.json` (repositórios mais atualizados + e-book fixo), carregado por `fetch` em `script.js` e renderizado via DOM (`createElement`/`textContent`) — nunca `innerHTML` com dados.
- **Fonte da lista ao vivo:** o mesmo snapshot `data/repos.json`, regenerado todo dia às 07:00 -03 pelo workflow `.github/workflows/atualizar-repos.yml` (`scripts/atualizar-repos.py`, API pública do GitHub com o token do GitHub Actions; ver `script.js`, P3-11). Filtrados o repositório de perfil, o próprio portfólio (`meu-portfolio`) e forks; ordenados por `updated_at` decrescente. Um repositório novo aparece no site no máximo 1 dia depois de criado.
- **Resiliência:** se o snapshot falhar (arquivo ausente ou inválido), a seção mostra uma nota honesta com link para o GitHub — nunca uma seção quebrada ou erro técnico. O restante do site não depende dessa requisição.
- **Busca + filtro:** a busca filtra as duas grades por nome, descrição e tecnologia/linguagem; o filtro por categoria aplica-se só aos destaques (a lista ao vivo não tem categoria).
- **Sem build, sem backend, sem custo:** site 100% estático; a única dependência externa em runtime é o CDN do Typed.js (gratuito, HTTPS, com hash de integridade SRI). Fontes (Montserrat + Inter) são auto-hospedadas em `fonts/` e os ícones (Lucide + Simple Icons) são SVG embutidos — nenhum outro CDN.

## Tecnologias

- HTML5 semântico + CSS3 (variáveis, Flexbox, Grid, responsivo)
- JavaScript puro (ES6, sem framework)
- [Typed.js 2.0.12](https://github.com/mattboldt/typed.js) — efeito de digitação (CDN, com fallback se o CDN falhar)
- [Lucide](https://lucide.dev) (ISC) — ícones de interface, SVG embutidos no HTML/JS
- [Simple Icons](https://simpleicons.org) (CC0) — logotipos de marca (GitHub, LinkedIn, Instagram, Facebook, WhatsApp), SVG embutidos
- Montserrat (títulos) e Inter (texto) — auto-hospedadas em `fonts/` (woff2, OFL), sem Google Fonts em runtime

## Como visualizar localmente

```bash
# Servidor local (obrigatório para os projetos carregarem — o
# navegador bloqueia fetch de arquivos locais via file://)
python3 -m http.server 8000
# abrir http://localhost:8000
```

## Publicação (GitHub Pages)

1. No repositório, vá em **Settings → Pages**.
2. Em **Build and deployment → Source**, selecione **Deploy from a branch**.
3. Branch **main**, pasta **/(root)**, e salve.
4. O site passa a responder em `https://manoelvictord.github.io/meu-portfolio/`.

## Acessibilidade e boas práticas

- `lang="pt-BR"`, meta description e Open Graph
- Navegação por teclado, `focus-visible`, link “Pular para o conteúdo”
- `aria-label` nos ícones sociais, `aria-expanded` no menu mobile, `aria-pressed` nos filtros
- Respeito a `prefers-reduced-motion`
- Imagem com `alt` descritivo e `loading="lazy"`
- Sem dados inventados: todo o conteúdo usa apenas informações verificáveis do perfil e dos repositórios públicos

## Segurança

- **Canary token (A49):** tripwire de detecção — https://canarytokens.com/images/3njvq32jzpc5lx2j4wgtzsiu0/contact.php — se alguém acessar essa URL, um alerta vai para o e-mail de monitoramento do mantenedor.

## Licença

MIT — veja [LICENSE](LICENSE).

## Próximos passos

- Reativar a exclusão de `armadaine.online` no job de checagem de links
  (lychee) quando o site da Armadaine for ao ar (hoje a URL é excluída
  porque o domínio ainda não tem servidor TLS).
- Endurecer as assertions do Lighthouse para `error` se algum score cair
  de forma consistente (hoje estão em `warn` para não quebrar o CI por
  flutuação de runner compartilhado).
- Manter as dependências atualizadas via Dependabot (revisão semanal) e o
  Scorecard acompanhado (workflow `scorecard.yml`).



Matriz de camadas de testes (baseline A65): [docs/MATRIZ-TESTES.md](docs/MATRIZ-TESTES.md).

## Como usar

Abra o `index.html` da demonstração (link no topo) ou sirva a pasta com qualquer servidor estático local.

Testes: rode a suíte do repositório antes de qualquer mudança (comando no `package.json`/CI). Contribuição: veja `CONTRIBUTING.md`.
