// mutation-check.mjs — mutação dirigida real (A83/F62, 17/12/2026).
// Mutantes nomeados em cópias temporárias de js/analytics.js (a lógica
// pura de validação do carregador); a suíte alvo (tests/p2.test.js)
// tem que matar cada um. Score = mortos/total;
// thresholds.break = 100 (ratchet: nenhum mutante vivo).
// Mutante vivo = teste fraco = exit 1. O repo não é tocado.
// Invocação agendada: job "mutacao" em .github/workflows/fuzz.yml
// (semanal + push/PR + manual).
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const thresholds = { break: 100 };
const COPIAR = ['index.html', 'style.css', 'script.js', 'css', 'js', 'tests', 'docs', 'data', 'package.json'];
const TEST_CMD = [process.execPath, 'tests/p2.test.js'];
const MUTANTES = [
    ['js/analytics.js', 'cfg.enabled !== true', 'cfg.enabled === true',
        'analytics desligado passa a carregar'],
    ['js/analytics.js', "cfg.provider !== 'plausible' && cfg.provider !== 'umami'",
        "cfg.provider !== 'plausible' || cfg.provider !== 'umami'",
        'provedor válido recusado / inválido aceito'],
    ['js/analytics.js', "cfg.scriptUrl.indexOf('https://') !== 0",
        "cfg.scriptUrl.indexOf('http://') !== 0",
        'script de analytics em http aceito'],
    ['js/analytics.js', 'if (u.username || u.password) {',
        'if (false) {',
        'credencial embutida na URL aceita'],
    ['js/analytics.js', "cfg.siteId.trim() === ''", "cfg.siteId.trim() !== ''",
        'siteId vazio aceito'],
    ['js/analytics.js', "attrs['data-domain'] = cfg.siteId;",
        "attrs['data-website-id'] = cfg.siteId;",
        'atributo do Plausible trocado pelo do Umami']
];

let vivos = 0;
for (const [arquivo, original, mutado, descricao] of MUTANTES) {
    const tmp = mkdtempSync(join(tmpdir(), 'portfolio-mut-'));
    try {
        for (const nome of COPIAR) {
            const origem = join(raiz, nome);
            if (existsSync(origem)) cpSync(origem, join(tmp, nome), { recursive: true });
        }
        if (existsSync(join(raiz, 'node_modules'))) {
            spawnSync('ln', ['-s', join(raiz, 'node_modules'), join(tmp, 'node_modules')]);
        }
        const alvo = join(tmp, arquivo);
        const fonte = readFileSync(alvo, 'utf8');
        if (!fonte.includes(original)) {
            console.error(`ERRO: trecho do mutante não encontrado em ${arquivo}: ${original}`);
            process.exit(2);
        }
        writeFileSync(alvo, fonte.replace(original, mutado));
        const proc = spawnSync(TEST_CMD[0], TEST_CMD.slice(1),
            { cwd: tmp, encoding: 'utf8', timeout: 300000 });
        const morto = proc.status !== 0;
        console.log(`${morto ? 'MORTO' : 'VIVO '} — ${descricao}`);
        if (!morto) vivos += 1;
    } finally {
        rmSync(tmp, { recursive: true, force: true });
    }
}
const score = Math.round(((MUTANTES.length - vivos) / MUTANTES.length) * 100);
console.log(`mutation score ${score}% (break ${thresholds.break}%)`);
if (score < thresholds.break) {
    console.error(`FALHA: ${vivos} mutante(s) vivo(s) — viram teste novo ou justificativa na matriz.`);
    process.exit(1);
}
console.log(`OK: ${MUTANTES.length}/${MUTANTES.length} mutantes mortos.`);
