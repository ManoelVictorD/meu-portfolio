// visual-qa.mjs — gate visual completo (A84/A85/A94/A96, 17/12/2026):
// axe-core real + regressão visual com baseline versionada +
// screenshot desktop/tablet/mobile + overflow zero + console zero,
// no Chrome/Chromium pré-instalado via CDP (sem Playwright, mesmo
// padrão do console-check.mjs A39).
//
// - axe: injeta node_modules/axe-core/axe.min.js na página e roda
//   axe.run(); violação critical/serious reprova (exit 1).
// - visual regression: screenshot da primeira tela nos 3 viewports
//   (desktop 1440x900, tablet 768x1024, mobile 390x844) comparado
//   pixel a pixel (diff pngjs no Node, limiar por canal) contra
//   visual-baselines/<viewport>.png; divergência acima de
//   maxDiffPixelRatio reprova. Baseline só muda com
//   --update-baselines + revisão visual registrada (nunca no CI).
// - overflow horizontal e mensagens de console também reprovam.
//
// Uso: node scripts/visual-qa.mjs [--update-baselines] [--chrome PATH]
// O binário pode vir de CHROME_PATH. Sem Chrome, exit 2 claro.
import { spawn, execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile, rm, writeFile, mkdir } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BASELINES = join(RAIZ, 'visual-baselines');
const DEBUG_PORT = 9334;
const VIEWPORTS = [
    { nome: 'desktop', largura: 1440, altura: 900 },
    { nome: 'tablet', largura: 768, altura: 1024 },
    { nome: 'mobile', largura: 390, altura: 844 }
];
// Tolerância justificada: renderização de fonte/antialias varia entre
// o Chrome do runner e o headless-shell local; 2% dos pixels com
// limiar de canal 24 absorve isso sem esconder mudança de layout/cor.
const MAX_DIFF_PIXEL_RATIO = 0.02;
const LIMIAR_CANAL = 24;

const atualizar = process.argv.includes('--update-baselines');
const chromeFlagIdx = process.argv.indexOf('--chrome');
const chromeFlag = chromeFlagIdx >= 0 ? process.argv[chromeFlagIdx + 1] : null;

