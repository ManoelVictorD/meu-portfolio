#!/usr/bin/env python3
"""Gera data/repos.json — snapshot local da lista de repositórios públicos.

Por que existe um snapshot (A39, 2026-12-10): o site buscava a lista ao
vivo, no navegador, em https://api.github.com/users/ManoelVictorD/repos
sem autenticação. A API sem autenticação tem limite de 60 req/h por IP;
num runner compartilhado (ou qualquer rede com o limite esgotado) ela
devolve 403 — e o Chrome registra "Failed to load resource: 403" no
console, o que reprova o job "Console silencioso (A39)", que exige ZERO
mensagens. Nenhum tratamento de erro em JS suprime essa entrada: ela é
emitida pelo navegador para a requisição que falhou. A única correção
robusta é o navegador não chamar a API: a página lê este arquivo local
(mesma origem, nunca dá 403) e a lista é regenerada pelo workflow
`.github/workflows/atualizar-repos.yml` (diário + manual), com o token
do GitHub Actions (limite de 5.000 req/h, sem 403).

Uso:
  GH_TOKEN=<token> python3 scripts/atualizar-repos.py [--out CAMINHO]
Sem GH_TOKEN, usa a API sem autenticação (suficiente para 1-2 páginas).
Só a stdlib — nada para instalar.

O arquivo gerado é determinístico (chaves ordenadas, indentação fixa,
ordem por updated_at decrescente): sem mudança na lista, o diff é vazio
e o workflow não commita nada.
"""

import json
import os
import sys
import urllib.error
import urllib.request

USUARIO = "ManoelVictorD"
API = "https://api.github.com"

# Só os campos que script.js (criarCardRepo/renderizarRepos) usa.
CAMPOS = (
    "name",
    "description",
    "language",
    "stargazers_count",
    "fork",
    "html_url",
    "updated_at",
)


def buscar_todos(token):
    todos = []
    pagina = 1
    while True:
        url = (
            f"{API}/users/{USUARIO}/repos?per_page=100&sort=updated"
            f"&page={pagina}"
        )
        req = urllib.request.Request(url)
        req.add_header("Accept", "application/vnd.github+json")
        req.add_header("X-GitHub-Api-Version", "2022-11-28")
        if token:
            req.add_header("Authorization", f"Bearer {token}")
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                # Teto de bytes: resposta gigante/adulterada não é lida
                # inteira para a memória (A20).
                bruto = resp.read(5_000_001)
                if len(bruto) > 5_000_000:
                    raise SystemExit(
                        "resposta da API acima de 5 MB — snapshot NÃO gerado."
                    )
                pagina_dados = json.loads(bruto.decode("utf-8"))
        except urllib.error.HTTPError as exc:
            raise SystemExit(
                f"API do GitHub devolveu HTTP {exc.code} em {url} — "
                "snapshot NÃO gerado."
            ) from exc
        if not isinstance(pagina_dados, list):
            raise SystemExit(
                f"resposta inesperada da API em {url} (não é lista) — "
                "snapshot NÃO gerado."
            )
        todos.extend(pagina_dados)
        if len(pagina_dados) < 100 or pagina >= 50:
            break
        pagina += 1
    return todos


def aparar(repos):
    """Valida e reduz cada repo aos campos usados pela página."""
    aparados = []
    for repo in repos:
        if not isinstance(repo, dict):
            raise SystemExit(
                "item da lista não é objeto — snapshot NÃO gerado."
            )
        nome = repo.get("name")
        url = repo.get("html_url")
        if not isinstance(nome, str) or not nome:
            raise SystemExit(
                "repo sem 'name' válido — snapshot NÃO gerado."
            )
        if not isinstance(url, str) or not url.startswith(
            "https://github.com/"
        ):
            raise SystemExit(
                f"repo {nome!r} sem 'html_url' válido — snapshot NÃO gerado."
            )
        for campo in CAMPOS:
            valor = repo.get(campo)
            if valor is not None and not isinstance(
                valor, (str, int, float, bool)
            ):
                raise SystemExit(
                    f"repo {nome!r} com campo {campo!r} de tipo inesperado "
                    "— snapshot NÃO gerado."
                )
            if campo in ("description", "language", "updated_at") and \
                    valor is not None and not isinstance(valor, str):
                raise SystemExit(
                    f"repo {nome!r} com {campo!r} não-texto "
                    "— snapshot NÃO gerado."
                )
        aparados.append({campo: repo.get(campo) for campo in CAMPOS})
    aparados.sort(key=lambda r: r.get("updated_at") or "", reverse=True)
    return aparados


def main(argv):
    saida = None
    for i, arg in enumerate(argv):
        if arg == "--out" and i + 1 < len(argv):
            saida = argv[i + 1]
    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    if saida is None:
        saida = os.path.join(raiz, "data", "repos.json")
    token = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
    repos = aparar(buscar_todos(token))
    os.makedirs(os.path.dirname(saida), exist_ok=True)
    texto = json.dumps(repos, indent=2, sort_keys=True, ensure_ascii=False)
    with open(saida, "w", encoding="utf-8") as fh:
        fh.write(texto + "\n")
    print(f"{len(repos)} repositórios em {saida}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
