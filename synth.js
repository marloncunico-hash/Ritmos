/* Síntese dos timbres: cada função devolve amostras mono. Sem arquivos de áudio. */
(function () {
  const TAU = Math.PI * 2;
  let seed = 1;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 1073741823.5) - 1;

  // Soma um modo senoidal amortecido; bend = desvio inicial de altura que cai em bt segundos (pele esticando).
  function mode(o, sr, f, a, d, bend = 0, bt = 0.03, t0 = 0) {
    let ph = 0;
    for (let i = Math.floor(t0 * sr); i < o.length; i++) {
      const t = i / sr - t0;
      ph += TAU * f * (1 + bend * Math.exp(-t / bt)) / sr;
      o[i] += a * Math.sin(ph) * Math.exp(-t / d) * Math.min(1, t / 0.0008);
    }
  }
  // Ruído por filtro passa-banda (biquad RBJ) com decaimento d.
  function noise(o, sr, fc, q, a, d, t0 = 0) {
    const w = TAU * Math.min(fc, sr * 0.45) / sr, al = Math.sin(w) / (2 * q), c = Math.cos(w), n = 1 + al;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = Math.floor(t0 * sr); i < o.length; i++) {
      const t = i / sr - t0, x = rnd();
      const y = (al * x - al * x2 + 2 * c * y1 - (1 - al) * y2) / n;
      x2 = x1; x1 = x; y2 = y1; y1 = y;
      o[i] += a * Math.sqrt(q) * y * Math.exp(-t / d) * Math.min(1, t / 0.0006);
    }
  }
  // Platinelas: parciais metálicas + chiado, com pequenos rebotes.
  function jingle(o, sr, a, d) {
    [[0, 1], [0.011, 0.55], [0.024, 0.35]].forEach(([t0, g], k) => {
      noise(o, sr, 8200, 1.1, a * g * 1.1, d * 0.6, t0);
      noise(o, sr, 5600, 3, a * g * 0.5, d * 0.5, t0);
      [4130, 5270, 6480, 7910, 9340].forEach((f, j) => mode(o, sr, f * (1 + k * 0.013), a * g * 0.13, d * (1 - j * 0.1), 0, 0.03, t0));
    });
  }
  const TRI = [[1620, .25], [2790, .5], [4210, 1], [5480, .7], [6930, .8], [8650, .45], [10400, .3]];
  function triangle(o, sr, d) { TRI.forEach(([f, a], i) => { mode(o, sr, f, a, d / (1 + i * .16)); mode(o, sr, f * 1.0021, a * .5, d * .8 / (1 + i * .16)); }); noise(o, sr, 9000, .8, .8, .004); }
  function bell(o, sr, f) { [[1, 1, .22], [1.51, .55, .16], [2.67, .5, .1], [3.94, .25, .06], [5.4, .15, .04]].forEach(([m, a, d]) => mode(o, sr, f * m, a, d)); noise(o, sr, 5000, 1, .5, .004); }

  // id: [duração s, volume de pico, função]
  const S = {
    zab_aberta: [1.0, .95, (o, r) => { mode(o, r, 62, 1, .3, .7, .025); mode(o, r, 99, .35, .13, .5, .02); mode(o, r, 143, .16, .07); noise(o, r, 700, .8, .4, .008); }],
    zab_fechada: [.3, .8, (o, r) => { mode(o, r, 84, 1, .055, .6, .016); mode(o, r, 137, .4, .035, .3, .012); noise(o, r, 600, .8, .6, .009); }],
    zab_bacalhau: [.22, .6, (o, r) => { noise(o, r, 2600, 1, 1.4, .013); noise(o, r, 4800, 1.5, .7, .008); mode(o, r, 415, .55, .028, .15, .01); mode(o, r, 690, .3, .018); }],
    tri_aberto: [1.6, .42, (o, r) => triangle(o, r, .55)],
    tri_fechado: [.14, .3, (o, r) => triangle(o, r, .022)],
    pan_polegar: [.8, .85, (o, r) => { mode(o, r, 78, 1, .2, .35, .03); mode(o, r, 126, .3, .09, .2, .02); noise(o, r, 420, .8, .3, .01); jingle(o, r, .1, .06); }],
    pan_grave_abafado: [.3, .7, (o, r) => { mode(o, r, 92, 1, .045, .35, .015); mode(o, r, 150, .35, .03); noise(o, r, 450, .8, .4, .012); jingle(o, r, .1, .04); }],
    pan_grave_ponta: [.7, .75, (o, r) => { mode(o, r, 84, 1, .15, .3, .025); mode(o, r, 134, .35, .07, .2, .02); noise(o, r, 1100, .8, .35, .008); jingle(o, r, .22, .08); }],
    pan_tapa: [.35, .8, (o, r) => { noise(o, r, 1250, 1, 1.5, .02); noise(o, r, 2700, 1.2, .9, .014); mode(o, r, 310, .6, .03, .2, .01); mode(o, r, 520, .35, .02); jingle(o, r, .55, .09); }],
    pan_polegar_medio: [.4, .62, (o, r) => { mode(o, r, 168, 1, .075, .2, .015); mode(o, r, 262, .4, .045); noise(o, r, 700, .9, .35, .009); jingle(o, r, .24, .07); }],
    pan_ponta_agudo: [.35, .55, (o, r) => { mode(o, r, 298, .9, .045, .15, .01); mode(o, r, 470, .5, .03); noise(o, r, 2200, 1, .6, .008); jingle(o, r, .5, .08); }],
    pan_ponta: [.3, .34, (o, r) => { jingle(o, r, 1, .07); mode(o, r, 240, .18, .02); }],
    surdo_aberto: [1.4, .95, (o, r) => { mode(o, r, 55, 1, .42, .35, .03); mode(o, r, 87, .3, .18, .2, .03); noise(o, r, 300, .8, .35, .014); }],
    surdo_abafado: [.35, .75, (o, r) => { mode(o, r, 64, 1, .07, .4, .02); mode(o, r, 101, .3, .05); noise(o, r, 320, .8, .4, .012); }],
    tamb_forte: [.2, .55, (o, r) => { mode(o, r, 790, 1, .028, .12, .008); mode(o, r, 1270, .6, .018); mode(o, r, 1890, .3, .012); noise(o, r, 3600, 1, .9, .007); }],
    tamb_fraco: [.12, .24, (o, r) => { mode(o, r, 760, 1, .014, .1, .006); noise(o, r, 3000, 1, .6, .006); }],
    ago_grave: [.8, .42, (o, r) => bell(o, r, 668)],
    ago_agudo: [.8, .4, (o, r) => bell(o, r, 1002)],
    gan_forte: [.16, .34, (o, r) => { noise(o, r, 6800, .8, .5, .03); noise(o, r, 7600, .9, 1, .028, .012); }],
    gan_fraco: [.12, .17, (o, r) => { noise(o, r, 6800, .8, .5, .016); noise(o, r, 7600, .9, .8, .018, .008); }],
    tan_grave: [.9, .85, (o, r) => { mode(o, r, 74, 1, .24, .3, .025); mode(o, r, 118, .3, .1); noise(o, r, 500, .8, .3, .01); }],
    tan_abafado: [.3, .62, (o, r) => { mode(o, r, 98, 1, .05, .3, .015); mode(o, r, 156, .3, .03); noise(o, r, 500, .8, .4, .01); }],
    tan_tapa: [.25, .6, (o, r) => { noise(o, r, 1500, 1, 1.2, .016); mode(o, r, 260, .7, .035, .2, .01); mode(o, r, 430, .4, .02); }],
    tan_centro: [.8, .88, (o, r) => { mode(o, r, 86, 1, .2, .28, .022); mode(o, r, 137, .35, .09, .15, .02); noise(o, r, 600, .8, .3, .01); }],
    tan_palma: [.25, .6, (o, r) => { mode(o, r, 118, 1, .035, .3, .012); mode(o, r, 205, .45, .025); noise(o, r, 1100, .9, .9, .014); }],
    tan_borda: [.4, .55, (o, r) => { mode(o, r, 196, 1, .07, .12, .012); mode(o, r, 318, .6, .05); mode(o, r, 472, .3, .03); noise(o, r, 2400, 1, .5, .008); }],
    tan_corpo: [.15, .3, (o, r) => { mode(o, r, 540, 1, .016, .08, .006); mode(o, r, 1130, .5, .01); noise(o, r, 1900, 1.2, .5, .006); }],
    ele_bumbo: [.5, .92, (o, r) => { mode(o, r, 52, 1, .13, 1.6, .022); noise(o, r, 2200, .8, .25, .004); }],
    ele_caixa: [.25, .6, (o, r) => { mode(o, r, 658, 1, .03, .15, .01); mode(o, r, 330, .5, .035, .2, .01); noise(o, r, 3200, .7, 1, .045); }],
    chi_fechado: [.1, .26, (o, r) => { noise(o, r, 9500, .9, 1, .016); [5900, 7400, 9100, 11300].forEach(f => mode(o, r, f, .12, .014)); }],
    chi_aberto: [.5, .3, (o, r) => { noise(o, r, 9500, .9, 1, .13); [5900, 7400, 9100, 11300].forEach(f => mode(o, r, f, .12, .11)); }],
    metro_forte: [.09, .5, (o, r) => { mode(o, r, 1760, 1, .016); mode(o, r, 3520, .3, .008); }],
    metro_fraco: [.08, .36, (o, r) => { mode(o, r, 1174, 1, .014); mode(o, r, 2349, .25, .007); }]
  };
  RR.SOUND_IDS = Object.keys(S);
  RR.synth = function (id, sr) {
    const [dur, peak, fn] = S[id], o = new Float32Array(Math.ceil(dur * sr));
    seed = 1 + id.length * 7919 + id.charCodeAt(id.length - 1) * 104729;
    fn(o, sr);
    let m = 0; for (const v of o) m = Math.max(m, Math.abs(v));
    const g = peak / m, fade = Math.floor(sr * .01);
    for (let i = 0; i < o.length; i++) o[i] *= g * Math.min(1, (o.length - i) / fade);
    return o;
  };
})();
