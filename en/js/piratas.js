'use strict';
// O Mar das Caraíbas: o quinto grande mapa. Ilhas, recifes, corsários e as lendas que os marinheiros contam baixinho
const PIRN = 300, PIRAS = ['calico', 'anne', 'barba', 'souc', 'lusca', 'bart', 'decken', 'kraken'];
const LUGP = { porto: [150, 256], vila: [150, 238], calico: [206, 260], anne: [58, 252], barba: [44, 172], souc: [252, 152], lusca: [150, 180], bart: [254, 212], decken: [84, 82], kraken: [204, 80], jones: [150, 34] };
// moradas de gente e de lendas, sem chefe
const POVOP = { tortuga: [92, 214], palenque: [212, 190], taino: [104, 146], naufragio: [264, 88], farol: [30, 116], salina: [274, 262], sargaco: [146, 118], estaleiro: [168, 226] };
// as cinco assombrações do mar: bicho, covil, nome do lugar e o que ela guarda
const FERAP = [['caranguejao', [104, 268], 'The island of crabs', 'pincap'], ['rollcalf', [228, 184], 'The crossroads of chains', 'sinocalf'], ['chick', [66, 124], 'The pine woods of Andros', 'penachick'], ['moko', [196, 138], 'The Moko Jumbie\'s yard', 'pernamoko'], ['mega', [240, 116], 'Grandmother\'s sandbank', 'dentemega']];
// cada ilha: centro, raio deitado, raio em pé e o jeito dela
const ILHAP = [[150, 238, 32, 21, 'selva'], [206, 260, 19, 17, 'praia'], [58, 252, 19, 17, 'praia'], [44, 172, 19, 17, 'praia'], [252, 152, 26, 22, 'vulcao'], [150, 180, 21, 18, 'praia'], [254, 212, 22, 18, 'pedra'], [84, 82, 20, 18, 'bruma'], [204, 80, 20, 18, 'pedra'], [150, 34, 23, 21, 'bruma'], [92, 214, 21, 16, 'selva'], [218, 188, 30, 17, 'selva'], [104, 146, 21, 17, 'selva'], [264, 88, 16, 13, 'bruma'], [30, 116, 14, 13, 'pedra'], [274, 262, 15, 13, 'sal'], [146, 118, 12, 9, 'praia'], [104, 268, 14, 12, 'praia'], [66, 124, 16, 13, 'pinho'], [196, 138, 14, 12, 'selva'], [240, 116, 12, 10, 'praia'],
  [128, 206, 7, 5, 'praia'], [178, 206, 6, 5, 'praia'], [120, 180, 5, 4, 'praia'], [182, 166, 6, 5, 'praia'], [74, 192, 6, 5, 'selva'], [24, 214, 8, 6, 'praia'], [30, 270, 8, 6, 'selva'], [232, 234, 6, 5, 'praia'], [70, 104, 6, 5, 'pinho'], [118, 88, 7, 6, 'pedra'], [170, 92, 6, 5, 'praia'], [176, 60, 7, 6, 'bruma'], [112, 52, 7, 6, 'bruma'], [44, 48, 10, 8, 'selva'], [262, 40, 11, 9, 'selva'], [234, 48, 6, 5, 'praia'], [18, 152, 5, 4, 'praia'], [282, 184, 6, 5, 'selva'], [284, 118, 6, 5, 'selva'], [130, 278, 5, 4, 'praia'], [240, 280, 6, 4, 'praia']];
