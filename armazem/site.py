"""Monta o site: copia as páginas e gera o arquivo de dados a partir do armazém."""

from __future__ import annotations

import json
import shutil

import duckdb

from armazem.carregar import BANCO, RAIZ

SAIDA = RAIZ / "_site"


def dados() -> dict:
    with duckdb.connect(str(BANCO), read_only=True) as db:
        def ler(sql: str) -> list[tuple]:
            return db.execute(sql).fetchall()

        pessoas = ler("SELECT pessoa_id, nome FROM ouro.dim_pessoa ORDER BY pessoa_id")
        posicao = {p: i for i, (p, _) in enumerate(pessoas)}
        equipe: dict[str, dict[str, list[int]]] = {}
        for filme, pessoa, papel in ler("SELECT filme_id, pessoa_id, papel FROM ouro.ponte_credito ORDER BY ALL"):
            equipe.setdefault(filme, {"direcao": [], "fotografia": []})[papel].append(posicao[pessoa])
        filmes = [[t, a, equipe[f]["direcao"], equipe[f]["fotografia"]] for f, t, a in ler("SELECT filme_id, titulo, ano FROM ouro.dim_filme ORDER BY ano, titulo") if f in equipe]
        oscar = ler(
            """SELECT titulo, ano, bool_or(area = 'fotografia') AS foto, bool_or(area = 'efeitos') AS efeitos
            FROM ouro.fato_indicacao JOIN ouro.dim_premio USING (premio_id) JOIN ouro.dim_filme USING (filme_id)
            WHERE venceu AND premio = 'Oscar' GROUP BY filme_id, titulo, ano ORDER BY ano, titulo"""
        )
        numeros = ler("SELECT (SELECT count(*) FROM ouro.dim_filme), count(*) FILTER (fotografa), count(*) FILTER (dirige), (SELECT min(ano) FROM ouro.dim_filme) FROM ouro.dim_pessoa")[0]
    return {
        "pessoas": [n for _, n in pessoas], "filmes": filmes, "numeros": numeros,
        "oscar": [[t, a, int(f), int(e)] for t, a, f, e in oscar],
    }


def construir() -> None:
    shutil.rmtree(SAIDA, ignore_errors=True)
    shutil.copytree(RAIZ / "site", SAIDA)
    (SAIDA / "dados.json").write_text(json.dumps(dados(), ensure_ascii=False, separators=(",", ":")))


if __name__ == "__main__":
    construir()
    print(f"site em _site, com {(SAIDA / 'dados.json').stat().st_size // 1024} KB de dados")
