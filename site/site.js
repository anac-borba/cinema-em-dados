const $ = (s) => document.querySelector(s), calmo = matchMedia('(prefers-reduced-motion: reduce)'), estreito = matchMedia('(max-width:820px)');
const no = (tag, texto, classe) => { const e = document.createElement(tag); if (texto != null) e.textContent = texto; if (classe) e.className = classe; return e; };
const LIGA = new Set(['De', 'Di', 'Del', 'Della', 'Delli', 'Von', 'Van', 'Der', 'La', 'Le', 'Da', 'Dos', 'Du']);
const ondular = (b, texto) => { const s = no('span'); s.append(...[...texto].map((c, k) => { const i = no('i', c); i.ariaHidden = 'true'; i.style.setProperty('--k', k); return i; })); b.classList.add('onda'); b.setAttribute('aria-label', texto); b.replaceChildren(s); return b; };
const curto = (nome) => { const p = nome.split(' '); let i = p.length - 1; if (/^(Jr\.?|Sr\.?|II|III)$/.test(p[i]) && i > 1) i--; while (i > 1 && LIGA.has(p[i - 1][0].toUpperCase() + p[i - 1].slice(1))) i--; return p.slice(i).join(' '); };
const INGLES = document.documentElement.lang === 'en';
const T = INGLES ? {
  filmes: (n) => plural(n, 'film', 'films'), e: 'and', modos: ['Duos', 'Oscars', 'Women', 'Path'], pausar: 'Pause', assistir: 'Watch', continuar: 'Resume', fechar: 'Close', nada: 'That name is not among these films.',
  premios: ['Oscars for cinematography and visual effects', 'Oscar for cinematography', 'Oscar for visual effects'], areas: ['both', 'cinematography', 'effects'],
  titulos: [['Who each director ', 'filmed with most'], ['Films that won ', 'the Oscar for their images'], ['Women ', 'behind the camera'], ['From one name ', 'to another']],
  mulheres: (a, b) => [``, `${a}%`, ` of films from the 1980s had a woman as cinematographer. In the 2020s, ${b}%. Click a name to see her films.`], de: 'From', busca: 'Find a director or cinematographer',
  caminho: (n) => `Each name worked with the next one on a film, directing or shooting. ${n === 1 ? 'Here, one film is enough' : `Here, it takes ${n} films`}. Try any two names.`, semCaminho: 'These two names never connect in these films.', em: 'in',
  duplas: (n) => ['The director comes first. In italics, the cinematographer, who handled the camera and the light. ', ` made ${n} films together. Click a duo to see which ones.`],
  oscars: ['The award can be for cinematography or for visual effects. ', 'In gold', ', the ones that took both. Click a film to learn more.'],
  juntos: (d, f, n) => `${d} directed and ${f} shot ${n === 1 ? 'this film' : `these ${n} films`}`, tambem: (q) => `${q} also worked with`, filme: (p, a) => `${p}, ${a} film`, dupla: 'See the duo',
  trajetoria: (q) => `Careers similar to ${q}’s`, comuns: (n) => plural(n, 'director in common', 'directors in common'),
} : {
  filmes: (n) => plural(n, 'filme', 'filmes'), e: 'e', modos: ['Duplas', 'Oscars', 'Mulheres', 'Caminho'], pausar: 'Pausar', assistir: 'Assistir', continuar: 'Continuar', fechar: 'Fechar', nada: 'Esse nome não está entre os filmes daqui.',
  premios: ['Oscar de fotografia e de efeitos visuais', 'Oscar de fotografia', 'Oscar de efeitos visuais'], areas: ['os dois', 'fotografia', 'efeitos'],
  titulos: [['Com quem cada diretor ', 'mais filmou'], ['Filmes que ganharam ', 'o Oscar pela imagem'], ['Mulheres ', 'na direção de fotografia'], ['De um nome ', 'até o outro']],
  mulheres: (a, b) => [`Dos filmes dos anos 1980, `, `${a}%`, ` tiveram uma mulher na fotografia. Dos anos 2020, ${b}%. Clique num nome para ver os filmes dela.`], de: 'De', busca: 'Procure um diretor ou fotógrafo',
  caminho: (n) => `Cada nome fez um filme com o seguinte, dirigindo ou fotografando. ${n === 1 ? 'Aqui, basta um filme' : `Aqui, são ${n} filmes`}. Teste com dois nomes.`, semCaminho: 'Esses dois nomes não se ligam por nenhum filme daqui.', em: 'em',
  duplas: (n) => ['Primeiro vem o diretor. Em itálico, quem fotografou os filmes, cuidando da câmera e da luz. ', ` fizeram ${n} juntos. Clique numa dupla para ver quais.`],
  oscars: ['O prêmio pode ser de fotografia ou de efeitos visuais. ', 'Em dourado', ', os que levaram os dois. Clique num filme para saber mais.'],
  juntos: (d, f, n) => `${d} dirigiu e ${f} fotografou ${n === 1 ? 'este filme' : `estes ${n} filmes`}`, tambem: (q) => `${q} também filmou com`, filme: (p, a) => `${p}, filme de ${a}`, dupla: 'Veja a dupla',
  trajetoria: (q) => `Trajetória parecida com a de ${q}`, comuns: (n) => plural(n, 'diretor em comum', 'diretores em comum'),
};
const plural = (n, um, varios) => `${n.toLocaleString(INGLES ? 'en' : 'pt-BR')} ${n === 1 ? um : varios}`;

