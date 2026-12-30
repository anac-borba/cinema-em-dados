const $ = (s) => document.querySelector(s), calmo = matchMedia('(prefers-reduced-motion: reduce)'), estreito = matchMedia('(max-width:820px)');
const no = (tag, texto, classe) => { const e = document.createElement(tag); if (texto != null) e.textContent = texto; if (classe) e.className = classe; return e; };
const LIGA = new Set(['De', 'Di', 'Del', 'Della', 'Delli', 'Von', 'Van', 'Der', 'La', 'Le', 'Da', 'Dos', 'Du']);
const ondular = (b, texto) => { const s = no('span'); s.append(...[...texto].map((c, k) => { const i = no('i', c); i.ariaHidden = 'true'; i.style.setProperty('--k', k); return i; })); b.classList.add('onda'); b.setAttribute('aria-label', texto); b.replaceChildren(s); return b; };
const curto = (nome) => { const p = nome.split(' '); let i = p.length - 1; if (/^(Jr\.?|Sr\.?|II|III)$/.test(p[i]) && i > 1) i--; while (i > 1 && LIGA.has(p[i - 1][0].toUpperCase() + p[i - 1].slice(1))) i--; return p.slice(i).join(' '); };
const INGLES = document.documentElement.lang === 'en';
const T = INGLES ? {
  filmes: (n) => plural(n, 'film', 'films'), e: 'and', modos: ['Duos', 'Oscars'], pausar: 'Pause', continuar: 'Resume', fechar: 'Close', nada: 'That name is not among these films.',
  premios: ['Oscars for cinematography and visual effects', 'Oscar for cinematography', 'Oscar for visual effects'], areas: ['both', 'cinematography', 'effects'],
  titulos: [['Who each director ', 'filmed with most'], ['Films that won ', 'the Oscar for their images']],
  duplas: (n) => ['The director comes first. In italics, the cinematographer, who handled the camera and the light. ', ` made ${n} films together. Click a duo to see which ones.`],
  oscars: ['The award can be for cinematography or for visual effects. ', 'In gold', ', the ones that took both. Click a film to learn more.'],
  juntos: (d, f, n) => `${d} directed and ${f} shot ${n === 1 ? 'this film' : `these ${n} films`}`, tambem: (q) => `${q} also worked with`, filme: (p, a) => `${p}, ${a} film`, dupla: 'See the duo',
  trajetoria: (q) => `Careers similar to ${q}’s`, comuns: (n) => plural(n, 'director in common', 'directors in common'),
} : {
  filmes: (n) => plural(n, 'filme', 'filmes'), e: 'e', modos: ['Duplas', 'Oscars'], pausar: 'Pausar', continuar: 'Continuar', fechar: 'Fechar', nada: 'Esse nome não está entre os filmes daqui.',
  premios: ['Oscar de fotografia e de efeitos visuais', 'Oscar de fotografia', 'Oscar de efeitos visuais'], areas: ['os dois', 'fotografia', 'efeitos'],
  titulos: [['Com quem cada diretor ', 'mais filmou'], ['Filmes que ganharam ', 'o Oscar pela imagem']],
  duplas: (n) => ['Primeiro vem o diretor. Em itálico, quem fotografou os filmes, cuidando da câmera e da luz. ', ` fizeram ${n} juntos. Clique numa dupla para ver quais.`],
  oscars: ['O prêmio pode ser de fotografia ou de efeitos visuais. ', 'Em dourado', ', os que levaram os dois. Clique num filme para saber mais.'],
  juntos: (d, f, n) => `${d} dirigiu e ${f} fotografou ${n === 1 ? 'este filme' : `estes ${n} filmes`}`, tambem: (q) => `${q} também filmou com`, filme: (p, a) => `${p}, filme de ${a}`, dupla: 'Veja a dupla',
  trajetoria: (q) => `Trajetória parecida com a de ${q}`, comuns: (n) => plural(n, 'diretor em comum', 'diretores em comum'),
};
const plural = (n, um, varios) => `${n.toLocaleString(INGLES ? 'en' : 'pt-BR')} ${n === 1 ? um : varios}`;

