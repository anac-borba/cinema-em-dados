import shutil

import pytest

from armazem.carregar import RAIZ, ContratoQuebrado, carregar


def copia(tmp_path):
    shutil.copytree(RAIZ / "dados", tmp_path / "dados")
    return tmp_path / "dados"


def test_carregar_duas_vezes_da_o_mesmo(tmp_path):
    dados = copia(tmp_path)
    assert carregar(tmp_path / "a.duckdb", dados) == carregar(tmp_path / "a.duckdb", dados)


def test_coluna_trocada_interrompe(tmp_path):
    dados = copia(tmp_path)
    arquivo = next(dados.glob("*/direcao.csv"))
    arquivo.write_text(arquivo.read_text().replace("pessoaLabel", "nome", 1))
    with pytest.raises(ContratoQuebrado, match="direcao"):
        carregar(tmp_path / "a.duckdb", dados)


def test_retrato_incompleto_interrompe(tmp_path):
    dados = copia(tmp_path)
    next(dados.glob("*/premios.csv")).unlink()
    with pytest.raises(ContratoQuebrado, match="premios"):
        carregar(tmp_path / "a.duckdb", dados)
