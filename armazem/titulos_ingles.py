"""Busca no Wikidata o título em inglês de cada filme do retrato mais novo."""

from __future__ import annotations

import csv
import io
import sys
import time
import urllib.parse
import urllib.request

from armazem.carregar import RAIZ

LOTE = 300
SERVIDOR = "https://query.wikidata.org/sparql"
AGENTE = "cinema-em-dados (https://github.com/anac-borba/cinema-em-dados)"


def buscar(codigos: list[str]) -> list[dict[str, str]]:
    lista = " ".join(f"wd:{c}" for c in codigos)
    consulta = f"SELECT ?f ?t WHERE {{ VALUES ?f {{ {lista} }} ?f rdfs:label ?t FILTER(lang(?t) = 'en') }}"
    pedido = urllib.request.Request(SERVIDOR, data=urllib.parse.urlencode({"query": consulta}).encode(), headers={"Accept": "text/csv", "User-Agent": AGENTE})
    for espera in (5, 20, 60, 0):
        try:
            with urllib.request.urlopen(pedido, timeout=90) as r:
                return list(csv.DictReader(io.StringIO(r.read().decode())))
        except OSError:
            if not espera:
                raise
            time.sleep(espera)
    return []


def principal() -> None:
    retrato = max((RAIZ / "dados").iterdir())
    with (retrato / "filmes.csv").open(newline="") as f:
        codigos = sorted({linha["filme"].rsplit("/", 1)[-1] for linha in csv.DictReader(f)}, key=lambda c: int(c[1:]))
    saida = csv.writer(sys.stdout, lineterminator="\n")
    saida.writerow(["filme_id", "titulo_en"])
    for i in range(0, len(codigos), LOTE):
        for linha in sorted(buscar(codigos[i:i + LOTE]), key=lambda x: int(x["f"].rsplit("/Q", 1)[-1])):
            saida.writerow([linha["f"].rsplit("/", 1)[-1], linha["t"]])
        time.sleep(1)


if __name__ == "__main__":
    principal()
