select 1 from (select count(*) as n from {{ ultimo('premios') }}) a,
  (select count(*) as n from {{ ref('prt_premios') }} where filme_id is not null) b,
  (select count(*) as n from {{ ref('quarentena') }} where o_que = 'prêmio') c where a.n <> b.n + c.n
