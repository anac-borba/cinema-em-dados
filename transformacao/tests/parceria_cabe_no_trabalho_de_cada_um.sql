select * from {{ ref('pnl_parceria') }} where filmes > filmes_do_diretor or filmes > filmes_do_fotografo or primeiro_ano > ultimo_ano
