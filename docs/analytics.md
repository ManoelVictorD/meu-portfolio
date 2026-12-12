# Analytics e monitoramento de uptime — meu-portfolio

Status (P2, 2026-12-05): **desativado por padrão — nada é medido hoje**.
Não existe instância auto-hospedada de Plausible/Umami, e a regra de custo
zero proíbe assinar o cloud pago. Este documento registra o que já está
pronto (o carregador com flag) e o que falta para ligar a medição.

## O que existe hoje

- `js/analytics.js` — carregador de analytics com flag de configuração,
  carregado no `index.html` (antes do `script.js`). Com a configuração
  padrão (`enabled: false`) ele é **inerte**: não injeta script nenhum,
  não faz nenhuma requisição, não envia nada.
- O carregador só injeta o script quando a configuração está completa
  **e** válida: `enabled: true`, provedor `plausible` ou `umami`,
  `scriptUrl` em HTTPS e `siteId` preenchido. Qualquer outro estado
  (campo vazio, HTTP, provedor desconhecido) = nada é carregado.
- Cobertura por testes: `tests/analytics.test.js` (roda no `npm test`)
  cobre a flag com jsdom — desligado por padrão, Plausible e Umami
  válidos, e os casos inválidos (HTTP, `siteId` vazio, provedor
  desconhecido, URL `javascript:`).

## Como ativar (quando houver uma instância auto-hospedada)

Plausible e Umami são analytics **sem cookies e sem dados pessoais**
(é o ponto: amigáveis à LGPD — nada de Google Analytics). Os dois têm
edição auto-hospedável gratuita; subir um deles é pré-requisito.

1. **Subir a instância** (num servidor próprio ou VPS — custo zero de
   licença; o servidor em si é decisão à parte):
   - Plausible Community Edition — guia em
     <https://plausible.io/self-hosted-web-analytics> e repositório em
     <https://github.com/plausible/community-edition> (Docker Compose).
   - Umami — guia de instalação (Docker + PostgreSQL) em
     <https://docs.umami.is/docs> e repositório em
     <https://github.com/umami-software/umami>.
2. **Criar o site no painel** da instância e anotar:
   - Plausible: o domínio do site (`manoelvictord.github.io`) e a URL
     do script (`https://<sua-instancia>/js/script.js`).
   - Umami: o website-id (UUID) e a URL do script
     (`https://<sua-instancia>/script.js`).
3. **Editar só o `CONFIG`** no topo de `js/analytics.js`:
   `enabled: true`, `provider`, `scriptUrl` e `siteId` com os valores
   do passo 2. Nada mais precisa mudar.
4. **Testar**: abrir o site, confirmar no painel que as visitas
   aparecem e conferir no DevTools que só há requisições para a
   instância configurada (nenhum terceiro novo).
5. **CSP**: o site TEM CSP via `<meta>` no `index.html` — ao ativar,
   liberar a origem exata da instância no `script-src` da meta, senão o
   navegador bloqueia o script de analytics.

## Por que Plausible/Umami (LGPD)

- Sem cookies, sem fingerprinting, sem dado pessoal; IP anonimizado.
- Os dados ficam na instância própria — nada é enviado a terceiro.
- É o mesmo padrão adotado no `site-lafaiat` (o carregador é o mesmo;
  só muda a configuração por site).

## Monitoramento de uptime

**Status: sem instância ainda — o site não é monitorado hoje.** A
abordagem definida (mesmo tratamento do analytics: documentar agora,
ligar quando houver onde hospedar):

- **Ferramenta:** [Uptime Kuma](https://github.com/louislam/uptime-kuma)
  (open-source, auto-hospedado, gratuito — vem do `awesome-selfhosted`).
  Subida com Docker, conforme o README do projeto:
  `docker run -d --restart=always -p 3001:3001 -v uptime-kuma:/app/data --name uptime-kuma louislam/uptime-kuma:2`
- **O que monitorar quando existir:**
  `https://manoelvictord.github.io/meu-portfolio/`, a cada 60 s, com
  alerta (e-mail ou webhook) quando ficar fora do ar.
- **O que NÃO fazer:** não assinar monitor pago (regra de custo zero)
  e não apontar nenhum monitor para uma URL que não existe.

## O que NÃO fazer

- Nunca apontar `scriptUrl` para um endpoint que não existe (o site
  passaria a gerar erro de rede em todas as páginas).
- Nunca assinar plano pago de Plausible/Umami ou de uptime para
  "resolver rápido" — a decisão é auto-hospedar ou manter desligado.
