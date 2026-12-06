/* ============================================================
   Testes DOM — meu-portfolio (jsdom)
   Recriado em 2026-12-05 (os originais em /tmp foram perdidos
   quando a VM foi substituída). Cobre o que o AUDIT-FIX-REPORT
   §6.4/§8.2 descreve: caminho ao vivo (API do GitHub simulada)
   e caminho de fallback (API indisponível), DOM, busca + filtro,
   menu, spotlight e terminal.

   38 testes: 32 originais + 1 nova checagem explícita (F-10) de
   que o próprio `meu-portfolio` não aparece na lista ao vivo +
   3 do cache da API do GitHub (P3-11, 2026-12-06) + 2 do carrossel
   de destaques dinâmico (2026-12-06): os destaques agora vêm da
   API do GitHub (não mais do projects.json) e rolam sozinhos.

   Uso: npm test
   ============================================================ */
'use strict';

const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

const RAIZ = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
const scriptJs = fs.readFileSync(path.join(RAIZ, 'script.js'), 'utf8');

/* Títulos esperados nos destaques (mock da API + e-book fixo):
   os destaques são os repos filtrados da API, ordenados por
   updated_at, com o e-book fechando a vitrine. */
const DESTAQUES_ESPERADOS = ['TalentPulseAI', 'site-lafaiat', 'IA — O Futuro é Agora'];

/* Mock da API pública do GitHub (GET /users/ManoelVictorD/repos).
   Inclui os casos que o script.js deve filtrar: o repositório de
   perfil (ManoelVictorD), o próprio portfólio (meu-portfolio) e
   um fork. Depois do filtro sobram 2 repos: TalentPulseAI e
   site-lafaiat — o segundo sem descrição, para testar o texto
   padrão "Sem descrição no repositório.". */
const MOCK_API_REPOS = [
    {
        name: 'TalentPulseAI',
        description: 'Dashboard interativo com Web Scraping e IA para insights sobre vagas.',
        language: 'Python',
        stargazers_count: 3,
        fork: false,
        html_url: 'https://github.com/ManoelVictorD/TalentPulseAI',
        updated_at: '2025-05-29T10:00:00Z'
    },
    {
        name: 'site-lafaiat',
        description: null,
        language: 'HTML',
        stargazers_count: 0,
        fork: false,
        html_url: 'https://github.com/ManoelVictorD/site-lafaiat',
        updated_at: '2024-05-05T10:00:00Z'
    },
    {
        name: 'meu-portfolio',
        description: 'Portfólio pessoal.',
        language: 'JavaScript',
        stargazers_count: 1,
        fork: false,
        html_url: 'https://github.com/ManoelVictorD/meu-portfolio',
        updated_at: '2023-02-03T10:00:00Z'
    },
    {
        name: 'ManoelVictorD',
        description: 'Repositório de perfil.',
        language: null,
        stargazers_count: 0,
        fork: false,
        html_url: 'https://github.com/ManoelVictorD/ManoelVictorD',
        updated_at: '2026-01-01T10:00:00Z'
    },
    {
        name: 'repo-forkado',
        description: 'Um fork qualquer.',
        language: 'Python',
        stargazers_count: 0,
        fork: true,
        html_url: 'https://github.com/ManoelVictorD/repo-forkado',
        updated_at: '2026-06-01T10:00:00Z'
    }
];

/* Monta um DOM novo com o index.html + script.js reais e um fetch
   simulado. falhaApi=true simula a API do GitHub indisponível
   (destaques e lista ao vivo caem no fallback). cacheRepos (string)
   semeia o localStorage ANTES do script.js rodar — é o cache da P3-11.
   chamadasFetch registra as URLs buscadas, para provar que o cache
   fresco evita a requisição. */
/* Host de uma URL, ou null quando ela é relativa/inválida.
   Segurança (CodeQL js/incomplete-url-substring-sanitization,
   2026-12-06): checar o host por substring ('api.github.com'
   em qualquer lugar da string) aceita hosts arbitrários antes
   ou depois dele; o certo é parsear a URL e comparar o
   hostname exato. URL relativa (ex.: 'projects.json') não tem
   host — new URL() lança e o try/catch devolve null. */
function hostDe(url) {
    try {
        return new URL(String(url)).hostname;
    } catch {
        return null;
    }
}

