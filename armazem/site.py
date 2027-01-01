"""Monta o site: copia as páginas e gera o arquivo de dados a partir do armazém."""

from __future__ import annotations

import json
import re
import shutil

import duckdb

from armazem.carregar import BANCO, RAIZ

SAIDA = RAIZ / "_site"
TEXTOS = json.loads((RAIZ / "armazem/textos.json").read_text())


def preencher(pagina: str, textos: dict[str, str], raiz: str) -> str:
    """Troca cada {{nome}} da página pelo texto do idioma."""
    return re.sub(r"\{\{(\w+)\}\}", lambda m: raiz if m[1] == "raiz" else textos[m[1]], pagina)


def dados() -> dict:
    with duckdb.connect(str(BANCO), read_only=True) as db:
        def ler(sql: str) -> list[tuple]:
            return db.execute(sql).fetchall()

        pessoas = ler("SELECT pessoa_id, nome FROM ouro.dim_pessoa ORDER BY pessoa_id")
        posicao = {p: i for i, (p, _) in enumerate(pessoas)}
        equipe: dict[str, dict[str, list[int]]] = {}
        for filme, pessoa, papel in ler("SELECT filme_id, pessoa_id, papel FROM ouro.ponte_credito ORDER BY ALL"):
            equipe.setdefault(filme, {"direcao": [], "fotografia": []})[papel].append(posicao[pessoa])
        filmes = [[t, a, equipe[f]["direcao"], equipe[f]["fotografia"], *([en] if en != t else [])] for f, t, en, a in ler("SELECT filme_id, titulo, titulo_en, ano FROM ouro.dim_filme ORDER BY ano, titulo, filme_id") if f in equipe]
        posicao_filme = {f: i for i, (f,) in enumerate(x for x in ler("SELECT filme_id FROM ouro.dim_filme ORDER BY ano, titulo, filme_id") if x[0] in equipe)}
        assistir = {posicao_filme[f]: e for f, e in ler("SELECT filme_id, endereco FROM ouro.dim_assistir ORDER BY filme_id") if f in posicao_filme}
        oscar = ler(
            """SELECT titulo, ano, titulo_en, bool_or(area = 'fotografia') AS foto, bool_or(area = 'efeitos') AS efeitos
            FROM ouro.fato_indicacao JOIN ouro.dim_premio USING (premio_id) JOIN ouro.dim_filme USING (filme_id)
            WHERE venceu AND premio = 'Oscar' GROUP BY filme_id, titulo, titulo_en, ano ORDER BY ano, titulo"""
        )
        parecidos: dict[int, list[list[int]]] = {}
        for quem, outro, comuns in ler("SELECT fotografo_id, parecido_id, diretores_em_comum FROM ouro.fato_trajetoria ORDER BY fotografo_id, posicao"):
            parecidos.setdefault(posicao[quem], []).append([posicao[outro], comuns])
        fotografas = [posicao[p] for (p,) in ler("SELECT pessoa_id FROM ouro.dim_pessoa WHERE mulher AND fotografa ORDER BY pessoa_id")]
        partes = {str(d): p for d, p in ler("SELECT decada, parte FROM painel.pnl_fotografas WHERE decada >= 1970 ORDER BY decada")}
        numeros = ler("SELECT (SELECT count(*) FROM ouro.dim_filme), count(*) FILTER (fotografa), count(*) FILTER (dirige), (SELECT min(ano) FROM ouro.dim_filme) FROM ouro.dim_pessoa")[0]
    return {
        "pessoas": [n for _, n in pessoas], "filmes": filmes, "numeros": numeros, "parecidos": parecidos, "fotografas": fotografas, "partes": partes, "assistir": assistir,
        "oscar": [[t, a, int(f), int(e), en] for t, a, en, f, e in oscar],
    }


def construir() -> None:
    shutil.rmtree(SAIDA, ignore_errors=True)
    shutil.copytree(RAIZ / "site", SAIDA)
    pagina, tudo = (SAIDA / "index.html").read_text(), dados()
    total = tudo["numeros"][0]
    textos = {i: {k: v.replace("{filmes}", f"{total:,}".replace(",", "." if i == "pt" else ",")) for k, v in t.items()} for i, t in TEXTOS.items()}
    (SAIDA / "index.html").write_text(preencher(pagina, textos["pt"], ""))
    (SAIDA / "en").mkdir()
    (SAIDA / "en/index.html").write_text(preencher(pagina, textos["en"], "../"))
    (SAIDA / "dados.json").write_text(json.dumps(tudo, ensure_ascii=False, separators=(",", ":")))


if __name__ == "__main__":
    construir()
    print(f"site em _site, com {(SAIDA / 'dados.json').stat().st_size // 1024} KB de dados")
