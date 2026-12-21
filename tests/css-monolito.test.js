'use strict';
/* ESP-17 (2026-12-21): nenhum CSS do portfolio passa de 800 linhas e
   a entrada style.css importa as fatias na ordem da cascata original.
   Regressao do monolito de 1.443 linhas fatiado nesta passada. */
const fs = require('fs');
const path = require('path');
const RAIZ = path.resolve(__dirname, '..');
let falhas = 0;
function ok(cond, msg) { if (!cond) { console.error('FALHOU:', msg); falhas++; } }

const arquivos = ['style.css', 'elevacao-a11y.css',
    ...fs.readdirSync(path.join(RAIZ, 'css')).filter((n) => n.endsWith('.css')).map((n) => 'css/' + n)];
for (const rel of arquivos) {
    const linhas = fs.readFileSync(path.join(RAIZ, rel), 'utf8').split('\n').length;
    ok(linhas <= 800, rel + ' tem ' + linhas + ' linhas (teto 800)');
}
const entrada = fs.readFileSync(path.join(RAIZ, 'style.css'), 'utf8');
const ordem = [...entrada.matchAll(/@import url\("(css\/[^"]+)"\);/g)].map((m) => m[1]);
const esperada = ['css/tokens.css', 'css/fonts.css', 'css/base.css', 'css/secoes.css',
    'css/servicos-e-responsivo.css', 'css/projetos-vivos.css', 'css/efeitos.css'];
ok(JSON.stringify(ordem) === JSON.stringify(esperada),
    'ordem dos imports mudou: ' + ordem.join(', '));
if (falhas) process.exit(1);
console.log('css-monolito: OK (' + arquivos.length + ' arquivos, teto 800 linhas)');
