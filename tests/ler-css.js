'use strict';
/* Le a cascata completa do style.css (ESP-17, 2026-12-21): a entrada
   mais as fatias importadas, na ordem dos imports. Tokens e fontes
   ficam fora de proposito: sao camadas proprias, testadas a parte, e
   o :root deve viver so em css/tokens.css. */
const fs = require('fs');
const path = require('path');

function lerCssCascata(raiz) {
    const entrada = fs.readFileSync(path.join(raiz, 'style.css'), 'utf8');
    const fatias = [...entrada.matchAll(/@import url\("(css\/[^"]+)"\);/g)]
        .map((m) => m[1])
        .filter((rel) => rel !== 'css/tokens.css' && rel !== 'css/fonts.css');
    if (fatias.length === 0) throw new Error('style.css sem fatias importadas');
    return entrada + fatias.map((rel) => fs.readFileSync(path.join(raiz, rel), 'utf8')).join('');
}

module.exports = { lerCssCascata };
