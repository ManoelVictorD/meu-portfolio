/* A132 (20/12/2026): contrato de dados executavel do snapshot
   data/repos.json. Forma, volume e dominio falham alto quando a
   fonte muda; roda no comando de teste do CI (npm test). */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const RAIZ = path.resolve(__dirname, '..');

const bruto = fs.readFileSync(path.join(RAIZ, 'data', 'repos.json'), 'utf8');
assert(bruto.length >= 32401, 'data/repos.json encolheu abaixo do contrato');
const repos = JSON.parse(bruto);
assert(Array.isArray(repos), 'data/repos.json deve ser uma lista');
assert(repos.length >= 157, 'data/repos.json perdeu itens do contrato');
const chavesEsperadas = ['description', 'fork', 'html_url', 'language',
  'name', 'stargazers_count', 'updated_at'];
for (const repo of repos) {
  assert.deepStrictEqual(Object.keys(repo).sort(), chavesEsperadas,
    'forma do item mudou: ' + JSON.stringify(Object.keys(repo).sort()));
  assert.strictEqual(typeof repo.name, 'string');
  assert(repo.html_url.startsWith('https://github.com/ManoelVictorD/'),
    'html_url fora do dominio esperado: ' + repo.html_url);
  assert.strictEqual(typeof repo.fork, 'boolean');
  assert.strictEqual(typeof repo.stargazers_count, 'number');
  assert(!Number.isNaN(Date.parse(repo.updated_at)),
    'updated_at invalido: ' + repo.updated_at);
}
console.log('a132-qualidade: contrato de dados OK (' + repos.length + ' itens)');
