select filme_id, premio_id from {{ ref('fato_indicacao') }} group by 1, 2 having count(*) > 1
