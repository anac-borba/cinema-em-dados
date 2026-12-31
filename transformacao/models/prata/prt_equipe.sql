select distinct {{ codigo('filme') }} as filme_id, papel, {{ codigo('pessoa') }} as pessoa_id, {{ so_o_nome('pessoaLabel') }} as nome
from (select *, 'fotografia' as papel from {{ ultimo('fotografia') }} union all by name select *, 'direcao' as papel from {{ ultimo('direcao') }})
where {{ codigo('pessoa') }} is not null
