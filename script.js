/* ============================================================
   Portfólio — Manoel Victor Duarte
   Interações: menu mobile, efeito de digitação (Typed.js),
   link ativo na rolagem, filtro + busca de projetos,
   voltar ao topo, animação de entrada e ano dinâmico.
   Projetos: destaques carregados de projects.json e lista ao
   vivo da API pública do GitHub (sem chave, sem custo).
   Segurança: todo dado externo é renderizado via DOM
   (textContent / createElement) — nunca innerHTML com dados.
   ============================================================ */
(function () {
    'use strict';

    /* ---------- Ano atual no rodapé ---------- */
    var anoEl = document.getElementById('ano-atual');
    if (anoEl) {
        anoEl.textContent = String(new Date().getFullYear());
    }

    /* ---------- Efeito de digitação no hero ----------
       Typed.js é carregado via CDN antes deste arquivo.
       Se o CDN falhar, o texto padrão do HTML permanece. */
    var typedEl = document.getElementById('typed');
    if (typedEl && typeof Typed !== 'undefined') {
        new Typed('#typed', {
            strings: [
                'Software Engineer.',
                'AI Specialist.',
                'Fundador da Armadaine.',
                'IA Aplicada & Dados.'
            ],
            typeSpeed: 70,
            backSpeed: 50,
            backDelay: 1600,
            loop: true
        });
    }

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
    var topoBtn = document.querySelector('.voltar-topo');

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
        }, { threshold: 0.12 });
    }

    function prepararRevelacao() {
        var elementos = document.querySelectorAll('.revelar:not(.observado)');
        elementos.forEach(function (el) {
            el.classList.add('observado');
            if (observadorRevelar) {
                observadorRevelar.observe(el);
            } else {
                el.classList.add('visivel');
            }
        });
    }

    prepararRevelacao();

    /* ============================================================
       PROJETOS — portfólio vivo
       - Destaques: lidos de projects.json (editar o JSON = editar
         os cards; nunca reescrever o HTML).
       - Todos os projetos: API pública do GitHub, sem chave e sem
         custo. Um repositório público novo aparece sozinho. A busca
         é paginada (todas as páginas), então nenhum repo some
         quando o total passar de 100.
       - Se qualquer carregamento falhar, a seção mostra uma nota
         honesta em vez de quebrar ou exibir erro técnico.
       ============================================================ */
    var URL_PROJETOS_JSON = 'projects.json';
    var URL_API_REPOS = 'https://api.github.com/users/ManoelVictorD/repos?per_page=100&sort=updated';
    var REPO_PERFIL = 'ManoelVictorD';
    var REPO_PORTFOLIO = 'meu-portfolio';

    /* fetch com timeout: sem ele, uma conexão travada deixa
       "Carregando…" para sempre e o fallback nunca dispara.
       O abort cai no catch existente, que mostra a nota honesta. */
    var TEMPO_LIMITE_FETCH_MS = 8000;

    function fetchComTimeout(url, opcoes) {
        if (typeof AbortController === 'undefined') {
            return fetch(url, opcoes);
        }
        var controlador = new AbortController();
        var temporizador = setTimeout(function () { controlador.abort(); }, TEMPO_LIMITE_FETCH_MS);
        var opcoesComSinal = {};
        if (opcoes) {
            Object.keys(opcoes).forEach(function (chave) { opcoesComSinal[chave] = opcoes[chave]; });
        }
        opcoesComSinal.signal = controlador.signal;
        return fetch(url, opcoesComSinal).then(function (resposta) {
            clearTimeout(temporizador);
            return resposta;
        }, function (erro) {
            clearTimeout(temporizador);
            throw erro;
        });
    }

    /* Cores oficiais de linguagem do GitHub (linguist). */
    var CORES_LINGUAGEM = {
        'Python': '#3572A5',
        'JavaScript': '#f1e05a',
        'TypeScript': '#3178c6',
        'HTML': '#e34c26',
        'CSS': '#663399',
        'PHP': '#4F5D95',
        'Java': '#b07219',
        'C': '#555555',
        'C++': '#f34b7d',
        'C#': '#178600',
        'Ruby': '#701516',
        'Go': '#00ADD8',
        'Rust': '#dea584',
        'Shell': '#89e051',
        'Dockerfile': '#384d54',
        'Jupyter Notebook': '#DA5B0B',
        'Vue': '#41b883',
        'SCSS': '#c6538c',
        'Batchfile': '#C1F12E',
        'PowerShell': '#012456'
    };

    var formatoData = null;
    try {
        formatoData = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (e) {
        formatoData = null;
    }

    function formatarData(iso) {
        if (!iso) {
            return '';
        }
        var data = new Date(iso);
        if (isNaN(data.getTime())) {
            return '';
        }
        return formatoData ? formatoData.format(data) : data.toLocaleDateString('pt-BR');
    }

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
        var svg = document.createElementNS(SVG_NS, 'svg');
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
        return typeof url === 'string' && url.indexOf('https://') === 0 ? url : null;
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

    /* ---------- Card de projeto em destaque (de projects.json) ---------- */
    function criarCardProjeto(proj, indice) {
        var card = criarEl('article', 'projeto-card revelar');
        card.setAttribute('data-category', proj.categoria || '');
        var numero = criarEl('span', 'projeto-numero', ('0' + (indice + 1)).slice(-2));
        numero.setAttribute('aria-hidden', 'true');
        card.appendChild(numero);
        var busca = [proj.titulo, proj.descricao, (proj.tecnologias || []).join(' ')].join(' ').toLowerCase();
        card.setAttribute('data-busca', busca);

        card.appendChild(criarEl('p', 'projeto-categoria', proj.categoriaRotulo || 'Projeto'));
        card.appendChild(criarEl('h3', null, proj.titulo || 'Projeto'));
        card.appendChild(criarEl('p', null, proj.descricao || ''));
        card.appendChild(criarListaTech(proj.tecnologias));
        card.appendChild(criarLinkProjeto(proj.url, proj.rotuloLink || 'Ver no GitHub', proj.titulo || ''));
        return card;
    }

    /* ---------- Card de repositório (da API do GitHub) ---------- */
    function criarCardRepo(repo, indice) {
        var card = criarEl('article', 'projeto-card revelar');
        var numero = criarEl('span', 'projeto-numero', ('0' + (indice + 1)).slice(-2));
        numero.setAttribute('aria-hidden', 'true');
        card.appendChild(numero);
        var busca = [repo.name, repo.description || '', repo.language || ''].join(' ').toLowerCase();
        card.setAttribute('data-busca', busca);

        card.appendChild(criarEl('p', 'projeto-categoria', 'Repositório GitHub'));
        card.appendChild(criarEl('h3', null, repo.name || 'Repositório'));
        card.appendChild(criarEl('p', null, repo.description || 'Sem descrição no repositório.'));

        var meta = criarEl('p', 'projeto-meta');
        if (repo.language) {
            var lang = criarEl('span', 'projeto-linguagem');
            var ponto = criarEl('span', 'ponto-linguagem');
            ponto.style.backgroundColor = CORES_LINGUAGEM[repo.language] || '#00D4B8';
            ponto.setAttribute('aria-hidden', 'true');
            lang.appendChild(ponto);
            lang.appendChild(document.createTextNode(repo.language));
            meta.appendChild(lang);
        }
        if (repo.stargazers_count && repo.stargazers_count > 0) {
            var estrelas = criarEl('span', 'projeto-estrelas');
            estrelas.appendChild(criarIcone('star'));
            estrelas.appendChild(document.createTextNode(' ' + String(repo.stargazers_count)));
            meta.appendChild(estrelas);
        }
        var dataFormatada = formatarData(repo.updated_at);
        if (dataFormatada) {
            meta.appendChild(criarEl('span', 'projeto-atualizado', 'Atualizado em ' + dataFormatada));
        }
        card.appendChild(meta);

        card.appendChild(criarLinkProjeto(repo.html_url, 'Ver no GitHub', 'repositório ' + (repo.name || '')));
        return card;
    }

    /* ---------- Carregar destaques (projects.json) ---------- */
    var gradeDestaque = document.getElementById('grade-destaque');
    /* Lista de destaques já carregada — o terminal `projetos` lê
       daqui, para não fixar os projetos em código (ficaria
       desatualizado quando o projects.json mudar). */
    var projetosDestaque = [];

    function carregarDestaque() {
        if (!gradeDestaque) {
            return;
        }
        fetchComTimeout(URL_PROJETOS_JSON, { headers: { 'Accept': 'application/json' } })
            .then(function (resposta) {
                if (!resposta.ok) {
                    throw new Error('projects.json indisponível (' + resposta.status + ')');
                }
                return resposta.json();
            })
            .then(function (dados) {
                var lista = dados && Array.isArray(dados.projetos) ? dados.projetos : [];
                projetosDestaque = lista;
                limparGrade(gradeDestaque);
                if (lista.length === 0) {
                    gradeDestaque.appendChild(criarEl('p', 'estado-projetos', 'Nenhum projeto em destaque no momento.'));
                    return;
                }
                lista.forEach(function (proj, i) {
                    gradeDestaque.appendChild(criarCardProjeto(proj, i));
                });
                prepararRevelacao();
                aplicarFiltros();
            })
            .catch(function () {
                limparGrade(gradeDestaque);
                var nota = criarEl('p', 'estado-projetos', 'Os projetos em destaque não puderam ser carregados agora. ');
                var link = criarEl('a');
                link.setAttribute('href', 'https://github.com/ManoelVictorD?tab=repositories');
                link.setAttribute('target', '_blank');
                link.setAttribute('rel', 'noopener');
                link.textContent = 'Veja todos os projetos no GitHub.';
                nota.appendChild(link);
                gradeDestaque.appendChild(nota);
            });
    }

    /* ---------- Carregar todos os repositórios (API do GitHub) ----------
       Cache (P3-11): a resposta da API fica em localStorage por 6 h.
       - Cache fresco: a lista renderiza dele, sem requisição (a API
         sem autenticação tem limite de 60 req/h por IP — o cache
         evita gastar esse limite a cada visita).
       - API fora e cache expirado: mostra a cópia em cache com aviso
         de que pode estar desatualizada (melhor que seção vazia).
       - API fora e sem cache: a nota honesta de sempre (nada muda).
       localStorage pode não existir (navegador antigo, modo privado
       restritivo) ou estar cheio — tudo é try/catch e o site segue
       sem cache, como antes. */
    var gradeTodos = document.getElementById('grade-todos');
    var estadoTodos = document.getElementById('estado-todos');
    var CACHE_REPOS_CHAVE = 'portfolio:repos:v1';
    var CACHE_REPOS_TTL_MS = 6 * 60 * 60 * 1000; // 6 h

    function lerCacheRepos() {
        try {
            if (typeof localStorage === 'undefined') {
                return null;
            }
            var bruto = localStorage.getItem(CACHE_REPOS_CHAVE);
            if (!bruto) {
                return null;
            }
            var dados = JSON.parse(bruto);
            if (!dados || !Array.isArray(dados.repos) ||
                    typeof dados.salvoEm !== 'number') {
                return null;
            }
            return {
                repos: dados.repos,
                salvoEm: dados.salvoEm,
                fresco: (Date.now() - dados.salvoEm) < CACHE_REPOS_TTL_MS
            };
        } catch (e) {
            return null;
        }
    }

    function salvarCacheRepos(repos) {
        try {
            if (typeof localStorage === 'undefined') {
                return;
            }
            localStorage.setItem(CACHE_REPOS_CHAVE, JSON.stringify({
                salvoEm: Date.now(),
                repos: repos
            }));
        } catch (e) {
            /* Sem cache (armazenamento indisponível ou cheio) — o
               site continua funcionando, só sem o cache. */
        }
    }

    function mostrarEstadoTodos(texto) {
        if (estadoTodos) {
            estadoTodos.textContent = texto;
            estadoTodos.hidden = false;
        }
    }

    function renderizarRepos(repos) {
        var lista = (Array.isArray(repos) ? repos : [])
            .filter(function (repo) {
                /* Exclui o repo do perfil, o próprio portfólio
                   (autorreferente) e forks. */
                return repo && !repo.fork && repo.name !== REPO_PERFIL && repo.name !== REPO_PORTFOLIO;
            })
            .sort(function (a, b) {
                return new Date(b.updated_at) - new Date(a.updated_at);
            });
        limparGrade(gradeTodos);
        if (lista.length === 0) {
            gradeTodos.appendChild(criarEl('p', 'estado-projetos', 'Nenhum repositório público encontrado.'));
            return;
        }
        var ultimaAtividade = document.getElementById('ultima-atividade');
        if (ultimaAtividade && lista[0].updated_at) {
            var dataRecente = formatarData(lista[0].updated_at);
            if (dataRecente) {
                ultimaAtividade.textContent = 'Última atividade no GitHub: ' + dataRecente + '.';
                ultimaAtividade.hidden = false;
            }
        }
        lista.forEach(function (repo, i) {
            gradeTodos.appendChild(criarCardRepo(repo, i));
        });
        prepararRevelacao();
        aplicarFiltros();
    }

    /* Busca TODOS os repositórios públicos, página por página.
       A API devolve no máximo 100 por página; sem paginação, acima
       de 100 repos os mais antigos sumiam da grade. Percorre as
       páginas (page=1, 2, ...) até uma página trazer menos de 100
       itens e concatena tudo — a ordenação global por `updated` é
       preservada, porque a API ordena o conjunto inteiro antes de
       paginar. Teto de segurança: 50 páginas (5.000 repos). */
    function buscarTodosRepos() {
        var todos = [];
        var pagina = 1;
        function buscarPagina() {
            return fetchComTimeout(URL_API_REPOS + '&page=' + pagina, { headers: { 'Accept': 'application/vnd.github+json' } })
                .then(function (resposta) {
                    if (!resposta.ok) {
                        throw new Error('GitHub API indisponível (' + resposta.status + ')');
                    }
                    return resposta.json();
                })
                .then(function (repos) {
                    todos = todos.concat(repos);
                    if (repos.length === 100 && pagina < 50) {
                        pagina += 1;
                        return buscarPagina();
                    }
                    return todos;
                });
        }
        return buscarPagina();
    }

    function carregarTodos() {
        if (!gradeTodos) {
            return;
        }
        var cache = lerCacheRepos();
        if (cache && cache.fresco) {
            renderizarRepos(cache.repos);
            return;
        }
        buscarTodosRepos()
            .then(function (repos) {
                salvarCacheRepos(repos);
                renderizarRepos(repos);
            })
            .catch(function () {
                if (cache) {
                    renderizarRepos(cache.repos);
                    mostrarEstadoTodos('A lista abaixo é uma cópia em cache de ' + formatarData(new Date(cache.salvoEm).toISOString()) + ' — não foi possível atualizar agora (GitHub indisponível ou limite de requisições).');
                    return;
                }
                limparGrade(gradeTodos);
                mostrarEstadoTodos('Não foi possível carregar a lista ao vivo agora (GitHub indisponível ou limite de requisições). Os projetos em destaque acima continuam disponíveis.');
            });
    }

    /* ---------- Busca + filtro combinados ----------
       Busca: filtra as duas grades (destaque e ao vivo) por texto.
       Categoria: filtra só a grade de destaques (a lista ao vivo
       não tem categoria — ela sempre mostra todos os repositórios). */
    var filtroAtual = 'todos';
    var buscaAtual = '';
    var campoBusca = document.getElementById('busca-projetos');
    var botoesFiltro = document.querySelectorAll('.filtro-btn');
    var vazioDestaque = document.getElementById('vazio-destaque');
    var vazioTodos = document.getElementById('vazio-todos');

    function contarVisiveis(grade) {
        if (!grade) {
            return 0;
        }
        return grade.querySelectorAll('.projeto-card:not(.oculto)').length;
    }

    function aplicarFiltros() {
        if (gradeDestaque) {
            gradeDestaque.querySelectorAll('.projeto-card').forEach(function (card) {
                var categoriaOk = filtroAtual === 'todos' || card.getAttribute('data-category') === filtroAtual;
                var buscaOk = !buscaAtual || (card.getAttribute('data-busca') || '').indexOf(buscaAtual) !== -1;
                card.classList.toggle('oculto', !(categoriaOk && buscaOk));
            });
        }
        if (gradeTodos) {
            gradeTodos.querySelectorAll('.projeto-card').forEach(function (card) {
                var buscaOk = !buscaAtual || (card.getAttribute('data-busca') || '').indexOf(buscaAtual) !== -1;
                card.classList.toggle('oculto', !buscaOk);
            });
        }
        if (vazioDestaque) {
            vazioDestaque.hidden = !(gradeDestaque && gradeDestaque.querySelectorAll('.projeto-card').length > 0 && contarVisiveis(gradeDestaque) === 0);
        }
        if (vazioTodos) {
            vazioTodos.hidden = !(gradeTodos && gradeTodos.querySelectorAll('.projeto-card').length > 0 && contarVisiveis(gradeTodos) === 0);
        }
    }

    botoesFiltro.forEach(function (botao) {
        botao.addEventListener('click', function () {
            botoesFiltro.forEach(function (b) {
                b.classList.remove('ativo');
                b.setAttribute('aria-pressed', 'false');
            });
            botao.classList.add('ativo');
            botao.setAttribute('aria-pressed', 'true');
            filtroAtual = botao.getAttribute('data-filter') || 'todos';
            aplicarFiltros();
        });
    });

    if (campoBusca) {
        campoBusca.addEventListener('input', function () {
            buscaAtual = campoBusca.value.trim().toLowerCase();
            aplicarFiltros();
        });
    }

    /* ---------- Spotlight do cursor (luz que segue o mouse) ---------- */
    var spotlight = document.querySelector('.spotlight');
    var ponteiroFino = window.matchMedia('(pointer: fine)').matches;
    if (spotlight && ponteiroFino && !movimentoReduzido) {
        var spotlightPendente = false;
        document.addEventListener('mousemove', function (e) {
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
        document.querySelectorAll('.btn-primario, .btn-secundario, .btn-contato').forEach(function (btn) {
            btn.addEventListener('mousemove', function (e) {
                var r = btn.getBoundingClientRect();
                var dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
                var dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
                btn.style.transform = 'translate(' + (dx * 5).toFixed(1) + 'px,' + (dy * 4).toFixed(1) + 'px)';
            });
            btn.addEventListener('mouseleave', function () { btn.style.transform = ''; });
        });
    }

    /* ---------- Chips de stack filtram os projetos ---------- */
    var listaStacks = document.querySelector('.stack-chips');
    if (listaStacks) {
        listaStacks.querySelectorAll('li').forEach(function (chip) {
            chip.setAttribute('tabindex', '0');
            chip.setAttribute('role', 'button');
            chip.setAttribute('title', 'Filtrar projetos por ' + chip.textContent.trim());
        });
        function filtrarPorStack(tech) {
            botoesFiltro.forEach(function (b) {
                b.classList.remove('ativo');
                b.setAttribute('aria-pressed', 'false');
            });
            var btnTodos = document.querySelector('.filtro-btn[data-filter="todos"]');
            if (btnTodos) {
                btnTodos.classList.add('ativo');
                btnTodos.setAttribute('aria-pressed', 'true');
            }
            filtroAtual = 'todos';
            buscaAtual = tech.toLowerCase();
            if (campoBusca) { campoBusca.value = tech; }
            aplicarFiltros();
            var secProjetos = document.getElementById('projetos');
            if (secProjetos) {
                secProjetos.scrollIntoView({ behavior: movimentoReduzido ? 'auto' : 'smooth' });
            }
        }
        listaStacks.addEventListener('click', function (e) {
            var chip = e.target.closest('li');
            if (chip) { filtrarPorStack(chip.textContent.trim()); }
        });
        listaStacks.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                var chip = e.target.closest('li');
                if (chip) { e.preventDefault(); filtrarPorStack(chip.textContent.trim()); }
            }
        });
    }

    /* ---------- Terminal (easter egg — tecla ` ou botão no rodapé) ---------- */
    var terminal = document.getElementById('terminal');
    var terminalSaida = document.getElementById('terminal-saida');
    var terminalEntrada = document.getElementById('terminal-entrada');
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
                var a = criarEl('a', null, item.rotulo);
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

    /* ---------- Iniciar carregamento dos projetos ---------- */
    carregarDestaque();
    carregarTodos();
})();