const ROTAP = [['porto', 'vila'], ['vila', 'estaleiro'], ['palenque', 'rollcalf']];
const TORMENTA = { q: 0, alvo: 0, t: 60, a: 0 };
const LONGE_P = k => { const p = LUGP[k] || POVOP[k] || (FERAP.find(f => f[0] === k) || [])[1]; return p ? { x: p[0] * T, y: p[1] * T } : null; };
const Pirata = {
  cena: '', av: {}, vig: 100, salt: 0,
  em: () => World.map === 'piratas',
  livres: () => PIRAS.filter(has).length, oito: () => PIRAS.every(k => has(k)), aberto: () => Pirata.oito(),
  // fundura do mar em cada ponto: negativa é terra
  aguaV(x, y) {
    let w = 9, q = 0; const n = (noise(x * .11, y * .11, 801) - .5) * 9 + (noise(x * .34, y * .34, 802) - .5) * 3;
    for (let i = 0; i < ILHAP.length; i++) { const I = ILHAP[i], a = x - I[0], b = y - I[1], m = Math.min(I[2], I[3]); if (Math.abs(a) > I[2] + 26 || Math.abs(b) > I[3] + 26) continue; const e = (hyp(a / I[2], b / I[3]) - 1) * m, k = Math.min(1, m / 15), d = (e + n * k) * .34; if (d < w) { w = d; q = i; } }
    // bancos de areia e recifes rasos espalhados
    { const r = noise(x * .045, y * .045, 803); if (r > .66 && w > .6) w = Math.max(.6, w - (r - .66) * 22); }
    return w;
  },
  agua(x, y) {
    let w = this.aguaV(x, y);
    for (const k in LUGP) if (k !== 'porto') { const p = LUGP[k], d = hyp(x - p[0], (y - p[1]) * 1.12); if (d < 15) w = Math.min(w, (d - 13.5) * .5); }
    for (const k in POVOP) { const p = POVOP[k], d = hyp(x - p[0], (y - p[1]) * 1.12); if (k !== 'sargaco' && d < 11) w = Math.min(w, (d - 9.5) * .5); }
    for (const f of FERAP) { const d = hyp(x - f[1][0], (y - f[1][1]) * 1.12); if (d < 11) w = Math.min(w, (d - 10) * .5); }
    { const d = hyp(x - 150, (y - 163) * 1.2); if (d < 10) w = Math.max(w, Math.min(8, (8.4 - d) * 1.3)); } // o buraco azul, ao norte da arena da Lusca
    { const d = hyp(x - 158, (y - 233) * 1.4); if (d < 5) w = Math.max(w, (2.6 - d) * .5); } { const d = hyp(x - 226, (y - 194) * 1.4); if (d < 5) w = Math.max(w, (2.4 - d) * .5); } { const d = hyp(x - 110, (y - 150) * 1.4); if (d < 5) w = Math.max(w, (2.6 - d) * .5); }
    const b = Math.min(x, y, PIRN - x, PIRN - y); if (b < 9) w = Math.max(w, (9 - b) * .8);
    return clamp(w, -8, 8);
  },
  // água doce só nas três fontes de terra
  sal: (px, py) => { const x = px / T, y = py / T; return hyp(x - 158, y - 233) > 6 && hyp(x - 226, y - 194) > 6 && hyp(x - 110, y - 150) > 6; },
  jeito(x, y) { let b = 0, r = 'praia'; for (const I of ILHAP) { const e = 1.35 - hyp((x - I[0]) / I[2], (y - I[1]) / I[3]); if (e > b) { b = e; r = I[4]; } } return r; },
  zona(k, x, y) { let b = 0; for (const I of ILHAP) if (I[4] === k) { const e = smooth(1.35, .85, hyp((x - I[0]) / I[2], (y - I[1]) / I[3])); if (e > b) b = e; } return b; },
  vulc(x, y) { return this.zona('vulcao', x, y); }, bruma(x, y) { return this.zona('bruma', x, y); }, salg(x, y) { return this.zona('sal', x, y); }, selv(x, y) { return Math.max(this.zona('selva', x, y), this.zona('pinho', x, y)); }, pedr(x, y) { return this.zona('pedra', x, y); },
  seco(x, y) { return -this.agua(x, y); },
  // morro e paredão: só no miolo das ilhas grandes, sempre longe das moradas
  rocha(x, y) {
    const s = this.agua(x, y); if (s > -2.2) return -9; const j = this.jeito(x, y); let m = (noise(x * .07, y * .07, 811) * .7 + noise(x * .17, y * .17, 812) * .3 - (j === 'praia' || j === 'sal' ? .8 : j === 'selva' || j === 'pinho' ? .57 : .52)) * 30;
    for (const k in LUGP) m = Math.min(m, hyp(x - LUGP[k][0], y - LUGP[k][1]) - (k === 'vila' ? 17 : 14.5)); for (const k in POVOP) m = Math.min(m, hyp(x - POVOP[k][0], y - POVOP[k][1]) - 11.5); for (const f of FERAP) m = Math.min(m, hyp(x - f[1][0], y - f[1][1]) - 11);
    // o cone do vulcão, atrás da casa da Soucouyant
    { const d = hyp(x - 262, (y - 138) * 1.3); if (d < 12) m = Math.max(m, (8 - d) * 1.1); }
    m = Math.min(m, -s * 1.5 - 3.2); return clamp(Math.min(m, 3 - World.trailAt(x * T, y * T) * 9) + (noise(x * .7, y * .7, 815) - .5) * 1.4 * smooth(-3, 0, m), -9, 9);
  },
  pedra: (x, y) => World.muro ? World.sample(World.muro, x, y) : -9,
  gera(W) {
    const n = W.GN, P = W.places, R = rng(1718), A = (t, x, y, o) => W.add(t, x * T, y * T, o); for (const L of [LUGP, POVOP]) for (const k in L) P[k] = LONGE_P(k); for (const f of FERAP) P[f[0]] = LONGE_P(f[0]);
    { let y = 248; while (W.waterAt(150 * T, y * T) < -.6 && y < 268) y += .25; P.porto = { x: 150 * T, y: (y - 1.6) * T }; P.entrada = { x: 152 * T, y: (y - 3) * T }; P.navio = { x: 146 * T, y: (y + 6) * T }; }
    W.trail = new Float32Array(n * n); ROTAP.forEach(([a, b], i) => W.stamp(W.way(P[a], P[b], i * 2.7 + 90), 1.5, 1));
    const m = W.muro = new Float32Array(n * n); for (let j = 0; j < n; j += 2) for (let k = 0; k < n; k += 2) m[j * n + k] = this.rocha(k / 2, j / 2); for (let j = 0; j < n; j += 2) for (let i = 1; i < n; i += 2) m[j * n + i] = (m[j * n + i - 1] + m[j * n + Math.min(n - 1, i + 1)]) / 2; for (let j = 1; j < n; j += 2) for (let i = 0; i < n; i++) m[j * n + i] = (m[(j - 1) * n + i] + m[Math.min(n - 1, j + 1) * n + i]) / 2;
    const F = [], L = (x, y, r) => F.push([x, y, r]); for (const k in LUGP) if (k !== 'porto' && k !== 'vila') L(...LUGP[k], 12);
    MoradaP.gera(A, L, R, W, P); this.F = F;
    for (let ty = 5; ty < PIRN - 5; ty++) for (let tx = 5; tx < PIRN - 5; tx++) {
      const bx = tx + R(), by = ty + R(), q = R() * .6, v = R(), s = .82 + R() * .4, x = bx * T, y = by * T; if (q > .16) continue; const w = W.waterAt(x, y), k = this.pedra(x, y);
      if (w > -.25) { if (w > .5 && w < 2.6) { if (q < .012) A('coralp', bx, by, { v: v * 4 | 0, s }); else if (q < .0135) A('escolhop', bx, by, { v: v * 3 | 0, s }); } else if (w > 3 && q < .0007) A(v < .5 ? 'boiap' : 'jangadap', bx, by, { v: v * 3 | 0 }); if (hyp(bx - 146, by - 118) < 26 && w > .6 && q < .06) A('sargacop', bx, by, { v: v * 3 | 0, s }); continue; }
      if (k > -1.1 || F.some(f => Math.abs(f[0] - bx) < f[2] && hyp(f[0] - bx, f[1] - by) < f[2]) || W.trailAt(x, y) > .1) continue; const j = this.jeito(bx, by);
      if (w > -1.5) { // a beira da praia
        if (j === 'bruma') { if (q < .02) A('ossosp', bx, by, { v: v * 3 | 0 }); else if (q < .05) A('troncop', bx, by, { v: v * 3 | 0 }); continue; }
        if (j === 'selva' && noise(bx * .12, by * .12, 822) > .6 && q < .09) { A('mangue', bx, by, { v: v * 3 | 0, s }); continue; }
        if (q < .02) A('coqueirop', bx, by, { v: v * 3 | 0, s }); else if (q < .034) A('conchap', bx, by, { v: v * 4 | 0 }); else if (q < .044) A('troncop', bx, by, { v: v * 3 | 0 }); else if (q < .05) A('algap', bx, by, { v: v * 2 | 0 }); else if (q < .054) A('destrocop', bx, by, { v: v * 3 | 0 }); else if (q < .06) A('pederneirap', bx, by, { v: v * 3 | 0 }); continue;
      }
      if (j === 'vulcao') { if (q < .016) A('basaltop', bx, by, { v: v * 3 | 0, s }); else if (q < .03) A('arvoreseca', bx, by, { v: v * 3 | 0, s }); else if (q < .042) A('enxofrep', bx, by, { v: v * 3 | 0, s }); else if (q < .05) A('fendap', bx, by, { v: v * 3 | 0, s }); else if (q < .058) A('coqueirop', bx, by, { v: v * 3 | 0, s: s * .8 }); else if (q < .064) A('fibrap', bx, by, { v: v * 3 | 0 }); continue; }
      if (j === 'bruma') { if (q < .022) A('arvoreseca', bx, by, { v: v * 3 | 0, s }); else if (q < .034) A('cruzp', bx, by, { v: v * 3 | 0, s: .9 }); else if (q < .044) A('ossosp', bx, by, { v: v * 3 | 0 }); else if (q < .054) A('rochap', bx, by, { v: 1, s }); else if (q < .06) A('destrocop', bx, by, { v: v * 3 | 0 }); continue; }
      if (j === 'sal') { if (q < .03) A('montesal', bx, by, { v: v * 3 | 0, s }); else if (q < .038) A('cactop', bx, by, { v: v * 3 | 0, s }); else if (q < .044) A('fibrap', bx, by, { v: v * 3 | 0 }); continue; }
      if (j === 'pinho' && q < .06) { A('pinhop', bx, by, { v: v * 3 | 0, s }); continue; }
      if (j === 'pedra') { if (q < .02) A('rochap', bx, by, { v: 0, s }); else if (q < .028) A('ferrop', bx, by, { v: 0, s }); else if (q < .034) A('prataminap', bx, by, { v: 0, s }); else if (q < .046) A('cactop', bx, by, { v: v * 3 | 0, s }); else if (q < .06) A('coqueirop', bx, by, { v: v * 3 | 0, s }); else if (q < .068) A('arbustop', bx, by, { v: v * 3 | 0, s }); else if (q < .073) A('fibrap', bx, by, { v: v * 3 | 0 }); continue; }
      const d = j === 'selva' ? .062 * clamp(smooth(.34, .62, noise(bx * .07, by * .07, 820)) + .25, 0, 1.15) : .02;
      if (q < d) { const e = noise(bx * .1, by * .1, 821); A(j === 'praia' ? 'coqueirop' : e > .56 ? 'ceibap' : e > .4 ? (v < .5 ? 'bananeirap' : 'coqueirop') : 'arvorep', bx, by, { v: v * 3 | 0, s }); continue; }
      if (q < .068) A('limoeirop', bx, by, { v: v * 3 | 0, s }); else if (q < .082) A('samambaiap', bx, by, { v: v * 3 | 0, s }); else if (q < .092) A('arbustop', bx, by, { v: v * 3 | 0, s }); else if (q < .102) A('flory', bx, by, { v: v * 4 | 0, s }); else if (q < .108) A('galhop', bx, by, { v: v * 3 | 0 }); else if (q < .114) A('pederneirap', bx, by, { v: v * 3 | 0 }); else if (q < .12) A('fibrap', bx, by, { v: v * 3 | 0 }); else if (q < .124) A('babosap', bx, by); else if (q < .131) A(v < .4 ? 'ferrop' : v > .82 ? 'prataminap' : 'rochap', bx, by, { v: 0, s }); else if (q < .134) A('canap', bx, by, { v: v * 2 | 0 }); else if (q < .137) A('algodaop', bx, by, { v: v * 2 | 0 });
    }
  },
  // ---------- o chão ----------
  gr: {},
  liso(k, x, y) {
    const N = 302, G0 = this.gr[k] || (this.gr[k] = new Float32Array(N * N).fill(NaN)); x = clamp(x, 0, 299); y = clamp(y, 0, 299); const i = x | 0, j = y | 0, u = x - i, v = y - j, c = (a, b) => { const q = b * N + a; let z = G0[q]; if (z !== z) z = G0[q] = this[k](a, b); return z; };
    const a = c(i, j), b = c(i + 1, j), d = c(i, j + 1), e = c(i + 1, j + 1); return a + (b - a) * u + (d - a + (a - b - d + e) * u) * v;
  },
  ground(px, py, out) {
    const tx = px / T, ty = py / T, w = World.waterAt(px, py), m = this.pedra(px, py), n = noise(tx * 1.7, ty * 1.7, 5), n2 = noise(tx * .35, ty * .35, 6), f = hash2(px | 0, py | 0, 2); let r, g, b, al = 255;
    if (w > .02) {
      // mar claro: areia por baixo no raso, turquesa, e o azul fundo de fora do recife
      const br = this.liso('bruma', tx, ty), vu = this.liso('vulc', tx, ty), d = smooth(0, 2.2, w), e = smooth(1.8, 6, w), on = (n - .5) * 16 + (n2 - .5) * 18; r = lerp(lerp(150, 40, d), 8, e); g = lerp(lerp(226, 178, d), 72, e); b = lerp(lerp(206, 194, d), 124, e);
      const co = w > .5 && w < 3.4 ? smooth(.58, .7, noise(tx * .8, ty * .8, 831)) * smooth(.5, 1.1, w) * smooth(3.4, 2.2, w) : 0; if (co > 0) { const z = noise(tx * 3.6, ty * 3.6, 832), C = z > .62 ? [206, 112, 118] : z > .46 ? [58, 104, 96] : [150, 128, 84]; r = lerp(r, C[0], co * .5); g = lerp(g, C[1], co * .5); b = lerp(b, C[2], co * .5); }
      const az = hyp(tx - 150, (ty - 163) * 1.2); if (az < 10) { const k = smooth(8, 5.4, az); r = lerp(r, 4, k); g = lerp(g, 26, k); b = lerp(b, 74, k); }
      if (br > 0) { r = lerp(r, r * .5 + 16, br * .8); g = lerp(g, g * .5 + 18, br * .8); b = lerp(b, b * .5 + 20, br * .8); } if (vu > 0) { r = lerp(r, r * .7, vu * .6); g = lerp(g, g * .74, vu * .6); b = lerp(b, b * .78, vu * .6); }
      r += on * .5; g += on; b += on; al = lerp(118, 226, smooth(0, 3, w));
    } else if (m > 0) { // calcário e basalto com mato pendurado
      const vu = this.liso('vulc', tx, ty), br = this.liso('bruma', tx, ty), se = this.liso('selv', tx, ty); let h = 9; for (let k = .25; k < 3.1; k += .35) if (this.pedra(px, py + k * T) < 0) { h = k; break; }
      if (h < 9) { const cam = noise(tx * .7, (ty + noise(tx * .5, 3, 9)) * 2.2, 730), es = noise(tx * 5, ty * .5, 731), k = .52 + h * .16 + (cam - .5) * .6 + (es - .5) * .6; r = 168 * k; g = 154 * k; b = 128 * k; const ve = smooth(.52, .66, noise(tx * 2.2, ty * .8, 834)) * se * .85; r = lerp(r, 62, ve); g = lerp(g, 98, ve); b = lerp(b, 46, ve); }
      else { const q = (n - noise(tx * 1.7 + .2, ty * 1.7 + .2, 5)) * 90 + (n2 - .5) * 30, k = smooth(2.4, 0, m); r = 146 + k * 20 + q; g = 136 + k * 20 + q; b = 112 + k * 16 + q; const ve = se * smooth(.3, .6, n2 + (n - .5) * .5 + .1); r = lerp(r, 70 + q * .5, ve); g = lerp(g, 112 + q * .5, ve); b = lerp(b, 50, ve); }
      if (vu > 0) { r = lerp(r, r * .42, vu); g = lerp(g, g * .38, vu); b = lerp(b, b * .42, vu); } if (br > 0) { r = lerp(r, r * .6, br); g = lerp(g, g * .68, br); b = lerp(b, b * .78, br); }
    } else {
      const vu = this.liso('vulc', tx, ty), br = this.liso('bruma', tx, ty), sa = this.liso('salg', tx, ty), se = this.liso('selv', tx, ty), pe = this.liso('pedr', tx, ty), sh = (n - .5) * 18 + (noise(tx * 5, ty * 5, 732) - .5) * 12, rip = Math.sin((ty * 2.2 + noise(tx * .5, ty * .5, 836) * 7) * 2.6) * 4; r = 238 + sh + rip; g = 216 + sh + rip; b = 170 + sh + rip;
      const ma = smooth(-1.1, -2.4, w + (n - .5) * 1.4) * Math.max(se, pe * .55); if (ma > 0) { const v = smooth(.3, .72, n2 * .8 + (n - .5) * .5 + .1); r = lerp(r, lerp(128, 74, v) + sh, ma); g = lerp(g, lerp(150, 116, v) + sh, ma); b = lerp(b, lerp(72, 48, v) + sh * .6, ma); }
      if (pe > .1) { const q = smooth(.56, .7, noise(tx * .6, ty * .6, 837)) * pe * .7; r = lerp(r, 164 + sh, q); g = lerp(g, 152 + sh, q); b = lerp(b, 126 + sh, q); }
      if (sa > 0) { const q = racha(tx, ty * 1.3, .7), z = (n - .5) * 14 - (q < .05 ? 34 : 0), k = sa * smooth(-1, -2, w); r = lerp(r, 238 + z, k); g = lerp(g, 238 + z, k); b = lerp(b, 236 + z, k); }
      if (vu > 0) { const q = racha(tx + (n - .5) * .4, ty * 1.3, .8), z = (n - .5) * 24 - (q < .05 ? 16 : 0), fg = q < .03 && n2 > .56 ? 1 : 0; r = lerp(r, fg ? 238 : 70 + z, vu * .92); g = lerp(g, fg ? 104 : 62 + z, vu * .92); b = lerp(b, fg ? 34 : 64 + z, vu * .92); }
      if (br > 0) { const o = (n - .5) * 24; r = lerp(r, 128 + o, br * .85); g = lerp(g, 132 + o, br * .85); b = lerp(b, 124 + o, br * .85); const v = smooth(.5, .7, n2) * .5 * br; r = lerp(r, 70, v); g = lerp(g, 88, v); b = lerp(b, 70, v); }
      const tr = World.trailAt(px, py); if (tr > .03) { const k = smooth(.1, .5, tr + (n - .5) * .3) * .8, z = (n - .5) * 26 + (noise(tx * 5, ty * 5, 736) - .5) * 20; r = lerp(r, 186 + z, k); g = lerp(g, 156 + z, k); b = lerp(b, 112 + z, k); }
      { const C = this.cC || (this.cC = [0, 0, 0]); C[0] = r; C[1] = g; C[2] = b; MoradaP.chao(tx, ty, n, n2, w, C); [r, g, b] = C; }
      const ao = smooth(-1.3, -.05, m) * .4; r *= 1 - ao; g *= 1 - ao; b *= 1 - ao * .75; const mo = smooth(-.9, -.05, w); r *= 1 - mo * .24; g *= 1 - mo * .2; b *= 1 - mo * .18; // areia molhada
    }
    r += (f - .5) * 8; g += (f - .5) * 8; b += (f - .5) * 8; out[0] = r; out[1] = g; out[2] = b; out[3] = al; return w;
  },
  detalhe(g, cx, cy) {
    Selos.init(); const X = cx * CH, Y = cy * CH, R = rng(cx * 73 + cy * 919 + 31); for (let i = 0; i < 260; i++) {
      const x = R() * CH, y = R() * CH, t = R(), tx = (X + x) / T, ty = (Y + y) / T, w = World.waterAt(X + x, Y + y), m = this.pedra(X + x, Y + y); if (w > -.3 || m > -.2 || World.trailAt(X + x, Y + y) > .3 || this.piso(tx, ty)) continue; const j = this.jeito(tx, ty);
      if (j === 'vulcao' || j === 'bruma') { if (t < .1) Selos.put(g, 'pedras', x, y, .5 + R() * .5, 0, R); else if (t < .14 && j === 'bruma') leafy(g, x, y, 5 + R() * 6, 2, -.4 - R() * 2.4, '#6a7a5c'); continue; }
      if (w > -1.8 || j === 'praia' || j === 'sal') { if (t < .05) { const c = ['#fff4e4', '#f0c0b0', '#e8a88a', '#d8d0f0'][R() * 4 | 0]; lis(g, [x - 3, y, x - 2, y - 3, x, y - 4, x + 2, y - 3, x + 3, y], c); } else if (t < .1) ell(g, x, y, 5 + R() * 10, 1.4, 'rgba(180,140,90,.18)'); else if (t < .12) Selos.put(g, 'pedras', x, y, .3 + R() * .3, 0, R); else if (t < .15 && j !== 'sal') for (let k = 0; k < 4; k++) limb(g, x + k * 2, y, x + k * 3 - 2 + R() * 4, y - 6 - R() * 5, 1, '#a8b068'); continue; }
      if (t < .05) Selos.put(g, 'pedras', x, y, .5 + R() * .5, 0, R); else if (t < .56) leafy(g, x, y, 5 + R() * 7, 2.2, -.4 - R() * 2.4, ['#5f9a3e', '#7ab84a', '#3f7a34'][R() * 3 | 0]); else if (t < .62) { const c = ['#ff6a7a', '#ffd447', '#fff', '#ff9a4a'][R() * 4 | 0]; for (let k = 0; k < 5; k++) ell(g, x + Math.cos(k * 1.257) * 2.4, y + Math.sin(k * 1.257) * 1.9, 1.7, 1.4, c); ell(g, x, y, 1, 1, '#ffe28a'); }
    }
  },
  piso: (x, y) => [...Object.values(LUGP), ...Object.values(POVOP)].some(p => hyp(x - p[0], y - p[1]) < 9),
  livreM: i => !!(G.opened && G.opened['pi_m' + i]),
  // ---------- o vigor do mar: sem fruta fresca vem o escorbuto, a doença que matou mais marinheiro que canhão ----------
  perto(p) { return World.near(p.x, p.y, 'vila', 15) || ['tortuga', 'palenque', 'taino'].some(k => World.near(p.x, p.y, k, 11)); },
  gasta(p) { const w = World.waterAt(p.x, p.y); let q = .26; if (w > 1.2) q = p.boat ? .42 : 1.1; q += TORMENTA.q * .4; if (this.salg(p.x / T, p.y / T) > .5) q += .25; return q * (1 - this.resiste(p)); },
  resiste(p) { return Math.min(.7, (p.inv.barrilfrutas ? .3 : 0) + (worn('cabeca') === 'tricornio' ? .08 : 0) + (worn('peito') === 'casacobart' ? .5 : 0) + sk('p5') * .08); },
  vigorTick(dt) {
    const p = G.p; if (G.mode !== 'play' || this.cena) return; let q = -this.gasta(p); if (this.perto(p)) q = 2.6; else if (G.boss) q *= .4; const a = this.vig; this.vig = clamp(this.vig + q * dt, 0, 100);
    if (a > 30 && this.vig <= 30) { UI.msg('Your gums are burning: scurvy is coming. Eat a lime, an orange or a banana!', '#ffe08a'); Som.tone(300, 200, .7, .05); } if (a > 0 && this.vig <= 0) UI.msg('Scurvy! Your strength is slipping away. Find some fruit or a port.', '#ff9d7a'); if (this.vig <= 0) p.hp -= (1.4 + p.maxhp * .005) * dt;
    const F = TORMENTA; F.t -= dt; if (F.t < 0) { F.alvo = F.alvo ? 0 : Math.random() < .7 ? 1 : 0; F.t = F.alvo ? rnd(28, 44) : rnd(110, 190); F.a = rnd(0, TAU); if (F.alvo && !G.boss) { UI.msg('The sky has closed in. A storm is coming: the wind will push your boat!', '#cfe8ff'); Som.noise(200, 5, .16); } } F.q = lerp(F.q, G.boss ? 0 : F.alvo, Math.min(1, dt * .4));
    if (F.q > .3 && p.boat) { const v = 46 * F.q; p.x += Math.cos(F.a) * v * dt; p.y += Math.sin(F.a) * v * dt; if (Math.random() < dt * .16) { this.raio = G.t; setTimeout(() => Som.play('thunder'), 300); } }
  },
  tick(dt) {
    const p = G.p, P = World.places, b = G.boss; G.rainT = 60; G.raining = false; G.rain = 0; ChamaP.tick(dt, p, P, b); VidaP.tick(dt, p); this.vigorTick(dt); Saveiro.tick(dt, p);
    FERAP.forEach(([k, , nome], i) => { if (this.livreM(i) || b || hyp(p.x - P[k].x, p.y - P[k].y) > 1000 || G.ents.some(e => e.ferap === i)) return; mk(k, P[k].x, P[k].y - 40, { ferap: i, camp: 'pi' + i }); if (this.av['m' + i] !== 1) { this.av['m' + i] = 1; UI.msg(nome + '. Something enormous is moving nearby.', '#ffcf8a'); Som.play('roar'); } });
    if ((this.sp = (this.sp || 2) - dt) > 0 || b) return; this.sp = .85; if (G.ents.filter(e => !e.minion && !e.camp).length >= Feras3.teto() + 1) return; const nt = nightAmt();
    for (let i = 0; i < 12; i++) {
      const a = rnd(0, TAU), r = rnd(760, 1000), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (x < 260 || y < 260 || x > WS - 260 || y > WS - 260) continue; const w = World.waterAt(x, y), tx = x / T, ty = y / T;
      if (this.pedra(x, y) > -1.2 || World.near(x, y, 'vila', 16) || World.near(x, y, 'porto', 10) || Object.keys(LUGP).some(k => World.near(x, y, k, 13)) || Object.keys(POVOP).some(k => k !== 'naufragio' && k !== 'sargaco' && World.near(x, y, k, 11)) || FERAP.some(f => World.near(x, y, f[0], 11))) continue; if (w > -.3 && w <= 1.3) continue;
      const [t, n] = FaunaP.sorteia(w, tx, ty, nt, this); for (let j = 0; j < n; j++) mk(t, x + rnd(-70, 70) * (n > 1), y + rnd(-60, 60) * (n > 1)); break;
    }
  },
  vence(e) { // uma das cinco assombrações caiu
    const i = e.ferap, [k, , , item] = FERAP[i]; if (this.livreM(i)) return; G.opened['pi_m' + i] = 1; const n = FERAP.filter((_, j) => this.livreM(j)).length; G.shake = 12; Som.play('win'); gainXP(180); part(e.x, e.y, 60, ['#8affe8', '#fff', '#ffe28a'], { up: 260, spd: 220, glow: 1 }); if (!G.p.inv[item]) drop(item, 1, e.x, e.y, { un: 1, vz: 300 }); drop('pecaoito', 8, e.x + 20, e.y); drop('perolanegra', 2, e.x - 20, e.y); drop('grogue', 2, e.x, e.y + 20); UI.msg(ANIMALS[k].n + ' has fallen! ' + n + ' of 5 terrors of the sea beaten.', '#8dffa8'); if (n === 5) { gainXP(400); setTimeout(() => UI.msg('The five terrors have fallen. The taverns are already singing your name. Look for Zefa in Nassau.', '#ffe28a'), 4200); } save();
  },
  som(noite) { const p = G.p, x = p.x / T, y = p.y / T; return this.bruma(x, y) > .4 ? 'marmorto' : this.vulc(x, y) > .4 ? 'vulcaop' : World.near(p.x, p.y, 'vila', 18) || World.near(p.x, p.y, 'tortuga', 13) ? 'tavernap' : this.agua(x, y) > 1.2 ? 'maraberto' : noite > .5 ? 'caribenoite' : 'caribe'; },
  luzes(g, x0, y0, vw, vh) { // gaivotas, sol na água, vaga-lumes, névoa dos mortos e a tormenta
    const p = G.p, P = World.places; if (!p) return; const nt = nightAmt(), tx = p.x / T, ty = p.y / T, vu = this.vulc(tx, ty), br = this.bruma(tx, ty), se = this.selv(tx, ty), F = TORMENTA.q; g.save(); g.setTransform(G.z, 0, 0, G.z, -x0 * G.z, -y0 * G.z); VidaP.alto(g, x0, y0, vw, vh);
    if (nt > .4) { // o plâncton que acende no mar de noite, e os vaga-lumes na mata
      const n = Gfx.hq ? 46 : 18; for (let i = 0; i < n; i++) { const X = volta(hash2(i, 1, 881) * 5000, x0, vw), Y = volta(hash2(i, 2, 881) * 5000, y0, vh), w = World.waterAt(X, Y), a = (.5 + .5 * Math.sin(G.t * 1.7 + i * 2.1)) * (nt - .4); if (w > .3) Esc.brilho(g, X, Y, 26, '70,230,255', a * .7); else if (se > .3 && w < -1) Esc.brilho(g, X + Math.sin(G.t + i) * 14, Y - 30 + Math.cos(G.t * .8 + i) * 10, 11, '200,255,90', a); } }
    if (br > .05) for (let i = 0; i < 10; i++) { const u = (hash2(i, 1, 71) + G.t * (.012 + i * .002)) % 1; Esc.brilho(g, x0 - 200 + u * (vw + 400), y0 + hash2(i, 2, 71) * vh, 220, '150,186,180', .2 * br); }
    if (vu > .05) { g.fillStyle = 'rgba(120,30,0,' + vu * .08 + ')'; g.fillRect(x0, y0, vw, vh); vaga(g, x0, y0, vw, vh, Gfx.hq ? 30 : 12, .8 * vu, '255,140,50', 3, 34); }
    if (F > .02) { // chuva deitada, clarão e escuro
      g.fillStyle = 'rgba(16,30,48,' + F * .3 + ')'; g.fillRect(x0, y0, vw, vh); const n = (Gfx.hq ? 130 : 60) * F | 0, c = Math.cos(TORMENTA.a) * 26; g.strokeStyle = 'rgba(200,226,244,.42)'; g.lineWidth = 1.3; g.beginPath(); for (let i = 0; i < n; i++) { const X = volta(hash2(i, 1, 882) * 4000 + G.t * c * 14, x0, vw), Y = volta(hash2(i, 2, 882) * 4000 + G.t * 980, y0, vh); g.moveTo(X, Y); g.lineTo(X + c, Y + 34); } g.stroke(); const q = G.t - (this.raio || -9); if (q < .3) { g.fillStyle = 'rgba(220,236,255,' + (.3 - q) * 1.4 * Cine.aj('clarao') + ')'; g.fillRect(x0, y0, vw, vh); } }
    for (const k in CLIMAP) { const d = hyp(p.x - P[k].x, p.y - P[k].y) / T, q = smooth(24, 13, d); if (q > .02) { g.save(); CLIMAP[k](g, x0, y0, vw, vh, q); g.restore(); } }
    if (this.vig < 34 && !Outro.on) { const k = smooth(34, 0, this.vig), q = g.createRadialGradient(x0 + vw / 2, y0 + vh / 2, Math.min(vw, vh) * .3, x0 + vw / 2, y0 + vh / 2, Math.max(vw, vh) * .62); q.addColorStop(0, 'rgba(160,150,60,0)'); q.addColorStop(1, 'rgba(120,110,30,' + k * .6 + ')'); g.fillStyle = q; g.fillRect(x0, y0, vw, vh); } g.restore();
  }
};
// ---------- o barco: primeiro um escaler a remo, depois um saveiro com vela e canhões ----------
const Saveiro = {
  tem: p => !!(p && p.inv && p.inv.saveirop), cd: 0,
  vel(p) { return this.tem(p) ? 440 + sk('p6') * 14 : p.inv.escaler ? 270 : 238; },
  // com o saveiro, o ataque no mar vira uma salva de três balas de canhão
  salva(p) {
    if (this.cd > G.t) return; this.cd = G.t + 1.05 - sk('p6') * .06; const a = p.aim, bom = tem('polvoranegra') ? 1.25 : 1; for (let i = -1; i < 2; i++) { const s = shoot('p', 'balacanhao', p.x + Math.cos(a) * 40 - Math.sin(a) * i * 14, p.y - 14 + Math.sin(a) * 30 + Math.cos(a) * i * 14, a + i * .05, 560, 22 * bom, { t: 1, r: 11, blast: 46, bd: 9 * bom }); if (s) s.ghost = 1; }
    G.shake = Math.max(G.shake || 0, 5); Som.play('boom'); part(p.x + Math.cos(a) * 46, p.y + Math.sin(a) * 34, 14, ['#fff', '#c8c8c8', '#ffb45a'], { up: 40, spd: 90, size: 6, life: .6 }); p.kx -= Math.cos(a) * 70; p.ky -= Math.sin(a) * 70;
  },
  tick(dt, p) { if (p.boat && this.tem(p) && p.moving && Math.random() < dt * 14) part(p.x - (p.mx || 0) * 40, p.y - (p.my || 0) * 26 + 6, 2, '#eafcff', { z: 0, up: 34, size: 4, spd: 46, life: .7 }); }
};
{ const at = attack; attack = function (...a) { const p = G.p; if (Pirata.em() && p.boat && Saveiro.tem(p)) return Saveiro.salva(p); return at(...a); }; }
// ---------- encaixes no resto do jogo ----------
{ const s = spawnTick; spawnTick = function (dt) { if (!Pirata.em()) return s(dt); if (Outro.cena) return; Pirata.tick(dt); if (!G.boss && !Pirata.cena && G.ents.some(e => e.deE)) G.ents = G.ents.filter(e => !e.deE); }; const d = detail; detail = function (g, x, y) { Pirata.em() ? Pirata.detalhe(g, x, y) : d(g, x, y); }; const b = World.bare; World.bare = function (x, y) { if (this.map !== 'piratas') return b.call(this, x, y); return true; }; }
{ const l = Ev.luzes; Ev.luzes = function (g, ...a) { if (Pirata.em() && G.mode !== 'title') Pirata.luzes(g, ...a); l.call(this, g, ...a); }; const v = Gfx.vida; Gfx.vida = function (g, ...a) { if (!Pirata.em()) return v.call(this, g, ...a); const p = G.p; if (p && !p.boat && World.waterAt(p.x, p.y) > .1) { g.lineWidth = 1.6; for (let i = 0; i < 3; i++) { const k = (G.t * .8 + i / 3) % 1; g.strokeStyle = 'rgba(236,255,252,' + (1 - k) * .55 + ')'; g.beginPath(); g.ellipse(p.x, p.y + (p.deep ? 6 : 1), 12 + k * 34, 5 + k * 14, 0, 0, TAU); g.stroke(); } } }; const m = drawAmbient; drawAmbient = function (g, ...a) { if (!Pirata.em()) return m(g, ...a); Aves.voando(g); }; }
{ const p = Aves.pousa; Aves.pousa = function (...a) { if (!Pirata.em()) p.apply(this, a); }; const b = Aves.bando; Aves.bando = function (x0, y0, vw, vh) { if (!Pirata.em()) return b.call(this, x0, y0, vw, vh); const f = Math.random() < .5 ? 1 : -1, n = rndi(3, 7), y = y0 + vh * rnd(.15, .8), v = Pirata.selv(G.p.x / T, G.p.y / T) > .5 && Math.random() < .5 ? 1 : 0; for (let i = 0; i < n; i++) VidaP.voa.push({ v0: v, x: f > 0 ? x0 - 80 - i * 50 : x0 + vw + 80 + i * 50, y: y + rnd(-50, 50), f, v: rnd(110, 160), h: rnd(0, 9), t: 0 }); };
  const t = Som.tick; Som.tick = function (dt, n, w, r, b) { if (G.mode === 'play' && Pirata.em()) { r = 0; this.next = 2; if (this.ctx && (this.vn = (this.vn || 3) - dt) < 0) { this.vn = rnd(3, 6); const p = G.p, s = Pirata.agua(p.x / T, p.y / T); if (s > -4) this.noise(rnd(300, 480), 3, .05 + Math.max(0, .05 + s * .01) + TORMENTA.q * .14); if (n < .4 && Math.random() < .5) for (let i = 0; i < 3; i++) this.tone(rnd(900, 1100), rnd(640, 760), .16, .018, 'triangle', i * .22); else if (n > .5) for (let i = 0; i < 5; i++) this.tone(2300, 2360, .05, .012, 'sine', i * .11); } } t.call(this, dt, n, w, r, b); }; }
{ const pl = place; place = function (x, y) { if (Pirata.em() && Pirata.pedra(x, y) > -.4) { G.placing = null; return UI.msg('There\'s only rock here.', '#ffb14a'); } pl(x, y); }; const k = killEnt; killEnt = function (e) { const v = !e.dead && e.ferap !== undefined; k(e); if (v && e.dead) Pirata.vence(e); }; }
{ const it = interact; interact = function () { const b = Pirata.em() && target(); if (b && b.water && Pirata.sal(G.p.x, G.p.y)) { if (G.p.wcd > G.t) return; G.p.wcd = G.t + 1; G.p.sede = Math.max(0, G.p.sede - 3); Som.play('drink'); return UI.msg('Salt water! It only makes you thirstier. There\'s fresh water in the well at Nassau, in Palenque and in the Taíno village. Coconut quenches thirst too.', '#a8e6ff'); } it(); }; }
// a barra do vigor
{ const b = UI.bars; UI.bars = function () { b.call(this); const on = Pirata.em() && G.mode !== 'title'; let e = $('#vigorP'); if (!e) { if (!on) return; e = document.createElement('div'); e.id = 'vigorP'; e.className = 'bar p'; e.innerHTML = '<i></i><b><span>Vigor</span><span></span></b>'; $('#barras').append(e); } if (e.hidden === on) e.hidden = !on; e.style.display = on ? '' : 'none'; if (on) { const c = Pirata.vig | 0; if (e.v !== c) { e.v = c; e.children[0].style.transform = 'scaleX(' + c / 100 + ')'; e.children[0].style.background = c < 30 ? '#b8a03a' : 'linear-gradient(#d8f06a,#7ab82a)'; e.children[1].children[1].textContent = c; e.classList.toggle('baixo', c < 30); } } }; }
{ const g0 = Hist.goal; Hist.goal = function () {
  const P = World.places, p = G.p; if (Norte.em() && Norte.volta && !Pirata.volta && P.zefap) return { k: 'zefap', p: P.zefap, t: G.opened.pi_veio ? 'Zefa\'s sloop is waiting at the dock to take you to the Caribbean Sea' : 'The ice in the fjord opened and a sailing ship came into port. Talk to Zefa at the dock' };
  if (!Pirata.em()) return g0.call(this); if (Pirata.cena) return { k: Pirata.cena, p: P[Pirata.cena], t: 'Someone is coming...' }; if (has('jones')) return { k: 'porto', p: P.porto, t: 'The sea is calm. Zefa is waiting at the Nassau dock' }; if (!G.opened.pi_zefa) return { k: 'porto', p: P.porto, t: 'Talk to Zefa, the pilot, at the Nassau dock' };
  const i = p.inv; if (!Pirata.livres() && !FERAP.some((_, j) => Pirata.livreM(j)) && !['cacetep', 'machadinha', 'facap', 'cutelo', 'arpaop'].some(k => i[k])) return { k: 'vila', p: P.vila, t: 'Gather branches, flint and sisal. Make your first weapon in the backpack' }; if (!i.escaler && !i.saveirop) return { k: 'estaleiro', p: P.estaleiro, t: 'You need a boat to leave the island. Make a rowboat in the backpack with 12 wood and 4 ropes' };
  if (!i.saveirop && Pirata.livres() > 1) return { k: 'estaleiro', p: P.estaleiro, t: 'Master Tomé, at the shipyard, knows how to build a sloop with sails and cannons' };
  const L = PIRAS.filter(k => !has(k)), n = Pirata.livres(); if (!L.length) return { k: 'jones', p: P.jones, t: 'The Compass Rose is whole. Sail north, to the end of the sea, and face Davy Jones' }; const k = L.reduce((a, b) => hyp(P[b].x - p.x, P[b].y - p.y) < hyp(P[a].x - p.x, P[a].y - p.y) - 300 ? b : a);
  return { k, p: P[k], t: World.near(p.x, p.y, k, 13) ? ChamaP.dica[k] : 'Recover the bearing held by ' + LEGENDS[k].n + ' (' + n + ' of 8 points of the Compass Rose)' };
}; const mk0 = UI.marks; UI.marks = function () {
  if (!Pirata.em()) { const a = mk0.call(this); if (Norte.em() && World.places.zefap) a.push(['zefap', World.places.zefap, '#8affe8', 'Zefa\'s sloop']); return a; } const P = World.places, a = [['porto', P.porto, '#7ac8ff', 'Nassau dock'], ['vila', P.vila, '#ffd447', 'Nassau, the pirate republic']]; if (G.home.map === 'piratas' && hyp(G.home.x - P.porto.x, G.home.y - P.porto.y) > 500) a.push(['rede', G.home, '#ff8f6a', 'Your hammock']);
  for (const [k, n] of [['tortuga', 'Tortuga, port of the buccaneers'], ['palenque', 'Palenque, the free town of the maroons'], ['taino', 'The Taíno village'], ['estaleiro', 'The shipyard'], ['farol', 'The dark lighthouse'], ['salina', 'The salt flats'], ['sargaco', 'The Sargasso Sea'], ['naufragio', 'The graveyard of galleons']]) a.push([k, P[k], '#ffe2a0', n]);
  FERAP.forEach(([k, , n], i) => a.push(['ob' + i, P[k], Pirata.livreM(i) ? '#8dffa8' : '#ff7a5a', n])); for (const k of [...PIRAS, 'jones']) a.push(has(k) ? [k, P[k], '#c8a8ff', LEGENDS[k].n] : [k, P[k], '', LEGENDS[k].n, PREMIO[k]]); if (Outro.tem()) for (const m of Outro.lista()) if (!G.opened['me_' + m.id] && G.fog[(m.p.y / T / 3 | 0) * FOGN + (m.p.x / T / 3 | 0)]) a.push(['me_' + m.id, m.p, '#7dffe8', 'Memory']); return a;
}; const mp = UI.map; UI.map = function () { mp.call(this); if (Pirata.em()) { $('#mapa h2').textContent = 'Chart of the Caribbean Sea'; $('.leg').textContent = 'Red: lair of a terror of the sea. Green: beast defeated. Purple: point of the Compass Rose recovered.'; } }; const di = UI.diary; UI.diary = function () { di.call(this); if (G.opened.pi_veio) $('#dHist').innerHTML += '<h3>Chapter 7: The broken Compass Rose</h3><p>' + (has('jones') ? 'Davy Jones\' locker opened and gave the drowned back to the light. The Compass Rose points to all eight bearings again, and every ship knows the way home once more.' : Pirata.oito() ? 'The eight points are together, and the Rose is pointing to a place that\'s on no chart. At the end of the sea, Davy Jones is waiting, sitting on his locker.' : 'When time shattered, the Compass Rose that guided every ship fell into the Caribbean Sea in eight points. Pirates and terrors grabbed one each, and ever since then no compass works and no drowned soul can rest. ' + Pirata.livres() + ' of 8 points recovered, ' + FERAP.filter((_, i) => Pirata.livreM(i)).length + ' of 5 terrors of the sea beaten.') + '</p>'; }; }
Object.defineProperty(Pirata, 'volta', { get: () => has('jones') });
{ const s = Hist.travel; Hist.travel = function (...a) { s.apply(this, a); VidaP.voa = []; VidaP.g = []; Pirata.cena = ''; Pirata.vig = 100; TORMENTA.q = TORMENTA.alvo = 0; }; }
