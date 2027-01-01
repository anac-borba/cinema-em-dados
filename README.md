# Cinema em Dados

*Read in English: [README.en.md](README.en.md)*

Um armazém de dados sobre quem faz a imagem dos filmes: direção, direção de fotografia e efeitos visuais, de 1888 até hoje.

São cerca de 8.500 filmes, com dados abertos do Wikidata. O resultado está em **[anac-borba.github.io/cinema-em-dados](https://anac-borba.github.io/cinema-em-dados/)**:

- **Duplas:** cada diretor ao lado de quem mais fotografou seus filmes. Um clique mostra os filmes, e a busca aceita qualquer nome do armazém.
- **Trajetórias parecidas:** ao abrir uma dupla, quem teve uma carreira próxima da do fotógrafo, pelos diretores, países e décadas em comum. Sven Nykvist leva a Gunnar Fischer, que também fotografou para Bergman.
- **Oscars:** os filmes premiados por fotografia ou efeitos visuais, com destaque para os que levaram os dois.
- **Mulheres:** quem são as diretoras de fotografia, e a parte dos filmes que elas fizeram. Dos anos 1980 para os anos 2020, foi de 0,5% para 6,7%.
- **Caminho:** o menor caminho entre dois nomes, por filmes em comum. De Ingmar Bergman a Greta Gerwig são quatro filmes.

Também existe [em inglês](https://anac-borba.github.io/cinema-em-dados/en/).

## O que dá para perguntar

- Com quem cada diretor mais trabalhou? Ingmar Bergman e Sven Nykvist fizeram 17 filmes deste recorte juntos.
- Quando fotografia e efeitos viraram a mesma coisa? De 2009 a 2013, os filmes que ganharam o Oscar de fotografia ganharam também o de efeitos visuais.
- Em quantos filmes quem dirige também fotografa, e como isso muda com o tempo?

## Como funciona

As quatro consultas de [`consultas/`](consultas) geram o retrato de [`dados/`](dados). Todo dia 3 ele é refeito, e o novo só entra se vier inteiro: o Wikidata às vezes corta uma resposta sem avisar, então uma queda de mais de 5% nas linhas mantém o anterior. Os antigos ficam no histórico do Git. A carga confere o formato, e o dbt transforma em três camadas até o modelo estrela.

O Wikidata é escrito por muita gente, então o mais difícil é juntar:

- **O mesmo prêmio aparece em lugares diferentes.** Às vezes está no filme, às vezes na pessoa, às vezes nos dois. O armazém junta tudo em uma indicação por filme.
- **Filme com vários países conta uma vez.** Cada país fica com uma parte dele.
- **O que não dá para usar não some.** Filme que ainda não estreou, pessoa sem nome e prêmio sem filme vão para a quarentena, com o motivo.

## Limites

- Entram só filmes com página em pelo menos 20 idiomas ou projetos da Wikimedia e com a direção de fotografia preenchida. Isso favorece filmes americanos e recentes.
- Prêmio que o Wikidata não ligou a um filme fica de fora das contas.
- Filme sem título em português aparece no original ou em inglês.
- Quem é mulher vem do Wikidata, que nem sempre informa e às vezes erra. As correções, com o motivo, ficam em [`genero_corrigido.csv`](transformacao/seeds/genero_corrigido.csv).
- A trajetória parecida não compara as imagens dos filmes. Ela só existe para quem tem pelo menos três filmes no recorte.

## Rodar

```bash
pip install -r requirements.txt
./montar.sh
python -m http.server -d _site
```

O código é MIT. Os dados são do [Wikidata](https://www.wikidata.org), em domínio público (CC0).
