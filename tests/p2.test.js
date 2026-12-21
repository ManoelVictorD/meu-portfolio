/* ============================================================
   Testes P2 — meu-portfolio (jsdom + checagens estáticas)
   Criado em 2026-12-05 (P2 do arsenal): cobre o que o P2
   adicionou — tokens.css compartilhado (unificação com o
   site-lafaiat), normalização dos ícones Lucide para o
   lucide-static 0.469.0 exato e o carregador de analytics
   (Plausible/Umami) com flag desligada por padrão.

   Uso: npm test (roda junto com tests/dom.test.js e tests/p1.test.js)
   ============================================================ */
'use strict';

const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const RAIZ = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
const { lerCssCascata } = require('./ler-css');
const css = lerCssCascata(RAIZ);
const scriptJs = fs.readFileSync(path.join(RAIZ, 'js', 'dom.js'), 'utf8'); // ícones Lucide vivem em js/dom.js desde a divisão do monolito (17/12/2026)
const tokensCss = fs.readFileSync(path.join(RAIZ, 'css', 'tokens.css'), 'utf8');
const analyticsJs = require(path.join(RAIZ, 'js', 'analytics.js'));
const docsAnalytics = fs.readFileSync(path.join(RAIZ, 'docs', 'analytics.md'), 'utf8');

const testes = [];
function teste(nome, fn) {
    testes.push({ nome, fn });
}
function afirmar(condicao, mensagem) {
    if (!condicao) {
        throw new Error(mensagem || 'afirmação falhou');
    }
}

/* URLs presentes num texto, parseadas (host + caminho exatos).
   Segurança (CodeQL js/incomplete-url-substring-sanitization,
   2026-12-06): afirmar que o texto "contém" a URL por substring
   aceita o host em qualquer posição da string; o certo é extrair
   as URLs do texto e comparar hostname + pathname de cada uma. */
function urlsDe(texto) {
    return [...String(texto).matchAll(/https?:\/\/[^\s<>\])}]+/g)]
        .map((m) => {
            try {
                return new URL(m[0]);
            } catch {
                return null;
            }
        })
        .filter(Boolean);
}
function contemUrl(texto, host, caminho) {
    return urlsDe(texto).some((u) => u.hostname === host && u.pathname === caminho);
}

/* ============================================================
   tokens.css compartilhado (P2, item 1)
   ============================================================ */

teste('tokens: identidade própria do portfólio, distinta da paleta Armadaine (A92)', () => {
    afirmar(tokensCss.includes('identidade PRÓPRIA'), 'tokens.css sem o marcador de identidade própria');
    afirmar(tokensCss.includes(':root'), 'tokens.css sem :root');
    const ui = (html + css + tokensCss).toLowerCase();
    const paletaArmadaine = ['#0a1628', '#00d4b8', '#ffb020'].every((c) => ui.includes(c));
    afirmar(!paletaArmadaine, 'paleta Armadaine completa ainda presente na UI');
});

teste('tokens: identidade própria travada (navy/teal/amber próprios, Montserrat/Inter)', () => {
    for (const token of ['--navy: #0B1D2E', '--teal: #2BD9BE', '--amber: #F5B544',
        '--font-head: "Montserrat"', '--font-body: "Inter"']) {
        afirmar(tokensCss.includes(token), `token ausente em tokens.css: ${token}`);
    }
});

teste('tokens: escala de raio — valores antigos preservados, sem --radius único', () => {
    afirmar(tokensCss.includes('--radius-md: 10px'), 'tokens.css sem --radius-md: 10px (valor antigo do lafaiat)');
    afirmar(tokensCss.includes('--radius-lg: 14px'), 'tokens.css sem --radius-lg: 14px (valor antigo do portfólio)');
    afirmar(tokensCss.includes('--radius-sm: 8px'), 'tokens.css sem --radius-sm: 8px');
    afirmar(tokensCss.includes('--radius-full: 999px'), 'tokens.css sem --radius-full: 999px');
    afirmar(!/--radius:\s*\d/.test(tokensCss), 'tokens.css ainda define o --radius único (colidia entre os sites)');
    const usosLg = (css.match(/var\(--radius-lg\)/g) || []).length;
    afirmar(usosLg === 4, `style.css deveria usar var(--radius-lg) 4 vezes, usa ${usosLg}`);
    afirmar(!/var\(--radius\)/.test(css), 'style.css ainda usa var(--radius) sem sufixo');
});

teste('tokens: escala de espaçamento definida (base 4px)', () => {
    for (const token of ['--space-1: 4px', '--space-2: 8px', '--space-3: 12px',
        '--space-4: 16px', '--space-5: 24px', '--space-6: 32px',
        '--space-7: 48px', '--space-8: 64px']) {
        afirmar(tokensCss.includes(token), `token ausente em tokens.css: ${token}`);
    }
});

