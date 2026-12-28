'use strict';
// Ratanabá: a cidade da lenda, numa ilha cercada de névoa
const RN = 210, RC = 105, RLORD = ['barao', 'itaguacu', 'eco'];
Object.assign(LEGENDS, {
  barao: { n: 'The Gold Baron', hp: 1500, r: 30, xp: 420, sub: 'Owner of the mines and of the iron machine', ic: 'selo', rw: 'You took the Seal of Gold', pd: 'The first socket of the sun door. "Keep the stone," snarls the Baron. "Your mother belongs to the city now."' },
  itaguacu: { n: 'Itaguaçu', hp: 1900, r: 40, xp: 520, sub: 'The walking stone', ic: 'selo', rw: 'Itaguaçu gave you the Seal of the Moon', pd: 'The stone bows: "Whoever fights for the forest is no thief. The city\'s sun has gone mad. Put out its rage, not its light."' },
  arata: { n: 'Aratá, the Sun of Ratanabá', hp: 3900, r: 36, xp: 950, sub: 'The golden heart that forgot how to love', ic: 'lamina', rw: 'Aratá shines in peace again', pd: 'You earned the Blade of the Sun, which throws waves of light, and the Heart of the Sun: spells are 25% stronger and magic recovers much faster.' }
});
Object.assign(ANIMALS, {
  sentinela: { n: 'Golden sentinel', hp: 85, r: 16, spd: 95, ai: 'sentinela', dmg: 13, xp: 24, fly: 1, drop: { pepita: 1 } }, golem: { n: 'Stone guard', hp: 210, r: 24, spd: 72, ai: 'golem', dmg: 22, xp: 38, drop: { pedra: 3, pepita: 1 } },
  morcego: { n: 'Ghost bat', hp: 26, r: 12, spd: 205, ai: 'morcego', dmg: 8, xp: 10, fly: 1, drop: {} }, oncadourada: { n: 'Golden jaguar', hp: 135, r: 19, spd: 215, ai: 'onca', dmg: 22, xp: 32, drop: { pepita: 1, couro: 1 } }
});
Object.assign(ODEF, {
  cristal: { pickup: 'cristal', n: 1, name: 'Pick up crystal' },
  luara: { r: 17, build: 1 }, pagina: { flat: 1 }
});
Object.assign(SIZES, { cristal: [70, 70, 54], luara: [90, 120, 100], pagina: [50, 40, 24] });
// ---------- arte das ruínas ----------
const STO = ['#d2c9ab', '#aaa287', '#7d7864', '#57554a'];
Object.assign(ART, {
  cristal(g) { poly(g, [0, -46, 9, -30, 6, 2, -6, 2, -9, -30], '#7a5cf0'); poly(g, [0, -46, 9, -30, 1, -26], '#e2d8ff'); poly(g, [0, -46, -9, -30, 1, -26], '#b19cff'); poly(g, [-17, -22, -10, -12, -11, 3, -20, 3, -23, -10], '#9a80ff'); poly(g, [16, -27, 22, -15, 20, 3, 11, 3, 10, -13], '#5f43d0'); ell(g, 0, 4, 22, 5, 'rgba(120,150,110,.8)'); },
  luara(g) { ell(g, 0, 2, 25, 9, 'rgba(8,18,12,.3)'); }, pagina(g) { ell(g, 1, 2, 15, 7, 'rgba(8,18,12,.3)'); poly(g, [-14, -2, 7, -12, 15, 0, -6, 9], '#f0e2ba'); for (let i = 0; i < 3; i++) limb(g, -7 + i * 4, 0 + i * 2, 3 + i * 3, -5 + i * 3, 1.4, '#8a6a40'); }
});
function drawLuara(g, x = 0) { limb(g, x - 5, -18, x - 5, -2, 7, '#5a4a6a'); limb(g, x + 5, -18, x + 5, -2, 7, '#4a3d58'); poly(g, [x - 10, -40, x + 10, -40, x + 11, -15, x - 11, -15], '#3f9a88'); limb(g, x - 9, -37, x - 15, -22, 5, '#c08758'); limb(g, x + 9, -37, x + 15, -22, 5, '#c08758'); limb(g, x - 8, -38, x + 9, -18, 3, '#7d4a26'); g.fillStyle = '#2b1a14'; g.beginPath(); g.ellipse(x - 2, -47, 13, 15, 0, 0, TAU); g.fill(); ell(g, x + 1, -48, 9, 9.6, '#c08758'); g.fillStyle = '#2b1a14'; g.beginPath(); g.arc(x, -51, 10, Math.PI, TAU); g.fill(); ell(g, x - 2, -47, 1.4, 1.9, '#1d1412'); ell(g, x + 5, -47, 1.4, 1.9, '#1d1412'); curve(g, [x - 1, -42, x + 2, -40, x + 5, -42], 1.5, '#7d3a30'); ell(g, x - 9, -56, 3.6, 3.6, '#ffd447'); }
const GLYC = ['#ff6a4a', '#54e0a0', '#5ab8ff', '#ffd447'];
const DYN = {
  cristal(g, o) { ell(g, 0, -20, 22 + Math.sin(G.t * 3 + o.x) * 3, 26, 'rgba(165,139,255,.2)'); },
  luara(g, o) { const f = has('arata'); g.save(); if (!f) g.globalAlpha *= .75; g.translate(0, f ? 0 : -8 + Math.sin(G.t * 1.3) * 3); drawLuara(g); g.restore(); if (!f) { g.globalAlpha = .55; poly(g, [0, -92, 25, -64, 21, 2, -21, 2, -25, -64], '#ffc94a'); g.globalAlpha = .85; poly(g, [0, -92, -25, -64, -12, -58], '#fff3b8'); limb(g, -19, -58, -16, -4, 2, '#fff6d0'); limb(g, 11, -62, 14, -30, 2, '#fff6d0'); g.globalAlpha = 1; } }
};
const GLOW = { obelisco: 120, cristal: 95, portal: 230, altarsol: 170, luara: 120, glifo: 80 };
// ---------- comportamento ----------
Object.assign(AI, {
  sentinela(e, dt, d, a) { if (d > 520 && e.angry <= 0) return wander(e, dt, .4); e.cd -= dt; e.f = Math.cos(a) > 0 ? 1 : -1; if (e.st === 'mira') { step(e, 0, 0, dt); if (e.cd < 0) { fan(e, 'sol', a, 3, .2, 330, 12, { r: 8 }); Som.play('sol'); e.st = ''; e.cd = rnd(1.5, 2.4); e.sd = pick([-1, 1]); } } else { go(e, d > 300 ? a : d < 190 ? a + Math.PI : a + 1.57 * (e.sd || 1), e.def.spd, dt); e.f = Math.cos(a) > 0 ? 1 : -1; if (e.cd < 0 && d < 440) { e.st = 'mira'; e.cd = .55; } } },
  golem(e, dt, d, a) { if (d > 400 && e.angry <= 0) return wander(e, dt, .4); e.cd -= dt; if (e.st === 'soco') { step(e, 0, 0, dt); if (e.cd < 0) { e.st = ''; e.cd = 1.3; } } else { go(e, a, e.def.spd, dt); if (d < 100 && e.cd < 0) { e.st = 'soco'; e.cd = .85; zone('aviso', e.x + Math.cos(a) * 55, e.y + Math.sin(a) * 45, 58, .7, { dmg: 21, snd: 'slam', cols: ['#aaa287', '#7d7864', '#ecb842'] }); } } },
  morcego(e, dt, d, a) { e.z = 34 + Math.sin(e.an) * 7; if (d < 420 || e.angry > 0) { e.wob = (e.wob || rnd(0, 6)) + dt * 4; go(e, a + Math.sin(e.wob) * 1.2 + (e.cd > 0 ? Math.PI : 0), e.def.spd, dt); e.cd -= dt; if (d < 30 && hurt(8, e.x, e.y, { kb: 60 })) { e.cd = .8; e.hp = Math.min(e.maxhp, e.hp + 8); } } else wander(e, dt, .7); }
});
Object.assign(TALL, { sentinela: 48, golem: 70, morcego: 24, oncadourada: 26, barao: 92, itaguacu: 136, arata: 118 });
Object.assign(DRAW, {
  sentinela(g, e) { const b = Math.sin(G.t * 3 + e.hx) * 3; g.translate(0, -18 + b); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + G.t * 1.4; limb(g, Math.cos(a) * 17, -14 + Math.sin(a) * 17, Math.cos(a) * 24, -14 + Math.sin(a) * 24, 4, '#ecb842'); } poly(g, [-13, -28, 13, -28, 15, -10, 0, 8, -15, -10], '#d89f2e'); poly(g, [-13, -28, 3, -28, 1, 5, -15, -10], '#ffd95e'); poly(g, [-9, -28, 0, -38, 9, -28], '#3f9a88'); ell(g, -5, -17, 3.6, 2.6, '#12302a'); ell(g, 6, -17, 3.6, 2.6, '#12302a'); const c = e.st === 'mira' ? '#ff5a3a' : '#6affd8'; ell(g, -5, -17, 1.9, 1.9, c); ell(g, 6, -17, 1.9, 1.9, c); limb(g, -5, -6, 6, -6, 2, '#8a5a12'); if (e.st === 'mira') ell(g, 10, -10, 8, 8, 'rgba(255,220,100,.7)'); },
  golem(g, e) { const s = e.mv > 5 ? Math.sin(e.an * 2) * 6 : 0, u = e.st === 'soco' && e.cd > .2; poly(g, [-18 + s, 0, -4 + s, 0, -5, -20, -17, -20], STO[2]); poly(g, [4 - s, 0, 18 - s, 0, 17, -20, 5, -20], STO[3]); poly(g, [-24, -22, 24, -22, 28, -54, -28, -54], STO[1]); poly(g, [-28, -54, 28, -54, 20, -62, -20, -62], STO[0]); ell(g, 0, -40, 8, 8, '#2c3a34'); ell(g, 0, -40, 5 + Math.sin(G.t * 4), 5, '#6affd8'); limb(g, -28, -50, -34, u ? -80 : -22, 12, STO[1]); limb(g, 28, -50, 34, u ? -80 : -22, 12, STO[2]); poly(g, [-11, -62, 13, -62, 11, -78, -9, -78], STO[1]); ell(g, 0, -70, 2.6, 2, '#6affd8'); ell(g, 8, -70, 2.6, 2, '#6affd8'); poly(g, [-12, -78, 14, -78, 14, -82, -12, -82], '#ecb842'); for (let i = 0; i < 5; i++) ell(g, -22 + i * 5, -54 + (i % 2) * 5, 5, 3, '#5f9c57', i); },
  morcego(g, e) { const f = Math.sin(G.t * 16 + e.hx) * 12; poly(g, [-3, -8, -14, -18 - f, -30, -10 - f, -22, -4 - f * .4, -12, 2], '#5a4a78'); poly(g, [3, -8, 14, -18 - f, 30, -10 - f, 22, -4 - f * .4, 12, 2], '#6d5a90'); ell(g, 0, -6, 7, 9, '#7d6aa0'); poly(g, [-6, -12, -6, -21, -1, -14], '#5a4a78'); poly(g, [6, -12, 6, -21, 1, -14], '#5a4a78'); ell(g, -2.5, -10, 1.8, 1.8, '#6affd8'); ell(g, 3, -10, 1.8, 1.8, '#6affd8'); poly(g, [-2, -4, -1, 0, 0, -4], '#fff'); poly(g, [1, -4, 2, 0, 3, -4], '#fff'); },
});
function rataTick(dt) {
  const p = G.p, P = World.places, D = hyp(p.x / T - RC, p.y / T - RC); if (D > 78) { const a = Math.atan2(p.y / T - RC, p.x / T - RC); p.x = (RC + Math.cos(a) * 78) * T; p.y = (RC + Math.sin(a) * 78) * T; UI.msg('The mist won\'t let you leave this way. Use the portal.', '#cfd8ff'); }
  World.prepara(); if (DUELO.pilares.length && !(G.boss && G.boss.type === 'itaguacu')) DUELO.limpa(); ecoTick(dt); if ((G.spT = (G.spT || 0) - dt) > 0) return; G.spT = 1; const nt = nightAmt(), amb = G.ents.filter(e => !e.boss && !e.camp && !e.minion).length;
  if (amb < 9 + nt * 4 && !G.boss) { const a = rnd(0, TAU), r = rnd(700, 980), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r, w = World.waterAt(x, y), q = Math.random(); if (hyp(x - P.entrada.x, y - P.entrada.y) > 520) { let t = null, n = 1; if (w > 1.2) { t = 'pirarucu'; } else if (w < -.5) { t = q < .3 ? 'sentinela' : q < .52 ? 'golem' : q < .8 ? 'morcego' : 'oncadourada'; if (t === 'morcego') n = rndi(2, 3); } if (t) for (let i = 0; i < n; i++) mk(t, x + rnd(-40, 40), y + rnd(-40, 40)); } }
  if (hyp(p.x - P.barao.x, p.y - P.barao.y) < 1000 && !has('barao') && !G.camps.barao && !G.ents.some(e => e.camp === 'barao')) for (let i = 0; i < 4; i++) mk('garimpeiro', P.barao.x + 640 + rnd(-60, 60), P.barao.y + (i - 1.5) * 90, { camp: 'barao', v: i });
  if (!G.boss) for (const k of ['barao', 'itaguacu']) if (!has(k) && World.near(p.x, p.y, k, 8)) { startBoss(k, P[k].x, P[k].y - 60); UI.msg(k === 'barao' ? 'Baron: "The gold of this city is mine. And you\'re in the way."' : 'Itaguaçu: "Sun thieves... you shall not pass."', '#ffd9a0'); }
}
// ---------- desafio dos ecos ----------
function ecoStart() { if (has('eco')) return; const E = G.eco = G.eco || { round: 0 }; E.seq = Array.from({ length: 3 + E.round }, () => rndi(0, 3)); E.i = 0; E.show = 0; E.wait = .7; E.lit = -1; E.litT = 0; E.play = false; UI.msg('Watch the order of the lights and touch the stones in the same order.', '#9ff0c0'); }
function ecoTick(dt) { const E = G.eco; if (!E || !E.seq) return; E.litT -= dt; if (E.play) return; if ((E.wait -= dt) > 0) return; if (E.show < E.seq.length) { E.lit = E.seq[E.show++]; E.litT = .5; E.wait = .72; Som.play('eco' + E.lit); } else E.play = true; }
function ecoHit(o) { const E = G.eco; if (has('eco')) return; if (!E || !E.seq) return UI.msg('Play the golden drum in the center to begin.', '#9ff0c0'); if (!E.play) return; E.lit = o.v; E.litT = .4; Som.play('eco' + o.v); if (o.v !== E.seq[E.i]) { E.seq = null; UI.msg('Wrong order. The echoes woke the bats! Play the drum again.', '#ff9d8a'); for (let i = 0; i < 2; i++) mk('morcego', o.x + rnd(-200, 200), o.y - 200, { angry: 20 }); return; } if (++E.i >= E.seq.length) { E.seq = null; if (++E.round >= 3) { G.done.eco = 1; G.eco = null; Som.play('win'); gainXP(220); part(o.x, o.y, 60, GLYC, { spd: 260, up: 260, life: 1.4, glow: 1 }); UI.reward('eco', { ic: 'selo', rw: 'The echoes gave you the Seal of Waters', pd: 'The stones sing together: "It was forest people who raised these houses. Remember that."' }); save(); } else { UI.msg('Right! ' + (3 - E.round) + '. Play the drum again.', '#9ff0c0'); gainXP(30); } } }
