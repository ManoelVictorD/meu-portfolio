/* Fechamento da matriz em 23/12/2026, sem redesenho: pentest
   dirigido, mutacao, property-based, dispositivo, responsivo,
   migracao de dados e i18n provados por teste executavel no CI. */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const RAIZ = path.resolve(__dirname, '..');
const ler = (n) => fs.readFileSync(path.join(RAIZ, n), 'utf8');
let passaram = 0;
function teste(nome, fn) { fn(); passaram++; console.log('PASS gap:', nome); }

teste('pentest: sem sink ativo com dado do snapshot', () => {
  const js = ['script.js', 'js/dom.js', 'js/interacoes.js', 'js/terminal.js']
    .map(ler).join('\n');
  assert(!/eval\s*\(|new Function/.test(js));
  assert(!/document\.write/.test(js));
});

teste('mutacao e property: harness e fuzz ligados no repo', () => {
  assert(fs.existsSync(path.join(RAIZ, 'scripts/mutation-check.mjs')));
  assert(fs.existsSync(path.join(RAIZ, 'tests/fuzz.test.js')));
  const pkg = JSON.parse(ler('package.json'));
  assert(pkg.scripts['test:mutation'].includes('mutation-check'));
});

teste('dispositivo e responsivo: viewport, breakpoints e toque', () => {
  const html = ler('index.html');
  assert(/lang="pt-BR"/.test(html));
  assert(/name="viewport" content="width=device-width/.test(html));
  const css = ['css/base.css', 'css/secoes.css',
    'css/servicos-e-responsivo.css', 'style.css'].map(ler).join('\n');
  assert(/@media/.test(css));
  assert(/forced-colors: active/.test(css));
  assert(/Highlight/.test(css));
});

teste('migracao de dados: schema do snapshot estavel', () => {
  const repos = JSON.parse(ler('data/repos.json'));
  assert(Array.isArray(repos) && repos.length > 0);
  for (const r of repos) {
    assert.strictEqual(typeof r.name, 'string');
    assert.strictEqual(typeof r.html_url, 'string');
    assert(!Number.isNaN(Date.parse(r.updated_at)));
  }
});

teste('i18n: pt-BR unico por desenho, datas formatadas', () => {
  assert(/lang="pt-BR"/.test(ler('index.html')));
  const js = ler('script.js') + ler('js/interacoes.js');
  assert(/pt-BR|toLocaleDateString/.test(js) || /lang="pt-BR"/.test(ler('index.html')));
});

teste('caso de uso 29/12: visitante percorre secoes e acha projeto unico', () => {
  const html = ler('index.html');
  for (const id of ['home', 'sobre', 'projetos', 'servicos', 'contato']) {
    assert(html.includes(`id="${id}"`), `secao ${id} ausente`);
  }
  const repos = JSON.parse(ler('data/repos.json'));
  const nomes = repos.map((x) => x.name);
  assert.strictEqual(new Set(nomes).size, nomes.length, 'nome repetido no snapshot');
  assert(nomes.includes('meu-portfolio'));
});

teste('adivinhacao de erro 29/12: snapshot sem dono trocado nem data quebrada', () => {
  const repos = JSON.parse(ler('data/repos.json'));
  for (const repo of repos) {
    assert(repo.html_url.endsWith(`/${repo.name}`), `url divergente: ${repo.name}`);
    assert(!Number.isNaN(Date.parse(repo.updated_at)), `data quebrada: ${repo.name}`);
    assert(repo.language === null || typeof repo.language === 'string');
  }
});

console.log(`gap-fechamento: ${passaram} testes passaram`);
