'use strict';
/* Regressão (21/12/2026, auditoria quíntupla frente E3): o scan
   agendado do TruffleHog (histórico completo, run 50792101974)
   reprovou com 1 achado unverified de URI placeholder com userinfo
   em fixture antigo (verified=0, host de exemplo). O literal já
   tinha saído do HEAD; esta trava barra a reincidência: nenhuma URI
   com usuário e senha literais em um único literal nos arquivos de
   texto do site e dos testes (data/ gerado fica fora). Fixture novo
   monta em pedaços, nunca o literal inteiro. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const RAIZ = path.resolve(__dirname, '..');

// Padrão montado em pedaços para o próprio teste não conter o literal.
// Sem = ; & no userinfo para não confundir query string (ex.: fontes).
const URI_USERINFO_LITERAL = new RegExp(
  "[a-zA-Z][a-zA-Z0-9+.-]*:" + "//[^\\s\"'{}:;=&/]+:[^\\s\"'{}@;=&]+@",
);

const antigo = ['https:', '//usuario:senha@', 'analytics.exemplo.com/js/script.js'].join('');
assert.strictEqual(URI_USERINFO_LITERAL.test(antigo), true, 'padrão pega o literal antigo');
assert.strictEqual(
  URI_USERINFO_LITERAL.test('"https://" + "usuario:{}@analytics.exemplo.com"'),
  false,
  'padrão ignora o montado em pedaços',
);

const IGNORAR = new Set(['.git', 'node_modules', 'data', 'visual-baselines', 'fonts', 'img']);
const EXTENSOES = new Set(['.js', '.html', '.css', '.md', '.json', '.yml', '.yaml']);
const ofensores = [];
(function varrer(dir) {
  for (const entrada of fs.readdirSync(dir, { withFileTypes: true })) {
    const caminho = path.join(dir, entrada.name);
    if (entrada.isDirectory()) {
      if (!IGNORAR.has(entrada.name)) varrer(caminho);
    } else if (EXTENSOES.has(path.extname(entrada.name)) && entrada.name !== 'package-lock.json') {
      if (URI_USERINFO_LITERAL.test(fs.readFileSync(caminho, 'utf8'))) {
        ofensores.push(path.relative(RAIZ, caminho));
      }
    }
  }
})(RAIZ);

assert.deepStrictEqual(ofensores, [], 'URI com userinfo literal no HEAD: ' + ofensores.join(', '));
console.log('sem-uri-userinfo-literal: OK');
