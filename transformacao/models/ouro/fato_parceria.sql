select d.pessoa_id as diretor_id, f.pessoa_id as fotografo_id, count(*)::integer as filmes, min(ano) as primeiro_ano, max(ano) as ultimo_ano
from {{ ref('ponte_credito') }} d join {{ ref('ponte_credito') }} f using (filme_id) join {{ ref('dim_filme') }} using (filme_id)
where d.papel = 'direcao' and f.papel = 'fotografia' and d.pessoa_id <> f.pessoa_id group by 1, 2
