const $ = (s) => document.querySelector(s), calmo = matchMedia('(prefers-reduced-motion: reduce)'), estreito = matchMedia('(max-width:820px)');
const no = (tag, texto, classe) => { const e = document.createElement(tag); if (texto != null) e.textContent = texto; if (classe) e.className = classe; return e; };
const LIGA = new Set(['De', 'Di', 'Del', 'Della', 'Delli', 'Von', 'Van', 'Der', 'La', 'Le', 'Da', 'Dos', 'Du']);
const curto = (nome) => { const p = nome.split(' '); let i = p.length - 1; if (/^(Jr\.?|Sr\.?|II|III)$/.test(p[i]) && i > 1) i--; while (i > 1 && LIGA.has(p[i - 1][0].toUpperCase() + p[i - 1].slice(1))) i--; return p.slice(i).join(' '); };
const plural = (n, um, varios) => `${n.toLocaleString('pt-BR')} ${n === 1 ? um : varios}`;
const lamina = (de, ate, miolo, tinta) => { const h = (c) => [1, 3, 5].map((x) => parseInt(c.slice(x, x + 2), 16)); return { fundo: de, de: h(de), ate: h(ate), texto: '#f3e4e7', miolo, tinta, aceso: miolo }; };
const CORES = [lamina('#2c0713', '#7d1c3c', '#e8a33c', '#33091a'), lamina('#2b0f1f', '#66324f', '#e3a9b4', '#33091a'), lamina('#3a130b', '#8a3a22', '#efcf9a', '#3a130b')];

fetch('dados.json').then((r) => r.json()).then(iniciar);

