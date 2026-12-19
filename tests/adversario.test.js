/* ============================================================
   Teste adversário — meu-portfolio (jsdom)
   A21, baseline v2.3. O adversário aqui é o DADO: a lista de
   repositórios vem do snapshot local data/repos.json (gerado da
   API pública do GitHub — qualquer pessoa pode criar um repo com
   nome/descrição/URL hostis, e o conteúdo vai parar no snapshot)
   e do localStorage
   (qualquer script na origem — ou o próprio usuário — pode gravar
   um cache envenenado). Cada vetor prova que o dado hostil vira
   TEXTO na página, nunca HTML executável, e que o cache envenenado
   não derruba nem sequestra a renderização.

   Uso: node tests/adversario.test.js (incluído em `npm test`)
   ============================================================ */
'use strict';

const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

const RAIZ = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
const scriptJs = fs.readFileSync(path.join(RAIZ, 'script.js'), 'utf8');
const domJs = fs.readFileSync(path.join(RAIZ, 'js', 'dom.js'), 'utf8');
const interacoesJs = fs.readFileSync(path.join(RAIZ, 'js', 'interacoes.js'), 'utf8');
const terminalJs = fs.readFileSync(path.join(RAIZ, 'js', 'terminal.js'), 'utf8');

/* Monta o DOM com o script.js real. `reposSnapshot` é o payload que
   o snapshot (simulado) devolve; `falhaDados` simula o snapshot fora
   do ar; `cacheRepos` semeia o localStorage antes do script rodar. */
function montar({ reposSnapshot = [], falhaDados = false, cacheRepos } = {}) {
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
            window.matchMedia = (query) => ({
                matches: String(query).includes('pointer: fine'),
                media: String(query),
                addEventListener() {},
                removeEventListener() {},
                addListener() {},
                removeListener() {}
            });
            window.scrollTo = () => {};
            window.Element.prototype.scrollTo = function () {};
            window.Element.prototype.scrollIntoView = function () {};
            if (typeof window.requestAnimationFrame !== 'function') {
                window.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 16);
            }
            window.fetch = (url) => {
                const alvo = String(url);
                chamadasFetch.push(alvo);
                if (alvo.includes('data/repos.json')) {
                    if (falhaDados) {
                        return Promise.reject(new Error('Snapshot indisponível (simulado)'));
                    }
                    return Promise.resolve({
                        ok: true,
                        status: 200,
                        json: async () => reposSnapshot
                    });
                }
                return Promise.reject(new Error('fetch não mockado: ' + alvo));
            };
        }
    });

    if (cacheRepos !== undefined) {
        dom.window.localStorage.setItem('portfolio:repos:v1', cacheRepos);
    }
    for (const fonte of [domJs, interacoesJs, scriptJs, terminalJs]) {
        const scriptEl = dom.window.document.createElement('script');
        scriptEl.textContent = fonte;
        dom.window.document.body.appendChild(scriptEl);
    }

    return { dom, window: dom.window, document: dom.window.document, erros, chamadasFetch };
}

const esperar = (ms = 100) => new Promise((resolve) => setTimeout(resolve, ms));

function nomesCards(document, seletorGrade) {
    const grade = document.querySelector(seletorGrade);
    if (!grade) return [];
    return Array.from(grade.querySelectorAll('.projeto-card h3')).map((h3) => h3.textContent);
}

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
   XSS via dados do snapshot: payload vira texto, nunca elemento
   ============================================================ */

const REPO_XSS = {
    name: '<img src=x onerror=alert(1)>',
    description: '<script>alert(1)</script> e <svg onload=alert(2)>',
    language: '<svg onload=alert(3)>',
    stargazers_count: 5,
    fork: false,
    html_url: 'https://github.com/ManoelVictorD/repo-xss',
    updated_at: '2026-01-02T10:00:00Z'
};