function montar({ falhaApi = false, cacheRepos } = {}) {
    const erros = [];
    const chamadasFetch = [];
    const virtualConsole = new VirtualConsole();
    virtualConsole.on('jsdomError', (erro) => erros.push(erro));
    virtualConsole.on('error', (erro) => erros.push(erro));

    const dom = new JSDOM(html, {
        url: 'http://localhost:8000/',
        runScripts: 'dangerously',
        pretendToBeVisual: true,
        virtualConsole,
        beforeParse(window) {
            /* matchMedia: ponteiro fino (spotlight ativo) e sem
               prefers-reduced-motion, para exercitar o caminho
               com movimento. */
            window.matchMedia = (query) => ({
                matches: String(query).includes('pointer: fine'),
                media: String(query),
                addEventListener() {},
                removeEventListener() {},
                addListener() {},
                removeListener() {}
            });
            /* jsdom não implementa scrollTo/scrollIntoView — o
               script só os usa em cliques; viram no-ops. O scrollTo
               do elemento é usado pelo carrossel de destaques. */
            window.scrollTo = () => {};
            window.Element.prototype.scrollTo = function () {};
            window.Element.prototype.scrollIntoView = function () {};
            if (typeof window.requestAnimationFrame !== 'function') {
                window.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 16);
            }
            /* fetch simulado: só a API do GitHub é chamada (os
               destaques vêm dela, não mais do projects.json). */
            window.fetch = (url) => {
                const alvo = String(url);
                chamadasFetch.push(alvo);
                if (hostDe(alvo) === 'api.github.com') {
                    if (falhaApi) {
                        return Promise.reject(new Error('GitHub API indisponível (simulada)'));
                    }
                    return Promise.resolve({
                        ok: true,
                        status: 200,
                        json: async () => MOCK_API_REPOS
                    });
                }
                return Promise.reject(new Error('fetch não mockado: ' + alvo));
            };
        }
    });

    /* Injeta o script.js real no DOM (o <script src="script.js">
       do HTML não é carregado pelo jsdom sem servidor). O cache é
       semeado antes, para o script.js já encontrá-lo ao rodar. */
    if (cacheRepos !== undefined) {
        dom.window.localStorage.setItem('portfolio:repos:v1', cacheRepos);
    }
    const scriptEl = dom.window.document.createElement('script');
    scriptEl.textContent = scriptJs;
    dom.window.document.body.appendChild(scriptEl);

    return { dom, window: dom.window, document: dom.window.document, erros, chamadasFetch };
}

const esperar = (ms = 100) => new Promise((resolve) => setTimeout(resolve, ms));

function cardsVisiveis(document, seletorGrade) {
    const grade = document.querySelector(seletorGrade);
    if (!grade) return [];
    return Array.from(grade.querySelectorAll('.projeto-card:not(.oculto)'));
}

function nomesCards(document, seletorGrade) {
    const grade = document.querySelector(seletorGrade);
    if (!grade) return [];
    return Array.from(grade.querySelectorAll('.projeto-card h3')).map((h3) => h3.textContent);
}

function digitarNoTerminal(window, document, comando) {
    const entrada = document.getElementById('terminal-entrada');
    entrada.value = comando;
    entrada.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
}

function abrirTerminal(document) {
    document.getElementById('terminal-abrir').click();
}

/* ---------- Mini-framework de testes ---------- */
const testes = [];
function teste(nome, fn) {
    testes.push({ nome, fn });
}
function afirmar(condicao, mensagem) {
    if (!condicao) {
        throw new Error(mensagem || 'afirmação falhou');
    }
}

/* ============================================================
   CAMINHO AO VIVO (API simulada + projects.json real)
   ============================================================ */

teste('destaques: 3 cards — 2 repos da API + e-book', async () => {
    const { document } = montar();
    await esperar();
    const cards = document.querySelectorAll('#grade-destaque .projeto-card');
    afirmar(cards.length === 3, `esperava 3 cards em destaque, achei ${cards.length}`);
    afirmar(
        nomesCards(document, '#grade-destaque').join(' | ') === DESTAQUES_ESPERADOS.join(' | '),
        `destaques inesperados: ${nomesCards(document, '#grade-destaque').join(', ')}`
    );
});

