/* Utilitários de DOM do portfólio (extraído de script.js em
   17/12/2026 — monolito de UI acima de 800 linhas, A89/F68).
   Sem innerHTML com dados: só createElement/textContent.
   Expõe window.PortfolioDom para script.js e js/terminal.js. */
(function () {
    'use strict';
    /* ---------- Utilitários de DOM (sem innerHTML com dados) ---------- */
    function criarEl(tag, classe, texto) {
        var el = document.createElement(tag);
        if (classe) {
            el.className = classe;
        }
        if (texto !== undefined && texto !== null) {
            el.textContent = texto;
        }
        return el;
    }

    /* ---------- Ícones Lucide criados no JS ----------
       Só os ícones que o JS precisa criar (seta dos links de
       projeto, estrela de repositório). Caminhos (`d`) copiados
       dos SVGs do lucide-icons/lucide (ISC) — strings estáticas,
       nunca dados externos; o SVG é montado via createElementNS,
       sem innerHTML, como o resto do DOM do script. */
    var SVG_NS = 'http://www.w3.org/2000/svg';
    var ICONES_LUCIDE = {
        'arrow-up-right': ['M7 7h10v10', 'M7 17 17 7'],
        'star': ['M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z']
    };

    function criarIcone(nome) {
        var svg = /** @type {SVGSVGElement} */ (document.createElementNS(SVG_NS, 'svg'));
        svg.setAttribute('class', 'icone');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '2');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        (ICONES_LUCIDE[nome] || []).forEach(function (d) {
            var caminho = document.createElementNS(SVG_NS, 'path');
            caminho.setAttribute('d', d);
            svg.appendChild(caminho);
        });
        return svg;
    }

    function limparGrade(grade) {
        while (grade.firstChild) {
            grade.removeChild(grade.firstChild);
        }
    }

    function urlSegura(url) {
        // Allowlist de host (A9): só GitHub (repos) e o encurtador do
        // e-book; credencial embutida (user:pass@host) é recusada —
        // "https://github.com@evil.com" tem host real evil.com.
        if (typeof url !== 'string') {
            return null;
        }
        try {
            var u = new URL(url);
            if (u.protocol !== 'https:' || u.username || u.password) {
                return null;
            }
            return (u.hostname === 'github.com' || u.hostname === 'hotm.art')
                ? u.href : null;
        } catch (e) {
            return null;
        }
    }

    function criarLinkProjeto(url, rotulo, descricaoAcessivel) {
        var link = criarEl('a', 'projeto-link');
        var href = urlSegura(url);
        if (href) {
            link.setAttribute('href', href);
        } else {
            link.setAttribute('href', 'https://github.com/ManoelVictorD');
        }
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener');
        link.appendChild(document.createTextNode(rotulo + ' '));
        link.appendChild(criarIcone('arrow-up-right'));
        if (descricaoAcessivel) {
            var sr = criarEl('span', 'sr-only', ' — ' + descricaoAcessivel);
            link.appendChild(sr);
        }
        return link;
    }

    function criarListaTech(tecnologias) {
        var ul = criarEl('ul', 'projeto-tech');
        ul.setAttribute('aria-label', 'Tecnologias');
        (tecnologias || []).forEach(function (tech) {
            ul.appendChild(criarEl('li', null, String(tech)));
        });
        return ul;
    }

    window.PortfolioDom = {
        criarEl: criarEl,
        criarIcone: criarIcone,
        limparGrade: limparGrade,
        urlSegura: urlSegura,
        criarLinkProjeto: criarLinkProjeto,
        criarListaTech: criarListaTech
    };
})();
