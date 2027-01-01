select filme_id, case onde when 'commons' then 'https://commons.wikimedia.org/wiki/File:' || codigo else 'https://archive.org/details/' || codigo end as endereco
from {{ ultimo('assistir') }} join {{ ref('dim_filme') }} using (filme_id)
where codigo <> '' and ano <= year((select max(_retrato) from {{ source('bronze', 'filmes') }})) - 96
qualify row_number() over (partition by filme_id order by onde desc, codigo) = 1