teste('snapshot hostil: payload XSS no nome/descrição/linguagem vira texto literal', async () => {
    const { document, erros } = montar({ reposSnapshot: [REPO_XSS] });
    await esperar();
    const cards = document.querySelectorAll('#grade-todos .projeto-card');
    afirmar(cards.length === 1, `esperava 1 card, achei ${cards.length}`);
    afirmar(cards[0].querySelector('h3').textContent === REPO_XSS.name, 'nome do repo não aparece literal');
    afirmar(cards[0].textContent.includes('<script>alert(1)</script>'), 'descrição não aparece literal');
    afirmar(cards[0].textContent.includes('<svg onload=alert(3)>'), 'linguagem não aparece literal');
    // Nenhum elemento hostil foi criado: o HTML traz 6 <script>
    // (JSON-LD, analytics, dom, interacoes, script.js, terminal) e o
    // teste injeta os 4 arquivos reais — 10 no total. Um 11º seria o
    // payload executando.
    afirmar(document.querySelectorAll('script').length === 11, `scripts no DOM: ${document.querySelectorAll('script').length} (esperava 11, com frame-buster)`);
    const scriptsComPayload = Array.from(document.querySelectorAll('script')).filter((s) => s.textContent.includes('alert(1)'));
    afirmar(scriptsComPayload.length === 0, 'o payload aparece dentro de um <script>');
    afirmar(!cards[0].querySelector('img'), 'um <img> foi criado pelo payload');
    afirmar(!cards[0].querySelector('svg:not(.icone)'), 'um <svg> hostil foi criado pelo payload');
    // O HTML serializado escapa o payload (nunca o deixa como marcação).
    const htmlGrade = document.querySelector('#grade-todos').innerHTML;
    afirmar(htmlGrade.includes('&lt;script&gt;'), 'o HTML da grade não escapa <script>');
    afirmar(!htmlGrade.includes('<script>alert'), 'payload <script> aparece como marcação no HTML');
    afirmar(erros.length === 0, `erros de JS: ${erros.map(String).join(' | ')}`);
});

teste('snapshot hostil: o mesmo payload nos destaques também vira texto', async () => {
    const { document } = montar({ reposSnapshot: [REPO_XSS] });
    await esperar();
    const cards = document.querySelectorAll('#grade-destaque .projeto-card');
    // Destaques = repo do snapshot + e-book fixo.
    afirmar(cards.length === 2, `esperava 2 cards em destaque, achei ${cards.length}`);
    afirmar(cards[0].querySelector('h3').textContent === REPO_XSS.name, 'nome hostil não aparece literal no destaque');
    afirmar(!cards[0].querySelector('img'), 'um <img> foi criado pelo payload no destaque');
});

/* ============================================================
   URLs hostis no html_url: só https:// passa; o resto cai no
   fallback (perfil) — e qualquer https leva target _blank +
   rel noopener (anti-tabnabbing).
   ============================================================ */

teste('snapshot hostil: javascript:/data:/protocol-relative viram link do perfil', async () => {
    const hostis = [
        'javascript:alert(1)',
        'JaVaScRiPt:alert(1)',
        'data:text/html,<script>alert(1)</script>',
        '//evil.com/x',
        'HTTP://evil.com/x',
        'HTTPS://evil.com/x',
        'https:evil.com',
        '',
        null,
        12345
    ];
    const repos = hostis.map((url, i) => ({
        name: 'repo-' + i,
        description: 'd',
        language: 'Python',
        stargazers_count: 0,
        fork: false,
        html_url: url,
        updated_at: '2026-01-0' + (i + 1) + 'T10:00:00Z'
    }));
    const { document } = montar({ reposSnapshot: repos });
    await esperar();
    const links = document.querySelectorAll('#grade-todos .projeto-link');
    afirmar(links.length === hostis.length, `esperava ${hostis.length} links, achei ${links.length}`);
    links.forEach((link, i) => {
        afirmar(
            link.getAttribute('href') === 'https://github.com/ManoelVictorD',
            `URL hostil ${JSON.stringify(hostis[i])} não caiu no fallback: ${link.getAttribute('href')}`
        );
        afirmar(link.getAttribute('target') === '_blank' && link.getAttribute('rel') === 'noopener', 'link sem target _blank + rel noopener');
    });
});

teste('snapshot hostil: https:// fora da allowlist cai no fallback', async () => {
    const { document } = montar({ reposSnapshot: [{
        name: 'repo-externo', description: 'd', language: 'Python',
        stargazers_count: 0, fork: false,
        html_url: 'https://evil.com/phishing', updated_at: '2026-01-02T10:00:00Z'
    }, {
        name: 'repo-credencial', description: 'd', language: 'Python',
        stargazers_count: 0, fork: false,
        html_url: 'https://github.com@evil.com/phishing', updated_at: '2026-01-02T10:00:00Z'
    }] });
    await esperar();
    const links = document.querySelectorAll('#grade-todos .projeto-link');
    // urlSegura tem allowlist de host (github.com/hotm.art) e recusa
    // credencial embutida — auditoria 12/12.
    links.forEach((link) => {
        afirmar(link.getAttribute('href') === 'https://github.com/ManoelVictorD',
            `host fora da allowlist não caiu no fallback: ${link.getAttribute('href')}`);
        afirmar(link.getAttribute('rel') === 'noopener', 'link sem rel noopener');
    });
});

