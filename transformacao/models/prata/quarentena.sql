select 'filme' as o_que, filme_id as codigo, titulo as descricao, 'ainda não estreou' as motivo from {{ ref('prt_filmes') }} where ano > year((select max(_retrato) from {{ source('bronze', 'filmes') }}))
union all
select 'pessoa', null, 'pessoa desconhecida no filme ' || {{ codigo('filme') }}, 'o Wikidata sabe que existe alguém, mas não quem' from (select * from {{ ultimo('fotografia') }} union all select * from {{ ultimo('direcao') }}) where {{ codigo('pessoa') }} is null
union all
select 'crédito', filme_id, nome, 'filme sem data de estreia' from {{ ref('prt_equipe') }} where filme_id not in (select filme_id from {{ ref('prt_filmes') }})
union all
select 'prêmio', pessoa_id, nome, motivo from {{ ref('prt_premios') }} where motivo is not null
