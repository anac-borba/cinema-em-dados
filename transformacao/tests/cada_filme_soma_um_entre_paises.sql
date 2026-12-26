select filme_id from {{ ref('ponte_filme_pais') }} group by 1 having abs(sum(peso) - 1) > 0.000001
