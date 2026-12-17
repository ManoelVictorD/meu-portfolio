/* Estados de UI (A95/F75, 17/12/2026): carregando, vazio e erro
   testados de verdade no DOM real (jsdom), não só mencionados.
   - carregando (loading): enquanto o snapshot não resolve, as duas
     grades mostram "Carregando…" com role="status" (sem tela branca
     e sem layout shift de conteúdo já presente);
   - vazio (empty): busca sem resultado mostra a mensagem de vazio
     com a próxima ação implícita (limpar a busca) nas duas grades;
   - erro (error): snapshot indisponível e sem cache mostra nota
     honesta com link de recuperação, e os destaques mantêm o
     e-book (a vitrine nunca fica vazia nem quebra). */
'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { JSDOM, VirtualConsole } = require('jsdom');

const RAIZ = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
const fontes = ['js/dom.js', 'js/interacoes.js', 'script.js', 'js/terminal.js']
    .map((f) => fs.readFileSync(path.join(RAIZ, f), 'utf8'));

const REPO = {
    name: 'repo-exemplo', description: 'Exemplo.', language: 'Python',
    stargazers_count: 1, fork: false,
    html_url: 'https://github.com/ManoelVictorD/repo-exemplo',
    updated_at: '2026-01-01T10:00:00Z'
};

function montar(fetchImpl) {
    const erros = [];
    const vc = new VirtualConsole();
    vc.on('jsdomError', (e) => erros.push(e));
    vc.on('error', (e) => erros.push(e));
    const dom = new JSDOM(html, {
        url: 'http://localhost:8000/',
        runScripts: 'dangerously',
        pretendToBeVisual: true,
        virtualConsole: vc,
        beforeParse(window) {
            window.matchMedia = (q) => ({
                matches: false, media: String(q),
                addEventListener() {}, removeEventListener() {},
                addListener() {}, removeListener() {}
            });
            window.scrollTo = () => {};
            window.Element.prototype.scrollTo = function () {};
            window.Element.prototype.scrollIntoView = function () {};
            if (typeof window.requestAnimationFrame !== 'function') {
                window.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 16);
            }
            window.fetch = fetchImpl;
        }
    });
    for (const fonte of fontes) {
        const el = dom.window.document.createElement('script');
        el.textContent = fonte;
        dom.window.document.body.appendChild(el);
    }
    return { dom, window: dom.window, document: dom.window.document, erros };
}
const esperar = (ms = 120) => new Promise((r) => setTimeout(r, ms));
let passaram = 0;
async function teste(nome, fn) { await fn(); passaram++; console.log('PASS estados:', nome); }

(async () => {
    await teste('carregando: loading visível com role=status enquanto o snapshot não resolve', async () => {
        let resolver;
        const pendente = new Promise((r) => { resolver = r; });
        const { document, erros } = montar(() => pendente);
        const carregando = document.querySelectorAll('.estado-carregando');
        assert.strictEqual(carregando.length, 2, 'duas grades em estado carregando');
        for (const el of carregando) {
            assert(el.textContent.includes('Carregando'), 'texto de carregando ausente');
            assert.strictEqual(el.getAttribute('role'), 'status');
        }
        resolver({ ok: true, status: 200, json: async () => [REPO] });
        await esperar();
        assert.strictEqual(document.querySelectorAll('.estado-carregando').length, 0,
            'carregando some depois que os dados chegam');
        assert(document.querySelectorAll('#grade-todos .projeto-card').length >= 1);
        assert.strictEqual(erros.length, 0, erros.map(String).join(' | '));
    });

    await teste('vazio: busca sem resultado mostra empty state nas duas grades', async () => {
        const { document, window, erros } = montar(() =>
            Promise.resolve({ ok: true, status: 200, json: async () => [REPO] }));
        await esperar();
        const campo = document.getElementById('busca-projetos');
        campo.value = 'termo-que-nao-existe-xyz';
        campo.dispatchEvent(new window.Event('input', { bubbles: true }));
        const vazioDestaque = document.getElementById('vazio-destaque');
        const vazioTodos = document.getElementById('vazio-todos');
        assert.strictEqual(vazioDestaque.hidden, false, 'vazio dos destaques visível');
        assert.strictEqual(vazioTodos.hidden, false, 'vazio da lista visível');
        assert(vazioTodos.textContent.includes('Nenhum'), 'mensagem de vazio clara');
        campo.value = '';
        campo.dispatchEvent(new window.Event('input', { bubbles: true }));
        assert.strictEqual(vazioTodos.hidden, true, 'vazio some ao limpar a busca');
        assert.strictEqual(erros.length, 0, erros.map(String).join(' | '));
    });

    await teste('erro: snapshot indisponível mostra error state com recuperação, sem quebrar', async () => {
        const { document, erros } = montar(() => Promise.reject(new Error('rede fora (simulado)')));
        await esperar();
        const gradeDestaque = document.getElementById('grade-destaque');
        assert(gradeDestaque.textContent.includes('não puderam ser carregados'),
            'nota de erro honesta nos destaques');
        const link = gradeDestaque.querySelector('a[href="https://github.com/ManoelVictorD?tab=repositories"]');
        assert(link, 'erro oferece caminho de recuperação (link para os repositórios)');
        assert(gradeDestaque.querySelectorAll('.projeto-card').length >= 1,
            'e-book continua na vitrine mesmo com erro de dados');
        assert.strictEqual(erros.length, 0, erros.map(String).join(' | '));
    });

    console.log(passaram + '/' + passaram + ' testes de estados passaram.');
})().catch((e) => { console.error('FAIL estados:', e.message); process.exit(1); });
