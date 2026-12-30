select fotografo_id from {{ ref('fato_trajetoria') }} where nota not between 0 and 1.0001 or diretores_em_comum < 1 or fotografo_id = parecido_id
union all
select 'Nykvist e Fischer' where not exists (select 1 from {{ ref('fato_trajetoria') }} t join {{ ref('dim_pessoa') }} a on a.pessoa_id = fotografo_id join {{ ref('dim_pessoa') }} b on b.pessoa_id = parecido_id where a.nome = 'Gunnar Fischer' and b.nome = 'Sven Nykvist')
