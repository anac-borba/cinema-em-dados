import re

import pytest

from armazem.buscar import RetratoRuim, atualizar, ler
from armazem.carregar import CONTRATO, RAIZ
from tests.test_carga import copia


def servidor(dados, mudar=lambda nome, linhas: linhas):
    antigo = max(dados.iterdir())
    tabelas = {n: ler(antigo / f"{n}.csv") for n in CONTRATO}

    def perguntar(consulta):
        for nome in ("filmes", "fotografia", "direcao", "premios"):
            if consulta == (RAIZ / f"consultas/{nome}.rq").read_text():
                return mudar(nome, tabelas[nome])
        pedidos = set(re.findall(r"wd:(Q\d+)", consulta))
        if "rdfs:label" in consulta:
            return [{"f": f"http://www.wikidata.org/entity/{x['filme_id']}", "t": x["titulo_en"]} for x in tabelas["titulos_ingles"] if x["filme_id"] in pedidos]
        if "P724" in consulta:
            return [{"f": f"http://www.wikidata.org/entity/{x['filme_id']}", "onde": x["onde"], "codigo": x["codigo"]} for x in tabelas["assistir"] if x["filme_id"] in pedidos]
        return [{"f": f"http://www.wikidata.org/entity/{x['pessoa_id']}"} for x in tabelas["mulheres"] if x["pessoa_id"] in pedidos]
    return perguntar


def test_retrato_novo_substitui_o_antigo_sem_perder_nada(tmp_path):
    dados = copia(tmp_path)
    antes = {n: ler(max(dados.iterdir()) / f"{n}.csv") for n in CONTRATO}
    novo = {"filme": "http://www.wikidata.org/entity/Q1", "filmeLabel": 'O "novo"', "ano": "2026", "pais": "", "paisLabel": ""}
    texto = atualizar(tmp_path, servidor(dados, lambda n, x: [*x, novo] if n == "filmes" else x), "2027-01-03", pausa=0)
    assert [p.name for p in dados.iterdir()] == ["2027-01-03"]
    assert "1 filmes entraram, 0 saíram" in texto and 'O "novo" (2026)' in texto
    for nome in CONTRATO:
        depois = ler(dados / f"2027-01-03/{nome}.csv")
        assert len(depois) == len(antes[nome]) + (nome == "filmes")


@pytest.mark.parametrize("nome", ["filmes", "fotografia", "direcao", "premios"])
def test_resposta_cortada_mantem_o_antigo(tmp_path, nome):
    dados = copia(tmp_path)
    antes = [p.name for p in dados.iterdir()]
    with pytest.raises(RetratoRuim, match=nome):
        atualizar(tmp_path, servidor(dados, lambda n, x: x[:len(x) // 2] if n == nome else x), "2027-01-03", pausa=0)
    assert [p.name for p in dados.iterdir()] == antes
