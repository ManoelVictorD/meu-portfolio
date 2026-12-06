/* ============================================================
   Testes P1 — meu-portfolio (jsdom + checagens estáticas)
   Criado em 2026-12-05 (P1 do arsenal): cobre o que o P1
   adicionou — sitemap/robots/JSON-LD, foto WebP/srcset, fontes
   auto-hospedadas, tokens.css, ícones Lucide/Simple Icons
   inline e as checagens automatizáveis do checklist a11yproject.

   Uso: npm test (roda junto com tests/dom.test.js)
   ============================================================ */
'use strict';

const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

const RAIZ = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(RAIZ, 'style.css'), 'utf8');
const scriptJs = fs.readFileSync(path.join(RAIZ, 'script.js'), 'utf8');
const tokensCss = fs.readFileSync(path.join(RAIZ, 'css', 'tokens.css'), 'utf8');
const fontsCss = fs.readFileSync(path.join(RAIZ, 'css', 'fonts.css'), 'utf8');
const projectsJsonTexto = fs.readFileSync(path.join(RAIZ, 'projects.json'), 'utf8');

const MOCK_API_REPOS = [
    {
        name: 'TalentPulseAI',
        description: 'Dashboard interativo com Web Scraping e IA.',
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
    }
];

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

function montar() {
    const erros = [];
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
            window.Element.prototype.scrollIntoView = function () {};
            if (typeof window.requestAnimationFrame !== 'function') {
                window.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 16);
            }
            window.fetch = (url) => {
                const alvo = String(url);
                if (hostDe(alvo) === 'api.github.com') {
                    return Promise.resolve({
                        ok: true,
                        status: 200,
                        json: async () => MOCK_API_REPOS
                    });
                }
                if (alvo.includes('projects.json')) {
                    return Promise.resolve({
                        ok: true,
                        status: 200,
                        json: async () => JSON.parse(projectsJsonTexto)
                    });
                }
                return Promise.reject(new Error('fetch não mockado: ' + alvo));
            };
        }
    });

    const scriptEl = dom.window.document.createElement('script');
    scriptEl.textContent = scriptJs;
    dom.window.document.body.appendChild(scriptEl);

    return { dom, window: dom.window, document: dom.window.document, erros };
}

const esperar = (ms = 100) => new Promise((resolve) => setTimeout(resolve, ms));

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
   SEO — sitemap / robots / JSON-LD
   ============================================================ */

teste('seo: sitemap.xml existe e lista a URL canônica', () => {
    const sitemap = fs.readFileSync(path.join(RAIZ, 'sitemap.xml'), 'utf8');
    /* O sitemap tem um único <loc>: valida host + caminho da URL
       parseada, em vez de substring sobre o XML inteiro. */
    const loc = sitemap.match(/<loc>([^<]+)<\/loc>/);
    afirmar(loc, 'sitemap sem <loc>');
    const urlCanonica = new URL(loc[1].trim());
    afirmar(urlCanonica.hostname === 'manoelvictord.github.io'
        && urlCanonica.pathname === '/meu-portfolio/',
        `URL canônica errada no sitemap: ${loc[1].trim()}`);
    afirmar(sitemap.includes('<urlset'), 'sitemap sem <urlset>');
    afirmar(sitemap.trimStart().startsWith('<?xml'), 'sitemap não começa com declaração XML');
});

teste('seo: robots.txt existe e aponta para o sitemap', () => {
    const robots = fs.readFileSync(path.join(RAIZ, 'robots.txt'), 'utf8');
    afirmar(robots.includes('Sitemap: https://manoelvictord.github.io/meu-portfolio/sitemap.xml'), 'robots.txt sem linha Sitemap');
    afirmar(/User-agent: \*/.test(robots), 'robots.txt sem User-agent: *');
});

teste('seo: JSON-LD Person válido no <head>', () => {
    const { document } = montar();
    const script = document.querySelector('script[type="application/ld+json"]');
    afirmar(script, 'script JSON-LD ausente');
    const dados = JSON.parse(script.textContent);
    afirmar(dados['@type'] === 'Person', '@type não é Person');
    afirmar(dados.name === 'Manoel Victor Duarte', 'nome errado no JSON-LD');
    afirmar(dados.url === 'https://manoelvictord.github.io/meu-portfolio/', 'url errada no JSON-LD');
    /* sameAs: host + caminho do usuário, URL por URL parseada —
       substring sobre a lista inteira aceitaria o host em
       qualquer posição da string. */
    afirmar(Array.isArray(dados.sameAs), 'sameAs ausente ou não é lista');
    const urlsSameAs = dados.sameAs.map((u) => new URL(u));
    afirmar(urlsSameAs.some((u) => u.hostname === 'github.com' && u.pathname === '/ManoelVictorD'), 'sameAs sem GitHub');
    afirmar(urlsSameAs.some((u) => u.hostname === 'www.linkedin.com' && u.pathname === '/in/manoelvictorduarte/'), 'sameAs sem LinkedIn');
});

