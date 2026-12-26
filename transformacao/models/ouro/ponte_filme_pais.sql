select filme_id, pais_id, 1.0::double / count(*) over (partition by filme_id) as peso from {{ ref('prt_filme_pais') }} join {{ ref('dim_filme') }} using (filme_id)