teste('destaques: primeiro card é o repo mais recente, com categoria derivada da linguagem', async () => {
    const { document } = montar();
    await esperar();
    const card = document.querySelector('#grade-destaque .projeto-card');
    afirmar(card.querySelector('h3').textContent === 'TalentPulseAI', 'título do primeiro card errado');
    afirmar(card.querySelector('.projeto-categoria').textContent === 'IA & Dados', 'categoria do primeiro card errada');
    afirmar(card.getAttribute('data-category') === 'ia-dados', 'data-category do primeiro card errada');
    const link = card.querySelector('.projeto-link');
    afirmar(link.getAttribute('href') === 'https://github.com/ManoelVictorD/TalentPulseAI', 'link do card não é o do repo');
    afirmar(link.getAttribute('target') === '_blank' && link.getAttribute('rel') === 'noopener', 'link sem target _blank + rel noopener');
});

teste('destaques: ordenados por updated_at (TalentPulseAI antes de site-lafaiat) e e-book por último', async () => {
    const { document } = montar();
    await esperar();
    const nomes = nomesCards(document, '#grade-destaque');
    afirmar(nomes[0] === 'TalentPulseAI' && nomes[1] === 'site-lafaiat', `ordem dos repos errada: ${nomes.join(' > ')}`);
    afirmar(nomes[2].includes('Futuro é Agora'), 'e-book não fecha os destaques');
    const cards = document.querySelectorAll('#grade-destaque .projeto-card');
    afirmar(cards[1].getAttribute('data-category') === 'web', 'site-lafaiat deveria ser categoria web');
    afirmar(cards[2].getAttribute('data-category') === 'publicacoes', 'e-book deveria ser categoria publicacoes');
});

teste('carrossel: controles (setas + pontos) existem no DOM', async () => {
    const { document } = montar();
    await esperar();
    afirmar(!!document.getElementById('destaque-anterior'), 'seta anterior ausente');
    afirmar(!!document.getElementById('destaque-proximo'), 'seta próximo ausente');
    afirmar(!!document.getElementById('pontos-destaque'), 'container de pontos ausente');
    /* Sem layout real (jsdom: clientWidth 0) há 1 página — 1 ponto.
       O avanço automático não começa aqui (é o que mantém o
       processo dos testes vivo se começasse). */
    const pontos = document.querySelectorAll('#pontos-destaque .carrossel-ponto');
    afirmar(pontos.length === 1, `esperava 1 ponto sem layout, achei ${pontos.length}`);
    afirmar(pontos[0].classList.contains('ativo'), 'primeiro ponto deveria estar ativo');
});

teste('ao vivo: 2 repos após o filtro (TalentPulseAI, site-lafaiat)', async () => {
    const { document } = montar();
    await esperar();
    const nomes = nomesCards(document, '#grade-todos');
    afirmar(nomes.length === 2, `esperava 2 cards ao vivo, achei ${nomes.length}: ${nomes.join(', ')}`);
    afirmar(nomes.includes('TalentPulseAI') && nomes.includes('site-lafaiat'), `nomes inesperados: ${nomes.join(', ')}`);
});

teste('ao vivo: repositório de perfil (ManoelVictorD) é filtrado', async () => {
    const { document } = montar();
    await esperar();
    afirmar(!nomesCards(document, '#grade-todos').includes('ManoelVictorD'), 'repo de perfil apareceu na lista ao vivo');
});

teste('ao vivo: fork é filtrado', async () => {
    const { document } = montar();
    await esperar();
    afirmar(!nomesCards(document, '#grade-todos').includes('repo-forkado'), 'fork apareceu na lista ao vivo');
});

teste('ao vivo: ordenado por updated_at decrescente (TalentPulseAI antes de site-lafaiat)', async () => {
    const { document } = montar();
    await esperar();
    const nomes = nomesCards(document, '#grade-todos');
    afirmar(nomes[0] === 'TalentPulseAI' && nomes[1] === 'site-lafaiat', `ordem errada: ${nomes.join(' > ')}`);
});

teste('ao vivo: descrição ausente vira "Sem descrição no repositório."', async () => {
    const { document } = montar();
    await esperar();
    const cards = document.querySelectorAll('#grade-todos .projeto-card');
    afirmar(cards[1].textContent.includes('Sem descrição no repositório.'), 'texto padrão de descrição ausente não apareceu');
});

