select nome from {{ ref('dim_pessoa') }} where nome like '%(%' and nome not like 'Nome não informado (%'
union all
select titulo from {{ ref('dim_filme') }} where regexp_matches(titulo, '\((filme?|minis|televis|19\d\d|20\d\d)[^()]*\)$', 'i')
