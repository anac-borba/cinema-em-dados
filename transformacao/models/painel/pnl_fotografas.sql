select decada, count(distinct filme_id)::integer as filmes, count(distinct filme_id) filter (mulher)::integer as com_mulher,
  round(100.0 * count(distinct filme_id) filter (mulher) / count(distinct filme_id), 1)::double as parte
from {{ ref('ponte_credito') }} join {{ ref('dim_filme') }} using (filme_id) join {{ ref('dim_pessoa') }} using (pessoa_id)
where papel = 'fotografia' group by 1
