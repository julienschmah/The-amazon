'use strict';
// Mapa: rio, igarapés, lago, praias, mata fechada, clareiras e lugares das lendas
const T = 48, N = 150, WS = N * T, CH = 768, CELL = 192, GC = Math.ceil(WS / CELL);
const World = {
  objs: [], cells: [], places: {}, chunks: new Map(), grid: null, GN: N * 2 + 1,
  riverY(x) { return 72 + 13 * Math.sin(x * .055 + .6) + 5 * Math.sin(x * .13 + 1); },
  calcWater(x, y) {
    const wx = x + (noise(x * .22, y * .22, 3) - .5) * 3, wy = y + (noise(x * .22, y * .22, 4) - .5) * 3;
    const ry = this.riverY(wx);
    let w = (4.3 + noise(x * .08, 2, 9) * 2.4 - Math.abs(wy - ry) * .87);
    const t1 = 48 + 8 * Math.sin(wy * .08); if (wy < ry) w = Math.max(w, 1.7 - Math.abs(wx - t1) * .95);
    const t2 = 112 + 9 * Math.sin(wy * .075 + 2); if (wy > ry) w = Math.max(w, 1.6 - Math.abs(wx - t2) * .95);
    const t3 = 122 + 5 * Math.sin(wy * .1); if (wy < ry && wy > 32) w = Math.max(w, 2 - Math.abs(wx - t3) * .95);
    w = Math.max(w, 11 - hyp(wx - 122, wy - 30));
    w = Math.max(w, 7.5 - hyp(wx - 27, wy - this.riverY(27)));
    w = Math.max(w, 3.2 - hyp(wx - 82, wy - 118), 3 - hyp(wx - 20, wy - 92));
    return clamp(w, -8, 8);
  },
  waterAt(px, py) { // >0 água, <0 terra (em blocos)
    const n = this.GN, x = clamp(px / T * 2, 0, n - 1.001), y = clamp(py / T * 2, 0, n - 1.001), xi = x | 0, yi = y | 0, u = x - xi, v = y - yi, g = this.grid, i = yi * n + xi;
    return lerp(lerp(g[i], g[i + 1], u), lerp(g[i + n], g[i + n + 1], u), v);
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
  map: 'mata',
  generate(map = 'mata') {
    this.map = map;
    const n = this.GN; this.grid = new Float32Array(n * n); this.objs = []; this.cells = Array.from({ length: GC * GC }, () => []); this.chunks.clear();
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) this.grid[j * n + i] = map === 'rata' ? rataWater(i / 2, j / 2) : this.calcWater(i / 2, j / 2);
    const P = this.places = {}; if (map === 'rata') return this.genRata();
    P.casa = this.land(74, this.riverY(74) + 9, 3);
    P.saci = this.land(94, 96, 3); P.curupira = this.land(50, 101, 3); P.boitata = this.land(131, 112, 3);
    P.matinta = this.land(24, 124, 3); P.mula = this.land(68, 134, 3); P.mapinguari = this.land(22, 24, 3);
    P.iara = { x: 27 * T, y: this.riverY(27) * T }; P.boiuna = { x: 122 * T, y: 30 * T };
    P.altar = this.land(106, 32, 2.5);
    P.garimpo1 = this.land(82, 30, 3); P.garimpo2 = this.land(134, 84, 3); P.garimpo3 = this.land(66, 20, 3);
    P.portal = this.land(74, 92, 3);
    const R = rng(20240), clear = [['portal', 5], ['casa', 7], ['saci', 6], ['curupira', 7], ['boitata', 9], ['matinta', 6], ['mula', 9], ['mapinguari', 9], ['altar', 5], ['garimpo1', 6], ['garimpo2', 6], ['garimpo3', 6]];
    for (let ty = 1; ty < N - 1; ty++) for (let tx = 1; tx < N - 1; tx++) {
      const x = (tx + .5 + (R() - .5) * .9) * T, y = (ty + .5 + (R() - .5) * .9) * T, w = this.waterAt(x, y), q = R(), v = R(), s = .85 + R() * .35;
      const edge = Math.min(tx, ty, N - 1 - tx, N - 1 - ty);
      if (w > 0) { if (w > .5 && w < 3.2 && noise(tx * .16, ty * .16, 31) > .6 && q < .4) this.add('vitoria', x, y, { v: v * 3 | 0, s: .7 + R() * .6 }); else if (w < .5 && q < .12) this.add('junco', x, y, { s }); continue; }
      if (w > -.9) { if (q < .05) this.add('junco', x, y, { s }); else if (q < .08) this.add('pedra', x, y, { v: v * 3 | 0, s: .7 }); continue; }
      if (edge < 3) { if (q < .85) this.add('arvore', x, y, { v: v * 8 | 0, s: 1.1 }); continue; }
      let c = 1, zone = ''; for (const [k, r] of clear) { const d = hyp(x - P[k].x, y - P[k].y) / T; if (d < r) c = Math.min(c, smooth(r * .55, r, d) * .7); if (d < r + 5) zone = k; }
      const dens = smooth(.3, .62, fbm(tx * .07, ty * .07, 21)), f = (.045 + dens * .17) * c;
      if (q < f) {
        const k = R();
        if (zone === 'boitata' || zone === 'mula') this.add(k < .75 ? 'seca' : 'pedra', x, y, { v: v * 3 | 0, s });
        else if (zone === 'mapinguari' || zone.startsWith('garimpo')) this.add(k < .4 ? 'pedra' : k < .7 ? 'seca' : 'arvore', x, y, { v: v * (k < .7 ? 3 : 8) | 0, s: s * 1.1 });
        else if (zone === 'saci') this.add(k < .8 ? 'bambu' : 'arvore', x, y, { v: v * 3 | 0, s });
        else if (w > -4) this.add(k < .42 ? 'acai' : k < .6 ? 'bananeira' : 'arvore', x, y, { v: v * (k < .42 ? 3 : k < .6 ? 2 : 8) | 0, s });
        else if (k < .025 && dens > .5) this.add('sumauma', x, y, { v: v * 2 | 0, s: 1 });
        else this.add(k < .1 ? 'castanheira' : k < .19 ? 'acai' : k < .23 ? 'bananeira' : 'arvore', x, y, { v: v * (k < .1 ? 2 : k < .19 ? 3 : k < .23 ? 2 : 8) | 0, s });
      } else if (R() < .2 * Math.max(.35, c)) {
        const arid = ['boitata', 'mula', 'mapinguari', 'garimpo1', 'garimpo2', 'garimpo3'].includes(zone) && c < .75, k = arid ? .48 + R() * .13 + (R() < .35 ? .4 : 0) : R(), t = arid && k > .59 ? (k > .95 ? 'cogumelo' : 'galho') : k < .34 ? 'samambaia' : k < .47 ? 'cipo' : k < .59 ? 'pedra' : k < .67 ? 'erva' : k < .79 ? 'heliconia' : k < .87 ? 'bromelia' : k < .93 ? 'cogumelo' : 'galho';
        this.add(t, x, y, { v: v * 3 | 0, s });
      }
    }
    const free = (p, r) => this.query(p.x - r, p.y - r, p.x + r, p.y + r, o => { if (hyp(o.x - p.x, o.y - p.y) < r) this.remove(o); });
    // construções e lugares
    free(P.casa, 210); free({ x: P.casa.x, y: P.casa.y + 190 }, 230); this.add('palafita', P.casa.x, P.casa.y - 50); this.add('jaci', P.casa.x + 118, P.casa.y - 10); this.add('fogueira', P.casa.x - 95, P.casa.y + 70, { perm: true });
    this.add('rede', P.casa.x + 40, P.casa.y + 120, { perm: true });
    free(P.portal, 170); this.add('portal', P.portal.x, P.portal.y); free(P.curupira, 130); this.add('sumauma', P.curupira.x, P.curupira.y - 60, { v: 0, s: 1.15 });
    free(P.matinta, 150); this.add('cabana', P.matinta.x, P.matinta.y - 70);
    free(P.mula, 190); this.add('capela', P.mula.x, P.mula.y - 110);
    free(P.mapinguari, 200); this.add('caverna', P.mapinguari.x, P.mapinguari.y - 130);
    free(P.altar, 160); this.add('altar', P.altar.x, P.altar.y);
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU - Math.PI / 2; this.add('totem', P.altar.x + Math.cos(a) * 115, P.altar.y + Math.sin(a) * 85, { v: i }); }
    for (const k of ['garimpo1', 'garimpo2', 'garimpo3']) {
      const p = P[k]; free(p, 170); this.add('tenda', p.x - 70, p.y - 50); this.add('tenda', p.x + 90, p.y - 20, { v: 1 });
      this.add('fogueira', p.x + 5, p.y + 55, { perm: true }); this.add('bau', p.x - 20, p.y - 70, { id: k + 'a', loot: 'arma' }); this.add('bau', p.x + 130, p.y + 60, { id: k + 'b' });
    }
    let id = 0; for (let t = 0; t < 400 && id < 14; t++) { const x = (8 + R() * (N - 16)) * T, y = (8 + R() * (N - 16)) * T; if (this.waterAt(x, y) < -2) { free({ x, y }, 40); this.add('bau', x, y, { id: 'c' + id++ }); } }
  },
  // cor do chão num ponto
  ground(px, py, out) {
    if (this.map === 'rata') return rataGround(px, py, out);
    const w = this.waterAt(px, py), tx = px / T, ty = py / T, n = noise(tx * 1.7, ty * 1.7, 5), m = noise(tx * .35, ty * .35, 6), f = hash2(px | 0, py | 0, 2); let r, g, b;
    const ww = w + (n - .5) * .5;
    if (ww > 0) {
      const d = smooth(0, 3.6, ww); r = lerp(104, 16, d); g = lerp(158, 72, d); b = lerp(128, 88, d);
      const fo = smooth(.34, .1, ww) * .8; r = lerp(r, 214, fo); g = lerp(g, 230, fo); b = lerp(b, 200, fo); const k = (m - .5) * 16; r += k; g += k; b += k;
    } else {
      const dens = smooth(.3, .62, fbm(tx * .07, ty * .07, 21));
      r = lerp(104, 58, dens); g = lerp(146, 92, dens); b = lerp(56, 42, dens);
      const lit = smooth(.52, .75, n) * .55 * (.4 + dens * .6); r = lerp(r, 104, lit); g = lerp(g, 78, lit); b = lerp(b, 42, lit);
      const br = (m - .5) * 34 + (n - noise(tx * 1.7 + .16, ty * 1.7 + .16, 5)) * 78; r += br; g += br; b += br * .5;
      const zones = [['boitata', 11, 62, 48, 44], ['mula', 10, 96, 74, 54], ['mapinguari', 11, 104, 102, 92], ['garimpo1', 7, 168, 116, 66], ['garimpo2', 7, 168, 116, 66], ['garimpo3', 7, 168, 116, 66], ['casa', 5, 158, 124, 76], ['altar', 5, 122, 124, 104], ['matinta', 6, 70, 62, 72]];
      for (const [k, R, cr, cg, cb] of zones) { const p = this.places[k], dx = (px - p.x) / T, dy = (py - p.y) / T, d2 = dx * dx + dy * dy; if (d2 < R * R * 1.3) { const t = smooth(R, R * .45, Math.sqrt(d2) + (n - .5) * 4) * .85; r = lerp(r, cr, t); g = lerp(g, cg, t); b = lerp(b, cb, t); } }
      const s = smooth(-1.7, -.7, ww); r = lerp(r, 222, s); g = lerp(g, 196, s); b = lerp(b, 136, s);
      const wet = smooth(-.35, 0, ww); r -= wet * 60; g -= wet * 52; b -= wet * 40;
    }
    f && (r += (f - .5) * 9, g += (f - .5) * 9, b += (f - .5) * 7); out[0] = r; out[1] = g; out[2] = b; out[3] = ww > 0 ? lerp(150, 205, smooth(0, 3, ww)) : 255; return w;
  },
  chunk(cx, cy) {
    const k = cy * 100 + cx; let c = this.chunks.get(k); if (c) { this.chunks.delete(k); this.chunks.set(k, c); return c; }
    const q = 3, s = CH / q, sm = mkCanvas(s, s), sg = sm.getContext('2d'), im = sg.createImageData(s, s), o = [0, 0, 0];
    for (let j = 0, i = 0; j < s; j++) for (let x = 0; x < s; x++, i += 4) { this.ground(cx * CH + x * q + 2, cy * CH + j * q + 2, o); im.data[i] = o[0]; im.data[i + 1] = o[1]; im.data[i + 2] = o[2]; im.data[i + 3] = o[3]; }
    sg.putImageData(im, 0, 0); c = mkCanvas(CH, CH); const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(sm, 0, 0, CH, CH);
    const R = rng(k * 77 + 5);
    for (let i = 0; i < 620; i++) {
      const x = R() * CH, y = R() * CH, w = this.waterAt(cx * CH + x, cy * CH + y), t = R(), a = R() * TAU;
      if (w > -.2) continue; if (this.map === 'rata' && paved((cx * CH + x) / T, (cy * CH + y) / T)) { if (t < .16) ell(g, x, y, 4 + R() * 5, 2 + R() * 3, 'rgba(74,118,58,.5)', a); else if (t < .2) { g.strokeStyle = 'rgba(50,48,40,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + R() * 14 - 7, y + R() * 9); g.lineTo(x + R() * 22 - 11, y + 8 + R() * 9); g.stroke(); } continue; }
      if (w > -1.2) { if (t < .25) { ell(g, x, y, 2 + R() * 2, 1.5, 'rgba(120,96,60,.5)', a); } continue; }
      if (t < .5) { g.strokeStyle = ['rgba(134,186,72,.6)', 'rgba(60,112,44,.75)', 'rgba(172,206,92,.45)'][R() * 3 | 0]; g.lineWidth = 1.6; g.beginPath(); for (let b = -2; b < 3; b++) { g.moveTo(x + b * 1.5, y); g.quadraticCurveTo(x + b * 2, y - 5, x + b * 4, y - 6 - R() * 6); } g.stroke(); }
      else if (t < .86) ell(g, x, y, 3 + R() * 4, 1.5 + R() * 1.6, ['rgba(148,96,42,.65)', 'rgba(190,140,52,.55)', 'rgba(40,66,30,.6)', 'rgba(164,62,38,.5)'][R() * 4 | 0], a);
      else { const col = ['#ff6f91', '#ffd447', '#c58bff', '#ffffff', '#ff8b3d', '#6fd3ff'][R() * 6 | 0]; for (let p = 0; p < 5; p++) ell(g, x + Math.cos(p / 5 * TAU) * 2.4, y + Math.sin(p / 5 * TAU) * 2.1, 1.9, 1.6, col); ell(g, x, y, 1.3, 1.2, '#7a4b12'); }
    }
    this.chunks.set(k, c); if (this.chunks.size > 26) this.chunks.delete(this.chunks.keys().next().value); return c;
  }
};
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
