'use strict';
// Mata fechada: trechos cercados por troncos trançados, escuros por dentro. Só se entra cortando a cortina de cipó, e lá dentro há outra volta de mata até o miolo.
// Ficam longe das trilhas e dos lugares da história, então ninguém precisa passar por eles.
Object.assign(ODEF, { troncada: { r: 34, tall: 1, big: 1, denso: 1 }, cipofechado: { r: 16, cap: 78, hp: 90, wood: 0, corta: 1, da: 'cipo', n: 4 } });
Object.assign(SIZES, { troncada: [220, 260, 232], cipofechado: [250, 210, 184] });
Object.assign(ART, {
  troncada(g, v, R) { // troncos grudados, raízes e cipó, com a copa escura por cima
    ell(g, 0, 2, 66, 17, 'rgba(6,14,9,.5)'); const pal = [['#0e2616', '#17381f', '#21502b', '#34703a', '#5a9a48'], ['#0d2620', '#143a2e', '#1e5442', '#327558', '#58a078'], ['#18260e', '#263c14', '#3a581e', '#587c2c', '#84a444']][v % 3];
    for (const [x, w, h, c, d] of [[-34, 13, 128, '#4a3a2a', '#1e150e'], [32, 14, 136, '#544332', '#20170f'], [-2, 19, 150, '#66513a', '#291d13']]) { g.save(); g.translate(x + (R() - .5) * 8, x ? -3 : 3); g.rotate((R() - .5) * .16); casca(g, R, w, h, c, d); g.restore(); }
    for (let i = 0; i < 9; i++) { const x = -56 + i * 14, s = x < 0 ? -1 : 1; curve(g, [x * .55, -26 - R() * 16, x * .9, -16, x + s * 12, 4 + R() * 5], 6 - (i % 3), ['#2c2016', '#5a4632', '#3e2e20'][i % 3]); }
    foliage(g, R, -46, -138, 50, 38, pal, 70); foliage(g, R, 46, -142, 50, 38, pal, 70); foliage(g, R, 0, -178, 62, 44, pal, 100); foliage(g, R, 0, -128, 56, 30, pal, 60);
    for (let i = 0; i < 12; i++) { const x = -62 + i * 11.4 + R() * 6, y = -128 + R() * 20, l = 46 + R() * 62; curve(g, [x, y, x + (R() - .5) * 26, y + l * .5, x + (R() - .5) * 10, y + l], 2.6, ['#26401f', '#3f632c', '#5f8438'][i % 3]); for (let q = 1; q < 5; q++) leafy(g, x + (R() - .5) * 9, y + l * q / 5, 7, 3.4, 1.2 + R(), ['#2c5526', '#4f8a34'][q % 2]); }
    for (let i = 0; i < 17; i++) leafy(g, -58 + R() * 116, 2 - R() * 20, 15 + R() * 9, 5, -1.57 + (R() - .5) * 2, ['#17381f', '#2a6233', '#46803a'][i % 3]);
  },
  cipofechado(g, v, R) { // a passagem: arco de galhos com cipó claro e flores, para se ver de longe
    ell(g, 0, 4, 100, 13, 'rgba(6,14,9,.42)'); for (const s of [-1, 1]) { curve(g, [s * 98, 5, s * 106, -90, s * 74, -152], 15, '#33261a'); curve(g, [s * 95, 5, s * 103, -90, s * 72, -152], 4, '#75593c'); } curve(g, [-80, -146, 0, -186, 80, -146], 14, '#33261a'); curve(g, [-80, -150, 0, -190, 80, -150], 4, '#75593c');
    for (let k = 0; k < 3; k++) for (let i = 0; i < 24; i++) { const x = -88 + i * 7.6 + (R() - .5) * 8, y = -152 - Math.cos(x / 88 * 1.4) * 14, l = 112 + R() * 50, w = (R() - .5) * 30; g.strokeStyle = ['#2c4a22', '#557a32', '#93b04a'][k]; g.lineWidth = 4.4 - k; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + w, y + 40, x - w, y + 92, x + w * .4, Math.min(5, y + l)); g.stroke(); for (let q = 0; q < 4; q++) leafy(g, x + (R() - .5) * 14, y + R() * l * .92, 8.5, 4.2, 1.2 + R(), ['#356428', '#62a03c', '#a6cc58'][k]); }
    for (let i = 0; i < 15; i++) { const x = -82 + R() * 164, y = -148 + R() * 118, c = ['#ff9ac8', '#ffc24a', '#d0a8ff'][(v + i) % 3]; for (let q = 0; q < 5; q++) ell(g, x + Math.cos(q * 1.26) * 4, y + Math.sin(q * 1.26) * 4, 3.2, 3.2, c); ell(g, x, y, 2.2, 2.2, '#fff2a8'); }
  }
});
const Fechada = {
  RO: 505, RI: 238, Q: 60, L: [], I: null, t: 0,
  monta(W) {
    const R = rng(61803), P = W.places, ev = [], n = this.Q; this.L = []; this.I = new Uint8Array(n * n);
    for (const k in P) if (P[k] && P[k].x) ev.push([P[k].x, P[k].y, (k === 'casa' ? 40 : 25) * T]); for (const q of W.grutas) ev.push([q.x, q.y, 18 * T]); for (const q of Achados.L) ev.push([q.x, q.y, q.r + this.RO + 50]); for (const q of PAGES) if (q[0] === 'mata') ev.push([(q[1] * MK + OFF) * T, (q[2] * MK + OFF) * T, 20 * T]);
    for (let i = 0; i < 40000 && this.L.length < 48; i++) {
      const x = (26 + R() * (N - 52)) * T, y = (26 + R() * (N - 52)) * T; if (this.L.some(q => hyp(q.x - x, q.y - y) < 50 * T) || ev.some(q => hyp(q[0] - x, q[1] - y) < q[2])) continue; const rg = regiao(x / T, y / T); if (rg && (rg.k === 'lavrado' || rg.k === 'serra')) continue; if (!rg && bioma(x / T, y / T) > .35) continue;
      let ok = true; for (let r = 0; r <= 648 && ok; r += 72) for (let a = 0; a < 20 && ok; a++) { const X = x + Math.cos(a * TAU / 20) * r, Y = y + Math.sin(a * TAU / 20) * r; if (W.waterAt(X, Y) > -1.6 || W.trailAt(X, Y) > .02) ok = false; } if (!ok) continue;
      W.query(x - 640, y - 800, x + 640, y + 800, o => { const d = ODEF[o.type]; if (o.id !== undefined || o.lugar || o.perm || d.struct || d.caixa || d.build && o.type !== 'rochedo') ok = false; }); if (!ok) continue; this.planta(W, x, y, 'mf' + this.L.length);
    }
  },
  planta(W, x, y, id) {
    const s = rng(Math.round(x * 3 + y)), q = { id, x, y, o: [], tir: [], sul: s() < .6 ? 1 : -1, f: s() * TAU }, bota = (t, dx, dy, o = {}) => { const e = W.add(t, x + dx, y + dy, { v: s() * 3 | 0, ...o }); q.o.push(e); return e; };
    W.query(x - 620, y - 780, x + 620, y + 780, o => { const dx = o.x - x, dy = o.y - y, d = hyp(dx, dy / .88), f = dy * q.sul; if (d < this.RO + 62 || f > 0 && f < 760 && Math.abs(dx) < 120 + (f - 440) * .12 && ODEF[o.type].r) { q.tir.push(o); W.remove(o); } });
    // um anel de mata com uma passagem só, fechada por cipó. lado 1 = passagem embaixo, -1 = em cima
    const anel = (r0, lado, esc) => {
      const raio = a => r0 * (1 + .05 * Math.sin(a * 3 + q.f)), g = lado * Math.PI / 2, rg = raio(g), de = Math.asin(112 / rg), n = Math.ceil((TAU - 2 * de) * r0 * 1.05 / 56); for (let i = 0; i <= n; i++) { const a = g + de + (TAU - 2 * de) * i / n, r = raio(a); bota('troncada', Math.cos(a) * r, Math.sin(a) * r * .88, { s: esc * (.96 + s() * .08) }); } bota('cipofechado', 0, Math.sin(g + de) * (raio(g + de) + raio(g - de)) / 2 * .88, { s: 1.12 });
    };
    anel(this.RO, q.sul, 1.04); anel(this.RI, -q.sul, 1.04); const lado = s() < .5 ? 1 : -1, m = (this.RO + this.RI) / 2;
    bota('cipofechado', lado * m, 0, { s: 1.3 }); for (let i = 0; i < 9; i++) bota('espinheiro', -lado * (m - 84 + (i % 3) * 84), -62 + (i / 3 | 0) * 58, { s: 1.05 + s() * .2 }); bota('lama', -lado * m, 150, { s: 1.4 }); bota('lama', lado * m, -160, { s: 1.4 });
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + s() * .2, r = m + (s() - .5) * 130, k = s(), dx = Math.cos(a) * r, dy = Math.sin(a) * r * .88; if (Math.abs(dy) < 120) continue; bota(k < .36 ? 'cogluz' : k < .6 ? 'samambaia' : k < .8 ? 'raizes' : k < .92 ? 'erva' : 'cogumelo', dx, dy); }
    bota('bau', 0, -24, { id: id + 'b', loot: 'rico', v: 0 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .4; bota(i % 2 ? 'cogluz' : 'orquidea', Math.cos(a) * 128, Math.sin(a) * 96); }
    // em volta, árvores mais juntas, sem tapar a entrada
    for (let i = 0; i < 40; i++) { const a = s() * TAU, r = this.RO + 82 + s() * 130, dx = Math.cos(a) * r, dy = Math.sin(a) * r * .88; if (Math.abs(dx) < 190 && dy * q.sul > 0) continue; let ok = true; W.query(x + dx - 80, y + dy - 80, x + dx + 80, y + dy + 80, o => { if (ODEF[o.type].r && hyp(o.x - x - dx, o.y - y - dy) < 72) ok = false; }); if (ok) bota('arvore', dx, dy, { v: 8 + (s() * 3 | 0), s: 1 + s() * .2 }); }
    this.L.push(q); this.marca(q, this.L.length);
  },
  marca(q, v) { const c = 16 * T, r = this.RO + 90; for (let j = (q.y - r) / c | 0; j <= ((q.y + r) / c | 0); j++) for (let i = (q.x - r) / c | 0; i <= ((q.x + r) / c | 0); i++) this.I[j * this.Q + i] = v; },
  em(x, y) { const c = 16 * T, k = this.I ? this.I[(y / c | 0) * this.Q + (x / c | 0)] : 0; return k ? this.L[k - 1] : null; },
  dist: (q, x, y) => hyp(x - q.x, (y - q.y) / .88),
  sombra(x, y) { const q = this.em(x, y); if (!q) return 0; const d = this.dist(q, x, y); return d > this.RO + 80 ? 0 : .8 * smooth(this.RO + 70, this.RO - 110, d + (noise(x / T * .3, y / T * .3, 63) - .5) * 90); },
  // jogo salvo de antes: onde já havia casa, cama, coisa guardada ou o próprio herói, a mata continua como era
  confere() {
    if (World.map !== 'mata' || !this.L.length) return; if (typeof G.opened.mfx !== 'string') {
      const p = G.p, C = [[p.x, p.y]], r = this.RO + 150; if (G.home && G.home.map === 'mata') C.push([G.home.x, G.home.y]); if (G.nave) C.push([G.nave.x, G.nave.y]); for (const t of G.tes || []) C.push([t.x, t.y]); for (const d of G.drops) C.push([d.x, d.y]); for (const o of World.objs) if (ODEF[o.type].struct && !o.perm) C.push([o.x, o.y]);
      G.opened.mfx = this.L.filter(q => C.some(c => hyp(c[0] - q.x, c[1] - q.y) < r) || Base.perto(q.x, q.y, r)).map(q => q.id).join(',') || '-';
    } const X = G.opened.mfx.split(','); for (const q of this.L) if (!q.fora && X.includes(q.id)) this.tira(q);
  },
  tira(q) { const S = new Set(q.o); for (const o of q.o) { const c = World.cell(o.x, o.y), i = c.indexOf(o); if (i >= 0) c.splice(i, 1); o.gone = true; } World.objs = World.objs.filter(o => !S.has(o)); const ocupado = o => Base.perto(o.x, o.y, 90) || G.nave && hyp(o.x - G.nave.x, o.y - G.nave.y) < 260 || (G.tes || []).some(t => hyp(o.x - t.x, o.y - t.y) < 140) || World.objs.some(b => ODEF[b.type].struct && !b.perm && hyp(o.x - b.x, o.y - b.y) < 70); for (const o of q.tir.filter(o => !ocupado(o))) { o.gone = false; World.objs.push(o); World.cell(o.x, o.y).push(o); } q.fora = 1; this.marca(q, 0); World.chunks.clear(); World.job = null; if (Gfx.tufts) Gfx.tufts.fill(255); },
  tick(dt) {
    if (World.map !== 'mata' || Tuto.on() || (this.t -= dt) > 0) return; this.t = .5; const p = G.p, q = this.em(p.x, p.y); if (!q) return; const d = this.dist(q, p.x, p.y);
    if (!G.opened.mfv && d < this.RO + 80) { G.opened.mfv = 1; UI.msg('Dense forest. Find the curtain of flowering vines and cut your way in. A good machete or axe helps.', '#b8e88a'); save(); }
    if (d > this.RO - 60 || G.boss || G.opened[q.id + 'g'] || G.opened[q.id + 'b'] || G.ents.some(e => e.gd === q.id)) return;
    const l = p.lvl, B = l < 4 ? ['queixada', 'queixada'] : l < 9 ? ['onca', 'aranha'] : l < 15 ? ['onca', 'guariba', 'guariba'] : ['onca', 'onca', 'capelobo']; B.forEach((k, i) => mk(k, q.x - 60 + i * 60, q.y + 50, { gd: q.id, minion: 1, v: i })); Som.play('growl');
  }
};
{
  const m = World.monta; World.monta = function (k) { Fechada.L = []; Fechada.I = null; m.call(this, k); if (k === 'mata') Fechada.monta(this); };
  const gl = World.gloomAt; World.gloomAt = function (x, y) { const v = gl.call(this, x, y); return this.map === 'mata' && Fechada.I ? Math.max(v, Fechada.sombra(x, y)) : v; };
  const pm = putMap; putMap = function () { pm(); Fechada.confere(); }; const s = spawnTick; spawnTick = function (dt) { s(dt); Fechada.tick(dt); };
  const c = chop; chop = function (o, w) { if (o.type !== 'troncada') return c(o, w); o.shake = .2; Som.play('chop'); if (!(Fechada.av > G.t)) { Fechada.av = G.t + 5; UI.msg('The trunks are too thick here. Look for the curtain of flowering vines.', '#ffb14a'); } return true; };
  const mk0 = UI.marks; UI.marks = function () { const a = mk0.call(this); if (World.map === 'mata' && !this.open && !Tuto.on()) { const p = G.p; for (const q of Fechada.L) if (!q.fora && !G.opened[q.id + 'b'] && Math.abs(q.x - p.x) < 27 * T && Math.abs(q.y - p.y) < 27 * T) a.push([q.id, q, '#6fe07a', '']); } return a; };
  const mp = UI.map; UI.map = function () { mp.call(this); if (World.map !== 'mata') return; const q = $('#mapao').getContext('2d'), z = 900 / WS; for (const o of Fechada.L) { if (o.fora || !G.fog[(o.y / T / 3 | 0) * FOGN + (o.x / T / 3 | 0)]) continue; const x = o.x * z, y = o.y * z; ell(q, x, y, 9, 8, '#0a1a10'); ell(q, x, y, 7, 6, G.opened[o.id + 'b'] ? '#ffe28a' : '#3f8d46'); } };
}
