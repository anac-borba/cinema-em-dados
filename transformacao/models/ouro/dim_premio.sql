select nome as premio_id, case when nome like 'Academy%' then 'Oscar' when nome like 'BAFTA%' then 'BAFTA' when nome like 'César%' then 'César' when nome like 'European%' then 'Prêmio do Cinema Europeu'
  when nome like 'Goya%' then 'Goya' when nome like 'David%' then 'David di Donatello' when nome like 'Saturn%' then 'Saturn' when nome like 'Satellite%' then 'Satellite' when nome like 'Independent%' then 'Independent Spirit'
  when nome like 'Critics%' then 'Critics'' Choice' when nome like 'American Society%' then 'ASC' when nome like 'Los Angeles%' then 'Críticos de Los Angeles' when nome like 'National Society%' then 'Sociedade Nacional de Críticos' else nome end as premio,
  case when regexp_matches(nome, 'Cinematograph') then 'fotografia' else 'efeitos' end as area
from (select distinct nome from {{ ref('prt_premios') }})
