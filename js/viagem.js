'use strict';
// Abrigos da trilha: descobrir, descansar e viajar entre eles pelo mapa
const Abrigo = {
  t: 0, all() { return [['casa', 'Casa da Dona Jaci'], ...POUSOS.filter(q => G.opened[q[0]]).map(q => [q[0], q[3]])]; },
  aqui() { if (World.map !== 'mata' || Tuto.on()) return null; const p = G.p, q = this.all().find(([k]) => World.near(p.x, p.y, k, 7)); return q && q[0]; },
  tick(dt) { if ((this.t -= dt) > 0 || World.map !== 'mata' || Tuto.on()) return; this.t = .5; for (const [k, , , n] of POUSOS) if (!G.opened[k] && World.near(G.p.x, G.p.y, k, 7)) { G.opened[k] = 1; gainXP(20); Som.play('pagina'); UI.msg('Abrigo descoberto: ' + n + '. Abra o mapa aqui para viajar.', '#9ff0c0'); G.home = { x: G.p.x, y: G.p.y, map: 'mata' }; save(); } },
  ir(k) {
    const p = G.p; if (G.boss) return UI.msg('Não dá para viajar no meio da luta.', '#ffb14a'); if (G.ents.some(e => e.def.dmg && !e.boss && hyp(e.x - p.x, e.y - p.y) < 330)) { UI.show(''); return UI.msg('Perigo por perto. Não dá para viajar.', '#ff6b6b'); }
    const q = World.places[k], n = this.all().find(a => a[0] === k)[1]; UI.show(''); UI.fade(n); setTimeout(() => { if (G.mode !== 'play') return; G.ents = []; G.shots = []; Aves.L = []; p.x = q.x + (k === 'casa' ? 0 : 20); p.y = q.y + (k === 'casa' ? 110 : 70); p.kx = p.ky = 0; G.cam.x = p.x; G.cam.y = p.y; G.clock += .05; if (G.clock >= 1) { G.clock -= 1; G.day++; } p.fome = Math.max(10, p.fome - 7); p.sede = Math.max(10, p.sede - 9); G.home = { x: p.x, y: p.y, map: 'mata' }; save(); }, 420);
  },
  toque(e) { const de = this.aqui(); if (!de) return; const c = $('#mapao'), r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * WS, y = (e.clientY - r.top) / r.height * WS; let b = null, bd = WS * .05; for (const [k] of this.all()) { const o = World.places[k], d = hyp(o.x - x, o.y - y); if (k !== de && d < bd) { bd = d; b = k; } } if (b) this.ir(b); }
};
USE.tapiri = { r: 105, t: () => 'Viajar pela trilha', f() { if (Abrigo.all().length < 2) return UI.msg('Ainda não há outro abrigo no seu mapa.', '#ffd9a0'); UI.show('mapa'); } };
$('#mapao').addEventListener('click', e => Abrigo.toque(e));
