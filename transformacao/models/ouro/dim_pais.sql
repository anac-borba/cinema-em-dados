select pais_id, any_value(pais) as pais from {{ ref('prt_filme_pais') }} join {{ ref('dim_filme') }} using (filme_id) group by 1
