'use strict';
// Equilíbrio: quanto dura cada luta com chefe, quanto doem os golpes, e a nova tentativa logo depois de cair.
// A vida do chefe acompanha a melhor arma que o herói carrega (só em parte: arma boa continua valendo a pena), e o dano acompanha a armadura.
const Eq = {
  // segundos de golpes seguidos que cada chefe deve aguentar. Os deuses das outras terras seguem a ordem em que são vencidos
  ALVO: { saci: 9, curupira: 14, boto: 20, anaconda: 24, iara: 20, matinta: 20, boitata: 26, jacareacu: 28, mula: 32, cuca: 36, mapinguari: 28, comandante: 38, barao: 38, itaguacu: 40, arata: 50, teju: 50, boiuna: 48, cleopatra: 72, ammit: 56, cronos: 66, zeus: 74, tifao: 72, odin: 60, surtur: 84, kraken: 66, jones: 88 },
  // quem machucava demais ou de menos perto dos outros
  DOR: { curupira: .8, boto: .85, boitata: .8, jacareacu: .85, cuca: .6, mapinguari: .4, barao: 1.35, itaguacu: 1.15, arata: 1.25, teju: 1.35, ammit: .75, boiuna: 1.1, tot: 1.15, horus: 1.3, seth: .85, ra: .7, zeus: .7, caronte: 1.15, heimdall: .75, odin: .85, surtur: .85, sobek: .85, fenrir: .85, kraken: .9, jones: .82 },
  CURA: { mata: 'remedio', egito: 'unguento', grecia: 'balsamog', norte: 'unguenton', piratas: 'unguentop' },
  MAGIA: .45, mg: 0, // quanto da força das magias e dos poderes chega num chefe, e se o golpe de agora é mágico
  magico(f, t, a) { const m = this.mg; this.mg = 1; try { return f.apply(t, a); } finally { this.mg = m; } },
  cai: null, // onde a última luta começou: { k, m, x, y }
  alvo(k) { if (this.ALVO[k]) return this.ALVO[k]; const [z, n] = noMar() ? [ZeroP, 8] : naNorte() ? [ZeroN, 8] : naGrecia() ? [ZeroG, 11] : [Zero, 8]; return (16 + 32 * Math.min(1, z.n(k) / n)) * (noMar() ? 1.3 : naNorte() ? 1.25 : 1) + (typeof SUBB !== 'undefined' && SUBB.includes(k) ? 4 : 0); },
  forca() { let m = Inv.arma('punhos').dps; for (const k in G.p.inv) if (G.p.inv[k] > 0 && k !== 'vara' && WEAPONS[k] && !WEAPONS[k].shot) m = Math.max(m, Inv.arma(k).dps); return m; },
  quedas: k => Math.min(3, G.opened['mt_' + k] || 0), // cada queda para o mesmo chefe alivia um pouco a próxima luta
  alivio(k) { return Ajustes.v.dif === 2 ? 1 : 1 - .07 * this.quedas(k); },
  vida(k, hp) { return clamp(Math.pow(this.alvo(k) * this.forca() / hp, .85), .9, 6) * (Ajustes.dif().vida || 1) * this.alivio(k); },
  dano(k) { return clamp(Math.sqrt(.8 * 100 / Math.max(8, 100 - Inv.corta())), 1, 1.75) * (this.DOR[k] || 1) * this.alivio(k); },
  pode() { const c = this.cai; return !!c && !Rede.on && c.m === World.map && c.k !== 'comandante' && !has(c.k); },
  volta() { // levanta perto do chefe, com tudo na mochila
    if (!this.pode() || G.mode !== 'dead') return respawn(); const c = this.cai, p = G.p, inv = p.inv, casa = G.home; p.inv = {}; G.home = { x: c.x, y: c.y, map: c.m };
    try { respawn(); } finally { p.inv = inv; G.home = casa; } this.cai = null; p.hp = p.maxhp; p.inv_t = 3; G.cam.x = p.x; G.cam.y = p.y; UI.dirty = true; save();
  }
};
Ajustes.DIF[0].vida = .8; Ajustes.DIF[2].vida = 1.2; Ajustes.DIF[0].d = 'You take half damage, bosses have less health, and hunger and thirst drop slowly.'; Ajustes.DIF[2].d = 'Blows hurt 40% more, bosses have more health, and hunger and thirst press harder.';
{
  const m = mk; mk = function (type, x, y, o) { const e = m(type, x, y, o); if (LEGENDS[type] && e.boss && G.p && G.mode !== 'title' && !(o && o.minion) && !(Rede.on && Rede.cx)) e.hp = e.maxhp = e.maxhp * Eq.vida(type, e.maxhp); return e; };
  const s = startBoss; startBoss = function (k, x, y) { if (G.p) Eq.cai = { k, m: World.map, x: G.p.x, y: G.p.y }; return s.apply(this, arguments); };
  const h = hurt; hurt = function (d, x, y, ex = {}) { const b = G.boss; return h(b && !b.dead ? ex.dot ? d * Math.min(1, Eq.DOR[b.type] || 1) : d * Eq.dano(b.type) : d, x, y, ex); };
  const f = bossDown; bossDown = function (e) { const nova = !has(e.type), k = e.type; f(e); Eq.cai = null; delete G.opened['mt_' + k]; if (nova && k !== 'boiuna') { const c = Eq.CURA[noMar() ? 'piratas' : naNorte() ? 'norte' : naGrecia() ? 'grecia' : noNilo() ? 'egito' : 'mata']; drop(c, 2, G.p.x + 26, G.p.y + 20); } };
  // magia e poder: tudo o que nasce deles leva a marca, no tiro (ex.mg) ou nas zonas
  const c = cast; cast = function () { return Eq.magico(c, this, arguments); }; const us = Dons.usa; Dons.usa = function () { return Eq.magico(us, this, arguments); }; const uz = updZones; updZones = function () { return Eq.magico(uz, this, arguments); };
  const sho = shoot; shoot = function (o) { const n = G.shots.length; sho.apply(this, arguments); if (o === 'p' && Eq.mg) for (let i = n; i < G.shots.length; i++) G.shots[i].ex = Object.assign({}, G.shots[i].ex, { mg: 1 }); };
  const he = hitEnt; hitEnt = function (e, dmg, a, ex) { const m = e && e.boss && !e.immune && (Eq.mg || ex && ex.mg); if (m && !G.opened.mt_av) { G.opened.mt_av = 1; UI.msg('Bosses resist magic. It helps, but your weapon decides the fight.', '#c9b5ff'); } return he(e, m ? dmg * Eq.MAGIA : dmg, a, ex); };
  const d = die; die = function () { const b = G.boss; d(); if (G.mode !== 'dead') return; if (b && !b.dead) G.opened['mt_' + b.type] = (G.opened['mt_' + b.type] || 0) + 1; else Eq.cai = null; };
  const st = start; start = function (...a) { Eq.cai = null; return st.apply(this, a); };
  const b = document.createElement('button'); b.id = 'denovo'; b.textContent = 'Try again'; b.hidden = true; b.style.margin = '6px 10px'; b.onclick = () => Eq.volta(); $('#renascer').after(b);
  $('#renascer').onclick = () => respawn(); // o botão antigo pulava a limpeza das telas de chefe
  const sh = UI.show; UI.show = function (n) { if (n === 'morte') { const v = Eq.pode() && G.mode === 'dead'; b.hidden = !v; $('#renascer').classList.toggle('b2', v); if (v) $('#morte p').textContent = LEGENDS[Eq.cai.k].n.split(',')[0] + ' won this one. Try again nearby with everything you have, or wake up in your bed and leave half your materials where you fell.'; } return sh.apply(this, arguments); };
}
