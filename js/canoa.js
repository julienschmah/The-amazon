'use strict';
// Os barcos do herói: canoa de tronco na mata, papiro no Egito, jangada na Grécia e faering no Norte.
// Cada casco é um modelo em três dimensões, pintado ponto a ponto em 40 direções e guardado. O herói fica entre
// o casco inteiro e a borda da frente, então a borda cobre as pernas e ele aparece dentro do barco, remando.
const Canoa = {
  N: 40, K: .616, C: .788, L: { mata: 76, egito: 80, grecia: 66, norte: 78, piratas: 72 }, B: { mata: 19, egito: 18, grecia: 23, norte: 19, piratas: 21 }, F: {}, st: new WeakMap(), so: 0,
  // ponto do barco (a: para a proa, s: para o lado, z: para cima) na tela, a partir do centro
  pr(h, a, s, z) { const c = Math.cos(h), q = Math.sin(h); return [a * c - s * q, (a * q + s * c) * this.K - z * this.C]; },
  // ---------- modelos ----------
  casco(L, B, alt, fundo, dentro, piso, cor, corD, corB, o = {}) {
    const b = u => B * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), o.e || 2.7)), .82), bi = u => Math.max(0, b(u / dentro) * .86 - .4) * (Math.abs(u) < dentro ? 1 : 0), X = u => u * L * (o.arco ? 1 - .05 * Math.pow(Math.abs(u), 6) : 1), sg = v => v < 0 ? -1 : 1, P = [];
    P.push({ n: 90, m: 22, u: [-1, 1], v: [-1, 1], fora: 1, cor, p(u, v) { const a = v * Math.PI / 2, g = alt(u), k = fundo(u); return [X(u), b(u) * sg(v) * Math.pow(Math.abs(Math.sin(a)), .8), g - (g - k) * Math.pow(Math.max(0, Math.cos(a)), .75)]; } });
    P.push({ n: 70, m: 18, u: [-dentro, dentro], v: [-1, 1], oco: alt, cor: corD, p(u, v) { const a = v * Math.PI / 2, g = alt(u), k = Math.min(g - .5, piso + Math.pow(Math.abs(u / dentro), 4) * (g - piso) * .8); return [X(u), bi(u) * sg(v) * Math.pow(Math.abs(Math.sin(a)), .65), g - (g - k) * Math.pow(Math.max(0, Math.cos(a)), .55)]; } });
    for (const s of [-1, 1]) P.push({ n: 90, m: 4, u: [-1, 1], v: [0, 1], fora: 1, cor: corB, p(u, v) { return [X(u), s * lerp(b(u) + (o.aba || .5), bi(u), v), alt(u) + Math.sin(v * Math.PI) * (o.rolo || .9)]; } });
    return P;
  },
  tubo(A, B, r, cor, o = {}) { const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = hyp(...d), e = d.map(q => q / l), up = Math.abs(e[2]) > .9 ? [1, 0, 0] : [0, 0, 1], n = [e[1] * up[2] - e[2] * up[1], e[2] * up[0] - e[0] * up[2], e[0] * up[1] - e[1] * up[0]], nl = hyp(...n), a = n.map(q => q / nl), b = [e[1] * a[2] - e[2] * a[1], e[2] * a[0] - e[0] * a[2], e[0] * a[1] - e[1] * a[0]]; return Object.assign({ n: Math.max(4, l / 3 | 0), m: 10, u: [-.02, 1.02], v: [0, 1], cor, p(u, v) { const t = v * TAU, k = clamp(u, 0, 1), R = u < 0 || u > 1 ? 0 : r, c = Math.cos(t) * R, s = Math.sin(t) * R; return [A[0] + d[0] * k + a[0] * c + b[0] * s, A[1] + d[1] * k + a[1] * c + b[1] * s, A[2] + d[2] * k + a[2] * c + b[2] * s]; } }, o); },
  bola(x, y, z, a, b, c, cor, o = {}) { return Object.assign({ n: 12, m: 16, u: [0, 1], v: [0, 1], cor, p(u, v) { const f = u * Math.PI, t = v * TAU; return [x + Math.sin(f) * Math.cos(t) * a, y + Math.sin(f) * Math.sin(t) * b, z + Math.cos(f) * c]; } }, o); },
  M: {
    mata() { // tronco escavado a fogo, com faixa de grafismo vermelho e preto
      const mad = (a, b) => (u, v, x, y, z) => { const n = noise(x * .09, v * 13, 3) * .65 + noise(x * .34, v * 34, 5) * .35, k = noise(x * .05, v * 3, 9); return [lerp(a[0], b[0], n) * (.86 + k * .28), lerp(a[1], b[1], n) * (.86 + k * .28), lerp(a[2], b[2], n) * (.86 + k * .28)]; }, fora = mad([82, 46, 24], [158, 98, 54]), den = mad([112, 68, 36], [196, 136, 80]), bor = mad([150, 96, 52], [226, 170, 108]);
      const alt = u => 14 + 10 * Math.pow(Math.abs(u), 3.4), P = Canoa.casco(76, 19, alt, u => -7 + 20 * Math.pow(Math.abs(u), 5), .86, 2.4, (u, v, x, y, z) => { const t = alt(u) - z; if (Math.abs(u) < .84 && t > 1.6 && t < 10.4) { if (t < 2.6 || t > 9.4) return [34, 20, 16]; const q = ((x / 9) % 1 + 1) % 1, w = (t - 2.6) / 6.8, zg = Math.abs(q * 2 - 1); return Math.abs(zg - w) < .2 ? [240, 214, 160] : zg > w ? [178, 40, 26] : [44, 24, 18]; } return fora(u, v, x, y, z); }, den, bor, { rolo: 1.2 });
      const fibra = (u, v) => { const q = (Math.floor(u * 9) + Math.floor(v * 14)) % 2; return q ? [214, 176, 104] : [150, 108, 54]; };
      P.push(Canoa.tubo([-32, -17, 9.4], [-32, 17, 9.4], 2, bor), Canoa.tubo([35, -16, 9.8], [35, 16, 9.8], 2, bor), Canoa.bola(-46, 0, 8, 8.4, 7.4, 6.4, fibra), Canoa.bola(-46, 0, 13, 6.4, 5.6, 1.8, () => [92, 60, 30]), Canoa.bola(46, 1, 6.4, 5, 5, 4, (u, v, x, y, z) => z > 8.4 ? [226, 196, 140] : [96, 48, 24]));
      return P;
    },
    egito() { // feixes de papiro amarrados, com as pontas para o alto
      const pap = (a, b) => (u, v, x, y, z) => { const c = ((x / 10.5) % 1 + 1) % 1; if (c < .17) return c < .03 || c > .14 ? [96, 62, 30] : [188, 128, 66]; const f = Math.abs(Math.sin(v * 21)), n = noise(x * .12, v * 24, 4); return a.map((q, i) => lerp(q, b[i], f * .6 + n * .4)); }, fora = pap([128, 116, 48], [226, 200, 112]), den = pap([150, 128, 60], [236, 212, 130]), alt = u => 11 + 27 * Math.pow(Math.abs(u), 3.6) * (u < 0 ? 1.12 : .95);
      const P = Canoa.casco(80, 18, alt, u => -6 + 33 * Math.pow(Math.abs(u), 3.8), .8, 3, fora, den, pap([170, 146, 66], [248, 226, 146]), { rolo: 3, aba: 1.8, e: 2.3, arco: 1 });
      const lot = () => [58, 132, 176]; for (const s of [-1, 1]) { const x = s * 76, z = alt(s) - 1; P.push(Canoa.tubo([x, 0, z - 2], [x + s * 2, 0, z + 8], 2.6, (u) => u > .5 ? lot() : [214, 170, 64], { fora: 1 }), Canoa.bola(x + s * 2.4, 0, z + 9, 4.2, 4.2, 3, lot, { fora: 1 })); }
      P.push(Canoa.bola(-40, 0, 9, 6, 6, 8, (u, v, x, y, z) => Math.abs(z - 11) < 1 ? [40, 92, 150] : [186, 104, 62]), Canoa.bola(-40, 0, 17.4, 3.2, 3.2, 1.6, () => [90, 44, 26])); return P;
    },
    grecia() { // jangada de Odisseu: troncos amarrados e uma mureta de vime contra as ondas
      const P = [], tr = i => (u, v, x, y, z) => { if (u < .012 || u > .988) return [222, 184, 124]; const c = Math.abs(Math.abs(x) - 36) < 3.4; if (c) return (Math.floor(x * 1.2) % 2) ? [214, 186, 128] : [150, 116, 66]; const n = noise(x * .08 + i * 7, v * 12, 3) * .7 + noise(x * .4, v * 30, i) * .3; return [lerp(104, 184, n), lerp(74, 142, n), lerp(46, 92, n)]; };
      for (let i = 0; i < 6; i++) { const y = -19 + i * 7.6, d = [0, 5, 8, 7, 4, -1][i]; P.push(Canoa.tubo([-58 - d, y, 1], [58 + d, y, 1], 4.4, tr(i), { m: 14, fora: 1, baixo: 1 })); }
      const vime = (u, v, x, y, z) => { const c = Math.floor((x + y) / 4), l = Math.floor(z / 1.7), q = (c + l) % 2, m = ((x + y) / 4 % 1 + 1) % 1; return m < .14 ? [84, 54, 28] : q ? [206, 162, 96] : [148, 104, 56]; };
      for (const s of [-1, 1]) { P.push({ n: 40, m: 4, u: [-44, 44], v: [0, 1], cor: vime, fora: 1, p: (u, v) => [u, s * (20 + v * 1.4), 3 + v * 10] }, Canoa.tubo([-45, s * 21.4, 13.4], [45, s * 21.4, 13.4], 1.7, () => [176, 128, 74], { fora: 1 })); for (const x of [-45, -15, 15, 45]) P.push(Canoa.tubo([x, s * 21, 2], [x, s * 21, 16], 1.7, () => [128, 86, 48], { fora: 1 })); }
      for (const x of [-48, 48]) P.push(Canoa.tubo([x, -21, 6], [x, 21, 6], 2.2, () => [138, 98, 56])); P.push(Canoa.bola(-34, 2, 11, 6, 6, 8.4, (u, v, x, y, z) => Math.abs(z - 12) < 2 ? [34, 24, 22] : [204, 108, 58]), Canoa.tubo([-34, 2, 17], [-34, 2, 22], 2, () => [204, 108, 58])); return P;
    },
    norte() { // faering: tábuas sobrepostas, pregos de ferro e pontas em espiral
      const tab = (a, b) => (u, v, x, y, z) => { const w = Math.abs(v) * 4.6, l = w % 1; if (l < .13) return [40, 26, 18]; if (l < .3 && ((x / 8) % 1 + 1) % 1 < .16) return [176, 176, 180]; const n = noise(x * .08, v * 18, 3) * .7 + noise(x * .4, v * 40, 6) * .3; return a.map((q, i) => lerp(q, b[i], n) * (.84 + l * .3)); }, alt = u => 12 + 20 * Math.pow(Math.abs(u), 4), B = tab([146, 92, 48], [214, 156, 92]);
      const P = Canoa.casco(78, 19, alt, u => -7 + 30 * Math.pow(Math.abs(u), 5), .9, 2.4, tab([86, 50, 28], [156, 98, 54]), tab([108, 70, 40], [182, 128, 76]), (u, v, x) => ((x / 13) % 1 + 1) % 1 < .3 ? [184, 52, 36] : B(u, 0, x, 0, 0), { rolo: 1.3, e: 2.4 });
      for (const s of [-1, 1]) P.push({ n: 34, m: 8, u: [0, 1], v: [0, 1], fora: 1, cor: u => u > .3 && Math.floor(u * 16) % 3 === 0 ? [222, 172, 74] : [122, 74, 40], p(u, v) { const t = u * 5.6, r = 7.4 * (1 - u * .72), w = 2.4 * (1 - u * .5), cx = s * 70, cz = 40, a = t - .5, q = v * TAU, R = r + Math.cos(q) * w; return [cx + s * Math.cos(a) * R, Math.sin(q) * w, cz + Math.sin(a) * R]; } });
      P.push(Canoa.tubo([-32, -17, 9], [-32, 17, 9], 2.2, B), Canoa.tubo([34, -16, 9.6], [34, 16, 9.6], 2.2, B)); for (const s of [-1, 1]) P.push(Canoa.tubo([-24, s * 11, 7], [50, s * 9, 12], 1.3, () => [196, 148, 92])); P.push(Canoa.bola(-46, 0, 8, 8, 7, 6, (u, v, x) => noise(x * .5, v * 20, 2) > .5 ? [150, 142, 136] : [104, 96, 92])); return P;
    },
    piratas() { // saveiro: casco pintado, mastro na proa e a vela de estai cheia de vento
      const tab = (a, b) => (u, v, x) => { const w = Math.abs(v) * 5.4, l = w % 1; if (l < .11) return [44, 30, 20]; const n = noise(x * .07, v * 16, 9) * .7 + noise(x * .4, v * 38, 4) * .3; return a.map((q, i) => lerp(q, b[i], n) * (.86 + l * .26)); }, alt = u => 13 + 9 * Math.pow(Math.abs(u), 3) + (u > 0 ? 6 * u * u * u : 0), B = tab([150, 100, 56], [222, 168, 104]);
      const pin = (u, v, x, y, z) => { const k = Math.abs(v) < .5 ? [38, 132, 142] : [240, 226, 190], n = noise(x * .12, v * 20, 5); return n > .74 ? [150, 104, 64] : k.map(q => q * (.8 + n * .26)); };
      const P = Canoa.casco(72, 21, alt, u => -7 + 16 * Math.pow(Math.abs(u), 5), .82, 2.6, pin, tab([112, 76, 46], [188, 138, 84]), (u, v, x) => ((x / 16) % 1 + 1) % 1 < .5 ? [206, 60, 40] : [240, 214, 150], { rolo: 1.5, e: 2.6 });
      P.push(Canoa.tubo([30, 0, 2], [30, 0, 92], 2, B, { fora: 1 }), Canoa.tubo([66, 0, 24], [92, 0, 36], 1.6, B, { fora: 1 }), Canoa.tubo([30, 0, 91], [91, 0, 36], .6, () => [214, 196, 150], { fora: 1 }));
      P.push({ n: 26, m: 18, u: [0, 1], v: [0, 1], fora: 1, cor: (u, v) => { const l = (v * 7) % 1; return l < .1 ? [196, 172, 130] : Math.abs(v - .42) < .1 ? [206, 60, 40] : [244, 234, 208].map(q => q * (.86 + .14 * noise(u * 9, v * 9, 3))); }, p(u, v) { const z0 = 26 + v * 60, x1 = lerp(88, 33, v), x = lerp(32, x1, u); return [x, Math.sin(u * Math.PI) * 11 * (1 - v * .8), z0 + u * (1 - v) * 8]; } });
      P.push(Canoa.tubo([-30, -18, 9], [-30, 18, 9], 2.2, B), Canoa.bola(-46, 0, 8, 9, 7, 6, (u, v, x) => noise(x * .4, v * 22, 6) > .5 ? [214, 190, 140] : [160, 132, 88]), Canoa.tubo([-14, 13, 3], [-14, 13, 14], 5, (u, v, x, y, z) => Math.abs(z - 6) < 1 || Math.abs(z - 12) < 1 ? [60, 60, 66] : [138, 88, 48])); return P;
    }
  },
  // ---------- pintura ponto a ponto ----------
  conta(tipo, i, S) {
    const h = i / this.N * TAU, K = this.K, C = this.C, ch = Math.cos(h), sh = Math.sin(h), W = Math.ceil(204 * S), H = Math.ceil(170 * S), ox = 102 * S, oy = 104 * S, zb = new Float32Array(W * H).fill(-1e9), zr = new Float32Array(W * H).fill(-1e9), d = new Uint8ClampedArray(W * H * 4), e = new Uint8ClampedArray(W * H * 4), r = new Uint8ClampedArray(W * H * 4);
    // luz do alto, à esquerda, igual à do resto do jogo
    const lx = -.48, ly = .58 * C - .66 * K, lz = .66 * C + .58 * K, hx = -.27, hy = .89 * C - .37 * K, hz = .37 * C + .89 * K; let bx = W, by = H, cx = 0, cy = 0; const mod = this.mod || (this.mod = {}), P = mod[tipo] || (mod[tipo] = this.M[tipo]());
    for (const p of P) {
      const n = p.n, m = p.m, V = [], du = (p.u[1] - p.u[0]) / n, dv = (p.v[1] - p.v[0]) / m;
      for (let a = 0; a <= n; a++) for (let b = 0; b <= m; b++) { const u = p.u[0] + du * a, v = p.v[0] + dv * b, q = p.p(u, v); V.push([q[0], q[1], q[2], u, v, q[0] * ch - q[1] * sh, q[0] * sh + q[1] * ch, 0, 0, 0]); }
      const at = (a, b) => V[clamp(a, 0, n) * (m + 1) + clamp(b, 0, m)];
      for (let a = 0; a <= n; a++) for (let b = 0; b <= m; b++) { const q = at(a, b), A = at(a + 1, b), B = at(a - 1, b), D = at(a, b + 1), E = at(a, b - 1), x1 = A[5] - B[5], y1 = A[6] - B[6], z1 = A[2] - B[2], x2 = D[5] - E[5], y2 = D[6] - E[6], z2 = D[2] - E[2]; let nx = y1 * z2 - z1 * y2, ny = z1 * x2 - x1 * z2, nz = x1 * y2 - y1 * x2; const l = hyp(nx, ny, nz) || 1; q[7] = nx / l; q[8] = ny / l; q[9] = nz / l; }
      const tri = (A, B, D) => {
        for (let R = 0; R < 2; R++) { if (R && !p.fora) return; const Z = R ? -C : C, x0 = ox + A[5] * S, y0 = oy + (A[6] * K - A[2] * Z) * S, x1 = ox + B[5] * S, y1 = oy + (B[6] * K - B[2] * Z) * S, x2 = ox + D[5] * S, y2 = oy + (D[6] * K - D[2] * Z) * S, ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (Math.abs(ar) < 1e-6) continue;
          const X0 = Math.max(0, Math.floor(Math.min(x0, x1, x2))), X1 = Math.min(W - 1, Math.ceil(Math.max(x0, x1, x2))), Y0 = Math.max(0, Math.floor(Math.min(y0, y1, y2))), Y1 = Math.min(H - 1, Math.ceil(Math.max(y0, y1, y2)));
          for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
            const w1 = ((x + .5 - x0) * (y2 - y0) - (x2 - x0) * (y + .5 - y0)) / ar, w2 = ((x1 - x0) * (y + .5 - y0) - (x + .5 - x0) * (y1 - y0)) / ar, w0 = 1 - w1 - w2; if (w0 < -.002 || w1 < -.002 || w2 < -.002) continue; const I = k => A[k] * w0 + B[k] * w1 + D[k] * w2, z = I(2); if (z < -1.6) continue; const Y = I(6), dp = Y * C + z * (R ? -K : K), o = y * W + x, zz = R ? zr : zb; if (dp <= zz[o]) continue; zz[o] = dp;
            const c = p.cor(I(3), I(4), I(0), I(1), z), j = o * 4; if (R) { r[j] = c[0] * .62; r[j + 1] = c[1] * .64; r[j + 2] = c[2] * .72; r[j + 3] = 255 * smooth(46, 0, z); continue; }
            let nx = I(7), ny = I(8), nz = I(9); const s = ny * C + nz * K < 0 ? -1 : 1, l = s / (hyp(nx, ny, nz) || 1); nx *= l; ny *= l; nz *= l; const df = Math.max(0, nx * lx + ny * ly + nz * lz), sp = Math.pow(Math.max(0, nx * hx + ny * hy + nz * hz), 26) * 46, ri = Math.max(0, nx * .8 + ny * .3) * .26; let k = .4 + nz * .1 + df * .92; if (p.oco) k *= lerp(.5, 1, smooth(10, 0, p.oco(I(3)) - z)); const wet = p.fora ? smooth(4.4, .6, z) : 0; k *= 1 - wet * .42;
            d[j] = c[0] * k + sp + 255 * ri * .5; d[j + 1] = c[1] * k + sp * .95 + 214 * ri * .5 + wet * 5; d[j + 2] = c[2] * k + sp * .85 + 160 * ri * .5 + wet * 9; d[j + 3] = 255 * smooth(-1.6, .4, z);
            const F = p.fora && Y > 3 && !(p.baixo && z > 3.4); e[j + 3] = F ? d[j + 3] : 0; if (F) { e[j] = d[j]; e[j + 1] = d[j + 1]; e[j + 2] = d[j + 2]; } if (x < bx) bx = x; if (x > cx) cx = x; if (y < by) by = y; if (y > cy) cy = y;
          } }
      };
      for (let a = 0; a < n; a++) for (let b = 0; b < m; b++) { const A = at(a, b), B = at(a + 1, b), D = at(a, b + 1), E = at(a + 1, b + 1); tri(A, B, D); tri(B, E, D); }
    }
    const corta = (I, x, y, X, Y) => { const w = X - x, q = new Uint8ClampedArray(w * (Y - y) * 4); for (let j = y; j < Y; j++) q.set(I.subarray((j * W + x) * 4, (j * W + X) * 4), (j - y) * w * 4); return { d: q, W: w, H: Y - y, x: (x - ox) / S, y: (y - oy) / S, w: w / S, h: (Y - y) / S }; };
    return { t: corta(d, bx, by, cx + 1, cy + 1), f: corta(e, bx, by, cx + 1, cy + 1), r: corta(r, bx, Math.max(0, oy - 34 * S | 0), cx + 1, H) };
  },
  // vira figura: o reflexo é guardado com metade da nitidez
  figura(o) { const f = (q, k) => { const c = mkCanvas(q.W, q.H); c.getContext('2d').putImageData(new ImageData(q.d, q.W, q.H), 0, 0); if (k) { const m = mkCanvas(q.W / 2, q.H / 2); m.getContext('2d').drawImage(c, 0, 0, m.width, m.height); q.c = m; } else q.c = c; q.d = null; return q; }; return { t: f(o.t), f: f(o.f), r: f(o.r, 1) }; },
  nit: () => touch.on ? 2.3 : 2.8,
  pinta(tipo, i) { return this.figura(this.conta(tipo, i, this.nit())); },
  // as 40 direções são pintadas por fora do jogo, em outro processo do navegador, para não travar a tela
  prepara(tipo) {
    if (this.fila[tipo]) return; this.fila[tipo] = 1; if (this.W === undefined) try {
      const c = ['hash2', 'noise'].map(k => ({ hash2, noise })[k].toString()).join('\n') + '\nconst TAU = Math.PI * 2, hyp = Math.hypot, clamp = ' + clamp + ', lerp = ' + lerp + ', smooth = ' + smooth + ';\nconst Canoa = { N: ' + this.N + ', K: ' + this.K + ', C: ' + this.C + ', M: { ' + Object.values(this.M).join(',\n') + ' },\n' + [this.casco, this.tubo, this.bola, this.conta].join(',\n') + ' };\nonmessage = e => { const [t, S] = e.data; for (let i = 0; i < Canoa.N; i++) { const o = Canoa.conta(t, i, S); postMessage([t, i, o], [o.t.d.buffer, o.f.d.buffer, o.r.d.buffer]); } };';
      const u = URL.createObjectURL(new Blob([c], { type: 'text/javascript' })); this.W = new Worker(u); this.W.onmessage = e => { const [t, i, o] = e.data, F = this.F[t] || (this.F[t] = []); if (!F[i]) F[i] = this.figura(o); }; this.W.onerror = () => { this.W = null; };
    } catch (e) { this.W = null; } if (this.W) this.W.postMessage([tipo, this.nit()]);
  },
  fila: {},
  tipo: () => { const e = EPOCA(); return e === 'egito' || e === 'grecia' || e === 'norte' || e === 'piratas' ? e : 'mata'; },
  // enquanto o casco certo não fica pronto, usa o vizinho mais perto; sem o outro processo, pinta no máximo um a cada décimo de segundo
  fig(tipo, h) { const F = this.F[tipo] || (this.F[tipo] = []), N = this.N, i = ((Math.round(h / TAU * N) % N) + N) % N; if (F[i]) return F[i]; this.prepara(tipo); if (!this.W && !(Math.abs(G.t - (this.tq || -9)) < .1)) { this.tq = G.t; return F[i] = this.pinta(tipo, i); } for (let k = 1; k <= N / 2; k++) { const q = F[(i + k) % N] || F[(i - k + N) % N]; if (q) return q; } return F[i] = this.pinta(tipo, i); },
  poe(g, q) { g.drawImage(q.c, q.x, q.y, q.w, q.h); },
  // ---------- movimento: proa, remada e rastro de cada herói ----------
  est(p) {
    let s = this.st.get(p); const novo = !s || G.t - s.t > .5 || G.t < s.t || s.m !== World.map || hyp(p.x - s.x, p.y - s.y) > 200; if (novo) { const k = Math.cos(p.aim || 0) >= 0 ? 0 : Math.PI; s = { t: G.t, m: World.map, x: p.x, y: p.y, vx: 0, vy: 0, h: k, f: k ? -1 : 1, k: 0, fi: 0, lado: k ? -1 : 1, s: k ? -1 : 1, R: [], O: [], luta: -9, ini: G.t }; this.st.set(p, s); this.anel(s, p.x, p.y, 1.8); }
    if (s.t === G.t) { if (p.swing > 0) s.luta = G.t; return s; } const dt = Math.min(.1, G.t - s.t), e = 1 - Math.exp(-9 * dt); s.vx += ((p.x - s.x) / dt - s.vx) * e; s.vy += ((p.y - s.y) / dt - s.vy) * e; s.t = G.t; s.x = p.x; s.y = p.y; const v = hyp(s.vx, s.vy), anda = v > 34;
    if (anda) { const q = angDiff(s.h, Math.atan2(s.vy / this.K, s.vx)); s.h += clamp(q * (1 - Math.exp(-7 * dt)), -6 * dt, 6 * dt); s.giro = lerp(s.giro || 0, q, e); if (Math.abs(Math.cos(s.h)) > .24) s.f = Math.cos(s.h) > 0 ? 1 : -1; } else s.giro = (s.giro || 0) * (1 - e);
    s.k += ((anda ? 1 : 0) - s.k) * (1 - Math.exp(-6 * dt)); if (p.swing > 0 || p.casting > 0) s.luta = G.t; const fa = s.fi, r = G.t - s.luta < 1.1;
    if (anda || s.fi % TAU > .2) s.fi += dt * 6.4 * (anda ? clamp(v / 238, .6, 1.25) : .8); if (Math.floor((fa - Math.PI) / TAU) !== Math.floor((s.fi - Math.PI) / TAU)) { s.n = (s.n || 0) + 1; const c = Math.cos(s.h); if (Math.abs(c) > .3) s.lado = c > 0 ? 1 : -1; else if (s.n % 4 === 0) s.lado = -s.lado; } s.s += (s.lado - s.s) * (1 - Math.exp(-9 * dt));
    if (!r && s.k > .5 && Math.floor(fa / TAU) !== Math.floor(s.fi / TAU)) { const q = this.remo(s).b, x = p.x + q[0], y = p.y + q[1]; this.anel(s, x, y, .8); part(x, y, 4, '#d8f4ff', { z: 2, up: 90, size: 2.6, spd: 46 }); if (p === G.p) Som.noise(900, .16, .035, 'bandpass'); }
    const u = s.R[s.R.length - 1]; if (v > 40 && (!u || hyp(u.x - p.x, u.y - p.y) > 9)) s.R.push({ x: p.x, y: p.y, h: s.h, t: G.t, v: Math.min(1, v / 200) }); while (s.R.length && G.t - s.R[0].t > 2.3) s.R.shift(); while (s.O.length && G.t - s.O[0].t > 1.7) s.O.shift(); return s;
  },
  anel(s, x, y, r) { s.O.push({ x, y, t: G.t, r }); if (s.O.length > 14) s.O.shift(); },
  // o remo: mão de cima, pá e as pontas na tela. parado, ele descansa atravessado no colo
  remo(s) {
    const T = this.tipo(), B = this.B[T], c = Math.cos(s.fi), q = Math.sin(s.fi), l = s.s, k = s.k, up = q < 0 ? -q : 0, A = [lerp(8, 5 + c * 5, k), lerp(-14 * s.lado, l * 5, k), lerp(23, 41 - up * 3, k)], D = [lerp(17, 6 + c * 22, k), lerp(s.lado * (B + 17), l * (B + 9), k), lerp(17, -11 + up * 25, k)]; const a = this.pr(s.h, ...A), b = this.pr(s.h, ...D); return { A, D, a, b, perto: (D[1] - A[1]) * Math.cos(s.h) >= 0 };
  },
  pintaRemo(g, s) {
    const { A, D, a, b } = this.remo(s), T = this.tipo(), cor = { mata: ['#6a3e20', '#c08a50', '#b8301e'], egito: ['#7a5430', '#d0a058', '#2a6fb0'], grecia: ['#7a5a34', '#d8b478', '#2f62a8'], norte: ['#5a3a22', '#b08450', '#8a2c20'], piratas: ['#5a4028', '#c89a60', '#1f8a9a'] }[T], dx = b[0] - a[0], dy = b[1] - a[1], l = hyp(dx, dy) || 1, z = u => lerp(A[2], D[2], u), ua = D[2] < 0 ? clamp(A[2] / (A[2] - D[2]), 0, 1) : 1;
    const des = () => { g.save(); g.translate(a[0], a[1]); g.rotate(Math.atan2(dy, dx)); const w = clamp(l * .34, 8, 17), pa = 5.2; limb(g, 0, 0, l - w * .7, 0, 3.6, '#2a1810'); limb(g, 0, 0, l - w * .7, 0, 2.5, cor[0]); limb(g, 1, -.6, l - w, -.6, .9, cor[1]); limb(g, 0, -3, 0, 3, 3, cor[0]); g.fillStyle = '#2a1810'; g.beginPath(); g.moveTo(l - w - 1.4, 0); g.quadraticCurveTo(l - w * .6, -pa - 1.6, l - 2, -pa); g.quadraticCurveTo(l + 5, 0, l - 2, pa); g.quadraticCurveTo(l - w * .6, pa + 1.6, l - w - 1.4, 0); g.fill(); g.fillStyle = cor[0]; g.beginPath(); g.moveTo(l - w, 0); g.quadraticCurveTo(l - w * .6, -pa, l - 2.4, -pa + 1); g.quadraticCurveTo(l + 3.4, 0, l - 2.4, pa - 1); g.quadraticCurveTo(l - w * .6, pa, l - w, 0); g.fill(); g.fillStyle = cor[2]; g.fillRect(l - w * .42, -pa + 1.1, w * .16, pa * 2 - 2.2); limb(g, l - w * .8, -1, l - 1, -1.4, 1.1, cor[1]); g.restore(); };
    if (ua >= 1) return des(); // a parte debaixo da água fica apagada
    const x = a[0] + dx * ua, y = a[1] + dy * ua, corte = (s, al) => { g.save(); g.globalAlpha *= al; g.beginPath(); g.rect(-200, s > 0 ? y : -300, 400, 300 + (s > 0 ? 0 : y)); g.clip(); des(); g.restore(); }; if (dy > 1) { corte(-1, 1); corte(1, .3); } else des(); ell(g, x, y, 6, 2, 'rgba(230,250,255,.55)');
  },
  // o que fica na água, embaixo do casco: rastro, marola da proa, anéis e sombra
  agua(g, p) {
    const s = this.est(p), T = this.tipo(), L = this.L[T], B = this.B[T], c = World.map === 'submundo' ? '170,255,226' : '228,248,255', K = this.K; g.save(); g.lineCap = g.lineJoin = 'round';
    for (const o of s.O) { const k = (G.t - o.t) / 1.7; g.strokeStyle = 'rgba(' + c + ',' + (1 - k) * .5 + ')'; g.lineWidth = 1.7 * (1 - k * .5); for (const j of [1, .6]) { g.beginPath(); g.ellipse(o.x, o.y, (6 + k * 34) * o.r * j, (3 + k * 17) * o.r * j, 0, 0, TAU); g.stroke(); } }
    const R = s.R, n = R.length; if (n > 2) { g.lineCap = 'butt'; for (const l of [-1, 1]) for (let f = 0; f < 3; f++) { let x = null; for (let i = 0; i < n; i++) { const q = R[i], id = G.t - q.t, h = hash2(q.x | 0, q.y | 0, 7 + f), on = Math.sin(i * .9 + f * 2.1 + q.x * .02) * (1 + id * 1.6), e = this.pr(q.h, -L * .5 + (f ? 0 : 4), l * Math.max(2, B * .5 + id * (26 - f * 8) + on - f * 2), 0), y = [q.x + e[0], q.y + e[1]], k = (1 - id / 2.3) * q.v; if (x && k > .02 && (f < 1 || h > .3)) { g.strokeStyle = 'rgba(' + c + ',' + k * [.13, .42, .26][f] + ')'; g.lineWidth = [5 + id * 7, .8 + k * 2.2 * (.5 + h), .8 + k * 1.4][f]; g.beginPath(); g.moveTo(x[0], x[1]); g.lineTo(y[0], y[1]); g.stroke(); } x = y; } } g.lineCap = 'round';
      for (let i = 1; i < n; i++) { const q = R[i], id = G.t - q.t, k = Math.max(0, 1 - id / 1.3) * q.v; if (k < .03 || !(i % 2)) continue; const h = hash2(q.x | 0, q.y | 0, 5), e = this.pr(q.h, -L * .74, (h - .5) * (8 + id * 22), 0); ell(g, q.x + e[0], q.y + e[1], 3 + id * 9, 1.6 + id * 4, 'rgba(' + c + ',' + k * .2 + ')'); } }
    g.translate(p.x, p.y); const e = this.pr(s.h, 1, 0, 0), an = Math.atan2(e[1], e[0]), lg = L * hyp(e[0], e[1]), la = B * lerp(K, 1, Math.abs(Math.sin(s.h))); ell(g, 2, 5, lg * .95, la + 6, 'rgba(4,16,26,.34)', an);
    if (!Ceu.vale()) { g.save(); g.globalAlpha *= .34; this.poe(g, this.fig(T, s.h).r); g.restore(); }
    for (let i = 0; i < 2; i++) { const k = (G.t * .42 + i / 2) % 1; g.strokeStyle = 'rgba(' + c + ',' + (1 - k) * .34 * (1 - s.k * .7) + ')'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, 1, lg * .9 + 4 + k * 22, la + 2 + k * 13, an, 0, TAU); g.stroke(); }
    if (s.k > .1) for (const l of [-1, 1]) for (let i = 0; i < 2; i++) { const w = 1 + Math.sin(G.t * 9 + i * 2 + l) * .1, a = this.pr(s.h, L * .84 - i * 5, 0, 0), b = this.pr(s.h, L * .5, l * (B + 1 + i * 4) * w, 0), d = this.pr(s.h, L * .02 - i * 8, l * (B + 9 + i * 7) * w, 0); curve(g, [a[0], a[1], b[0], b[1], d[0], d[1]], 3 - i, 'rgba(' + c + ',' + (.6 - i * .26) * s.k + ')'); }
    g.restore();
  },
  balanco(s) { return [Math.sin(G.t * 1.7) * 1.1 + Math.sin(s.fi * 1) * .7 * s.k, Math.sin(G.t * 1.25) * .014 + clamp((s.giro || 0) * .05, -.05, .05)]; },
  // pernas dobradas: ajoelhado no fundo do barco, com os joelhos para a proa
  joelhos(g, s, o) { const cor = o.calca || (o.saia ? o.saia.c : TOM.heroi); for (const l of Math.cos(s.h) > 0 ? [-1, 1] : [1, -1]) { const a = this.pr(s.h, -2, l * 4, 11), b = this.pr(s.h, 15, l * 6.4, 8), d = hyp(b[0] - a[0], b[1] - a[1]); if (o.saia) limb(g, a[0], a[1], lerp(a[0], b[0], .7), lerp(a[1], b[1], .7), 11, cor[1]); Esc.poe(g, Gente.coxa(cor, 1.25), a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2, 1, clamp(d / 13, .4, 1.3)); ell(g, b[0], b[1], 4.4, 4, cor[1]); ell(g, b[0] - .8, b[1] - .9, 3.2, 2.7, cor[2]); } ell(g, 0, -9, 9.4, 5, cor[1]); ell(g, -.8, -10, 8, 3.8, cor[0]); }
};
// a figura do herói ganha espaço para o barco inteiro, e a água vai por baixo, sem contorno
{ const f = Gfx.figure; Gfx.figure = function (g, x, y, bw, up, fn, o = {}) { const p = G.p; if (fn !== drawPlayer || !p || !p.boat) return f.call(this, g, x, y, bw, up, fn, o); if (!o.tint) Canoa.agua(g, p); return f.call(this, g, x, y, 116, 125, fn, Object.assign({ baixo: 66 }, o)); }; }
// reflexo na água nova: o herói de ponta-cabeça e o casco espelhado, também para os amigos
{ const v = Ceu.espelho; Ceu.espelho = function (x0, y0, vw, vh, w, h) {
    this.barcos = (g, z) => { const eu = G.p, n = Gfx.nf; for (const p of [eu, ...(typeof Rede !== 'undefined' && Rede.on ? Rede.aqui() : [])]) { if (!p || !p.boat || p.md === 'dead' || Math.abs(p.x - x0 - vw / 2) > vw / 2 + 120 || Math.abs(p.y - y0 - vh / 2) > vh / 2 + 140) continue; const s = Canoa.est(p), y = p.y - 1; G.p = p; Canoa.so = 1; g.save(); try { g.globalAlpha = 1; g.setTransform(z, 0, 0, -.9 * z, -x0 * z, (y - y0 + y * .9) * z); drawPlayer(g); g.setTransform(z, 0, 0, z, (p.x - x0) * z, (p.y - y0) * z); Canoa.poe(g, Canoa.fig(Canoa.tipo(), s.h).r); } finally { G.p = eu; Canoa.so = 0; g.restore(); } } Gfx.nf = n; };
    return v.call(this, x0, y0, vw, vh, w, h);
  }; }
// quem já tem barco encontra os cascos prontos antes de chegar à água
{ const st = spawnTick; spawnTick = function (dt) { st(dt); const p = G.p, i = p && p.inv; if (i && (i.canoa || i.barquinho || i.jangada || i.faering || i.escaler || i.saveirop)) Canoa.prepara(Canoa.tipo()); }; }
