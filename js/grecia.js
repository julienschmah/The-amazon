'use strict';
// Grécia Antiga: o terceiro grande mapa. Ilhas, oliveiras, templos de mármore e a morada de cada deus do Olimpo
// traço liso que passa por quantos pontos precisar
const curvaG = (g, P, w, c) => { if (P.length === 6) return curve(g, P, w, c); g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(P[0], P[1]); for (let i = 2; i < P.length - 2; i += 2) g.quadraticCurveTo(P[i], P[i + 1], (P[i] + P[i + 2]) / 2, (P[i + 1] + P[i + 3]) / 2); g.lineTo(P[P.length - 2], P[P.length - 1]); g.stroke(); };
const HELN = 300, OLIMPO = ['hermes', 'dioniso', 'demeter', 'artemis', 'apolo', 'hefesto', 'ares', 'afrodite', 'atena', 'poseidon', 'hades', 'hera', 'zeus'];
const GLUG = { porto: [150, 262], vila: [150, 232], hermes: [198, 220], dioniso: [92, 234], demeter: [104, 190], artemis: [46, 186], apolo: [64, 128], hefesto: [256, 250], ares: [244, 152], afrodite: [44, 250], atena: [176, 184], poseidon: [262, 200], hades: [40, 70], hera: [228, 98], zeus: [150, 82], cronos: [150, 30] };
// as cinco feras das lendas: covil, bicho, nome do lugar e o que ela guarda
const FERAG = [['minotauro', [196, 252], 'O Labirinto', 'machadominos'], ['medusa', [96, 152], 'O jardim de pedra', 'escudomedusa'], ['hidra', [208, 150], 'O pântano de Lerna', 'venenohidra'], ['leaon', [148, 140], 'A gruta de Nemeia', 'peleleao'], ['ciclope', [270, 116], 'A gruta do Ciclope', 'olhociclope']];
const ROTAG = [['porto', 'vila'], ['vila', 'hermes'], ['vila', 'atena'], ['vila', 'vau3'], ['vau3', 'dioniso'], ['dioniso', 'demeter'], ['dioniso', 'afrodite'], ['demeter', 'artemis'], ['artemis', 'apolo'], ['demeter', 'vau2'], ['vau2', 'atena'], ['apolo', 'hades'], ['atena', 'ares'], ['ares', 'hera'], ['hermes', 'poseidon'], ['hermes', 'hefesto'], ['poseidon', 'ares'], ['atena', 'zeus'], ['hera', 'zeus'], ['apolo', 'zeus'], ['zeus', 'cronos'], ['hermes', 'minotauro'], ['demeter', 'medusa'], ['ares', 'hidra'], ['vau2', 'leaon'], ['hera', 'ciclope']];
const LONGE_G = k => { const p = GLUG[k] || (FERAG.find(f => f[0] === k) || [])[1]; return p ? { x: p[0] * T, y: p[1] * T } : null; };
const Grecia = {
  cena: '', av: {}, mar: 0,
  em: () => World.map === 'grecia',
  rio: y => 128 + 10 * Math.sin(y * .045) + 4 * Math.sin(y * .13),
  livres: () => OLIMPO.filter(has).length, doze: () => OLIMPO.every(k => k === 'zeus' || has(k)), aberto: () => Grecia.doze() && (has('cronos') || has('zeus')), // primeiro os doze, depois Cronos, por fim Zeus
  // só a água doce: rio Cefiso, o lago de Ártemis, a fonte de Delfos, o pântano e o Estige
  doce(x, y) {
    const n = (noise(x * .3, y * .3, 601) - .5) * 1.6; let w = -8; if (y > 108) { w = 2.7 + noise(3, y * .07, 603) * 1.8 - Math.abs(x + n - this.rio(y)) * .9; w = Math.min(w, (y - 109) * .5); for (const v of [196, 226]) { const d = Math.abs(y - v); if (d < 6 && w > .4) w = lerp(.4, w, smooth(2.6, 6, d)); } }
    w = Math.max(w, Math.min(7 - hyp(x - 46, (y - 169) * 1.25), hyp(x - 49.6, (y - 166) * 1.2) - 3.4) + n * .4, (1.9 - hyp(x - 74.5, y - 134.5)) * .9);
    { const d = hyp(x - 208, (y - 150) * 1.2); if (d < 17) w = Math.max(w, Math.min(.46, (noise(x * .22, y * .22, 604) - .5) * 5 + smooth(15, 6, d) * .7 - .3)); } { const d = hyp(x - 40, y - 70); if (d < 22) w = Math.max(w, Math.min(.5, (1.7 - Math.abs(d - 17.4)) * .7 + n * .2)); } return w;
  },
  salgada(x, y) {
    const n = (noise(x * .05, y * .05, 605) - .5) * 28 + (noise(x * .25, y * .25, 606) - .5) * 4; let w = Math.max((y - 268 + n * .5 + smooth(100, 60, x) * 6) * .55, (x - 281 + n) * .55, (15 + n * .6 - x) * .55);
    for (const k in GLUG) if (!['hefesto', 'afrodite', 'poseidon', 'porto'].includes(k)) w = Math.min(w, (hyp(x - GLUG[k][0], y - GLUG[k][1]) - 16) * .5);
    { const d = hyp(x - 256, y - 250), q = Math.min(28 - d, d - 14.5) + n * .15; if (d < 30) { w = d < 14.5 ? Math.max(-8, (d - 14.5) * .8) : Math.max(w, q * .8); if (Egito.seg(x, y, 256, 250, 222, 236) < 3.4) w = Math.min(w, .3); } }
    { const a = x - 44, b = y - 250, d = hyp(a, b * 1.15); if (d < 15) w = d < 5.6 ? -2.4 : Math.min(.44, Math.min(d - 5.6, 14 - d) * .5 + n * .02); else if (b > 4 && d < 30) w = Math.max(w, lerp(-5, Math.min(5, (d - 15) * .5), smooth(4, 10, b)) - smooth(21, 30, d) * 8); }
    { const d = hyp(x - 262, y - 200); if (d < 14.6) w = d < 4.6 ? -2.2 : Math.min(.44, (d - 4.6) * .4); else if (x > 266 && d < 30) w = Math.max(w, lerp(-5, Math.min(6, (d - 14.6) * .6), smooth(266, 274, x)) - smooth(21, 30, d) * 8); }
    return w;
  },
  agua(x, y) { return clamp(Math.max(this.doce(x, y), this.salgada(x, y)), -8, 8); },
  sal: (px, py) => Grecia.doce(px / T, py / T) < -1.3,
  rocha(x, y) {
    let m = (noise(x * .055, y * .055, 611) * .7 + noise(x * .13, y * .13, 612) * .3 - .61) * 30; m = Math.max(m, noise(x * .05, y * .05, 613) * 22 - 6 - smooth(20, 66, y) * 24); if (y > 100) m = Math.min(m, (Math.abs(x - this.rio(y)) - 9) * .5); m = Math.min(m, -this.salgada(x, y) - 3.4);
    for (const k in GLUG) m = Math.min(m, hyp(x - GLUG[k][0], y - GLUG[k][1]) - 18); for (const f of FERAG) m = Math.min(m, hyp(x - f[1][0], y - f[1][1]) - 13);
    const vale = (p, ab, r, w) => { const d = hyp(x - p[0], y - p[1]), a = Math.atan2(y - p[1], x - p[0]); return Math.min(w - Math.abs(d - r) + (noise(x * .3, y * .3, 614) - .5) * 3.4, (Math.abs(angDiff(ab, a)) - .6) * d * .7); };
    m = Math.max(m, vale(GLUG.zeus, Math.PI / 2, 23, 5), vale(GLUG.cronos, Math.PI / 2, 21, 5.4), vale(GLUG.hades, .5, 25, 3.6), vale(GLUG.apolo, 1.2, 21, 4), vale(FERAG[3][1], 1.9, 13, 3), vale(FERAG[4][1], Math.PI * .8, 13, 3.4)); m = Math.max(m, (6 - Math.min(y, x < 60 || x > 240 ? y : 99)) * 1.2);
    return clamp(Math.min(m, 3 - World.trailAt(x * T, y * T) * 9) + (noise(x * .7, y * .7, 615) - .5) * 1.4 * smooth(-3, 0, m), -9, 9);
  },
  gera(W) {
    const n = W.GN, P = W.places, R = rng(7070), A = (t, x, y, o) => W.add(t, x * T, y * T, o); for (const k in GLUG) P[k] = LONGE_G(k); for (const f of FERAG) P[f[0]] = LONGE_G(f[0]);
    { let y = 255; while (W.waterAt(150 * T, y * T) < -.8 && y < 285) y += .25; P.porto = { x: 150 * T, y: (y - 2.4) * T }; P.entrada = { x: 148 * T, y: (y - 3.4) * T }; P.navio = { x: 156 * T, y: (y + 5) * T }; }
    [[2, 196], [3, 226]].forEach(([i, y]) => P['vau' + i] = { x: this.rio(y) * T, y: y * T });
    W.trail = new Float32Array(n * n); ROTAG.forEach(([a, b], i) => W.stamp(W.way(P[a], P[b], i * 2.7 + 90), 1.5, 1));
    const m = W.muro = new Float32Array(n * n); for (let j = 0; j < n; j += 2) for (let k = 0; k < n; k += 2) m[j * n + k] = this.rocha(k / 2, j / 2); for (let j = 0; j < n; j += 2) for (let i = 1; i < n; i += 2) m[j * n + i] = (m[j * n + i - 1] + m[j * n + i + 1]) / 2; for (let j = 1; j < n; j += 2) for (let i = 0; i < n; i++) m[j * n + i] = (m[(j - 1) * n + i] + m[(j + 1) * n + i]) / 2;
    const F = [], L = (x, y, r) => F.push([x, y, r]); for (const k of [...OLIMPO, 'cronos']) L(...GLUG[k], 11.5);
    MoradaG.gera(A, L, R, W, P); this.F = F;
    // plantas, pedras e ruínas
    for (let ty = 5; ty < HELN - 5; ty++) for (let tx = 5; tx < HELN - 5; tx++) {
      const bx = tx + R(), by = ty + R(), q = R() * .66, v = R(), s = .82 + R() * .4, x = bx * T, y = by * T; if (q > .2) continue; const w = W.waterAt(x, y), k = this.pedra(x, y);
      if (w > -.25) { if (w > .5 && w < 1.6 && q < .012 && this.salgada(bx, by) > 0) A('escolho', bx, by, { v: v * 3 | 0, s }); else if (w < .5 && q < .07 && this.doce(bx, by) > -.4 && hyp(bx - 40, by - 70) > 22) A('juncog', bx, by, { v: v * 3 | 0, s }); continue; }
      if (k > -1.1 || F.some(f => Math.abs(f[0] - bx) < f[2] && hyp(f[0] - bx, f[1] - by) < f[2])) continue; if (this.salgada(bx, by) > -3.4) { if (q < .012) A('conchag', bx, by, { v: v * 3 | 0 }); else if (q < .022) A('seixog', bx, by, { v: v * 3 | 0 }); else if (q < .028) A('argilag', bx, by); continue; } if (W.trailAt(x, y) > .1) continue;
      const fl = this.bosque(bx, by), ne = this.frio(bx, by), ci = this.cinza(bx, by); if (ci > .4) { if (q < .012) A('rochag', bx, by, { v: 3, s }); else if (q < .02) A('ciprestes', bx, by, { v: v * 3 | 0, s }); else if (q < .026) A('obsidg', bx, by, { v: v * 3 | 0 }); else if (q < .03) A('rochafe', bx, by, { v: v * 3 | 0, s }); continue; }
      if (ne > .5) { if (q < .03) A('pinheirog', bx, by, { v: 1, s }); else if (q < .042) A('rochag', bx, by, { v: 2, s }); else if (q < .046) A('rochapr', bx, by, { v: v * 3 | 0, s }); continue; }
      if (this.cevada(bx, by)) { if (q < .19) A('cevadag', bx, by, { v: v * 3 | 0, s }); continue; }
      if (q < fl * .07) { const e = noise(bx * .09, by * .09, 621); A(e > .56 ? 'pinheirog' : e < .42 ? 'cipreste' : 'oliveira', bx, by, { v: e > .56 ? 0 : v * 3 | 0, s }); continue; } if (q < .085) { if (q > .078) A('papoula', bx, by, { v: v * 4 | 0, s }); else if (q > .07) A('moitag', bx, by, { v: v * 3 | 0, s }); continue; }
      if (q < .09) A('espartog', bx, by, { v: v * 3 | 0, s }); else if (q < .094) A('galhog', bx, by, { v: v * 3 | 0 }); else if (q < .0965) A('oregano', bx, by); else if (q < .0995) A('obsidg', bx, by, { v: v * 3 | 0 }); else if (q < .1025) A('seixog', bx, by, { v: v * 3 | 0 }); else if (q < .107) A(v < .4 ? 'rochafe' : v > .8 ? 'rochapr' : v > .66 ? 'marmoreg' : 'rochag', bx, by, { v: v * 9 % 2 | 0, s }); else if (q < .1082) A('colunag', bx, by, { v: 1 + (v * 2 | 0), s: .9 }); else if (q < .1094) A('figueira', bx, by, { v: v * 3 | 0, s }); else if (q < .1102) A('colmeia', bx, by); else if (q < .111) A('anforag', bx, by, { v: v * 3 | 0 }); else if (q < .1116) A('estatuag', bx, by, { v: 4 + v * 2 | 0, s: .9 });
    }
  },
  pedra: (x, y) => World.muro ? World.sample(World.muro, x, y) : -9,
  bosque(x, y) { return clamp(smooth(.44, .68, noise(x * .05, y * .05, 620)) + smooth(27, 15, hyp(x - 46, y - 186)) * 1.1 + smooth(20, 13, hyp(x - 148, y - 140)) * .5 - smooth(30, 16, hyp(x - 244, y - 152)) * .9 + .16, .05, 1.2); },
  frio: (x, y) => smooth(76, 56, y + (noise(x * .1, y * .1, 622) - .5) * 20) * smooth(40, 60, x) * smooth(262, 240, x) + smooth(24, 15, hyp(x - 150, y - 82)) * .9,
  cinza: (x, y) => Math.max(smooth(30, 21, hyp(x - 40, y - 70)), smooth(18, 13, hyp(x - 256, y - 250)), smooth(27, 19, hyp(x - 150, y - 28))),
  cevada(x, y) { const d = hyp(x - 104, y - 190); if (d > 27 || d < 11) return hyp(x - 170, y - 244) < 9 && (y / 5 % 1) > .2; const i = Math.floor(x / 8), j = Math.floor(y / 6); return hash2(i, j, 623) > .34 && (x / 8 % 1) > .1 && (y / 6 % 1) > .16; },
  // ---------- o chão ----------
  ground(px, py, out) {
    const tx = px / T, ty = py / T, w = World.waterAt(px, py), m = this.pedra(px, py), n = noise(tx * 1.7, ty * 1.7, 5), n2 = noise(tx * .35, ty * .35, 6), f = hash2(px | 0, py | 0, 2), ci = this.cinza(tx, ty), ne = this.frio(tx, ty), sg = w > -6.5 ? this.salgada(tx, ty) : -9; let r, g, b, al = 255;
    if (m > 0) { // calcário claro, com neve no alto e rocha queimada perto do mundo de baixo
      let h = 9; for (let k = .25; k < 2.7; k += .35) if (this.pedra(px, py + k * T) < 0) { h = k; break; }
      if (h < 9) { const cam = noise(tx * .45, (ty + noise(tx * .5, 3, 9)) * 3.6, 630), es = noise(tx * 5, ty * .5, 631), k = .66 + h * .15 + (cam - .5) * .55 + (es - .5) * .5; r = 196 * k; g = 188 * k; b = 172 * k; if (h > 2.2) { r += 30; g += 32; b += 34; } }
      else { const k = smooth(2.4, 0, m), q = (n - noise(tx * 1.7 + .2, ty * 1.7 + .2, 5)) * 84 + (n2 - .5) * 34, v = smooth(.5, .66, n2 + (n - .5) * .3); r = lerp(180 + k * 24 + q, 126 + q, v * .7); g = lerp(174 + k * 22 + q, 138 + q, v * .7); b = lerp(154 + k * 20 + q, 90 + q, v * .7); }
      if (ne > .2) { const k = smooth(.2, .8, ne + (n - .5) * .5) * (h < 9 ? .35 : .92); r = lerp(r, 238 + (n - .5) * 20, k); g = lerp(g, 243 + (n - .5) * 20, k); b = lerp(b, 252, k); } if (ci > 0) { r = lerp(r, r * .42, ci); g = lerp(g, g * .38, ci); b = lerp(b, b * .46, ci); }
    } else {
      const v = smooth(.3, .72, n2 * .8 + (n - .5) * .5 + this.bosque(tx, ty) * .22), sh = (n - .5) * 26 + (noise(tx * 5, ty * 5, 632) - .5) * 16; r = lerp(182, 104, v) + sh; g = lerp(170, 128, v) + sh; b = lerp(106, 62, v) + sh * .7;
      const pr = smooth(-4.4, -2, sg + (n - .5) * 1.6); if (pr > 0) { const o = Math.sin(ty * 3 + n2 * 9) * 3; r = lerp(r, 238 + o + (n - .5) * 16, pr); g = lerp(g, 224 + o + (n - .5) * 16, pr); b = lerp(b, 188 + o + (n - .5) * 14, pr); }
      if (this.cevada(tx, ty)) { const s = Math.sin(ty * 8) > 0 ? 1 : .84; r = lerp(r, 176 * s, .8); g = lerp(g, 142 * s, .8); b = lerp(b, 72 * s, .8); }
      if (ne > .1) { const k = smooth(.25, .75, ne + (n - .5) * .7 + (n2 - .5) * .4); r = lerp(r, 236 + (n - .5) * 22, k); g = lerp(g, 242 + (n - .5) * 20, k); b = lerp(b, 250, k); }
      if (ci > 0) { const q = racha(tx + (n - .5) * .4, ty * 1.3, .8), z = (n - .5) * 24 - (q < .05 ? 22 : 0); r = lerp(r, 74 + z, ci); g = lerp(g, 66 + z, ci); b = lerp(b, 72 + z, ci); }
      const tr = World.trailAt(px, py); if (tr > .03) { const k = smooth(.1, .5, tr + (n - .5) * .3) * .86, ju = racha(tx + (n - .5) * .2, ty * 1.3, 1.25), pe = (n - .5) * 24 + (ju < .06 ? -46 : ju < .14 ? 14 : 4) * smooth(.4, .6, n2 * .6 + n * .4 + .12), d = 1 - ci * .5; r = lerp(r, (208 + pe) * d, k); g = lerp(g, (196 + pe) * d, k); b = lerp(b, (170 + pe) * d, k); }
      { const C = this.cC || (this.cC = [0, 0, 0]); C[0] = r; C[1] = g; C[2] = b; MoradaG.chao(tx, ty, n, n2, w, C); [r, g, b] = C; }
      const ao = smooth(-1.3, -.05, m) * .4; r *= 1 - ao; g *= 1 - ao; b *= 1 - ao * .8; const mo = smooth(-1.1, -.1, w); r *= 1 - mo * .28; g *= 1 - mo * .22; b *= 1 - mo * .2;
      if (w > 0) { const d = smooth(0, 3.4, w), es = hyp(tx - 40, ty - 70) < 22, la = hyp(tx - 208, ty - 150) < 18; if (es) { r = lerp(40, 10, d * 3); g = lerp(66, 24, d * 3); b = lerp(64, 34, d * 3); al = 215; } else if (la) { r = lerp(96, 50, d * 4); g = lerp(108, 74, d * 4); b = lerp(58, 40, d * 4); al = 200; } else { const s = sg > -.6 ? 1 : 0; r = lerp(s ? 150 : 116, s ? 8 : 24, d); g = lerp(s ? 222 : 170, s ? 92 : 98, d); b = lerp(s ? 210 : 150, s ? 158 : 116, d); al = lerp(112, 200, d); } }
    }
    r += (f - .5) * 10; g += (f - .5) * 10; b += (f - .5) * 9; out[0] = r; out[1] = g; out[2] = b; out[3] = al; return w;
  },
  praia(x, y) { return this.salgada(x, y); },
  detalhe(g, cx, cy) {
    Selos.init(); const X = cx * CH, Y = cy * CH, R = rng(cx * 73 + cy * 919 + 19); for (let i = 0; i < 300; i++) {
      const x = R() * CH, y = R() * CH, t = R(), tx = (X + x) / T, ty = (Y + y) / T, w = World.waterAt(X + x, Y + y), m = this.pedra(X + x, Y + y); if (w > -.2 || m > -.2 || World.trailAt(X + x, Y + y) > .3) continue; if (this.cinza(tx, ty) > .3 || this.frio(tx, ty) > .4) { if (t < .1) Selos.put(g, 'pedras', x, y, .5 + R() * .5, 0, R); continue; } if (this.salgada(tx, ty) > -3) { if (t < .12) ell(g, x, y, 2, 1.5, pick(['#fff', '#e8b8a8', '#c8d8d8'])); continue; }
      if (t < .06) Selos.put(g, 'pedras', x, y, .5 + R() * .5, 0, R); else if (t < .5) leafy(g, x, y, 5 + R() * 5, 2, -.4 - R() * 2.4, ['#7f9440', '#a0a850', '#627a34'][R() * 3 | 0]); else if (t < .62) { const c = ['#e8483a', '#fff', '#c88ae0', '#ffd447'][R() * 4 | 0]; for (let k = 0; k < 5; k++) ell(g, x + Math.cos(k * 1.26) * 2.4, y + Math.sin(k * 1.26) * 2, 1.8, 1.4, c); ell(g, x, y, 1.2, 1, '#3a2a14'); }
    }
  },
  // ---------- a cada quadro ----------
  livreM: i => !!(G.opened && G.opened['gr_m' + i]),
  tick(dt) {
    const p = G.p, P = World.places, b = G.boss; G.rainT = 60; G.raining = false; G.rain = 0; ChamaG.tick(dt, p, P, b); VidaG.tick(dt, p);
    FERAG.forEach(([k, , nome], i) => { if (this.livreM(i) || b || hyp(p.x - P[k].x, p.y - P[k].y) > 1000 || G.ents.some(e => e.fera === i)) return; mk(k, P[k].x, P[k].y - 40, { fera: i, camp: 'gr' + i }); if (this.av['m' + i] !== 1) { this.av['m' + i] = 1; UI.msg(nome + '. Alguma coisa enorme respira aqui perto.', '#ffcf8a'); Som.play('roar'); } });
    if ((this.sp = (this.sp || 2) - dt) > 0 || b) return; this.sp = 1.5; if (G.ents.filter(e => !e.minion && !e.camp).length >= 12) return; const nt = nightAmt();
    for (let i = 0; i < 10; i++) {
      const a = rnd(0, TAU), r = rnd(760, 1000), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (x < 260 || y < 260 || x > WS - 260 || y > WS - 260) continue; const w = World.waterAt(x, y), tx = x / T, ty = y / T; if (this.pedra(x, y) > -1.2 || World.near(x, y, 'vila', 14) || World.near(x, y, 'porto', 11) || Object.keys(GLUG).some(k => World.near(x, y, k, 12.5)) || FERAG.some(f => World.near(x, y, f[0], 11))) continue;
      if (w > 1) { mk('tainha', x, y); break; } if (w > -.4) continue; const q = Math.random(), ci = this.cinza(tx, ty) > .3, ar = World.near(x, y, 'ares', 36), al = ty < 120, bo = this.bosque(tx, ty) > .5;
      const [t, n] = ci ? q < .6 ? ['espectrog', 2] : ['cobrag', 2] : ar ? q < .75 ? ['espartog2', 3] : ['lobog', 2] : nt > .5 ? q < .4 ? ['lobog', 3] : q < .7 ? ['espartog2', 2] : ['harpiag', 2] : al ? q < .35 ? ['harpiag', 2] : q < .65 ? ['cabrag', 3] : q < .85 ? ['lobog', 2] : ['centaurog', 1] : bo ? q < .3 ? ['javalig', 1] : q < .5 ? ['lobog', 2] : q < .65 ? ['centaurog', 1] : q < .85 ? ['cervog', 2] : ['lebreg', 2] : q < .3 ? ['ovelhag', 4] : q < .5 ? ['cabrag', 3] : q < .7 ? ['lebreg', 2] : q < .85 ? ['cobrag', 1] : ['javalig', 1]; for (let j = 0; j < n; j++) mk(t, x + rnd(-70, 70) * (n > 1), y + rnd(-60, 60) * (n > 1)); break;
    }
  },
  vence(e) { // uma das cinco feras caiu
    const i = e.fera, [k, , , item] = FERAG[i]; if (this.livreM(i)) return; G.opened['gr_m' + i] = 1; const n = FERAG.filter((_, j) => this.livreM(j)).length; G.shake = 12; Som.play('win'); gainXP(180); part(e.x, e.y, 60, ['#ffe28a', '#fff', '#8fd8ff'], { up: 260, spd: 220, glow: 1 }); if (!G.p.inv[item]) drop(item, 1, e.x, e.y, { un: 1, vz: 300 }); drop('dracma', 6, e.x + 20, e.y); drop('oricalco', 2, e.x - 20, e.y); drop('nectar', 2, e.x, e.y + 20); UI.msg(ANIMALS[k].n + ' caiu! ' + n + ' de 5 feras das lendas vencidas.', '#8dffa8'); if (n === 5) { gainXP(400); setTimeout(() => UI.msg('As cinco feras caíram. O povo já canta o seu nome. Procure Héstia na vila.', '#ffe28a'), 4200); } save();
  },
  som(noite) { const p = G.p; return World.near(p.x, p.y, 'hades', 26) || World.near(p.x, p.y, 'cronos', 26) ? 'tartaro' : World.near(p.x, p.y, 'zeus', 24) ? 'olimpo' : this.salgada(p.x / T, p.y / T) > -7 ? 'egeu' : noite > .5 ? 'greciano' : 'grecia'; },
  luzes(g, x0, y0, vw, vh) { // sol do Egeu, brisa com sementes e o clima de cada deus
    const p = G.p, P = World.places; if (!p) return; g.save(); g.setTransform(G.z, 0, 0, G.z, -x0 * G.z, -y0 * G.z); VidaG.alto(g, x0, y0, vw, vh);
    for (const k in CLIMAG) { const d = hyp(p.x - P[k].x, p.y - P[k].y) / T, q = smooth(24, 13, d); if (q > .02) { g.save(); CLIMAG[k](g, x0, y0, vw, vh, q); g.restore(); } } if (nightAmt() < .5) { g.fillStyle = 'rgba(255,240,190,.05)'; g.fillRect(x0, y0, vw, vh); vaga(g, x0, y0, vw, vh, Gfx.hq ? 14 : 6, .5, '255,246,210', 2, 8); } g.restore();
  }
};
// ---------- encaixes no resto do jogo ----------
{ const s = spawnTick; spawnTick = function (dt) { if (!Grecia.em()) return s(dt); if (Outro.cena) return; Grecia.tick(dt); if (!G.boss && !Grecia.cena && G.ents.some(e => e.deE)) G.ents = G.ents.filter(e => !e.deE); }; const d = detail; detail = function (g, x, y) { Grecia.em() ? Grecia.detalhe(g, x, y) : d(g, x, y); }; const b = World.bare; World.bare = function (x, y) { if (this.map !== 'grecia') return b.call(this, x, y); const tx = x / T, ty = y / T; return Grecia.cinza(tx, ty) > .2 || Grecia.frio(tx, ty) > .3 || Grecia.salgada(tx, ty) > -4 || Grecia.bosque(tx, ty) < .3 || Grecia.pedra(x, y) > -1 || Grecia.cevada(tx, ty) || Object.values(GLUG).some(q => hyp(q[0] - tx, q[1] - ty) < 11); }; }
{ const l = Ev.luzes; Ev.luzes = function (g, ...a) { if (Grecia.em() && G.mode !== 'title') Grecia.luzes(g, ...a); l.call(this, g, ...a); }; const v = Gfx.vida; Gfx.vida = function (g, ...a) { if (!Grecia.em()) return v.call(this, g, ...a); const p = G.p; if (p && World.waterAt(p.x, p.y) > .1) { g.lineWidth = 1.6; for (let i = 0; i < 3; i++) { const k = (G.t * .8 + i / 3) % 1; g.strokeStyle = 'rgba(236,252,255,' + (1 - k) * .55 + ')'; g.beginPath(); g.ellipse(p.x, p.y + (p.deep ? 6 : 1), 12 + k * 34, 5 + k * 14, 0, 0, TAU); g.stroke(); } } }; const m = drawAmbient; drawAmbient = function (g, ...a) { if (!Grecia.em()) return m(g, ...a); const p = G.p; if (p && Grecia.cinza(p.x / T, p.y / T) < .2 && Grecia.frio(p.x / T, p.y / T) < .3) m(g, ...a); else Aves.voando(g); }; }
{ const p = Aves.pousa; Aves.pousa = function (...a) { if (!Grecia.em()) p.apply(this, a); }; const b = Aves.bando; Aves.bando = function (x0, y0, vw, vh) { if (!Grecia.em()) return b.call(this, x0, y0, vw, vh); const f = Math.random() < .5 ? 1 : -1, n = rndi(3, 6), y = y0 + vh * rnd(.15, .8); for (let i = 0; i < n; i++) VidaG.voa.push({ x: f > 0 ? x0 - 80 - i * 60 : x0 + vw + 80 + i * 60, y: y + rnd(-50, 50), f, v: rnd(110, 160), h: rnd(0, 9), t: 0 }); }; const t = Som.tick; Som.tick = function (dt, n, w, r, b) { if (G.mode === 'play' && Grecia.em()) { r = 0; if (n < .5) this.next = 2; if (this.ctx && (this.ma = (this.ma || 3) - dt) < 0) { this.ma = rnd(4, 9); const p = G.p, q = Grecia.salgada(p.x / T, p.y / T); if (q > -9) this.noise(420, 2.6, .05 + smooth(-9, -1, q) * .1); else if (n < .4) for (let k = 0; k < 14; k++) this.tone(4200, 4300, .03, .012, 'square', k * .07); } } t.call(this, dt, n, w, r, b); }; }
{ const pl = place; place = function (x, y) { if (Grecia.em() && Grecia.pedra(x, y) > -.4) { G.placing = null; return UI.msg('Aqui é só rocha.', '#ffb14a'); } pl(x, y); }; const k = killEnt; killEnt = function (e) { const v = !e.dead && e.fera !== undefined; k(e); if (v && e.dead) Grecia.vence(e); }; }
{ const it = interact; interact = function () { const b = Grecia.em() && target(); if (b && b.water && Grecia.sal(G.p.x, G.p.y)) { if (G.p.wcd > G.t) return; G.p.wcd = G.t + 1; G.p.sede = Math.max(0, G.p.sede - 3); Som.play('drink'); return UI.msg('Água do mar! Salgada demais, só dá mais sede. Procure uma fonte ou o rio.', '#a8e6ff'); } it(); }; }
{ const g0 = Hist.goal; Hist.goal = function () {
  const P = World.places, p = G.p; if (Egito.em() && has('cleopatra') && !Grecia.volta && P.jasao) return { k: 'jasao', p: P.jasao, t: G.opened.gr_veio ? 'A Argo espera no cais para levar você à Grécia' : 'O vidro do tempo rachou de novo. Fale com Jasão, perto do cais' };
  if (!Grecia.em()) return g0.call(this); if (Grecia.cena) return { k: Grecia.cena, p: P[Grecia.cena], t: 'Alguém está chegando...' }; if (has('cronos') && has('zeus')) return { k: 'porto', p: P.porto, t: 'O tempo está inteiro. Jasão espera no porto' }; if (!G.opened.gr_hes) return { k: 'vila', p: P.vila, t: 'Fale com Héstia, ao lado do fogo da vila' };
  const i = p.inv; if (!Grecia.livres() && !FERAG.some((_, j) => Grecia.livreM(j)) && !['clavag', 'machadog', 'adagag', 'xifos', 'lancag'].some(k => i[k])) return { k: 'vila', p: P.vila, t: 'Junte galhos, obsidiana e esparto. Faça a primeira arma na mochila' };
  const L = OLIMPO.filter(k => k !== 'zeus' && !has(k)), n = Grecia.livres(); if (!L.length) return !has('cronos') ? { k: 'cronos', p: P.cronos, t: 'O portão do Tártaro se abriu. Enfrente Cronos' } : { k: 'zeus', p: P.zeus, t: 'O Olimpo se abriu. Suba e enfrente Zeus, o último dos deuses' }; const k = L.reduce((a, b) => hyp(P[b].x - p.x, P[b].y - p.y) < hyp(P[a].x - p.x, P[a].y - p.y) - 300 ? b : a);
  return { k, p: P[k], t: World.near(p.x, p.y, k, 13) ? ChamaG.dica[k] : 'Quebre as correntes de ' + LEGENDS[k].n + ' (' + n + ' de 13 deuses livres)' };
}; const mk0 = UI.marks; UI.marks = function () {
  if (!Grecia.em()) { const a = mk0.call(this); if (Egito.em() && World.places.jasao && has('cleopatra')) a.push(['jasao', World.places.jasao, '#8fd8ff', 'A nau Argo']); return a; } const P = World.places, a = [['porto', P.porto, '#7ac8ff', 'Porto e a nau Argo'], ['vila', P.vila, '#ffd447', 'Vila de Héstia']]; if (G.home.map === 'grecia' && hyp(G.home.x - P.porto.x, G.home.y - P.porto.y) > 500) a.push(['rede', G.home, '#ff8f6a', 'Seu leito']);
  FERAG.forEach(([k, , n], i) => a.push(['ob' + i, P[k], Grecia.livreM(i) ? '#8dffa8' : '#ff7a5a', n])); for (const k of [...OLIMPO, 'cronos']) a.push(has(k) ? [k, P[k], '#c8a8ff', LEGENDS[k].n] : [k, P[k], '', LEGENDS[k].n, PREMIO[k]]); if (Outro.tem()) for (const m of Outro.lista()) if (!G.opened['me_' + m.id] && G.fog[(m.p.y / T / 3 | 0) * FOGN + (m.p.x / T / 3 | 0)]) a.push(['me_' + m.id, m.p, '#7dffe8', 'Lembrança']); return a;
}; const mp = UI.map; UI.map = function () { mp.call(this); if (Grecia.em()) { $('#mapa h2').textContent = 'Mapa da Grécia'; $('.leg').textContent = 'Vermelho: covil de uma fera das lendas. Verde: fera vencida. Roxo: deus que já está livre.'; } }; const di = UI.diary; UI.diary = function () { di.call(this); if (G.opened.gr_veio) $('#dHist').innerHTML += '<h3>Capítulo 5: A nau Argo e os deuses do Olimpo</h3><p>' + (has('cronos') && has('zeus') ? 'Cronos voltou para o Tártaro, Zeus largou a areia do tempo e o Olimpo está em paz.' : has('cronos') ? 'Cronos caiu, mas o poder do tempo subiu para o Olimpo. Zeus pegou tudo para si e espera no trono.' : 'Quando o vidro do tempo rachou, Cronos escapou do Tártaro e acorrentou os próprios filhos. ' + Grecia.livres() + ' de 13 deuses livres, ' + FERAG.filter((_, i) => Grecia.livreM(i)).length + ' de 5 feras vencidas.') + '</p>'; }; }
