select filme_id, coalesce(t.titulo_br, f.titulo) as titulo, coalesce(i.titulo_en, t.titulo_br, f.titulo) as titulo_en, ano, cast(floor(ano / 10) * 10 as integer) as decada
from {{ ref('prt_filmes') }} f left join {{ ref('titulos') }} t using (filme_id) left join {{ ultimo('titulos_ingles') }} i using (filme_id)
where ano <= year((select max(_retrato) from {{ source('bronze', 'filmes') }}))
