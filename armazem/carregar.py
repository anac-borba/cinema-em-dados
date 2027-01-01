"""Leva os arquivos do Wikidata para a camada bronze. Cada pasta de dados/ é um retrato, com a data em que foi tirado."""

from __future__ import annotations

import os
import sys
from datetime import date
from pathlib import Path

import duckdb

RAIZ = Path(__file__).resolve().parent.parent
BANCO = Path(os.environ.get("CINEMA", RAIZ / "montagem/cinema.duckdb"))
CONTRATO = {
    "filmes": ["filme", "filmeLabel", "ano", "pais", "paisLabel"],
    "fotografia": ["filme", "pessoa", "pessoaLabel"],
    "direcao": ["filme", "pessoa", "pessoaLabel"],
    "premios": ["quem", "obra", "premio", "nome", "resultado", "ano"],
    "titulos_ingles": ["filme_id", "titulo_en"],
    "mulheres": ["pessoa_id"],
    "assistir": ["filme_id", "onde", "codigo"],
}


class ContratoQuebrado(Exception):
    pass


def carregar(banco: Path = BANCO, dados: Path = RAIZ / "dados") -> dict[str, int]:
    retratos = sorted(p for p in dados.iterdir() if p.is_dir())
    if not retratos:
        raise ContratoQuebrado("nenhum retrato em dados/")
    banco.parent.mkdir(parents=True, exist_ok=True)
    total = {}
    with duckdb.connect(str(banco)) as db:
        db.execute("CREATE SCHEMA IF NOT EXISTS bronze")
        for tabela, campos in CONTRATO.items():
            db.execute(f"CREATE OR REPLACE TABLE bronze.{tabela} ({', '.join(f'{c} VARCHAR' for c in campos)}, _retrato DATE)")
            for pasta in retratos:
                arquivo = pasta / f"{tabela}.csv"
                if not arquivo.exists():
                    raise ContratoQuebrado(f"falta {arquivo.name} no retrato {pasta.name}")
                with arquivo.open(encoding="utf-8-sig") as f:
                    veio = f.readline().strip().split(",")
                if veio != campos:
                    raise ContratoQuebrado(f"{tabela} em {pasta.name}: esperava {campos}, veio {veio}")
                db.execute(f"INSERT INTO bronze.{tabela} SELECT *, ? FROM read_csv(?, header = true, all_varchar = true, delim = ',', quote = '\"', escape = '\"')", [date.fromisoformat(pasta.name), str(arquivo)])
            total[tabela] = db.execute(f"SELECT count(*) FROM bronze.{tabela}").fetchone()[0]
    return total


if __name__ == "__main__":
    try:
        for nome, linhas in carregar().items():
            print(f"{nome:12}{linhas:>8} linhas")
    except ContratoQuebrado as e:
        sys.exit(f"Carga interrompida. {e}")
