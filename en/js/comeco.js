'use strict';
// Começo: um vulto cruza a trilha, e o Capelobo invade o quintal logo depois da primeira arma. O que ele larga já serve para o machado e a armadura.
const PASSO_FERA = 5; // lugar da luta na lista do tutorial
const Comeco = {
  e: null, viu: 0, t: 0,
  migra(t) { return t >= 99 || t < PASSO_FERA ? t : t >= 14 ? PASSOS.length : t + 1; }, // jogo salvo antes da luta existir: os passos de depois andaram um lugar
  zera() { this.e = null; this.viu = 0; this.t = 0; },
  viva() { return !!this.e && !this.e.dead && G.ents.includes(this.e); },
  lugar() { const o = perto('espantalho'), c = World.places.casa; return o && hyp(o.x - c.x, o.y - c.y) < 420 ? o : { x: c.x + 215, y: c.y + 95 }; },
  tick(dt) {
    if (!Tuto.on()) { if (this.e) { this.e.dead = true; this.e = null; } return; } const p = G.p, c = World.places.casa;
    if (G.tut === 1 && !this.viu && hyp(p.x - c.x, p.y - c.y) < 1150 && this.seco()) { this.viu = 1; this.vulto(); }
    if (G.tut !== PASSO_FERA || G.tf.fera || UI.open || G.zones.some(z => z.quintal)) return;
    if (this.viva()) { const e = this.e; e.angry = 99; if (hyp(e.x - p.x, e.y - p.y) > 760) { const a = Math.atan2(c.y + 120 - p.y, c.x - p.x); e.x = p.x + Math.cos(a) * 420; e.y = p.y + Math.sin(a) * 420; } return; }
    if ((this.t += dt) > .7) { this.t = 0; this.chega(); }
  },
  seco() { const p = G.p, c = World.places.casa, a = Math.atan2(c.y - p.y, c.x - p.x), X = p.x + Math.cos(a) * 250, Y = p.y + Math.sin(a) * 170 - 30; for (let i = -300; i <= 300; i += 100) if (World.waterAt(X + i, Y) > -.1) return false; return true; }, // a sombra não corre em cima do rio
  vulto() { // só uma sombra, longe e depressa
    const p = G.p, c = World.places.casa, a = Math.atan2(c.y - p.y, c.x - p.x), X = p.x + Math.cos(a) * 250, Y = p.y + Math.sin(a) * 170 - 30; Som.play('growl'); G.shake = Math.max(G.shake, 3); UI.msg('Something big ran right past you.', '#ffb14a');
    zE(X, Y, 1.3, { u(z, dt) { if (Math.random() < dt * 22) part(z.x - 460 + 920 * (1 - z.t / 1.3), z.y, 2, ['#4f8d3a', '#2f6a34', '#8a6a44'], { up: 150, spd: 110, size: 5 }); }, cc(g, z) { const q = 1 - z.t / 1.3; g.save(); g.filter = 'brightness(.22)'; vulto(g, 'capelobo', z.x - 460 + 920 * q, z.y + Math.abs(Math.sin(q * 16)) * -9, .85 * Math.min(1, q * 6, (1 - q) * 6), { mv: 260, an: q * 9, f: 1 }, 1.1); g.restore(); } });
  },
  chega() {
    const o = this.lugar(), x = o.x, y = o.y, T0 = 3.4, B = this; let n = 0; UI.msg('The birds stopped singing.', '#cfe8ff');
    zE(x, y, T0, {
      quintal: 1, u(z, dt) {
        const p = G.p, t = T0 - z.t; p.inv_t = Math.max(p.inv_t, .4); G.cam.x += clamp((x - p.x) * .5, -220, 220) * 6 * dt; G.cam.y += clamp((y - 70 - p.y) * .5, -170, 170) * 6 * dt;
        if (n < 3 && t > .7 + n * .55) { n++; Som.tone(58, 34, .4, .4, 'sine'); G.shake = 3 + n * 1.6; part(x + rnd(-200, 200), y - 180, 9, ['#4f8d3a', '#9cc452'], { up: 30, spd: 80, z: 110 }); }
        if (n === 3 && t > 2.7) { n = 4; if (o.type) World.remove(o); Som.play('slam'); Som.play('roar'); G.shake = 17; Olho.onda(x, y - 30, 1.1, .8); part(x, y, 46, ['#e2c26a', '#c9a24a', '#a8812f', '#6b4a2e'], { up: 330, spd: 270, size: 7 }); for (let i = 0; i < 16; i++) part(x + Math.cos(i * .4) * 40, y + Math.sin(i * .4) * 22, 2, '#a59a80', { up: 60, spd: 190, z: 0, size: 9 }); if (hyp(p.x - x, p.y - y) < 100) { const a = Math.atan2(p.y - y, p.x - x); p.kx = Math.cos(a) * 520; p.ky = Math.sin(a) * 520; } }
        if (z.t <= dt * 1.2 && !z.ok) { z.ok = 1; B.luta(x, y); }
      },
      cc(g, z) { const t = T0 - z.t, q = clamp((t - 2.25) / .45, 0, 1); ell(g, x, y + 4, 30 + 40 * smooth(1, 2.7, t), 12 + 16 * smooth(1, 2.7, t), 'rgba(8,14,8,' + .5 * smooth(.9, 2.6, t) + ')'); if (q > 0) vulto(g, 'capelobo', x, y - 620 * (1 - q) * (1 - q), 1, { mv: 0, st: t > 2.7 ? 'aberto' : '', f: G.p.x > x ? 1 : -1 }, 1.18); }
    });
  },
  luta(x, y) {
    for (const o of G.ents) if (!o.camp && o.def.dmg && hyp(o.x - x, o.y - y) < 900) o.dead = true;
    const e = this.e = mk('capelobo', x, y, { minion: 1, angry: 99, quintal: 1 }); e.hp = e.maxhp = 300; e.def = Object.assign({}, e.def, { dmg: 13, drop: {}, xp: 95 }); e.cd = 1.3; e.md = 1; Som.play('boss'); UI.bossIntro({ n: 'Capelobo', sub: 'The beast that comes down from the hills' }); Tuto.draw();
  },
  venceu(e) {
    G.tf.fera = 1; this.e = null; Som.play('win'); G.shake = 15; Tato.lenta(.22, .7); Olho.onda(e.x, e.y - 30, 1.3, .9); part(e.x, e.y, 70, ['#ffe28a', '#fff', '#8fd860', '#c9a24a'], { size: 7, spd: 250, up: 280, life: 1.4, glow: 1 });
    for (const [k, q] of [['madeira', 3], ['pedra', 3], ['cipo', 8], ['couro', 3], ['carne', 2]]) drop(k, q, e.x + rnd(-24, 24), e.y + rnd(-14, 14), { quintal: 1, vz: 300 });
    G.p.hp = G.p.maxhp; setTimeout(() => { if (G.mode !== 'play' || UI.open || !Tuto.on()) return; $('#fala h2').textContent = 'Dona Jaci'; $('#fala p').textContent = 'A Capelobo in my yard! It\'s been forty years since one came down from the hills. The Great Serpent scared the whole forest.\n\nAnd you brought it down with a stick. You have your grandfather\'s arm.\n\nPick up everything it dropped. It\'s enough for an axe and a vest.'; UI.show('fala'); }, 1700);
  },
  caiu() { // ninguém perde a primeira luta: a avó ajuda
    const p = G.p, e = this.e; p.hp = p.maxhp * .7; p.inv_t = 2.6; p.poison = p.slow = p.preso = 0; e.hp = Math.min(e.hp, e.maxhp * .75); e.st = ''; e.cd = 2.2; const a = Math.atan2(e.y - p.y, e.x - p.x); e.kx = Math.cos(a) * 700; e.ky = Math.sin(a) * 700; Som.play('nivel'); part(p.x, p.y, 40, ['#8dffa8', '#fff'], { spd: 180, up: 200, life: 1.1, glow: 1 }); UI.msg('Dona Jaci tossed you some medicine: "Get up! Get out of the way of its tongue!"', '#8dffa8');
  }
};
PASSOS.splice(PASSO_FERA, 0, { get t() { return Comeco.viva() ? 'Bring down the Capelobo' : 'Stay alert'; }, d: () => !Comeco.viva() ? 'Something big is coming out of the forest.' : (TQ() ? 'Tap Dodge' : 'Press Space') + ' when the red band appears. After the tongue it opens its arms: that\'s when to hit.', ok: () => G.tf.fera, a: () => Comeco.viva() ? Comeco.e : Comeco.lugar() });
for (const s of PASSOS.slice(PASSO_FERA + 1)) if (s.a && s.n) { const a = s.a; s.a = () => G.drops.find(d => d.quintal) || a(); }
{
  const t = Tuto.tick; Tuto.tick = function (dt) { t.call(this, dt); Comeco.tick(dt); };
  const k = killEnt; killEnt = function (e) { const v = e.quintal && !e.dead; k(e); if (v && e.dead) Comeco.venceu(e); };
  const d = die; die = function () { if (Comeco.viva() && Tuto.on() && G.tut === PASSO_FERA) return Comeco.caiu(); d(); };
  const s = start; start = function (...a) { Comeco.zera(); return s.apply(this, a); };
  const b = UI.tick; UI.tick = function (dt) { b.call(this, dt); if (G.boss || !Comeco.viva()) return; const e = Comeco.e, f = $('#chefe'); f.hidden = false; f.children[0].textContent = 'Capelobo'; f.children[1].textContent = e.st === 'aberto' ? 'Vulnerable!' : ''; $('#chefe span').style.transform = `scaleX(${clamp(e.hp / e.maxhp, 0, 1)})`; };
}