teste('ao vivo: linha de última atividade visível com a data mais recente', async () => {
    const { document } = montar();
    await esperar();
    const linha = document.getElementById('ultima-atividade');
    afirmar(!linha.hidden, 'linha de última atividade continua oculta');
    afirmar(linha.textContent.includes('Última atividade no GitHub'), 'texto da linha de última atividade errado');
    afirmar(/2025/.test(linha.textContent), `data da última atividade errada: ${linha.textContent}`);
});

teste('ao vivo: ponto de linguagem com cor do linguist e estrelas só quando > 0', async () => {
    const { document } = montar();
    await esperar();
    const cards = document.querySelectorAll('#grade-todos .projeto-card');
    const ponto = cards[0].querySelector('.ponto-linguagem');
    afirmar(!!ponto, 'ponto de linguagem ausente no card com linguagem');
    afirmar(ponto.style.backgroundColor === 'rgb(53, 114, 165)', `cor do ponto Python errada: ${ponto.style.backgroundColor}`);
    const estrelas = cards[0].querySelector('.projeto-estrelas');
    afirmar(!!estrelas && estrelas.textContent.trim() === '3', 'estrelas do TalentPulseAI (3) não apareceram');
    afirmar(!cards[1].querySelector('.projeto-estrelas'), 'card com 0 estrelas não deveria mostrar estrelas');
    afirmar(cards[1].textContent.includes('Atualizado em'), 'data de atualização ausente no card');
});

teste('ao vivo: links dos cards são https com target _blank + rel noopener', async () => {
    const { document } = montar();
    await esperar();
    const links = document.querySelectorAll('#grade-todos .projeto-link');
    afirmar(links.length === 2, 'esperava 2 links ao vivo');
    links.forEach((link) => {
        afirmar(link.getAttribute('href').startsWith('https://github.com/ManoelVictorD/'), `href inseguro: ${link.getAttribute('href')}`);
        afirmar(link.getAttribute('target') === '_blank', 'link sem target _blank');
        afirmar(link.getAttribute('rel') === 'noopener', 'link sem rel noopener');
    });
});

teste('busca "python": 1 destaque visível (só o repo Python)', async () => {
    const { window, document } = montar();
    await esperar();
    const busca = document.getElementById('busca-projetos');
    busca.value = 'python';
    busca.dispatchEvent(new window.Event('input', { bubbles: true }));
    const visiveis = cardsVisiveis(document, '#grade-destaque');
    afirmar(visiveis.length === 1, `esperava 1 destaque com "python", achei ${visiveis.length}`);
    afirmar(visiveis[0].querySelector('h3').textContent === 'TalentPulseAI', 'destaque com "python" não é o TalentPulseAI');
});

teste('busca filtra também a grade ao vivo ("lafaiat" → 1 repo)', async () => {
    const { window, document } = montar();
    await esperar();
    const busca = document.getElementById('busca-projetos');
    busca.value = 'lafaiat';
    busca.dispatchEvent(new window.Event('input', { bubbles: true }));
    afirmar(cardsVisiveis(document, '#grade-todos').length === 1, 'busca não filtrou a grade ao vivo');
    afirmar(cardsVisiveis(document, '#grade-destaque').length === 1, 'busca não filtrou os destaques');
});

teste('filtro "ia-dados": 1 destaque visível (só o repo Python)', async () => {
    const { document } = montar();
    await esperar();
    document.querySelector('.filtro-btn[data-filter="ia-dados"]').click();
    const visiveis = cardsVisiveis(document, '#grade-destaque');
    afirmar(visiveis.length === 1, 'filtro ia-dados não deixou 1 card visível');
    afirmar(visiveis[0].querySelector('h3').textContent === 'TalentPulseAI', 'filtro ia-dados não mostrou o TalentPulseAI');
});

teste('filtro "web": 1 destaque visível', async () => {
    const { document } = montar();
    await esperar();
    document.querySelector('.filtro-btn[data-filter="web"]').click();
    const visiveis = cardsVisiveis(document, '#grade-destaque');
    afirmar(visiveis.length === 1 && visiveis[0].querySelector('h3').textContent === 'site-lafaiat', 'filtro web errado');
});

teste('filtro "publicacoes": 1 destaque visível (o e-book)', async () => {
    const { document } = montar();
    await esperar();
    document.querySelector('.filtro-btn[data-filter="publicacoes"]').click();
    const visiveis = cardsVisiveis(document, '#grade-destaque');
    afirmar(visiveis.length === 1 && visiveis[0].querySelector('h3').textContent.includes('Futuro é Agora'), 'filtro publicacoes errado');
});