teste('tokens: toda variável usada por style.css é definida em tokens.css', () => {
    // Toda variável usada por style.css existe no tokens.css (ou é --radius-lg/md).
    const usados = new Set([...css.matchAll(/var\(--([a-z0-9-]+)\)/g)].map((m) => m[1]));
    for (const nome of usados) {
        afirmar(tokensCss.includes(`--${nome}:`), `style.css usa --${nome}, mas tokens.css não o define`);
    }
});

/* ============================================================
   Lucide 0.469.0 exato (P2, item 2 — normalização do P1)
   ============================================================ */

teste('lucide: menu/terminal/busca/e-mail com a geometria exata do lucide-static 0.469.0', () => {
    const dom = new JSDOM(html);
    const document = dom.window.document;
    const menu = document.querySelector('.icone-menu');
    afirmar(menu, 'svg .icone-menu ausente');
    const linhas = menu.querySelectorAll('line');
    afirmar(linhas.length === 3, `menu deveria ter 3 <line>, tem ${linhas.length}`);
    const ys = [...linhas].map((l) => l.getAttribute('y1')).sort();
    afirmar(ys.join(',') === '12,18,6', `menu com linhas em y=${ys.join(',')} (0.469.0 usa 6/12/18)`);
    afirmar(menu.querySelectorAll('path').length === 0, 'menu ainda tem <path> da geometria antiga');
    const terminal = document.querySelector('.terminal-abrir svg.icone');
    afirmar(terminal, 'svg do botão do terminal ausente');
    afirmar(terminal.querySelector('polyline'), 'terminal sem <polyline> (0.469.0)');
    afirmar(terminal.querySelector('line'), 'terminal sem <line> (0.469.0)');
    afirmar(terminal.querySelectorAll('path').length === 0, 'terminal ainda tem <path> da geometria antiga');
    const busca = document.querySelector('#busca-projetos').closest('div').querySelector('svg.icone');
    afirmar(busca, 'svg da busca ausente');
    const caminhoBusca = busca.querySelector('path');
    afirmar(caminhoBusca && caminhoBusca.getAttribute('d') === 'm21 21-4.3-4.3',
        'busca com path arredondado antigo (4.34); 0.469.0 usa 4.3');
    const email = document.querySelector('.contato-icone svg.icone');
    afirmar(email, 'svg do e-mail ausente');
    const caminhoEmail = email.querySelector('path');
    afirmar(caminhoEmail && caminhoEmail.getAttribute('d') === 'm22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7',
        'e-mail com path arredondado antigo; 0.469.0 usa 8.97/1.94');
});

teste('lucide: estrela do js/dom.js com o path exato do lucide-static 0.469.0', () => {
    afirmar(scriptJs.includes('2.123 2.123'), 'script.js: estrela sem o 2.123 do lucide 0.469.0');
    afirmar(!/a2\.12 2\.12/.test(scriptJs), 'script.js: estrela ainda com o 2.12 arredondado antigo');
});

/* ============================================================
   Analytics com flag (P2, item 3)
   ============================================================ */

teste('analytics: desligado por padrão — init não injeta nada', () => {
    afirmar(analyticsJs.CONFIG.enabled === false, 'CONFIG.enabled não é false por padrão');
    afirmar(analyticsJs.scriptAttributes(analyticsJs.CONFIG) === null,
        'config padrão deveria devolver null em scriptAttributes');
    const dom = new JSDOM('<!DOCTYPE html><html><head></head><body></body></html>');
    const document = dom.window.document;
    afirmar(analyticsJs.init(document, analyticsJs.CONFIG) === false,
        'init com a config padrão deveria devolver false');
    afirmar(document.querySelectorAll('script').length === 0,
        'init com a config padrão injetou um script');
});

teste('analytics: Plausible válido injeta script com data-domain', () => {
    const dom = new JSDOM('<!DOCTYPE html><html><head></head><body></body></html>');
    const document = dom.window.document;
    const cfg = {
        enabled: true,
        provider: 'plausible',
        scriptUrl: 'https://analytics.exemplo.com/js/script.js',
        siteId: 'manoelvictord.github.io'
    };
    afirmar(analyticsJs.init(document, cfg) === true, 'init com config Plausible válida deveria devolver true');
    const script = document.querySelector('script[src="https://analytics.exemplo.com/js/script.js"]');
    afirmar(script, 'script do Plausible não foi injetado');
    afirmar(script.getAttribute('data-domain') === 'manoelvictord.github.io',
        'script do Plausible sem data-domain correto');
    afirmar(!script.hasAttribute('data-website-id'), 'script do Plausible não deveria ter data-website-id');
});

