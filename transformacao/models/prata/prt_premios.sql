with p as (
  select {{ codigo('quem') }} as quem, {{ codigo('obra') }} as obra, {{ codigo('premio') }} as premio_id, nome, resultado, try_cast(ano as integer) as ano from {{ ultimo('premios') }}
)
select premio_id, nome, resultado, p.ano, case when f.filme_id is not null then quem when g.filme_id is not null then obra end as filme_id,
  case when f.filme_id is null then quem end as pessoa_id,
  case when f.filme_id is not null or g.filme_id is not null then null when obra is null then 'sem dizer por qual filme' else 'filme fora do recorte' end as motivo
from p left join {{ ref('prt_filmes') }} f on f.filme_id = quem left join {{ ref('prt_filmes') }} g on g.filme_id = obra
