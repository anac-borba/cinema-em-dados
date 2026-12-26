select decada, pais, round(sum(peso), 2) as filmes from {{ ref('ponte_filme_pais') }} join {{ ref('dim_filme') }} using (filme_id) join {{ ref('dim_pais') }} using (pais_id) group by 1, 2
