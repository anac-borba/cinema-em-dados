"""Tira um retrato novo do Wikidata e guarda no lugar do anterior, se ele chegou inteiro."""

from __future__ import annotations

import csv
import io
import shutil
import sys
import time
import urllib.parse
import urllib.request
from collections.abc import Callable
from datetime import UTC, datetime
from pathlib import Path

from armazem.carregar import CONTRATO, RAIZ

LOTE = 300
QUEDA = 0.05
SERVIDOR = "https://query.wikidata.org/sparql"
AGENTE = "cinema-em-dados (https://github.com/anac-borba/cinema-em-dados)"
CONSULTAS = ("filmes", "fotografia", "direcao", "premios")
TITULOS = "SELECT ?f ?t WHERE {{ VALUES ?f {{ {lista} }} ?f rdfs:label ?t FILTER(lang(?t) = 'en') }}"
MULHERES = "SELECT DISTINCT ?f WHERE {{ VALUES ?f {{ {lista} }} VALUES ?g {{ wd:Q6581072 wd:Q1052281 }} ?f wdt:P21 ?g }}"
ASSISTIR = """SELECT DISTINCT ?f ?onde ?codigo WHERE {{ VALUES ?f {{ {lista} }}
  {{ ?f wdt:P10 ?v BIND('commons' AS ?onde) BIND(STRAFTER(STR(?v), 'Special:FilePath/') AS ?codigo) }} UNION {{ ?f wdt:P724 ?codigo BIND('archive' AS ?onde) }} }}"""

Linhas = list[dict[str, str]]


class RetratoRuim(Exception):
    pass


def consultar(consulta: str, esperas: tuple[int, ...] = (15, 60, 180, 0)) -> Linhas:
    pedido = urllib.request.Request(SERVIDOR, data=urllib.parse.urlencode({"query": consulta}).encode(), headers={"Accept": "text/csv", "User-Agent": AGENTE})
    for espera in esperas:
        try:
            with urllib.request.urlopen(pedido, timeout=120) as r:
                texto = r.read().decode("utf-8-sig")
            if "TimeoutException" not in texto:
                return list(csv.DictReader(io.StringIO(texto)))
            erro: Exception = RetratoRuim("a consulta passou do tempo do Wikidata")
        except OSError as e:
            erro = e
        if not espera:
            raise erro
        time.sleep(espera)
    return []


def em_lotes(modelo: str, codigos: list[str], perguntar: Callable[[str], Linhas], pausa: float = 1) -> Linhas:
    linhas: Linhas = []
    for i in range(0, len(codigos), LOTE):
        linhas += perguntar(modelo.format(lista=" ".join(f"wd:{c}" for c in codigos[i:i + LOTE])))
        time.sleep(pausa)
    return linhas


def codigos(linhas: Linhas, campo: str) -> list[str]:
    return sorted({x[campo].rsplit("/", 1)[-1] for x in linhas if "/entity/Q" in x[campo]}, key=lambda c: int(c[1:]))


def ler(arquivo: Path) -> Linhas:
    with arquivo.open(newline="", encoding="utf-8-sig") as f:
        return list(csv.DictReader(f))


def gravar(arquivo: Path, campos: list[str], linhas: Linhas) -> None:
    with arquivo.open("w", newline="") as f:
        saida = csv.DictWriter(f, campos, lineterminator="\n", extrasaction="ignore")
        saida.writeheader()
        saida.writerows(sorted(linhas, key=lambda x: [x[c] for c in campos]))


def conferir(nome: str, novas: Linhas, antigas: Linhas) -> None:
    """Uma resposta cortada pelo Wikidata chega sem erro nenhum. O tamanho é o que denuncia."""
    if not novas and not antigas:
        return
    if not novas or set(novas[0]) != set(CONTRATO[nome]):
        raise RetratoRuim(f"{nome}: vieram colunas diferentes ou nenhuma linha")
    if len(novas) < len(antigas) * (1 - QUEDA):
        raise RetratoRuim(f"{nome}: vieram {len(novas)} linhas, e o retrato anterior tem {len(antigas)}")


def atualizar(raiz: Path = RAIZ, perguntar: Callable[[str], Linhas] = consultar, hoje: str | None = None, pausa: float = 1) -> str:
    antigo = max((raiz / "dados").iterdir())
    dia = hoje or datetime.now(UTC).date().isoformat()
    novas = {nome: perguntar((RAIZ / f"consultas/{nome}.rq").read_text()) for nome in CONSULTAS}
    antigas = {nome: ler(antigo / f"{nome}.csv") for nome in CONTRATO}
    for nome in CONSULTAS:
        conferir(nome, novas[nome], antigas[nome])
    novas["titulos_ingles"] = [{"filme_id": x["f"].rsplit("/", 1)[-1], "titulo_en": x["t"]} for x in em_lotes(TITULOS, codigos(novas["filmes"], "filme"), perguntar, pausa)]
    novas["mulheres"] = [{"pessoa_id": x["f"].rsplit("/", 1)[-1]} for x in em_lotes(MULHERES, codigos(novas["fotografia"], "pessoa"), perguntar, pausa)]
    novas["assistir"] = [{"filme_id": x["f"].rsplit("/", 1)[-1], "onde": x["onde"], "codigo": x["codigo"]} for x in em_lotes(ASSISTIR, codigos(novas["filmes"], "filme"), perguntar, pausa)]
    for nome in CONTRATO:
        conferir(nome, novas[nome], antigas[nome])

    pasta = raiz / "dados" / dia
    pasta.mkdir(exist_ok=True)
    for nome, campos in CONTRATO.items():
        gravar(pasta / f"{nome}.csv", campos, novas[nome])
    if antigo != pasta:
        shutil.rmtree(antigo)
    return resumo(antigas["filmes"], novas["filmes"], antigo.name, dia)


def resumo(antes: Linhas, depois: Linhas, de: str, ate: str) -> str:
    a, d = ({x["filme"]: x for x in linhas} for linhas in (antes, depois))
    entrou = sorted((d[f] for f in d.keys() - a.keys()), key=lambda x: (x["ano"], x["filmeLabel"]), reverse=True)
    nomes = "\n".join(f"- {x['filmeLabel']} ({x['ano']})" for x in entrou[:20])
    return f"### De {de} a {ate}\n\n{len(entrou)} filmes entraram, {len(a.keys() - d.keys())} saíram. São {len(d)}.\n\n{nomes}\n"


if __name__ == "__main__":
    try:
        print(atualizar())
    except (RetratoRuim, OSError) as e:
        sys.exit(f"O retrato antigo foi mantido. {e}")