teste('chip "Python" filtra os projetos e preenche a busca', async () => {
    const { document } = montar();
    await esperar();
    const chip = Array.from(document.querySelectorAll('.stack-chips li'))
        .find((li) => li.textContent.trim() === 'Python');
    afirmar(!!chip, 'chip Python não encontrado');
    chip.click();
    afirmar(document.getElementById('busca-projetos').value === 'Python', 'chip não preencheu o campo de busca');
    afirmar(cardsVisiveis(document, '#grade-destaque').length === 1, 'chip Python não filtrou para 1 destaque');
});

teste('menu mobile: abre e fecha, com aria-expanded correto', async () => {
    const { document } = montar();
    await esperar();
    const toggle = document.querySelector('.menu-toggle');
    const nav = document.getElementById('menu-principal');
    toggle.click();
    afirmar(nav.classList.contains('aberto'), 'menu não abriu no clique');
    afirmar(toggle.getAttribute('aria-expanded') === 'true', 'aria-expanded não virou true');
    toggle.click();
    afirmar(!nav.classList.contains('aberto'), 'menu não fechou no segundo clique');
    afirmar(toggle.getAttribute('aria-expanded') === 'false', 'aria-expanded não voltou a false');
});

teste('menu mobile: Escape fecha o menu', async () => {
    const { window, document } = montar();
    await esperar();
    const toggle = document.querySelector('.menu-toggle');
    const nav = document.getElementById('menu-principal');
    toggle.click();
    afirmar(nav.classList.contains('aberto'), 'menu não abriu antes do Escape');
    document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    afirmar(!nav.classList.contains('aberto'), 'Escape não fechou o menu');
});

teste('rodapé: ano dinâmico é o ano atual', async () => {
    const { document } = montar();
    await esperar();
    afirmar(
        document.getElementById('ano-atual').textContent === String(new Date().getFullYear()),
        'ano do rodapé não é o ano atual'
    );
});

teste('terminal: abre pelo botão do rodapé e mostra boas-vindas', async () => {
    const { document } = montar();
    await esperar();
    abrirTerminal(document);
    const terminal = document.getElementById('terminal');
    afirmar(!terminal.hidden, 'terminal não abriu');
    afirmar(document.getElementById('terminal-saida').textContent.includes('Bem-vindo ao terminal'), 'mensagem de boas-vindas ausente');
});

teste('terminal: help lista os comandos', async () => {
    const { window, document } = montar();
    await esperar();
    abrirTerminal(document);
    digitarNoTerminal(window, document, 'help');
    const saida = document.getElementById('terminal-saida').textContent;
    ['projetos', 'sobre', 'servicos', 'contato', 'github', 'linkedin', 'clear', 'sair'].forEach((cmd) => {
        afirmar(saida.includes(cmd), `help não lista o comando ${cmd}`);
    });
});

teste('terminal: projetos lista os destaques dinâmicos (repos + e-book)', async () => {
    const { window, document } = montar();
    await esperar();
    abrirTerminal(document);
    digitarNoTerminal(window, document, 'projetos');
    const saida = document.getElementById('terminal-saida').textContent;
    DESTAQUES_ESPERADOS.forEach((titulo) => {
        afirmar(saida.includes(titulo), `terminal projetos não lista "${titulo}"`);
    });
});

teste('terminal: sobre e servicos imprimem o conteúdo certo', async () => {
    const { window, document } = montar();
    await esperar();
    abrirTerminal(document);
    digitarNoTerminal(window, document, 'sobre');
    afirmar(document.getElementById('terminal-saida').textContent.includes('Fundador da Armadaine'), 'sobre não menciona a Armadaine');
    digitarNoTerminal(window, document, 'servicos');
    const saida = document.getElementById('terminal-saida').textContent;
    afirmar(saida.includes('Diagnóstico LGPD + Shadow AI'), 'servicos não lista o Diagnóstico LGPD');
    afirmar(saida.includes('DPO as a Service'), 'servicos não lista o DPO as a Service');
});

teste('terminal: contato imprime link mailto com o e-mail público', async () => {
    const { window, document } = montar();
    await esperar();
    abrirTerminal(document);
    digitarNoTerminal(window, document, 'contato');
    const saida = document.getElementById('terminal-saida');
    const link = saida.querySelector('a[href^="mailto:"]');
    afirmar(!!link, 'contato não imprimiu link mailto');
    afirmar(link.getAttribute('href') === 'mailto:victorduarterabelo@live.com', `mailto errado: ${link.getAttribute('href')}`);
});

