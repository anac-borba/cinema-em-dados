{# Quanto menos fotógrafos um diretor teve, mais dizer que dois deles filmaram com ele aproxima os dois. #}
with fotografo as (
  select pessoa_id, count(*) as filmes from {{ ref('ponte_credito') }} where papel = 'fotografia' group by 1 having count(*) >= 3
), diretor as (
  select diretor_id, ln((select count(*) from fotografo)::double / count(*)) as peso from {{ ref('fato_parceria') }} join fotografo on pessoa_id = fotografo_id group by 1
), tracos as (
  select fotografo_id as pessoa_id, 'direcao' as tipo, diretor_id as traco, filmes * peso as valor from {{ ref('fato_parceria') }} join diretor using (diretor_id)
  union all
  select pessoa_id, 'pais', pais_id, sum(peso) from {{ ref('ponte_credito') }} join {{ ref('ponte_filme_pais') }} using (filme_id) where papel = 'fotografia' group by 1, 3
  union all
  select pessoa_id, 'decada', decada::varchar, count(*)::double from {{ ref('ponte_credito') }} join {{ ref('dim_filme') }} using (filme_id) where papel = 'fotografia' group by 1, 3
), norma as (
  select pessoa_id, tipo, traco, valor / sqrt(sum(valor * valor) over (partition by pessoa_id, tipo)) as valor from tracos semi join fotografo using (pessoa_id) where valor > 0
), par as (
  select distinct a.pessoa_id as de, b.pessoa_id as para from norma a join norma b using (tipo, traco) where tipo = 'direcao' and a.pessoa_id <> b.pessoa_id
), nota as (
  select de, para, sum(a.valor * b.valor * case a.tipo when 'direcao' then 0.5 else 0.25 end) as nota,
    count(*) filter (a.tipo = 'direcao')::integer as diretores_em_comum
  from par join norma a on a.pessoa_id = de join norma b on b.pessoa_id = para and b.tipo = a.tipo and b.traco = a.traco group by 1, 2
)
select de as fotografo_id, para as parecido_id, round(nota, 4) as nota, diretores_em_comum,
  row_number() over (partition by de order by nota desc, para)::integer as posicao
from nota qualify posicao <= 3
