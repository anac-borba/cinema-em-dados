select filme_id, titulo, ano, cast(floor(ano / 10) * 10 as integer) as decada
from {{ ref('prt_filmes') }} where ano <= year((select max(_retrato) from {{ source('bronze', 'filmes') }}))
