# Portfólio — Manoel Victor Duarte

Portfólio pessoal de **Manoel Victor Duarte** — Software Engineer & AI Specialist, Fundador da [Armadaine](https://armadaine.online). Site estático de uma página, sem build nem dependências de servidor.

## Demonstração

Após ativar o GitHub Pages (abaixo), o site fica disponível em:

**https://manoelvictord.github.io/meu-portfolio/**

## Seções

- **Início** — apresentação com efeito de digitação dos papéis (Software Engineer, AI Specialist, Fundador da Armadaine, IA Aplicada & Dados), título com revelação cinética palavra por palavra, marca d'água gigante, faixa marquee com o ecossistema (IA Aplicada, Dados, Cloud, Cybersecurity, LGPD…), spotlight que segue o cursor e barra de progresso de rolagem
- **Sobre** — trajetória, formação e stack principal; os chips da stack são clicáveis e filtram os projetos por aquela tecnologia
- **Projetos** — duas listas que se atualizam sozinhas:
  - **Em destaque** — cards com curadoria, lidos de [`projects.json`](projects.json) — o que está no JSON é o que aparece (ver “Como adicionar um projeto”). Filtro por categoria (IA & Dados, Web, Publicações) + busca por nome, tecnologia ou descrição.
  - **Todos os projetos** — lista ao vivo da API pública do GitHub: todo repositório público novo aparece sozinho, sem editar o site. Mostra descrição, linguagem principal, estrelas e data da última atualização. Uma linha mostra a data da última atividade no GitHub.
- **Serviços** — as 3 ofertas da Armadaine (Diagnóstico LGPD + Shadow AI, Adequação LGPD + Governança de IA Aplicada, DPO as a Service)
- **Contato** — e-mail, WhatsApp, LinkedIn, GitHub e Instagram
- **Terminal (easter egg)** — pressione `` ` `` ou o botão “Abrir terminal” no rodapé: um terminal funcional com comandos (`help`, `projetos`, `sobre`, `servicos`, `contato`, `github`, `linkedin`, `clear`, `sair`)

## Estrutura

```
.
├── index.html          # Estrutura e conteúdo (HTML semântico, pt-BR)
├── projects.json       # Projetos em destaque (dados — ver "Como adicionar um projeto")
├── style.css           # Estilos — identidade navy #0A1628, teal #00D4B8, amber #FFB020
├── script.js           # Menu mobile, Typed.js, link ativo, filtro + busca, lista ao vivo do GitHub
├── favicon.svg         # Monograma "M" (navy + teal)
├── img/
│   └── background.jpg  # Foto de Manoel Victor Duarte (usada na seção Sobre)
├── README.md
├── .gitignore
└── LICENSE
```

## Como adicionar um projeto

O portfólio é vivo: ele se atualiza de dois jeitos, e nenhum dos dois exige reescrever o HTML.

**Opção A — publicar um repositório novo (automático).** Basta subir um repositório público no GitHub (`ManoelVictorD`). Ele aparece sozinho na seção **“Todos os Projetos”**, ordenado pelo mais atualizado, com descrição, linguagem, estrelas e data. O repositório do próprio perfil (`ManoelVictorD`), o próprio portfólio (`meu-portfolio`) e forks são excluídos da lista. Nada para configurar — a lista é buscada da API pública do GitHub, sem chave e sem custo.

**Opção B — destacar um projeto (curadoria).** Adicione **um objeto** ao array `projetos` em [`projects.json`](projects.json):

```json
{
  "id": "meu-projeto-novo",
  "titulo": "Nome do Projeto",
  "categoria": "ia-dados",
  "categoriaRotulo": "IA & Dados",
  "descricao": "Descrição real do projeto (use a descrição do repositório).",
  "tecnologias": ["Python", "Flask"],
  "url": "https://github.com/ManoelVictorD/meu-projeto-novo",
  "rotuloLink": "Ver no GitHub",
  "tipo": "github"
}
```

Categorias válidas: `ia-dados`, `web`, `publicacoes` (o `categoriaRotulo` é o texto exibido no card). Se criar uma categoria nova, adicione também um botão de filtro correspondente em `index.html`, na seção Projetos — sem ele, os projetos da nova categoria só aparecem com o filtro "Todos". Para algo que não é repositório (ex.: e-book), use `"tipo": "publicacao"` e o link de destino. Depois de salvar o JSON e publicar, o card aparece na grade de destaques com o filtro e a busca funcionando.

## Design — referências e padrões aplicados

O design foi elevado a partir do estudo de portfólios premiados e inovadores (pesquisa web, dezembro de 2026). As referências informam **layout, interação e movimento** — a identidade visual (navy `#0A1628`, teal `#00D4B8`, amber `#FFB020`, Montserrat + Inter) permanece travada.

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

- **Fonte dos destaques:** `projects.json`, carregado por `fetch` em `script.js` e renderizado via DOM (`createElement`/`textContent`) — nunca `innerHTML` com dados.
- **Fonte da lista ao vivo:** `GET https://api.github.com/users/ManoelVictorD/repos?per_page=100&sort=updated` (API pública, sem autenticação, no máximo 1 requisição por visita — e zero quando há cache fresco de até 6 h em `localStorage`; ver `script.js`, P3-11). Filtrados o repositório de perfil, o próprio portfólio (`meu-portfolio`) e forks; ordenados por `updated_at` decrescente.
- **Resiliência:** se o `projects.json` ou a API falharem (offline, limite de requisições do GitHub), a seção mostra uma nota honesta com link para o GitHub — nunca uma seção quebrada ou erro técnico. O restante do site não depende dessas requisições.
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
