'use strict';
// Mapa: rio, igarapés, lago, praias, trilhas, mata fechada, mata sombria e os lugares das lendas
const T = 48, CH = 768, CELL = 192;
let N = 300, WS = N * T, GC = Math.ceil(WS / CELL), FOGN = N / 3; // a mata é grande; Ratanabá usa 150
const POUSOS = [['ab1', 206, 96, 'Pouso do Igarapé'], ['ab2', 92, 92, 'Pouso da Castanheira'], ['ab3', 98, 176, 'Pouso da Curva'], ['ab4', 196, 220, 'Pouso do Buriti'], ['ab5', 92, 252, 'Pouso da Coruja'], ['ab6', 264, 118, 'Pouso da Praia Grande']];
const CAMPS = ['garimpo1', 'garimpo2', 'garimpo3', 'garimpo4'];
// lugares onde quase não entra sol: [lugar, raio, força]
const GLOOMS = [['curupira', 33, 1], ['matinta', 28, .96], ['mula', 21, .72], ['mapinguari', 21, .66], ['boitata', 19, .42]];
const TRILHAS = [['casa', 'portal'], ['casa', 'saci'], ['portal', 'mula'], ['saci', 'boitata'], ['casa', 'vau2'], ['vau2', 'garimpo1'], ['garimpo1', 'garimpo3'], ['garimpo1', 'ab1'], ['ab1', 'altar'], ['garimpo3', 'mapinguari'], ['casa', 'ab3'], ['ab3', 'iara'], ['matinta', 'ab5'], ['ab5', 'mula'], ['saci', 'garimpo2'], ['garimpo2', 'ab6'], ['ab6', 'vau3'], ['vau3', 'altar'], ['casa', 'vau1'], ['vau1', 'ab2'], ['ab2', 'mapinguari'], ['saci', 'ab4'], ['ab4', 'mula'], ['ab4', 'garimpo4'], ['garimpo4', 'boitata'], ['portal', 'fimtrilha']];
const World = {
  objs: [], cells: [], places: {}, chunks: new Map(), grid: null, trail: null, prints: [], GN: N * 2 + 1, map: 'mata',
  setSize(n) { N = n; WS = n * T; GC = Math.ceil(WS / CELL); FOGN = Math.ceil(n / 3); this.GN = n * 2 + 1; },
  riverY(x) { return 144 + 26 * Math.sin(x * .0275 + .6) + 10 * Math.sin(x * .065 + 1); },
  VAUS: [116, 180, 266],
  calcWater(x, y) {
    const wx = x + (noise(x * .2, y * .2, 3) - .5) * 3.4, wy = y + (noise(x * .2, y * .2, 4) - .5) * 3.4, ry = this.riverY(wx);
    let w = 5 + noise(x * .06, 2, 9) * 3.2 - Math.abs(wy - ry) * .85;
    for (const f of this.VAUS) { const d = Math.abs(wx - f); if (d < 6 && w > .5) w = lerp(.5, w, smooth(2.4, 6, d)); }
    if (wy < ry) w = Math.max(w, 1.15 - Math.abs(wx - 78 - 14 * Math.sin(wy * .042)) * .9);
    if (wy > ry) w = Math.max(w, 1.15 - Math.abs(wx - 226 - 15 * Math.sin(wy * .038 + 2)) * .9, 1.1 - Math.abs(wx - 66 - 10 * Math.sin(wy * .05 + 1)) * .9);
    if (wy < ry && wy > 64) w = Math.max(w, 2 - Math.abs(wx - 244 - 7 * Math.sin(wy * .05)) * .9);
    w = Math.max(w, 11.4 - hyp(wx - 244, wy - 60), 7.8 - hyp(wx - 36, wy - this.riverY(36)));
    for (const [a, b, r] of [[168, 214, 4], [120, 232, 3.4], [40, 214, 3.2], [130, 60, 3.8], [196, 40, 3.4], [278, 196, 3.6], [22, 100, 3.8], [216, 266, 3.6]]) w = Math.max(w, r - hyp(wx - a, wy - b));
    return clamp(w, -8, 8);
  },
  sample(g, px, py) { const n = this.GN, x = clamp(px / T * 2, 0, n - 1.001), y = clamp(py / T * 2, 0, n - 1.001), xi = x | 0, yi = y | 0, u = x - xi, v = y - yi, i = yi * n + xi; return lerp(lerp(g[i], g[i + 1], u), lerp(g[i + n], g[i + n + 1], u), v); },
  waterAt(px, py) { return this.sample(this.grid, px, py); }, // >0 água, <0 terra (em blocos)
  trailAt(px, py) { return this.trail ? this.sample(this.trail, px, py) : 0; },
  gloomAt(px, py) { // 0 = mata clara, 1 = escuridão de dia
    if (this.map === 'rata') return 0; const tx = px / T, ty = py / T; let m = 0, n = null;
    for (const [k, r, s] of GLOOMS) { const p = this.places[k]; if (!p) continue; const dx = tx - p.x / T, dy = ty - p.y / T, d2 = dx * dx + dy * dy; if (d2 > (r + 6) * (r + 6)) continue; if (n === null) n = (noise(tx * .13, ty * .13, 61) - .5) * 11; const q = s * smooth(r, r * .66, Math.sqrt(d2) + n); if (q > m) m = q; } return m;
  },
  land(tx, ty, min = 2.2) { // terra firme mais próxima
    for (let r = 0; r < 40; r += .7) for (let a = 0; a < 16; a++) {
      const x = tx + Math.cos(a / 16 * TAU) * r, y = ty + Math.sin(a / 16 * TAU) * r;
      if (x > 5 && y > 5 && x < N - 5 && y < N - 5 && this.waterAt(x * T, y * T) < -min) return { x: x * T, y: y * T };
    } return { x: tx * T, y: ty * T };
  },
  near(px, py, name, r) { const p = this.places[name]; return hyp(px - p.x, py - p.y) < r * T; },
  add(type, x, y, o = {}) {
    const d = ODEF[type], ob = Object.assign({ type, x, y, r: d.r || 0, hp: d.hp || 1, max: d.hp || 1, v: 0, s: 1, shake: 0, ready: 0 }, o);
    this.objs.push(ob); this.cell(x, y).push(ob); return ob;
  },
  remove(o) { const c = this.cell(o.x, o.y), i = c.indexOf(o); if (i >= 0) c.splice(i, 1); const j = this.objs.indexOf(o); if (j >= 0) this.objs.splice(j, 1); o.gone = true; },
  cell(x, y) { return this.cells[clamp(y / CELL | 0, 0, GC - 1) * GC + clamp(x / CELL | 0, 0, GC - 1)]; },
  query(x0, y0, x1, y1, fn) {
    const a = clamp(x0 / CELL | 0, 0, GC - 1), b = clamp(x1 / CELL | 0, 0, GC - 1), c = clamp(y0 / CELL | 0, 0, GC - 1), d = clamp(y1 / CELL | 0, 0, GC - 1);
    for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const L = this.cells[j * GC + i]; for (let k = L.length - 1; k >= 0; k--) fn(L[k]); }
  },
  // caminho sinuoso entre dois pontos, em blocos
  way(a, b, seed, step = .5) {
    const ax = a.x / T, ay = a.y / T, bx = b.x / T, by = b.y / T, d = hyp(bx - ax, by - ay) || 1, n = Math.ceil(d / step), nx = -(by - ay) / d, ny = (bx - ax) / d, amp = Math.min(20, d * .34), P = [];
    for (let i = 0; i <= n; i++) { const t = i / n, o = ((noise(t * d * .045, seed, 71) - .5) * 1.7 + (noise(t * d * .16, seed, 72) - .5) * .4) * amp * Math.sin(Math.PI * t); P.push([ax + (bx - ax) * t + nx * o, ay + (by - ay) * t + ny * o]); } return P;
  },
  stamp(P, R, k) { const n = this.GN; for (const [x, y] of P) for (let j = Math.max(0, Math.ceil((y - R) * 2)); j <= Math.min(n - 1, (y + R) * 2); j++) for (let i = Math.max(0, Math.ceil((x - R) * 2)); i <= Math.min(n - 1, (x + R) * 2); i++) { const v = k * smooth(R, R * .35, hyp(i / 2 - x, j / 2 - y)), q = j * n + i; if (v > this.trail[q]) this.trail[q] = v; } },
  generate(map = 'mata') {
    this.map = map; this.setSize(map === 'rata' ? 150 : 300); this.trail = null; this.prints = []; this.job = null;
    const n = this.GN; this.grid = new Float32Array(n * n); this.objs = []; this.cells = Array.from({ length: GC * GC }, () => []); this.chunks.clear();
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) this.grid[j * n + i] = map === 'rata' ? rataWater(i / 2, j / 2) : this.calcWater(i / 2, j / 2);
    const P = this.places = {}; if (map === 'rata') return this.genRata(); this.trail = new Float32Array(n * n);
    P.casa = this.land(148, this.riverY(148) + 9, 3); P.saci = this.land(192, 162, 3); P.curupira = this.land(102, 214, 3); P.boitata = this.land(264, 228, 3);
    P.matinta = this.land(40, 266, 3); P.mula = this.land(150, 268, 3); P.mapinguari = this.land(42, 44, 3);
    P.iara = { x: 36 * T, y: this.riverY(36) * T }; P.boiuna = { x: 244 * T, y: 60 * T }; P.altar = this.land(228, 62, 2.5);
    P.garimpo1 = this.land(162, 62, 3); P.garimpo2 = this.land(268, 166, 3); P.garimpo3 = this.land(112, 34, 3); P.garimpo4 = this.land(208, 246, 3); P.portal = this.land(150, 188, 3);
    this.VAUS.forEach((f, i) => P['vau' + (i + 1)] = { x: f * T, y: this.riverY(f) * T }); for (const [k, x, y] of POUSOS) P[k] = this.land(x, y, 2.6);
    let py = P.casa.y; while (this.waterAt(P.casa.x - 150, py) < -.9 && py > P.casa.y - 14 * T) py -= 8; P.praia = { x: P.casa.x - 150, y: py };
    // trilhas de terra e as pegadas do Curupira: os pés dele são virados, então os dedos apontam para longe da toca
    const cu = P.curupira, ang = Math.atan2(P.portal.y - cu.y, P.portal.x - cu.x); P.fimtrilha = this.land(cu.x / T + Math.cos(ang) * 37, cu.y / T + Math.sin(ang) * 37, 1.5);
    TRILHAS.forEach(([a, b], i) => this.stamp(this.way(P[a], P[b], i * 3.7 + 1), 1.25, 1));
    [ang, ang + 1.25, ang - 1.5, ang + 2.7].forEach((a, i) => { const s = i ? this.land(cu.x / T + Math.cos(a) * 40, cu.y / T + Math.sin(a) * 40, 1.5) : P.fimtrilha, W = this.way(s, { x: cu.x + Math.cos(a) * 90, y: cu.y + Math.sin(a) * 60 }, 50 + i * 9, .5); this.stamp(W, 1.1, .62); for (let k = 1; k < W.length - 1; k += 2) { const [x, y] = W[k], h = Math.atan2(W[k + 1][1] - W[k - 1][1], W[k + 1][0] - W[k - 1][0]), sd = (k >> 1) % 2 ? 1 : -1; if (this.waterAt(x * T, y * T) < -.5) this.prints.push({ x: x * T - Math.sin(h) * 11 * sd, y: y * T + Math.cos(h) * 11 * sd, a: h + Math.PI, sd, i: k }); } });
    const R = rng(20240), clear = [['portal', 5], ['casa', 9], ['saci', 7], ['curupira', 8], ['boitata', 10], ['matinta', 7], ['mula', 10], ['mapinguari', 10], ['altar', 5], ['garimpo1', 6], ['garimpo2', 6], ['garimpo3', 6], ['garimpo4', 6], ...POUSOS.map(q => [q[0], 4])];
    const C = clear.map(([k, r]) => [k, r, P[k].x / T, P[k].y / T]);
    for (let ty = 1; ty < N - 1; ty++) for (let tx = 1; tx < N - 1; tx++) {
      const bx = tx + .5 + (R() - .5) * .9, by = ty + .5 + (R() - .5) * .9, x = bx * T, y = by * T, w = this.waterAt(x, y), q = R(), v = R(), s = .85 + R() * .35;
      const edge = Math.min(tx, ty, N - 1 - tx, N - 1 - ty);
      if (w > 0) { if (w > .5 && w < 3.2 && noise(tx * .16, ty * .16, 31) > .6 && q < .4) this.add('vitoria', x, y, { v: v * 3 | 0, s: .7 + R() * .6 }); else if (w < .5 && q < .12) this.add('junco', x, y, { s }); continue; }
      if (w > -.9) { if (q < .05) this.add('junco', x, y, { s }); else if (q < .07) this.add('pedra', x, y, { v: v * 3 | 0, s: .7 }); else if (q < .1) this.add('seixo', x, y, { v: v * 3 | 0 }); else if (q < .115) this.add('galho', x, y); continue; }
      if (edge < 3) { if (q < .85) this.add('arvore', x, y, { v: v * 8 | 0, s: 1.1 }); continue; }
      let c = 1, zone = ''; for (const [k, r, cx, cy] of C) { const dx = bx - cx, dy = by - cy; if (dx > r + 7 || dx < -r - 7 || dy > r + 7 || dy < -r - 7) continue; const d = hyp(dx, dy); if (d < r) c = Math.min(c, smooth(r * .55, r, d) * .7); if (d < r + 6) zone = k; }
      const gl = this.gloomAt(x, y), tr = this.trailAt(x, y), dens = smooth(.3, .62, fbm(tx * .07, ty * .07, 21)), f = (.045 + Math.max(dens, gl * .8) * .17) * c * (tr > .12 ? 0 : 1);
      if (q < f) {
        const k = R();
        if (zone === 'boitata' || zone === 'mula') this.add(k < .75 ? 'seca' : 'pedra', x, y, { v: v * 3 | 0, s });
        else if (zone === 'mapinguari' || zone.startsWith('garimpo')) this.add(k < .4 ? 'pedra' : k < .7 ? 'seca' : 'arvore', x, y, { v: v * (k < .7 ? 3 : 8) | 0, s: s * 1.1 });
        else if (gl > .38) this.add(k < .4 ? 'retorcida' : k < .47 ? 'seca' : k < .5 ? 'sumauma' : 'arvore', x, y, { v: k < .4 ? v * 3 | 0 : k < .47 ? v * 3 | 0 : k < .5 ? 2 : 8 + (v * 3 | 0), s: k >= .47 && k < .5 ? .85 : s * 1.12 });
        else if (zone === 'saci') this.add(k < .8 ? 'bambu' : 'arvore', x, y, { v: v * 3 | 0, s });
        else if (w > -4) this.add(k < .38 ? 'acai' : k < .48 ? 'buriti' : k < .6 ? 'bananeira' : 'arvore', x, y, { v: v * (k < .48 ? 3 : k < .6 ? 2 : 8) | 0, s });
        else if (k < .025 && dens > .5) this.add('sumauma', x, y, { v: v * 2 | 0, s: 1 });
        else this.add(k < .1 ? 'castanheira' : k < .19 ? 'acai' : k < .23 ? 'bananeira' : k < .28 ? 'embauba' : 'arvore', x, y, { v: v * (k < .1 ? 2 : k < .19 ? 3 : k < .23 ? 2 : k < .28 ? 2 : 8) | 0, s });
      } else if (R() < .2 * Math.max(.35, c) * (tr > .3 ? .12 : 1)) {
        const arid = ['boitata', 'mula', 'mapinguari', ...CAMPS].includes(zone) && c < .75; let t;
        if (gl > .38 && !arid) { const k = R(); t = k < .3 ? 'cogluz' : k < .55 ? 'samambaia' : k < .66 ? 'raizes' : k < .76 ? 'cogumelo' : k < .84 ? 'galho' : k < .9 ? 'erva' : k < .95 ? 'cipo' : 'pedra'; }
        else { const k = arid ? .48 + R() * .13 + (R() < .35 ? .4 : 0) : R(); t = arid && k > .59 ? (k > .95 ? 'cogumelo' : 'galho') : k < .3 ? 'samambaia' : k < .42 ? 'cipo' : k < .5 ? 'pedra' : k < .57 ? 'seixo' : k < .64 ? 'erva' : k < .75 ? 'heliconia' : k < .83 ? 'bromelia' : k < .88 ? 'cogumelo' : 'galho'; }
        this.add(t, x, y, { v: v * 3 | 0, s });
      }
    }
    const free = (p, r) => this.query(p.x - r, p.y - r, p.x + r, p.y + r, o => { if (hyp(o.x - p.x, o.y - p.y) < r) this.remove(o); });
    // construções e lugares
    free(P.casa, 210); free({ x: P.casa.x, y: P.casa.y + 190 }, 230); free(P.praia, 90); this.add('palafita', P.casa.x, P.casa.y - 50); this.add('jaci', P.casa.x + 118, P.casa.y - 10); this.add('fogueira', P.casa.x - 95, P.casa.y + 70, { perm: true });
    this.add('rede', P.casa.x + 40, P.casa.y + 120, { perm: true }); this.add('espantalho', P.casa.x + 215, P.casa.y + 95);
    // o quintal da Dona Jaci tem o que é preciso para aprender
    let k = 0; for (let i = 0; i < 200 && k < 27; i++) { const a = i * 2.4, d = 190 + (i % 27) * 9, x = P.casa.x + Math.cos(a) * d, y = P.casa.y + 90 + Math.sin(a) * d * .8; let ok = this.waterAt(x, y) < -1; this.query(x - 90, y - 90, x + 90, y + 90, o => { if (hyp(o.x - x, o.y - y) < (ODEF[o.type].r || 14) + 26) ok = false; }); if (ok) this.add(['galho', 'cipo', 'seixo', 'galho', 'samambaia'][k++ % 5], x, y, { v: k % 3 }); }
    free(P.portal, 170); this.add('portal', P.portal.x, P.portal.y); free(P.curupira, 130); this.add('sumauma', P.curupira.x, P.curupira.y - 60, { v: 2, s: 1.15 });
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3; this.add('cogluz', P.curupira.x + Math.cos(a) * 300, P.curupira.y + Math.sin(a) * 230, { v: i % 3, s: 1.2 }); }
    free(P.matinta, 150); this.add('cabana', P.matinta.x, P.matinta.y - 70); free(P.mula, 190); this.add('capela', P.mula.x, P.mula.y - 110);
    for (const [k, n, r] of [['mula', 9, 330], ['matinta', 5, 290]]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI + .2, x = P[k].x + Math.cos(a) * r, y = P[k].y + Math.sin(a) * r * .7; if (this.waterAt(x, y) < -1) { free({ x, y }, 30); this.add('cruz', x, y, { v: i % 3 }); } }
    free(P.mapinguari, 200); this.add('caverna', P.mapinguari.x, P.mapinguari.y - 130); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI + .15; this.add('ossos', P.mapinguari.x + Math.cos(a) * 260, P.mapinguari.y + Math.sin(a) * 170, { v: i % 3 }); }
    free(P.altar, 160); this.add('altar', P.altar.x, P.altar.y);
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU - Math.PI / 2; this.add('totem', P.altar.x + Math.cos(a) * 115, P.altar.y + Math.sin(a) * 85, { v: i }); }
    for (const k of CAMPS) {
      const p = P[k]; free(p, 170); this.add('tenda', p.x - 70, p.y - 50); this.add('tenda', p.x + 90, p.y - 20, { v: 1 });
      this.add('fogueira', p.x + 5, p.y + 55, { perm: true }); this.add('bau', p.x - 20, p.y - 70, { id: k + 'a', loot: 'arma' }); this.add('bau', p.x + 130, p.y + 60, { id: k + 'b' });
    }
    for (const [k] of POUSOS) { const p = P[k]; free(p, 150); this.add('tapiri', p.x, p.y - 40, { id: k }); this.add('fogueira', p.x - 85, p.y + 45, { perm: true }); this.add('rede', p.x + 95, p.y + 50, { perm: true }); }
    let id = 0; for (let t = 0; t < 900 && id < 40; t++) { const x = (8 + R() * (N - 16)) * T, y = (8 + R() * (N - 16)) * T; if (this.waterAt(x, y) < -2) { free({ x, y }, 40); this.add('bau', x, y, { id: 'n' + id++ }); } }
  },
  // cor do chão num ponto
  ground(px, py, out) {
    if (this.map === 'rata') return rataGround(px, py, out);
    const w = this.waterAt(px, py), tx = px / T, ty = py / T, n = noise(tx * 1.7, ty * 1.7, 5), m = noise(tx * .35, ty * .35, 6), f = hash2(px | 0, py | 0, 2); let r, g, b;
    const ww = w + (n - .5) * .5, gl = this.gloomAt(px, py);
    if (ww > 0) {
      const d = smooth(0, 3.6, ww); r = lerp(112, 12, d); g = lerp(150, 62, d); b = lerp(112, 78, d);
      const fo = smooth(.3, .1, ww) * .7; r = lerp(r, 214, fo); g = lerp(g, 226, fo); b = lerp(b, 196, fo); const k = (m - .5) * 16; r += k; g += k; b += k; if (gl > 0) { r = lerp(r, 14, gl * .6); g = lerp(g, 34, gl * .6); b = lerp(b, 40, gl * .6); }
    } else {
      const dens = smooth(.3, .62, fbm(tx * .07, ty * .07, 21));
      r = lerp(108, 52, dens); g = lerp(140, 84, dens); b = lerp(52, 38, dens);
      const ol = smooth(.46, .7, noise(tx * .12, ty * .12, 88)); r = lerp(r, r * 1.12 + 10, ol); b = lerp(b, b * .8, ol);
      const lit = smooth(.52, .75, n) * .55 * (.4 + dens * .6); r = lerp(r, 98, lit); g = lerp(g, 72, lit); b = lerp(b, 38, lit);
      const br = (m - .5) * 34 + (n - noise(tx * 1.7 + .16, ty * 1.7 + .16, 5)) * 84; r += br; g += br; b += br * .5;
      if (gl > 0) { const pu = noise(tx * .5, ty * .5, 33); r = lerp(r, 30 + pu * 16 + br * .3, gl * .86); g = lerp(g, 42 + pu * 8 + br * .3, gl * .86); b = lerp(b, 40 + pu * 18 + br * .3, gl * .86); }
      const tr = this.trailAt(px, py); if (tr > .05) { const t = smooth(.14, .62, tr + (n - .5) * .5) * .85, k = (n - .5) * 30 + br * .4; r = lerp(r, lerp(146, 58, gl) + k, t); g = lerp(g, lerp(108, 46, gl) + k, t); b = lerp(b, lerp(66, 40, gl) + k * .7, t); }
      for (const [k, R, cr, cg, cb] of CHAO) { const p = this.places[k], dx = (px - p.x) / T, dy = (py - p.y) / T, d2 = dx * dx + dy * dy; if (d2 < R * R * 1.3) { const t = smooth(R, R * .45, Math.sqrt(d2) + (n - .5) * 4) * .85, q = br * .5; r = lerp(r, cr + q, t); g = lerp(g, cg + q, t); b = lerp(b, cb + q * .8, t); } }
      const s = smooth(-1.7, -.7, ww); r = lerp(r, 220 - gl * 120, s); g = lerp(g, 192 - gl * 110, s); b = lerp(b, 134 - gl * 60, s);
      const wet = smooth(-.4, 0, ww); r -= wet * 66; g -= wet * 58; b -= wet * 44;
    }
    r += (f - .5) * 9; g += (f - .5) * 9; b += (f - .5) * 7; out[0] = r; out[1] = g; out[2] = b; out[3] = ww > 0 ? lerp(140, 200, smooth(0, 3, ww)) : 255; return w;
  },
  // cada pedaço do chão é pintado aos poucos, para o jogo não travar ao andar
  begin(cx, cy) { const s = CH / 3, sm = mkCanvas(s, s), sg = sm.getContext('2d'); return { cx, cy, s, sm, sg, im: sg.createImageData(s, s), j: 0, k: cy * 100 + cx }; },
  rows(J, n) { const { s, im, cx, cy } = J, o = [0, 0, 0, 0], e = Math.min(s, J.j + n); for (let i = J.j * s * 4; J.j < e; J.j++) for (let x = 0; x < s; x++, i += 4) { this.ground(cx * CH + x * 3 + 2, cy * CH + J.j * 3 + 2, o); im.data[i] = o[0]; im.data[i + 1] = o[1]; im.data[i + 2] = o[2]; im.data[i + 3] = o[3]; } return J.j >= s; },
  finish(J) { J.sg.putImageData(J.im, 0, 0); const c = mkCanvas(CH, CH), g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(J.sm, 0, 0, CH, CH); detail(g, J.cx, J.cy); this.chunks.set(J.k, c); while (this.chunks.size > 30) this.chunks.delete(this.chunks.keys().next().value); return c; },
  chunk(cx, cy) {
    const k = cy * 100 + cx, c = this.chunks.get(k); if (c) { this.chunks.delete(k); this.chunks.set(k, c); return c; }
    let J = this.job; if (J && J.k === k) this.job = null; else J = this.begin(cx, cy); this.rows(J, 999); return this.finish(J);
  },
  ahead(x0, y0, x1, y1) { // prepara os vizinhos da tela
    if (this.job) { if (this.rows(this.job, 40)) { const J = this.job; this.job = null; if (!this.chunks.has(J.k)) this.finish(J); } return; }
    const M = Math.ceil(WS / CH) - 1, a = Math.max(0, (x0 - 380) / CH | 0), b = Math.min(M, (x1 + 380) / CH | 0), c = Math.max(0, (y0 - 380) / CH | 0), d = Math.min(M, (y1 + 380) / CH | 0); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) if (!this.chunks.has(j * 100 + i)) { this.job = this.begin(i, j); return; }
  }
};
const CHAO = [['boitata', 12, 50, 40, 38], ['mula', 11, 74, 60, 50], ['mapinguari', 12, 92, 90, 84], ['garimpo1', 7, 168, 116, 66], ['garimpo2', 7, 168, 116, 66], ['garimpo3', 7, 168, 116, 66], ['garimpo4', 7, 168, 116, 66], ['casa', 6, 156, 120, 72], ['altar', 5, 122, 124, 104], ['matinta', 7, 52, 46, 58], ['curupira', 7, 54, 48, 34], ...POUSOS.map(q => [q[0], 3.4, 140, 108, 66])];
// tipos de objetos do cenário
const ODEF = {
  arvore: { r: 15, hp: 55, wood: 3, tall: 1 }, sumauma: { r: 44, hp: 1e9, tall: 1, big: 1 }, castanheira: { r: 17, hp: 80, wood: 4, tall: 1, fruit: 'castanha', n: 3 },
  acai: { r: 9, hp: 35, wood: 2, tall: 1, fruit: 'acai', n: 3 }, bananeira: { r: 9, hp: 25, wood: 1, tall: 1, fruit: 'banana', n: 2 }, bambu: { r: 14, hp: 30, wood: 3, tall: 1 },
  seca: { r: 11, hp: 35, wood: 2, tall: 1 }, pedra: { r: 17, hp: 50, stone: 3 },
  samambaia: { pickup: 'cipo', n: 1, name: 'Colher fibra' }, cipo: { pickup: 'cipo', n: 2, name: 'Colher cipó' }, erva: { pickup: 'erva', n: 1, name: 'Colher erva medicinal' },
  cogumelo: { pickup: 'veneno', n: 1, name: 'Colher cogumelo venenoso' }, galho: { pickup: 'madeira', n: 1, name: 'Pegar galho' },
  toco: {}, heliconia: {}, bromelia: {}, vitoria: { flat: 1 }, junco: {},
  palafita: { r: 62, build: 1 }, cabana: { r: 50, build: 1 }, capela: { r: 74, build: 1 }, caverna: { r: 96, build: 1 }, tenda: { r: 40, build: 1 }, altar: { r: 26, build: 1 }, totem: { r: 13, build: 1 }, jaci: { r: 14, build: 1 },
  bau: { r: 15, build: 1 }, fogueira: { r: 14, hp: 60, struct: 1 }, rede: { r: 0, hp: 60, struct: 1 }, estacas: { r: 23, hp: 180, struct: 1 }, armadilha: { r: 0, hp: 60, struct: 1, flat: 1 }
};
Object.assign(ODEF, {
  retorcida: { r: 16, hp: 70, wood: 4, tall: 1 }, buriti: { r: 10, hp: 45, wood: 2, tall: 1 }, embauba: { r: 10, hp: 35, wood: 2, tall: 1 }, seixo: { pickup: 'pedra', n: 1, name: 'Pegar pedra' }, cogluz: {}, raizes: {},
  cruz: { r: 9, build: 1 }, ossos: {}, espantalho: { r: 13, build: 1, dummy: 1 }, tapiri: { r: 0, build: 1 }
});
