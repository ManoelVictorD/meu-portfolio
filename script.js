/* ============================================================
   Portfólio — Manoel Victor Duarte
   Projetos + filtro/busca + chips de stack. Interações gerais
   vivem em js/interacoes.js, utilitários de DOM em js/dom.js e
   o terminal em js/terminal.js (divisão do monolito, A89/F68,
   17/12/2026) — carregados nesta ordem no index.html.
   Projetos: destaques DINÂMICOS — todos os repositórios públicos
   (do snapshot local data/repos.json) + o e-book — em carrossel
   que rola sozinho; e lista ao vivo do mesmo snapshot (sem chave,
   sem custo, sem chamada à API no navegador).
   Segurança: todo dado externo é renderizado via DOM
   (textContent / createElement) — nunca innerHTML com dados.
   ============================================================ */
(function () {
    'use strict';

    var criarEl = window.PortfolioDom.criarEl;
    var criarIcone = window.PortfolioDom.criarIcone;
    var limparGrade = window.PortfolioDom.limparGrade;
    var criarCardLink = window.PortfolioDom.criarLinkProjeto;
    var criarListaTech = window.PortfolioDom.criarListaTech;
    var movimentoReduzido = window.PortfolioInteracoes.movimentoReduzido;
    var prepararRevelacao = window.PortfolioInteracoes.prepararRevelacao;


    /* ============================================================
       PROJETOS — portfólio vivo
       - Destaques: todos os repositórios públicos (do snapshot
         local data/repos.json) + o e-book, em carrossel que rola
         sozinho. Repo novo entra sem editar o site: o workflow
         .github/workflows/atualizar-repos.yml regenera o snapshot
         todo dia (scripts/atualizar-repos.py).
       - Todos os projetos: o mesmo snapshot local, sem chave e sem
         custo. Um repositório público novo aparece sozinho depois
         da atualização diária.
       - Por que snapshot e não a API ao vivo (A39, 2026-12-10): a
         API sem autenticação tem limite de 60 req/h por IP; com o
         limite esgotado ela devolve 403 e o Chrome registra
         "Failed to load resource" no console — e nenhum tratamento
         de erro em JS suprime essa entrada. O arquivo local (mesma
         origem) nunca dá 403, então o console fica silencioso.
       - Se qualquer carregamento falhar, a seção mostra uma nota
         honesta em vez de quebrar ou exibir erro técnico.
       ============================================================ */
    var URL_DADOS_REPOS = 'data/repos.json';
    var REPO_PERFIL = 'ManoelVictorD';
    var REPO_PORTFOLIO = 'meu-portfolio';

    /* O e-book é a única publicação em destaque que não é um
       repositório — por isso não vem da API do GitHub. Fica aqui
       como dado fixo (mesmo conteúdo do projects.json, que segue
       no repositório) para nada ser removido dos destaques. */
    var EBOOK_DESTAQUE = {
        id: 'ebook-ia-futuro-agora',
        titulo: 'IA, o Futuro é Agora',
        categoria: 'publicacoes',
        categoriaRotulo: 'Publicações',
        descricao: 'Livro sobre Prompt Engineering e UX aplicada à IA Generativa. E-book · 64 páginas.',
        tecnologias: ['E-book', 'IA Generativa', 'Prompt Engineering'],
        url: 'https://hotm.art/S5UQdwQR',
        rotuloLink: 'Comprar o e-book',
        tipo: 'publicacao'
    };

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
        card.appendChild(criarCardLink(proj.url, proj.rotuloLink || 'Ver no GitHub', proj.titulo || ''));
        return card;
    }

    /* Texto visível nunca leva travessão (regra do Manoel, 20/12/2026):
       descrição de repositório entra no card com pontuação comum. */
    function textoVisivel(texto) {
        if (typeof texto !== 'string') return '';
        return texto.replace(/\s*\u2014\s*/g, ', ').replace(/(\d)\s*\u2013\s*(\d)/g, '$1 a $2').replace(/\s*\u2013\s*/g, ', ');
    }

    /* ---------- Card de repositório (do snapshot local) ---------- */
    function criarCardRepo(repo, indice) {
        var card = criarEl('article', 'projeto-card revelar');
        var numero = criarEl('span', 'projeto-numero', ('0' + (indice + 1)).slice(-2));
        numero.setAttribute('aria-hidden', 'true');
        card.appendChild(numero);
        var busca = [repo.name, repo.description || '', repo.language || ''].join(' ').toLowerCase();
        card.setAttribute('data-busca', busca);

        card.appendChild(criarEl('p', 'projeto-categoria', 'Repositório GitHub'));
        card.appendChild(criarEl('h3', null, repo.name || 'Repositório'));
        card.appendChild(criarEl('p', null, textoVisivel(repo.description) || 'Sem descrição no repositório.'));

        var meta = criarEl('p', 'projeto-meta');
        if (repo.language) {
            var lang = criarEl('span', 'projeto-linguagem');
            var ponto = criarEl('span', 'ponto-linguagem');
            ponto.style.backgroundColor = CORES_LINGUAGEM[repo.language] || '#2BD9BE';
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

        card.appendChild(criarCardLink(repo.html_url, 'Ver no GitHub', 'repositório ' + (repo.name || '')));
        return card;
    }

    /* ---------- Carregar destaques (projects.json) ---------- */
    var gradeDestaque = document.getElementById('grade-destaque');
    var carrosselDestaque = document.getElementById('carrossel-destaque');
    var controlesDestaque = /** @type {HTMLElement|null} */ (document.querySelector('.carrossel-controles'));
    var pontosDestaque = document.getElementById('pontos-destaque');
    var btnDestaqueAnterior = document.getElementById('destaque-anterior');
    var btnDestaqueProximo = document.getElementById('destaque-proximo');
    /* Lista de destaques já carregada — o terminal `projetos` lê
       daqui (título + tecnologias de cada item). */
    var projetosDestaque = [];
    window.PortfolioDestaques = projetosDestaque;
    var INTERVALO_CARROSSEL_MS = 4500;
    var temporizadorCarrossel = null;
    var carrosselPausado = false;
    var carrosselIniciado = false;

    /* Categoria do card de destaque para um repositório: o filtro
       por categoria só existe nos destaques, e os repositórios não
       trazem categoria no snapshot. Regra simples e documentada:
       linguagens de dados/IA (Python, Jupyter, R) → "IA & Dados";
       o resto (web, apps, desktop, IoT) → "Web". */
    var LINGUAGENS_IA_DADOS = ['Python', 'Jupyter Notebook', 'R'];
    function categoriaParaRepo(repo) {
        if (repo && LINGUAGENS_IA_DADOS.indexOf(repo.language) !== -1) {
            return { categoria: 'ia-dados', rotulo: 'IA & Dados' };
        }
        return { categoria: 'web', rotulo: 'Web' };
    }

    /* ---------- Carrossel de destaques ----------
       Uma "página" é a largura do trilho: os pontos contam
       ceil(largura total / largura visível), então se adaptam a
       telas de qualquer tamanho e ao filtro (cards ocultos não
       contam para a largura total). */
    function totalPaginasCarrossel() {
        if (!gradeDestaque || !gradeDestaque.clientWidth) {
            return 1;
        }
        return Math.max(1, Math.ceil(gradeDestaque.scrollWidth / gradeDestaque.clientWidth));
    }

    function paginaAtualCarrossel() {
        if (!gradeDestaque || !gradeDestaque.clientWidth) {
            return 0;
        }
        return Math.min(
            totalPaginasCarrossel() - 1,
            Math.round(gradeDestaque.scrollLeft / gradeDestaque.clientWidth)
        );
    }

    function atualizarPontosCarrossel(ativa) {
        if (!pontosDestaque) {
            return;
        }
        var total = totalPaginasCarrossel();
        var existentes = pontosDestaque.querySelectorAll('.carrossel-ponto');
        if (existentes.length !== total) {
            limparGrade(pontosDestaque);
            for (var i = 0; i < total; i++) {
                (function (pagina) {
                    var ponto = criarEl('button', 'carrossel-ponto');
                    ponto.setAttribute('type', 'button');
                    ponto.setAttribute('aria-label', 'Ir para a página ' + (pagina + 1) + ' dos projetos em destaque');
                    ponto.addEventListener('click', function () {
                        irParaPaginaCarrossel(pagina);
                    });
                    pontosDestaque.appendChild(ponto);
                })(i);
            }
        }
        if (controlesDestaque) {
            /* Sem mais de uma página, os controles não servem para
               nada — ficam ocultos (caso do fallback com só o
               e-book, ou de uma tela muito larga). */
            controlesDestaque.hidden = total <= 1;
        }
        var pontos = pontosDestaque.querySelectorAll('.carrossel-ponto');
        var indiceAtivo = typeof ativa === 'number' ? ativa : paginaAtualCarrossel();
        pontos.forEach(function (ponto, i) {
            ponto.classList.toggle('ativo', i === indiceAtivo);
            if (i === indiceAtivo) {
                ponto.setAttribute('aria-current', 'true');
            } else {
                ponto.removeAttribute('aria-current');
            }
        });
    }

    function pararTemporizadorCarrossel() {
        if (temporizadorCarrossel !== null) {
            clearInterval(temporizadorCarrossel);
            temporizadorCarrossel = null;
        }
    }

    function reiniciarTemporizadorCarrossel() {
        pararTemporizadorCarrossel();
        /* Sem movimento (prefers-reduced-motion) ou sem layout real
           (jsdom: clientWidth 0) o avanço automático não começa —
           no segundo caso, o temporizador manteria o processo dos
           testes vivo para sempre. */
        if (movimentoReduzido || carrosselPausado || !gradeDestaque || !gradeDestaque.clientWidth) {
            return;
        }
        temporizadorCarrossel = setInterval(function () {
            if (document.hidden) {
                return;
            }
            irParaPaginaCarrossel(paginaAtualCarrossel() + 1);
        }, INTERVALO_CARROSSEL_MS);
    }

    function irParaPaginaCarrossel(pagina) {
        if (!gradeDestaque) {
            return;
        }
        var total = totalPaginasCarrossel();
        var destino = ((pagina % total) + total) % total; /* volta ao início no fim */
        gradeDestaque.scrollTo({
            left: destino * gradeDestaque.clientWidth,
            behavior: movimentoReduzido ? 'auto' : 'smooth'
        });
        atualizarPontosCarrossel(destino);
        reiniciarTemporizadorCarrossel();
    }

    function iniciarCarrosselDestaque() {
        if (!gradeDestaque || !carrosselDestaque || carrosselIniciado) {
            return;
        }
        carrosselIniciado = true;
        atualizarPontosCarrossel(0);
        gradeDestaque.addEventListener('scroll', function () {
            atualizarPontosCarrossel();
        }, { passive: true });
        if (btnDestaqueAnterior) {
            btnDestaqueAnterior.addEventListener('click', function () {
                irParaPaginaCarrossel(paginaAtualCarrossel() - 1);
            });
        }
        if (btnDestaqueProximo) {
            btnDestaqueProximo.addEventListener('click', function () {
                irParaPaginaCarrossel(paginaAtualCarrossel() + 1);
            });
        }
        /* Passar o mouse pausa o avanço; ao sair, ele recomeça. */
        carrosselDestaque.addEventListener('mouseenter', function () {
            carrosselPausado = true;
            pararTemporizadorCarrossel();
        });
        carrosselDestaque.addEventListener('mouseleave', function () {
            carrosselPausado = false;
            reiniciarTemporizadorCarrossel();
        });
        window.addEventListener('resize', function () {
            atualizarPontosCarrossel();
        });
        reiniciarTemporizadorCarrossel();
    }

    /* ---------- Carregar destaques (snapshot local + e-book) ----------
       Mesma fonte e mesmo filtro da lista ao vivo: todos os
       repositórios públicos, sem forks, sem o repo do perfil e sem
       o próprio portfólio — ordenados por atualização. O e-book
       fecha a vitrine (é o único item que não é repositório). */
    function renderizarDestaque(repos) {
        var lista = (Array.isArray(repos) ? repos : [])
            .filter(function (repo) {
                return repo && !repo.fork && repo.name !== REPO_PERFIL && repo.name !== REPO_PORTFOLIO;
            })
            .sort(function (a, b) {
                return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
            });
        limparGrade(gradeDestaque);
        projetosDestaque = [];
        window.PortfolioDestaques = projetosDestaque;
        lista.forEach(function (repo, i) {
            var card = criarCardRepo(repo, i);
            var cat = categoriaParaRepo(repo);
            card.setAttribute('data-category', cat.categoria);
            var rotulo = card.querySelector('.projeto-categoria');
            if (rotulo) {
                rotulo.textContent = cat.rotulo;
            }
            gradeDestaque.appendChild(card);
            projetosDestaque.push({
                titulo: repo.name || 'Repositório',
                tecnologias: repo.language ? [repo.language] : []
            });
        });
        gradeDestaque.appendChild(criarCardProjeto(EBOOK_DESTAQUE, lista.length));
        projetosDestaque.push({ titulo: EBOOK_DESTAQUE.titulo, tecnologias: EBOOK_DESTAQUE.tecnologias });
        prepararRevelacao();
        aplicarFiltros();
        iniciarCarrosselDestaque();
    }

    function carregarDestaque() {
        if (!gradeDestaque) {
            return;
        }
        obterRepos()
            .then(function (repos) {
                renderizarDestaque(repos);
            })
            .catch(function () {
                /* Snapshot fora e sem cache: os destaques não podem vir
                   do snapshot, mas o e-book (dado fixo) continua visível
                   — a vitrine nunca fica vazia. */
                limparGrade(gradeDestaque);
                gradeDestaque.appendChild(criarCardProjeto(EBOOK_DESTAQUE, 0));
                projetosDestaque = [{ titulo: EBOOK_DESTAQUE.titulo, tecnologias: EBOOK_DESTAQUE.tecnologias }];
                window.PortfolioDestaques = projetosDestaque;
                var nota = criarEl('p', 'estado-projetos', 'Os repositórios não puderam ser carregados agora (dados indisponíveis). ');
                var link = criarEl('a');
                link.setAttribute('href', 'https://github.com/ManoelVictorD?tab=repositories');
                link.setAttribute('target', '_blank');
                link.setAttribute('rel', 'noopener');
                link.textContent = 'Veja todos os projetos no GitHub.';
                nota.appendChild(link);
                gradeDestaque.appendChild(nota);
                prepararRevelacao();
                aplicarFiltros();
                iniciarCarrosselDestaque();
            });
    }

    /* ---------- Carregar todos os repositórios (snapshot local) ----------
       Cache (P3-11): o snapshot lido fica em localStorage por 6 h.
       - Cache fresco: a lista renderiza dele, sem requisição.
       - Snapshot fora e cache expirado: mostra a cópia em cache com
         aviso de que pode estar desatualizada (melhor que seção vazia).
       - Snapshot fora e sem cache: a nota honesta de sempre (nada muda).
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
                    typeof dados.salvoEm !== 'number' ||
                    !isFinite(dados.salvoEm) || dados.repos.length > 1000) {
                return null;
            }
            // Cada item validado (tipos e tamanhos) antes de renderizar:
            // cache adulterado não vira 100 mil cards nem quebra a grade.
            var reposFiltrados = dados.repos.filter(function (repo) {
                return repo && typeof repo === 'object' &&
                    typeof repo.name === 'string' && repo.name.length <= 200 &&
                    (repo.html_url == null ||
                        (typeof repo.html_url === 'string' &&
                         repo.html_url.length <= 500)) &&
                    (repo.description == null ||
                        (typeof repo.description === 'string' &&
                         repo.description.length <= 2000)) &&
                    (repo.language == null ||
                        (typeof repo.language === 'string' &&
                         repo.language.length <= 100));
            });
            // Entradas inválidas são descartadas; as válidas renderizam.
            var idade = Date.now() - dados.salvoEm;
            return {
                repos: reposFiltrados,
                salvoEm: dados.salvoEm,
                // salvoEm no futuro nunca é "fresco" (cache eterno).
                fresco: idade >= 0 && idade < CACHE_REPOS_TTL_MS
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
                return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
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

    /* ---------- Fonte única de repositórios (snapshot + cache) ----------
       Destaques e lista ao vivo usam a MESMA leitura, para o snapshot
       ser buscado uma só vez por visita. Uma única promessa é
       compartilhada: quem chamar primeiro dispara a leitura (ou lê o
       cache fresco); os demais reutilizam o resultado. Se a leitura
       falhar e houver cache (mesmo expirado), a cópia é usada e o
       carregarTodos avisa; sem cache, a promessa rejeita. */
    var promessaRepos = null;
    var cacheExpiradoRepos = null;

    function obterRepos() {
        if (promessaRepos) {
            return promessaRepos;
        }
        var cache = lerCacheRepos();
        if (cache && cache.fresco) {
            promessaRepos = Promise.resolve(cache.repos);
            return promessaRepos;
        }
        promessaRepos = buscarSnapshotRepos()
            .then(function (repos) {
                salvarCacheRepos(repos);
                return repos;
            })
            .catch(function (erro) {
                if (cache) {
                    cacheExpiradoRepos = cache;
                    return cache.repos;
                }
                throw erro;
            });
        return promessaRepos;
    }

    /* Lê o snapshot local (data/repos.json) com a lista de todos os
       repositórios públicos. O snapshot é gerado pelo workflow
       .github/workflows/atualizar-repos.yml (scripts/atualizar-repos.py)
       e já vem ordenado por updated_at — a renderização ordena de
       novo por segurança. O arquivo tem exatamente os campos que
       criarCardRepo usa; qualquer outro campo da API foi descartado
       na geração. Se o arquivo não existir ou vier inválido, a
       promessa rejeita e cai no fallback honesto (cache expirado ou
       nota), como antes. */
    function buscarSnapshotRepos() {
        return fetchComTimeout(URL_DADOS_REPOS, { headers: { 'Accept': 'application/json' } })
            .then(function (resposta) {
                if (!resposta.ok) {
                    throw new Error('Snapshot de repositórios indisponível (' + resposta.status + ')');
                }
                return resposta.json();
            })
            .then(function (repos) {
                if (!Array.isArray(repos)) {
                    throw new Error('Snapshot de repositórios inválido (não é lista)');
                }
                return repos;
            });
    }

    function carregarTodos() {
        if (!gradeTodos) {
            return;
        }
        obterRepos()
            .then(function (repos) {
                renderizarRepos(repos);
                if (cacheExpiradoRepos) {
                    mostrarEstadoTodos('A lista abaixo é uma cópia em cache de ' + formatarData(new Date(cacheExpiradoRepos.salvoEm).toISOString()) + '. Não foi possível atualizar agora, dados indisponíveis.');
                }
            })
            .catch(function () {
                limparGrade(gradeTodos);
                mostrarEstadoTodos('Não foi possível carregar a lista de projetos agora (dados indisponíveis). Os projetos em destaque acima continuam disponíveis.');
            });
    }

    /* ---------- Busca + filtro combinados ----------
       Busca: filtra as duas grades (destaque e ao vivo) por texto.
       Categoria: filtra só a grade de destaques (a lista ao vivo
       não tem categoria — ela sempre mostra todos os repositórios). */
    var filtroAtual = 'todos';
    var buscaAtual = '';
    var campoBusca = /** @type {HTMLInputElement|null} */ (document.getElementById('busca-projetos'));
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
        /* O filtro muda quantos cards ficam visíveis — os pontos do
           carrossel precisam acompanhar (uma página a menos, por
           exemplo). Sem efeito antes do carrossel existir. */
        atualizarPontosCarrossel();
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

    /* ---------- Chips de stack filtram os projetos ---------- */
    var listaStacks = document.querySelector('.stack-chips');
    if (listaStacks) {
        /* Chips são <button> reais no HTML (axe: li com role=button
           quebrava a semântica de lista — corrigido 17/12/2026). */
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
            var chip = /** @type {Element|null} */ (e.target).closest('.stack-chip');
            if (chip) { filtrarPorStack(chip.textContent.trim()); }
        });
    }

    /* ---------- Iniciar carregamento dos projetos ---------- */
    carregarDestaque();
    carregarTodos();
})();
