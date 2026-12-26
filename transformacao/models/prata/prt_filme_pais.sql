select distinct {{ codigo('filme') }} as filme_id, {{ codigo('pais') }} as pais_id, paisLabel as pais
from {{ ultimo('filmes') }} where {{ codigo('pais') }} is not null
