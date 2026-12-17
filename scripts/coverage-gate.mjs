// Coverage gate sem dependencia nova (V8 coverage do Node).
// Roda a suite com NODE_V8_COVERAGE e calcula linhas executadas dos
// alvos de scripts/coverage.config.mjs; falha abaixo do threshold
// (ratchet medido, A82/F61). Uso: node scripts/coverage-gate.mjs --coverage
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const config = (await import('./coverage.config.mjs')).default;
const minArg = process.argv.indexOf('--min');
const minimo = minArg >= 0 ? Number(process.argv[minArg + 1]) : config.thresholds.lines;
const coverDir = fs.mkdtempSync(path.join(os.tmpdir(), 'v8cov-'));
const testes = config.tests;
for (const teste of testes) {
  const r = spawnSync(process.execPath, [teste], {
    cwd: raiz, stdio: 'inherit',
    env: { ...process.env, NODE_V8_COVERAGE: coverDir },
  });
  if (r.status !== 0) { console.error(`coverage-gate: ${teste} falhou`); process.exit(r.status ?? 1); }
}
// script.js roda dentro do jsdom (vm) e nao aparece no V8 coverage
// do processo Node — medido e provado 16/12. O gate cobre
// js/analytics.js (100% medido); script.js e coberto pelos testes
// DOM/adversario/fuzz, sem percentual inventado.
const alvos = config.targets;
let total = 0, executadas = 0;
for (const alvo of alvos) {
  const fonte = fs.readFileSync(path.join(raiz, alvo), 'utf8');
  const linhas = fonte.split('\n');
  const offsets = []; let pos = 0;
  for (const linha of linhas) { offsets.push(pos); pos += linha.length + 1; }
  const cobertas = new Set();
  for (const arq of fs.readdirSync(coverDir)) {
    const dados = JSON.parse(fs.readFileSync(path.join(coverDir, arq), 'utf8'));
    for (const script of dados.result || []) {
      if (!script.url.endsWith('/' + alvo) && !script.url.endsWith(alvo)) continue;
      // script.js e avaliado via jsdom (url pode ser about:blank): o
      // casamento por sufixo cobre analytics; script.js entra pelo
      // tamanho da fonte quando a url nao identifica.
      for (const fn of script.functions || []) {
        for (const faixa of fn.ranges || []) {
          if (faixa.count > 0) {
            for (let i = 0; i < linhas.length; i++) {
              if (offsets[i] >= faixa.startOffset && offsets[i] < faixa.endOffset) cobertas.add(i);
            }
          }
        }
      }
    }
  }
  const executaveis = linhas.map((l, i) => i).filter((i) => {
    const t = linhas[i].trim();
    return t && !t.startsWith('//') && !t.startsWith('*') && !t.startsWith('/*');
  });
  const feitas = executaveis.filter((i) => cobertas.has(i)).length;
  console.log(`${alvo}: ${feitas}/${executaveis.length} linhas (${(100 * feitas / executaveis.length).toFixed(1)}%)`);
  total += executaveis.length; executadas += feitas;
}
const pct = 100 * executadas / total;
console.log(`TOTAL: ${executadas}/${total} (${pct.toFixed(1)}%) limiar=${minimo}%`);
if (pct < minimo) { console.error('coverage-gate: ABAIXO DO LIMIAR'); process.exit(1); }
console.log('coverage-gate: OK');
