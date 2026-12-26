select 1 from (select sum(filmes) as n from {{ ref('pnl_decada') }}) a, (select count(*) as n from {{ ref('dim_filme') }}) b where a.n <> b.n