/* ============================================================
   Performance — foto WebP/srcset + fontes auto-hospedadas
   ============================================================ */

teste('foto: <img> usa srcset WebP com 400w/728w e JPG de fallback', () => {
    const { document } = montar();
    const img = document.querySelector('.sobre-foto img');
    afirmar(img, 'img da foto ausente');
    const srcset = img.getAttribute('srcset') || '';
    afirmar(srcset.includes('img/background-400.webp 400w'), 'srcset sem WebP 400w');
    afirmar(srcset.includes('img/background-728.webp 728w'), 'srcset sem WebP 728w');
    afirmar(img.getAttribute('src') === 'img/background.jpg', 'src (fallback JPG) ausente');
    afirmar(img.getAttribute('sizes'), 'sizes ausente');
    for (const arquivo of ['img/background-400.webp', 'img/background-728.webp']) {
        const caminho = path.join(RAIZ, arquivo);
        afirmar(fs.existsSync(caminho), `arquivo ausente: ${arquivo}`);
        const cabecalho = fs.readFileSync(caminho).subarray(8, 12).toString('ascii');
        afirmar(cabecalho === 'WEBP', `${arquivo} não é WebP válido`);
    }
});

teste('fontes: 7 @font-face com swap e arquivos woff2 presentes', () => {
    const faces = fontsCss.match(/@font-face/g) || [];
    afirmar(faces.length === 7, `esperava 7 @font-face, achei ${faces.length}`);
    const swaps = fontsCss.match(/font-display: swap;/g) || [];
    afirmar(swaps.length === 7, 'nem todo @font-face tem font-display: swap');
    for (const arquivo of [
        'montserrat-700.woff2', 'montserrat-800.woff2', 'montserrat-900.woff2',
        'inter-400.woff2', 'inter-500.woff2', 'inter-600.woff2', 'inter-700.woff2'
    ]) {
        const caminho = path.join(RAIZ, 'fonts', arquivo);
        afirmar(fs.existsSync(caminho), `fonte ausente: ${arquivo}`);
        const magico = fs.readFileSync(caminho).subarray(0, 4).toString('ascii');
        afirmar(magico === 'wOF2', `${arquivo} não é woff2`);
    }
});

