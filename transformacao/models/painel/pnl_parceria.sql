with total as (select pessoa_id, papel, count(*) as n from {{ ref('ponte_credito') }} group by 1, 2)
select p.*, d.nome as diretor, f.nome as fotografo, td.n::integer as filmes_do_diretor, tf.n::integer as filmes_do_fotografo, round(100.0 * p.filmes / td.n, 1) as parte_do_diretor,
  row_number() over (partition by diretor_id order by p.filmes desc, p.primeiro_ano, fotografo_id) = 1 as principal
from {{ ref('fato_parceria') }} p join {{ ref('dim_pessoa') }} d on d.pessoa_id = diretor_id join {{ ref('dim_pessoa') }} f on f.pessoa_id = fotografo_id
join total td on td.pessoa_id = diretor_id and td.papel = 'direcao' join total tf on tf.pessoa_id = fotografo_id and tf.papel = 'fotografia'