function findChrome(explicit) {
    if (explicit) return explicit;
    if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
    for (const nome of ['google-chrome-stable', 'google-chrome', 'chromium', 'chromium-browser']) {
        try {
            const achado = execSync(`command -v ${nome}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
            if (achado) return achado;
        } catch { /* tenta o próximo */ }
    }
    return null;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
    '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
    '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2',
    '.txt': 'text/plain', '.xml': 'application/xml' };
function servir() {
    const server = createServer(async (req, res) => {
        try {
            let caminho = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
            if (caminho === '/') caminho = '/index.html';
            const arquivo = resolve(RAIZ, '.' + caminho);
            if (!arquivo.startsWith(RAIZ)) { res.writeHead(403); res.end(); return; }
            const dados = await readFile(arquivo);
            res.writeHead(200, { 'Content-Type': MIME[extname(arquivo)] || 'application/octet-stream' });
            res.end(dados);
        } catch { res.writeHead(404); res.end('não encontrado'); }
    });
    return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}

async function waitForEndpoint(port, timeoutMs = 30000) {
    const limite = Date.now() + timeoutMs;
    let ultimo;
    while (Date.now() < limite) {
        try {
            const res = await fetch(`http://127.0.0.1:${port}/json/version`);
            if (res.ok) return await res.json();
            ultimo = new Error(`HTTP ${res.status}`);
        } catch (e) { ultimo = e; }
        await sleep(250);
    }
    throw new Error(`endpoint DevTools não respondeu: ${ultimo?.message ?? ultimo}`);
}

class Cdp {
    constructor(ws) {
        this.ws = ws; this.nextId = 1; this.pending = new Map(); this.handlers = new Map();
        ws.addEventListener('message', (event) => {
            let msg; try { msg = JSON.parse(event.data); } catch { return; }
            if (msg.id !== undefined && this.pending.has(msg.id)) {
                const { resolve: ok, reject } = this.pending.get(msg.id);
                this.pending.delete(msg.id);
                if (msg.error) reject(new Error(`CDP ${msg.error.code}: ${msg.error.message}`));
                else ok(msg.result ?? {});
                return;
            }
            if (msg.method) for (const fn of this.handlers.get(msg.method) ?? []) fn(msg.params ?? {}, msg.sessionId);
        });
    }
    send(method, params = {}, sessionId) {
        const id = this.nextId++;
        const payload = { id, method, params };
        if (sessionId) payload.sessionId = sessionId;
        return new Promise((ok, reject) => {
            this.pending.set(id, { resolve: ok, reject });
            this.ws.send(JSON.stringify(payload));
        });
    }
    on(method, fn) {
        if (!this.handlers.has(method)) this.handlers.set(method, []);
        this.handlers.get(method).push(fn);
    }
}

async function main() {
    const chrome = findChrome(chromeFlag);
    if (!chrome) {
        console.error('ERRO: nenhum Chrome/Chromium pré-instalado (CHROME_PATH, google-chrome, chromium). Nada foi instalado.');
        process.exit(2);
    }
    const axeFonte = readFileSync(join(RAIZ, 'node_modules', 'axe-core', 'axe.min.js'), 'utf8');
    const server = await servir();
    const porta = server.address().port;
    const url = `http://127.0.0.1:${porta}/`;
    const profileDir = await mkdtemp(join(tmpdir(), 'meu-portfolio-visual-qa-'));
    const args = [
        ...(chrome.includes('headless-shell') ? [] : ['--headless=new']),
        `--remote-debugging-port=${DEBUG_PORT}`, '--no-sandbox', '--disable-gpu',
        '--no-first-run', '--disable-extensions', '--disable-dev-shm-usage',
        `--user-data-dir=${profileDir}`, '--window-size=1440,900',
        // Renderização determinística entre headless-shell local e o
        // Chrome do runner (diff de fonte/antialias reprovara o gate):
        '--font-render-hinting=none', '--disable-lcd-text',
        '--disable-font-subpixel-positioning', '--hide-scrollbars',
        '--force-device-scale-factor=1', '--force-color-profile=srgb',
        'about:blank'
    ];
    const proc = spawn(chrome, args, { stdio: 'ignore' });
    const falhas = [];
    try {
        const version = await waitForEndpoint(DEBUG_PORT);
        const ws = new WebSocket(version.webSocketDebuggerUrl);
        await new Promise((ok, reject) => { ws.addEventListener('open', ok); ws.addEventListener('error', reject); });
        const cdp = new Cdp(ws);
        const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
        const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
        const send = (m, p) => cdp.send(m, p, sessionId);
        const consoleMsgs = [];
        cdp.on('Runtime.consoleAPICalled', (p) => consoleMsgs.push(p.type));
        cdp.on('Runtime.exceptionThrown', () => consoleMsgs.push('exception'));
        cdp.on('Log.entryAdded', (p) => { if (p.entry?.level === 'error') consoleMsgs.push('log-error'); });
        await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
        await send('Emulation.setEmulatedMedia', {
            features: [{ name: 'prefers-reduced-motion', value: 'reduce' }]
        });

        const avaliar = async (expressao) => {
            const r = await send('Runtime.evaluate', {
                expression: expressao, awaitPromise: true, returnByValue: true
            });
            if (r.exceptionDetails) throw new Error('evaluate falhou: ' + JSON.stringify(r.exceptionDetails).slice(0, 300));
            return r.result?.value;
        };

        for (const vp of VIEWPORTS) {
            await send('Emulation.setDeviceMetricsOverride', {
                width: vp.largura, height: vp.altura, deviceScaleFactor: 1,
                mobile: vp.nome === 'mobile'
            });
            await send('Page.navigate', { url });
            // espera os cards renderizarem e as fontes assentarem
            for (let i = 0; i < 60; i++) {
                const pronto = await avaliar(
                    `document.querySelectorAll('#grade-todos .projeto-card').length > 0 && document.fonts.status === 'loaded'`);
                if (pronto) break;
                await sleep(250);
            }
            await avaliar(`(() => {
                const s = document.createElement('style');
                s.textContent = '*{animation:none!important;transition:none!important;scroll-behavior:auto!important} .spotlight{display:none!important}';
                document.head.appendChild(s);
                document.querySelectorAll('.revelar').forEach((el) => el.classList.add('visivel'));
                window.scrollTo(0, 0);
                return true;
            })()`);
            await sleep(600);

            const overflow = await avaliar(
                `Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth`);
            console.log(`${vp.nome} ${vp.largura}x${vp.altura}: overflow horizontal ${overflow}px`);
            if (overflow > 1) falhas.push(`${vp.nome}: overflow horizontal de ${overflow}px`);

            if (vp.nome === 'desktop') {
                await avaliar(axeFonte);
                const axe = await avaliar(
                    `axe.run(document, { resultTypes: ['violations'] }).then((r) =>
                        r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, exemplos: v.nodes.slice(0, 3).map((n) => n.html.slice(0, 160)) })))`);
                for (const v of axe) { console.log(`axe: ${v.impact} ${v.id} (${v.nodes} nós)`); for (const ex of v.exemplos) console.log('  ' + ex.replace(/[\r\n]+/g, ' ')); }
                const graves = axe.filter((v) => v.impact === 'critical' || v.impact === 'serious');
                if (graves.length) falhas.push(`axe critical/serious: ${graves.map((v) => v.id).join(', ')}`);
                else console.log('axe: zero violação critical/serious');
            }

            const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
            const png = Buffer.from(shot.data, 'base64');
            await mkdir(join(RAIZ, 'visual-qa-output'), { recursive: true });
            await writeFile(join(RAIZ, 'visual-qa-output', `${vp.nome}.png`), png);
            const baselinePath = join(BASELINES, `${vp.nome}.png`);
            if (atualizar) {
                await mkdir(BASELINES, { recursive: true });
                await writeFile(baselinePath, png);
                console.log(`${vp.nome}: baseline atualizada (${png.length} bytes) — revisar visualmente antes de commitar`);
                continue;
            }
            if (!existsSync(baselinePath)) {
                falhas.push(`${vp.nome}: baseline ausente em visual-baselines/${vp.nome}.png (gerar com --update-baselines e revisar)`);
                continue;
            }
            const baselinePng = PNG.sync.read(await readFile(baselinePath));
            const atualPng = PNG.sync.read(png);
            if (baselinePng.width !== atualPng.width || baselinePng.height !== atualPng.height) {
                falhas.push(`${vp.nome}: dimensões diferem da baseline ` +
                    `${baselinePng.width}x${baselinePng.height} vs ${atualPng.width}x${atualPng.height}`);
                continue;
            }
            let diferentes = 0;
            const total = baselinePng.width * baselinePng.height;
            for (let i = 0; i < baselinePng.data.length; i += 4) {
                if (Math.abs(baselinePng.data[i] - atualPng.data[i]) > LIMIAR_CANAL ||
                    Math.abs(baselinePng.data[i + 1] - atualPng.data[i + 1]) > LIMIAR_CANAL ||
                    Math.abs(baselinePng.data[i + 2] - atualPng.data[i + 2]) > LIMIAR_CANAL) diferentes++;
            }
            const diff = { diferentes, total, ratio: diferentes / total };
            console.log(`${vp.nome}: visual diff ${diff.diferentes}/${diff.total} pixels (${(diff.ratio * 100).toFixed(3)}%, máximo ${(MAX_DIFF_PIXEL_RATIO * 100).toFixed(1)}%)`);
            if (diff.ratio > MAX_DIFF_PIXEL_RATIO) {
                falhas.push(`${vp.nome}: regressão visual ${(diff.ratio * 100).toFixed(2)}% acima do máximo`);
            }
        }
        if (consoleMsgs.length) falhas.push(`console não silencioso: ${consoleMsgs.join(', ')}`);
        else console.log('console: zero mensagens');
        ws.close();
    } finally {
        proc.kill('SIGKILL');
        server.close();
        await rm(profileDir, { recursive: true, force: true }).catch((e) => console.warn('aviso visual-qa: perfil temporario nao removido:', e.message));
    }
    if (falhas.length) {
        console.error('VISUAL QA REPROVOU:\n- ' + falhas.join('\n- '));
        process.exit(1);
    }
    console.log('visual-qa: OK (axe + visual regression 3 viewports + overflow + console)');
}

main().catch((e) => { console.error('ERRO visual-qa:', e.message); process.exit(2); });
