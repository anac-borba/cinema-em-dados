# Cinema in Data

*Leia em português: [README.md](README.md)*

A data warehouse about the people who make the image of films: direction, cinematography and visual effects, from 1888 to today.

It holds about 8,500 films, with open data from Wikidata. The result is at **[anac-borba.github.io/cinema-em-dados/en](https://anac-borba.github.io/cinema-em-dados/en/)**:

- **Pairs:** each director next to the cinematographer who shot most of their films. A click shows the films, and the search accepts any name in the warehouse.
- **Similar paths:** opening a pair also shows who had a career close to the cinematographer's, by shared directors, countries and decades. Sven Nykvist leads to Gunnar Fischer, who also shot for Bergman.
- **Oscars:** films awarded for cinematography or visual effects, highlighting those that won both.
- **Women:** who the female cinematographers are, and their share of the films. From the 1980s to the 2020s it went from 0.5% to 6.7%.
- **Path:** the shortest path between two names, through shared films. Ingmar Bergman to Greta Gerwig takes four films.

## Questions it answers

- Who did each director work with most? Ingmar Bergman and Sven Nykvist made 17 films of this selection together.
- When did cinematography and effects become the same thing? From 2009 to 2013, the films that won the Oscar for cinematography also won the one for visual effects.
- In how many films does the director also shoot, and how does that change over time?

## How it works

The four queries in [`consultas/`](consultas) produce the snapshot in [`dados/`](dados). It is rebuilt on the 3rd of every month, and the new one is only accepted if it arrives whole: Wikidata sometimes cuts an answer short without warning, so a drop of more than 5% in rows keeps the previous snapshot. Older ones stay in the Git history. The load checks the format, and dbt transforms the data in three layers up to the star schema.

Wikidata is written by many people, so the hardest part is putting it together:

- **The same award shows up in different places.** Sometimes on the film, sometimes on the person, sometimes on both. The warehouse merges everything into one nomination per film.
- **A film with several countries counts once.** Each country gets a share of it.
- **What cannot be used does not vanish.** Unreleased films, people with no name and awards with no film go to quarantine, with the reason.

## Limits

- It only includes films with pages in at least 20 languages or Wikimedia projects and with a cinematographer filled in. That favors American and recent films.
- Awards that Wikidata did not link to a film are left out.
- Film titles on the site may appear in the original language when there is no translation.
- Who is a woman comes from Wikidata, which does not always say and is sometimes wrong. Corrections, with the reason, are in [`genero_corrigido.csv`](transformacao/seeds/genero_corrigido.csv).
- Similar paths do not compare the images of the films. They only exist for people with at least three films in the selection.

## Run

```bash
pip install -r requirements.txt
./montar.sh
python -m http.server -d _site
```

The code is MIT. The data comes from [Wikidata](https://www.wikidata.org), in the public domain (CC0). Code, comments and decisions are in Portuguese.