function iniciar({ pessoas, filmes, numeros, oscar }) {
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
  const linhas = Array.from({ length: 5 }, () => []);
  topo.filter((p) => p !== casa).forEach((p, i) => linhas[i % 5].push(p));
  linhas[2].unshift(casa);
  linhas.forEach((l, i) => {
    const linha = no('div', null, 'linha');
    linha.style.setProperty('--d', 95 + i * 13 + 's'); linha.style.setProperty('--s', i % 2 ? 'reverse' : 'normal');
    for (const copia of [0, 1]) for (const p of l) {
      const b = no('button', curto(pessoas[p.d]), p === casa ? 'casa' : '');
      b.type = 'button'; b.append(' ', no('em', curto(pessoas[p.f])), ' ', no('sup', p.n));
      b.title = `${pessoas[p.d]} e ${pessoas[p.f]}, ${plural(p.n, 'filme', 'filmes')}`;
      if (copia) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }
      b.onclick = () => abrir(p.d, p.f, true);
      linha.append(b);
    }
    $('#linhas').append(linha);
  });
  $('#pausa').onclick = (e) => { const p = $('#linhas').classList.toggle('parado'); e.target.textContent = p ? 'Continuar' : 'Pausar'; e.target.setAttribute('aria-pressed', p); };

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
    if (i === undefined) { $('#aviso').textContent = 'Esse nome não está entre os filmes daqui.'; return; }
    if ((dirige.get(i)?.size ?? 0) && !(fotografa.get(i)?.size > dirige.get(i).size)) abrir(i, maiores(dirige.get(i))[0][0], true); else abrir(maiores(fotografa.get(i))[0][0], i, true, true);
  };

  const lente = $('#lente'), NS = 'http://www.w3.org/2000/svg';
  let estado = null, quadro = 0, giraFilmes = 0;
  const cor = (c, i, n) => { const t = n > 1 ? Math.abs((2 * i) / n - 1) : 1; return `rgb(${c.de.map((x, j) => Math.round(x + (c.ate[j] - x) * t))})`; };
  function desenhar(abertura) {
    const { laminas, c, formas, fios, sombra, miolo, ano, rotulo, linha2 } = estado, L = lente.clientWidth, A = lente.clientHeight, m = estreito.matches;
    const cx = m ? L * 0.5 : L * 0.735, cy = m ? A * 0.44 : A * 0.39, r = (m ? Math.min(L * 0.3, A * 0.33) : Math.min(A * 0.25, L * 0.17)) * abertura, R = Math.hypot(L, A) * 1.1, giro = (1 - abertura) * 1.3 - 0.35;
    const V = Array.from({ length: laminas }, (_, i) => { const a = giro + (i / laminas) * Math.PI * 2; return [cx + r * Math.cos(a), cy + r * Math.sin(a), a]; });
    const curva = (i) => { const [x, y, a] = V[i % laminas], t = a + Math.PI / 2; return [[x + Math.cos(t) * R * 0.42, y + Math.sin(t) * R * 0.42], [x + Math.cos(t - 0.75) * R * 1.05, y + Math.sin(t - 0.75) * R * 1.05]]; };
    lente.setAttribute('viewBox', `0 0 ${L} ${A}`);
    formas.forEach((f, i) => {
      const a = V[i], b = V[(i + 1) % laminas], [q, p] = curva(i), [s, o] = curva(i + 1);
      f.setAttribute('d', `M${a[0]},${a[1]}Q${q} ${p}L${o}Q${s} ${b[0]},${b[1]}Z`);
      fios[i].setAttribute('d', `M${a[0]},${a[1]}Q${q} ${p}`);
    });
    for (const [e, k] of [[miolo, 1.004], [sombra, 1.5]]) { e.setAttribute('cx', cx); e.setAttribute('cy', cy); e.setAttribute('r', r * k); }
    miolo.setAttribute('fill', c.miolo);
    const duas = linha2.textContent !== '';
    for (const [t, y, k] of [[ano, duas ? 0.02 : 0.1, 0.62], [rotulo, duas ? 0.3 : 0.4, 0.2], [linha2, 0.54, 0.2]]) { t.setAttribute('x', cx); t.setAttribute('y', cy + r * y); t.style.fontSize = r * (t.dataset.k ?? k) + 'px'; t.setAttribute('fill', c.tinta); }
  }
  function mostrar(i) {
    const { lista, formas, c, itens, ano, rotulo, linha2 } = estado;
    formas.forEach((f, j) => f.setAttribute('fill', j === i ? c.aceso : cor(c, j, formas.length)));
    itens.forEach((b, j) => b.classList.toggle('aceso', j === i));
    if (i == null || !lista[i]) { ano.textContent = lista.length; rotulo.textContent = lista.length === 1 ? 'filme' : 'filmes'; linha2.textContent = ''; }
    else {
      const [t, a] = filmes[lista[i]], p = t.split(' '); ano.textContent = a;
      let l1 = '', l2 = '';
      for (const x of p) if (!l2 && (l1 + ' ' + x).length <= 17) l1 = (l1 + ' ' + x).trim(); else l2 = (l2 + ' ' + x).trim();
      if (!l1) { l1 = l2; l2 = ''; }
      rotulo.textContent = l1; linha2.textContent = l2.length > 17 ? l2.slice(0, 16).trim() + '…' : l2;
    }
    const maior = Math.max(rotulo.textContent.length, linha2.textContent.length), k = Math.min(0.24, 2.75 / Math.max(maior, 1));
    rotulo.dataset.k = linha2.dataset.k = k;
    desenhar(estado.abertura);
  }
  const parar = () => clearInterval(giraFilmes);
  function passear() {
    parar();
    if (calmo.matches || estado.lista.length < 2) return;
    let i = 0;
    giraFilmes = setInterval(() => { if (i < estado.lista.length) mostrar(i++); else { parar(); mostrar(null); } }, 1300);
  }
  function abrir(d, f, ir, porFotografo = false) {
    const lista = parcerias.get(d + '|' + f), c = CORES[d === casa.d ? 0 : (d + f) % CORES.length], laminas = Math.max(6, lista.length);
    const s = $('#dupla'); s.style.cssText = `--fundo:${c.fundo};--texto:${c.texto}`;
    const dn = curto(pessoas[d]), fn = curto(pessoas[f]), h = $('#nomes-dupla');
    h.replaceChildren(dn, no('em', fn)); h.setAttribute('aria-label', `${pessoas[d]} e ${pessoas[f]}`);
    const grande = Math.max(dn.length, fn.length); h.style.fontSize = estreito.matches ? `min(${Math.min(20, 165 / grande)}vw,110px)` : `min(${Math.min(16.5, 118 / grande)}vw,29svh)`;
    h.style.setProperty('--recuo', grande > 9 ? '0em' : '.5em');
    lente.replaceChildren();
    const novo = (t, cl) => { const e = document.createElementNS(NS, t); if (cl) e.setAttribute('class', cl); lente.append(e); return e; };
    lente.insertAdjacentHTML('beforeend', '<defs><radialGradient id="funda"><stop offset=".62" stop-color="#000" stop-opacity=".55" /><stop offset="1" stop-color="#000" stop-opacity="0" /></radialGradient></defs>');
    const formas = Array.from({ length: laminas }, () => novo('path'));
    estado = { lista, laminas, c, formas, fios: formas.map(() => novo('path', 'fio')), sombra: novo('circle'), miolo: novo('circle'), ano: novo('text'), rotulo: novo('text', 't'), linha2: novo('text', 't'), itens: [], abertura: 1 };
    estado.sombra.setAttribute('fill', 'url(#funda)'); estado.sombra.setAttribute('pointer-events', 'none');
    formas.forEach((p, i) => { if (i < lista.length) { p.addEventListener('pointerenter', () => { parar(); mostrar(i); }); p.addEventListener('pointerleave', () => mostrar(null)); } });
    $('#quantos').textContent = `${plural(lista.length, 'filme junto', 'filmes juntos')}, ${lista.length === 1 ? 'em ' + filmes[lista[0]][1] : `de ${filmes[lista[0]][1]} a ${filmes[lista.at(-1)][1]}`}. ${laminas === lista.length ? 'Cada lâmina é um deles.' : ''}`.trim();
    $('#filmes').replaceChildren(...lista.map((x, i) => { const li = no('li'), b = no('button'); b.type = 'button'; b.append(no('span', filmes[x][1]), filmes[x][0]); b.onpointerenter = b.onfocus = b.onclick = () => { parar(); mostrar(i); }; b.onpointerleave = b.onblur = () => mostrar(null); li.append(b); estado.itens.push(b); return li; }));
    const quem = porFotografo ? f : d, outros = maiores((porFotografo ? fotografa : dirige).get(quem)).filter(([x]) => x !== (porFotografo ? d : f)).slice(0, 5);
    $('#tambem').textContent = outros.length ? `${curto(pessoas[quem])} também filmou com` : '';
    $('#parceiros').replaceChildren(...outros.map(([x, n]) => { const b = no('button', `${pessoas[x]}, ${n}`); b.type = 'button'; b.onclick = () => (porFotografo ? abrir(x, f, true, true) : abrir(d, x, true)); return b; }));
    mostrar(null);
    cancelAnimationFrame(quadro);
    if (ir) { passear(); s.scrollIntoView(); s.focus({ preventScroll: true }); }
    if (!calmo.matches) { const t0 = performance.now() + (ir ? 250 : 0); const passo = (t) => { const x = Math.min(1, Math.max(0, (t - t0) / 1100)); estado.abertura = 0.04 + 0.96 * (1 - (1 - x) ** 4); desenhar(estado.abertura); if (x < 1) quadro = requestAnimationFrame(passo); }; quadro = requestAnimationFrame(passo); }
  }
  abrir(casa.d, casa.f, false);

  const naTela = (alvo, entrar, sair) => new IntersectionObserver(([e]) => (e.isIntersecting ? entrar() : sair()), { threshold: 0.45 }).observe(alvo);
  naTela(lente, passear, parar);

  const primeiro = Math.min(...oscar.map((o) => o[1])), ultimo = Math.max(...oscar.map((o) => o[1])), barras = $('#barras'), regua = $('#ano');
  const anos = Array.from({ length: ultimo - primeiro + 1 }, (_, i) => { const l = oscar.filter((o) => o[1] === primeiro + i); return { ano: primeiro + i, foto: l.filter((o) => o[2]).map((o) => o[0]), efeitos: l.filter((o) => o[3]).map((o) => o[0]), dois: l.filter((o) => o[2] && o[3]).map((o) => o[0]) }; });
  const limpo = (t) => t.replace('O Senhor dos Anéis: ', '').replace('The Lord of the Rings: ', '');
  regua.min = primeiro; regua.max = ultimo;
  let escolhido = 2009, giraAnos = 0;
  function pintar() {
    const L = barras.clientWidth, A = barras.clientHeight, passo = L / anos.length, larg = Math.max(2, passo * 0.66), meio = A / 2;
    barras.setAttribute('viewBox', `0 0 ${L} ${A}`); barras.replaceChildren();
    const novo = (t, at, texto) => { const e = document.createElementNS(NS, t); for (const [k, v] of Object.entries(at)) e.setAttribute(k, v); if (texto) e.textContent = texto; barras.append(e); };
    anos.forEach((x, i) => {
      const px = i * passo + (passo - larg) / 2, ativo = x.ano === escolhido, fraco = ativo ? '#b06a0c' : '#cf9aa6', alto = meio * 0.72 - 5;
      if (x.dois.length) novo('rect', { x: px, y: 0, width: larg, height: A, fill: ativo ? '#b06a0c' : '#471022' });
      else { if (x.foto.length) novo('rect', { x: px, y: meio - 5 - alto, width: larg, height: alto, fill: fraco }); if (x.efeitos.length) novo('rect', { x: px, y: meio + 5, width: larg, height: alto, fill: fraco }); }
      if (x.ano % (L < 700 ? 20 : 10) === 0) novo('text', { x: i * passo + passo / 2, y: A + 20 }, x.ano);
    });
  }
  function ler(ano) {
    escolhido = ano; regua.value = ano;
    const x = anos[ano - primeiro], alvo = $('#nomes-oscar'), so = (l) => l.map(limpo).join(' e ') || 'Sem registro';
    $('#ano-lido').textContent = ano; alvo.replaceChildren();
    regua.setAttribute('aria-valuetext', x.dois.length ? `${ano}: ${x.dois.join(' e ')}, fotografia e efeitos visuais` : `${ano}: fotografia, ${x.foto.join(' e ') || 'sem registro'}; efeitos visuais, ${x.efeitos.join(' e ') || 'sem registro'}`);
    for (const [tag, texto] of x.dois.length ? [['span', limpo(x.dois[0])], ['em', 'levou os dois']] : [['span', so(x.foto)], ['em', so(x.efeitos)]]) {
      const e = no(tag, texto); alvo.append(e);
      if (e.scrollWidth > alvo.clientWidth) e.style.fontSize = Math.max(0.24, (alvo.clientWidth / e.scrollWidth) * 0.98) + 'em';
    }
    pintar();
  }
  const pararAnos = () => clearInterval(giraAnos);
  regua.oninput = () => { pararAnos(); ler(+regua.value); };
  regua.onpointermove = (e) => { if (e.pointerType !== 'mouse') return; pararAnos(); const c = regua.getBoundingClientRect(); ler(primeiro + Math.min(anos.length - 1, Math.max(0, Math.floor(((e.clientX - c.left) / c.width) * anos.length)))); };
  const juntos = anos.filter((x) => x.dois.length).map((x) => x.ano);
  $('.resumo').textContent = `Barra inteira é o mesmo filme nos dois prêmios. Aconteceu ${oscar.filter((o) => o[2] && o[3]).length} vezes, cinco delas seguidas, de 2009 a 2013. Passe pelos anos para ver quem ganhou.`;
  ler(2009);
  let passeou = false;
  naTela($('.anos'), () => { if (passeou || calmo.matches) return; passeou = true; let i = 0; giraAnos = setInterval(() => { if (i < juntos.length) ler(juntos[i++]); else { pararAnos(); ler(2009); } }, 1100); }, pararAnos);
  document.querySelectorAll('.numero span').forEach((e, i) => (e.textContent = [numeros[0], numeros[2], numeros[1]][i].toLocaleString('pt-BR')));
  addEventListener('resize', () => { desenhar(estado.abertura); ler(escolhido); });
  document.fonts.ready.then(() => ler(escolhido));
}
