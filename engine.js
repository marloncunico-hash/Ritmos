/* Relógio e áudio. Posição medida em voltas; o agendador trabalha poucos milissegundos à frente. */
(function () {
  const E = RR.engine = { playing: false, ctx: null, samples: {}, onstate: () => {} };
  const buffers = new Map(), decoded = {};
  let S, master, timer, anchorT = 0, anchorP = 0, upTo = 0, ring = new Map();

  E.bind = s => { S = s; };
  E.dur = s => s.pulses * 60 / s.bpm;

  // Fração da volta (0..1) em que cai o passo i. O balanço atrasa a 2ª semicolcheia de cada par;
  // s.sub = semicolcheias por pulso. Divisões que não encaixam nessa grade (12, 7…) ficam retas.
  E.frac = function (s, div, i) {
    const grid = s.pulses * s.sub, pairs = grid / 2, f = i / div;
    if (!s.swing || div % grid) return f;
    const u = f * pairs, n = Math.floor(u + 1e-9), r = u - n, m = .5 + s.swing / 600;
    return (n + (r < .5 ? r * 2 * m : m + (r - .5) * 2 * (1 - m))) / pairs;
  };

  function buffer(ctx, id) {
    if (id.startsWith('s:')) return decoded[id.slice(2)] || null;
    if (!RR.SOUND_IDS.includes(id)) return null;
    const key = id + '@' + ctx.sampleRate;
    if (!buffers.has(key)) {
      const d = RR.synth(id, ctx.sampleRate), b = ctx.createBuffer(1, d.length, ctx.sampleRate);
      b.getChannelData(0).set(d); buffers.set(key, b);
    }
    return buffers.get(key);
  }
  function mkMaster(ctx) {
    const g = ctx.createGain(), c = ctx.createDynamicsCompressor();
    g.gain.value = .48; c.threshold.value = -9; c.ratio.value = 6; c.attack.value = .003; c.release.value = .12;
    g.connect(c).connect(ctx.destination); return g;
  }
  function hit(ctx, out, id, t, vol, choke, key, ringMap) {
    const live = ringMap.get(key) || [];
    if (choke) { for (const v of live) if (v.t < t) v.g.gain.setTargetAtTime(0, t, .012); live.length = 0; }
    const b = buffer(ctx, id); if (!b) return;
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = b; g.gain.value = vol; src.connect(g).connect(out); src.start(t);
    live.push({ g, t }); if (live.length > 12) live.shift();
    ringMap.set(key, live);
  }
  // Agenda tudo que cai em [from, to), em voltas.
  function schedule(s, ctx, out, from, to, at, ringMap) {
    const solo = s.tracks.some(t => t.solo);
    const each = (div, fn) => {
      for (let n = Math.floor(from); n < to; n++)
        for (let i = 0; i < div; i++) { const p = n + E.frac(s, div, i); if (p >= from && p < to) fn(i, at(p)); }
    };
    for (const t of s.tracks) {
      if (t.mute || (solo && !t.solo)) continue;
      each(t.steps.length, (i, when) => {
        const k = t.strokes[t.steps[i]]; if (k) hit(ctx, out, k.sound, when, t.vol, k.choke, t.id, ringMap);
      });
    }
    if (s.metro.on) each(s.pulses, (i, when) => hit(ctx, out, i ? 'metro_fraco' : 'metro_forte', when, s.metro.vol, 0, '#m', ringMap));
  }

  E.wake = function () {
    if (!E.ctx) {
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
      E.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      master = mkMaster(E.ctx);
      for (const id in E.samples) E.decode(id).catch(() => {});
    }
    if (E.ctx.state !== 'running') return E.ctx.resume();
    return Promise.resolve();
  };
  E.decode = async function (id) {
    const bin = atob(E.samples[id].data), u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    decoded[id] = await E.ctx.decodeAudioData(u.buffer);
  };
  E.preview = function (sound, vol = 1) { E.wake().then(() => hit(E.ctx, master, sound, E.ctx.currentTime + .005, vol, 1, '#p', ring)); };

  E.pos = function (heard) {
    if (!E.playing) return 0;
    const lag = heard ? (E.ctx.outputLatency || E.ctx.baseLatency || 0) : 0;
    return Math.max(0, anchorP + (E.ctx.currentTime - lag - anchorT) / E.dur(S));
  };
  function tick() {
    const ahead = document.hidden ? 1.6 : .12, D = E.dur(S);
    const now = anchorP + (E.ctx.currentTime - anchorT) / D, to = now + ahead / D;
    if (upTo < now - .05 / D) upTo = now;            // voltou de uma suspensão: não despeja toques atrasados
    if (to > upTo) { schedule(S, E.ctx, master, upTo, to, p => Math.max(E.ctx.currentTime, anchorT + (p - anchorP) * D), ring); upTo = to; }
  }
  E.start = async function () {
    if (E.playing) return;
    await E.wake();
    anchorT = E.ctx.currentTime + .08; anchorP = 0; upTo = 0; E.playing = true;
    tick(); timer = setInterval(tick, 25); E.onstate();
  };
  E.stop = function () {
    if (!E.playing) return;
    E.playing = false; clearInterval(timer);
    for (const l of ring.values()) for (const v of l) { v.g.gain.cancelScheduledValues(0); v.g.gain.setTargetAtTime(0, E.ctx.currentTime, .02); }
    ring = new Map(); E.onstate();
  };
  // Chame em volta de mudanças de andamento/pulsos para manter a posição na volta.
  E.retime = function (change) {
    if (!E.playing) return change();
    const p = anchorP + (E.ctx.currentTime - anchorT) / E.dur(S); change(); anchorP = p; anchorT = E.ctx.currentTime;
  };

  E.renderWav = async function (s, turns) {
    await E.wake();
    const sr = 44100, D = E.dur(s), ctx = new OfflineAudioContext(2, Math.ceil((turns * D + 1.5) * sr), sr);
    schedule(s, ctx, mkMaster(ctx), 0, turns, p => p * D, new Map());
    const b = await ctx.startRendering(), L = b.getChannelData(0), R = b.getChannelData(1), v = new DataView(new ArrayBuffer(44 + L.length * 4));
    const w = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + L.length * 4, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
    v.setUint16(22, 2, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true);
    w(36, 'data'); v.setUint32(40, L.length * 4, true);
    let top = .95; for (const c of [L, R]) for (const x of c) top = Math.max(top, Math.abs(x));   // evita estouro no arquivo
    const q = x => x * .95 / top * 32767;
    for (let i = 0; i < L.length; i++) { v.setInt16(44 + i * 4, q(L[i]), true); v.setInt16(46 + i * 4, q(R[i]), true); }
    return new Uint8Array(v.buffer);
  };

  // MIDI formato 1, 960 PPQ, canal 10: uma faixa por instrumento.
  E.buildMidi = function (s, turns) {
    const PPQ = 960, vlq = n => { const o = [n & 127]; while (n >>= 7) o.unshift((n & 127) | 128); return o; };
    const u32 = n => [n >>> 24, n >>> 16 & 255, n >>> 8 & 255, n & 255], chars = t => [...new TextEncoder().encode(t)];
    const chunk = d => [...chars('MTrk'), ...u32(d.length + 4), ...d, 0, 255, 47, 0];
    const us = Math.round(6e7 / s.bpm), solo = s.tracks.some(t => t.solo);
    const out = [chunk([0, 255, 81, 3, us >> 16, us >> 8 & 255, us & 255, 0, 255, 88, 4, s.pulses, 2, 24, 8])];
    for (const t of s.tracks) {
      if (t.mute || (solo && !t.solo)) continue;
      const ev = [], nm = chars(t.name), len = s.pulses * PPQ;
      for (let n = 0; n < turns; n++) t.steps.forEach((k, i) => {
        const st = t.strokes[k]; if (!st) return;
        const on = Math.round((n + E.frac(s, t.steps.length, i)) * len), note = st.midi || 60 + k;
        ev.push([on, 0x99, note, Math.max(1, Math.min(127, Math.round(100 * t.vol)))], [on + Math.max(1, Math.min(120, Math.floor(len / t.steps.length / 2))), 0x89, note, 0]);
      });
      ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      let last = 0; const d = [0, 255, 3, ...vlq(nm.length), ...nm];
      for (const [at, ...b] of ev) { d.push(...vlq(at - last), ...b); last = at; }
      out.push(chunk(d));
    }
    return new Uint8Array([...chars('MThd'), 0, 0, 0, 6, 0, 1, 0, out.length, PPQ >> 8, PPQ & 255, ...out.flat()]);
  };
})();
