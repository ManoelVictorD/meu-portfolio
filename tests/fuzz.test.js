/* Fuzz/property A46 (auditoria 14/12/2026, regressão A69):
   entradas não confiáveis = snapshot data/repos.json e cache
   localStorage. Gerador determinístico (semente fixa, sem dependência
   nova): 120 payloads aleatórios/mutados montados no jsdom com o
   script.js real. Invariantes: nenhum erro de JS, nenhum <script>
   além dos 5 conhecidos, nenhum elemento com handler inline criado
   pelo dado, links só https:// (ou fallback), cards limitados. */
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

// PRNG determinístico (mulberry32) — mesma corrida em todo CI.
let estado = 0xC0FFEE;
function rnd() {
  estado |= 0; estado = (estado + 0x6D2B79F5) | 0;
  let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const escolher = (arr) => arr[Math.floor(rnd() * arr.length)];
const TEXTOS = ['repo-ok', '<script>alert(1)</script>', '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(2)>', 'a'.repeat(5000), '', '日本語🎮', 'null', '__proto__',
  'javascript:alert(1)', 'https://github.com/ManoelVictorD/x', '//evil.example/x',
  'data:text/html;base64,PHNjcmlwdD4=', 'HTTPS://EVIL.EXAMPLE/', '\u0000\u001f'];
function valorAleatorio(profundidade) {
  const r = rnd();
  if (profundidade > 2 || r < 0.45) return escolher([...TEXTOS, null, true, 0, -1, 1e308, NaN]);
  if (r < 0.65) return Array.from({ length: Math.floor(rnd() * 4) }, () => valorAleatorio(profundidade + 1));
  const obj = {};
  for (const k of ['name', 'description', 'language', 'html_url', 'updated_at', 'fork', 'stargazers_count']) {
    if (rnd() < 0.8) obj[k] = valorAleatorio(profundidade + 1);
  }
  return obj;
}
function montar(reposSnapshot, cacheRepos) {
  const erros = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => erros.push(e));
  vc.on('error', (e) => erros.push(e));
  const dom = new JSDOM(html, {
    url: 'http://localhost:8000/', runScripts: 'dangerously',
    pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(window) {
      window.matchMedia = (q) => ({ matches: false, media: String(q),
        addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
      window.scrollTo = () => {};
      window.Element.prototype.scrollTo = function () {};
      window.Element.prototype.scrollIntoView = function () {};
      if (typeof window.requestAnimationFrame !== 'function') {
        window.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 16);
      }
      window.fetch = (url) => String(url).includes('data/repos.json')
        ? Promise.resolve({ ok: true, status: 200, json: async () => reposSnapshot })
        : Promise.reject(new Error('fetch não mockado'));
    }
  });
  if (cacheRepos !== undefined) dom.window.localStorage.setItem('portfolio:repos:v1', cacheRepos);
  for (const fonte of [domJs, interacoesJs, scriptJs, terminalJs]) {
    const el = dom.window.document.createElement('script');
    el.textContent = fonte;
    dom.window.document.body.appendChild(el);
  }
  return { dom, document: dom.window.document, erros };
}
const esperar = (ms = 30) => new Promise((r) => setTimeout(r, ms));
(async () => {
  let casos = 0;
  for (let i = 0; i < 120; i++) {
    const snapshot = rnd() < 0.15 ? valorAleatorio(0)
      : Array.from({ length: Math.floor(rnd() * 6) }, () => valorAleatorio(0));
    const cache = rnd() < 0.5 ? undefined
      : escolher(['{quebrado', JSON.stringify(valorAleatorio(0)),
          JSON.stringify({ salvoEm: escolher([Date.now(), -1, 'x', 1e308]), repos: snapshot })]);
    const { dom, document, erros } = montar(snapshot, cache);
    await esperar();
    casos++;
    const scripts = document.querySelectorAll('script').length;
    if (scripts !== 11) throw new Error(`caso ${i}: ${scripts} scripts (esperava 11: 7 do HTML, incluindo frame-buster, + 4 injetados, sem CDN)`);
    const handlers = document.querySelectorAll('[onerror],[onload],[onclick]').length;
    if (handlers !== 0) throw new Error(`caso ${i}: ${handlers} handlers inline criados pelo dado`);
    for (const a of document.querySelectorAll('#grade-todos a, #grade-destaque a')) {
      const href = a.getAttribute('href') || '';
      if (!href.startsWith('https://')) throw new Error(`caso ${i}: href não-https: ${href.slice(0, 60)}`);
    }
    const cards = document.querySelectorAll('.projeto-card').length;
    if (cards > 30) throw new Error(`caso ${i}: ${cards} cards sem limite`);
    if (erros.length) throw new Error(`caso ${i}: erros JS: ${erros.map(String).join(' | ').slice(0, 300)}`);
    dom.window.close();
  }
  console.log(`fuzz meu-portfolio: ${casos} casos, invariantes OK (A46)`);
})().catch((e) => { console.error('FUZZ FALHOU:', e.message); process.exit(1); });
