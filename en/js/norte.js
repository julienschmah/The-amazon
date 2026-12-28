'use strict';
// Terras do Norte: o quarto grande mapa. Neve, fiordes, vilas vikings e a árvore que segura os nove mundos
const NORN = 300, ASES = ['skadi', 'fenrir', 'freia', 'loki', 'thor', 'heimdall', 'jorm', 'hel', 'odin'];
const LUGN = { porto: [100, 250], vila: [106, 228], skadi: [196, 232], fenrir: [166, 188], freia: [44, 196], loki: [252, 170], thor: [150, 130], heimdall: [90, 92], jorm: [33, 134], hel: [254, 106], odin: [150, 76], surtur: [150, 28] };
// moradas de gente e de lendas, sem chefe
const POVON = { ygg: [122, 182], hof: [146, 226], fyrby: [208, 194], elfos: [62, 228], forja: [240, 212], samit: [192, 104], termas: [182, 152], navios: [166, 258], muspel: [262, 260] };
// as cinco feras das sagas: bicho, covil, nome do lugar e o que ela guarda
const FERAN = [['haugbui', [128, 258], 'King Hrolf\'s tomb', 'tyrfing'], ['trolln', [74, 154], 'The troll\'s bridge', 'coracaotroll'], ['fafnir', [216, 138], 'Fafnir\'s gold', 'andvara'], ['garmr', [226, 78], 'Garm\'s cave', 'coleiragarm'], ['nidhogg', [48, 62], 'The gnawed root', 'escamanid']];
const ROTAN = [['porto', 'vila'], ['vila', 'hof'], ['hof', 'skadi'], ['hof', 'fenrir'], ['vila', 'ygg'], ['ygg', 'fenrir'], ['vila', 'vau1'], ['vau1', 'elfos'], ['elfos', 'freia'], ['ygg', 'vau2'], ['vau2', 'trolln'], ['ygg', 'vau3'], ['vau3', 'thor'], ['fenrir', 'fyrby'], ['skadi', 'fyrby'], ['fyrby', 'forja'], ['forja', 'loki'], ['forja', 'muspel'], ['fyrby', 'termas'], ['termas', 'thor'], ['termas', 'fafnir'], ['fafnir', 'loki'], ['thor', 'samit'], ['samit', 'garmr'], ['samit', 'hel'], ['loki', 'hel'], ['thor', 'heimdall'], ['trolln', 'heimdall'], ['trolln', 'jorm'], ['trolln', 'freia'], ['heimdall', 'nidhogg'], ['heimdall', 'odin'], ['samit', 'odin'], ['odin', 'surtur'], ['porto', 'haugbui'], ['hof', 'navios'], ['navios', 'skadi']];
const FIORDES = [[9, 3.4, [66, 304, 74, 282, 92, 266, 100, 253]], [9, 2.6, [0, 170, 20, 174, 40, 168, 56, 174]], [9, 2.4, [0, 96, 22, 104, 42, 96, 58, 100]], [8, 2.4, [304, 226, 284, 230, 270, 222]], [8, 2.4, [186, 304, 190, 286, 200, 272]]];
const RION = [188, 160, 168, 156, 150, 164, 134, 160, 118, 162, 102, 174, 95, 194, 86, 210, 86, 228, 90, 242, 99, 253];
const NEVASCA = { q: 0, alvo: 0, t: 40 };
const LONGE_N = k => { const p = LUGN[k] || POVON[k] || (FERAN.find(f => f[0] === k) || [])[1]; return p ? { x: p[0] * T, y: p[1] * T } : null; };
const Norte = {
  cena: '', av: {}, raios: [], cal: 100, umi: 0,
  em: () => World.map === 'norte',
  livres: () => ASES.filter(has).length, oito: () => ASES.every(k => k === 'odin' || has(k)), aberto: () => Norte.oito() && has('odin'),
  // distância até uma linha quebrada, e quanto dela já passou
  linha(x, y, P) { let b = 99, q = 0; const n = P.length / 2 - 1; for (let i = 0; i < n; i++) { const ax = P[i * 2], ay = P[i * 2 + 1], dx = P[i * 2 + 2] - ax, dy = P[i * 2 + 3] - ay, u = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1), d = hyp(x - ax - dx * u, y - ay - dy * u); if (d < b) { b = d; q = (i + u) / n; } } return [b, q]; },
  doceV(x, y) {
    const n = (noise(x * .3, y * .3, 701) - .5) * 1.8; let w = -8;
    { const [d] = this.linha(x, y, RION); w = 2.6 + n * .4 - d * .9; for (const v of ['vau1', 'vau2', 'vau3']) { const p = VAUN[v], q = hyp(x - p[0], y - p[1]); if (q < 6 && w > .4) w = lerp(.4, w, smooth(3, 6, q)); } }
    { const a = x - 166, b = y - 188, d = hyp(a, b * 1.12) + n * .4; if (d < 24) { let l = Math.min(d - 12.6, 21 - d) * .7; if (d < 12.6) l = -3; if (b > 8 && Math.abs(a) < 2.6) l = -1.2; w = Math.max(w, l); } }
    { const d = hyp(x - 109, (y - 180) * 1.3); if (d < 6) w = Math.max(w, (3.2 - d + n * .3) * .8); } // o poço de Urd, ao pé da árvore
    for (const [a, b, r] of [[182, 152, 3.4], [176, 156, 2.2], [188, 157, 2.4]]) w = Math.max(w, Math.min(.5, (r - hyp(x - a, (y - b) * 1.3)) * .6 + n * .1));
    for (const [a, b, r] of [[118, 118, 9], [222, 118, 7], [92, 122, 6], [176, 214, 6], [230, 238, 6], [120, 62, 8], [196, 66, 8]]) w = Math.max(w, (r + n * 1.6 - hyp(x - a, (y - b) * 1.35)) * .6);
    { const d = hyp(x - 254, y - 106); if (d < 24) w = Math.max(w, Math.abs(x - 254) < 2.4 && y > 106 || Math.abs(y - 106) < 2 && x < 254 ? -1.2 : (2.3 - Math.abs(d - 18)) * .8 + n * .2); } // o Gjöll, com as duas pontes
    return w;
  },
  // de onde o frio é tanto que a água vira chão
  gelada: (x, y) => smooth(172, 150, y + (noise(x * .06, y * .06, 702) - .5) * 22) * (1 - smooth(13, 9, hyp(x - 182, y - 153))) * (1 - smooth(27, 23, hyp(x - 254, y - 106))) * (1 - smooth(24, 20, hyp(x - 166, y - 188))) + smooth(20, 14, hyp(x - 196, y - 224)) + smooth(9, 6, hyp(x - 230, y - 238)),
  doce(x, y) { return this.doceV(x, y); },
  gelo(x, y) { const w = this.doceV(x, y); return w > -.1 && this.gelada(x, y) > .5 ? smooth(-.1, .3, w) : 0; },
  salgada(x, y) {
    const n = (noise(x * .05, y * .05, 705) - .5) * 24 + (noise(x * .25, y * .25, 706) - .5) * 4; let w = Math.max((y - 280 + n * .5) * .55, (x - 284 + n * .6) * .55, (13 + n * .5 - x) * .55, (9 + n * .3 - y) * .4);
    for (const [a, b, P] of FIORDES) { const [d, q] = this.linha(x, y, P); w = Math.max(w, (lerp(a, b, q) - d + n * .12) * .7); }
    for (const k in LUGN) if (k !== 'porto' && k !== 'jorm') w = Math.min(w, (hyp(x - LUGN[k][0], y - LUGN[k][1]) - 16) * .5); for (const k in POVON) w = Math.min(w, (hyp(x - POVON[k][0], y - POVON[k][1]) - 13) * .5);
    { const d = hyp(x - 33, y - 134); if (d < 15) w = d < 5 ? -2.2 : Math.min(.44, (d - 5) * .4); else if (x < 32 && d < 34) w = Math.max(w, lerp(-5, Math.min(6, (d - 15) * .6), smooth(32, 25, x)) - smooth(24, 34, d) * 8); }
    return w;
  },
  agua(x, y) { let d = this.doceV(x, y); if (d > -.4 && this.gelada(x, y) > .5) d = -.4; return clamp(Math.max(d, this.salgada(x, y)), -8, 8); },
  sal: (px, py) => Norte.doceV(px / T, py / T) < -1.3,
  rocha(x, y) {
    const s = this.salgada(x, y); let m = (noise(x * .055, y * .055, 711) * .7 + noise(x * .13, y * .13, 712) * .3 - .6) * 30; m = Math.max(m, noise(x * .05, y * .05, 713) * 24 - 7 - smooth(16, 74, y) * 24);
    let fd = 99; for (const F of FIORDES) fd = Math.min(fd, this.linha(x, y, F[2])[0]); m = Math.max(m, 5.4 - Math.abs(fd - 17) + (noise(x * .2, y * .2, 716) - .5) * 5); // paredões dos fiordes
    m = Math.min(m, -s - 3, -this.doceV(x, y) * 1.4 - 2.6);
    for (const k in LUGN) m = Math.min(m, hyp(x - LUGN[k][0], y - LUGN[k][1]) - (k === 'vila' ? 21 : 18)); for (const k in POVON) m = Math.min(m, hyp(x - POVON[k][0], y - POVON[k][1]) - 15); for (const f of FERAN) m = Math.min(m, hyp(x - f[1][0], y - f[1][1]) - 13);
    const vale = (p, A, r, w) => { const d = hyp(x - p[0], y - p[1]), a = Math.atan2(y - p[1], x - p[0]); let q = 9; for (const b of A) q = Math.min(q, Math.abs(angDiff(b, a)) - .5); return Math.min(w - Math.abs(d - r) + (noise(x * .3, y * .3, 714) - .5) * 3.4, q * d * .7); };
    m = Math.max(m, vale(LUGN.odin, [Math.PI / 2, -Math.PI / 2], 23, 5), vale(LUGN.surtur, [Math.PI / 2], 21, 5.4), vale(LUGN.skadi, [Math.PI, -1], 22, 4), vale(LUGN.loki, [Math.PI * .75, -1.6, Math.PI], 21, 4.4), vale(FERAN[2][1], [1, 2.6], 13, 3.2), vale(FERAN[3][1], [2.4], 13, 3.4), vale(FERAN[4][1], [.6], 13, 3.2)); m = Math.max(m, (7 - Math.min(y, x < 60 || x > 240 ? y : 99)) * 1.2);
    return clamp(Math.min(m, 3 - World.trailAt(x * T, y * T) * 9) + (noise(x * .7, y * .7, 715) - .5) * 1.4 * smooth(-3, 0, m), -9, 9);
  },
  gera(W) {
    const n = W.GN, P = W.places, R = rng(9090), A = (t, x, y, o) => W.add(t, x * T, y * T, o); for (const L of [LUGN, POVON]) for (const k in L) P[k] = LONGE_N(k); for (const f of FERAN) P[f[0]] = LONGE_N(f[0]); for (const k in VAUN) P[k] = { x: VAUN[k][0] * T, y: VAUN[k][1] * T };
    { let y = 243; while (W.waterAt(100 * T, y * T) < -.8 && y < 262) y += .25; P.porto = { x: 100 * T, y: (y - 2) * T }; P.entrada = { x: 102 * T, y: (y - 3.6) * T }; P.navio = { x: 98 * T, y: (y + 5) * T }; }
    W.trail = new Float32Array(n * n); ROTAN.forEach(([a, b], i) => W.stamp(W.way(P[a], P[b], i * 2.7 + 190), 1.5, 1));
    const m = W.muro = new Float32Array(n * n); for (let j = 0; j < n; j += 2) for (let k = 0; k < n; k += 2) m[j * n + k] = this.rocha(k / 2, j / 2); for (let j = 0; j < n; j += 2) for (let i = 1; i < n; i += 2) m[j * n + i] = (m[j * n + i - 1] + m[j * n + i + 1]) / 2; for (let j = 1; j < n; j += 2) for (let i = 0; i < n; i++) m[j * n + i] = (m[(j - 1) * n + i] + m[(j + 1) * n + i]) / 2;
    const F = [], L = (x, y, r) => F.push([x, y, r]); for (const k in LUGN) if (k !== 'porto' && k !== 'vila') L(...LUGN[k], 11.5);
    MoradaN.gera(A, L, R, W, P); this.F = F;
    for (let ty = 5; ty < NORN - 5; ty++) for (let tx = 5; tx < NORN - 5; tx++) {
      const bx = tx + R(), by = ty + R(), q = R() * .66, v = R(), s = .82 + R() * .4, x = bx * T, y = by * T; if (q > .14) continue; const w = W.waterAt(x, y), k = this.pedra(x, y), sg = this.salgada(bx, by);
      if (w > -.25) { if (sg > 0 && w > .8 && q < .012) A(v < .5 && by < 200 ? 'iceberg' : 'escolhon', bx, by, { v: v * 3 | 0, s }); continue; }
      if (this.gelo(bx, by) > 0) { if (q < .006) A('buracogelo', bx, by); else if (q < .012) A('cristalgelo', bx, by, { v: v * 3 | 0, s: s * .7 }); continue; }
      if (k > -1.1 || F.some(f => Math.abs(f[0] - bx) < f[2] && hyp(f[0] - bx, f[1] - by) < f[2])) continue; if (sg > -3) { if (q < .012) A('seixon', bx, by, { v: v * 3 | 0 }); else if (q < .02) A('troncomar', bx, by, { v: v * 3 | 0 }); else if (q < .026) A('ambarn', bx, by); continue; } if (W.trailAt(x, y) > .1) continue;
      const ne = this.neve(bx, by), ci = this.cinza(bx, by), nv = this.nevoa(bx, by), pr = this.prado(bx, by), fl = this.bosque(bx, by);
      if (ci > .4) { if (q < .012) A('basalton', bx, by, { v: v * 3 | 0, s }); else if (q < .02) A('troncoqueimado', bx, by, { v: v * 3 | 0, s }); else if (q < .026) A('obsidn', bx, by, { v: v * 3 | 0 }); else if (q < .031) A('fendafogo', bx, by, { v: v * 3 | 0, s }); continue; }
      if (nv > .4) { if (q < .014) A('arvoremorta', bx, by, { v: v * 3 | 0, s }); else if (q < .02) A('runapedra', bx, by, { v: v * 4 | 0, s: .8 }); else if (q < .026) A('ossosn', bx, by, { v: v * 3 | 0 }); else if (q < .03) A('rochan', bx, by, { v: 1, s }); continue; }
      if (pr > .5) { if (q < .02) A('macieiran', bx, by, { v: v * 3 | 0, s }); else if (q < .03) A('betula', bx, by, { v: 3, s }); else if (q < .07) A('florn', bx, by, { v: v * 4 | 0, s }); else if (q < .074) A('cogumelo_n', bx, by, { v: v * 3 | 0 }); continue; }
      if (q < fl * .062) { const e = noise(bx * .09, by * .09, 721); A(e > .44 || ne > .75 ? 'abeto' : 'betula', bx, by, { v: ne > .55 ? 1 + (v < .5) : 0, s }); continue; }
      if (q < .066) A(ne > .6 ? 'montinho' : 'urzen', bx, by, { v: v * 3 | 0, s }); else if (q < .0705) A('galhon', bx, by, { v: v * 3 | 0 }); else if (q < .0735) A('silexn', bx, by, { v: v * 3 | 0 }); else if (q < .077) A(v < .35 ? 'ferropantano' : v > .84 ? 'rochaprata' : 'rochan', bx, by, { v: ne > .5 ? 1 : 0, s }); else if (q < .0785) A('mirtilo', bx, by, { v: v * 2 | 0, s }); else if (q < .0797) A('musgon', bx, by, { v: v * 2 | 0 }); else if (q < .0803) A('runapedra', bx, by, { v: v * 4 | 0, s: .9 }); else if (q < .081) A('angelican', bx, by); else if (q < .0814 && ne > .6) A('cristalgelo', bx, by, { v: v * 3 | 0, s: .8 }); else if (q < .0822) A('linhon', bx, by, { v: v * 3 | 0 });
    }
  },
  pedra: (x, y) => World.muro ? World.sample(World.muro, x, y) : -9,
  bosque(x, y) { return clamp(smooth(.42, .64, noise(x * .05, y * .05, 720)) * 1.1 + smooth(28, 16, hyp(x - 196, y - 232)) * .5 + .14 - smooth(34, 10, y) * .7, .05, 1.2); },
  // quanta neve cobre o chão: pouca no sul, tudo branco no norte
  neve(x, y) { const n = (noise(x * .09, y * .09, 722) - .5) * .7; return clamp(smooth(262, 168, y) * .9 + .12 + n + smooth(26, 15, hyp(x - 196, y - 232)) * .8 - smooth(26, 13, hyp(x - 44, y - 196)) * 2 - smooth(22, 12, hyp(x - 62, y - 228)) * 2 - smooth(30, 20, hyp(x - 262, y - 260)) * 2 - smooth(13, 7, hyp(x - 182, y - 153)) * 1.4 - smooth(24, 14, hyp(x - 254, y - 106)) - smooth(25, 18, hyp(x - 150, y - 28)) * 2 - smooth(14, 8, hyp(x - 122, y - 182)) * .8, 0, 1); },
  prado: (x, y) => Math.max(smooth(25, 15, hyp(x - 44, y - 196)), smooth(18, 11, hyp(x - 62, y - 228)), smooth(12, 7, hyp(x - 122, y - 182)) * .8),
  cinza: (x, y) => Math.max(smooth(30, 21, hyp(x - 262, y - 260)), smooth(26, 18, hyp(x - 150, y - 28))),
  nevoa: (x, y) => Math.max(smooth(32, 22, hyp(x - 254, y - 106)), smooth(17, 11, hyp(x - 48, y - 62)), smooth(16, 11, hyp(x - 226, y - 78)) * .8),
  // ---------- o chão ----------
  // estas contas mudam devagar pelo mapa: guarda um valor por canto de bloco e mistura, em vez de refazer em cada ponto do chão
  gr: {},
  liso(k, x, y) {
    const N = 402, G0 = this.gr[k] || (this.gr[k] = new Float32Array(N * N).fill(NaN)); x = clamp(x, 0, 398); y = clamp(y, 0, 398); const i = x | 0, j = y | 0, u = x - i, v = y - j, c = (a, b) => { const q = b * N + a; let z = G0[q]; if (z !== z) z = G0[q] = this[k](a, b); return z; };
    const a = c(i, j), b = c(i + 1, j), d = c(i, j + 1), e = c(i + 1, j + 1); return a + (b - a) * u + (d - a + (a - b - d + e) * u) * v;
  },
  ground(px, py, out) {
    const tx = px / T, ty = py / T, w = World.waterAt(px, py), m = this.pedra(px, py), n = noise(tx * 1.7, ty * 1.7, 5), n2 = noise(tx * .35, ty * .35, 6), f = hash2(px | 0, py | 0, 2), ci = this.liso('cinza', tx, ty), nv = this.liso('nevoa', tx, ty), ne = this.liso('neve', tx, ty) * (1 - ci), sg = w > -6.5 ? this.liso('salgada', tx, ty) : -9; let r, g, b, al = 255;
    if (m > 0) { // granito escuro, com neve nas prateleiras
      let h = 9; for (let k = .25; k < 3.1; k += .35) if (this.pedra(px, py + k * T) < 0) { h = k; break; }
      if (h < 9) { const cam = noise(tx * .7, (ty + noise(tx * .5, 3, 9)) * 2.2, 730), es = noise(tx * 5, ty * .5, 731), k = .5 + h * .16 + (cam - .5) * .7 + (es - .5) * .6; r = 116 * k; g = 124 * k; b = 140 * k; const pr = smooth(.62, .72, noise(tx * 1.1, ty * 3.4, 733)) * (1 - ci); r = lerp(r, 226, pr * .85); g = lerp(g, 236, pr * .85); b = lerp(b, 250, pr * .85); }
      else { const k = smooth(2.4, 0, m), q = (n - noise(tx * 1.7 + .2, ty * 1.7 + .2, 5)) * 90 + (n2 - .5) * 30; r = 106 + k * 20 + q; g = 114 + k * 20 + q; b = 128 + k * 18 + q; const kk = smooth(.12, .55, this.liso('neve', tx, ty) + .3 + (n - .5) * .7) * .94 * (1 - ci); r = lerp(r, 234 + q * .3, kk); g = lerp(g, 241 + q * .3, kk); b = lerp(b, 252, kk); }
      if (ci > 0) { r = lerp(r, r * .46 + 8, ci); g = lerp(g, g * .36, ci); b = lerp(b, b * .34, ci); } if (nv > 0) { r = lerp(r, r * .62, nv); g = lerp(g, g * .72, nv); b = lerp(b, b * .78, nv); }
    } else {
      const v = smooth(.3, .72, n2 * .8 + (n - .5) * .5 + .1), sh = (n - .5) * 26 + (noise(tx * 5, ty * 5, 732) - .5) * 16, pd = this.liso('prado', tx, ty); r = lerp(134, 92, v) + sh; g = lerp(118, 104, v) + sh; b = lerp(78, 56, v) + sh * .7;
      if (pd > 0) { r = lerp(r, lerp(112, 74, v) + sh, pd); g = lerp(g, lerp(152, 128, v) + sh, pd); b = lerp(b, lerp(72, 58, v) + sh * .7, pd); }
      const pr = smooth(-3.4, -1.6, sg + (n - .5) * 1.6); if (pr > 0) { const o = (noise(tx * 4, ty * 4, 734) - .5) * 46; r = lerp(r, 124 + o, pr); g = lerp(g, 126 + o, pr); b = lerp(b, 132 + o, pr); }
      if (nv > 0) { const o = (n - .5) * 26; r = lerp(r, 74 + o, nv * .9); g = lerp(g, 88 + o, nv * .9); b = lerp(b, 92 + o, nv * .9); }
      if (ne > .06) { const ux = tx * .82 + ty * .57 + n2 * 1.6, uy = ty * .82 - tx * .57 + noise(tx * .6, ty * .6, 739) * 1.8, nb = noise(ux * .9, uy * .9, 738) * .5 + noise(uy * 2.3, ux * 2.3, 740) * .3 + noise(ux * 5.6, uy * 5.6, 741) * .2, k = smooth(.3, .56, ne + (nb - .5) * .95 + (n2 - .5) * .3) * (1 - pr * .5), du = (noise(tx * .8 + n, ty * 2.4, 735) - .5) * 26; r = lerp(r, 228 + du, k); g = lerp(g, 237 + du * .8, k); b = lerp(b, 250 + du * .3, k); }
      if (ci > 0) { const q = racha(tx + (n - .5) * .4, ty * 1.3, .8), z = (n - .5) * 24 - (q < .05 ? 22 : 0), fg = q < .035 && n2 > .5 ? 1 : 0; r = lerp(r, fg ? 238 : 62 + z, ci); g = lerp(g, fg ? 104 : 50 + z, ci); b = lerp(b, fg ? 34 : 50 + z, ci); }
      const tr = World.trailAt(px, py); if (tr > .03) { const k = smooth(.1, .5, tr + (n - .5) * .3) * .84, pe = (n - .5) * 26 + (noise(tx * 5, ty * 5, 736) - .5) * 22, d = 1 - ci * .5, nn = smooth(.55, .9, ne) * .55; r = lerp(r, lerp(124 + pe, 196 + pe, nn) * d, k); g = lerp(g, lerp(104 + pe, 202 + pe, nn) * d, k); b = lerp(b, lerp(82 + pe, 214 + pe, nn) * d, k); }
      { const C = this.cC || (this.cC = [0, 0, 0]); C[0] = r; C[1] = g; C[2] = b; MoradaN.chao(tx, ty, n, n2, w, C); [r, g, b] = C; }
      const gl = w <= 0 && w > -.6 ? this.gelo(tx, ty) : 0; if (gl > 0) { const q = racha(tx + (n - .5) * .5, ty * 1.2, .55), z = (n2 - .5) * 34 + (q < .03 ? 60 : 0) + (noise(tx * .8, ty * 3, 737) > .66 ? 26 : 0), k = smooth(0, .8, gl); r = lerp(r, 130 + z, k); g = lerp(g, 184 + z, k); b = lerp(b, 216 + z * .7, k); }
      const ao = smooth(-1.3, -.05, m) * .42; r *= 1 - ao; g *= 1 - ao; b *= 1 - ao * .75; if (gl <= 0) { const mo = smooth(-1.1, -.1, w); r *= 1 - mo * .28; g *= 1 - mo * .22; b *= 1 - mo * .18; }
      if (w > 0) { const d = smooth(0, 3.4, w), q = hyp(tx - 182, ty - 153) < 14, u = hyp(tx - 109, ty - 180) < 9, fe = hyp(tx - 166, ty - 188) < 26, he = nv > .3; const C = q ? [120, 214, 214, 70, 170, 184, 120] : u ? [90, 220, 210, 20, 96, 130, 170] : fe ? [44, 56, 70, 8, 12, 22, 224] : he ? [92, 120, 116, 24, 44, 50, 214] : sg > -.6 ? [86, 138, 152, 12, 48, 78, 214] : [110, 160, 170, 24, 76, 100, 196]; r = lerp(C[0], C[3], d); g = lerp(C[1], C[4], d); b = lerp(C[2], C[5], d); al = lerp(112, C[6], d); }
    }
    r += (f - .5) * 9; g += (f - .5) * 9; b += (f - .5) * 9; out[0] = r; out[1] = g; out[2] = b; out[3] = al; return w;
  },
  praia(x, y) { return this.salgada(x, y); },
  detalhe(g, cx, cy) {
    Selos.init(); const X = cx * CH, Y = cy * CH, R = rng(cx * 73 + cy * 919 + 29); for (let i = 0; i < 260; i++) {
      const x = R() * CH, y = R() * CH, t = R(), tx = (X + x) / T, ty = (Y + y) / T, w = World.waterAt(X + x, Y + y), m = this.pedra(X + x, Y + y); if (w > -.45 || m > -.2 || World.trailAt(X + x, Y + y) > .3) continue; const ne = this.neve(tx, ty);
      if (this.cinza(tx, ty) > .3 || this.nevoa(tx, ty) > .4) { if (t < .1) Selos.put(g, 'pedras', x, y, .5 + R() * .5, 0, R); continue; }
      if (ne > .5) { if (t < .1) { ell(g, x, y + 2, 9 + R() * 12, 2.6, 'rgba(120,150,196,.2)'); ell(g, x, y, 8 + R() * 12, 2.4, 'rgba(255,255,255,.7)'); } else if (t < .14) for (let k = 0; k < 3; k++) limb(g, x + k * 3, y, x + k * 3 + R() * 4 - 2, y - 5 - R() * 5, 1, '#8a7a58'); continue; }
      const pd = this.prado(tx, ty) > .4; if (t < .06) Selos.put(g, 'pedras', x, y, .5 + R() * .5, 0, R); else if (t < .5) leafy(g, x, y, 5 + R() * 6, 2, -.4 - R() * 2.4, pd ? ['#6fae46', '#8ac050', '#4c8a3a'][R() * 3 | 0] : ['#8a8a4a', '#a08a48', '#66703a'][R() * 3 | 0]); else if (t < (pd ? .66 : .54)) { const c = pd ? ['#fff', '#ffd447', '#e88ac0', '#9ad0ff'][R() * 4 | 0] : ['#a86a9a', '#c88ab0'][R() * 2 | 0]; for (let k = 0; k < 4; k++) ell(g, x + Math.cos(k * 1.57) * 2.2, y + Math.sin(k * 1.57) * 1.8, 1.6, 1.3, c); }
    }
  },
  livreM: i => !!(G.opened && G.opened['no_m' + i]),
  // ---------- o frio: o corpo esfria na neve, esfria mais molhado e à noite, e só esquenta perto do fogo, da comida quente ou com roupa ----------
  fogo(p) { if ((this.ft || 0) < G.t) { this.ft = G.t + .3; let q = 0; World.query(p.x - 260, p.y - 200, p.x + 260, p.y + 260, o => { const r = QUENTE[o.type]; if (r && hyp(o.x - p.x, o.y - p.y) < r) q = 1; }); this.fq = q; } return this.fq || hyp(p.x / T - 182, p.y / T - 153) < 7; },
  roupa(p) { let r = 0; for (const s of ['cabeca', 'peito', 'braco', 'pes']) r += CALOR[worn(s)] || 0; if (p.inv.mantourso) r += .14; if (p.inv.coracaotroll) r += .1; return Math.min(.82, r + sk('n5') * .06); },
  esfria(p) { const x = p.x / T, y = p.y / T, w = World.waterAt(p.x, p.y); let q = .5 + this.neve(x, y) * .8 + this.nevoa(x, y) * .5; if (this.cinza(x, y) > .3 || this.prado(x, y) > .4) return -1.4; q *= 1 + nightAmt() * .55 + NEVASCA.q * .8; if (w > .1) q += 3.4; else if (this.umi > 0) q += 1.2; return q * (1 - this.roupa(p)); },
  frioTick(dt) {
    const p = G.p; if (G.mode !== 'play' || this.cena) return; const w = World.waterAt(p.x, p.y) > .1; this.umi = w ? 6 : Math.max(0, this.umi - dt); if (this.quente > 0) this.quente -= dt; let q = -this.esfria(p); if (this.fogo(p)) { q = 15; this.umi = Math.max(0, this.umi - dt * 3); } else if (this.quente > 0) q = Math.max(q, 2.4); else if (G.boss) q *= .4;
    const a = this.cal; this.cal = clamp(this.cal + q * dt, 0, 100); if (q > 8 && a < 99.5 && Math.random() < dt * 6) part(p.x + rnd(-14, 14), p.y - rnd(6, 40), 1, '#ffb45a', { up: 40, spd: 10, life: .7, glow: 1 });
    if (a > 30 && this.cal <= 30) { UI.msg('You\'re freezing! Find a fire, wear warm clothes or drink something hot.', '#a8dcff'); Som.tone(900, 300, .7, .05); } if (a > 0 && this.cal <= 0) UI.msg('Freezing! The cold is draining your life.', '#ff9d7a');
    if (this.cal <= 0) p.hp -= (1.6 + p.maxhp * .006) * dt; if (this.cal < 30 && Math.random() < dt * 1.6) part(p.x + p.hx * 9, p.y - 46, 2, '#eaf6ff', { spd: 14, up: 16, life: .9 });
    // gelo liso: o passo continua escorregando
    const gl = p.deep || p.monta ? 0 : this.gelo(p.x / T, p.y / T); if (gl > .3 && !p.inv.travasgelo && worn('pes') !== 'botaskadi') { const vx = p.x - (this.lx || p.x), vy = p.y - (this.ly || p.y), d = hyp(vx, vy); if (d < 30) { this.sx = lerp(this.sx || 0, d > .4 ? vx / dt : 0, d > .4 ? .12 : .03); this.sy = lerp(this.sy || 0, d > .4 ? vy / dt : 0, d > .4 ? .12 : .03); const nx = p.x + this.sx * .45 * dt, ny = p.y + this.sy * .45 * dt; if (d < 2.4 && this.pedra(nx, ny) < -.6 && World.waterAt(nx, ny) < 0) { p.x = nx; p.y = ny; } } } else this.sx = this.sy = 0; this.lx = p.x; this.ly = p.y;
    NEVASCA.t -= dt; if (NEVASCA.t < 0) { NEVASCA.alvo = NEVASCA.alvo ? 0 : G.p.y < 210 * T && Math.random() < .7 ? 1 : 0; NEVASCA.t = NEVASCA.alvo ? rnd(28, 46) : rnd(90, 170); if (NEVASCA.alvo) { UI.msg('A blizzard is coming. Stay close to the fire!', '#cfe8ff'); Som.noise(300, 5, .16); } } NEVASCA.q = lerp(NEVASCA.q, G.boss ? 0 : NEVASCA.alvo, Math.min(1, dt * .4));
  },
  tick(dt) {
    const p = G.p, P = World.places, b = G.boss; G.rainT = 60; G.raining = false; G.rain = 0; ChamaN.tick(dt, p, P, b); VidaN.tick(dt, p); this.frioTick(dt);
    FERAN.forEach(([k, , nome], i) => { if (this.livreM(i) || b || hyp(p.x - P[k].x, p.y - P[k].y) > 1000 || G.ents.some(e => e.feran === i)) return; mk(k, P[k].x, P[k].y - 40, { feran: i, camp: 'no' + i }); if (this.av['m' + i] !== 1) { this.av['m' + i] = 1; UI.msg(nome + '. Something huge is breathing near here.', '#ffcf8a'); Som.play('roar'); } });
    if ((this.sp = (this.sp || 2) - dt) > 0 || b) return; this.sp = .85; if (G.ents.filter(e => !e.minion && !e.camp).length >= Feras3.teto() + 1) return; const nt = nightAmt();
    for (let i = 0; i < 10; i++) {
      const a = rnd(0, TAU), r = rnd(760, 1000), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (x < 260 || y < 260 || x > WS - 260 || y > WS - 260) continue; const w = World.waterAt(x, y), tx = x / T, ty = y / T;
      if (this.pedra(x, y) > -1.2 || World.near(x, y, 'vila', 15) || World.near(x, y, 'porto', 11) || Object.keys(LUGN).some(k => World.near(x, y, k, 12.5)) || Object.keys(POVON).some(k => k !== 'muspel' && k !== 'navios' && World.near(x, y, k, 11)) || FERAN.some(f => World.near(x, y, f[0], 11))) continue; if (w > -.3 && w <= 1) continue;
      const [t, n] = FaunaN.sorteia(w, tx, ty, nt, this); for (let j = 0; j < n; j++) mk(t, x + rnd(-70, 70) * (n > 1), y + rnd(-60, 60) * (n > 1)); break;
    }
  },
  vence(e) { // uma das cinco feras caiu
    const i = e.feran, [k, , , item] = FERAN[i]; if (this.livreM(i)) return; G.opened['no_m' + i] = 1; const n = FERAN.filter((_, j) => this.livreM(j)).length; G.shake = 12; Som.play('win'); gainXP(180); part(e.x, e.y, 60, ['#a8e6ff', '#fff', '#ffe28a'], { up: 260, spd: 220, glow: 1 }); if (!G.p.inv[item]) drop(item, 1, e.x, e.y, { un: 1, vz: 300 }); drop('pratan', 6, e.x + 20, e.y); drop('ferroceu', 2, e.x - 20, e.y); drop('hidromel', 2, e.x, e.y + 20); UI.msg(ANIMALS[k].n + ' has fallen! ' + n + ' of 5 saga beasts defeated.', '#8dffa8'); if (n === 5) { gainXP(400); setTimeout(() => UI.msg('The five beasts have fallen. The skalds already sing your name. Look for the seer Heid in the village.', '#ffe28a'), 4200); } save();
  },
  som(noite) { const p = G.p, x = p.x / T, y = p.y / T; return this.nevoa(x, y) > .4 ? 'helheim' : this.cinza(x, y) > .4 ? 'muspel' : World.near(p.x, p.y, 'odin', 24) ? 'asgard' : World.near(p.x, p.y, 'vila', 18) || World.near(p.x, p.y, 'fyrby', 14) ? 'salao' : noite > .5 ? 'nortenoite' : 'norte'; },
  luzes(g, x0, y0, vw, vh) { // neve caindo, aurora no céu, bafo do frio e o clima de cada deus
    const p = G.p, P = World.places; if (!p) return; const nt = nightAmt(), ne = this.neve(p.x / T, p.y / T), ci = this.cinza(p.x / T, p.y / T), nv = this.nevoa(p.x / T, p.y / T); g.save(); g.setTransform(G.z, 0, 0, G.z, -x0 * G.z, -y0 * G.z); VidaN.alto(g, x0, y0, vw, vh);
    if (nt > .3 && ne > .2) { g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) for (let i = 0; i < 22; i++) { const u = i / 22, x = x0 + u * vw * 1.1, y = y0 + vh * (.1 + k * .13) + Math.sin(u * 7 + G.t * .24 + k * 2) * 46, h = 90 + Math.sin(u * 17 + G.t * .7 + k) * 34, q = g.createLinearGradient(0, y - h, 0, y + 30); const c = k === 1 ? '150,90,255' : '70,255,170', a = (nt - .3) * .17 * ne * (.6 + .4 * Math.sin(u * 9 + G.t * .5 + k)); q.addColorStop(0, 'rgba(' + c + ',0)'); q.addColorStop(.75, 'rgba(' + c + ',' + Math.max(0, a) + ')'); q.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = q; g.fillRect(x, y - h, vw * 1.1 / 22 + 1, h + 30); } g.restore(); }
    if (nv > .05) { for (let i = 0; i < 9; i++) { const u = (hash2(i, 1, 71) + G.t * (.012 + i * .002)) % 1; Esc.brilho(g, x0 - 200 + u * (vw + 400), y0 + hash2(i, 2, 71) * vh, 210, '150,178,186', .2 * nv); } }
    { const q = Math.max(0, (ne * .75 + NEVASCA.q * 1.2) * (1 - ci) * (1 - nv)), n = (Gfx.hq ? 90 : 40) * q | 0, vt = 40 + NEVASCA.q * 520; g.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const z = .5 + hash2(i, 3, 72), X = ((hash2(i, 1, 72) * 2000 + G.t * vt * z - x0 * .2) % (vw + 60) + vw + 60) % (vw + 60) - 30, Y = ((hash2(i, 2, 72) * 2000 + G.t * (60 + 40 * z) - y0 * .2) % (vh + 60) + vh + 60) % (vh + 60) - 30; g.globalAlpha = .35 + z * .4; g.beginPath(); g.ellipse(x0 + X + Math.sin(G.t + i) * 8, y0 + Y, 1.4 * z + NEVASCA.q * 3, 1.4 * z, 0, 0, TAU); g.fill(); } g.globalAlpha = 1; }
    if (NEVASCA.q > .02) { g.fillStyle = 'rgba(214,230,246,' + NEVASCA.q * .26 + ')'; g.fillRect(x0, y0, vw, vh); }
    if (ci > .05) { g.fillStyle = 'rgba(120,20,0,' + ci * .1 + ')'; g.fillRect(x0, y0, vw, vh); vaga(g, x0, y0, vw, vh, Gfx.hq ? 34 : 14, .8, '255,140,50', 3, 34); }
    for (const k in CLIMAN) { const d = hyp(p.x - P[k].x, p.y - P[k].y) / T, q = smooth(24, 13, d); if (q > .02) { g.save(); CLIMAN[k](g, x0, y0, vw, vh, q); g.restore(); } }
    if (this.cal < 34 && !Outro.on) { const k = smooth(34, 0, this.cal), q = g.createRadialGradient(x0 + vw / 2, y0 + vh / 2, Math.min(vw, vh) * .3, x0 + vw / 2, y0 + vh / 2, Math.max(vw, vh) * .62); q.addColorStop(0, 'rgba(190,226,255,0)'); q.addColorStop(1, 'rgba(206,234,255,' + k * .78 + ')'); g.fillStyle = q; g.fillRect(x0, y0, vw, vh); } g.restore();
  }
};
const QUENTE = { fogueiran: 175, forjan: 140, caldeiran: 110, forjaanao: 250, casalonga: 130, casavik: 105, salaorei: 200, lavvu: 95, hofn: 170, fendafogo: 90, casaelfo: 90 };
const VAUN = { vau1: [86, 226], vau2: [97, 187], vau3: [134, 160] };
// quanto cada roupa segura do frio
const CALOR = { gorrola: .1, tunicala: .16, luvasla: .07, botaspele: .1, mantolobo: .26, cotademalha: .12, elmoferro: .05, elmotrym: .16, botaskadi: .16, elmoheimdall: .14, megingjord: .1 };
// ---------- encaixes no resto do jogo ----------
{ const s = spawnTick; spawnTick = function (dt) { if (!Norte.em()) return s(dt); if (Outro.cena) return; Norte.tick(dt); if (!G.boss && !Norte.cena && G.ents.some(e => e.deE)) G.ents = G.ents.filter(e => !e.deE); }; const d = detail; detail = function (g, x, y) { Norte.em() ? Norte.detalhe(g, x, y) : d(g, x, y); }; const b = World.bare; World.bare = function (x, y) { if (this.map !== 'norte') return b.call(this, x, y); return true; }; }
{ const l = Ev.luzes; Ev.luzes = function (g, ...a) { if (Norte.em() && G.mode !== 'title') Norte.luzes(g, ...a); l.call(this, g, ...a); }; const v = Gfx.vida; Gfx.vida = function (g, ...a) { if (!Norte.em()) return v.call(this, g, ...a); const p = G.p; if (p && !p.boat && World.waterAt(p.x, p.y) > .1) { g.lineWidth = 1.6; for (let i = 0; i < 3; i++) { const k = (G.t * .8 + i / 3) % 1; g.strokeStyle = 'rgba(236,252,255,' + (1 - k) * .55 + ')'; g.beginPath(); g.ellipse(p.x, p.y + (p.deep ? 6 : 1), 12 + k * 34, 5 + k * 14, 0, 0, TAU); g.stroke(); } } }; const m = drawAmbient; drawAmbient = function (g, ...a) { if (!Norte.em()) return m(g, ...a); Aves.voando(g); }; }
{ const p = Aves.pousa; Aves.pousa = function (...a) { if (!Norte.em()) p.apply(this, a); }; const b = Aves.bando; Aves.bando = function (x0, y0, vw, vh) { if (!Norte.em()) return b.call(this, x0, y0, vw, vh); const f = Math.random() < .5 ? 1 : -1, n = rndi(2, 5), y = y0 + vh * rnd(.15, .8); for (let i = 0; i < n; i++) VidaN.voa.push({ x: f > 0 ? x0 - 80 - i * 60 : x0 + vw + 80 + i * 60, y: y + rnd(-50, 50), f, v: rnd(120, 170), h: rnd(0, 9), t: 0 }); }; const t = Som.tick; Som.tick = function (dt, n, w, r, b) { if (G.mode === 'play' && Norte.em()) { r = 0; this.next = 2; if (this.ctx && (this.vn = (this.vn || 3) - dt) < 0) { this.vn = rnd(4, 8); const p = G.p; this.noise(rnd(240, 420), 3.4, .05 + NEVASCA.q * .16 + Norte.neve(p.x / T, p.y / T) * .04); if (Norte.salgada(p.x / T, p.y / T) > -8) this.noise(420, 2.6, .07); if (n > .5 && Math.random() < .3) { this.tone(330, 470, 1.1, .035); setTimeout(() => this.tone(470, 300, 1.6, .035), 1000); } } } t.call(this, dt, n, w, r, b); }; }
{ const pl = place; place = function (x, y) { if (Norte.em() && Norte.pedra(x, y) > -.4) { G.placing = null; return UI.msg('There\'s only rock here.', '#ffb14a'); } pl(x, y); }; const k = killEnt; killEnt = function (e) { const v = !e.dead && e.feran !== undefined; k(e); if (v && e.dead) Norte.vence(e); }; }
{ const it = interact; interact = function () { const b = Norte.em() && target(); if (b && b.water && Norte.sal(G.p.x, G.p.y)) { if (G.p.wcd > G.t) return; G.p.wcd = G.t + 1; G.p.sede = Math.max(0, G.p.sede - 3); Som.play('drink'); return UI.msg('Seawater, icy and salty! It only makes you thirstier. Look for the river, a lake or the village well.', '#a8e6ff'); } it(); }; }
// a barra do calor do corpo
{ const b = UI.bars; UI.bars = function () { b.call(this); const on = Norte.em() && G.mode !== 'title'; let e = $('#calorN'); if (!e) { if (!on) return; e = document.createElement('div'); e.id = 'calorN'; e.className = 'bar p'; e.innerHTML = '<i></i><b><span>Warmth</span><span></span></b>'; $('#barras').append(e); } if (e.hidden === on) e.hidden = !on; e.style.display = on ? '' : 'none'; if (on) { const c = Norte.cal | 0; if (e.v !== c) { e.v = c; e.children[0].style.transform = 'scaleX(' + c / 100 + ')'; e.children[0].style.background = c < 30 ? '#8fd0ff' : 'linear-gradient(#ffcf6a,#e8702a)'; e.children[1].children[1].textContent = c; e.classList.toggle('baixo', c < 30); } } }; }
{ const g0 = Hist.goal; Hist.goal = function () {
  const P = World.places, p = G.p; if (Grecia.em() && Grecia.volta && !Norte.volta && P.sigrun) return { k: 'sigrun', p: P.sigrun, t: G.opened.no_veio ? 'The longship waits in the harbor to take you to the North' : 'A ship with a dragon\'s head came to the harbor. Talk to Sigrun' };
  if (!Norte.em()) return g0.call(this); if (Norte.cena) return { k: Norte.cena, p: P[Norte.cena], t: 'Someone is coming...' }; if (has('surtur')) return { k: 'porto', p: P.porto, t: 'The winter is over. Sigrun waits at the dock' }; if (!G.opened.no_heid) return { k: 'vila', p: P.vila, t: 'Talk to Heid, the seer, beside the village bonfire' };
  const i = p.inv; if (!Norte.livres() && !FERAN.some((_, j) => Norte.livreM(j)) && !['clavan', 'machadon', 'facan', 'espadan', 'lancan'].some(k => i[k])) return { k: 'vila', p: P.vila, t: 'Gather branches, flint and flax. Make your first weapon in the backpack and stay close to the fire' };
  const L = ASES.filter(k => k !== 'odin' && !has(k)), n = Norte.livres(); if (!L.length) return !has('odin') ? { k: 'odin', p: P.odin, t: 'The gates of Valhalla have opened. Face Odin' } : { k: 'surtur', p: P.surtur, t: 'The sky caught fire. Go to the field of Vigrid and face Surtr' }; const k = L.reduce((a, b) => hyp(P[b].x - p.x, P[b].y - p.y) < hyp(P[a].x - p.x, P[a].y - p.y) - 300 ? b : a);
  return { k, p: P[k], t: World.near(p.x, p.y, k, 13) ? ChamaN.dica[k] : 'Recover the thread of ' + LEGENDS[k].n + ' (' + n + ' of 9 threads of fate)' };
}; const mk0 = UI.marks; UI.marks = function () {
  if (!Norte.em()) { const a = mk0.call(this); if (Grecia.em() && World.places.sigrun) a.push(['sigrun', World.places.sigrun, '#a8dcff', 'Sigrun\'s longship']); return a; } const P = World.places, a = [['porto', P.porto, '#7ac8ff', 'Dock and longship'], ['vila', P.vila, '#ffd447', 'Heimvik, the village']]; if (G.home.map === 'norte' && hyp(G.home.x - P.porto.x, G.home.y - P.porto.y) > 500) a.push(['rede', G.home, '#ff8f6a', 'Your bed']);
  for (const [k, n] of [['ygg', 'Yggdrasil, the world tree'], ['hof', 'The temple of Uppsala'], ['fyrby', 'Fyrby, the ring fortress'], ['elfos', 'Alfheim, the grove of the elves'], ['forja', 'The dwarves\' forge'], ['samit', 'Sámi camp'], ['termas', 'Hot springs'], ['navios', 'The ship graveyard'], ['muspel', 'Muspelheim, the land of fire']]) a.push([k, P[k], '#ffe2a0', n]);
  FERAN.forEach(([k, , n], i) => a.push(['ob' + i, P[k], Norte.livreM(i) ? '#8dffa8' : '#ff7a5a', n])); for (const k of [...ASES, 'surtur']) a.push(has(k) ? [k, P[k], '#c8a8ff', LEGENDS[k].n] : [k, P[k], '', LEGENDS[k].n, PREMIO[k]]); if (Outro.tem()) for (const m of Outro.lista()) if (!G.opened['me_' + m.id] && G.fog[(m.p.y / T / 3 | 0) * FOGN + (m.p.x / T / 3 | 0)]) a.push(['me_' + m.id, m.p, '#7dffe8', 'Memory']); return a;
}; const mp = UI.map; UI.map = function () { mp.call(this); if (Norte.em()) { $('#mapa h2').textContent = 'Map of the North'; $('.leg').textContent = 'Red: lair of a saga beast. Green: beast defeated. Purple: thread of fate recovered.'; } }; const di = UI.diary; UI.diary = function () { di.call(this); if (G.opened.no_veio) $('#dHist').innerHTML += '<h3>Chapter 6: The winter that won\'t end</h3><p>' + (has('surtur') ? 'Surtr fell on the field of Vigrid. The Norns are spinning again, the snow melted and the North has spring once more.' : has('odin') ? 'Odin let go of the last thread, but the end had already begun. The sky burns over the field of Vigrid, and Surtr waits with his sword of fire.' : 'When time broke, the threads of fate fell from the Norns\' hands. Each god of the North grabbed one for fear of Ragnarök, and winter stopped in place. ' + Norte.livres() + ' of 9 threads recovered, ' + FERAN.filter((_, i) => Norte.livreM(i)).length + ' of 5 saga beasts defeated.') + '</p>'; }; }
Object.defineProperty(Norte, 'volta', { get: () => has('surtur') });
