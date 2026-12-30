'use strict';
// Estado do jogo, dano, projéteis, zonas e partículas
const G = { mode: 'title', ents: [], shots: [], zones: [], parts: [], texts: [], drops: [], done: {}, camps: {}, opened: {}, t: 0, clock: .08, day: 1, ira: 0, rain: 0, rainT: 60, shake: 0, boss: null, cam: { x: 0, y: 0 }, view: { w: 1280, h: 720 }, W: 1280, H: 720, fog: null, stats: { kills: 0, deaths: 0 } };
const has = k => !!G.done[k];
const noNilo = () => World.map === 'egito' || World.map === 'tumba', naGrecia = () => World.map === 'grecia' || World.map === 'submundo', naNorte = () => World.map === 'norte', noMar = () => World.map === 'piratas', deFora = () => noNilo() || naGrecia() || naNorte() || noMar(), ZeroDe = () => noMar() ? ZeroP : naNorte() ? ZeroN : naGrecia() ? ZeroG : Zero, poder = k => has(k) && !deFora(); // os poderes da Amazônia não atravessam o rio do tempo
const nightAmt = () => { if (World.map === 'gruta') return 1; if (World.map === 'tumba') return .8; if (World.map === 'submundo') return .62; const c = G.clock; return c < .62 ? 1 - smooth(0, .06, c) : smooth(.62, .7, c); };
function newPlayer() { return { x: World.places.queda.x - 60, y: World.places.queda.y + 95, r: 13, hp: 100, maxhp: 100, fome: 80, sede: 70, folego: 100, inv: {}, w: 'punhos', cd: 0, aim: 0, walk: 0, inv_t: 0, dash: 0, dx: 0, dy: 0, swing: 0, poison: 0, conf: 0, slow: 0, flash: 0, lvl: 1, xp: 0, pts: 0, sk: {}, mana: 50, maxmana: 50, scd: {}, kx: 0, ky: 0, f: 1 }; }
function text(x, y, s, col = '#fff', big) { G.texts.push({ x: x + rnd(-8, 8), y, s, col, t: big ? 1.8 : 1, big }); }
function part(x, y, n, col, o = {}) { if (G.parts.length > 700) return; for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(.2, 1) * (o.spd || 90); G.parts.push({ x, y, z: o.z === undefined ? 20 : o.z, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .6, vz: rnd(0, o.up === undefined ? 90 : o.up), g: o.g === undefined ? 230 : o.g, t: rnd(.3, 1) * (o.life || .7), l: o.life || .7, s: rnd(.5, 1) * (o.size || 5), col: Array.isArray(col) ? pick(col) : col, glow: o.glow }); } }
function give(k, n = 1, x, y) { const i = G.p.inv; i[k] = (i[k] || 0) + n; if (x !== undefined) text(x, y - 40, '+' + n + ' ' + ITEMS[k].n, '#ffe9a8'); UI.dirty = true; }
function take(k, n = 1) { const i = G.p.inv; if ((i[k] || 0) < n) return false; i[k] -= n; if (i[k] <= 0) delete i[k]; UI.dirty = true; return true; }
const drop = (k, n, x, y, o) => Chao.solta(k, n, x, y, o); // tudo cai no chão; E pega (itens.js)
function shoot(o, type, x, y, a, spd, dmg, ex = {}) { G.shots.push(Object.assign({ o, type, x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, dmg, t: 1.6, r: 7, a }, ex)); }
function zone(type, x, y, r, t, ex = {}) { G.zones.push(Object.assign({ type, x, y, r, t, l: t, tick: 0 }, ex)); }
function hurt(dmg, sx, sy, ex = {}) {
  const p = G.p; if (G.mode !== 'play' || p.inv_t > 0 && !ex.dot || p.dash > 0 && !ex.dot) return false; if (!ex.dot) dmg *= 1 + .022 * Math.max(0, p.lvl - 1);
  if (!ex.dot) dmg *= defMul(); if (!ex.dot && dmg > 14 && p.monta && Math.random() < .3) desce(); p.hp -= dmg; p.flash = .16;
  if (!ex.dot) { p.inv_t = .45; G.shake = Math.min(12, 4 + dmg * .25); Som.play('hurt'); part(p.x, p.y, 7, '#c8323c', { size: 4 }); text(p.x, p.y - 62, '-' + Math.round(dmg), '#ff6b6b'); if (sx !== undefined) { const a = Math.atan2(p.y - sy, p.x - sx), k = ex.kb || 200; p.kx = Math.cos(a) * k; p.ky = Math.sin(a) * k; } }
  if (ex.poison) p.poison = Math.max(p.poison, ex.poison); if (ex.slow) p.slow = Math.max(p.slow, ex.slow);
  if (p.hp <= 0) die(); return true;
}
function die() { const p = G.p; if (sk('m6') && G.revDay !== G.day) { G.revDay = G.day; p.hp = p.maxhp * .4; p.inv_t = 2; p.poison = 0; Som.play('nivel'); part(p.x, p.y, 50, ['#6af0b4', '#fff'], { spd: 220, up: 220, life: 1.2, glow: 1 }); UI.msg(noMar() ? 'O mar devolveu você!' : naNorte() ? 'A maçã de Idun salvou você!' : naGrecia() ? 'A ambrosia salvou você!' : noNilo() ? 'O ankh salvou você!' : 'O muiraquitã salvou você!', '#6af0b4'); return; } p.hp = 0; G.mode = 'dead'; G.stats.deaths++; Som.play('dead'); UI.dead(); }
function hitEnt(e, dmg, a, ex = {}) {
  if (e.nr && e.nab && !e.dead) return Rede.golpe(e, dmg, a, ex); // bicho de outro aparelho que apara golpes: quem decide é o dono
  if (e.aoBater && !e.dead) return e.aoBater(dmg, a, ex);
  if (e.dead || e.immune) { if (e.immune && !ex.dot) text(e.x, e.y - (e.tall || 30) - 20, e.imsg || 'Longe demais!', '#cfd8ff'); return; }
  if (poder('mula') && !ex.dot) dmg *= 1.3; if (e.weak) dmg *= e.weak; dmg *= rnd(.9, 1.1);
  e.nr ? Rede.golpe(e, dmg, a, ex) : feriu(e, dmg, a, ex);
}
function feriu(e, dmg, a, ex) { // o golpe já calculado chega no bicho
  e.hp -= dmg; e.flash = .1; e.angry = 14; text(e.x, e.y - (e.tall || 26) - 14, Math.max(1, Math.round(dmg)), ex.dot ? '#ffb14a' : e.weak > 1 ? '#ffe14d' : '#fff');
  if (!ex.dot) { Som.play('hit'); part(e.x, e.y, 5, e.boss ? ['#ffe28a', '#fff', '#ff9d4d'] : '#a8252f', { size: 4, z: 24 }); const k = e.boss ? 0 : (ex.kb || 130); e.kx = Math.cos(a) * k; e.ky = Math.sin(a) * k; if (e.herd) for (const o of G.ents) if (o.type === e.type && hyp(o.x - e.x, o.y - e.y) < 420) o.angry = 14; }
  if (ex.poison) { e.pois = Math.max(e.pois || 0, ex.poison); } if (ex.fire || poder('boitata') && !ex.dot) e.burn = Math.max(e.burn || 0, ex.fire || 2.5);
  if (e.hp <= 0) e.falso ? Delirio.poof(e) : killEnt(e);
}
function killEnt(e) {
  if (e.dead) return; e.dead = true; G.stats.kills++;
  if (sk('f5')) G.p.hp = Math.min(G.p.maxhp, G.p.hp + G.p.maxhp * .04 * sk('f5')); if (e.boss) return bossDown(e); gainXP(e.def.xp || 3 + e.def.hp * .16);
  part(e.x, e.y, 14, ['#a8252f', '#d8c48c', '#fff'], { size: 6 }); for (const k in e.def.drop) drop(k, e.def.drop[k], e.x, e.y); if (e.type === 'garimpeiro' && Math.random() < .5) drop('assada', 1, e.x, e.y);
  if (e.camp === 'nave') { if (G.nave && !G.ents.some(o => o !== e && !o.dead && o.camp === 'nave')) { G.nave.limpo = 1; Ev.nt = 2.2; UI.msg('A escotilha da nave está se abrindo...', '#7dffe0'); Som.play('nave'); } return; }
  if (e.camp && !G.ents.some(o => o !== e && !o.dead && o.camp === e.camp)) { G.camps[e.camp] = G.day; UI.msg('Garimpo ilegal desativado! O rio agradece.', '#9ff0c0'); gainXP(60); G.ira = Math.max(0, G.ira - 50); }
}
function bossDown(e) {
  G.boss = null; const nova = !G.done[e.type]; G.done[e.type] = 1; G.shake = 16; Som.play('win'); part(e.x, e.y, 90, ['#6af0b4', '#fff', '#ffe28a', '#54e0a0'], { size: 8, spd: 260, up: 260, life: 1.6, glow: 1 });
  G.shots = G.shots.filter(s => s.o === 'p'); G.zones = []; for (const o of G.ents) if (o.minion) o.dead = true;
  gainXP((LEGENDS[e.type].xp || 0) * (nova ? 1 : .25)); calcStats(); const it = PREMIO[e.type]; if (it && !G.p.inv[it]) { let q = { x: e.x, y: e.y }; if (World.waterAt(q.x, q.y) > .6) { const a = Math.atan2(G.p.y - e.y, G.p.x - e.x); q = { x: G.p.x - Math.cos(a) * 46, y: G.p.y - Math.sin(a) * 34 }; } drop(it, 1, q.x, q.y, { un: 1, vz: 330 }); } drop('pepita', 2 + (LEGENDS[e.type].hp / 900 | 0), e.x, e.y); if (e.type === 'boiuna') { G.rainT = 0; setTimeout(() => { G.mode = 'win'; UI.win(); }, 2600); return; }
  if (e.loot) for (const [k, n] of e.loot) drop(k, n, e.x, e.y); const L = LEGENDS[e.type]; G.p.hp = G.p.maxhp; G.p.mana = G.p.maxmana;
  if (nova) UI.reward(e.type, L); else UI.msg(L.n + ' respeita a sua força. A lembrança se apagou.', '#ffe28a'); UI.dirty = true; save();
}
function updShots(dt) {
  const p = G.p;
  for (const s of G.shots) {
    s.t -= dt; if (s.home && s.o === 'e') { const a = Math.atan2(p.y - s.y, p.x - s.x), c = Math.atan2(s.vy, s.vx), v = hyp(s.vx, s.vy), n = c + clamp(angDiff(c, a), -s.home * dt, s.home * dt); s.vx = Math.cos(n) * v; s.vy = Math.sin(n) * v; } if (s.seek) { let b = null, bd = 420; for (const e of G.ents) { const d = hyp(e.x - s.x, e.y - s.y); if (!e.dead && !e.immune && d < bd && (e.def.dmg || e.boss)) { bd = d; b = e; } } if (b) { const c = Math.atan2(s.vy, s.vx), v = hyp(s.vx, s.vy) + 260 * dt, n = c + clamp(angDiff(c, Math.atan2(b.y - s.y, b.x - s.x)), -s.seek * dt, s.seek * dt); s.vx = Math.cos(n) * v; s.vy = Math.sin(n) * v; } }
    s.x += s.vx * dt; s.y += s.vy * dt; s.a = Math.atan2(s.vy, s.vx); if (s.t <= 0) { s.dead = true; continue; }
    if (['fogo', 'brasa', 'chama', 'dinamite'].includes(s.type) && Math.random() < .5) part(s.x, s.y, 1, ['#ffc93d', '#ff7a1f'], { spd: 15, g: -40, up: 10, life: .4, size: 5, glow: 1 }); if (s.type === 'agua' && Math.random() < .35) part(s.x, s.y, 1, '#a8e6ff', { spd: 20, up: 10, life: .4, size: 4 });
    if (!s.ghost) World.query(s.x - 60, s.y - 60, s.x + 60, s.y + 60, o => { const d = ODEF[o.type]; if (!s.dead && d.caixa && !o.gone && dentroCaixa(o, s.x, s.y)) { s.dead = true; part(s.x, s.y, 4, '#c9a56b', { size: 3 }); if (s.boom) boom(s); } if (s.dead || !d.r || o.gone || o.type === 'altar' || o.type === 'fogueira' || s.o === 'p' && o.type === 'estacas') return; if (hyp(capX(o, d, s.x) - s.x, o.y + (OY[o.type] || 0) - s.y) < d.r * .8 * o.s) { s.dead = true; part(s.x, s.y, 4, '#c9a56b', { size: 3 }); if (o.type === 'estacas') hitStruct(o, s.dmg); if (s.boom) boom(s); } });
    if (s.dead) continue;
    if (s.o === 'p') for (const e of G.ents) { if (e.dead || s.hit === e || s.uma && s.uma.has(e)) continue; const ny = clamp(s.y, e.y - (e.tall || 0) * .5, e.y + 4); let ok = hyp(e.x - s.x, ny - s.y) < e.r + s.r; if (!ok && e.segs) ok = e.segs.some(q => hyp(q.x - s.x, q.y - s.y) < e.r * .75 + s.r); if (ok) { hitEnt(e, s.dmg, s.a, s.ex || {}); s.hit = e; if (s.uma) s.uma.add(e); if (!s.pierce) { s.dead = true; break; } } }
    else if (hyp(p.x - s.x, p.y - s.y) < p.r + s.r * .85) { if (hurt(s.dmg, s.x, s.y, s.ex)) { s.dead = true; if (s.boom) boom(s); } }
  }
  for (const s of G.shots) if (s.dead && s.blast) { zone('impacto', s.x, s.y, s.blast, .32); area(s.x, s.y, s.blast, s.bd, { fire: 2 }, s.hit); Som.play('slam'); G.shake = Math.max(G.shake, 5); part(s.x, s.y, 26, ['#ffe28a', '#ff7a1f', '#ff4a2a'], { spd: 230, up: 170, size: 7, glow: 1 }); }
  G.shots = G.shots.filter(s => !s.dead);
}
function boom(s) { if (s.type === 'fogo') zone('fogo', s.x, s.y, 34, 2.4, { dmg: 7 }); else zone('impacto', s.x, s.y, s.boom, .3); if (s.type === 'pedregulho') { Som.play('slam'); part(s.x, s.y, 12, '#8b908a', { size: 7 }); } }
function updZones(dt) {
  const p = G.p;
  for (const z of G.zones) {
    z.t -= dt; const d = hyp(p.x - z.x, p.y - z.y); z.tick -= dt; if (ZONE[z.type]) { ZONE[z.type].u(z, dt, d); continue; }
    if (z.type === 'onda') { z.r += z.spd * dt; if (Math.abs(d - z.r) < 17 && !z.done) { if (hurt(z.dmg, z.x, z.y, { kb: 320 })) z.done = 1; } }
    else if (z.type === 'aviso') { if (z.t <= 0) { Som.play(z.snd || 'splash'); part(z.x, z.y, 22, z.cols || ['#a8e6ff', '#fff', '#4fb4dc'], { up: 260, size: 8 }); if (d < z.r + 6) hurt(z.dmg, z.x, z.y); if (z.fire) zone('fogo', z.x, z.y, z.r * .8, 3, { dmg: 7 }); } }
    else if (z.dmg && d < z.r + 5 && z.tick <= 0) { z.tick = .5; if (z.type === 'fogo') { if (p.dash <= 0 && !tem('olhofogo')) { hurt(z.dmg, 0, 0, { dot: 1 }); text(p.x, p.y - 60, '-' + z.dmg, '#ff9d4d'); } } else if (z.type === 'fedor') { hurt(z.dmg, 0, 0, { dot: 1, slow: .7 }); text(p.x, p.y - 60, 'fedor!', '#b7e04a'); } }
    if (z.type === 'fogo' && Math.random() < .2) part(z.x + rnd(-z.r, z.r) * .7, z.y + rnd(-z.r, z.r) * .4, 1, ['#ffc93d', '#ff7a1f'], { spd: 8, g: -60, up: 20, life: .6, z: 5, glow: 1 }); if (z.type === 'fedor' && Math.random() < .3) part(z.x + rnd(-z.r, z.r), z.y + rnd(-z.r, z.r) * .6, 1, 'rgba(160,200,60,.35)', { spd: 10, g: -20, up: 10, life: 1.2, size: 18 });
  }
  G.zones = G.zones.filter(z => z.t > 0);
}
function hitStruct(o, d) { o.hp -= d; o.shake = .2; if (o.hp <= 0 && !o.perm) { part(o.x, o.y, 16, ['#8b6540', '#c9a56b'], { size: 6 }); World.remove(o); Som.play('fall'); } }
// objetos compridos (troncos) batem ao longo de uma linha
const capX = (o, d, x) => d.cap ? o.x + clamp(x - o.x, -d.cap * o.s, d.cap * o.s) : o.x;
const OY = { palafita: -8, cabana: -22, capela: -38, caverna: -55, tenda: -12 };
// caixas de colisão: [x0, y0, x1, y1] em volta do pé do objeto
function encaixa(e, r, o, [a, b, c, d]) {
  const s = o.s, x0 = o.x + a * s, y0 = o.y + b * s, x1 = o.x + c * s, y1 = o.y + d * s, qx = clamp(e.x, x0, x1), qy = clamp(e.y, y0, y1); let dx = e.x - qx, dy = e.y - qy, q = hyp(dx, dy); if (q >= r) return;
  if (q > .01) { e.x = qx + dx / q * r; e.y = qy + dy / q * r; } else { const L = [e.x - x0, x1 - e.x, e.y - y0, y1 - e.y], m = Math.min(...L), i = L.indexOf(m); if (i === 0) e.x = x0 - r; else if (i === 1) e.x = x1 + r; else if (i === 2) e.y = y0 - r; else e.y = y1 + r; } e.bump = .2;
}
const dentroCaixa = (o, x, y) => { const d = ODEF[o.type]; return d.caixa && !(d.passa && o.aberta > .5) && (typeof d.caixa === 'function' ? d.caixa(o) : d.caixa).some(([a, b, c, e]) => x > o.x + a * o.s && x < o.x + c * o.s && y > o.y + b * o.s && y < o.y + e * o.s); };
function collide(e, r, isP) {
  World.query(e.x - 180, e.y - 180, e.x + 180, e.y + 180, o => { const d = ODEF[o.type]; if (d.caixa && !(d.passa && d.passa(o, e, isP))) for (const k of typeof d.caixa === 'function' ? d.caixa(o) : d.caixa) encaixa(e, r, o, k); if (!d.r) return; const oy = o.y + (OY[o.type] || 0), cx = capX(o, d, e.x), dx = e.x - cx, dy = e.y - oy, q = hyp(dx, dy) || 1, m = d.r * o.s + r; if (q < m) { e.x = cx + dx / q * m; e.y = oy + dy / q * m; e.bump = .2; if (!isP && o.type === 'estacas' && (e.def && e.def.dmg || e.boss)) hitStruct(o, e.boss ? 6 : .7); } });
  e.x = clamp(e.x, 40, WS - 40); e.y = clamp(e.y, 40, WS - 40);
}