teste('analytics: Umami válido injeta script com data-website-id', () => {
    const dom = new JSDOM('<!DOCTYPE html><html><head></head><body></body></html>');
    const document = dom.window.document;
    const cfg = {
        enabled: true,
        provider: 'umami',
        scriptUrl: 'https://analytics.exemplo.com/script.js',
        siteId: '123e4567-e89b-12d3-a456-426614174000'
    };
    afirmar(analyticsJs.init(document, cfg) === true, 'init com config Umami válida deveria devolver true');
    const script = document.querySelector('script[src="https://analytics.exemplo.com/script.js"]');
    afirmar(script, 'script do Umami não foi injetado');
    afirmar(script.getAttribute('data-website-id') === '123e4567-e89b-12d3-a456-426614174000',
        'script do Umami sem data-website-id correto');
    afirmar(!script.hasAttribute('data-domain'), 'script do Umami não deveria ter data-domain');
});

teste('analytics: configs inválidas não injetam nada (nunca apontar para o nada)', () => {
    const invalidas = [
        { enabled: false, provider: 'plausible', scriptUrl: 'https://analytics.exemplo.com/js/script.js', siteId: 'x.com' },
        { enabled: true, provider: 'google-analytics', scriptUrl: 'https://analytics.exemplo.com/js/script.js', siteId: 'x.com' },
        { enabled: true, provider: 'plausible', scriptUrl: 'http://analytics.exemplo.com/js/script.js', siteId: 'x.com' },
        { enabled: true, provider: 'plausible', scriptUrl: 'javascript:alert(1)', siteId: 'x.com' },
        { enabled: true, provider: 'plausible', scriptUrl: 'https://analytics.exemplo.com/js/script.js', siteId: '' },
        { enabled: true, provider: 'plausible', scriptUrl: 'https://analytics.exemplo.com/js/script.js', siteId: 'com espaço' },
        { enabled: true, provider: 'umami', scriptUrl: '', siteId: '123e4567-e89b-12d3-a456-426614174000' },
        // credencial embutida na URL nunca (mutante vivo 17/12/2026)
        { enabled: true, provider: 'plausible', scriptUrl: (() => { const u = new URL('https://analytics.exemplo.com/js/script.js'); u.username = 'u'; u.password = 'p'; return u.href; })(), siteId: 'x.com' },
        null,
        undefined
    ];
    for (const cfg of invalidas) {
        afirmar(analyticsJs.isValidConfig(cfg) === false,
            `isValidConfig deveria ser false para ${JSON.stringify(cfg)}`);
        afirmar(analyticsJs.scriptAttributes(cfg) === null,
            `scriptAttributes deveria ser null para ${JSON.stringify(cfg)}`);
        const dom = new JSDOM('<!DOCTYPE html><html><head></head><body></body></html>');
        afirmar(analyticsJs.init(dom.window.document, cfg) === false,
            `init deveria devolver false para ${JSON.stringify(cfg)}`);
        afirmar(dom.window.document.querySelectorAll('script').length === 0,
            `init injetou script para config inválida ${JSON.stringify(cfg)}`);
    }
});

teste('analytics: index.html carrega o carregador e docs/analytics.md documenta a ativação', () => {
    afirmar(/<script src="js\/analytics\.js" defer><\/script>/.test(html),
        'index.html não carrega js/analytics.js com defer');
    afirmar(docsAnalytics.includes('desativado por padrão'), 'docs/analytics.md não registra o status desativado');
    afirmar(docsAnalytics.includes('Plausible') && docsAnalytics.includes('Umami'),
        'docs/analytics.md não cobre Plausible e Umami');
    afirmar(docsAnalytics.includes('Uptime Kuma'), 'docs/analytics.md não cobre o monitoramento de uptime');
    afirmar(contemUrl(docsAnalytics, 'plausible.io', '/self-hosted-web-analytics'),
        'docs/analytics.md sem o link do guia de self-hosting do Plausible');
    afirmar(contemUrl(docsAnalytics, 'docs.umami.is', '/docs'),
        'docs/analytics.md sem o link da documentação do Umami');
    afirmar(!docsAnalytics.includes('analytics.exemplo.com'),
        'docs/analytics.md aponta para um endpoint de exemplo como se existisse');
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
    console.log(`\n${passaram}/${testes.length} testes P2 passaram.`);
    if (falhas.length > 0) {
        console.log(`${falhas.length} falha(s).`);
        process.exit(1);
    }
})();
