select md5(filme_id || nome) as indicacao_id, filme_id, nome as premio_id, bool_or(resultado = 'venceu') as venceu, cast(min(p.ano) as integer) as ano_premio
from {{ ref('prt_premios') }} p join {{ ref('dim_filme') }} using (filme_id) group by filme_id, nome