/* ============================================================
   Tipos hostis nos campos do snapshot: nada derruba a renderização
   ============================================================ */

teste('snapshot hostil: campos com tipos errados não quebram a grade', async () => {
    const repos = [
        { name: 12345, description: { a: 1 }, language: ['Python'], stargazers_count: '99', fork: false, html_url: 'https://github.com/ManoelVictorD/r1', updated_at: 'não-é-data' },
        { name: null, description: 0, language: null, stargazers_count: -3, fork: false, html_url: 'https://github.com/ManoelVictorD/r2', updated_at: null },
        null,
        42,
        'texto',
        { name: 'repo-valido', description: 'ok', language: 'Python', stargazers_count: 1, fork: false, html_url: 'https://github.com/ManoelVictorD/r3', updated_at: '2026-01-03T10:00:00Z' }
    ];
    const { document, erros } = montar({ reposSnapshot: repos });
    await esperar();
    const nomes = nomesCards(document, '#grade-todos');
    afirmar(nomes.includes('repo-valido'), `repo válido sumiu com os hostis: ${nomes.join(', ')}`);
    afirmar(nomes.includes('12345'), 'nome numérico não renderizou como texto');
    afirmar(nomes.includes('Repositório'), 'nome null não virou o texto padrão');
    afirmar(erros.length === 0, `erros de JS com tipos hostis: ${erros.map(String).join(' | ')}`);
});

teste('snapshot hostil: fork como string "false" é filtrado (truthy) — documentado', async () => {
    const { document } = montar({ reposSnapshot: [{
        name: 'repo-string-fork', description: 'd', language: 'Python',
        stargazers_count: 0, fork: 'false', html_url: 'https://github.com/ManoelVictorD/r', updated_at: '2026-01-02T10:00:00Z'
    }] });
    await esperar();
    afirmar(!nomesCards(document, '#grade-todos').includes('repo-string-fork'), 'fork "false" (string) apareceu na lista — o filtro usa truthiness, não === true');
});

teste('snapshot hostil: string gigante (100k chars) renderiza sem travar', async () => {
    const gigante = 'A'.repeat(100_000);
    const { document, erros } = montar({ reposSnapshot: [{
        name: gigante, description: gigante, language: 'Python',
        stargazers_count: 0, fork: false, html_url: 'https://github.com/ManoelVictorD/r', updated_at: '2026-01-02T10:00:00Z'
    }] });
    await esperar();
    const nomes = nomesCards(document, '#grade-todos');
    afirmar(nomes.length === 1 && nomes[0].length === 100_000, 'string gigante não renderizou inteira');
    afirmar(erros.length === 0, `erros de JS com string gigante: ${erros.map(String).join(' | ')}`);
});

/* ============================================================
   Cache envenenado (localStorage): validação de forma, sem
   prototype pollution, sem execução, sem travar a página
   ============================================================ */

function cacheValido(repos, salvoEm = Date.now()) {
    return JSON.stringify({ salvoEm, repos });
}

teste('cache hostil: __proto__ no repo não polui Object.prototype', async () => {
    const envenenado = JSON.parse(cacheValido([{
        name: 'repo-ok', description: 'd', language: 'Python',
        stargazers_count: 0, fork: false,
        html_url: 'https://github.com/ManoelVictorD/r', updated_at: '2026-01-02T10:00:00Z'
    }]));
    envenenado.repos[0].__proto__ = { poluido: true };
    const { document, window, erros } = montar({ cacheRepos: JSON.stringify(envenenado) });
    await esperar();
    afirmar(window.Object.prototype.poluido === undefined, 'Object.prototype foi poluído pelo cache!');
    afirmar({}.poluido === undefined, 'Object.prototype foi poluído (cheque global)');
    afirmar(nomesCards(document, '#grade-todos').includes('repo-ok'), 'repo do cache não renderizou');
    afirmar(erros.length === 0, `erros de JS com __proto__: ${erros.map(String).join(' | ')}`);
});

