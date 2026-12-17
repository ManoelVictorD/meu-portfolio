/* Terminal (easter egg) do portfólio (extraído de script.js em
   17/12/2026 — monolito de UI acima de 800 linhas, A89/F68).
   Lê os destaques de window.PortfolioDestaques (publicado pelo
   script.js) e cria nós via window.PortfolioDom.criarEl. */
(function () {
    'use strict';
    /* ---------- Terminal (easter egg — tecla ` ou botão no rodapé) ---------- */
    var terminal = document.getElementById('terminal');
    var terminalSaida = document.getElementById('terminal-saida');
    var terminalEntrada = /** @type {HTMLInputElement|null} */ (document.getElementById('terminal-entrada'));
    var terminalAbrir = document.getElementById('terminal-abrir');
    var terminalFechar = document.getElementById('terminal-fechar');
    var terminalBoasVindas = false;
    var ultimoFoco = null;

    function terminalImprimir(itens) {
        if (!terminalSaida) return;
        itens.forEach(function (item) {
            if (typeof item === 'string') {
                terminalSaida.appendChild(document.createTextNode(item + '\n'));
            } else if (item && item.rotulo && item.href) {
                var a = window.PortfolioDom.criarEl('a', null, item.rotulo);
                a.setAttribute('href', item.href);
                a.setAttribute('target', '_blank');
                a.setAttribute('rel', 'noopener');
                terminalSaida.appendChild(a);
                terminalSaida.appendChild(document.createTextNode('\n'));
            }
        });
        terminalSaida.scrollTop = terminalSaida.scrollHeight;
    }

    function terminalAbrirJanela() {
        if (!terminal) return;
        ultimoFoco = document.activeElement;
        terminal.hidden = false;
        if (!terminalBoasVindas) {
            terminalBoasVindas = true;
            terminalImprimir([
                'Bem-vindo ao terminal do portfólio de Manoel Victor Duarte.',
                'Digite help para ver os comandos disponíveis.',
                ''
            ]);
        }
        if (terminalEntrada) { terminalEntrada.focus(); }
    }

    function terminalFecharJanela() {
        if (!terminal) return;
        terminal.hidden = true;
        if (ultimoFoco && ultimoFoco.focus) { ultimoFoco.focus(); }
    }

    function terminalExecutar(comandoRaw) {
        var comando = comandoRaw.trim().toLowerCase();
        terminalImprimir(['$ ' + comandoRaw.trim()]);
        if (comando === '') return;
        if (comando === 'help') {
            terminalImprimir([
                'Comandos disponíveis:',
                '  projetos   — lista os projetos em destaque',
                '  sobre      — quem é o Manoel',
                '  servicos   — os serviços da Armadaine',
                '  contato    — como falar com o Manoel',
                '  github     — abrir o perfil no GitHub',
                '  linkedin   — abrir o perfil no LinkedIn',
                '  clear      — limpar o terminal',
                '  sair       — fechar o terminal',
                ''
            ]);
        } else if (comando === 'projetos') {
            var projetosDestaque = window.PortfolioDestaques || [];
            if (projetosDestaque.length > 0) {
                var linhas = ['Projetos em destaque:'];
                projetosDestaque.forEach(function (proj) {
                    var techs = (proj.tecnologias || []).join(', ');
                    linhas.push('  • ' + (proj.titulo || 'Projeto') + (techs ? ' (' + techs + ')' : ''));
                });
                linhas.push('');
                terminalImprimir(linhas);
            } else {
                terminalImprimir([
                    'Os projetos em destaque ainda não foram carregados.',
                    { rotulo: 'Veja todos os projetos no GitHub', href: 'https://github.com/ManoelVictorD?tab=repositories' },
                    ''
                ]);
            }
        } else if (comando === 'sobre') {
            terminalImprimir([
                'Manoel Victor Duarte — Fundador da Armadaine.',
                'IA Aplicada, Dados, Cloud, Cybersecurity e Engenharia de Software.',
                'Belo Horizonte, MG, Brasil.',
                ''
            ]);
        } else if (comando === 'servicos') {
            terminalImprimir([
                'Serviços da Armadaine:',
                '  • Diagnóstico LGPD + Shadow AI',
                '  • Adequação LGPD + Governança de IA Aplicada',
                '  • DPO as a Service + Governança Contínua',
                ''
            ]);
        } else if (comando === 'contato') {
            terminalImprimir([
                'Como falar com o Manoel:',
                { rotulo: '  • E-mail: victorduarterabelo@live.com', href: 'mailto:victorduarterabelo@live.com' },
                { rotulo: '  • LinkedIn: /in/manoelvictorduarte', href: 'https://www.linkedin.com/in/manoelvictorduarte/' },
                { rotulo: '  • WhatsApp: (11) 94132-1467', href: 'https://wa.me/5511941321467' },
                ''
            ]);
        } else if (comando === 'github') {
            terminalImprimir([{ rotulo: 'GitHub: github.com/ManoelVictorD (clique para abrir)', href: 'https://github.com/ManoelVictorD' }, '']);
        } else if (comando === 'linkedin') {
            terminalImprimir([{ rotulo: 'LinkedIn: /in/manoelvictorduarte (clique para abrir)', href: 'https://www.linkedin.com/in/manoelvictorduarte/' }, '']);
        } else if (comando === 'clear') {
            if (terminalSaida) { terminalSaida.textContent = ''; }
        } else if (comando === 'sair' || comando === 'exit' || comando === 'fechar') {
            terminalFecharJanela();
        } else {
            terminalImprimir(['Comando não reconhecido: "' + comandoRaw.trim() + '". Digite help para ver os comandos.', '']);
        }
    }

    if (terminal && terminalEntrada) {
        if (terminalAbrir) {
            terminalAbrir.addEventListener('click', terminalAbrirJanela);
        }
        if (terminalFechar) {
            terminalFechar.addEventListener('click', terminalFecharJanela);
        }
        terminal.addEventListener('click', function (e) {
            if (e.target === terminal) { terminalFecharJanela(); }
        });
        terminalEntrada.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') {
                terminalExecutar(terminalEntrada.value);
                terminalEntrada.value = '';
            } else if (e.key === 'Escape') {
                terminalFecharJanela();
            }
        });
        /* Armadilha de foco: com role="dialog" aria-modal="true", o
           Tab não pode escapar para a página atrás do overlay
           enquanto o terminal estiver aberto. A restauração de
           foco ao fechar (terminalFecharJanela) não muda. */
        terminal.addEventListener('keydown', function (e) {
            if (e.key !== 'Tab') {
                return;
            }
            var candidatos = Array.prototype.slice.call(terminal.querySelectorAll('button, input, a[href]'))
                .filter(function (el) { return !el.disabled; });
            var visiveis = candidatos.filter(function (el) { return el.offsetParent !== null; });
            var focaveis = visiveis.length > 0 ? visiveis : candidatos;
            if (focaveis.length === 0) {
                return;
            }
            var primeiro = focaveis[0];
            var ultimo = focaveis[focaveis.length - 1];
            if (e.shiftKey && document.activeElement === primeiro) {
                e.preventDefault();
                ultimo.focus();
            } else if (!e.shiftKey && document.activeElement === ultimo) {
                e.preventDefault();
                primeiro.focus();
            }
        });
        document.addEventListener('keydown', function (e) {
            var alvo = document.activeElement;
            var digitando = alvo && (alvo.tagName === 'INPUT' || alvo.tagName === 'TEXTAREA');
            /* e.code === 'Backquote': em teclados ABNT2 a crase é tecla
               morta e e.key pode vir como "Dead" em vez de "`". */
            if ((e.key === '`' || e.code === 'Backquote') && !digitando) {
                if (terminal.hidden) { terminalAbrirJanela(); } else { terminalFecharJanela(); }
            } else if (e.key === 'Escape' && !terminal.hidden) {
                terminalFecharJanela();
            }
        });
    }

})();
