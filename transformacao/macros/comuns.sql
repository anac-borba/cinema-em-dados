{% macro generate_schema_name(custom_schema_name, node) %}{{ custom_schema_name or target.schema }}{% endmacro %}

{% macro codigo(campo) %}nullif(regexp_extract({{ campo }}, '/entity/(Q[0-9]+)$', 1), ''){% endmacro %}

{% macro ultimo(tabela) %}(select * from {{ source('bronze', tabela) }} where _retrato = (select max(_retrato) from {{ source('bronze', tabela) }})){% endmacro %}

{% macro sem_rotulo(campo) %}trim(regexp_replace({{ campo }}, '\s*\((filme?|miniss|minise|televis|19\d\d|20\d\d)[^()]*\)$', '', 'i')){% endmacro %}

{% macro so_o_nome(campo) %}trim(regexp_replace({{ campo }}, '\s*\([^()]*\)$', '')){% endmacro %}
