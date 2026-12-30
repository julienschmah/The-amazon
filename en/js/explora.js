'use strict';
// Explorar: regiões, mirantes, marcos, avião caído e outros lugares do mapa grande
const Explora = {
  t: 0, reg: '', cz: 0,
  nomeReg(k) { return k ? REGIOES[k] : null; },
  tick(dt) {
    if (World.map !== 'mata' || (this.t -= dt) > 0) return; this.t = .6; const p = G.p, r = regiao(p.x / T, p.y / T), k = r && r.w > .55 ? r.k : r ? this.reg : '';
    if (k !== this.reg) { this.reg = k; if (k) { const q = REGIOES[k], id = 'rg_' + k; if (!G.boss) UI.bossIntro(q); if (!G.opened[id]) { G.opened[id] = 1; gainXP(80); UI.msg('Region discovered: ' + q.n + '. Look for its marker stone.', '#9ff0c0'); Som.play('nivel'); save(); } } }
    if (!G.opened.vila && World.near(p.x, p.y, 'vila', 13)) { G.opened.vila = 1; gainXP(40); Som.play('nivel'); if (!G.boss) UI.bossIntro({ n: 'Good Hope Village', sub: 'Good people, strong coffee and football in the late afternoon' }); save(); }
    if (World.near(p.x, p.y, 'cachoeira', 6)) { p.hp = Math.min(p.maxhp, p.hp + 4); p.mana = Math.min(p.maxmana, p.mana + 3); if (!G.opened.cacho) { G.opened.cacho = 1; gainXP(60); UI.msg('The waterfall\'s water heals little by little. Stay close when you need it.', '#a8e6ff'); } }
  },
  revela(x, y, r) { const fx = x / T / 3 | 0, fy = y / T / 3 | 0, q = Math.ceil(r / 3); for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (i * i + j * j < q * q && fx + i >= 0 && fx + i < FOGN && fy + j >= 0 && fy + j < FOGN) G.fog[(fy + j) * FOGN + fx + i] = 1; },
  // jogo salvo na versão 4: o mapa antigo virou o miolo do novo
  migra(s) {
    const d = OFF * T, mata = m => (m || 'mata') === 'mata'; if (mata(s.map)) { s.p.x += d; s.p.y += d; } if (s.home && mata(s.home.map)) { s.home.x += d; s.home.y += d; }
    for (const q of (s.sts && s.sts.mata) || []) { q[1] += d; q[2] += d; } for (const q of (s.chao && s.chao.mata) || []) { q[2] += d; q[3] += d; } if (s.nave) { s.nave.x += d; s.nave.y += d; } for (const q of s.tes || []) { q.x += d; q.y += d; }
    const f = s.fogs && s.fogs.mata, a = f ? Math.round(Math.sqrt(f.length)) : 0, n = MATA / 3, o = OFF / 3; if (a && a < n) { const u = new Uint8Array(n * n); for (let j = 0; j < a; j++) for (let i = 0; i < a; i++) if (f[j * a + i] === '1') u[(j + o) * n + i + o] = 1; s.fogs.mata = Array.from(u).join(''); }
    for (const k in s.opened) if (/^(n|gr)\d/.test(k)) delete s.opened[k]; if (s.tut !== undefined && s.tut < 13) s.tut++; s.opened.mala1 = s.opened.mala2 = s.opened.aviao = 1;
  },
  benca: { serra: ['Stone skin', 'You take 6% less damage.'], nevoa: ['Firefly eye', 'Magic recovers 20% faster.'], varzea: ['Egret\'s step', 'Mud and shallow water don\'t slow you down.'], lavrado: ['Grassland wind', 'Running costs 20% less stamina.'], flores: ['Honey of life', 'Health recovers 40% faster.'], castanhal: ['Nut gatherer\'s arm', 'You fell trees and break rocks 40% faster.'] }
};
const marco = k => !!(G.opened && G.opened['mc_' + k]) && !deFora();
Object.assign(USE, {
  mirante: { r: 62, t: o => G.opened[o.id] ? null : 'Climb the lookout', f(o) { G.opened[o.id] = 1; Explora.revela(o.x, o.y, 58); gainXP(50); Som.play('nivel'); UI.fade('You can see far from up there'); UI.msg('The surrounding map has been revealed.', '#9ff0c0'); save(); } },
  marco: { r: 74, t: o => G.opened[o.id] ? null : 'Touch the marker stone', f(o) { G.opened[o.id] = 1; gainXP(120); Som.play('win'); part(o.x, o.y, 50, ['#8dffa8', '#fff', '#ffe28a'], { glow: 1, up: 220, spd: 160 }); const b = Explora.benca[o.k], n = Object.keys(REGIOES).filter(marco).length; $('#premio h2').textContent = 'Marker stone: ' + REGIOES[o.k].n; $('#premio p').textContent = b[0] + ': ' + b[1] + '\n\nBlessings found: ' + n + ' of 6.' + (n === 6 ? ' All of them! You gained 30 more maximum health.' : ''); calcStats(); UI.prize('cristal'); save(); } },
  gigante: { r: 105, t: o => !o.vovo || G.opened.vovo ? null : 'Listen to the oldest tree', f(o) { G.opened.vovo = 1; G.p.pts += 1; gainXP(150); Som.play('win'); $('#premio h2').textContent = 'Grandma Nut Tree'; $('#premio p').textContent = '"A thousand years, child. I\'ve seen rivers move and people change their minds. Plant a house, plant food, plant a friend. The rest grows on its own."\n\nYou earned 1 skill point.'; UI.prize('castanha'); UI.dirty = true; save(); } },
  mala: { r: 52, t: o => G.opened[o.id] ? null : 'Open the suitcase', f(o) { G.opened[o.id] = 1; Som.play('craft'); gainXP(10); const L = o.id === 'mala1' ? [['tecido', 3], ['remedio', 1], ['castanha', 2]] : [['s_milho', 3], ['s_abobora', 2], ['corda', 1]]; for (const [k, n] of L) drop(k, n, o.x, o.y + 16); } },
  aviao: { r: 150, t: () => G.opened.aviao ? null : 'Search the plane', f(o) { G.opened.aviao = 1; Som.play('hit'); Som.play('craft'); gainXP(15); part(o.x, o.y - 20, 16, ['#dcdad0', '#c22a22', '#8d9498']); for (const [k, n] of [['sucata', 6], ['tecido', 2], ['agua', 1]]) drop(k, n, o.x - 20 + rnd(-30, 30), o.y + 40); UI.msg('Metal sheets, cloth and a little water. There\'s plenty to make use of.', '#ffe9b0'); } },
  destroco: { r: 48, t: o => G.opened['ds' + Math.round(o.x) + '_' + Math.round(o.y)] ? null : 'Strip scrap', f(o) { G.opened['ds' + Math.round(o.x) + '_' + Math.round(o.y)] = 1; Som.play('hit'); o.shake = .3; drop('sucata', 3, o.x, o.y + 14); } },
  seringueira: { r: 46, t: o => o.ready <= G.t ? 'Tap the rubber tree' : null, f(o) { o.ready = G.t + 260; o.shake = .2; Som.play('chop'); give('latex', 2, o.x, o.y - 20); gainXP(2, true); G.tf.latex = 1; } },
  colmeiam: { r: 48, t: o => o.ready <= G.t ? 'Harvest honey' : null, f(o) { o.ready = G.t + 380; o.shake = .3; Som.play('pick'); give('mel', 2, o.x, o.y - 30); if (!(G.p.w === 'tocha') && Math.random() < .6) { hurt(6, o.x, o.y, { kb: 90 }); UI.msg('The bees didn\'t like that. With a torch in hand, the smoke calms them.', '#ffd9a0'); } } },
  pocov: { r: 58, t: () => 'Drink from the well', f(o) { bebe(o); } },
  bola: { r: 40, t: () => 'Kick the ball', f(o) { const p = G.p, a = Math.atan2(o.y - p.y, o.x - p.x); o.vx = Math.cos(a) * 420; o.vy = Math.sin(a) * 420; Som.play('hit'); } }
});
// enche a cabaça, ou a moringa quando se está no Egito, sem repetir até dar certo: lá a água tem outro nome
function encheAgua() { const i = G.p.inv, k = noMar() ? 'agualp' : naNorte() ? 'agualn' : naGrecia() ? 'aguag' : noNilo() ? 'aguan' : 'agua'; i[k] = Math.max(5, i[k] || 0); UI.dirty = true; }
function bebe(o) { const p = G.p; if (p.wcd > G.t) return; p.wcd = G.t + .7; p.sede = Math.min(100, p.sede + 34); encheAgua(); if (p.inv.regador && (p.rega || 0) < 12) { p.rega = 12; text(p.x, p.y - 50, 'Watering can full', '#a8e6ff'); } text(p.x, p.y - 34, 'Gourds full', '#a8e6ff'); Som.play('drink'); G.tf.agua = 1; part(o.x, o.y, 6, '#a8e6ff'); }
// chão sem capim nos lugares novos
{ const b = World.bare; World.bare = function (x, y) { if (b.call(this, x, y)) return true; if (this.map !== 'mata') return false; for (const [k, r] of [['queda', 6], ['vila', 12], ['geo1', 7], ['geo2', 7], ['seringal', 4], ['vovo', 4]]) { const p = this.places[k]; if (p && hyp(x - p.x, y - p.y) < r * T) return true; } return !!(this.pisos && this.pisos.has((y / T | 0) * N + (x / T | 0))); }; }
// bênçãos dos marcos
{ const d = defMul; defMul = () => d() * (marco('serra') ? .94 : 1) * (Oficina.on('casca') ? .85 : 1); }
{ const c = chop; chop = function (o, w) { return c(o, marco('castanhal') ? Object.assign({}, w, { chop: w.chop * 1.4, mine: w.mine * 1.4 }) : w); }; const s = calcStats; calcStats = function () { s(); if (Object.keys(REGIOES).every(marco)) G.p.maxhp += 30; G.p.maxhp += Oficina.vida(); }; const r = regenMana; regenMana = function (dt) { r(dt); if (marco('nevoa')) G.p.mana = Math.min(G.p.maxmana, G.p.mana + .7 * dt); if (marco('flores') && G.p.fome > 45 && G.p.sede > 45) G.p.hp = Math.min(G.p.maxhp, G.p.hp + .45 * dt); if (marco('lavrado') && G.p.run) G.p.folego = Math.min(100, G.p.folego + 2.8 * dt); }; const fr = Ev.freio; if (fr) Ev.freio = function (p) { const v = fr.call(this, p); return marco('varzea') ? Math.max(v, .92) : v; }; }
// baús ricos dos lugares escondidos
{ const it = interact; interact = function () {
  const b = target(); if (!b) return; if (b.fn) return b.fn(); if (b.o && b.o.type === 'bau' && b.o.loot === 'rico' && !G.opened[b.o.id]) { const o = b.o; G.opened[o.id] = 1; gainXP(60); Som.play('nivel'); part(o.x, o.y, 30, ['#ffe28a', '#fff'], { glow: 1, up: 200 }); const L = pick([[['barra', 3], ['pepita', 4], ['cristal', 2]], [['pepita', 5], ['tecido', 4], ['remedio', 2]], [['barra', 4], ['corda', 3], ['cristal', 3]]]); for (const [k, n] of L) drop(k, n, o.x + rnd(-20, 20), o.y + 18); return; } it();
}; }
// nomes no mapa: regiões, vila, mirantes e marcos descobertos
{ const m = UI.marks; UI.marks = function () { const a = m.call(this); if (World.map !== 'mata') return a; const P = World.places; if (G.opened.vila) a.push(['vila', P.vila, '#ffb14a', 'Good Hope Village']); if (!G.opened.aviao || Tuto.on()) a.push(['queda', P.queda, '#e8e4d8', 'Plane']); for (const k in REGIOES) if (marco(k)) a.push(['marco_' + k, P['marco_' + k], '#7dfff0', 'Marker stone']); if (G.opened.cacho) a.push(['cachoeira', P.cachoeira, '#7ac8ff', 'Waterfall']); const c = Base.centro(); if (c) a.push(['base', c, '#ff8fd0', 'Your base']); return a; };
  const mp = UI.map; UI.map = function () { mp.call(this); if (World.map !== 'mata') return; const q = $('#mapao').getContext('2d'), z = 900 / WS; q.save(); q.globalAlpha = .9; for (const k in REGIOES) if (G.opened['rg_' + k]) { const r = REGIOES[k]; q.font = 'italic 700 22px Georgia,serif'; q.textAlign = 'center'; q.lineWidth = 5; q.strokeStyle = 'rgba(6,16,10,.75)'; const x = clamp((r.x + OFF) * T * z, 130, 770), y = (r.y + OFF) * T * z + 30; q.strokeText(r.n, x, y); q.fillStyle = '#fff2c8'; q.fillText(r.n, x, y); } q.restore(); };
  // mapa mais nítido, pintado por partes: primeiro em volta de você
  UI.base = function () {
    if (!this._b) { const s = World.map === 'rata' ? 420 : 760, c = mkCanvas(s, s), q = c.getContext('2d'), k = 40, L = []; for (let y = 0; y < s; y += k) for (let x = 0; x < s; x += k) L.push([x, y]); const px = G.p ? G.p.x / WS * s : s / 2, py = G.p ? G.p.y / WS * s : s / 2; L.sort((a, b) => hyp(b[0] + 20 - px, b[1] + 20 - py) - hyp(a[0] + 20 - px, a[1] + 20 - py)); q.fillStyle = '#4a6a34'; q.fillRect(0, 0, s, s); this._b = c; this._bl = { L, s, k, q }; this.pinta(12); } return this._b;
  };
  UI.pinta = function (n) { const J = this._bl; if (!J) return; const o = [0, 0, 0]; while (n-- > 0 && J.L.length) { const [x0, y0] = J.L.pop(), w = Math.min(J.k, J.s - x0), h = Math.min(J.k, J.s - y0), im = J.q.createImageData(w, h); for (let j = 0, i = 0; j < h; j++) for (let x = 0; x < w; x++, i += 4) { World.ground((x0 + x + .5) * WS / J.s, (y0 + j + .5) * WS / J.s, o); im.data[i] = o[0]; im.data[i + 1] = o[1]; im.data[i + 2] = o[2]; im.data[i + 3] = 255; } J.q.putImageData(im, x0, y0); } if (!J.L.length) this._bl = null; };
  const tk = UI.tick, mi = UI.map; UI.tick = function (dt) { if (this._bl && G.p) this.pinta(this.open === 'mapa' ? 12 : 1); tk.call(this, dt); }; UI.map = function () { this.base(); this.pinta(999); mi.call(this); };
}
// a vila também serve para viajar pela trilha
{ const a = Abrigo.all; Abrigo.all = function () { const L = a.call(this); if (G.opened.vila) L.push(['vila', 'Good Hope Village']); const c = Base.centro(); if (c) { World.places.base = c; L.push(['base', 'Your base']); } return L; }; }
