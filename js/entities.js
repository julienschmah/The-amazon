'use strict';
function mk(type, x, y, o = {}) {
  const def = LEGENDS[type] || ANIMALS[type], e = Object.assign({ type, def, x, y, hx: x, hy: y, r: def.r, hp: def.hp, maxhp: def.hp, f: 1, t: rnd(0, 2), st: '', an: rnd(0, 9), kx: 0, ky: 0, cd: rnd(.5, 1.5), angry: 0, a: rnd(0, TAU), wx: 0, wy: 0, lx: x, ly: y }, o);
  e.hp = e.maxhp = def.hp * foeMul() * (LEGENDS[type] && deFora() ? (naNorte() ? ZeroN : naGrecia() ? ZeroG : Zero).vida(type) : 1); if (LEGENDS[type]) e.boss = true; if (def.snake) e.segs = Array.from({ length: def.snake }, () => ({ x, y })); if (type === 'queixada') e.herd = 1; G.ents.push(e); return e;
}
function step(e, vx, vy, dt, o = {}) {
  if (e.pois > 0) { vx *= .6; vy *= .6; } const ox = e.x, oy = e.y; e.x += (vx + e.kx) * dt; e.y += (vy + e.ky) * dt; e.kx *= Math.exp(-7 * dt); e.ky *= Math.exp(-7 * dt);
  if (!e.fly) { const d = e.def, bad = (x, y) => { const w = World.waterAt(x, y); return d.water || o.water ? w < .7 : d.amph ? false : d.wet ? w < -4 : w > .9; }; if (bad(e.x, e.y) && !bad(ox, oy)) { e.x = ox; e.y = oy; e.a += rnd(1.5, 4); e.blocked = 1; } collide(e, e.r * .7); }
  if (Math.abs(vx) > 6) e.f = vx > 0 ? 1 : -1; e.mv = hyp(vx, vy); e.an += e.mv * dt * .055;
}
function chain(segs, x, y, gap) { let px = x, py = y; for (const s of segs) { const dx = s.x - px, dy = s.y - py, d = hyp(dx, dy) || 1; if (d > gap) { s.x = px + dx / d * gap; s.y = py + dy / d * gap; } px = s.x; py = s.y; } }
const go = (e, a, v, dt, o) => step(e, Math.cos(a) * v, Math.sin(a) * v, dt, o);
function wander(e, dt, v = .3) { e.t -= dt; if (e.t < 0) { e.t = rnd(1.2, 4); e.rest = Math.random() < .45; e.a = hyp(e.x - e.hx, e.y - e.hy) > 420 ? Math.atan2(e.hy - e.y, e.hx - e.x) : rnd(0, TAU); } go(e, e.a, e.rest ? 0 : e.def.spd * v, dt); }
function fan(e, type, a, n, sp, v, dmg, ex) { for (let i = 0; i < n; i++) shoot('e', type, e.x, e.y, a + (i - (n - 1) / 2) * sp, v, dmg, Object.assign({ t: 2.4 }, ex)); }
function bater(e, d, a, ex) { if (e.falso) { if (d < e.r + G.p.r + 5) Delirio.poof(e); return; } if (d < e.r + G.p.r + 5) hurt(e.def.dmg || a, e.x, e.y, ex); }
// fogueiras espantam os bichos
function scared(e) { let f = null; World.query(e.x - 190, e.y - 190, e.x + 190, e.y + 190, o => { if ((o.type === 'fogueira' || o.type === 'braseirof' || o.type === 'lareirag' || o.type === 'fogueiran') && hyp(o.x - e.x, o.y - e.y) < 185) f = o; }); return f; }
const AI = {
  flee(e, dt, d, a) { if (e.tuto && Tuto.on()) { const h = World.places.casa, q = hyp(e.x - h.x, e.y - h.y - 120); if (q > 560) return go(e, Math.atan2(h.y + 120 - e.y, h.x - e.x) + Math.sin(e.an) * .5, e.def.spd * 1.1, dt); if (d < 170) return go(e, a + Math.PI + Math.sin(e.an) * .4, e.def.spd * .95, dt); } if (d < 170 || e.angry > 0) go(e, a + Math.PI + Math.sin(e.an) * .4, e.def.spd * 1.35, dt); else wander(e, dt); },
  fish(e, dt, d, a) { if (d < 130) go(e, a + Math.PI, e.def.spd * 1.7, dt); else wander(e, dt, .6); },
  sapo(e, dt, d) { e.t -= dt; if (e.t < 0) { e.t = rnd(.8, 2.4); e.a = rnd(0, TAU); e.hop = .35; } if (e.hop > 0) { e.hop -= dt; go(e, e.a, 130, dt); } else step(e, 0, 0, dt); if (d < 22) hurt(4, e.x, e.y, { poison: 3 }); },
  chase(e, dt, d, a) { if (d < 330 || e.angry > 0) { go(e, a + Math.sin(e.an * 2) * .5, e.def.spd, dt); bater(e, d, 0, { poison: e.def.poison }); } else wander(e, dt); },
  charge(e, dt, d, a) { if (e.angry <= 0) { if (d < 90) e.angry = 7; return wander(e, dt); } if (e.st === 'run') { go(e, e.ra, 330, dt); bater(e, d); if ((e.cd -= dt) < 0) { e.st = ''; e.cd = rnd(.7, 1.4); } } else { go(e, a, d > 220 ? e.def.spd : 40, dt); if ((e.cd -= dt) < 0 && d < 260) { e.st = 'run'; e.ra = a; e.cd = .85; } } },
  onca(e, dt, d, a) {
    const calm = e.type === 'onca' && poder('curupira') && e.angry <= 0; if (calm || d > 480 && e.angry <= 0) return wander(e, dt);
    if (e.st === 'crouch') { step(e, 0, 0, dt); if ((e.cd -= dt) < 0) { e.st = 'leap'; e.ra = a; e.cd = .42; Som.play('roar'); } }
    else if (e.st === 'leap') { go(e, e.ra, 620, dt); e.z = Math.sin(clamp(e.cd / .42, 0, 1) * Math.PI) * 24; bater(e, d, 0, { kb: 280 }); if ((e.cd -= dt) < 0) { e.st = 'back'; e.z = 0; e.cd = rnd(1, 1.8); e.sd = pick([-1, 1]); } }
    else if (e.st === 'back') { go(e, a + (d < 200 ? 2 : 1.3) * e.sd, e.def.spd, dt); if ((e.cd -= dt) < 0) e.st = ''; }
    else { go(e, a, e.def.spd * (d > 260 ? .75 : 1), dt); if (d < 200) { e.st = 'crouch'; e.cd = .48; } }
  },
  jacare(e, dt, d, a) { if (e.st === 'bite') { go(e, e.ra, 400, dt, { free: 0 }); bater(e, d, 0, { kb: 260 }); if ((e.cd -= dt) < 0) { e.st = ''; e.cd = 1.7; } return; } e.cd -= dt; if (d < 330 && World.waterAt(G.p.x, G.p.y) > -4 || e.angry > 0) { go(e, a, e.def.spd, dt); if (d < 135 && e.cd < 0) { e.st = 'bite'; e.ra = a; e.cd = .4; Som.play('splash'); } } else wander(e, dt, .4); },
  sucuri(e, dt, d, a) { if (d < 280 || e.angry > 0) { go(e, a + Math.sin(e.an * 1.4) * .7, d < 100 ? 140 : e.def.spd, dt); if (d < e.r + 18) hurt(9, e.x, e.y, { slow: 1.3, kb: 20 }); } else wander(e, dt, .5); },
  piranha(e, dt, d, a) { if (!poder('iara') && d < 340 && World.waterAt(G.p.x, G.p.y) > .7) { go(e, a + Math.sin(e.an * 3) * .5, e.def.spd, dt); bater(e, d, 0, { kb: 60 }); } else if (poder('iara') && d < 160) go(e, a + Math.PI, 200, dt); else wander(e, dt, .5); },
  gun(e, dt, d, a) {
    if (d > 560 && e.angry <= 0) return wander(e, dt, .35); e.f = Math.cos(a) > 0 ? 1 : -1; e.aim = a; e.cd -= dt;
    if (e.st === 'aim') { step(e, 0, 0, dt); if (e.cd < 0) { shoot('e', 'bala', e.x, e.y, a + rnd(-.07, .07), 560, 13); Som.play('shot'); part(e.x + Math.cos(a) * 28, e.y, 4, '#ffe28a', { glow: 1, life: .25 }); e.st = ''; e.cd = rnd(1.2, 2.2); e.sd = pick([-1, 1]); } }
    else { go(e, d > 320 ? a : d < 170 ? a + Math.PI : a + 1.57 * (e.sd || 1), e.def.spd, dt); e.f = Math.cos(a) > 0 ? 1 : -1; if (e.cd < 0 && d < 470) { e.st = 'aim'; e.cd = .55; } }
  }
};
// ---------- comportamento das lendas ----------
const BOSS = {
  saci(e, dt, d, a) {
    e.t -= dt; e.weak = 1; if (!e.st) { e.st = 'gira'; e.t = 3; }
    if (e.st === 'gira') { e.weak = .45; e.wob = (e.wob || 0) + dt * 3; go(e, a + Math.sin(e.wob) * 1.1, 238, dt); if (Math.random() < .6) part(e.x, e.y, 1, ['#c9a56b', '#7a9a4a', '#e8dcc0'], { spd: 130, up: 160, size: 6 }); if (d < 40 && hurt(7, e.x, e.y)) { e.t = Math.min(e.t, .25); const k = Object.keys(G.p.inv).filter(k => !KEEP(k)); if (k.length) { const q = pick(k), n = Math.min(3, G.p.inv[q]); take(q, n); (e.loot = e.loot || []).push([q, n]); UI.msg('O Saci roubou ' + n + ' ' + ITEMS[q].n + '!', '#ffb14a'); } } if (e.t < 0) { e.st = 'ri'; e.t = 2; Som.play('laugh'); } }
    else if (e.st === 'ri') { step(e, 0, 0, dt); if (e.t < 1 && !e.thr) { e.thr = 1; fan(e, 'brasa', a, e.hp < e.maxhp / 2 ? 5 : 3, .28, 330, 7); Som.play('fire'); } if (e.t < 0) { e.st = 'gira'; e.t = rnd(2.4, 3.6); e.thr = 0; } }
  },
  curupira(e, dt, d, a) {
    e.t -= dt; e.cd -= dt; e.sg = (e.sg === undefined ? 5 : e.sg) - dt; if (e.sd === undefined || Math.random() < dt * .4) e.sd = pick([-1, 1]);
    if (e.st === 'assobio') { step(e, 0, 0, dt); if (e.t < 0) { e.st = ''; if (d < 520) { G.p.conf = 3; UI.msg('O assobio confundiu você! Os controles estão invertidos.', '#ff9d4d'); } } return; }
    if (e.st === 'salto') { go(e, e.ra, 480, dt); e.z = Math.sin(clamp(e.t / .5, 0, 1) * Math.PI) * 60; if (e.t < 0) { e.st = ''; e.z = 0; zone('onda', e.x, e.y, 10, .55, { spd: 330, dmg: 10 }); Som.play('slam'); G.shake = 6; } return; }
    go(e, d > 290 ? a : d < 190 ? a + Math.PI : a + 1.5 * e.sd, 185, dt); e.f = Math.cos(a) > 0 ? 1 : -1;
    if (e.cd < 0) { fan(e, 'fogo', a, e.hp < e.maxhp / 2 ? 3 : 1, .3, 390, 10, { boom: 1, r: 9 }); Som.play('fire'); e.cd = rnd(1, 1.7); if (Math.random() < .28) { e.st = 'salto'; e.ra = a; e.t = .5; } }
    if (e.sg < 0) { e.sg = 11; e.st = 'assobio'; e.t = .95; Som.play('whistle'); } if (e.hp < e.maxhp / 2 && !e.call) { e.call = 1; UI.msg('O Curupira chamou as queixadas!', '#ff9d4d'); for (let i = 0; i < 2; i++) mk('queixada', e.x + rnd(-80, 80), e.y + rnd(-60, 60), { angry: 99, minion: 1 }); }
  },
  iara(e, dt, d, a) {
    e.t -= dt; e.cd -= dt; const L = World.places.iara; e.immune = e.st === 'fundo'; e.imsg = 'Mergulhou!';
    if (!e.st) { e.st = 'ataca'; e.t = 5; }
    if (e.st === 'ataca') { go(e, Math.sin(e.an + G.t) * 3, 45, dt, { water: 1 }); e.f = Math.cos(a) > 0 ? 1 : -1; if (e.cd < 0) { e.cd = e.hp < e.maxhp / 2 ? .95 : 1.35; const k = Math.random(); if (k < .6) fan(e, 'agua', a, 3 + (e.hp < e.maxhp / 2 ? 2 : 0), .2, 340, 11, { r: 9 }); else for (let i = 0; i < 4; i++) zone('aviso', G.p.x + (i ? rnd(-130, 130) : 0), G.p.y + (i ? rnd(-110, 110) : 0), 42, .85, { dmg: 14 }); Som.play('splash'); } if (e.t < 0) { e.st = 'canto'; e.t = 3.2; Som.play('song'); UI.msg('A Iara está cantando. Corra para longe da água!', '#8fe3ff'); } }
    else if (e.st === 'canto') { step(e, 0, 0, dt); if (d < 620) { G.p.pullx = Math.cos(a + Math.PI) * 128; G.p.pully = Math.sin(a + Math.PI) * 128; if (d < 48) hurt(16, e.x, e.y, { kb: 420 }); } if (Math.random() < .3) part(e.x, e.y - 30, 1, ['#ffd9ec', '#8fe3ff'], { spd: 60, g: -50, life: 1.3, glow: 1 }); if (e.t < 0) { e.st = 'fundo'; e.t = 1.4; Som.play('splash'); part(e.x, e.y, 20, '#a8e6ff'); } }
    else if (e.t < 0) { for (let i = 0; i < 30; i++) { const q = rnd(0, TAU), r = rnd(0, 6) * T, x = L.x + Math.cos(q) * r, y = L.y + Math.sin(q) * r; if (World.waterAt(x, y) > 1 && hyp(x - G.p.x, y - G.p.y) > 150) { e.x = x; e.y = y; break; } } e.st = 'ataca'; e.t = rnd(4, 6); Som.play('splash'); part(e.x, e.y, 24, '#a8e6ff'); }
  },
  boitata(e, dt, d, a) {
    if (!e.segs) e.segs = Array.from({ length: 22 }, () => ({ x: e.x, y: e.y })); e.t -= dt; e.cd -= dt; e.fly = 1; if (e.ha === undefined) e.ha = a;
    const fast = e.st === 'bote', want = fast ? a : a + 1.25 + Math.sin(G.t * .8) * .5; e.ha += clamp(angDiff(e.ha, d > 420 ? a : want), -(fast ? 1.5 : 2.6) * dt, (fast ? 1.5 : 2.6) * dt); go(e, e.ha, fast ? 360 : 225, dt); chain(e.segs, e.x, e.y, 17);
    if ((e.fr = (e.fr || 0) - dt) < 0) { e.fr = fast ? .11 : .3; const s = e.segs[12]; zone('fogo', s.x, s.y, 24, 3.2, { dmg: 6 }); } if (d < e.r + 16) hurt(17, e.x, e.y); else if (e.segs.some(s => hyp(s.x - G.p.x, s.y - G.p.y) < 25)) hurt(10, e.x, e.y);
    if (e.cd < 0 && !fast) { e.cd = rnd(1.4, 2.2); fan(e, 'fogo', a, e.hp < e.maxhp / 2 ? 5 : 3, .25, 330, 12, { boom: 1, r: 9 }); Som.play('fire'); } if (e.t < 0) { e.st = fast ? '' : 'bote'; e.t = fast ? rnd(3, 5) : 1.8; if (!fast) Som.play('fire'); }
  },
  matinta(e, dt, d, a) {
    e.t -= dt; e.cd -= dt; if (!e.st) { e.st = 'voa'; e.t = 4; Som.play('whistle'); } e.fly = e.st === 'voa'; e.immune = e.st === 'voa'; e.imsg = 'Ela está no ar!';
    if (e.st === 'voa') { e.z = lerp(e.z || 0, 75, dt * 4); go(e, a + (d < 210 ? 1.7 : .5), 250, dt); if (e.cd < 0) { e.cd = .6; zone('aviso', G.p.x + rnd(-50, 50), G.p.y + rnd(-50, 50), 36, .75, { dmg: 13, snd: 'swing', cols: ['#4b3a5e', '#8a6fb0', '#2a2036'] }); } if (e.t < 0 && World.waterAt(e.x, e.y) < -.3) { e.st = 'chao'; e.t = 4.2; e.call = 0; } }
    else { e.z = lerp(e.z || 0, 0, dt * 8); step(e, 0, 0, dt); e.f = Math.cos(a) > 0 ? 1 : -1; if (!e.call && e.t < 3.5) { e.call = 1; Som.play('whistle'); const n = e.hp < e.maxhp / 2 ? 6 : 4; for (let i = 0; i < n; i++) shoot('e', 'coruja', e.x, e.y, a + (i - n / 2) * .7, 215, 11, { home: 1.7, t: 3.6, ghost: 1, r: 10 }); } if (e.t < 0) { e.st = 'voa'; e.t = rnd(3.5, 5); e.cd = .8; } }
  },
  mula(e, dt, d, a) {
    e.t -= dt; e.weak = 1; if (!e.st) { e.st = 'mira'; e.t = 1; e.n = 0; }
    if (e.st === 'mira') { e.f = Math.cos(a) > 0 ? 1 : -1; e.ra = a; step(e, 0, 0, dt); if (e.t < 0) { e.st = 'galope'; e.t = clamp(d / 540 + .35, .6, 1.4); Som.play('roar'); } }
    else if (e.st === 'galope') { go(e, e.ra, 560, dt); if ((e.fr = (e.fr || 0) - dt) < 0) { e.fr = .1; zone('fogo', e.x, e.y, 23, 2.4, { dmg: 6 }); } if (d < e.r + 20) hurt(24, e.x, e.y, { kb: 420 }); if (e.t < 0 || e.blocked) { e.blocked = 0; if (++e.n % 3) { e.st = 'mira'; e.t = e.hp < e.maxhp / 2 ? .45 : .7; } else { e.st = 'cansa'; e.t = 2.6; } } }
    else { e.weak = 1.6; step(e, 0, 0, dt); if ((e.cd -= dt) < 0) { e.cd = .13; if (e.t > 1.1) shoot('e', 'fogo', e.x + e.f * 25, e.y, a + rnd(-.45, .45), 330, 8, { t: .7 }); } if (e.t < 0) { e.st = 'mira'; e.t = .8; } }
  },
  mapinguari(e, dt, d, a) {
    e.t -= dt; e.weak = .6; if (!e.st) { e.st = 'anda'; e.t = 2; }
    if (e.st === 'anda') { go(e, a, e.hp < e.maxhp / 2 ? 128 : 96, dt); if (d < 92) { e.st = 'soco'; e.t = .6; } else if (e.t < 0) { e.st = pick(['ruge', 'pedra', 'pedra']); e.t = e.st === 'ruge' ? 2.8 : .7; if (e.st === 'ruge') { Som.play('roar'); G.shake = 9; UI.msg('A boca abriu! Ataque agora!', '#ffe14d'); } } }
    else if (e.st === 'soco') { step(e, 0, 0, dt); if (e.t < 0) { zone('onda', e.x, e.y, 25, .85, { spd: 350, dmg: 23 }); if (e.hp < e.maxhp / 2) zone('onda', e.x, e.y, 1, 1.3, { spd: 230, dmg: 18 }); Som.play('slam'); G.shake = 13; part(e.x, e.y, 24, '#a59a80', { up: 200, size: 8, z: 0 }); if (d < 92) hurt(24, e.x, e.y, { kb: 400 }); e.st = 'anda'; e.t = rnd(1.4, 2.8); } }
    else if (e.st === 'pedra') { step(e, 0, 0, dt); e.f = Math.cos(a) > 0 ? 1 : -1; if (e.t < 0) { fan(e, 'pedregulho', a, e.hp < e.maxhp / 2 ? 3 : 1, .3, 400, 20, { boom: 40, r: 15 }); Som.play('swing'); e.st = 'anda'; e.t = rnd(1.5, 3); } }
    else { e.weak = 2; step(e, 0, 0, dt); if ((e.cd -= dt) < 0) { e.cd = .7; zone('fedor', e.x + Math.cos(a) * rnd(60, 230), e.y + Math.sin(a) * rnd(60, 230), 62, 3, { dmg: 6 }); } if (e.t < 0) { e.st = 'anda'; e.t = rnd(2, 3); } }
  },
  boiuna(e, dt, d, a) {
    if (!e.segs) { e.segs = Array.from({ length: 30 }, () => ({ x: e.x, y: e.y })); e.ha = 0; } const L = World.places.boiuna, ph = e.hp < e.maxhp * .35 ? 2 : e.hp < e.maxhp * .7 ? 1 : 0; e.t -= dt; e.cd -= dt; e.fly = 1; e.weak = 1;
    if (ph > (e.ph || 0)) { e.ph = ph; Som.play('roar'); G.shake = 14; UI.msg(ph === 1 ? 'As águas se revoltam!' : 'A Boiúna está furiosa!', '#ffb14a'); for (let i = 0; i < 2 + ph; i++) { const q = rnd(0, TAU); mk('piranha', L.x + Math.cos(q) * 260, L.y + Math.sin(q) * 260, { minion: 1 }); } const n = World.land(World.places.altar.x / T + 6, World.places.altar.y / T + 7, .6); mk('jacare', n.x, n.y, { minion: 1, angry: 99 }); }
    if (!e.st) { e.st = 'nada'; e.t = 4; }
    if (e.st === 'nada') { const pa = Math.atan2(G.p.y - L.y, G.p.x - L.x) + Math.sin(G.t * .55) * 1, R = 7.6 * T, tx = L.x + Math.cos(pa) * R, ty = L.y + Math.sin(pa) * R; e.ha += clamp(angDiff(e.ha, Math.atan2(ty - e.y, tx - e.x)), -2.7 * dt, 2.7 * dt); go(e, e.ha, 210 + ph * 35, dt); if (e.cd < 0) { e.cd = 1.45 - ph * .3; const k = Math.random(); if (k < .5) fan(e, 'agua', a, 5 + ph * 2, .19, 360, 13, { r: 11, t: 2.8 }); else if (k < .75) for (let i = 0; i < 5 + ph * 2; i++) zone('aviso', G.p.x + (i ? rnd(-190, 190) : 0), G.p.y + (i ? rnd(-150, 150) : 0), 46, .95, { dmg: 16 }); else zone('onda', e.x, e.y, 30, 2.1, { spd: 300, dmg: 15 }); Som.play('splash'); } if (e.t < 0) { if (Math.random() < .55) { e.st = 'mira'; e.t = .8; Som.play('roar'); } else { e.st = 'espiral'; e.t = 2.4; e.sp = a; } } }
    else if (e.st === 'mira') { e.ra = a; step(e, 0, 0, dt); e.ha = a; if (e.t < 0) { e.st = 'bote'; e.t = clamp((d + 60) / 640, .4, 1.1); } }
    else if (e.st === 'bote') { go(e, e.ra, 640, dt); if (d < e.r + 20) hurt(28, e.x, e.y, { kb: 420 }); if (e.t < 0) { e.st = 'presa'; e.t = 1.7; G.shake = 12; Som.play('slam'); zone('onda', e.x, e.y, 20, .8, { spd: 340, dmg: 17 }); } }
    else if (e.st === 'presa') { e.weak = 1.5; step(e, 0, 0, dt); if (e.t < 0) { e.st = 'nada'; e.t = rnd(4, 6); } }
    else { step(e, 0, 0, dt); e.sp += dt * 2.4; if (e.cd < 0) { e.cd = .12; for (let i = 0; i < 2 + ph; i++) shoot('e', ph === 2 ? 'fogo' : 'agua', e.x, e.y, e.sp + i / (2 + ph) * TAU, 270, 12, { t: 3.4, r: 9 }); } if (e.t < 0) { e.st = 'nada'; e.t = rnd(4, 6); } }
    chain(e.segs, e.x, e.y, 24); if (e.st !== 'bote' && d < e.r + 14 || e.segs.some(s => hyp(s.x - G.p.x, s.y - G.p.y) < 32)) hurt(13, e.x, e.y, { kb: 300 });
  }
};
const TALL = { mapinguari: 118, boiuna: 80, mula: 70, saci: 52, curupira: 56, iara: 52, matinta: 54, garimpeiro: 46 };
function updEnts(dt) {
  const p = G.p;
  for (const e of G.ents) {
    if (e.dead) continue; if (Rede.on) { if (e.nr && !Rede.puxa(e, dt)) continue; Rede.cx = e.nr ? 'sombra' : e.boss ? 'chefe' : 'mob'; } const dx = p.x - e.x, dy = p.y - e.y, d = hyp(dx, dy), a = Math.atan2(dy, dx); e.tall = TALL[e.type] || 22; e.flash -= dt; e.angry -= dt;
    if (e.pois > 0) { e.pois -= dt; e.dk = (e.dk || 0) - dt; if (e.dk < 0) { e.dk = 1; hitEnt(e, 7, 0, { dot: 1 }); part(e.x, e.y, 3, '#7ee04a'); } } if (e.burn > 0) { e.burn -= dt; if (Math.random() < .3) part(e.x, e.y, 1, '#ff8a2a', { g: -60, glow: 1 }); e.bk = (e.bk || 0) - dt; if (e.bk < 0) { e.bk = .6; hitEnt(e, 4, 0, { dot: 1 }); } } if (e.dead) continue;
    if (e.root > 0) { e.root -= dt; if (!e.boss) { step(e, 0, 0, dt); continue; } } if (e.nr) { Rede.ia(e, dt, d, a); continue; } if (e.boss) { BOSS[e.type](e, e.root > 0 ? dt * .55 : dt, d, a); const L = World.places[e.type], ld = hyp(e.x - L.x, e.y - L.y); if (ld > 15 * T) { e.x = L.x + (e.x - L.x) / ld * 15 * T; e.y = L.y + (e.y - L.y) / ld * 15 * T; } if (hyp(p.x - L.x, p.y - L.y) > 27 * T) { e.dead = true; G.boss = null; G.zones = []; UI.msg(e.def.n + ' voltou para o seu lugar.', '#cfd8ff'); } }
    else if (e.cr) { Criacao.ai(e, dt, d, a); } else { const f = ['onca', 'oncapreta', 'aranha', 'queixada', 'sucuri', 'jacare'].includes(e.type) && !e.minion && scared(e); if (f && e.st !== 'leap') { e.angry = 0; go(e, Math.atan2(e.y - f.y, e.x - f.x), e.def.spd, dt); } else AI[e.def.ai](e, dt, d, a); if (e.segs) chain(e.segs, e.x, e.y, 11); if (d > 1700 && !e.camp) e.dead = true; }
  }
  Rede.cx = '';
  G.ents = G.ents.filter(e => !e.dead);
}
function spawnTick(dt) {
  if (World.map === 'rata') return rataTick(dt); if (Tuto.on()) return;
  const p = G.p, P = World.places, nt = nightAmt();
  if ((G.spT = (G.spT || 0) - dt) < 0) {
    G.spT = .6; const amb = G.ents.filter(e => !e.boss && !e.camp && !e.minion && !e.cr).length;
    if (amb < (Gfx.hq ? 30 : 19) && !G.boss) {
      const a = rnd(0, TAU), r = rnd(760, 1050), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r;
      if (x > 200 && y > 200 && x < WS - 200 && y < WS - 200 && !World.near(x, y, 'casa', 9) && !World.near(x, y, 'vila', 15) && !Base.perto(x, y, 8 * T)) {
        let [t, n] = Bichos.sorteia(x, y, nt); if (t === 'onca' && G.day === 1 && nt < .5) t = 'capivara'; for (let i = 0; i < n; i++) mk(t, x + rnd(-60, 60) * (n > 1), y + rnd(-50, 50) * (n > 1));
      }
    }
    for (const k of CAMPS) if (hyp(p.x - P[k].x, p.y - P[k].y) < 1000 && !(G.day - (G.camps[k] || -9) < 3) && !G.ents.some(e => e.camp === k)) for (let i = 0; i < 4; i++) mk('garimpeiro', P[k].x + rnd(-120, 120), P[k].y + rnd(60, 130), { camp: k, v: i });
    if (!G.boss) for (const k of LORD) if (!G.done[k] && World.near(p.x, p.y, k, k === 'iara' ? 11 : 9.5)) { const L = LEGENDS[k]; if (L.night && nt < .5) { if (G.warn !== k) { G.warn = k; UI.msg('Este lugar está quieto... ' + L.n + ' só aparece à noite. Descanse numa rede ou fogueira.', '#cfd8ff'); } } else startBoss(k, P[k].x, P[k].y + (k === 'mapinguari' ? 20 : k === 'curupira' ? 40 : 0)); }
  }
  if (G.ira >= 100) { G.ira = 35; Som.play('whistle'); UI.msg('A floresta está com raiva! Você derrubou árvores demais.', '#ff6b6b'); for (let i = 0; i < 4; i++) { const a = rnd(0, TAU), x = p.x + Math.cos(a) * 520, y = p.y + Math.sin(a) * 520; if (World.waterAt(x, y) < 0) mk(i ? 'queixada' : 'onca', x, y, { angry: 60 }); } }
}
function startBoss(k, x, y) { G.boss = mk(k, x, y); G.warn = ''; Som.play('boss'); UI.bossIntro(LEGENDS[k]); G.shake = 8; part(x, y, 40, ['#ffe28a', '#ff9d4d', '#fff'], { up: 220, spd: 200, glow: 1 }); if (k === 'boiuna') G.rainT = -9999; }
// ---------- desenho dos seres ----------
const eye = (g, x, y, r, c = '#ffe14d') => { ell(g, x, y, r, r, c); ell(g, x + r * .25, y, r * .42, r * .8, '#120c08'); };
function legs4(g, e, xs, y, h, w, c) { xs.forEach((x, i) => { const s = Math.sin(e.an * 2.6 + (i % 2 ? Math.PI : 0) + (i > 1 ? 1 : 0)) * (e.mv > 5 ? 7 : 0); limb(g, x, y, x + s, y + h, w, c); }); }
function person(g, e, o) { // corpo humano simples
  const s = e.mv > 5 ? Math.sin(e.an * 3) * 7 : 0; limb(g, -5, -18, -5 + s, -1, 7, o.leg); limb(g, 5, -18, 5 - s, -1, 7, o.leg); limb(g, -5 + s, -1, -2 + s, 0, 6, o.boot || o.leg); limb(g, 5 - s, -1, 8 - s, 0, 6, o.boot || o.leg);
  g.fillStyle = o.shirt; g.beginPath(); g.moveTo(-10, -16); g.quadraticCurveTo(-13, -36, -8, -39); g.lineTo(8, -39); g.quadraticCurveTo(13, -36, 10, -16); g.closePath(); g.fill(); ell(g, 4, -26, 5, 9, 'rgba(0,0,0,.12)'); ell(g, 1, -48, 9.5, 10, o.skin); ell(g, 5, -48, 1.5, 2, '#1d1412'); ell(g, -1, -48, 1.3, 1.8, '#1d1412');
}
function snakeBody(g, e, r, c1, c2, c3, glow) { const S = e.segs, n = S.length; for (let i = n - 1; i >= 0; i--) { const s = S[i], k = r * (i < 3 ? .9 : 1) * (1 - (i / n) ** 2 * .8), w = World.waterAt(e.f < 0 ? 2 * e.x - s.x : s.x, s.y); if (!glow && w > 1.2 && Math.sin(i * .9 + G.t * 2) < -.25) continue; ell(g, s.x - e.x, s.y - e.y + 3, k * 1.08, k * .85, glow ? 'rgba(255,90,20,.35)' : 'rgba(0,0,0,.25)'); ell(g, s.x - e.x, s.y - e.y - k * .4, k, k * .86, i % 2 ? c1 : c2); ell(g, s.x - e.x, s.y - e.y - k * .65, k * .5, k * .36, c3); } }
const DRAW = {
  capivara(g, e) { legs4(g, e, [-13, -7, 8, 14], -10, 10, 5, '#5f3f25'); ell(g, 0, -17, 21, 12, '#96683f'); ell(g, -2, -21, 16, 7, '#b3834f'); ell(g, 20, -24, 10, 8, '#96683f'); ell(g, 27, -22, 5, 6, '#6d4829'); ell(g, 14, -32, 3, 3, '#6d4829'); ell(g, 21, -27, 1.6, 1.8, '#110b08'); },
  queixada(g, e) { legs4(g, e, [-11, -6, 7, 12], -9, 9, 4.5, '#26201d'); ell(g, 0, -16, 19, 11, '#4a403a'); for (let i = 0; i < 7; i++) limb(g, -15 + i * 5, -23, -18 + i * 5, -30, 2.4, '#2d2623'); ell(g, 18, -17, 10, 8, '#594d45'); ell(g, 26, -15, 4, 5, '#8b7566'); limb(g, 22, -12, 25, -18, 2.4, '#fff'); ell(g, 18, -20, 1.6, 1.6, e.angry > 0 ? '#ff4a2a' : '#0d0907'); ell(g, 16, -12, 6, 3, '#d8d0c4'); },
  onca(g, e) { const c = e.st === 'crouch' ? 5 : 0; g.translate(0, c); legs4(g, e, [-15, -9, 10, 16], -12, 12 - c, 6, '#c98a2b'); curve(g, [-19, -20, -36, -18, -37, -34 + Math.sin(G.t * 3) * 4], 5, '#d99a35'); ell(g, 0, -20, 22, 11, '#e6a93c'); ell(g, 0, -14, 17, 5, '#fbe9c4'); for (let i = 0; i < 11; i++) { const x = -17 + i * 3.4, y = -24 + (i * 7 % 10); g.strokeStyle = '#3a2210'; g.lineWidth = 1.8; g.beginPath(); g.arc(x, y, 2.4, 0, 5); g.stroke(); } ell(g, 21, -28, 10, 9, '#e6a93c'); ell(g, 15, -36, 3.5, 3.5, '#3a2210'); ell(g, 24, -36, 3.5, 3.5, '#3a2210'); ell(g, 26, -25, 5, 4, '#fbe9c4'); ell(g, 29, -27, 2, 1.6, '#3a2210'); eye(g, 22, -30, 2.3, '#b9ff5a'); if (e.st) { poly(g, [23, -23, 25, -18, 27, -23], '#fff'); } },
  jacare(g, e) { const w = World.waterAt(e.x, e.y) > .3, m = e.st === 'bite' ? 8 : 0; curve(g, [-22, -8, -44, -5, -56, -10 + Math.sin(e.an * 2) * 7], 10, '#33502f'); if (!w) legs4(g, e, [-15, -9, 11, 16], -7, 7, 5, '#2b4528'); ell(g, -2, -10, 28, 10, '#3f6139'); for (let i = 0; i < 9; i++) poly(g, [-26 + i * 6, -15, -23 + i * 6, -22, -20 + i * 6, -15], '#253d23'); poly(g, [20, -15, 54, -11 - m, 54, -7 - m, 20, -8], '#4d7345'); poly(g, [20, -8, 54, -5 + m * .3, 50, -1 + m * .3, 20, -3], '#8fa56c'); for (let i = 0; i < 5; i++) poly(g, [30 + i * 5, -8 - m * .5, 32 + i * 5, -4 - m * .4, 34 + i * 5, -8 - m * .5], '#fff'); eye(g, 24, -18, 3.2); if (w) ell(g, 0, -1, 38, 6, 'rgba(60,130,125,.65)'); },
  sucuri(g, e) { snakeBody(g, e, 10, '#5d6b2c', '#4a5723', '#1f2610'); ell(g, 0, -9, 12, 9, '#6b7a34'); eye(g, 5 * e.f * e.f, -12, 2.2); if (G.t % 1 < .3) limb(g, 11, -8, 20, -7, 1.6, '#e8304a'); },
  sapo(g, e) { const c = [['#1f8fff', '#0a3f8a'], ['#ffd21f', '#1a1a1a'], ['#ff4a2a', '#2436a0']][Math.floor(e.hx) % 3], z = e.hop > 0 ? -Math.sin(e.hop / .35 * Math.PI) * 12 : 0; g.translate(0, z); ell(g, -6, -2, 6, 3, c[1]); ell(g, 6, -2, 6, 3, c[1]); ell(g, 0, -6, 9, 7, c[0]); ell(g, -2, -8, 2, 2, c[1]); ell(g, 2, -4, 2, 1.6, c[1]); ell(g, 4, -12, 3, 3, c[0]); ell(g, 5, -12, 1.5, 1.7, '#000'); },
  aranha(g, e) { for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const q = Math.sin(e.an * 5 + i * 1.6) * 3, x = -8 + i * 5.5; limb(g, x, -9, x + s * 3 + (i - 1.5) * 5, -17 + q, 3.2, '#4b2e22'); limb(g, x + s * 3 + (i - 1.5) * 5, -17 + q, x + (i - 1.5) * 9 + s * 5, s > 0 ? 3 : -4, 2.6, '#6d4634'); } ell(g, -9, -10, 11, 9, '#5a3627'); ell(g, -10, -13, 6, 4, '#8a5a42'); ell(g, 6, -9, 7, 6, '#432820'); for (let i = 0; i < 3; i++) ell(g, 9, -12 + i * 2.5, 1, 1, '#ff4a2a'); },
  piranha(g, e) { g.globalAlpha *= .85; ell(g, 0, -3, 11, 7, '#48606b'); ell(g, 1, 0, 8, 4, '#e0452f'); poly(g, [-9, -3, -18, -9, -17, 3], '#48606b'); ell(g, 6, -5, 1.8, 1.8, '#ffe14d'); for (let i = 0; i < 3; i++) poly(g, [7 + i, -1, 9 + i, 2, 10 + i, -1], '#fff'); },
  pirarucu(g, e) { g.globalAlpha *= .7; ell(g, 0, 0, 27, 7, '#3f5a50'); ell(g, -12, 1, 15, 5, '#b8483a'); poly(g, [-24, 0, -37, -8, -36, 8], '#9c3a30'); ell(g, 18, -2, 1.8, 1.8, '#ffe14d'); },
  garimpeiro(g, e) { person(g, e, { leg: '#4a4a55', boot: '#2a2220', shirt: ['#8a6a4a', '#5f7a86', '#94503c', '#6d6d55'][e.v || 0], skin: '#b98660' }); ell(g, 1, -55, 12, 6, '#e0b020'); ell(g, 1, -58, 8, 6, '#f2c63a'); g.save(); g.translate(4, -28); g.rotate(e.f > 0 ? e.aim || 0 : Math.PI - (e.aim || 0)); limb(g, -4, 2, 8, 0, 7, '#6b4326'); limb(g, 6, 0, 30, -2, 3.6, '#3a4045'); g.restore(); if (e.st === 'aim') text1(g, '!', 0, -74, '#ff4a2a', 20); },
  saci(g, e) {
    if (e.st === 'gira') { for (let i = 0; i < 9; i++) { const y = -i * 8, w = 9 + i * 4.2, x = Math.sin(G.t * 13 + i * .8) * 5; g.strokeStyle = ['rgba(205,180,130,.75)', 'rgba(240,228,200,.6)', 'rgba(130,150,90,.6)'][i % 3]; g.lineWidth = 6; g.beginPath(); g.ellipse(x, y, w, w * .34, 0, G.t * 15 + i, G.t * 15 + i + 4.8); g.stroke(); } ell(g, 0, -62, 9, 9, '#3b2418'); poly(g, [-11, -66, 11, -66, 16, -86], '#e0202e'); return; }
    const b = Math.abs(Math.sin(G.t * 7)) * 5; g.translate(0, -b); limb(g, 0, -18, 1, -1, 8, '#4a2d1e'); limb(g, 1, -1, 7, 0, 6, '#4a2d1e'); poly(g, [-10, -24, 10, -24, 11, -13, -10, -13], '#e0202e'); poly(g, [-9, -40, 9, -40, 10, -22, -10, -22], '#4a2d1e'); limb(g, -9, -37, -17, -26, 5, '#4a2d1e'); limb(g, 9, -37, 17, -40, 5, '#4a2d1e'); ell(g, 1, -49, 10, 10, '#553524'); ell(g, -2, -51, 2.4, 2.6, '#fff'); ell(g, 6, -51, 2.4, 2.6, '#fff'); ell(g, -1, -51, 1.2, 1.4, '#000'); ell(g, 7, -51, 1.2, 1.4, '#000'); g.fillStyle = '#fff'; g.beginPath(); g.arc(3, -46, 4.5, .1, Math.PI - .1); g.fill(); poly(g, [-11, -54, 12, -54, 8, -66, -14, -74, -10, -63], '#e0202e'); limb(g, 9, -43, 18, -42, 2.4, '#8b5e38'); ell(g, 20, -44, 4, 4, '#6b4326'); ell(g, 20, -47, 2.5, 1.5, '#ff9d3a');
  },
  curupira(g, e) { // pés virados para trás e cabelo de fogo
    const s = e.mv > 5 ? Math.sin(e.an * 3) * 7 : 0; limb(g, -5, -18, -5 + s, -2, 7, '#a8693f'); limb(g, 5, -18, 5 - s, -2, 7, '#a8693f'); limb(g, -5 + s, -1, -14 + s, 0, 6, '#8a5230'); limb(g, 5 - s, -1, -4 - s, 0, 6, '#8a5230');
    poly(g, [-10, -40, 10, -40, 11, -16, -11, -16], '#b87546'); for (let i = 0; i < 6; i++) ell(g, -10 + i * 4, -16, 5, 8, i % 2 ? '#3f8d3f' : '#6fb04a', .2); limb(g, -10, -37, -16, -22, 5, '#a8693f'); limb(g, 10, -37, 18, -30, 5, '#a8693f'); limb(g, 20, -52, 17, -2, 3.2, '#6b4a2e'); poly(g, [16, -52, 20, -66, 25, -52], '#c9d2d0');
    for (let i = 0; i < 9; i++) { const q = -Math.PI * (.02 + i / 8 * .96), l = 19 + Math.sin(G.t * 9 + i * 2) * 5; poly(g, [Math.cos(q + .3) * 8 + 1, -50 + Math.sin(q + .3) * 8, Math.cos(q) * l, -52 + Math.sin(q) * l * 1.25, Math.cos(q - .3) * 8 + 1, -50 + Math.sin(q - .3) * 8], i % 2 ? '#ff5a1f' : '#ff9a2a'); } ell(g, 1, -49, 10, 10, '#b87546'); eye(g, -2, -50, 2.6, '#7dff6a'); eye(g, 6, -50, 2.6, '#7dff6a'); if (e.st === 'assobio') { for (let i = 0; i < 3; i++) { g.strokeStyle = 'rgba(255,240,160,.7)'; g.lineWidth = 2; g.beginPath(); g.arc(10, -44, 10 + ((G.t * 50 + i * 14) % 42), -.6, .6); g.stroke(); } } else limb(g, 0, -43, 6, -43, 2, '#4a2410');
  },
  iara(g, e) {
    if (e.st === 'fundo') { for (let i = 0; i < 3; i++) { g.strokeStyle = 'rgba(200,240,255,.5)'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 14 + (G.t * 30 + i * 14) % 42, 7 + (G.t * 15 + i * 7) % 21, 0, 0, TAU); g.stroke(); } return; }
    const b = Math.sin(G.t * 2) * 3; g.translate(0, b); curve(g, [-12, 0, -40, -4, -44, -20], 10, '#1fa38c'); poly(g, [-44, -18, -62, -34, -48, -32, -36, -40], '#54e0c0'); g.fillStyle = '#143a2a'; g.beginPath(); g.moveTo(-6, -62); g.quadraticCurveTo(-28, -40, -18, -2); g.lineTo(10, -2); g.quadraticCurveTo(18, -40, 8, -62); g.fill(); poly(g, [-12, -14, 12, -14, 15, 3, -15, 3], '#1fa38c'); poly(g, [-9, -37, 9, -37, 12, -13, -12, -13], '#2bb59a'); for (let i = 0; i < 9; i++) ell(g, -8 + (i % 4) * 5.4, -31 + (i / 3 | 0) * 8, 3, 2.6, i % 2 ? '#54e0c0' : '#1a8a78'); limb(g, -9, -35, -19, -22, 5, '#b87a52'); limb(g, 9, -35, 21, e.st === 'canto' ? -52 : -30, 5, '#b87a52'); ell(g, 1, -49, 9.5, 10.5, '#c48a60'); g.fillStyle = '#143a2a'; g.beginPath(); g.arc(-1, -52, 11, Math.PI * .85, TAU * .98); g.fill(); eye(g, -1, -48, 2, '#54ffd8'); eye(g, 6, -48, 2, '#54ffd8'); ell(g, 3, -42, 2.6, e.st === 'canto' ? 2.6 : 1.2, '#d8425c'); for (let i = 0; i < 5; i++) ell(g, -9 + Math.cos(i / 5 * TAU) * 4, -60 + Math.sin(i / 5 * TAU) * 4, 3, 3, '#ffd9ec'); ell(g, -9, -60, 2, 2, '#ffd447'); ell(g, 0, 4, 32, 7, 'rgba(168,230,255,.5)');
  },
  boitata(g, e) { snakeBody(g, e, 17, '#ff7a1f', '#ffb52e', '#fff0a0', 1); ell(g, 0, -12, 23, 18, '#ff6a1a'); ell(g, 2, -16, 16, 11, '#ffc23d'); for (let i = 0; i < 5; i++) poly(g, [-14 + i * 5, -24, -22 + i * 5, -44 - Math.sin(G.t * 11 + i) * 7, -7 + i * 5, -24], i % 2 ? '#ff9a2a' : '#ffe14d'); eye(g, 6, -19, 5, '#a8f4ff'); eye(g, 16, -16, 4, '#a8f4ff'); poly(g, [14, -5, 16, 4, 19, -5], '#fff'); },
  matinta(g, e) {
    const w = Math.sin(G.t * 9) * 20; if (e.st === 'voa') { poly(g, [-8, -34, -62, -46 - w, -52, -24 - w * .6, -28, -16], '#33263f'); poly(g, [8, -34, 62, -46 - w, 52, -24 - w * .6, 28, -16], '#43324f'); ell(g, 0, -28, 15, 21, '#53405f'); for (let i = 0; i < 8; i++) ell(g, -7 + (i % 3) * 7, -30 + (i / 3 | 0) * 8, 3, 4, '#8a739a'); ell(g, 0, -50, 14, 12, '#6b567a'); poly(g, [-12, -56, -14, -69, -4, -60], '#53405f'); poly(g, [12, -56, 14, -69, 4, -60], '#53405f'); eye(g, -5, -51, 5, '#ffb52e'); eye(g, 6, -51, 5, '#ffb52e'); poly(g, [-3, -46, 4, -46, 0, -38], '#e8b93c'); return; }
    g.fillStyle = '#2d2338'; g.beginPath(); g.moveTo(-21, 2); g.quadraticCurveTo(-18, -44, -4, -60); g.lineTo(10, -58); g.quadraticCurveTo(20, -38, 21, 2); g.fill(); for (let i = 0; i < 7; i++) poly(g, [-21 + i * 6, 0, -18 + i * 6, 7, -15 + i * 6, 0], '#2d2338'); ell(g, 4, -46, 10, 11, '#9c7a62'); g.fillStyle = '#d8d4cc'; g.beginPath(); g.moveTo(-8, -57); g.quadraticCurveTo(-22, -36, -13, -20); g.lineTo(-4, -42); g.lineTo(12, -57); g.fill(); poly(g, [10, -46, 22, -41, 10, -40], '#8a6a54'); eye(g, 6, -49, 2.6, '#ffb52e'); limb(g, 19, -58, 19, 3, 3.4, '#5b3f28'); ell(g, 19, -60, 5, 5, '#b25cff'); limb(g, 7, -32, 18, -34, 4.4, '#9c7a62');
  },
  mula(g, e) { const c = e.st === 'cansa' ? '#5b4638' : '#4a3529', l = e.st === 'galope' ? 14 : 0; [-19, -12, 13, 20].forEach((x, i) => { const s = Math.sin(e.an * 1.6 + i * 1.7) * l; limb(g, x, -28, x + s, -3, 7.5, c); limb(g, x + s, -3, x + s, 0, 8, '#c9d2d0'); }); ell(g, 0, -40, 31, 17, '#6b4c38'); ell(g, -3, -46, 24, 9, '#80604a'); limb(g, 20, -46, 34, -66, 17, '#6b4c38'); drawFire(g, 37, -66, 2, G.t); drawFire(g, 28, -62, 1.2, G.t + .4); for (let i = 0; i < 3; i++) drawFire(g, -34 - i * 6, -40 + i * 6, .9, G.t + i * .3); if (e.st === 'mira') limb(g, 20, -6, 32, -2, 4, 'rgba(255,220,150,.7)'); },
  mapinguari(g, e) {
    const s = e.mv > 5 ? Math.sin(e.an * 1.5) * 8 : 0, up = e.st === 'soco' || e.st === 'pedra' ? 1 : 0, op = e.st === 'ruge' ? 1 : .25, H = '#6e3f22', D = '#4c2a16', L = '#96592f'; limb(g, -20, -36, -22 + s, -4, 26, D); limb(g, 20, -36, 22 - s, -4, 26, D); ell(g, 0, -66, 46, 45, H); ell(g, -8, -80, 33, 26, L);
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; limb(g, Math.cos(a) * 41, -66 + Math.sin(a) * 40, Math.cos(a) * 52, -58 + Math.sin(a) * 45, 5, i % 2 ? D : H); } limb(g, -38, -88, up ? -52 : -60, up ? -138 : -34, 21, H); limb(g, 38, -88, up ? 52 : 60, up ? -138 : -34, 21, D); for (const k of [-1, 1]) for (let i = 0; i < 3; i++) limb(g, k * (52 + (up ? -4 : 4)) + i * 5 - 5, up ? -146 : -26, k * 56 + i * 6 - 6, up ? -156 : -14, 3.4, '#efe6cf');
    ell(g, 2, -56, 27, 7 + 17 * op, '#3a0c12'); ell(g, 2, -50 + 8 * op, 15, 4 + 7 * op, '#d8425c'); for (let i = 0; i < 7; i++) { const x = -19 + i * 7, q = 1 - (x / 27) ** 2; poly(g, [x - 3.5, -56 - (6 + 15 * op) * q, x + 3.5, -56 - (6 + 15 * op) * q, x, -48 - 11 * op * q], '#fff6dc'); poly(g, [x - 3.5, -56 + (6 + 15 * op) * q, x + 3.5, -56 + (6 + 15 * op) * q, x, -62 + 14 * op * q], '#fff6dc'); }
    ell(g, 4, -116, 25, 23, H); ell(g, 0, -123, 18, 12, L); ell(g, 7, -115, 11, 10, '#fff4d0'); ell(g, 9, -115, 6, 7, '#d83a1f'); ell(g, 10, -115, 2.6, 4.5, '#120808'); limb(g, -5, -128, 19, -125, 5, D); if (e.st === 'pedra') { g.save(); g.translate(0, -152); ART.pedra(g, 0, rng(3)); g.restore(); }
  },
  boiuna(g, e) {
    snakeBody(g, e, 32, '#23414a', '#1a323b', '#4f9a8a'); const h = e.st === 'mira' || e.st === 'espiral' ? 36 : e.st === 'presa' ? 0 : 18; if (h) for (let i = 0; i < 5; i++) ell(g, -4 * i / 5, -h * i / 5 - 8, 28, 22, i % 2 ? '#23414a' : '#2c5058'); g.translate(0, -h - 12); ell(g, 4, 0, 42, 29, '#2c5058'); ell(g, 0, -9, 32, 17, '#3f7470'); for (let i = 0; i < 6; i++) ell(g, -20 + i * 7, -14 + (i % 2) * 6, 4.5, 3, '#7fd0b0'); const o = e.st === 'bote' || e.st === 'mira' || e.st === 'espiral' ? 15 : 4; ell(g, 27, 11, 23, 5 + o * .7, '#5a1420'); poly(g, [21, 8, 25, 20 + o * .5, 29, 8], '#fff'); poly(g, [36, 7, 39, 19 + o * .5, 43, 6], '#fff'); if (o > 5) limb(g, 38, 13, 62, 17 + Math.sin(G.t * 20) * 4, 3, '#ff3a5a'); ell(g, 14, -13, 11, 10, 'rgba(255,220,60,.35)'); eye(g, 14, -13, 8, '#ffe14d'); eye(g, 34, -10, 6, '#ffe14d');
  }
};
function text1(g, s, x, y, c, z = 14) { g.font = 'bold ' + z + 'px "Trebuchet MS",sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(10,20,14,.8)'; g.lineJoin = 'round'; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); }
// bicho comum: a imagem pronta é guardada e refeita a cada três quadros, para caber muito bicho na tela
let fgN = 0; function figuraLeve(g, e, B) {
  const z = G.z, w = B[0] * 2, h = B[1] + 34, W = Math.ceil(w * z), H = Math.ceil(h * z), y = e.y - (e.z || 0), q = G.quadro || 0; let c = e._c; if (e._k === undefined) e._k = fgN++ % 3;
  if (!c || e._z !== z || e._fl !== e.f || e.flash > 0 || e._fs || q % 3 === e._k || q - e._q > 3) { if (!c || c.width !== W || c.height !== H) { c = e._c = mkCanvas(W, H); } const r = c.getContext('2d'); r.setTransform(1, 0, 0, 1, 0, 0); r.clearRect(0, 0, W, H); r.setTransform(z, 0, 0, z, -(e.x - B[0]) * z, -(y - B[1]) * z); Gfx.figure(r, e.x, y, B[0], B[1], q => { q.save(); q.translate(e.x, y); q.scale(e.f, 1); DRAW[e.type](q, e); q.restore(); }, { flash: e.flash > 0, tint: e.root > 0 ? 'rgba(80,200,90,.3)' : e.def.tint, line: 'rgba(22,10,14,.92)' }); e._z = z; e._fl = e.f; e._fs = e.flash > 0; e._q = q; }
  g.drawImage(c, e.x - B[0], y - B[1], w, h);
}
function drawEnt(g, e) {
  let NOVO = 0; const g0 = g.getTransform(); g.save(); g.translate(e.x, e.y); const w = World.waterAt(e.x, e.y); if (!e.vazio && (w < .5 && !e.segs || e.fly && !e.segs)) ell(g, 0, 1, e.r * 1.15, e.r * .45, 'rgba(8,18,12,.32)');
  if (e.z) g.translate(0, -e.z); if (e.boss && e.weak > 1) { g.strokeStyle = 'rgba(255,225,77,' + (.45 + Math.sin(G.t * 12) * .3) + ')'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, e.r * 1.6, e.r * .7, 0, 0, TAU); g.stroke(); }
  const LB = Lendas.B[e.type], LC = Lendas.C[e.type]; if (Lendas.A[e.type]) { g.save(); Lendas.A[e.type](g, e); g.restore(); }
  if (typeof MobVivo !== 'undefined' && MobVivo.serve(e)) { g.save(); g.setTransform(g0); const ok = MobVivo.desenha(g, e); g.restore(); if (ok) { g.restore(); NOVO = 1; } }
  if (NOVO) ; else if (LC) { g.restore(); LC(g, e); } else if (LB && !e.boss && Gfx.hq && ANIMALS[e.type]) { g.restore(); figuraLeve(g, e, LB); } else if (LB) { g.restore(); const z = e.z || 0; Gfx.figure(g, e.x, e.y - z, LB[0], LB[1], q => { q.save(); q.translate(e.x, e.y - z); q.scale(e.f, 1); DRAW[e.type](q, e); q.restore(); }, { flash: e.flash > 0, baixo: LB[2], tint: e.root > 0 ? 'rgba(80,200,90,.3)' : e.def.tint, line: 'rgba(22,10,14,.92)' }); }
  else if (e.segs) { if (e.f < 0) { const s = e.segs; e.segs = s.map(q => ({ x: 2 * e.x - q.x, y: q.y })); g.scale(-1, 1); DRAW[e.type](g, e); e.segs = s; } else DRAW[e.type](g, e); g.restore(); } else { g.restore(); const H = e.tall || 22, big = e.r > 24; Gfx.figure(g, e.x, e.y - (e.z || 0), big ? 130 : 82, H + (big ? 90 : 60), q => { q.save(); q.translate(e.x, e.y - (e.z || 0)); q.scale(e.f, 1); DRAW[e.type](q, e); q.restore(); }, { flash: e.flash > 0, tint: e.root > 0 ? 'rgba(80,200,90,.3)' : e.def.tint, line: e.boss ? 'rgba(48,20,8,.9)' : undefined }); }
  if (e.flash > 0 && !NOVO && (e.segs || !Gfx.hq)) { g.save(); g.globalCompositeOperation = 'lighter'; ell(g, e.x, e.y - (e.tall || 20) * .5 - (e.z || 0), e.r * 1.2, (e.tall || 20) * .65, 'rgba(255,255,255,.32)'); g.restore(); }
  if (Lendas.F[e.type]) { g.save(); g.translate(e.x, e.y - (e.z || 0)); Lendas.F[e.type](g, e); g.restore(); }
  if (!e.boss && e.hp < e.maxhp) { const y = e.y - (e.tall || 22) - 16; g.fillStyle = 'rgba(10,20,14,.7)'; g.fillRect(e.x - 19, y, 38, 6); g.fillStyle = e.pois > 0 ? '#7ee04a' : '#ff5a4a'; g.fillRect(e.x - 18, y + 1, 36 * clamp(e.hp / e.maxhp, 0, 1), 4); }
}