fetch(INGLES ? '../dados.json' : 'dados.json').then((r) => r.json()).then(iniciar);

function iniciar({ pessoas, filmes, oscar, parecidos }) {
  if (INGLES) pessoas = pessoas.map((n) => n.replace('Nome não informado', 'Unnamed'));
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
  const conjuntos = [[duplas, duplas.find((x) => x.casa)], [oscars, oscars.find((x) => x.num === 2009 && x.casa)]];
  const explicar = (i) => {
    const b = no('b', i ? T.oscars[1] : 'Bergman '), [antes, depois] = T.duplas(casa.n); if (!i) b.append(no('em', 'Nykvist'));
    $('#titulo').replaceChildren(T.titulos[i][0], no('em', T.titulos[i][1]));
    $('#explica').replaceChildren(...(i ? [T.oscars[0], b, T.oscars[2]] : [antes, b, depois]));
  };
  explicar(0);
  document.querySelectorAll('#modos button').forEach((b, i, l) => { ondular(b, T.modos[i]); b.onclick = () => { l.forEach((x) => x.setAttribute('aria-pressed', x === b)); encher(...conjuntos[i]); explicar(i); }; });
  encher(...conjuntos[0]);
  ondular($('#pausa'), T.pausar); ondular($('#idioma'), $('#idioma').textContent); $('#pausa').onclick = (e) => { const p = $('#linhas').classList.toggle('parado'); ondular(e.currentTarget, p ? T.continuar : T.pausar); e.currentTarget.setAttribute('aria-pressed', p); };

  const simples = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const indice = new Map();
  pessoas.forEach((n, i) => { if (dirige.has(i) || fotografa.has(i)) { const k = simples(n), t = (dirige.get(i)?.size ?? 0) + (fotografa.get(i)?.size ?? 0); if (!indice.has(k) || indice.get(k)[1] < t) indice.set(k, [i, t]); } });
  const procurar = (t) => { const k = simples(t); if (!k) return null; if (indice.has(k)) return indice.get(k)[0]; const l = [...indice].filter(([n]) => n.includes(k)).sort((a, b) => b[1][1] - a[1][1]); return l.length ? l[0][1][0] : undefined; };
  $('#nome').oninput = (e) => {
    const k = simples(e.target.value); $('#aviso').textContent = '';
    $('#nomes').replaceChildren(...(k.length < 2 ? [] : [...indice].filter(([n]) => n.includes(k)).sort((a, b) => b[1][1] - a[1][1]).slice(0, 8).map(([, [i]]) => { const o = no('option'); o.value = pessoas[i]; return o; })));
    if (indice.has(k) && e.inputType !== 'insertText' && e.inputType !== 'deleteContentBackward') $('#busca').requestSubmit();
  };
  $('#busca').onsubmit = (e) => {
    e.preventDefault();
    const i = procurar($('#nome').value);
    if (i === null) return;
    if (i === undefined) { $('#aviso').textContent = T.nada; return; }
    if ((dirige.get(i)?.size ?? 0) && !(fotografa.get(i)?.size > dirige.get(i).size)) abrir(i, maiores(dirige.get(i))[0][0], true); else abrir(maiores(fotografa.get(i))[0][0], i, true, true);
  };

  const painel = $('#painel'); let volta = null;
  const mostrar = (nome, par, texto, linhas, rotulo, botoes, trajetoria = '', proximos = []) => {
    if (painel.hidden) volta = document.activeElement;
    const h = $('#quem'); h.replaceChildren(nome, ...(par ? [' ', no('em', par)] : []));
    $('#quantos').textContent = texto; $('#tambem').textContent = botoes.length ? rotulo : '';
    $('#lista').replaceChildren(...linhas.map((f) => { const li = no('li'); li.append(no('span', f[1]), titulo(f, f[4])); return li; }));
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
}
