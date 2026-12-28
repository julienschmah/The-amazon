'use strict';
// Na Amazônia toda tocha se gasta enquanto está na mão. A única que não apaga é a de vagalumes, que se apanham à noite
const Tocha = {
  DURA: 180, px: 5, pct: -1, // três minutos, mais ou menos uma noite
  resta: () => G.opened.toc === undefined ? Tocha.DURA : G.opened.toc, mata: () => !deFora(),
  tick(dt) {
    const p = G.p; if (!this.mata()) return; this.enxame(dt); if (p.w !== 'tocha' || !p.inv.tocha) return;
    const a = this.resta(), t = G.opened.toc = a - dt, q = Math.ceil(t / this.DURA * 20) * 5; if (q !== this.pct) { this.pct = q; UI.dirty = true; } if (a > 30 && t <= 30) UI.msg('Your torch is almost out. ' + (p.inv.tocha > 1 ? 'You have another one stored.' : 'Make another with 2 wood and 1 vine.'), '#ffb14a');
    if (t > 0) return; delete G.opened.toc; take('tocha'); Som.play('splash'); part(p.x + p.f * 20, p.y - 46, 16, ['#6a6a6a', '#3a3a3a', '#ff8a2a'], { up: 90, size: 5 });
    if (p.inv.tocha) UI.msg('Your torch went out. You lit another. Left: ' + p.inv.tocha + '.', '#ffb14a'); else { p.w = p.inv.tochav ? 'tochav' : naMao()[0] || 'punhos'; UI.msg('Your torch went out.' + (p.inv.tochav ? '' : ' They say a firefly torch never runs out.'), '#ffb14a'); } UI.dirty = true;
  },
  // à noite os vagalumes aparecem em bandos: é só encostar
  enxame(dt) {
    if ((this.px -= dt) > 0) return; this.px = rnd(3, 6); if (World.map !== 'mata' || nightAmt() < .45 || G.boss || Outro.on || Tuto.on() || G.zones.filter(z => z.type === 'vagalume').length > 2) return;
    const q = Encontros.seco(280, 520); if (!q) return; zone('vagalume', q.x, q.y, 40, 45, { a: rnd(0, TAU), sem: 1 }); if (!G.opened.vagav) { G.opened.vagav = 1; UI.msg('Fireflies nearby! Touch the swarm to catch some.', '#d8ff8a'); }
  }
};
// raio de luz da tocha que está na mão. A comum encolhe e treme nos últimos segundos
const luzMao = p => { if (p.w === 'tochav') return 380; if (!/^tocha[eg]?$/.test(p.w)) return 0; if (p.w !== 'tocha' || !Tocha.mata()) return 330; const t = Tocha.resta(); return t > 30 ? 330 : 190 + t / 30 * 140 + Math.sin(G.t * 17) * 9; };
Object.assign(ITEMS, { vagalume: { n: 'Firefly', d: 'Appears in swarms at night, in the forest. Used for the torch that never goes out' }, tochav: { n: 'Firefly torch', w: 1, r: 1, d: 'Lights farther and never runs out' } });
ITEMS.tocha.d = 'Lights up the night and burns. Lasts 3 minutes in hand';
WEAPONS.tochav = { dmg: 14, reach: 62, cd: .42, arc: .95, chop: 5, mine: 5 }; WLIST.push('tochav');
delete RECIPES.find(r => r.out === 'tocha').once; // agora dá para levar várias
RECIPES.push({ out: 'tochav', need: { madeira: 2, cipo: 2, vagalume: 6 }, once: 1, cat: 'Weapons' });
{ const voa = (g, x, y, n, r, s = 2) => { for (let i = 0; i < n; i++) { const a = G.t * (1.2 + i % 3 * .5) + i * 2.4, q = r * (.35 + (i * .37 % 1) * .65), b = .5 + .5 * Math.sin(G.t * 4 + i * 1.9), X = x + Math.cos(a) * q, Y = y + Math.sin(a * 1.3) * q * .8; ell(g, X, Y, s * 2.4, s * 2.4, 'rgba(200,255,90,' + b * .35 + ')'); ell(g, X, Y, s, s, b > .4 ? '#f6ffc0' : '#b8e04a'); } };
  // gaiola de cipó na ponta do cabo, cheia de luz
  const gaiola = (g, x, y, n) => { ell(g, x, y, 21, 21, 'rgba(190,255,90,.2)'); ell(g, x, y, 11, 12, 'rgba(216,255,120,.55)'); voa(g, x, y, n, 9, 1.5); g.lineWidth = 1.7; g.strokeStyle = '#6a8a3a'; for (const w of [11, 5]) { g.beginPath(); g.ellipse(x, y, w, 12, 0, 0, TAU); g.stroke(); } limb(g, x - 10, y - 4, x + 10, y - 4, 1.5, '#8aa84a'); limb(g, x - 10, y + 5, x + 10, y + 5, 1.5, '#8aa84a'); };
  ICON.tochav = g => { limb(g, 20, 37, 20, 24, 5, '#8b5e38'); gaiola(g, 20, 14, 7); }; ICON.vagalume = g => { ell(g, 20, 28, 12, 9, 'rgba(200,255,90,.35)'); ell(g, 20, 27, 6, 8, '#e8ff8a'); ell(g, 20, 17, 6, 8, '#4a3a24'); ell(g, 20, 9, 4.4, 4, '#2a2014'); for (const s of [-1, 1]) { limb(g, 20 + s * 2, 7, 20 + s * 7, 2, 1.4, '#2a2014'); leafy(g, 20 + s * 4, 14, 16, 5, s > 0 ? .5 : Math.PI - .5, 'rgba(230,240,255,.8)'); } };
  const a = armaMao; armaMao = function (g, p, w, ...r) { if (w !== 'tochav') return a(g, p, w, ...r); limb(g, 0, 1, 44, 1, 5, '#7d5434'); limb(g, 2, 0, 42, 0, 1.3, '#c29a68'); gaiola(g, 54, 1, 9); };
  ZONE.vagalume = {
    u(z, dt, d) { z.a += Math.sin(G.t + z.r) * dt; z.x += Math.cos(z.a) * 16 * dt; z.y += Math.sin(z.a) * 11 * dt; if (nightAmt() < .3 && z.t > 2) z.t = 2; if (d > z.r + 8 || G.p.hp <= 0) return; z.t = 0; give('vagalume', 2, z.x, z.y); gainXP(3, true); Som.play('luzes'); part(z.x, z.y, 16, ['#d8ff8a', '#fff'], { glow: 1, up: 130, z: 30 }); if (G.p.inv.vagalume >= 6 && !G.p.inv.tochav && !G.opened.vagaf) { G.opened.vagaf = 1; UI.msg('You can now make the firefly torch! Open the backpack.', '#d8ff8a'); } },
    d() { }, c(g, z) { g.globalAlpha = Math.min(1, z.t, (z.l - z.t) * 2); Esc.brilho(g, z.x, z.y - 24, 70, '200,255,110', .5); voa(g, z.x, z.y - 24, 12, 38, 2.4); g.globalAlpha = 1; }
  };
}
{ const s = spawnTick; spawnTick = function (dt) { Tocha.tick(dt); s(dt); }; const l = light; light = function (...a) { if (G.fires) for (const z of G.zones) if (z.type === 'vagalume') G.fires.push([z.x, z.y - 24, 130, 1]); l(...a); }; }
