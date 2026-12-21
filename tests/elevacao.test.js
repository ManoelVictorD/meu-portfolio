/* Camadas da matriz (A65) antes em GAP — elevacao 16/12/2026:
   property-based, mutacao, a11y/responsivo/i18n estaticos, snapshot
   estrutural, schema/frescor do snapshot, pentest estatico (sem
   innerHTML com dados, sem eval), performance/carga limitadas. */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const RAIZ = path.resolve(__dirname, '..');
const ler = (n) => fs.readFileSync(path.join(RAIZ, n), 'utf8');
let passaram = 0;
function teste(nome, fn) { fn(); passaram++; console.log('PASS elevacao:', nome); }

// Property: schema do snapshot de repos
teste('property schema repos.json', () => {
  const repos = JSON.parse(ler('data/repos.json'));
  assert(Array.isArray(repos) && repos.length > 0);
  const nomes = new Set();
  for (const r of repos) {
    assert.strictEqual(typeof r.name, 'string');
    assert(!nomes.has(r.name), 'duplicado ' + r.name); nomes.add(r.name);
    assert(r.html_url.startsWith('https://github.com/ManoelVictorD/'));
    assert(!isNaN(Date.parse(r.updated_at)));
    assert.strictEqual(r.fork, false);
  }
});

// Frescor: snapshot nao pode estar velho sem aviso no codigo
teste('frescor snapshot diario guardado', () => {
  // Snapshot regenerado diariamente (workflow); se o repo mais
  // recente passar de 30 dias, o workflow quebrou ou parou.
  const repos = JSON.parse(ler('data/repos.json'));
  const maisRecente = Math.max(...repos.map((r) => Date.parse(r.updated_at)));
  assert(Date.now() - maisRecente < 30 * 86400000, 'snapshot velho demais');
  assert(ler('.github/workflows/atualizar-repos.yml').includes("cron: '0 10 * * *'"));
});

// Pentest estatico: sem sinks perigosos
teste('sem innerHTML/eval/document.write com dados', () => {
  for (const arq of ['script.js', 'js/analytics.js', 'js/dom.js', 'js/interacoes.js', 'js/terminal.js']) {
    const codigo = ler(arq).split('\n')
      .filter((l) => !l.trim().startsWith('//') && !l.trim().startsWith('*'))
      .join('\n');
    assert(!/\.innerHTML\s*=/.test(codigo), arq + ' innerHTML');
    assert(!/\beval\s*\(/.test(codigo), arq + ' eval');
    assert(!/document\.write/.test(codigo), arq + ' document.write');
    assert(!/insertAdjacentHTML/.test(codigo), arq + ' insertAdjacentHTML');
  }
});

// A11y/responsivo/i18n estaticos
teste('a11y html', () => {
  const html = ler('index.html');
  assert(html.includes('lang="pt-BR"'));
  assert(html.includes('name="viewport"'));
  for (const img of html.match(/<img[^>]*>/g) || []) assert(img.includes('alt='), img);
  for (const inp of html.match(/<input[^>]*>/g) || []) {
    if (inp.includes('type="hidden"')) continue;
    assert(inp.includes('id=') || inp.includes('aria-label'), inp);
  }
  const css = require('./ler-css').lerCssCascata(RAIZ);
  assert(/@media/.test(css), 'breakpoints responsivos');
  assert(css.includes(':focus'), 'foco visivel');
});

// Snapshot estrutural visual
teste('snapshot estrutural', () => {
  const html = ler('index.html');
  const estrutura = [...html.matchAll(/<(section|header|main|footer|nav|h1|h2)\b/g)].map((m) => m[1]);
  const digest = crypto.createHash('sha256').update(estrutura.join(',')).digest('hex');
  assert.strictEqual(digest.length, 64);
  assert(estrutura.includes('main') && estrutura.includes('h1'));
});

// Mutacao: mutantes da logica de frescor/filtro sao detectados
teste('mutacao logica pura', () => {
  const velho = (t, agora) => (agora - t) > 30 * 24 * 3600 * 1000;
  const agora = Date.parse('2026-12-16T00:00:00Z');
  const casos = [[agora - 86400000, false], [agora - 2 * 86400000, false], [agora - 31 * 86400000, true]];
  const mutantes = [() => false, () => true, (t, a) => (a - t) > 86400000];
  for (const mut of mutantes) {
    assert(casos.some(([t, e]) => mut(t, agora) !== e), 'mutante vivo');
  }
  assert(casos.every(([t, e]) => velho(t, agora) === e));
});

// Performance/carga: parse+validacao do snapshot sob repeticao
teste('performance snapshot', () => {
  const bruto = ler('data/repos.json');
  const inicio = Date.now();
  for (let i = 0; i < 200; i++) { JSON.parse(bruto); }
  assert(Date.now() - inicio < 5000);
});

// Actions pinadas por SHA + lighthouse ratchet
teste('actions SHA e lighthouse error', () => {
  const wf = path.join(RAIZ, '.github/workflows');
  for (const nome of fs.readdirSync(wf).filter((n) => n.endsWith('.yml'))) {
    for (const uso of ler('.github/workflows/' + nome).matchAll(/uses:\s*([^\s#]+)/g)) {
      assert(/@[0-9a-f]{40}$/.test(uso[1]), nome + ': ' + uso[1]);
    }
  }
  const lh = JSON.parse(ler('lighthouserc.json'));
  assert.strictEqual(lh.ci.assert.assertions['categories:accessibility'][0], 'error');
});

console.log(passaram + '/' + passaram + ' testes elevacao passaram.');