teste('fontes: nenhuma dependência de fonte em runtime externo', () => {
    afirmar(!html.includes('fonts.googleapis.com') && !html.includes('fonts.gstatic.com'), 'index.html referencia Google Fonts');
    afirmar(!/@import\s+url\(['"]?https?:/.test(css), 'style.css tem @import externo');
    afirmar(!css.includes('fonts.googleapis.com') && !css.includes('fonts.gstatic.com'), 'style.css referencia Google Fonts');
    afirmar(!tokensCss.includes('fonts.googleapis.com') && !tokensCss.includes('fonts.gstatic.com'), 'tokens.css referencia Google Fonts');
});

/* ============================================================
   Design tokens + ícones
   ============================================================ */

teste('tokens: css/tokens.css tem :root com os tokens travados', () => {
    afirmar(tokensCss.includes(':root'), 'tokens.css sem :root');
    for (const token of ['--navy: #0A1628', '--teal: #00D4B8', '--amber: #FFB020', '--font-head', '--font-body', '--radius-lg: 14px']) { // P2: --radius virou escala (md 10px / lg 14px); o valor 14px continua travado
        afirmar(tokensCss.includes(token), `token ausente em tokens.css: ${token}`);
    }
    afirmar(!css.includes(':root'), 'style.css ainda define :root (tokens devem viver em css/tokens.css)');
    afirmar(css.includes('@import url("css/tokens.css")'), 'style.css não importa tokens.css');
    afirmar(css.includes('@import url("css/fonts.css")'), 'style.css não importa fonts.css');
});

teste('ícones: nenhum <i class="fa-"> restante; SVG inline no lugar', () => {
    afirmar(!/<i\s[^>]*fa-/.test(html), 'index.html ainda tem <i> Font Awesome');
    afirmar(!/fa-(solid|brands|bars|xmark|star|magnifying|arrow|envelope|terminal|chevron)/.test(scriptJs), 'script.js ainda referencia classes Font Awesome');
    afirmar(!/<link[^>]*font-awesome|cdnjs\.cloudflare\.com\/ajax\/libs\/font-awesome/.test(html), 'index.html ainda carrega Font Awesome por CDN');
    const { document } = montar();
    const svgs = document.querySelectorAll('svg.icone');
    afirmar(svgs.length >= 15, `esperava ao menos 15 SVGs .icone no HTML, achei ${svgs.length}`);
    document.querySelectorAll('svg.icone').forEach((svg) => {
        afirmar(svg.getAttribute('aria-hidden') === 'true', 'svg.icone sem aria-hidden="true"');
    });
});

teste('ícones: menu mobile alterna entre os dois SVGs (menu/X)', async () => {
    const { document } = montar();
    const toggle = document.querySelector('.menu-toggle');
    const iconeMenu = toggle.querySelector('.icone-menu');
    const iconeFechar = toggle.querySelector('.icone-fechar');
    afirmar(iconeMenu && iconeFechar, 'botão do menu sem os dois SVGs');
    afirmar(!iconeMenu.hasAttribute('hidden') && iconeFechar.hasAttribute('hidden'), 'estado inicial errado (menu visível, X oculto)');
    toggle.click();
    afirmar(iconeMenu.hasAttribute('hidden') && !iconeFechar.hasAttribute('hidden'), 'ao abrir, o X deve aparecer e o menu sumir');
    afirmar(toggle.getAttribute('aria-expanded') === 'true', 'aria-expanded não virou true');
    toggle.click();
    afirmar(!iconeMenu.hasAttribute('hidden') && iconeFechar.hasAttribute('hidden'), 'ao fechar, o menu deve voltar');
});

teste('ícones: cards renderizados usam SVG Lucide (seta e estrela)', async () => {
    const { document } = montar();
    await esperar();
    const linkDestaque = document.querySelector('#grade-destaque .projeto-link');
    afirmar(linkDestaque, 'link de destaque ausente');
    const seta = linkDestaque.querySelector('svg.icone');
    afirmar(seta, 'link de destaque sem SVG da seta');
    afirmar(seta.querySelectorAll('path').length === 2, 'seta arrow-up-right deve ter 2 paths');
    const cardRepo = document.querySelector('#grade-todos .projeto-card');
    afirmar(cardRepo, 'card de repo ausente');
    const estrela = cardRepo.querySelector('.projeto-estrelas svg.icone');
    afirmar(estrela, 'repo com estrelas sem SVG da estrela');
    afirmar(estrela.querySelectorAll('path').length === 1, 'estrela deve ter 1 path');
});

/* ============================================================
   Acessibilidade (checagens automatizáveis do a11yproject)
   ============================================================ */

teste('a11y: um único h1 e hierarquia de títulos sem saltos', () => {
    const { document } = montar();
    const h1s = document.querySelectorAll('h1');
    afirmar(h1s.length === 1, `esperava 1 h1, achei ${h1s.length}`);
    const niveis = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'))
        .map((h) => Number(h.tagName.slice(1)));
    for (let i = 1; i < niveis.length; i += 1) {
        afirmar(niveis[i] - niveis[i - 1] <= 1, `salto de título: h${niveis[i - 1]} → h${niveis[i]}`);
    }
});

teste('a11y: toda imagem tem alt não vazio; todo link tem nome acessível', () => {
    const { document } = montar();
    document.querySelectorAll('img').forEach((img) => {
        const alt = img.getAttribute('alt');
        afirmar(alt !== null && alt.trim() !== '', `img sem alt: ${img.getAttribute('src')}`);
    });
    document.querySelectorAll('a[href]').forEach((a) => {
        const nome = (a.getAttribute('aria-label') || a.textContent || '').trim();
        afirmar(nome !== '', `link sem nome acessível: ${a.getAttribute('href')}`);
    });
});

teste('a11y: skip link, lang pt-BR e terminal como dialog', () => {
    const { document } = montar();
    afirmar(document.documentElement.getAttribute('lang') === 'pt-BR', 'lang não é pt-BR');
    const skip = document.querySelector('.skip-link');
    afirmar(skip && skip.getAttribute('href') === '#conteudo', 'skip link ausente ou sem alvo #conteudo');
    afirmar(document.getElementById('conteudo'), 'alvo #conteudo do skip link ausente');
    const terminal = document.getElementById('terminal');
    afirmar(terminal.getAttribute('role') === 'dialog', 'terminal sem role="dialog"');
    afirmar(terminal.getAttribute('aria-modal') === 'true', 'terminal sem aria-modal="true"');
});

teste('a11y: links dentro de parágrafo são sublinhados (WCAG 1.4.1)', () => {
    afirmar(/p\s+a\s*\{[^}]*text-decoration:\s*underline/.test(css), 'style.css sem regra de sublinhado para links em parágrafo');
});

teste('a11y: ponto de linguagem não é só cor — o nome vem como texto', async () => {
    const { document } = montar();
    await esperar();
    const lang = document.querySelector('#grade-todos .projeto-linguagem');
    afirmar(lang, 'linha de linguagem ausente no card do repo');
    const ponto = lang.querySelector('.ponto-linguagem');
    afirmar(ponto && ponto.getAttribute('aria-hidden') === 'true', 'ponto de linguagem sem aria-hidden');
    afirmar(lang.textContent.includes('Python'), 'nome da linguagem não aparece como texto ao lado do ponto');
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
    console.log(`\n${passaram}/${testes.length} testes P1 passaram.`);
    if (falhas.length > 0) {
        console.log(`${falhas.length} falha(s).`);
        process.exit(1);
    }
})();