teste('cache hostil: repos não-array é ignorado e o snapshot é usado', async () => {
    const { document, chamadasFetch } = montar({
        reposSnapshot: [{ name: 'repo-snapshot', description: 'd', language: 'Python', stargazers_count: 0, fork: false, html_url: 'https://github.com/ManoelVictorD/r', updated_at: '2026-01-02T10:00:00Z' }],
        cacheRepos: JSON.stringify({ salvoEm: Date.now(), repos: 'não-é-array' })
    });
    await esperar();
    afirmar(chamadasFetch.some((u) => String(u).includes('data/repos.json')), 'snapshot não foi buscado com repos não-array no cache');
    afirmar(nomesCards(document, '#grade-todos').includes('repo-snapshot'), 'repo do snapshot não renderizou');
});

teste('cache hostil: salvoEm com tipo errado é ignorado e o snapshot é usado', async () => {
    const { document, chamadasFetch } = montar({
        reposSnapshot: [{ name: 'repo-snapshot', description: 'd', language: 'Python', stargazers_count: 0, fork: false, html_url: 'https://github.com/ManoelVictorD/r', updated_at: '2026-01-02T10:00:00Z' }],
        cacheRepos: JSON.stringify({ salvoEm: 'agora', repos: [] })
    });
    await esperar();
    afirmar(chamadasFetch.some((u) => String(u).includes('data/repos.json')), 'snapshot não foi buscado com salvoEm inválido');
    afirmar(nomesCards(document, '#grade-todos').includes('repo-snapshot'), 'repo do snapshot não renderizou');
});

teste('cache hostil: entradas null/número/texto no cache fresco não quebram nada', async () => {
    const { document, erros, chamadasFetch } = montar({
        cacheRepos: cacheValido([
            null, 42, 'texto',
            { name: 'repo-cache', description: 'd', language: 'Python', stargazers_count: 0, fork: false, html_url: 'https://github.com/ManoelVictorD/r', updated_at: '2026-01-02T10:00:00Z' }
        ])
    });
    await esperar();
    afirmar(nomesCards(document, '#grade-todos').includes('repo-cache'), 'repo válido do cache não renderizou');
    afirmar(!chamadasFetch.some((u) => String(u).includes('data/repos.json')), 'cache fresco não deveria buscar o snapshot');
    afirmar(erros.length === 0, `erros de JS com entradas hostis no cache: ${erros.map(String).join(' | ')}`);
});

teste('cache hostil: cache expirado com XSS + snapshot fora renderiza como texto + aviso', async () => {
    const seteHorasAtras = Date.now() - 7 * 60 * 60 * 1000;
    const { document, erros } = montar({
        falhaDados: true,
        cacheRepos: cacheValido([REPO_XSS], seteHorasAtras)
    });
    await esperar();
    const cards = document.querySelectorAll('#grade-todos .projeto-card');
    afirmar(cards.length === 1, 'cache expirado não foi usado com o snapshot fora');
    afirmar(cards[0].querySelector('h3').textContent === REPO_XSS.name, 'payload do cache expirado não virou texto');
    afirmar(!cards[0].querySelector('img'), 'um <img> foi criado pelo payload do cache');
    const estado = document.getElementById('estado-todos');
    afirmar(!estado.hidden && estado.textContent.includes('cópia em cache'), 'aviso de cópia em cache não apareceu');
    afirmar(erros.length === 0, `erros de JS com cache expirado hostil: ${erros.map(String).join(' | ')}`);
});

/* ============================================================
   Busca: texto hostil digitado só filtra — nunca executa
   ============================================================ */

teste('busca hostil: digitar <script> no campo só filtra, sem executar nada', async () => {
    const { document, window, erros } = montar({ reposSnapshot: [{
        name: 'TalentPulseAI', description: 'Dashboard', language: 'Python',
        stargazers_count: 1, fork: false, html_url: 'https://github.com/ManoelVictorD/r', updated_at: '2026-01-02T10:00:00Z'
    }] });
    await esperar();
    const campo = document.getElementById('busca-projetos');
    const scriptsAntes = document.querySelectorAll('script').length;
    campo.value = '<script>alert(1)</script>';
    campo.dispatchEvent(new window.Event('input', { bubbles: true }));
    await esperar(50);
    afirmar(document.querySelectorAll('script').length === scriptsAntes, 'um <script> extra foi criado pela busca');
    afirmar(erros.length === 0, `erros de JS na busca hostil: ${erros.map(String).join(' | ')}`);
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
