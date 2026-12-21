/** Regressão 20/12/2026: tela azul ao rolar no celular, travessão no
 * texto visível e link para domínio estacionado.
 * Causa da tela azul: a seção inteira de projetos vivia dentro de um
 * contêiner .revelar com opacidade zero até 12% dele aparecer. Com
 * dezenas de milhares de px de altura, 12% nunca cabe na tela e a
 * seção ficava invisível para sempre. Conteúdo nunca nasce invisível
 * a ponto de sumir: limiar zero e elemento alto aparece de imediato. */
'use strict';
const fs = require('fs');
const path = require('path');
const raiz = path.join(__dirname, '..');
const ler = (f) => fs.readFileSync(path.join(raiz, f), 'utf8');
const html = ler('index.html');
const interacoes = ler('js/interacoes.js');
const script = ler('script.js');
const terminal = ler('js/terminal.js');
let falhas = 0;
function ok(cond, msg) { if (!cond) { console.error('FALHOU:', msg); falhas++; } }

/* Rolagem: nenhum limiar proporcional que elemento alto nunca atinge. */
ok(!/threshold:\s*0\.(?!0+\b)\d+/.test(interacoes), 'sem threshold proporcional na revelação');
ok(interacoes.includes('threshold: 0'), 'revelação com threshold zero');
ok(interacoes.includes('altoDemais'), 'elemento mais alto que a tela aparece de imediato');
ok(interacoes.includes('jaPassou'), 'elemento já acima da tela aparece de imediato');

/* Texto visível sem travessão nem meia-risca: comentários fora.
   A remoção repete até estabilizar: uma passada só pode remontar
   um comentário a partir de pedaços aninhados (CodeQL
   js/incomplete-multi-character-sanitization, alerta 30). */
function semComentariosHtml(texto) {
  let atual = texto;
  let anterior;
  do {
    anterior = atual;
    atual = atual.replace(/<!--[\s\S]*?-->/g, '');
  } while (atual !== anterior);
  return atual;
}
const semComentarios = semComentariosHtml(html);
ok(!semComentariosHtml('<!' + '!-- x --' + '>visível').includes('<!--'),
  'comentário aninhado não remonta após a remoção');
ok(semComentariosHtml('a<!-- oculto -->b') === 'ab',
  'comentário simples removido por completo');
ok(!semComentarios.includes('\u2014'), 'index.html visível sem travessão');
ok(!semComentarios.includes('\u2013'), 'index.html visível sem meia-risca');
ok(script.includes('textoVisivel(repo.description)'), 'descrição de repositório sem travessão no card');
ok(!/'[^']*\u2014[^']*'/.test(terminal), 'terminal sem travessão');
ok(!html.includes('Cibersegurança'), 'Cybersecurity sempre em inglês');

/* Link estacionado não volta. */
ok(!html.includes('armadaine.online'), 'sem link para domínio estacionado');

if (falhas) process.exit(1);
console.log('rolagem-texto: OK');
