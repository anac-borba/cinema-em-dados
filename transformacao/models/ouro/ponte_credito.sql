select e.filme_id, e.pessoa_id, e.papel from {{ ref('prt_equipe') }} e join {{ ref('dim_filme') }} using (filme_id)
