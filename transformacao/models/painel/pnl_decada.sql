with c as (
  select filme_id, count(*) filter (papel = 'fotografia') as fotografos,
    count(distinct pessoa_id) < count(*) as fotografou_o_proprio from {{ ref('ponte_credito') }} group by 1
), i as (
  select filme_id, bool_or(area = 'fotografia') as por_fotografia, bool_or(area = 'efeitos') as por_efeitos from {{ ref('fato_indicacao') }} join {{ ref('dim_premio') }} using (premio_id) group by 1
)
select decada, count(*)::integer as filmes, count(*) filter (fotografou_o_proprio)::integer as fotografou_o_proprio, count(*) filter (fotografos > 1)::integer as mais_de_um_fotografo,
  count(*) filter (por_fotografia)::integer as por_fotografia, count(*) filter (por_efeitos)::integer as por_efeitos, count(*) filter (por_fotografia and por_efeitos)::integer as pelos_dois
from {{ ref('dim_filme') }} left join c using (filme_id) left join i using (filme_id) group by 1