fetch(INGLES ? '../dados.json' : 'dados.json').then((r) => r.json()).then(iniciar);

function iniciar({ pessoas, filmes, oscar, parecidos, fotografas, partes, assistir }) {
  if (INGLES) pessoas = pessoas.map((n) => n.replace('Nome não informado', 'Unnamed'));
  const livre = new Map(Object.entries(assistir ?? {}).map(([i, e]) => [filmes[i], e]));
  const titulo = (f, en) => (INGLES && en) || f[0];
  const parcerias = new Map(), dirige = new Map(), fotografa = new Map();
  const somar = (m, a, b) => { if (!m.has(a)) m.set(a, new Map()); m.get(a).set(b, (m.get(a).get(b) ?? 0) + 1); };
  filmes.forEach(([, , ds, fs], i) => { for (const d of ds) for (const f of fs) { if (d === f) continue; const k = d + '|' + f; if (!parcerias.has(k)) parcerias.set(k, []); parcerias.get(k).push(i); somar(dirige, d, f); somar(fotografa, f, d); } });
  const maiores = (m) => [...(m ?? [])].sort((a, b) => b[1] - a[1] || pessoas[a[0]].localeCompare(pessoas[b[0]]));

  const vistas = new Set(), topo = [];
  for (const [k, l] of [...parcerias].sort((a, b) => b[1].length - a[1].length)) {
    const [d, f] = k.split('|').map(Number), nome = curto(pessoas[d]);
    if (vistas.has(nome)) continue;
    vistas.add(nome); topo.push({ d, f, n: l.length });
    if (topo.length === 30) break;
  }
  const casa = topo.find((p) => pessoas[p.d] === 'Ingmar Bergman') ?? topo[0];
  const encher = (itens, preferido) => {
    $('#linhas').classList.remove('caminho'); $('#pausa').hidden = false;
    const linhas = Array.from({ length: 5 }, () => []);
    itens.filter((x) => x !== preferido).forEach((x, i) => linhas[i % 5].push(x));
    linhas[2].unshift(preferido);
    $('#linhas').replaceChildren(...linhas.map((l, i) => {
      const linha = no('div', null, 'linha');
      linha.style.setProperty('--d', (95 + i * 13) * (l.length / 6) + 's'); linha.style.setProperty('--s', i % 2 ? 'reverse' : 'normal');
      for (const copia of [0, 1]) for (const x of l) {
        const b = no('button', x.nome, x.casa ? 'casa' : '');
        b.type = 'button'; if (x.par) b.append(' ', no('em', x.par)); b.append(' ', no('sup', x.num)); b.title = x.dica;
        if (!x.par) b.classList.add('so');
        if (copia) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }
        b.onclick = x.abrir; linha.append(b);
      }
      return linha;
    }));
  };
  const duplas = topo.map((p) => ({ nome: curto(pessoas[p.d]), par: curto(pessoas[p.f]), num: T.filmes(p.n), casa: p === casa, dica: `${pessoas[p.d]} ${T.e} ${pessoas[p.f]}, ${T.filmes(p.n)}`, abrir: () => abrir(p.d, p.f) }));
  const limpo = (t) => t.replace(/^(O Senhor dos Anéis|The Lord of the Rings): /, '').replace(/ [–—-] .*/, '');
  const premio = (o) => T.premios[o[2] && o[3] ? 0 : o[2] ? 1 : 2];
  const oscars = oscar.filter((o) => o[1] >= 1990 || (o[2] && o[3])).sort((a, b) => ((a[1] * 7919) % 101) - ((b[1] * 7919) % 101)).map((o) => {
    const f = filmes.find((x) => x[0] === o[0] && x[1] === o[1]);
    return { nome: limpo(titulo(o, o[4])), par: T.areas[o[2] && o[3] ? 0 : o[2] ? 1 : 2], num: o[1], casa: !!(o[2] && o[3]), dica: `${titulo(o, o[4])}, ${o[1]}, ${premio(o)}`, abrir: () => abrirFilme(o, f) };
  });
  const obra = new Map();
  filmes.forEach(([, , , fs], i) => { for (const f of fs) { if (!obra.has(f)) obra.set(f, []); obra.get(f).push(i); } });
  const elas = fotografas.filter((f) => fotografa.has(f)).sort((a, b) => obra.get(b).length - obra.get(a).length).slice(0, 30).map((f, i) => ({ nome: pessoas[f], num: T.filmes(obra.get(f).length), casa: !i, dica: pessoas[f], abrir: () => abrirPessoa(f) }));
  const numero = (x) => x.toLocaleString(INGLES ? 'en' : 'pt-BR');
  const conjuntos = [[duplas, duplas.find((x) => x.casa)], [oscars, oscars.find((x) => x.num === 2009 && x.casa)], [elas, elas[0]]];
  let modo = 0;
  const explicar = (i) => {
    $('#titulo').replaceChildren(T.titulos[i][0], no('em', T.titulos[i][1]));
    const [antes, meio, depois] = i === 1 ? T.oscars : i === 2 ? T.mulheres(numero(partes[1980]), numero(partes[2020])) : [T.duplas(casa.n)[0], 'Bergman ', T.duplas(casa.n)[1]];
    const b = no('b', meio); if (!i) b.append(no('em', 'Nykvist'));
    $('#explica').replaceChildren(antes, b, depois);
  };
  const vizinhos = (p) => [...(dirige.get(p) ?? new Map()).keys(), ...(fotografa.get(p) ?? new Map()).keys()];
  const ligar = (a, b) => {
    const veio = new Map([[a, null]]);
    for (const p of veio.keys()) { if (p === b) break; for (const v of vizinhos(p)) if (!veio.has(v)) veio.set(v, p); }
    if (!veio.has(b)) return null;
    const passos = [b];
    while (veio.get(passos[0]) !== null) passos.unshift(veio.get(passos[0]));
    return passos;
  };
  const juntos = (a, b) => parcerias.get(a + '|' + b) ?? parcerias.get(b + '|' + a);
  const caminhar = (a, b) => {
    const passos = ligar(a, b);
    if (!passos) { $('#aviso').textContent = T.semCaminho; return; }
    const nomes = passos.map((p) => pessoas[p]), area = $('#linhas');
    area.className = 'caminho'; area.style.setProperty('--n', passos.length); area.style.setProperty('--m', Math.max(12, ...nomes.map((n) => n.length)));
    area.replaceChildren(...passos.map((p, i) => {
      const linha = no('div', null, 'passo'), botao = no('button', pessoas[p]);
      botao.type = 'button'; botao.onclick = () => abrirPessoa(p); linha.append(botao);
      if (i < passos.length - 1) { const f = filmes[juntos(p, passos[i + 1])[0]]; linha.append(no('span', `${T.em} ${titulo(f, f[4])}, ${f[1]}`)); }
      return linha;
    }));
    $('#titulo').replaceChildren(T.titulos[3][0], no('em', T.titulos[3][1]));
    $('#explica').textContent = T.caminho(passos.length - 1);
    $('#nome').value = pessoas[a]; $('#ate').value = pessoas[b];
    history.replaceState(null, '', '#' + [a, b].map((p) => encodeURIComponent(pessoas[p])).join('/'));
  };
  const trocar = (i, a, b) => {
    modo = i; fechar();
    document.querySelectorAll('#modos button').forEach((x, k) => x.setAttribute('aria-pressed', k === i));
    $('#busca').classList.toggle('dois', i === 3); $('#destino').hidden = i !== 3; $('#rotulo').textContent = i === 3 ? T.de : T.busca; $('#aviso').textContent = '';
    if (i === 3) { $('#pausa').hidden = true; caminhar(a ?? casa.d, b ?? procurar('Greta Gerwig')); return; }
    $('#nome').value = ''; if (location.hash) history.replaceState(null, '', location.pathname);
    encher(...conjuntos[i]); explicar(i);
  };
  explicar(0);
  document.querySelectorAll('#modos button').forEach((b, i) => { ondular(b, T.modos[i]); b.onclick = () => trocar(i); });
  encher(...conjuntos[0]);
  ondular($('#pausa'), T.pausar); ondular($('#idioma'), $('#idioma').textContent); $('#pausa').onclick = (e) => { const p = $('#linhas').classList.toggle('parado'); ondular(e.currentTarget, p ? T.continuar : T.pausar); e.currentTarget.setAttribute('aria-pressed', p); };

  const simples = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const indice = new Map();
  pessoas.forEach((n, i) => { if (dirige.has(i) || fotografa.has(i)) { const k = simples(n), t = (dirige.get(i)?.size ?? 0) + (fotografa.get(i)?.size ?? 0); if (!indice.has(k) || indice.get(k)[1] < t) indice.set(k, [i, t]); } });
  const procurar = (t) => { const k = simples(t); if (!k) return null; if (indice.has(k)) return indice.get(k)[0]; const l = [...indice].filter(([n]) => n.includes(k)).sort((a, b) => b[1][1] - a[1][1]); return l.length ? l[0][1][0] : undefined; };
  const sugerir = (e) => {
    const k = simples(e.target.value); $('#aviso').textContent = '';
    $('#nomes').replaceChildren(...(k.length < 2 ? [] : [...indice].filter(([n]) => n.includes(k)).sort((a, b) => b[1][1] - a[1][1]).slice(0, 8).map(([, [i]]) => { const o = no('option'); o.value = pessoas[i]; return o; })));
    if (indice.has(k) && e.inputType !== 'insertText' && e.inputType !== 'deleteContentBackward') $('#busca').requestSubmit();
  };
  $('#nome').oninput = $('#ate').oninput = sugerir;
  $('#busca').onsubmit = (e) => {
    e.preventDefault();
    const i = procurar($('#nome').value);
    if (i === null) return;
    if (i === undefined) { $('#aviso').textContent = T.nada; return; }
    if (modo === 3) {
      const j = procurar($('#ate').value);
      if (j === undefined) $('#aviso').textContent = T.nada; else if (j !== null && j !== i) caminhar(i, j);
      return;
    }
    abrirPessoa(i);
  };
  function abrirPessoa(i) {
    if ((dirige.get(i)?.size ?? 0) && !(fotografa.get(i)?.size > dirige.get(i).size)) abrir(i, maiores(dirige.get(i))[0][0], true); else abrir(maiores(fotografa.get(i))[0][0], i, true, true);
  }

  const painel = $('#painel'); let volta = null;
  const mostrar = (nome, par, texto, linhas, rotulo, botoes, trajetoria = '', proximos = []) => {
    if (painel.hidden) volta = document.activeElement;
    const h = $('#quem'); h.replaceChildren(nome, ...(par ? [' ', no('em', par)] : []));
    $('#quantos').textContent = texto; $('#tambem').textContent = botoes.length ? rotulo : '';
    $('#lista').replaceChildren(...linhas.map((f) => { const li = no('li'); li.append(no('span', f[1]), titulo(f, f[4])); if (livre.has(f)) { const a = no('a', T.assistir, 'assistir'); a.href = livre.get(f); a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', `${T.assistir}: ${titulo(f, f[4])}`); li.append(' ', a); } return li; }));
    const botao = ([t, f, dica]) => { const b = ondular(no('button'), t); b.type = 'button'; b.onclick = f; if (dica) b.title = dica; return b; };
    $('#parceiros').replaceChildren(...botoes.map(botao));
    $('#trajetoria').textContent = proximos.length ? trajetoria : ''; $('#parecidos').replaceChildren(...proximos.map(botao));
    painel.hidden = false; painel.scrollTop = 0; painel.focus({ preventScroll: true }); scrollTo({ top: 0 });
  };
  const fechar = () => { if (painel.hidden) return; painel.hidden = true; if (volta?.isConnected) volta.focus({ preventScroll: true }); };
  ondular($('#fechar'), T.fechar).onclick = fechar;
  addEventListener('keydown', (e) => { if (e.key === 'Escape') fechar(); });
  $('#linhas').addEventListener('click', (e) => { if (!e.target.closest('button')) fechar(); });
  function abrir(d, f, ir, porFotografo = false) {
    const lista = parcerias.get(d + '|' + f).map((i) => filmes[i]), quem = porFotografo ? f : d;
    const outros = maiores((porFotografo ? fotografa : dirige).get(quem)).filter(([x]) => x !== (porFotografo ? d : f)).slice(0, 3);
    mostrar(pessoas[d], pessoas[f], T.juntos(curto(pessoas[d]), curto(pessoas[f]), lista.length), lista, T.tambem(curto(pessoas[quem])), outros.map(([x]) => [pessoas[x], () => (porFotografo ? abrir(x, f, true, true) : abrir(d, x))]),
      T.trajetoria(curto(pessoas[f])), (parecidos[f] ?? []).filter(([x]) => fotografa.has(x)).map(([x, n]) => [pessoas[x], () => abrir(maiores(fotografa.get(x))[0][0], x, true, true), T.comuns(n)]));
  }
  function abrirFilme(o, f) {
    const pares = f ? f[2].flatMap((d) => f[3].filter((x) => parcerias.has(d + '|' + x)).map((x) => [`${pessoas[d]} ${T.e} ${pessoas[x]}`, () => abrir(d, x)])).slice(0, 2) : [];
    mostrar(titulo(o, o[4]), '', T.filme(premio(o), o[1]), [], T.dupla, pares);
  }
  const [de, ate] = location.hash.slice(1).split('/').map((t) => { try { return procurar(decodeURIComponent(t)); } catch { return undefined; } });
  if (de != null && ate != null && de !== ate) trocar(3, de, ate);
}
