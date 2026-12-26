select 1 where not exists (select 1 from {{ ref('pnl_parceria') }} where diretor = 'Ingmar Bergman' and fotografo = 'Sven Nykvist' and filmes >= 10)
union all
select 1 where not exists (select 1 from {{ ref('dim_filme') }} join {{ ref('ponte_credito') }} using (filme_id) join {{ ref('dim_pessoa') }} using (pessoa_id) where titulo = 'Morangos Silvestres' and ano = 1957 and nome = 'Gunnar Fischer')
