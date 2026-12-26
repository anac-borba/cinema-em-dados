select filme_id, coalesce(t.titulo_br, f.titulo) as titulo, ano, cast(floor(ano / 10) * 10 as integer) as decada
from {{ ref('prt_filmes') }} f left join {{ ref('titulos') }} t using (filme_id)
where ano <= year((select max(_retrato) from {{ source('bronze', 'filmes') }}))
