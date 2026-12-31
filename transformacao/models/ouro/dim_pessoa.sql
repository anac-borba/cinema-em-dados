select pessoa_id, case when regexp_matches(any_value(nome), '^Q[0-9]+$') then 'Nome não informado (' || pessoa_id || ')' else any_value(nome) end as nome,
  bool_or(papel = 'direcao') as dirige, bool_or(papel = 'fotografia') as fotografa,
  pessoa_id in (select pessoa_id from {{ ultimo('mulheres') }})
    and pessoa_id not in (select pessoa_id from {{ ref('genero_corrigido') }}) as mulher
from {{ ref('prt_equipe') }} join {{ ref('dim_filme') }} using (filme_id) group by pessoa_id
