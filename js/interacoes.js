/* Interações gerais do portfólio (extraído de script.js em
   17/12/2026 — monolito de UI acima de 800 linhas, A89/F68):
   ano, menu mobile, header, link ativo, animação de entrada,
   spotlight, progresso de rolagem e botões magnéticos.
   Expõe window.PortfolioInteracoes (movimentoReduzido +
   prepararRevelacao) para o script.js dos projetos. */
(function () {
    'use strict';
    /* ---------- Ano atual no rodapé ---------- */
    var anoEl = document.getElementById('ano-atual');
    if (anoEl) {
        anoEl.textContent = String(new Date().getFullYear());
    }

    /* Hero editorial estático (16/12/2026): sem Typed.js de CDN — o
       papel vem escrito no HTML, em pt-BR, sem depender de terceiro. */

    /* ---------- Menu mobile ---------- */
    var menuToggle = document.querySelector('.menu-toggle');
    var nav = document.getElementById('menu-principal');

    function fecharMenu() {
        if (!menuToggle || !nav) {
            return;
        }
        nav.classList.remove('aberto');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Abrir menu');
        alternarIconeMenu(false);
    }

    /* O botão tem os dois ícones Lucide embutidos (menu e X); só
       alterna qual está visível — sem trocar classe de fonte.
       `hidden` vai por atributo (set/removeAttribute): SVG não tem
       a propriedade IDL `hidden` do HTMLElement, então `el.hidden`
       criaria só uma propriedade solta sem efeito visual. */
    function alternarIconeMenu(aberto) {
        var iconeMenu = menuToggle.querySelector('.icone-menu');
        var iconeFechar = menuToggle.querySelector('.icone-fechar');
        if (iconeMenu) {
            if (aberto) {
                iconeMenu.setAttribute('hidden', '');
            } else {
                iconeMenu.removeAttribute('hidden');
            }
        }
        if (iconeFechar) {
            if (aberto) {
                iconeFechar.removeAttribute('hidden');
            } else {
                iconeFechar.setAttribute('hidden', '');
            }
        }
    }

    if (menuToggle && nav) {
        menuToggle.addEventListener('click', function () {
            var aberto = nav.classList.toggle('aberto');
            menuToggle.setAttribute('aria-expanded', String(aberto));
            menuToggle.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
            alternarIconeMenu(aberto);
        });

        nav.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', fecharMenu);
        });

        document.addEventListener('keydown', function (evento) {
            if (evento.key === 'Escape') {
                fecharMenu();
            }
        });
    }

    /* ---------- Sombra do header + botão voltar ao topo ---------- */
    var header = document.querySelector('.site-header');
    var topoBtn = /** @type {HTMLElement|null} */ (document.querySelector('.voltar-topo'));

    function aoRolar() {
        var y = window.scrollY || window.pageYOffset;
        if (header) {
            header.classList.toggle('rolado', y > 10);
        }
        if (topoBtn) {
            topoBtn.hidden = y < 600;
        }
    }

    window.addEventListener('scroll', aoRolar, { passive: true });
    aoRolar();

    if (topoBtn) {
        topoBtn.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* ---------- Link ativo conforme a seção visível ----------
       Só seções com link no nav: #todos-projetos não tem link, e
       observá-la apagava o item ativo ao rolar por ela. */
    var secoes = Array.prototype.filter.call(document.querySelectorAll('main section[id]'), function (secao) {
        return !!document.querySelector('.nav-link[href="#' + secao.id + '"]');
    });
    var linksNav = document.querySelectorAll('.nav-link');

    function marcarAtivo(id) {
        linksNav.forEach(function (link) {
            var alvo = link.getAttribute('href');
            link.classList.toggle('ativo', alvo === '#' + id);
        });
    }

    if ('IntersectionObserver' in window && secoes.length > 0) {
        var observadorSecoes = new IntersectionObserver(function (entradas) {
            entradas.forEach(function (entrada) {
                if (entrada.isIntersecting) {
                    marcarAtivo(entrada.target.id);
                }
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        secoes.forEach(function (secao) {
            observadorSecoes.observe(secao);
        });
    }

    /* ---------- Animação de entrada ----------
       Respeita prefers-reduced-motion: sem ele, tudo aparece.
       Reutilizável: os cards renderizados depois do carregamento
       também passam por aqui (prepararRevelacao). */
    var movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var observadorRevelar = null;

    if ('IntersectionObserver' in window && !movimentoReduzido) {
        observadorRevelar = new IntersectionObserver(function (entradas, observador) {
            entradas.forEach(function (entrada) {
                if (entrada.isIntersecting) {
                    entrada.target.classList.add('visivel');
                    observador.unobserve(entrada.target);
                }
            });
        }, { threshold: 0, rootMargin: '0px 0px -5% 0px' });
    }

    function prepararRevelacao() {
        var elementos = document.querySelectorAll('.revelar:not(.observado)');
        elementos.forEach(function (el) {
            el.classList.add('observado');
            /* Conteúdo nunca nasce invisível a ponto de sumir: contêiner
               mais alto que a tela (seção inteira de projetos) jamais
               atingiria um limiar proporcional e ficava com opacidade
               zero para sempre, a tela azul ao rolar no celular
               (20/12/2026). Elemento alto ou já acima da tela aparece
               de imediato; animação é aprimoramento, nunca porteira. */
            var retangulo = el.getBoundingClientRect();
            var altoDemais = retangulo.height > window.innerHeight * 0.9;
            var jaPassou = retangulo.bottom < 0;
            if (altoDemais || jaPassou) {
                el.classList.add('visivel');
            } else if (observadorRevelar) {
                observadorRevelar.observe(el);
            } else {
                el.classList.add('visivel');
            }
        });
    }

    prepararRevelacao();
    /* ---------- Spotlight do cursor (luz que segue o mouse) ---------- */
    var spotlight = /** @type {HTMLElement|null} */ (document.querySelector('.spotlight'));
    var ponteiroFino = window.matchMedia('(pointer: fine)').matches;
    if (spotlight && ponteiroFino && !movimentoReduzido) {
        var spotlightPendente = false;
        document.addEventListener('mousemove', function (/** @type {MouseEvent} */ e) {
            if (spotlightPendente) return;
            spotlightPendente = true;
            requestAnimationFrame(function () {
                spotlight.style.setProperty('--mx', e.clientX + 'px');
                spotlight.style.setProperty('--my', e.clientY + 'px');
                spotlightPendente = false;
            });
        }, { passive: true });
    } else if (spotlight) {
        spotlight.style.display = 'none';
    }

    /* ---------- Barra de progresso de rolagem ---------- */
    var progressoPreenchimento = document.getElementById('progresso-preenchimento');
    function atualizarProgresso() {
        if (!progressoPreenchimento) return;
        var maximo = document.documentElement.scrollHeight - window.innerHeight;
        var pct = maximo > 0 ? (window.scrollY / maximo) * 100 : 0;
        progressoPreenchimento.style.width = pct.toFixed(2) + '%';
    }
    window.addEventListener('scroll', function () {
        requestAnimationFrame(atualizarProgresso);
    }, { passive: true });
    atualizarProgresso();

    /* ---------- Botões magnéticos (atraídos pelo cursor) ---------- */
    if (ponteiroFino && !movimentoReduzido) {
        document.querySelectorAll('.btn-primario, .btn-secundario, .btn-contato').forEach(function (/** @type {HTMLElement} */ btn) {
            btn.addEventListener('mousemove', function (/** @type {MouseEvent} */ e) {
                var r = btn.getBoundingClientRect();
                var dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
                var dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
                btn.style.transform = 'translate(' + (dx * 5).toFixed(1) + 'px,' + (dy * 4).toFixed(1) + 'px)';
            });
            btn.addEventListener('mouseleave', function () { btn.style.transform = ''; });
        });
    }

    window.PortfolioInteracoes = {
        movimentoReduzido: movimentoReduzido,
        prepararRevelacao: prepararRevelacao
    };
})();