teste('terminal: github e linkedin imprimem links clicáveis (não "Abrindo…")', async () => {
    const { window, document } = montar();
    await esperar();
    abrirTerminal(document);
    digitarNoTerminal(window, document, 'github');
    digitarNoTerminal(window, document, 'linkedin');
    const saida = document.getElementById('terminal-saida');
    afirmar(!saida.textContent.includes('Abrindo o GitHub'), 'texto enganoso "Abrindo o GitHub" ainda existe');
    const links = Array.from(saida.querySelectorAll('a'));
    afirmar(links.some((a) => a.getAttribute('href') === 'https://github.com/ManoelVictorD'), 'link do GitHub ausente');
    afirmar(links.some((a) => a.getAttribute('href') === 'https://www.linkedin.com/in/manoelvictorduarte/'), 'link do LinkedIn ausente');
    afirmar(saida.textContent.includes('(clique para abrir)'), 'texto "(clique para abrir)" ausente');
});

teste('terminal: comando desconhecido avisa e sugere help', async () => {
    const { window, document } = montar();
    await esperar();
    abrirTerminal(document);
    digitarNoTerminal(window, document, 'comando-inexistente');
    afirmar(
        document.getElementById('terminal-saida').textContent.includes('Comando não reconhecido'),
        'comando desconhecido não avisou'
    );
});

teste('terminal: clear limpa a saída', async () => {
    const { window, document } = montar();
    await esperar();
    abrirTerminal(document);
    digitarNoTerminal(window, document, 'sobre');
    afirmar(document.getElementById('terminal-saida').textContent.length > 0, 'saída vazia antes do clear');
    digitarNoTerminal(window, document, 'clear');
    afirmar(document.getElementById('terminal-saida').textContent === '', 'clear não limpou a saída');
});

teste('terminal: sair fecha o terminal', async () => {
    const { window, document } = montar();
    await esperar();
    abrirTerminal(document);
    digitarNoTerminal(window, document, 'sair');
    afirmar(document.getElementById('terminal').hidden, 'sair não fechou o terminal');
});

teste('terminal: crase (`) abre e fecha (atalho ABNT2 via e.code)', async () => {
    const { window, document } = montar();
    await esperar();
    const terminal = document.getElementById('terminal');
    const entrada = document.getElementById('terminal-entrada');
    document.dispatchEvent(new window.KeyboardEvent('keydown', { key: '`', code: 'Backquote', bubbles: true }));
    afirmar(!terminal.hidden, 'crase não abriu o terminal');
    entrada.blur();
    document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Dead', code: 'Backquote', bubbles: true }));
    afirmar(terminal.hidden, 'crase (tecla morta ABNT2) não fechou o terminal');
});

teste('spotlight: mousemove define --mx/--my no elemento', async () => {
    const { window, document } = montar();
    await esperar();
    const spotlight = document.querySelector('.spotlight');
    document.dispatchEvent(new window.MouseEvent('mousemove', { clientX: 120, clientY: 240, bubbles: true }));
    await esperar(150);
    afirmar(spotlight.style.getPropertyValue('--mx') === '120px', `--mx errado: ${spotlight.style.getPropertyValue('--mx')}`);
    afirmar(spotlight.style.getPropertyValue('--my') === '240px', `--my errado: ${spotlight.style.getPropertyValue('--my')}`);
});

teste('ao vivo: nenhum erro de JS durante o carregamento', async () => {
    const { erros } = montar();
    await esperar();
    afirmar(erros.length === 0, `erros de JS capturados: ${erros.map((e) => e.message || e).join(' | ')}`);
});

/* ============================================================
   CAMINHO DE FALLBACK (API do GitHub indisponível)
   ============================================================ */

