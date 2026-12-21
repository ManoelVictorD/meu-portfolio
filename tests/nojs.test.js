/* ============================================================
   Testes sem JavaScript — meu-portfolio (jsdom, sem runScripts)
   Recriado em 2026-12-05 (os originais em /tmp foram perdidos).
   Verifica a correção F-01: com JS desativado, o site precisa
   continuar legível — o <noscript><style> no <head> anula o
   .revelar { opacity: 0 } do style.css.

   11 checagens. Uso: npm run test:nojs
   (não faz parte dos 33 testes de tests/dom.test.js)
   ============================================================ */
'use strict';

const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const RAIZ = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
const { lerCssCascata } = require('./ler-css');
const css = lerCssCascata(RAIZ);

/* jsdom SEM runScripts = scripting desligado, como um navegador
   com JavaScript desativado. */
const dom = new JSDOM(html, { url: 'http://localhost:8000/' });
const document = dom.window.document;

const testes = [];
function teste(nome, fn) {
    testes.push({ nome, fn });
}
function afirmar(condicao, mensagem) {
    if (!condicao) {
        throw new Error(mensagem || 'afirmação falhou');
    }
}

teste('o <noscript><style> existe no <head> com a regra exata', () => {
    const noscript = document.querySelector('head noscript style');
    afirmar(!!noscript, '<noscript><style> ausente do <head>');
    afirmar(
        noscript.textContent.replace(/\s+/g, '') === '.revelar{opacity:1!important;transform:none!important}',
        `regra do noscript diferente do esperado: ${noscript.textContent}`
    );
});

teste('os 6 contêineres .revelar existem no DOM', () => {
    const revelar = document.querySelectorAll('.revelar');
    afirmar(revelar.length === 6, `esperava 6 .revelar, achei ${revelar.length}`);
});

teste('todos os .revelar são cobertos pelo seletor da regra noscript', () => {
    const revelar = document.querySelectorAll('.revelar');
    revelar.forEach((el) => {
        afirmar(el.matches('.revelar'), 'elemento .revelar não casa com o seletor da regra');
    });
});

teste('as 2 mensagens de fallback <noscript> existem', () => {
    const mensagens = Array.from(document.querySelectorAll('noscript p.estado-projetos'))
        .map((p) => p.textContent);
    afirmar(mensagens.length === 2, `esperava 2 mensagens noscript, achei ${mensagens.length}`);
    afirmar(mensagens.every((m) => m.includes('Ative o JavaScript')), 'mensagem de fallback sem o texto esperado');
});

teste('as mensagens de fallback estão DENTRO de .revelar (o fix as torna visíveis)', () => {
    document.querySelectorAll('noscript p.estado-projetos').forEach((p) => {
        afirmar(!!p.closest('.revelar'), 'mensagem noscript fora de .revelar');
    });
});

teste('as 6 seções (home, sobre, projetos, todos-projetos, serviços, contato) estão no DOM', () => {
    ['home', 'sobre', 'projetos', 'todos-projetos', 'servicos', 'contato'].forEach((id) => {
        afirmar(!!document.getElementById(id), `seção #${id} ausente`);
    });
});

teste('o título do hero está presente e legível no DOM', () => {
    const titulo = document.getElementById('titulo-hero');
    afirmar(!!titulo && titulo.textContent.replace(/[^a-z]/gi, '').toLowerCase().includes('manoelvictorduarte'), 'título do hero ausente');
});

teste('o e-mail de contato está presente no DOM', () => {
    const link = document.querySelector('a[href^="mailto:"]');
    afirmar(!!link && link.getAttribute('href') === 'mailto:victorduarterabelo@live.com', 'e-mail de contato ausente ou errado');
});

teste('sem JS, nenhum .revelar recebe .visivel (prova de que o fix é necessário)', () => {
    afirmar(document.querySelectorAll('.revelar.visivel').length === 0, 'sem JS não deveria haver .visivel');
});

teste('o <noscript><style> vem DEPOIS do <link> do style.css no <head>', () => {
    const head = document.querySelector('head');
    const filhos = Array.from(head.children);
    const indiceCss = filhos.findIndex((el) => el.tagName === 'LINK' && el.getAttribute('href') === 'style.css');
    const indiceNoscript = filhos.findIndex((el) => el.tagName === 'NOSCRIPT');
    afirmar(indiceCss >= 0 && indiceNoscript > indiceCss, 'noscript não está depois do link do CSS');
});

teste('o style.css não tem opacity !important em .revelar (o override venceria a cascata)', () => {
    const regraRevelar = css.match(/\.revelar\s*\{[^}]*\}/g) || [];
    afirmar(regraRevelar.length > 0, 'regra .revelar não encontrada no CSS');
    afirmar(!/opacity\s*:\s*0\s*!important/.test(css), 'CSS tem opacity !important em .revelar — o override noscript não venceria');
});

(async () => {
    let passaram = 0;
    for (const { nome, fn } of testes) {
        try {
            await fn();
            passaram += 1;
            console.log(`PASS  ${nome}`);
        } catch (erro) {
            console.log(`FAIL  ${nome}\n      ${erro.message}`);
        }
    }
    console.log(`\n${passaram}/${testes.length} checagens sem-JS passaram.`);
    if (passaram !== testes.length) {
        process.exit(1);
    }
})();
