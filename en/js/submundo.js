'use strict';
// O Submundo: um mapa inteiro debaixo da Grécia. Cinco rios, três reinos dos mortos e o Tártaro no fundo de tudo
const SUBN = 220, SUBB = ['caronte', 'cerbero', 'minos', 'trivia', 'megera', 'tanatos'], SUBT = [...SUBB, 'hades', 'tifao'];
const SLUG = { caronte: [66, 190], cerbero: [158, 146], minos: [110, 110], trivia: [42, 108], megera: [178, 112], tanatos: [42, 54], hades: [110, 62], tifao: [110, 22] };
const SPOV = { elisio: [62, 142], asfodelos: [110, 146], orfeu: [152, 190], tantalo: [76, 94], danaides: [146, 102], sisifo: [184, 56], aquiles: [30, 146], estige: [138, 84] };
const SRIO = {
  aque: [3.4, [-5, 172, 30, 168, 70, 174, 110, 169, 150, 174, 190, 168, 225, 172]], fogo: [2.7, [225, 88, 200, 82, 178, 86, 152, 80, 143, 62, 150, 40, 142, -5]],
  gelo: [2.6, [-5, 84, 20, 82, 44, 82, 64, 76, 76, 58, 71, 34, 80, -5]], lete: [2, [-5, 118, 12, 122, 20, 134, 17, 150, 26, 162, 28, 170]]
};
const SNO = { a1: [110, 176], a2: [110, 163], b1: [44, 178], b2: [44, 162], c1: [176, 178], c2: [176, 162], h1: [110, 91], h2: [110, 78], h3: [110, 46], h4: [110, 34], f1: [180, 92], f2: [180, 77] };
const SPON = [[110, 169.5, 7], [44, 170, 7], [176, 170, 7], [110, 85, 4.4], [110, 39, 4.4], [180, 85.4, 5]];
const SROT = [['entrada', 'a1'], ['a1', 'a2'], ['a2', 'asfodelos'], ['entrada', 'caronte'], ['caronte', 'b1'], ['b1', 'b2'], ['b2', 'elisio'], ['entrada', 'orfeu'], ['orfeu', 'c1'], ['c1', 'c2'], ['c2', 'cerbero'], ['asfodelos', 'elisio'], ['asfodelos', 'cerbero'], ['asfodelos', 'minos'], ['minos', 'trivia'], ['minos', 'danaides'], ['danaides', 'megera'], ['cerbero', 'megera'], ['trivia', 'elisio'], ['elisio', 'aquiles'], ['trivia', 'tantalo'], ['tantalo', 'minos'], ['trivia', 'tanatos'], ['minos', 'h1'], ['h1', 'h2'], ['h2', 'hades'], ['hades', 'h3'], ['h3', 'h4'], ['h4', 'tifao'], ['megera', 'f1'], ['f1', 'f2'], ['f2', 'sisifo'], ['h1', 'estige'], ['estige', 'danaides']];
const Submundo = {
  av: {}, em: () => World.map === 'submundo', n: () => SUBB.filter(has).length, seis: () => SUBB.every(has), fundo: () => Submundo.seis() && has('hades'),
  linha: (x, y, P) => Norte.linha(x, y, P),
  // qual rio passa aqui, e com quanta força
  rio(x, y) {
    let w = -8, r = 'aque'; const n = (noise(x * .3, y * .3, 801) - .5) * 1.5; for (const k in SRIO) { const v = (SRIO[k][0] + n - this.linha(x, y, SRIO[k][1])[0]) * .75; if (v > w) { w = v; r = k; } }
    { const d = hyp(x - 110, y - 62); if (d < 34) { const v = (2.1 + n * .5 - Math.abs(d - 23)) * .8; if (v > w) { w = v; r = 'esti'; } } }
    { const v = (4.6 + n - hyp(x - 76, (y - 91) * 1.3)) * .6; if (v > w) { w = v; r = 'tant'; } }
    return [w, r];
  },
  agua(x, y) { let [w, r] = this.rio(x, y); if (r === 'gelo' && w > -.4) w = -.4; for (const [a, b, h] of SPON) if (Math.abs(x - a) < 2.5 && Math.abs(y - b) < h) w = Math.min(w, -1.2); if (r === 'tant') w = Math.min(w, .42); return clamp(w, -8, 8); },
  sal: (px, py) => { const r = Submundo.rio(px / T, py / T)[1]; return r !== 'tant' && r !== 'lete'; },
  gelo(x, y) { const [w, r] = this.rio(x, y); return r === 'gelo' ? smooth(-.2, .5, w) : 0; },
  rocha(x, y) {
    const [w] = this.rio(x, y); let m = (noise(x * .06, y * .06, 811) * .7 + noise(x * .14, y * .14, 812) * .3 - .53) * 34; m = Math.min(m, -w * 1.3 - 2.4);
    for (const k in SLUG) m = Math.min(m, hyp(x - SLUG[k][0], y - SLUG[k][1]) - 17.4); for (const k in SPOV) m = Math.min(m, hyp(x - SPOV[k][0], y - SPOV[k][1]) - (k === 'elisio' || k === 'asfodelos' ? 16 : 10)); m = Math.min(m, hyp(x - 110, y - 200) - 10);
    m = Math.max(m, (8 + (noise(x * .2, y * .2, 813) - .5) * 5 - Math.min(x, y, SUBN - x, SUBN - y)) * 1.2); if (w > -1.4) m = Math.min(m, -w * 1.3 - 2.4);
    return clamp(Math.min(m, 3.4 - World.trailAt(x * T, y * T) * 9) + (noise(x * .7, y * .7, 815) - .5) * 1.4 * smooth(-3, 0, m), -9, 9);
  },
  gera(W) {
    const n = W.GN, P = W.places, A = (t, x, y, o) => W.add(t, x * T, y * T, o), R = rng(6060); for (const L of [SLUG, SPOV, SNO]) for (const k in L) P[k] = { x: L[k][0] * T, y: L[k][1] * T }; P.entrada = { x: 110 * T, y: 200 * T }; P.saida = { x: 110 * T, y: 204 * T };
    W.trail = new Float32Array(n * n); SROT.forEach(([a, b], i) => W.stamp(W.way(P[a], P[b], i * 2.3 + 61), 1.8, 1));
    const m = W.muro = new Float32Array(n * n); for (let j = 0; j < n; j += 2) for (let k = 0; k < n; k += 2) m[j * n + k] = this.rocha(k / 2, j / 2); for (let j = 0; j < n; j += 2) for (let i = 1; i < n; i += 2) m[j * n + i] = (m[j * n + i - 1] + m[j * n + i + 1]) / 2; for (let j = 1; j < n; j += 2) for (let i = 0; i < n; i++) m[j * n + i] = (m[(j - 1) * n + i] + m[(j + 1) * n + i]) / 2;
    const F = [], L = (x, y, r) => F.push([x, y, r]); for (const k in SLUG) L(...SLUG[k], 11.5); L(110, 201, 5); MoradaS.gera(A, L, R, W);
    for (let ty = 5; ty < SUBN - 5; ty++) for (let tx = 5; tx < SUBN - 5; tx++) {
      const bx = tx + R(), by = ty + R(), q = R() * .5, v = R(), s = .82 + R() * .4, x = bx * T, y = by * T; if (q > .12) continue; const [rw, r] = this.rio(bx, by), k = this.pedra(x, y);
      if (rw > -.25 && r !== 'gelo') { if (W.waterAt(x, y) > .6 && r !== 'tant') { if (r === 'fogo' ? q < .05 : q < .022) A(r === 'fogo' ? 'fogorio' : 'almario', bx, by, { v: r === 'esti' ? 1 : r === 'lete' ? 2 : 0 }); } continue; }
      if (k > -1.1 || F.some(f => Math.abs(f[0] - bx) < f[2] && hyp(f[0] - bx, f[1] - by) < f[2])) continue; if (W.trailAt(x, y) > .1) { if (q < .0016) A('tochasub', bx, by, { v: v * 3 | 0 }); continue; }
      const e = this.elis(bx, by), fo = this.brasa(bx, by), ge = this.frio(bx, by), as = this.asfo(bx, by);
      if (r === 'gelo' && rw > -.3) { if (q < .02) A('espinhogelo', bx, by, { v: v * 3 | 0, s: s * .8 }); continue; }
      if (e > .5) { if (q < .010) A('romaeira', bx, by); else if (q < .018) A('oliveira', bx, by, { v: v * 3 | 0, s }); else if (q < .06) A('florelis', bx, by, { v: v * 4 | 0, s }); else if (q < .064) A('colunag', bx, by, { v: v * 3 | 0 }); else if (q < .068) A('figueira', bx, by, { s }); continue; }
      if (fo > .5) { if (q < .012) A('estalag', bx, by, { v: 3 + (v * 3 | 0), s }); else if (q < .022) A('fendasub', bx, by, { v: v * 3 | 0, s }); else if (q < .028) A('obsidg', bx, by, { v: v * 3 | 0 }); else if (q < .034) A('arvoresub', bx, by, { v: 1, s }); else if (q < .039) A('ossosub', bx, by, { v: v * 3 | 0 }); else if (q < .042) A('rochafe', bx, by, { v: v * 3 | 0 }); continue; }
      if (ge > .5) { if (q < .016) A('espinhogelo', bx, by, { v: v * 3 | 0, s }); else if (q < .026) A('estalag', bx, by, { v: 6 + (v * 3 | 0), s }); else if (q < .033) A('arvoresub', bx, by, { v: 2, s }); else if (q < .038) A('lapide', bx, by, { v: v * 4 | 0 }); else if (q < .041) A('rochapr', bx, by, { v: v * 3 | 0 }); continue; }
      if (as > .5) { if (q < .075) A('asfodelo', bx, by, { v: v * 3 | 0, s }); else if (q < .081) A('almapen', bx, by, { v: v * 5 | 0 }); else if (q < .086) A('arvoresub', bx, by, { v: 0, s }); else if (q < .089) A('lapide', bx, by, { v: v * 4 | 0 }); else if (q < .092) A('galhog', bx, by, { v: v * 3 | 0 }); continue; }
      if (q < .013) A('estalag', bx, by, { v: v * 3 | 0, s }); else if (q < .019) A('cristalsub', bx, by, { v: v * 3 | 0, s }); else if (q < .026) A('ossosub', bx, by, { v: v * 3 | 0 }); else if (q < .031) A('arvoresub', bx, by, { v: 0, s }); else if (q < .035) A('lapide', bx, by, { v: v * 4 | 0 }); else if (q < .039) A('almapen', bx, by, { v: v * 5 | 0 }); else if (q < .042) A('galhog', bx, by, { v: v * 3 | 0 }); else if (q < .0445) A('espartog', bx, by); else if (q < .047) A('obsidg', bx, by, { v: v * 3 | 0 }); else if (q < .049) A('rochafe', bx, by, { v: v * 3 | 0 }); else if (q < .0505) A('rochapr', bx, by, { v: v * 3 | 0 }); else if (q < .053) A('oregano', bx, by); else if (q < .055) A('correntesub', bx, by, { v: v * 2 | 0, s });
    }
  },
  pedra: (x, y) => World.muro ? World.sample(World.muro, x, y) : -9,
  elis: (x, y) => smooth(21, 14, hyp(x - 62, y - 142) + (noise(x * .1, y * .1, 821) - .5) * 9) , asfo: (x, y) => smooth(30, 20, hyp((x - 112) * .8, y - 147) + (noise(x * .09, y * .09, 822) - .5) * 14),
  brasa: (x, y) => Math.max(smooth(20, 11, Submundo.linha(x, y, SRIO.fogo[1])[0] + (noise(x * .1, y * .1, 823) - .5) * 10), smooth(26, 16, hyp(x - 180, y - 108)), smooth(22, 15, hyp(x - 110, y - 20))), frio: (x, y) => Math.max(smooth(17, 9, Submundo.linha(x, y, SRIO.gelo[1])[0] + (noise(x * .1, y * .1, 824) - .5) * 9), smooth(28, 18, hyp(x - 42, y - 52))), corte: (x, y) => smooth(27, 21, hyp(x - 110, y - 62)),
  gr: {},
  liso(k, x, y) {
    const M = 224, G0 = this.gr[k] || (this.gr[k] = new Float32Array(M * M).fill(NaN)); x = clamp(x, 0, 221); y = clamp(y, 0, 221); const i = x | 0, j = y | 0, u = x - i, v = y - j, c = (a, b) => { const q = b * M + a; let z = G0[q]; if (z !== z) z = G0[q] = this[k](a, b); return z; };
    const a = c(i, j), b = c(i + 1, j), d = c(i, j + 1), e = c(i + 1, j + 1); return a + (b - a) * u + (d - a + (a - b - d + e) * u) * v;
  },
  ground(px, py, out) {
    const tx = px / T, ty = py / T, w = World.waterAt(px, py), m = this.pedra(px, py), n = noise(tx * 1.7, ty * 1.7, 5), n2 = noise(tx * .35, ty * .35, 6), f = hash2(px | 0, py | 0, 2), fo = this.liso('brasa', tx, ty), ge = this.liso('frio', tx, ty) * (1 - fo), el = this.liso('elis', tx, ty); let r, g, b, al = 255;
    const cor = (R, H, B, k) => { r = lerp(r, R, k); g = lerp(g, H, k); b = lerp(b, B, k); };
    if (m > 0) { // paredes da caverna, com veios de luz
      let h = 9; for (let k = .25; k < 3.1; k += .35) if (this.pedra(px, py + k * T) < 0) { h = k; break; }
      if (h < 9) { const cam = noise(tx * .8, (ty + noise(tx * .5, 3, 9)) * 2.4, 830), es = noise(tx * 5, ty * .5, 831), k = .42 + h * .2 + (cam - .5) * .7 + (es - .5) * .6; r = 92 * k; g = 80 * k; b = 112 * k; const ve = Math.abs(noise(tx * .9, ty * .6, 833) - .5); if (ve < .022 && h > .7) { const q = 1 - ve / .022; cor(fo > .4 ? 255 : 70, fo > .4 ? 120 : ge > .4 ? 190 : 230, fo > .4 ? 40 : ge > .4 ? 255 : 190, q * .7); } }
      else { const k = smooth(2.6, 0, m), q = (n - noise(tx * 1.7 + .2, ty * 1.7 + .2, 5)) * 80 + (n2 - .5) * 22; r = 36 + k * 34 + q; g = 31 + k * 28 + q; b = 47 + k * 40 + q; }
      if (fo > 0) cor(r * 1.25, g * .72, b * .55, fo); if (ge > 0) cor(r * .84 + 14, g * 1.1 + 22, b * 1.2 + 26, ge); if (el > 0) cor(r * 1.1 + 12, g * 1.2 + 16, b * .9, el);
    } else {
      const v = smooth(.3, .72, n2 * .8 + (n - .5) * .5 + .1), sh = (n - .5) * 28 + (noise(tx * 5, ty * 5, 832) - .5) * 16, as = this.liso('asfo', tx, ty); r = lerp(84, 62, v) + sh; g = lerp(76, 58, v) + sh; b = lerp(98, 80, v) + sh;
      if (as > 0) cor(lerp(112, 92, v) + sh, lerp(122, 108, v) + sh, lerp(108, 98, v) + sh, as * .85);
      if (fo > 0) { const q = racha(tx + (n - .5) * .4, ty * 1.3, .8), z = (n - .5) * 24 - (q < .05 ? 20 : 0), a = q < .035 && n2 > .48; cor(a ? 246 : 74 + z, a ? 110 : 46 + z, a ? 30 : 44 + z, fo); }
      if (ge > 0) { const du = (noise(tx * .8 + n, ty * 2.4, 835) - .5) * 34; cor(132 + du + sh * .4, 158 + du + sh * .4, 186 + du * .7, ge * .86); }
      if (el > 0) cor(lerp(124, 88, v) + sh, lerp(156, 130, v) + sh, lerp(84, 70, v) + sh * .7, el);
      const co = this.liso('corte', tx, ty); if (co > .02) { const a = ((tx + ty) * .8 % 1 + 1) % 1, c = ((tx - ty) * .8 % 1 + 1) % 1, j = a < .05 || c < .05 ? -22 : 0; cor(48 + sh * .5 + j, 52 + sh * .5 + j, 66 + sh * .5 + j, co * .92); }
      const tr = World.trailAt(px, py); if (tr > .03) { const k = smooth(.1, .5, tr + (n - .5) * .3) * .8, q = racha(tx * .9, ty * 1.2, .62) < .06 ? -26 : 0, pe = (n - .5) * 24 + q; cor((el > .5 ? 196 : fo > .5 ? 112 : 132) + pe, (el > .5 ? 184 : fo > .5 ? 84 : 124) + pe, (el > .5 ? 150 : fo > .5 ? 78 : 140) + pe, k); }
      for (const [a, c, h] of SPON) { const dx = Math.abs(tx - a), dy = Math.abs(ty - c); if (dx < 2.5 && dy < h) { const q = (ty * 2.2 % 1 + 1) % 1, z = q < .16 ? -80 : (n - .5) * 30 + (dx > 2 ? -30 : 0); cor(206 + z, 194 + z, 166 + z, smooth(2.5, 2.2, dx) * smooth(h, h - .8, dy)); } }
      const ao = smooth(-1.3, -.05, m) * .5; r *= 1 - ao; g *= 1 - ao; b *= 1 - ao * .75;
      if (w > -1.2) { const [rw, q] = this.rio(tx, ty); if (q === 'gelo') { if (rw > -.2) { const c = racha(tx + (n - .5) * .5, ty * 1.2, .55), z = (n2 - .5) * 34 + (c < .03 ? 66 : 0) + (noise(tx * .8, ty * 3, 837) > .66 ? 24 : 0); cor(92 + z, 156 + z, 206 + z * .7, smooth(-.2, .5, rw)); } } else { const mo = smooth(-1.1, -.1, w); if (q === 'fogo') cor(255, 120, 30, mo * .45); else { r *= 1 - mo * .3; g *= 1 - mo * .24; b *= 1 - mo * .2; } if (w > 0) { const d = smooth(0, 2.6, w), fl = noise(tx * 1.3 + ty * .4, ty * 1.3, 838), C = q === 'fogo' ? [255, 190, 70, 236, 70 + fl * 90, 12, 255] : q === 'lete' ? [214, 224, 236, 150, 170, 206, 226] : q === 'esti' ? [70, 200, 160, 6, 46 + fl * 40, 48, 236] : q === 'tant' ? [90, 190, 200, 40, 120, 150, 180] : [86, 122, 112, 18, 42, 48, 226]; r = lerp(C[0], C[3], d); g = lerp(C[1], C[4], d); b = lerp(C[2], C[5], d); al = lerp(q === 'fogo' ? 236 : 130, C[6], d); } } }
    }
    r += (f - .5) * 9; g += (f - .5) * 9; b += (f - .5) * 9; out[0] = r; out[1] = g; out[2] = b; out[3] = al; return w;
  },
  detalhe(g, cx, cy) {
    Selos.init(); const X = cx * CH, Y = cy * CH, R = rng(cx * 71 + cy * 877 + 31); for (let i = 0; i < 200; i++) {
      const x = R() * CH, y = R() * CH, t = R(), tx = (X + x) / T, ty = (Y + y) / T, w = World.waterAt(X + x, Y + y), m = this.pedra(X + x, Y + y); if (w > -.45 || m > -.2 || World.trailAt(X + x, Y + y) > .3) continue;
      if (this.elis(tx, ty) > .4) { if (t < .7) leafy(g, x, y, 5 + R() * 7, 2, -.4 - R() * 2.4, ['#7fae52', '#a0c868', '#5a8a42'][R() * 3 | 0]); else { const c = ['#fff', '#ffe28a', '#e8b0ff'][R() * 3 | 0]; for (let k = 0; k < 4; k++) ell(g, x + Math.cos(k * 1.57) * 2.2, y + Math.sin(k * 1.57) * 1.8, 1.6, 1.3, c); } continue; }
      if (t < .12) Selos.put(g, 'pedras', x, y, .5 + R() * .5, 0, R); else if (this.asfo(tx, ty) > .4 && t < .6) leafy(g, x, y, 6 + R() * 7, 1.8, -.6 - R() * 2, ['#8a9a8a', '#a8b4a0', '#6a7a70'][R() * 3 | 0]); else if (t < .18) { limb(g, x, y, x + 8 - R() * 16, y + 3, 2.4, '#c8bea4'); ell(g, x, y, 2.4, 2.2, '#ded6be'); } else if (t < .22) curvaG(g, [x, y, x + 8, y - 6 + R() * 12, x + 20, y + R() * 10 - 5], 1.2, 'rgba(10,6,18,.5)');
    }
  },
  tick(dt) {
    const p = G.p, P = World.places, b = G.boss; G.rainT = 60; G.raining = false; G.rain = 0; ChamaS.tick(dt, p, P, b);
    if (G.mode === 'play' && !b && World.waterAt(p.x, p.y) > .1 && p.hp > 0) { const r = this.rio(p.x / T, p.y / T)[1]; if ((this.rt = (this.rt || 0) - dt) < 0) { this.rt = .7; if (r === 'fogo') { hurt(11, p.x, p.y, { kb: 0, fire: 1 }); if (!this.av.fogo) { this.av.fogo = 1; UI.msg('The Phlegethon is a river of fire! Cross by the bridge of bones.', '#ff9a5a'); } } else if (r === 'aque' || r === 'esti') { p.slow = Math.max(p.slow, .8); if (!this.av[r]) { this.av[r] = 1; UI.msg(r === 'aque' ? 'Cold hands pull at you in the Acheron. The bridges of bones are safer.' : 'The Styx weighs like a promise.', '#9adcc8'); } } } }
    const e = this.elis(p.x / T, p.y / T) > .4; if (e && !b && p.hp > 0 && G.mode === 'play') p.hp = Math.min(p.maxhp, p.hp + dt * 1.2);
    if ((this.sp = (this.sp || 2) - dt) > 0 || b || Grecia.cena) return; this.sp = .9; if (G.ents.filter(e => !e.minion && !e.camp).length >= Feras3.teto()) return;
    for (let i = 0; i < 10; i++) {
      const a = rnd(0, TAU), r = rnd(760, 1000), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (x < 420 || y < 420 || x > WS - 420 || y > WS - 420) continue; const tx = x / T, ty = y / T; if (this.pedra(x, y) > -1.2 || World.waterAt(x, y) > -.5 || this.elis(tx, ty) > .1 || SUBT.some(k => World.near(x, y, k, 13)) || Object.keys(SPOV).some(k => World.near(x, y, k, 9)) || World.near(x, y, 'entrada', 13)) continue;
      const q = Math.random(), t = this.brasa(tx, ty) > .5 ? q < .6 ? 'espartog2' : 'cobrag' : this.frio(tx, ty) > .5 ? q < .7 ? 'espectrog' : 'harpiag' : q < .5 ? 'espectrog' : q < .8 ? 'espartog2' : 'harpiag', n = Math.random() < .35 ? 2 : 1; for (let j = 0; j < n; j++) mk(t, x + rnd(-60, 60) * (n > 1), y + rnd(-50, 50) * (n > 1)); break;
    }
  },
  som() { const p = G.p, x = p.x / T, y = p.y / T; return this.elis(x, y) > .4 ? 'olimpo' : hyp(x - 110, y - 62) < 26 || y < 40 || this.brasa(x, y) > .5 ? 'tartaro' : 'asfodelo'; },
  luzes(g, x0, y0, vw, vh) { // almas no ar, brasas, geada e a névoa dos rios
    const p = G.p, P = World.places; if (!p) return; const x = p.x / T, y = p.y / T, fo = this.liso('brasa', x, y), ge = this.liso('frio', x, y) * (1 - fo), el = this.liso('elis', x, y), hq = Gfx.hq; g.save(); g.setTransform(G.z, 0, 0, G.z, -x0 * G.z, -y0 * G.z);
    for (let i = 0; i < (hq ? 7 : 3); i++) { const u = (hash2(i, 1, 81) + G.t * (.01 + i * .002)) % 1; Esc.brilho(g, x0 - 200 + u * (vw + 400), y0 + hash2(i, 2, 81) * vh, 230, fo > .5 ? '200,70,30' : ge > .5 ? '150,200,240' : el > .5 ? '255,230,170' : '96,150,140', .15); }
    g.save(); g.globalCompositeOperation = 'lighter'; const N = hq ? 16 : 7; for (let i = 0; i < N; i++) { const z = .5 + hash2(i, 3, 82), X = ((hash2(i, 1, 82) * 2000 + Math.sin(G.t * .4 + i) * 60 - x0 * .4) % (vw + 80) + vw + 80) % (vw + 80) - 40, Y = ((hash2(i, 2, 82) * 2000 - G.t * 26 * z - y0 * .4) % (vh + 80) + vh + 80) % (vh + 80) - 40, a = .5 + .5 * Math.sin(G.t * 1.3 + i * 2), c = fo > .5 ? '255,140,50' : ge > .5 ? '190,230,255' : el > .5 ? '255,236,160' : '110,255,215'; Esc.brilho(g, x0 + X, y0 + Y, 13 * z, c, .5 * a); } g.restore();
    if (fo > .05) vaga(g, x0, y0, vw, vh, hq ? 26 : 10, fo * .8, '255,140,50', 3, 34); if (ge > .05) vaga(g, x0, y0, vw, vh, hq ? 30 : 12, ge * .7, '230,244,255', 2.4, 20);
    for (const k in CLIMAS) { const d = hyp(p.x - P[k].x, p.y - P[k].y) / T, q = smooth(22, 12, d); if (q > .02) { g.save(); CLIMAS[k](g, x0, y0, vw, vh, q); g.restore(); } } g.restore();
  },
  entra() {
    if (G.boss || Grecia.cena) return; G.opened.sb_casa = { x: G.home.x, y: G.home.y }; Hist.travel('submundo', true); G.p.inv_t = 1.5; Som.play('portal'); UI.fade('The Underworld');
    if (!G.opened.sub_veio) { G.opened.sub_veio = 1; gainXP(80); save(); setTimeout(() => { if (Submundo.em()) UI.bossIntro({ n: 'The Underworld', sub: 'Five rivers, eight guardians and no hurry' }); }, 900); }
  },
  sai() { if (G.boss) return UI.msg('You can\'t leave in the middle of a fight.', '#ffb14a'); Hist.travel('grecia', true); Som.play('portal'); UI.fade('Back to the light'); }
};
// ---------- encaixes no resto do jogo ----------
{ const tr = Hist.travel; Hist.travel = function (map, ...a) { const de = World.map, c = G.opened.sb_casa; tr.call(this, map, ...a); Submundo.av = {}; if (map === 'submundo') Aves.L = []; if (de === 'submundo' && map === 'grecia') { const q = World.places.hades; G.p.x = G.cam.x = q.x; G.p.y = G.cam.y = q.y - 5.6 * T; if (c && c.x) G.home = { x: c.x, y: c.y, map }; save(); } }; }
{ const s = spawnTick; spawnTick = function (dt) { if (!Submundo.em()) return s(dt); if (Outro.cena) return; Submundo.tick(dt); if (!G.boss && !Grecia.cena && G.ents.some(e => e.deE)) G.ents = G.ents.filter(e => !e.deE); }; const d = detail; detail = function (g, x, y) { Submundo.em() ? Submundo.detalhe(g, x, y) : d(g, x, y); }; const b = World.bare; World.bare = function (x, y) { return this.map === 'submundo' || b.call(this, x, y); }; }
{ const l = Ev.luzes; Ev.luzes = function (g, ...a) { if (Submundo.em() && G.mode !== 'title') Submundo.luzes(g, ...a); l.call(this, g, ...a); }; const v = Gfx.vida; Gfx.vida = function (g, ...a) { if (!Submundo.em()) return v.call(this, g, ...a); const p = G.p; if (p && !p.boat && World.waterAt(p.x, p.y) > .1) { g.lineWidth = 1.6; for (let i = 0; i < 3; i++) { const k = (G.t * .8 + i / 3) % 1; g.strokeStyle = 'rgba(190,255,236,' + (1 - k) * .5 + ')'; g.beginPath(); g.ellipse(p.x, p.y + (p.deep ? 6 : 1), 12 + k * 34, 5 + k * 14, 0, 0, TAU); g.stroke(); } } }; const m = drawAmbient; drawAmbient = function (g, ...a) { if (!Submundo.em()) m(g, ...a); }; }
{ const p = Aves.pousa; Aves.pousa = function (...a) { if (!Submundo.em()) p.apply(this, a); }; const b = Aves.bando; Aves.bando = function (...a) { if (!Submundo.em()) b.apply(this, a); }; const t = Som.tick; Som.tick = function (dt, n, w, r, b) { if (G.mode === 'play' && Submundo.em()) { r = 0; this.next = 2; if (this.ctx && (this.vs = (this.vs || 3) - dt) < 0) { this.vs = rnd(4, 9); this.noise(rnd(90, 200), 3.6, .1); if (Math.random() < .4) { this.tone(rnd(280, 360), rnd(150, 200), 1.8, .022); } if (Math.random() < .3) setTimeout(() => this.tone(1200, 700, .12, .02), 900); } } t.call(this, dt, n, w, r, b); }; }
{ const pl = place; place = function (x, y) { if (Submundo.em() && Submundo.pedra(x, y) > -.4) { G.placing = null; return UI.msg('There\'s only rock here.', '#ffb14a'); } pl(x, y); };
  const it = interact; interact = function () { const b = Submundo.em() && target(); if (b && b.water) { const r = Submundo.rio(G.p.x / T, G.p.y / T)[1]; if (r !== 'tant' && r !== 'gelo') { const p = G.p; if (p.wcd > G.t) return; p.wcd = G.t + 1; if (r === 'fogo') return UI.msg('It\'s fire. You can\'t drink fire.', '#ff9a5a'); if (r === 'lete') { p.sede = 100; Som.play('drink'); G.zones.length || 1; return UI.msg(pick(['The Lethe erases memories. What did you come here to do again?', 'The sweet water of forgetting. What you were going to do no longer seems so urgent.', 'You forgot a bad dream. You won\'t miss it.']), '#dfe8ff'); } p.sede = Math.max(0, p.sede - 4); return UI.msg('Water of the dead. It tastes of coins. Drink from the Lethe or from the fountain of Elysium.', '#9adcc8'); } } it(); }; }
{ const g0 = Hist.goal; Hist.goal = function () {
  if (!Submundo.em()) return g0.call(this); const P = World.places, p = G.p; if (Grecia.cena && P[Grecia.cena]) return { k: Grecia.cena, p: P[Grecia.cena], t: 'Someone is coming...' };
  if (!G.opened.sub_perse && !has('hades')) return { k: 'elisio', p: P.elisio, t: 'Cross the Acheron and talk to Persephone in Elysium' };
  if (!has('hades')) return { k: 'hades', p: P.hades, t: World.near(p.x, p.y, 'hades', 13) ? ChamaS.dica.hades : 'Face Hades in the palace, beyond the Styx. The other guardians make you stronger (' + Submundo.n() + ' of 6)' };
  if (has('tifao')) return { k: 'saida', p: P.saida, t: 'The Underworld is at peace. The stairway leads back to Greece' }; if (Submundo.seis()) return { k: 'tifao', p: P.tifao, t: World.near(p.x, p.y, 'tifao', 13) ? ChamaS.dica.tifao : 'Tartarus opened behind the palace. Face Typhon' };
  const k = SUBB.filter(k => !has(k)).reduce((a, b) => hyp(P[b].x - p.x, P[b].y - p.y) < hyp(P[a].x - p.x, P[a].y - p.y) - 300 ? b : a); return { k, p: P[k], t: World.near(p.x, p.y, k, 13) ? ChamaS.dica[k] : 'Beat ' + LEGENDS[k].n + ' (' + Submundo.n() + ' of 6 guardians)' };
}; const mk0 = UI.marks; UI.marks = function () {
  const a0 = mk0.call(this); if (!Submundo.em()) { if (Grecia.em() && Santu.aberto('hades') && World.places.hades) a0.push(['portasub', { x: World.places.hades.x, y: World.places.hades.y - 8 * T }, '#7affd8', 'Gate of the Underworld']); return a0; }
  const P = World.places, a = [['saida', P.saida, '#ffe28a', 'Stairway to Greece'], ['elisio', P.elisio, '#c8ffb0', 'Elysian Fields, Persephone\'s home'], ['asfodelos', P.asfodelos, '#d8e0d8', 'Asphodel Fields']]; if (G.home.map === 'submundo' && hyp(G.home.x - P.entrada.x, G.home.y - P.entrada.y) > 500) a.push(['rede', G.home, '#ff8f6a', 'Your bed']);
  for (const [k, n] of [['orfeu', 'Orpheus\'s stone'], ['tantalo', 'Tantalus\'s lake'], ['danaides', 'The jar of the Danaids'], ['sisifo', 'Sisyphus\'s hill'], ['aquiles', 'Achilles\'s tent'], ['estige', 'The bank of the Styx']]) a.push([k, P[k], '#a8c8ff', n]); for (const k of SUBT) a.push(has(k) ? [k, P[k], '#c8a8ff', LEGENDS[k].n] : [k, P[k], '', LEGENDS[k].n, PREMIO[k]]); return a;
}; const mp = UI.map; UI.map = function () { mp.call(this); if (Submundo.em()) { $('#mapa h2').textContent = 'Map of the Underworld'; $('.leg').textContent = 'The icons mark the guardians. Purple: guardian defeated. Blue: famous souls.'; } };
  const di = UI.diary; UI.diary = function () { di.call(this); if (G.opened.sub_veio) $('#dHist').innerHTML += '<h3>The realm beneath Greece</h3><p>' + (has('tifao') ? 'Typhon went back to sleep under the mountain. Souls cross in peace, and Cerberus got a new bone.' : 'When the glass of time cracked, the guardians of the Underworld lost count of the dead and closed the roads. In the depths of Tartarus, Typhon began to stir. ' + Submundo.n() + ' of 6 guardians defeated' + (has('hades') ? ', and Hades is free.' : '. Hades waits in the palace.')) + '</p>'; }; }
