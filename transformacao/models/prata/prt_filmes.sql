select {{ codigo('filme') }} as filme_id, any_value(filmeLabel) as titulo, any_value(try_cast(ano as integer)) as ano
from {{ ultimo('filmes') }} group by 1
