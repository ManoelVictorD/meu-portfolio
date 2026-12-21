/** Regressão design 16/12/2026: hero genérico de IA (gradiente+orbes+
 * "Olá, eu sou..."+pílulas), marca gigante com overflow no tablet,
 * papel em inglês e Typed.js de CDN (erro de console sem rede). */
'use strict';
const fs = require('fs');
const path = require('path');
const raiz = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const { lerCssCascata } = require('./ler-css');
const css = lerCssCascata(raiz);
let falhas = 0;
function ok(cond, msg) { if (!cond) { console.error('FALHOU:', msg); falhas++; } }
ok(!html.includes('hero-orbe') && !html.includes('hero-marca'), 'sem orbes/marca gigante');
ok(!html.includes('Olá,'), 'sem clichê Olá eu sou');
ok(!html.includes('cdn.jsdelivr'), 'sem CDN');
ok(html.includes('hero-indice'), 'índice numerado presente');
ok(html.includes('Engenheiro de software'), 'papel em pt-BR');
ok(css.includes('Hero editorial'), 'hero editorial no CSS');
if (falhas) process.exit(1);
console.log('design-hero: OK');
