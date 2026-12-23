'use strict';
// Escultura: pega um desenho plano e calcula volume, luz, brilho e relevo ponto a ponto.
// Cada parte é esculpida uma vez só, guardada, e depois apenas movida e girada.
const Esc = {
  S: 2.4, cache: {},
  borra(src, W, H, r) { // média deslizante, três passadas
    let a = src, b = new Float32Array(W * H); r = Math.max(1, r | 0); const k = 1 / (r * 2 + 1);
    for (let p = 0; p < 3; p++) {
      for (let y = 0; y < H; y++) { let s = 0, o = y * W; for (let x = -r; x <= r; x++) s += x < 0 || x >= W ? 0 : a[o + x]; for (let x = 0; x < W; x++) { b[o + x] = s * k; const i = x + r + 1, j = x - r; s += (i < W ? a[o + i] : 0) - (j >= 0 ? a[o + j] : 0); } }
      if (a === src) a = new Float32Array(W * H);
      for (let x = 0; x < W; x++) { let s = 0; for (let y = -r; y <= r; y++) s += y < 0 || y >= H ? 0 : b[y * W + x]; for (let y = 0; y < H; y++) { a[y * W + x] = s * k; const i = y + r + 1, j = y - r; s += (i < H ? b[i * W + x] : 0) - (j >= 0 ? b[j * W + x] : 0); } }
    } return a;
  },
  // o: vol (inchaço), raio, bump (relevo da pintura), spec, shin, rim [r,g,b], amb
  luz(c, o = {}) {
    const W = c.width, H = c.height, q = c.getContext('2d', { willReadFrequently: true }), im = q.getImageData(0, 0, W, H), d = im.data, n = W * H, S = o.S || this.S, al = new Float32Array(n), lu = new Float32Array(n);
    for (let i = 0, k = 0; i < n; i++, k += 4) { const a = d[k + 3] / 255; al[i] = a; lu[i] = (d[k] * .35 + d[k + 1] * .5 + d[k + 2] * .15) / 255 * a; }
    const R = (o.raio || 9) * S, b1 = this.borra(al, W, H, R * .55), b2 = this.borra(al, W, H, R * .2), lb = this.borra(lu, W, H, 2.2 * S), h = new Float32Array(n), vol = (o.vol === undefined ? 1 : o.vol) * R * 1.5, bump = (o.bump === undefined ? 1 : o.bump) * S * 5;
    for (let i = 0; i < n; i++) if (al[i] > .02) { const v = clamp((b1[i] * .62 + b2[i] * .38 - .42) * 1.75, 0, 1); h[i] = Math.sqrt(v * (2 - v)) * vol + (lu[i] - lb[i]) * bump; }
    const sp = (o.spec === undefined ? .25 : o.spec) * 255, sh = o.shin || 18, rm = o.rim || [120, 170, 255], rk = o.rk === undefined ? .3 : o.rk, lx = -.48, ly = -.66, lz = .58, hx = -.27, hy = -.37, hz = .89, amb = o.amb || .44;
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
      if (al[i] < .02) continue; const xl = x > 0 && al[i - 1] > .02 ? h[i - 1] : h[i], xr = x < W - 1 && al[i + 1] > .02 ? h[i + 1] : h[i], yu = y > 0 && al[i - W] > .02 ? h[i - W] : h[i], yd = y < H - 1 && al[i + W] > .02 ? h[i + W] : h[i];
      let nx = xl - xr, ny = yu - yd, nz = 1.9; const l = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz); nx *= l; ny *= l; nz *= l;
      const df = Math.max(0, nx * lx + ny * ly + nz * lz), s = Math.pow(Math.max(0, nx * hx + ny * hy + nz * hz), sh) * sp, ceu = .5 - ny * .5, e = 1 - nz, ri = Math.max(0, nx * .7 + ny * .45) * e * rk, k = i * 4;
      d[k] = d[k] * (amb * (.78 + ceu * .18) + df * 1.04) + s + rm[0] * ri; d[k + 1] = d[k + 1] * (amb * (.8 + ceu * .22) + df * 1.0) + s * .97 + rm[1] * ri; d[k + 2] = d[k + 2] * (amb * (.96 + ceu * .28) + df * .9) + s * .88 + rm[2] * ri;
    } q.putImageData(im, 0, 0); const f = mkCanvas(W, H); f.getContext('2d').drawImage(c, 0, 0); return f;
  },
  // parte pronta: largura, altura e o ponto de giro (ax, ay) dentro dela
  peca(id, w, h, ax, ay, fn, o = {}) {
    const p = this.cache[id]; if (p) return p; const S = o.S || this.S, c = document.createElement('canvas'); c.width = Math.ceil(w * S); c.height = Math.ceil(h * S); const g = c.getContext('2d', { willReadFrequently: true }); g.scale(S, S); g.translate(ax, ay); let s = 7; for (const ch of id) s = s * 31 + ch.charCodeAt(0) | 0; fn(g, rng(s)); const r = { c: o.plano ? c : this.luz(c, o), w, h, ax, ay };
    if (o.cima) { const q = r.c.getContext('2d'); q.setTransform(S, 0, 0, S, ax * S, ay * S); o.cima(q, rng(s + 1)); } return this.cache[id] = r;
  },
  poe(g, p, x, y, rot = 0, sx = 1, sy = sx) { g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (sx !== 1 || sy !== 1) g.scale(sx, sy); g.drawImage(p.c, -p.ax, -p.ay, p.w, p.h); g.restore(); },
  // ---------- pincéis ----------
  via(g, P) { const n = P.length / 2; g.beginPath(); for (let i = 0; i <= n; i++) { const a = i % n, b = (i + 1) % n, mx = (P[a * 2] + P[b * 2]) / 2, my = (P[a * 2 + 1] + P[b * 2 + 1]) / 2; if (!i) g.moveTo(mx, my); else g.quadraticCurveTo(P[a * 2], P[a * 2 + 1], mx, my); } g.closePath(); },
  dentro(g, P, col, fn) { this.via(g, P); if (col) { g.fillStyle = col; g.fill(); } if (fn) { g.save(); this.via(g, P); g.clip(); fn(g); g.restore(); } },
  // pelos em camadas: escuro embaixo, claro em cima. ang(x, y) diz para onde o pelo cai
  pelos(g, R, P, n, len, ang, cols, w = 1.1) {
    this.via(g, P); const pa = new Path2D(); { const m = P.length / 2; for (let i = 0; i <= m; i++) { const a = i % m, b = (i + 1) % m, mx = (P[a * 2] + P[b * 2]) / 2, my = (P[a * 2 + 1] + P[b * 2 + 1]) / 2; if (!i) pa.moveTo(mx, my); else pa.quadraticCurveTo(P[a * 2], P[a * 2 + 1], mx, my); } }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < P.length; i += 2) { x0 = Math.min(x0, P[i]); x1 = Math.max(x1, P[i]); y0 = Math.min(y0, P[i + 1]); y1 = Math.max(y1, P[i + 1]); } g.save(); const T0 = g.getTransform(); g.lineCap = 'round';
    for (let i = 0; i < n; i++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0); if (!g.isPointInPath(pa, T0.a * x + T0.c * y + T0.e, T0.b * x + T0.d * y + T0.f)) continue; const a = ang(x, y) + (R() - .5) * .7, l = len * (.6 + R() * .7), c = cols[Math.min(cols.length - 1, i / n * cols.length + R() * .9 | 0)], cx = x + Math.cos(a + .3) * l * .5, cy = y + Math.sin(a + .3) * l * .5; g.strokeStyle = c; g.lineWidth = w * (.7 + R() * .6); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(cx, cy, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } g.restore();
  },
  // escamas em fileiras, cada uma com sombra na base
  escamas(g, R, x0, y0, x1, y1, s, cols, o = {}) { let l = 0; for (let y = y0; y <= y1 + s; y += s * .62, l++) for (let x = x0 - (l % 2) * s * .5; x <= x1 + s; x += s) { const k = s * (.54 + R() * .05), c = cols[(R() * cols.length) | 0]; ell(g, x, y + s * .12, k, k * .86, o.sombra || 'rgba(0,0,0,.42)'); ell(g, x, y, k * .92, k * .74, c); ell(g, x - k * .22, y - k * .22, k * .44, k * .3, o.luz || 'rgba(255,255,230,.2)'); } },
  manchas(g, R, x, y, w, h, n, r, cols) { for (let i = 0; i < n; i++) ell(g, x + R() * w, y + R() * h, r * (.4 + R()), r * (.3 + R() * .8), cols[R() * cols.length | 0], R() * 3); },
  brilho(g, x, y, r, c, al = 1) { let q = this.cache['~' + c]; if (!q) { q = this.cache['~' + c] = mkCanvas(96, 96); const k = q.getContext('2d'), d = k.createRadialGradient(48, 48, 1, 48, 48, 48); d.addColorStop(0, 'rgba(' + c + ',1)'); d.addColorStop(.35, 'rgba(' + c + ',.42)'); d.addColorStop(1, 'rgba(' + c + ',0)'); k.fillStyle = d; k.fillRect(0, 0, 96, 96); } const a = g.globalAlpha; g.globalAlpha = a * clamp(al, 0, 1); g.drawImage(q, x - r, y - r, r * 2, r * 2); g.globalAlpha = a; }
};
