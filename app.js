/* Interface: estado, desenho dos círculos, painel e arquivos. */
(function () {
  const $ = id => document.getElementById(id), E = RR.engine, embedded = window.self !== window.top;
  const COLORS = ['#c4122f', '#1546c4', '#00704a', '#7a1fa2', '#a83e00', '#006a78', '#a3126b', '#4b4334', '#6a2c0c', '#5a5600', '#37505c'];
  const KEY = 'roda-de-ritmo', NS = 'http://www.w3.org/2000/svg';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const uid = () => Math.random().toString(36).slice(2, 9);
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const t = s => S.lang === 'en' ? RR.EN[s] || s : s;
  let S, brush = {}, nodes = {}, hands = [], beats = [], undo = [], redo = [], saver, saveFile = null;

  /* ---------- estado ---------- */
  function mkTrack(inst) {
    const L = RR.LIB[inst];
    return { id: uid(), inst, name: L.name, color: COLORS[L.color], vol: .85, mute: false, solo: false,
      strokes: L.strokes.map(s => ({ ...s })), steps: Array(16).fill(-1) };
  }
  function fromPattern(track, pat, sub) {
    const len = sub === 2 ? 8 : 16;   // xote dá 1 compasso por volta; os demais, 2
    return Array.from({ length: len }, (_, i) => track.strokes.findIndex(s => s.k === pat[i % pat.length]));
  }
  // Põe um ritmo numa faixa. Instrumento criado pela pessoa não tem levada pronta: fica como está.
  function applyRhythm(track, r, sub = S.sub) { const p = r.p[track.inst]; if (p) track.steps = fromPattern(track, p, sub); }
  function setMeter(r) { E.retime(() => { S.bpm = r.bpm; S.swing = r.swing; S.pulses = 4; S.sub = r.sub || 4; }); }
  function initial() {
    const s = { v: 1, lang: 'pt', bpm: 100, pulses: 4, sub: 4, swing: 0, metro: { on: false, vol: .6 },
      view: 'junto', poly: false, rhythm: 'baiao', tracks: ['zabumba', 'triangulo', 'pandeiro'].map(mkTrack) };
    s.tracks.forEach(x => applyRhythm(x, RR.RHYTHMS[2], 4));
    return s;
  }
  // Aceita só o que reconhece: projetos e links podem vir de outra pessoa.
  function clean(o) {
    if (!o || !Array.isArray(o.tracks)) return null;
    const d = initial(), num = (v, a, b, def) => Number.isFinite(+v) && v !== null ? clamp(+v, a, b) : def, str = (v, n, def) => typeof v === 'string' && v ? v.slice(0, n) : def;
    return { v: 1, lang: o.lang === 'en' ? 'en' : 'pt', bpm: Math.round(num(o.bpm, 20, 300, 100)), pulses: Math.round(num(o.pulses, 1, 16, 4)), sub: o.sub === 2 ? 2 : 4, swing: num(o.swing, 0, 100, 0),
      metro: { on: !!(o.metro && o.metro.on), vol: num(o.metro && o.metro.vol, 0, 1, .6) }, view: o.view === 'separado' ? 'separado' : 'junto', poly: !!o.poly,
      rhythm: RR.RHYTHMS.some(r => r.id === o.rhythm) ? o.rhythm : '',
      tracks: o.tracks.slice(0, 16).filter(x => x && Array.isArray(x.steps) && Array.isArray(x.strokes) && x.strokes.length).map(x => {
        const strokes = x.strokes.slice(0, 12).map(k => ({ k: str(k.k, 1, ''), code: str(k.code, 2, '•'), name: str(k.name, 40, '?'),
          sound: str(k.sound, 40, 'zab_aberta'), tone: Math.round(num(k.tone, 0, 2, 0)), choke: k.choke ? 1 : 0, midi: Math.round(num(k.midi, 0, 127, 60)) }));
        // Tantã de versões anteriores (grave, abafado, tapa) passa a centro, palma e borda, na mesma ordem.
        if (x.inst === 'tanta' && strokes.map(k => k.sound).join() === 'tan_grave,tan_abafado,tan_tapa') strokes.splice(0, 3, ...RR.LIB.tanta.strokes.map(k => ({ ...k })));
        const steps = x.steps.slice(0, 64).map(v => Number.isInteger(v) && v >= 0 && v < strokes.length ? v : -1);
        return { id: uid(), inst: typeof x.inst === 'string' && Object.hasOwn(RR.LIB, x.inst) ? x.inst : '', name: str(x.name, 40, '?'), color: /^#[0-9a-f]{6}$/i.test(x.color) ? x.color : d.tracks[0].color,
          vol: num(x.vol, 0, 1, .85), mute: !!x.mute, solo: !!x.solo, strokes, steps: steps.length ? steps : [-1] };
      }) };
  }
  function cleanSamples(o) {
    const r = {}; for (const k in o || {}) if (/^[a-z0-9]{1,12}$/.test(k) && o[k] && typeof o[k].data === 'string') r[k] = { name: String(o[k].name).slice(0, 60), data: o[k].data }; return r;
  }
  function persist() {
    clearTimeout(saver); saver = setTimeout(() => {
      try { localStorage.setItem(KEY, JSON.stringify(S)); localStorage.setItem(KEY + '-audio', JSON.stringify(E.samples)); } catch (e) { /* sem espaço ou bloqueado: segue sem lembrar */ }
    }, 300);
  }
  const snap = () => JSON.stringify(S);
  function commit(fn, draw = render) { undo.push(snap()); if (undo.length > 100) undo.shift(); redo = []; fn(); draw(); persist(); sync(); }
  function travel(a, b) { if (!a.length) return; b.push(snap()); const lang = S.lang; E.retime(() => Object.assign(S, JSON.parse(a.pop()))); S.lang = lang; render(); persist(); }

  /* ---------- círculos ---------- */
  const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const xy = (f, r) => [200 + r * Math.sin(f * 2 * Math.PI), 200 - r * Math.cos(f * 2 * Math.PI)];
  function drawCircles() {
    const box = $('circles'); box.className = S.view; box.textContent = ''; nodes = {}; hands = []; beats = [];
    if (!S.tracks.length) { const p = document.createElement('p'); p.textContent = t('Nenhum instrumento na roda. Adicione um para começar.'); box.append(p); return; }
    const groups = S.view === 'junto' ? [S.tracks] : S.tracks.map(x => [x]);
    groups.forEach(list => drawSvg(box, list));
  }
  function drawSvg(box, list) {
    const svg = el('svg', { viewBox: '0 0 400 400' }, box), joint = S.view === 'junto', n = list.length;
    const outer = 168, gap = n > 1 ? Math.min(42, 112 / (n - 1)) : 42, inner = outer - gap * (n - 1), solo = S.tracks.some(x => x.solo);
    for (let i = 0; i < S.pulses; i++) {
      const [a, b] = xy(i / S.pulses, inner - 14), [c, d] = xy(i / S.pulses, outer + 14), [x, y] = xy(i / S.pulses, 191);
      el('line', { class: 'ray', x1: a, y1: b, x2: c, y2: d }, svg); el('text', { class: 'pn', x, y }, svg).textContent = i + 1;
    }
    const rings = list.map((tr, ri) => {
      const r = outer - gap * ri, div = tr.steps.length, silent = tr.mute || (solo && !tr.solo);
      const g = el('g', { class: 'ring tr' + (silent ? ' off' : ''), tabindex: 0, role: 'group', 'data-id': tr.id, style: '--c:' + tr.color }, svg);
      const R = Math.min(gap * .44, Math.PI * r / div * .92, 15);
      el('circle', { class: 'ringl', cx: 200, cy: 200, r }, g);
      const on = tr.steps.map((k, i) => k >= 0 ? xy(E.frac(S, div, i), r).map(v => v.toFixed(1)).join() : 0).filter(Boolean);
      if (S.poly && on.length > 1) el('polygon', { class: 'poly', points: on.join(' ') }, g);
      nodes[tr.id] = tr.steps.map((k, i) => {
        const f = E.frac(S, div, i), [x, y] = xy(f, r), st = tr.strokes[k], c = el('g', {}, g);
        c.style.transformOrigin = x + 'px ' + y + 'px';
        if (st) {
          el('circle', { class: 'n n' + st.tone, cx: x, cy: y, r: R }, c);
          if (R > 7) { const tx = el('text', { class: 'nt nt' + st.tone, x, y, style: 'font-size:' + (st.code.length > 1 ? R * .92 : R * 1.15) + 'px' }, c); tx.textContent = st.code; }
        } else el('circle', { class: 'dot' + (i * S.pulses % div ? '' : ' pulse'), cx: x, cy: y, r: Math.max(1.8, R * .36) }, c);
        return c;
      });
      const cur = el('circle', { class: 'cur', r: R + 4 }, g);
      const ring = { tr, r, cur, at: 0 };
      ring.move = i => { ring.at = (i + div) % div; const [x, y] = xy(E.frac(S, div, ring.at), r); cur.setAttribute('cx', x); cur.setAttribute('cy', y); label(g, tr, ring.at); };
      ring.move(focusAt[tr.id] || 0);
      g.addEventListener('keydown', e => ringKey(e, ring));
      return ring;
    });
    if (!joint) el('text', { class: 'nm tr', x: 200, y: 172, style: '--c:' + list[0].color + (list[0].name.length > 11 ? ';font-size:17px' : '') }, svg).textContent = t(list[0].name);
    beats.push(el('text', { class: 'big', x: 200, y: joint ? 200 : 218 }, svg));
    hands.push(el('line', { class: 'hand', x1: 200, y1: 200 - inner + 16, x2: 200, y2: 200 - outer - 12 }, svg));
    bindPointer(svg, rings, gap);
  }
  const focusAt = {};
  function label(g, tr, i) { const k = tr.strokes[tr.steps[i]]; g.setAttribute('aria-label', `${t(tr.name)}, ${t('divisão')} ${i + 1}/${tr.steps.length}: ${k ? t(k.name) : t('Silêncio')}`); }
  function ringKey(e, ring) {
    const { tr } = ring, i = ring.at, go = j => { ring.move(j); focusAt[tr.id] = ring.at; };
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') go(i + 1); else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') go(i - 1);
    else if (e.key === 'Enter') tapStep(tr, i); else if (e.key === 'Delete' || e.key === 'Backspace') setStep(tr, i, -1);
    else if (+e.key >= 1 && +e.key <= tr.strokes.length) setStep(tr, i, e.key - 1); else return;
    e.preventDefault();
    if (document.activeElement.tagName === 'BODY') { const g = document.querySelector(`g[data-id="${tr.id}"]`); g && g.focus(); }
  }
  function locate(svg, rings, gap, e) {
    const b = svg.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 400 - 200, y = (e.clientY - b.top) / b.height * 400 - 200, r = Math.hypot(x, y);
    const ring = rings.reduce((a, c) => Math.abs(c.r - r) < Math.abs(a.r - r) ? c : a);
    if (Math.abs(ring.r - r) > Math.max(gap / 2, 16) + 4) return null;
    const f = (Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1, div = ring.tr.steps.length; let best = 0, bd = 9;
    for (let i = 0; i < div; i++) { let d = Math.abs(E.frac(S, div, i) - f); d = Math.min(d, 1 - d); if (d < bd) { bd = d; best = i; } }
    return { tr: ring.tr, i: best };
  }
  function bindPointer(svg, rings, gap) {
    let down = null, hold;
    const cancel = () => { clearTimeout(hold); down = null; };
    svg.addEventListener('pointerdown', e => {
      if (e.button) return; const h = locate(svg, rings, gap, e); if (!h) return;
      down = { ...h, x: e.clientX, y: e.clientY };
      hold = setTimeout(() => { if (down) { const d = down; down = null; openMenu(d.tr, d.i, d.x, d.y); } }, 420);
    });
    svg.addEventListener('pointermove', e => { if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10) cancel(); });
    svg.addEventListener('pointerup', () => { if (!down) return; const d = down; cancel(); tapStep(d.tr, d.i); });
    svg.addEventListener('pointercancel', cancel); svg.addEventListener('pointerleave', cancel);
    svg.addEventListener('contextmenu', e => { e.preventDefault(); const h = locate(svg, rings, gap, e); if (h && $('menu').hidden) { cancel(); openMenu(h.tr, h.i, e.clientX, e.clientY); } });
  }
  function setStep(tr, i, k) { commit(() => { tr.steps[i] = k; }, drawCircles); if (k >= 0 && !E.playing) E.preview(tr.strokes[k].sound, tr.vol); }
  // Toque: com pincel escolhido põe/tira aquele som; sem pincel, percorre silêncio → toque 1 → toque 2 …
  function tapStep(tr, i) {
    const now = tr.steps[i], b = brush[tr.id];
    setStep(tr, i, b >= 0 && b < tr.strokes.length ? (now === b ? -1 : b) : (now + 1 >= tr.strokes.length ? -1 : now + 1));
  }
  function openMenu(tr, i, x, y) {
    const m = $('menu'); m.textContent = ''; m.className = 'menu tr'; m.style.setProperty('--c', tr.color); m.style.color = 'var(--ink)';
    [[-1, null], ...tr.strokes.entries()].forEach(([k, s]) => {
      const b = document.createElement('button'); b.setAttribute('role', 'menuitem'); b.className = 'chip'; b.innerHTML = s ? chipIn(s) : '<i style="border-style:dashed"></i>' + esc(t('Silêncio'));
      b.onclick = () => { closeMenu(); setStep(tr, i, k); }; m.append(b);
    });
    m.hidden = false; const w = m.offsetWidth, h = m.offsetHeight;
    m.style.left = clamp(x - w / 2, 8, innerWidth - w - 8) + scrollX + 'px'; m.style.top = Math.max(8, Math.min(y + 14, innerHeight - h - 92)) + scrollY + 'px';
    m.firstChild.focus({ preventScroll: true }); openedAt = performance.now();
  }
  let openedAt = 0;
  const closeMenu = () => { $('menu').hidden = true; };
  // O soltar do dedo após segurar gera um clique: ignore-o por um instante.
  document.addEventListener('pointerdown', e => { if (!$('menu').hidden && !$('menu').contains(e.target)) closeMenu(); }, true);
  $('menu').addEventListener('click', e => { if (performance.now() - openedAt < 250) { e.stopPropagation(); e.preventDefault(); } }, true);

  /* ---------- animação ---------- */
  const still = matchMedia('(prefers-reduced-motion:reduce)'); let lastStep = {};
  function frame() {
    if (E.playing) {
      const p = E.pos(true), f = p % 1;
      for (const h of hands) h.setAttribute('transform', `rotate(${f * 360} 200 200)`);
      const beat = String(Math.floor(f * S.pulses) + 1); for (const b of beats) if (b.textContent !== beat) b.textContent = beat;
      for (const tr of S.tracks) {
        const div = tr.steps.length; let i = Math.floor(f * div); if (E.frac(S, div, i) > f) i--;
        if (i < 0 || lastStep[tr.id] === i) continue; lastStep[tr.id] = i;
        const n = nodes[tr.id] && nodes[tr.id][i];
        if (n && n.animate && !still.matches) n.animate([{ transform: `scale(${tr.steps[i] >= 0 ? 1.4 : 1.7})` }, { transform: 'scale(1)' }], { duration: 190, easing: 'ease-out' });
      }
    }
    requestAnimationFrame(frame);
  }

  /* ---------- painel ---------- */
  const chipIn = s => `<i class="t${s.tone}">${esc(s.code)}</i>${esc(t(s.name))}`;
  const opt = (v, n) => `<option value="${esc(v)}">${esc(n)}</option>`;
  function drawTracks() {
    const act = document.activeElement, key = act && act.dataset && act.dataset.k;
    $('tracks').innerHTML = S.tracks.map(tr => {
      const id = tr.id, b = brush[id] ?? -1, a = (k, x = '') => `data-id="${id}" data-a="${k}" data-k="${id}${k}${x}"`;
      return `<article class="track tr" style="--c:${tr.color}"><div class="row"><span class="sw"></span><h3>${esc(t(tr.name))}</h3>
        <button class="ms" ${a('mute')} aria-pressed="${tr.mute}" aria-label="${t('Mudo')}">M</button><button class="ms" ${a('solo')} aria-pressed="${tr.solo}" aria-label="${t('Solo')}">S</button></div>
        <div class="row"><button class="chip cyc" ${a('brush', -1)} data-n="-1" aria-pressed="${b < 0}">${t('Alternar toques')}</button>${tr.strokes.map((s, i) => `<button class="chip" ${a('brush', i)} data-n="${i}" aria-pressed="${b === i}">${chipIn(s)}</button>`).join('')}</div>
        <div class="f"><label for="d${id}">${t('Divisões')}</label><span class="stp"><button ${a('dec')} aria-label="${t('Diminuir')}">−</button><input id="d${id}" type="number" min="1" max="64" inputmode="numeric" value="${tr.steps.length}" ${a('div')}><button ${a('inc')} aria-label="${t('Aumentar')}">+</button>
          <button ${a('half')} aria-label="${t('Reduzir divisões à metade')}" ${tr.steps.length % 2 ? 'disabled' : ''}>÷2</button><button ${a('dbl')} aria-label="${t('Dobrar divisões')}" ${tr.steps.length > 32 ? 'disabled' : ''}>×2</button></span>
          <span>${t('Rotação')}</span><span class="stp"><button ${a('rl')} aria-label="${t('Rotação')} −">−</button><button ${a('rr')} aria-label="${t('Rotação')} +">+</button></span>
          <label for="v${id}">${t('Volume')}</label><input id="v${id}" type="range" min="0" max="1" step=".01" value="${tr.vol}" ${a('vol')}>
          <label for="r${id}">${t('Aplicar ritmo')}</label><select id="r${id}" ${a('rhythm')}><option value="">${t('Escolher…')}</option>
            ${tr.inst ? `<optgroup label="${t('Ritmos')}">${RR.RHYTHMS.map((r, i) => r.p[tr.inst] ? opt('r' + i, r.name) : '').join('')}</optgroup>` : ''}<optgroup label="${t('Claves')}">${RR.CLAVES.map((c, i) => opt('c' + i, c[0])).join('')}</optgroup></select></div>
        <div class="row"><button ${a('edit')}>${t('Editar sons')}</button>${RR.SONS[tr.inst] ? `<button ${a('how')}>${t('Como se toca')}</button>` : ''}<button ${a('clear')}>${t('Limpar')}</button><button ${a('del')}>${t('Remover')}</button></div></article>`;
    }).join('');
    if (key) { const e = document.querySelector(`[data-k="${CSS.escape(key)}"]`); e && e.focus({ preventScroll: true }); }
  }
  const resize = (tr, n) => { n = clamp(Math.round(n) || 1, 1, 64); tr.steps = Array.from({ length: n }, (_, i) => tr.steps[i] ?? -1); };
  const ACT = {
    mute: tr => { tr.mute = !tr.mute; }, solo: tr => { tr.solo = !tr.solo; },
    dec: tr => resize(tr, tr.steps.length - 1), inc: tr => resize(tr, tr.steps.length + 1),
    half: tr => { tr.steps = tr.steps.filter((_, i) => i % 2 === 0); }, dbl: tr => { tr.steps = tr.steps.flatMap(k => [k, -1]); },
    rl: tr => { tr.steps.push(tr.steps.shift()); }, rr: tr => { tr.steps.unshift(tr.steps.pop()); },
    clear: tr => { tr.steps.fill(-1); }, del: tr => { S.tracks = S.tracks.filter(x => x !== tr); }
  };
  const find = e => { const b = e.target.closest('[data-a]'); return b && { a: b.dataset.a, b, tr: S.tracks.find(x => x.id === b.dataset.id) }; };
  $('tracks').addEventListener('click', e => {
    const h = find(e); if (!h || !h.tr) return;
    if (h.a === 'brush') { const n = +h.b.dataset.n; brush[h.tr.id] = n; if (n >= 0) E.preview(h.tr.strokes[n].sound, h.tr.vol); drawTracks(); }
    else if (h.a === 'edit') editor(h.tr); else if (h.a === 'how') { jump = h.tr.inst; location.hash = 'sons'; } else if (ACT[h.a]) commit(() => ACT[h.a](h.tr));
  });
  $('tracks').addEventListener('input', e => { const h = find(e); if (h && h.a === 'vol') { h.tr.vol = +e.target.value; persist(); } });
  $('tracks').addEventListener('change', e => {
    const h = find(e); if (!h) return; const v = e.target.value;
    if (h.a === 'div') commit(() => resize(h.tr, +v));
    if (h.a === 'rhythm' && v) commit(() => {
      if (v[0] === 'r') applyRhythm(h.tr, RR.RHYTHMS[v.slice(1)]);
      else { const k = Math.max(0, brush[h.tr.id] ?? 0); h.tr.steps = [...RR.CLAVES[v.slice(1)][1]].map(c => c === 'x' ? k : -1); }
    });
  });

  /* ---------- diálogos ---------- */
  const dlg = $('dlg');
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
  $('add').onclick = () => {
    dlg.innerHTML = `<h2>${t('Adicionar instrumento')}</h2><div class="lib">${Object.entries(RR.LIB).map(([k, l]) => `<button class="tr" data-lib="${k}" style="--c:${COLORS[l.color]}"><span class="sw"></span><span style="color:var(--ink)">${esc(t(l.name))}</span></button>`).join('')}</div>
      <button class="wide" id="mk" style="margin:0">${t('Criar instrumento')}</button><div class="dlgb"><button data-close>${t('Fechar')}</button></div>`;
    dlg.querySelectorAll('[data-lib]').forEach(b => b.onclick = () => { dlg.close(); commit(() => {
      const tr = mkTrack(b.dataset.lib), used = S.tracks.map(x => x.color); if (used.includes(tr.color)) tr.color = COLORS.find(c => !used.includes(c)) || tr.color;
      const r = RR.RHYTHMS.find(x => x.id === S.rhythm); if (r) applyRhythm(tr, r); S.tracks.push(tr); }); });
    $('mk').onclick = () => editor(null); if (!dlg.open) dlg.showModal();
  };
  let audioTarget = null;
  function editor(tr) {
    const used = S.tracks.map(x => x.color);
    const d = tr ? { name: t(tr.name), color: tr.color, strokes: tr.strokes.map((s, i) => ({ ...s, from: i, name: t(s.name) })) }
      : { name: '', color: COLORS.find(c => !used.includes(c)) || COLORS[3], strokes: [{ name: t('Grave'), sound: 'tan_grave', tone: 0, from: -1, midi: 64 }, { name: t('Agudo'), sound: 'tamb_forte', tone: 2, from: -1, midi: 76 }] };
    const draw = () => {
      const mine = Object.entries(E.samples), sounds = Object.values(RR.LIB).map(l => `<optgroup label="${esc(t(l.name))}">${l.strokes.map(s => opt(s.sound, t(s.name))).join('')}</optgroup>`).join('') + (mine.length ? `<optgroup label="${t('Meus áudios')}">${mine.map(([k, s]) => opt('s:' + k, s.name)).join('')}</optgroup>` : '');
      dlg.innerHTML = `<div class="ed"><h2>${t(tr ? 'Editar instrumento' : 'Criar instrumento')}</h2><label for="en">${t('Nome')}</label><input type="text" id="en" maxlength="40" value="${esc(d.name)}" placeholder="${t('Novo instrumento')}">
        <label>${t('Cor')}</label><div class="cols">${COLORS.map((c, i) => `<button class="tr" data-c="${c}" style="--c:${c}" aria-label="${t('Cor')} ${i + 1}" aria-pressed="${c === d.color}"><span class="sw"></span></button>`).join('')}</div>
        <label>${t('Toques')}</label>${d.strokes.map((s, i) => `<div class="sk"><input type="text" data-i="${i}" data-f="name" maxlength="40" value="${esc(s.name)}" aria-label="${t('Nome')}">
          <button class="ic" data-i="${i}" data-f="hear" aria-label="${t('Ouvir')}"><svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg></button><button class="ic" data-i="${i}" data-f="rm" aria-label="${t('Remover')}" ${d.strokes.length < 2 ? 'disabled' : ''}>×</button>
          <select data-i="${i}" data-f="sound" aria-label="${t('Som')}">${sounds}</select><button class="up" data-i="${i}" data-f="up">${t('Usar áudio meu')}</button></div>`).join('')}
        <button id="as" class="wide" ${d.strokes.length > 11 ? 'disabled' : ''}>${t('Adicionar toque')}</button><div class="dlgb"><button data-close>${t('Cancelar')}</button><button class="prim" id="es">${t('Salvar')}</button></div></div>`;
      dlg.querySelectorAll('select').forEach(s => { s.value = d.strokes[s.dataset.i].sound; });
    };
    const onIn = e => { const x = e.target; if (x.id === 'en') d.name = x.value; if (x.dataset.f === 'name') d.strokes[x.dataset.i].name = x.value; if (x.dataset.f === 'sound') { d.strokes[x.dataset.i].sound = x.value; E.preview(x.value); } };
    const onClick = e => {
      const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i;
      if (b.dataset.c) { d.color = b.dataset.c; draw(); } if (b.dataset.f === 'hear') E.preview(d.strokes[i].sound); if (b.dataset.f === 'rm') { d.strokes.splice(i, 1); draw(); }
      if (b.id === 'as') { d.strokes.push({ name: t('Toques').slice(0, -1) + ' ' + (d.strokes.length + 1), sound: 'tamb_forte', tone: d.strokes.length % 3, from: -1, midi: 60 }); draw(); }
      if (b.dataset.f === 'up') { audioTarget = { d, i, draw }; $('audio').click(); }
      if (b.id === 'es') save();
    };
    const save = () => {
      const back = (shown, orig) => orig && shown === t(orig) ? orig : shown;           // mantém o nome original para a tradução
      const strokes = d.strokes.map((s, i) => {
        const o = s.from >= 0 ? tr.strokes[s.from] : null, name = back(s.name.trim() || `${i + 1}`, o && o.name), same = o && o.name === name;
        const lib = Object.values(RR.LIB).flatMap(l => l.strokes).find(x => x.sound === s.sound);
        return { k: o ? o.k : '', code: same ? o.code : name.slice(0, 1).toUpperCase(), name, sound: s.sound, tone: s.tone, choke: lib ? lib.choke || 0 : 0, midi: lib ? lib.midi : s.midi };
      });
      // siglas repetidas ganham número
      strokes.forEach((s, i) => { if (strokes.findIndex(x => x.code === s.code) < i) s.code = (s.code[0] + (i + 1)).slice(0, 2); });
      dlg.close();
      commit(() => {
        if (tr) { tr = S.tracks.find(x => x.id === tr.id); tr.steps = tr.steps.map(k => d.strokes.findIndex(s => s.from === k && k >= 0)); Object.assign(tr, { name: back(d.name.trim() || tr.name, tr.name), color: d.color, strokes }); brush[tr.id] = -1; }
        else S.tracks.push({ id: uid(), inst: '', name: d.name.trim() || t('Novo instrumento'), color: d.color, vol: .85, mute: false, solo: false, strokes, steps: Array(16).fill(-1) });
      });
    };
    draw(); const wrap = new AbortController(), o = { signal: wrap.signal };
    dlg.addEventListener('input', onIn, o); dlg.addEventListener('click', onClick, o); dlg.addEventListener('close', () => wrap.abort(), o);
    if (!dlg.open) dlg.showModal();
  }
  $('audio').onchange = async e => {
    const f = e.target.files[0], A = audioTarget; e.target.value = ''; if (!f || !A) return;
    if (f.size > 2e6) return toast('Áudio muito grande: use até 2 MB.');
    const id = uid();
    try {
      const u = new Uint8Array(await f.arrayBuffer()); let bin = ''; for (let i = 0; i < u.length; i += 8192) bin += String.fromCharCode(...u.subarray(i, i + 8192));
      await E.wake(); E.samples[id] = { name: f.name.slice(0, 60), data: btoa(bin) }; await E.decode(id);
      A.d.strokes[A.i].sound = 's:' + id; A.draw(); E.preview('s:' + id); persist();
    } catch (err) { delete E.samples[id]; toast('Não consegui ler esse áudio.'); }
  };

  /* ---------- arquivos ---------- */
  let tt; function toast(m) { $('toast').textContent = t(m); $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 2600); }
  const slug = () => 'roda-' + (S.rhythm || 'ritmo') + '-' + S.bpm + 'bpm';
  async function save(name, data, type) {
    try {
      if (saveFile) await saveFile(name, new Blob([data], { type }));
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
      toast('Arquivo pronto');
    } catch (e) { toast('Não consegui salvar o arquivo.'); }
  }
  const usedSamples = () => Object.fromEntries(Object.entries(E.samples).filter(([k]) => S.tracks.some(x => x.strokes.some(s => s.sound === 's:' + k))));
  $('x-midi').onclick = () => save(slug() + '.mid', E.buildMidi(S, 4), 'audio/midi');
  $('x-wav').onclick = async () => save(slug() + '.wav', await E.renderWav(S, 4), 'audio/wav');
  $('x-json').onclick = () => save(slug() + '.json', JSON.stringify({ app: KEY, ...S, samples: usedSamples() }), 'application/json');
  $('open').onclick = () => $('file').click();
  $('file').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return; let o, s;
    try { o = JSON.parse(await f.text()); s = clean(o); } catch (x) {}
    if (!s) return toast('Esse arquivo não é um projeto do Roda de Ritmo.');
    Object.assign(E.samples, cleanSamples(o.samples)); if (E.ctx) for (const k in o.samples) if (E.samples[k]) E.decode(k).catch(() => {});
    commit(() => E.retime(() => Object.assign(S, s)));
  };
  $('link').onclick = async () => {
    const bytes = new TextEncoder().encode(snap()), h = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    try { await navigator.clipboard.writeText(location.href.split('#')[0] + '#r=' + h); toast('Link copiado'); } catch (e) { toast('Não consegui copiar o link.'); }
  };
  function fromLink() {
    if (!location.hash.startsWith('#r=')) return null;
    try { return clean(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(location.hash.slice(3).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))))); } catch (e) { return null; }
  }

  /* ---------- transporte ---------- */
  const setBpm = v => { E.retime(() => { S.bpm = clamp(Math.round(v) || S.bpm, 20, 300); }); sync(); persist(); };
  const toggle = () => E.playing ? E.stop() : E.start();
  $('play').onclick = toggle; $('bdn').onclick = () => setBpm(S.bpm - 1); $('bup').onclick = () => setBpm(S.bpm + 1); $('bpm').onchange = e => { setBpm(+e.target.value); e.target.value = S.bpm; };
  let taps = []; $('tap').onclick = $('tap2').onclick = () => { const n = performance.now(); if (taps.length && n - taps[taps.length - 1] > 2000) taps = []; taps.push(n); taps = taps.slice(-6); if (taps.length > 1) setBpm(60000 * (taps.length - 1) / (n - taps[0])); };
  $('metro').onclick = () => { S.metro.on = !S.metro.on; sync(); persist(); };
  $('mvol').oninput = e => { S.metro.vol = +e.target.value; persist(); };
  $('swing').oninput = e => { S.swing = +e.target.value; $('swingo').textContent = S.swing + '%'; drawCircles(); persist(); };
  $('pulses').onchange = e => commit(() => E.retime(() => { S.pulses = clamp(Math.round(+e.target.value) || 4, 1, 16); }));
  $('undo').onclick = () => travel(undo, redo); $('redo').onclick = () => travel(redo, undo);
  $('lang').onclick = () => { S.lang = S.lang === 'en' ? 'pt' : 'en'; render(); persist(); };
  $('v-junto').onclick = () => { S.view = 'junto'; drawCircles(); sync(); persist(); }; $('v-separado').onclick = () => { S.view = 'separado'; drawCircles(); sync(); persist(); };
  $('poly').onchange = e => { S.poly = e.target.checked; drawCircles(); persist(); };
  $('clear').onclick = () => commit(() => { S.tracks.forEach(x => x.steps.fill(-1)); S.rhythm = ''; });
  $('kit').onclick = () => { const r = RR.RHYTHMS.find(x => x.id === S.rhythm); if (r) commit(() => { S.tracks = r.kit.map(k => { const old = S.tracks.find(x => x.inst === k), x = old || mkTrack(k); applyRhythm(x, r); return x; }); const seen = []; S.tracks.forEach(x => { if (seen.includes(x.color)) x.color = COLORS.find(c => !S.tracks.some(y => y.color === c)) || x.color; seen.push(x.color); }); }); };
  $('rhythms').onclick = e => { const b = e.target.closest('button'); if (!b) return; const r = RR.RHYTHMS[b.dataset.r]; commit(() => { setMeter(r); S.rhythm = r.id; S.tracks.forEach(x => applyRhythm(x, r)); }); };
  E.onstate = () => { document.body.classList.toggle('playing', E.playing); lastStep = {}; sync(); if (!E.playing) { hands.forEach(h => h.removeAttribute('transform')); beats.forEach(b => { b.textContent = ''; }); } };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeMenu(); if (dlg.open) return;
    const k = e.key.toLowerCase(), field = /^(INPUT|SELECT)$/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox';
    if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); e.shiftKey ? travel(redo, undo) : travel(undo, redo); return; }
    if (field || e.ctrlKey || e.metaKey || e.altKey) return;
    if (k === ' ' && e.target.tagName !== 'BUTTON' && e.target.type !== 'checkbox') { e.preventDefault(); toggle(); } if (k === 'm') $('metro').click();
  });

  function sync() {
    if (document.activeElement !== $('bpm')) $('bpm').value = S.bpm;
    $('mpm').textContent = '· ' + (S.bpm / S.pulses).toFixed(1).replace(/\.0$/, '').replace('.', S.lang === 'en' ? '.' : ',') + ' ' + t('voltas/min');
    $('metro').setAttribute('aria-pressed', S.metro.on); $('metro').setAttribute('aria-label', t('Metrônomo') + ', ' + t(S.metro.on ? 'som ligado' : 'som desligado')); $('metros').textContent = t(S.metro.on ? 'som ligado' : 'som desligado');
    $('play').setAttribute('aria-label', t(E.playing ? 'Parar' : 'Tocar')); $('undo').disabled = !undo.length; $('redo').disabled = !redo.length;
    $('v-junto').setAttribute('aria-pressed', S.view === 'junto'); $('v-separado').setAttribute('aria-pressed', S.view === 'separado');
    $('poly').checked = S.poly; $('pulses').value = S.pulses; $('swing').value = S.swing; $('swingo').textContent = S.swing + '%'; $('mvol').value = S.metro.vol; $('kit').disabled = !S.rhythm;
  }
  /* ---------- páginas Sons e Referências ---------- */
  let jump = '';
  const tx = p => p[S.lang === 'en' ? 1 : 0];
  function drawPages() {
    const libs = Object.entries(RR.LIB), svgMark = (inst, s) => { const [x, y] = RR.SONS[inst].s[s.k];
      return `<g class="mk" data-hear="${inst}.${s.k}"><circle class="n n${s.tone}" cx="${x}" cy="${y}" r="15"/><text class="nt nt${s.tone}" x="${x}" y="${y}">${esc(s.code)}</text></g>`; };
    $('p-sons').innerHTML = `<div class="intro"><h2>${t('O som de cada instrumento')}</h2><p>${t('Toque em um som para ouvir. A sigla é a mesma que aparece nos círculos.')}</p></div>
      <div class="jump">${libs.map(([k, l]) => `<button data-jump="${k}">${esc(t(l.name))}</button>`).join('')}</div>` +
      libs.map(([k, l]) => `<article class="inst tr" id="i-${k}" tabindex="-1" style="--c:${COLORS[l.color]}"><div class="pic"><svg viewBox="0 0 320 236" role="img" aria-label="${esc(t(l.name))}: ${esc(tx(RR.SONS[k].about))}">${RR.SONS[k].svg}${l.strokes.map(s => svgMark(k, s)).join('')}</svg></div>
        <div class="txt"><h3>${esc(t(l.name))}</h3><p>${esc(tx(RR.SONS[k].about))}</p>${l.strokes.map(s => `<button class="snd" data-hear="${k}.${s.k}"><i class="t${s.tone}">${esc(s.code)}</i><span><b>${esc(t(s.name))}</b>${esc(RR.SONS[k].s[s.k][S.lang === 'en' ? 3 : 2])}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg></button>`).join('')}</div></article>`).join('');
    $('p-referencias').innerHTML = `<div class="intro"><h2>${t('De onde vêm os ritmos')}</h2></div>` + RR.REFS.map(g => `<section class="refs"><h3>${esc(tx(g.h))}</h3><dl>${g.items.map(([n, d, ls]) =>
      `<div><dt>${esc(tx(n))}</dt><dd>${esc(tx(d))}${ls.map(([a, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(a)}</a>`).join('')}</dd></div>`).join('')}</dl></section>`).join('');
  }
  function drawAbout() {
    const o = RR.SOBRE;
    $('p-sobre').innerHTML = `<section class="who"><img src="${esc(o.foto)}" alt="${esc(o.nome)}" width="720" height="720"><div><p>${t('Quem fez o app')}</p><h2>${esc(o.nome)}</h2><p class="role">${esc(tx(o.papel))}</p><p>${esc(tx(o.bio))}</p><a class="ig" href="https://www.instagram.com/${esc(o.instagram)}/" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><path d="M17 7h.01"/></svg><span>@${esc(o.instagram)}</span></a></div></section>
      <section class="proj">${o.logoProjeto ? `<img src="${esc(o.logoProjeto)}" alt="${esc(tx(o.projeto))}">` : ''}<div><h3>${esc(tx(o.projeto))}</h3>${o.textos.map(p => `<p>${esc(tx(p))}</p>`).join('')}</div></section>`;
  }
  $('p-sons').addEventListener('click', e => {
    const j = e.target.closest('[data-jump]'), h = e.target.closest('[data-hear]');
    if (j) $('i-' + j.dataset.jump).scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' });
    if (!h) return;
    const [inst, k] = h.dataset.hear.split('.'); E.preview(RR.LIB[inst].strokes.find(s => s.k === k).sound);
    $('p-sons').querySelectorAll('.on').forEach(x => x.classList.remove('on'));
    $('p-sons').querySelectorAll(`[data-hear="${CSS.escape(h.dataset.hear)}"]`).forEach(x => x.classList.add('on'));
  });
  function route() {
    const v = ['sons', 'referencias', 'sobre'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'roda';
    document.body.dataset.view = v; $('p-sons').hidden = v !== 'sons'; $('p-referencias').hidden = v !== 'referencias'; $('p-sobre').hidden = v !== 'sobre';
    document.querySelectorAll('.tabs a').forEach(a => { a.getAttribute('href') === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
    closeMenu(); scrollTo(0, 0);
    if (v === 'sons' && jump) $('i-' + jump).scrollIntoView(); jump = '';
  }
  addEventListener('hashchange', route);

  function render() {
    document.documentElement.lang = S.lang === 'en' ? 'en' : 'pt-BR'; $('lang').textContent = S.lang === 'en' ? 'PT' : 'EN';
    document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); }); document.querySelectorAll('[data-tl]').forEach(e => { e.setAttribute('aria-label', t(e.dataset.tl)); });
    $('rhythms').innerHTML = RR.RHYTHMS.map((r, i) => `<button data-r="${i}" aria-pressed="${r.id === S.rhythm}">${r.name}</button>`).join('');
    drawCircles(); drawTracks(); drawPages(); drawAbout(); sync();
  }

  let saved = null; try { const raw = JSON.parse(localStorage.getItem(KEY)); saved = raw && raw.rhythm === 'raiz' ? null : clean(raw); E.samples = cleanSamples(JSON.parse(localStorage.getItem(KEY + '-audio'))); } catch (e) {}
  // Sessão guardada com ritmo ou instrumento que saiu do app: começa do padrão.
  if (saved && saved.tracks.some(x => x.strokes.some(k => !k.sound.startsWith('s:') && !RR.SOUND_IDS.includes(k.sound)))) saved = null;
  S = fromLink() || saved || initial(); E.bind(S);
  // Sessão guardada com uma levada antiga que foi corrigida depois, e sem edição: troca pela nova.
  const OLD = {
    xote: { zabumba: 'F.BAA.B.', triangulo: 'xxoxxxox', pandeiro: 'PpapTpap', agogo: 'g...a...', ganza: 'XxxxXxxx' },
    partido: { pandeiro: 'P.TPp.TppP.PT.pp', surdo: 'F...A...', tamborim: 'x.x.xx.x.x.xx.x.', agogo: 'g.g.aa.g.a.gg.a.', ganza: 'XxxXXxxX', tanta: 'P.B.C.BCP.B.C.CC', zabumba: 'F...A...F..FA.A.', triangulo: 'x.ox.xo.' },
    pagode: { pandeiro: 'GpMpPpMgGpMpPpTg', surdo: 'F...A..F', tamborim: '.x.xx.x.x.xx.x.x', agogo: 'g..a..g.a..a.g..', ganza: 'XxxXXxxX', tanta: 'P.BCC.BPP.BCC.CC', zabumba: 'F..FA...F..FA.A.', triangulo: 'x.o.x.o.' }
  }[S.rhythm];
  if (OLD && S.sub === 4 && S.tracks.every(x => !OLD[x.inst] || String(x.steps) === String(fromPattern(x, OLD[x.inst], 4)))) {
    const r = RR.RHYTHMS.find(x => x.id === S.rhythm);
    if (r.sub) { const k = S.bpm / 76; setMeter(r); S.bpm = clamp(Math.round(r.bpm * k), 20, 300); }
    S.tracks.forEach(x => { if (OLD[x.inst]) applyRhythm(x, r); }); persist();
  } render(); requestAnimationFrame(frame);
  route();
  RR.debug = { state: () => S };
  // Dentro de uma página que hospeda o app (iframe), downloads dependem do hospedeiro e links próprios não funcionam.
  if (embedded) {
    $('link').hidden = true; const xs = document.querySelectorAll('[data-x]'); xs.forEach(b => { b.hidden = true; });
    if (window.claude && window.claude.use) window.claude.use('downloads').then(d => { if (d) { saveFile = (filename, data) => d.save({ filename, data }); xs.forEach(b => { b.hidden = false; }); } }).catch(() => {});
  }
})();