teste('fallback: API falha → nota honesta visível, 0 cards ao vivo, só o e-book em destaque', async () => {
    const { document } = montar({ falhaApi: true });
    await esperar();
    /* Os destaques agora vêm da API: sem ela e sem cache, só o
       e-book (dado fixo) permanece — a vitrine nunca fica vazia. */
    const cardsDestaque = document.querySelectorAll('#grade-destaque .projeto-card');
    afirmar(cardsDestaque.length === 1, `esperava só o e-book em destaque no fallback, achei ${cardsDestaque.length}`);
    afirmar(cardsDestaque[0].querySelector('h3').textContent.includes('Futuro é Agora'), 'o card do fallback não é o e-book');
    afirmar(document.querySelectorAll('#grade-todos .projeto-card').length === 0, 'cards ao vivo apareceram mesmo com a API fora');
    const estado = document.getElementById('estado-todos');
    afirmar(!estado.hidden, 'nota honesta do fallback continua oculta');
    afirmar(estado.textContent.includes('Não foi possível carregar a lista ao vivo'), `texto da nota honesta errado: ${estado.textContent}`);
    const linha = document.getElementById('ultima-atividade');
    afirmar(linha.hidden, 'linha de última atividade não deveria aparecer no fallback');
});

/* F-10 (correção pós-revisão): o próprio portfólio não pode
   aparecer na lista ao vivo como card "Sem descrição". */
teste('ao vivo: o próprio meu-portfolio NÃO aparece na lista (F-10)', async () => {
    const { document } = montar();
    await esperar();
    const nomes = nomesCards(document, '#grade-todos');
    afirmar(!nomes.includes('meu-portfolio'), `meu-portfolio apareceu na lista ao vivo: ${nomes.join(', ')}`);
});

/* ---------- Cache da API do GitHub (P3-11) ---------- */

const CHAVE_CACHE = 'portfolio:repos:v1';
function cacheParaTestes(repos, idadeMs) {
    return JSON.stringify({ salvoEm: Date.now() - idadeMs, repos });
}

teste('cache: lista ao vivo vem do cache fresco sem chamar a API', async () => {
    const { document, chamadasFetch } = montar({
        falhaApi: true, // se buscasse a API, falharia — prova que não buscou
        cacheRepos: cacheParaTestes(MOCK_API_REPOS, 60 * 1000)
    });
    await esperar();
    const nomes = nomesCards(document, '#grade-todos');
    afirmar(nomes.includes('TalentPulseAI'), `TalentPulseAI não veio do cache: ${nomes.join(', ')}`);
    afirmar(nomes.includes('site-lafaiat'), `site-lafaiat não veio do cache: ${nomes.join(', ')}`);
    afirmar(!chamadasFetch.some((u) => hostDe(u) === 'api.github.com'),
        `cache fresco chamou a API: ${chamadasFetch.join(', ')}`);
    const estado = document.getElementById('estado-todos');
    afirmar(estado.hidden, 'nota de estado apareceu com cache fresco');
});

teste('cache: API fora e cache expirado usa a cópia e avisa', async () => {
    const { document } = montar({
        falhaApi: true,
        cacheRepos: cacheParaTestes(MOCK_API_REPOS, 7 * 60 * 60 * 1000)
    });
    await esperar();
    const nomes = nomesCards(document, '#grade-todos');
    afirmar(nomes.includes('TalentPulseAI'), `cópia em cache não renderizou: ${nomes.join(', ')}`);
    const estado = document.getElementById('estado-todos');
    afirmar(!estado.hidden, 'aviso de cópia em cache continua oculto');
    afirmar(estado.textContent.includes('cópia em cache'), `aviso errado: ${estado.textContent}`);
});

teste('cache: cache corrompido é ignorado e a API é usada', async () => {
    const { document } = montar({ cacheRepos: 'isto não é JSON{{{' });
    await esperar();
    const nomes = nomesCards(document, '#grade-todos');
    afirmar(nomes.includes('TalentPulseAI'), `API não foi usada com cache corrompido: ${nomes.join(', ')}`);
    const estado = document.getElementById('estado-todos');
    afirmar(estado.hidden, 'nota de estado apareceu com cache corrompido');
});

/* ---------- Execução ---------- */
(async () => {
    let passaram = 0;
    const falhas = [];
    for (const { nome, fn } of testes) {
        try {
            await fn();
            passaram += 1;
            console.log(`PASS  ${nome}`);
        } catch (erro) {
            falhas.push({ nome, erro });
            console.log(`FAIL  ${nome}\n      ${erro.message}`);
        }
    }
    console.log(`\n${passaram}/${testes.length} testes passaram.`);
    if (falhas.length > 0) {
        console.log(`${falhas.length} falha(s).`);
        process.exit(1);
    }
})();
