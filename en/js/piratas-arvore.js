'use strict';
// O Mastro Grande: a árvore de habilidades do mar, com habilidades que só existem aqui, e as melhorias dos chefes piratas
{
  const A = Arvore, dh = A.doHeroi; A.NOME.p = 'The Great Mast'; A.doHeroi = function () { return G.opened && G.opened.pi_h ? 'p' : dh.call(this); }; ZeroP.nomes = () => A.monta();
  Object.assign(A.DE, { caranguejao: 'prende,escudo', rollcalf: 'fogo,prende', chick: 'encanto,vento', moko: 'vento,vento', mega: 'cura,cura', calico: 'fogo,vento', anne: 'eco,eco', barba: 'fogo,fogo', souc: 'fogo,cura', lusca: 'prende,encanto', bart: 'cura,escudo', decken: 'encanto,raio', kraken: 'prende,prende', jones: 'eco,raio' });
  Object.assign(A.REL, { sinocalf: ['dano', 4], penachick: ['encs', .8], pelesouc: ['vidas', .8], lanternadecken: ['encs', 1] });
  const N = (id, tr, c, l, max, n, ic, req, d) => ({ id, tr, c, l, max, n, ic, req, d }), B = Object.fromEntries(A.SK.a.map(s => [s.id, s])), M = (id, tr, c, l, req, n, ic, d) => Object.assign({}, B[id], { tr, c, l, req, n, ic, d }), v1 = x => pcA(x);
  A.TR.p = [['Boarding', 'The yard of those who fight on deck', '#ff8a5a'], ['Navigation', 'The yard of those who read the wind', '#6ad8e8'], ['Enchantment', 'The yard of the stories of the sea', '#ffd86a']];
  A.SK.p = [
    N('p1', 0, 1, 0, 3, 'Sailor\'s wrist', 'cutelo', undefined, r => `Cutlasses, harpoons, axes and other melee weapons deal +${r * 10}% damage.`),
    N('p2', 0, 0, 1, 3, 'Hard hull', 'carapacap', ['p1'], r => `+${r * 18} maximum health.`),
    N('p3', 0, 2, 1, 3, 'Blade and shot', 'pistolap', ['p1'], r => `Switching attack types pays off: a melee hit right after a shot, or the other way around, deals +${r * 12}% damage.`),
    N('p4', 0, 0, 2, 3, 'Deck footwork', 'botasp', ['p2'], r => `Right after dodging, you take ${r * 12}% less damage for 2 seconds.`),
    N('p7', 0, 2, 2, 3, 'All hands attack', 'bandanap', ['p3'], r => `Each enemy near you raises your damage by ${r * 3}%, up to 5 enemies.`),
    N('p8', 0, 1, 3, 2, 'Sharing the loot', 'pecaoito', ['p4', 'p7'], r => `Each enemy beaten restores ${r * 2}% of your health, and ${r * 15}% of them drop a piece of eight.`),
    N('p9', 0, 0, 4, 1, 'Cat with nine lives', 'medalhap', ['p8'], () => 'Once a day, instead of falling, you get back up with half your health and full vigor.'),
    N('q9', 0, 2, 4, 2, 'Wanted poster', 'd_barba', ['p8'], r => `Each terror or captain beaten in this sea gives +${r}% damage forever.`),
    N('q1', 1, 1, 0, 3, 'Islander\'s feet', 'sandaliap', undefined, r => `You walk ${r * 5}% faster.`),
    N('p5', 1, 0, 1, 3, 'Teeth in place', 'limaop', ['q1'], r => `Scurvy takes longer: vigor drops ${r * 8}% slower.`),
    N('q2', 1, 2, 1, 3, 'Hunter\'s aim', 'bacamarte', ['q1'], r => `Slings, pistols, blunderbusses and other shots deal +${r * 10}% damage.`),
    N('q3', 1, 0, 2, 2, 'Full hold', 'barrilfrutas', ['p5'], r => `Hunger and thirst drop ${r * 22}% slower.`),
    N('p6', 1, 2, 2, 3, 'Sail and powder', 'saveirop', ['q2'], r => `The sloop sails faster, reloads its cannons sooner and its cannonballs hit +${r * 12}%.`),
    N('q5', 1, 1, 3, 2, 'Smoke escape', 'polvorap', ['q3', 'p6'], r => `Dodging releases a cloud of gunpowder: ${12 + r * 12} damage all around and everyone is slowed.`),
    N('q6', 1, 0, 4, 1, 'Good tide', 'conchac', ['q5'], () => 'With vigor above 70, your health slowly comes back on its own, even in the middle of a fight.'),
    N('q7', 1, 2, 4, 3, 'Sharks smell blood', 'dentetub', ['q5'], r => `Enemies below half health take +${r * 9}% damage.`),
    M('e1', 2, 1, 0, undefined, 'Saint Elmo\'s fire', 'mdsantelmo', r => `Spell: three blue fires that explode where they hit. Each deals ${12 + r * 5} damage. Costs 14 magic.`),
    M('e2', 2, 0, 1, ['e1'], 'Sargassum net', 'mdsargaco', r => `Spell: seaweed rises from the ground in a line and holds enemies for ${v1(1.2 + r * .35)} s. Costs 22.`),
    M('e3', 2, 2, 1, ['e1'], 'Deck shanty', 'mdcanto', r => `Spell: the singing slowly restores ${30 + r * 14} health, clears poison and gives back vigor. Costs 30.`),
    M('e4', 2, 0, 2, ['e2'], 'Flying shoal', 'mdpeixe', r => `Spell: ${3 + r} flying fish hunt enemies for you. Costs 24.`),
    N('t9', 2, 2, 2, 3, 'Obeah secrets', 'ectoplasma', ['e3'], r => `+${r * 14} maximum magic, and it returns ${r * 12}% faster.`),
    M('e6', 2, 1, 3, ['e4', 't9'], 'Full broadside', 'mdsalva', r => `Spell: a ship nobody can see fires at your aim and deals ${70 + r * 30} damage. Costs 40.`),
    N('q8', 2, 0, 3, 3, 'Boatswain\'s voice', 'bastaoobeah', ['e4'], r => `Spells and powers deal +${r * 10}% damage.`),
    N('u3', 2, 2, 3, 3, 'The seven seas', 'perolanegra', ['t9'], r => `Spells return ${r * 9}% faster.`),
    N('u4', 2, 1, 4, 2, 'Wave on the blade', 'coralv', ['e6'], r => `After a spell, your next melee hit breaks like a wave: ${r * 45} damage all around.`)
  ];
  // ícones das mandingas: moedas de prata gravadas
  const med = (c, f) => g => { ell(g, 20, 20, 18, 18, '#6a5a34'); ell(g, 20, 20, 16.6, 16.6, '#0e2a3e'); Esc.brilho(g, 20, 20, 17, c, .6); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; ell(g, 20 + Math.cos(a) * 17.4, 20 + Math.sin(a) * 17.4, 1.3, 1.3, '#ffe9a8'); } f(g); };
  Object.assign(ICON, { mdsantelmo: med('90,190,255', g => { drawFire(g, 20, 33, .62, 1, ['#2a6ad8', '#8ad8ff', '#fff']); }), mdsargaco: med('150,200,80', g => { for (let i = 0; i < 4; i++) curvaG(g, [11 + i * 6, 34, 7 + i * 7, 22, 13 + i * 5, 9], 3.6, i % 2 ? '#a8c84a' : '#5a7a34'); }), mdcanto: med('255,214,120', g => { for (const [x, y] of [[14, 29], [26, 26]]) { ell(g, x, y, 5, 4, '#ffe28a', -.4); limb(g, x + 4, y - 1, x + 4, y - 17, 2.2, '#ffe28a'); } limb(g, 18, 12, 30, 9, 4, '#ffe28a'); }), mdpeixe: med('160,220,255', g => { g.save(); g.translate(20, 21); g.rotate(-.5); g.scale(.8, .8); for (const q of [-1, 1]) lis(g, [4, q * 3, -4, q * 16, -14, q * 14, -6, q * 3], '#c8ecff'); lis(g, [-18, 0, -6, -5, 10, -4, 16, 0, 10, 4, -6, 5], '#2a7ab8'); limb(g, -10, 2, 10, 1, 2, '#e8f8ff'); poly(g, [-16, 0, -26, -7, -24, 6], '#2a7ab8'); g.restore(); }), mdsalva: med('255,160,80', g => { for (const [x, y, r] of [[14, 14, 5], [26, 18, 6], [17, 28, 5]]) { limb(g, x + 6, y - 9, x, y, r, 'rgba(255,190,110,.6)'); balaD(g, x, y, r); } }) });
  // o que cada uma faz
  const perto = () => { const p = G.p; if (A.pjT > G.t) return A.pjN; A.pjT = G.t + .3; return A.pjN = Math.min(5, nearFoes(p.x, p.y, 260).filter(e => e.def.dmg || e.boss).length); };
  const dm = dmgMul; dmgMul = function (k) { let m = dm(k); if (k === 'm') m *= 1 + .1 * sk('p1'); if (k === 'p') m *= 1 + .1 * sk('q2'); if (k === 's') m *= 1 + .1 * sk('q8'); if (sk('p7')) m *= 1 + .03 * sk('p7') * perto(); if (sk('q9')) m *= 1 + .01 * sk('q9') * Dons.ganhos().length; return m; };
  const cs = calcStats; calcStats = function () { cs(); const p = G.p; p.maxhp += 18 * sk('p2'); p.maxmana += 14 * sk('t9'); }; const li = ligeiro; ligeiro = (...a) => li(...a) + .05 * sk('q1');
  const hu = hurt; hurt = function (d, x, y, ex = {}) { if (!ex.dot && sk('p4') && A.dsT > G.t) d *= 1 - .12 * sk('p4'); return hu(d, x, y, ex); };
  const di = die; die = function () { const p = G.p; if (!sk('p9') || G.revDay === G.day) return di(); G.revDay = G.day; p.hp = p.maxhp * .5; p.inv_t = 2; p.poison = 0; Pirata.vig = 100; Som.play('nivel'); part(p.x, p.y, 60, ['#ffe28a', '#fff', '#6ad8e8'], { spd: 240, up: 240, life: 1.2, glow: 1 }); UI.msg('Davy Jones counted up to your name, stopped and said: not this one, not yet.', '#8affe8'); };
  const he = hitEnt; hitEnt = function (e, d, a, ex = {}) {
    if (!e || e.dead || ex.dot || e.immune) return he(e, d, a, ex); const mao = A.mao, tiro = A.tiro; let m = 1; if (sk('q7') && e.hp < e.maxhp * .5) m += .09 * sk('q7');
    if (sk('p3') && (mao || tiro)) { const t = mao ? 1 : 2; if (A.tpA && A.tpA !== t && A.tpT > G.t) m += .12 * sk('p3'); A.tpA = t; A.tpT = G.t + 3; }
    if (mao && A.ondaL > G.t) { A.ondaL = 0; const x = e.x, y = e.y, q = 45 * sk('u4') * dmgMul('s'); A.mao = 0; zone('arvd', x, y, 110, .5, { c: '110,220,255' }); area(x, y, 110, q, { kb: 160 }, e); part(x, y, 30, ['#a8e6ff', '#fff', '#3aa4d4'], { up: 260, spd: 220 }); Som.play('splash'); A.mao = mao; he(e, d * m + q, a, ex); return; } return he(e, d * m, a, ex);
  };
  const ke = killEnt; killEnt = function (e) { const v = !e.dead; ke(e); if (v && e.dead && sk('p8') && e.def && e.def.dmg && !e.boss) { const p = G.p; p.hp = Math.min(p.maxhp, p.hp + p.maxhp * .02 * sk('p8')); if (!e.minion && Math.random() < .15 * sk('p8')) drop('pecaoito', 1, e.x, e.y); } };
  const da = dash; dash = function () { const p = G.p, i = p.dashId; da(); if (p.dashId === i) return; A.dsT = G.t + 2; if (!sk('q5')) return; area(p.x, p.y, 115, (12 + 12 * sk('q5')) * dmgMul('m'), { kb: 130, slow: 2.4 }); zone('arvd', p.x, p.y, 110, .45, { c: '230,220,210' }); part(p.x, p.y, 26, ['#e8e4dc', '#b8b0a8', '#ffb45a'], { z: 4, up: 110, spd: 200, size: 9 }); };
  const ca = cast; cast = function (id) { const p = G.p, s0 = p.scd[id]; ca(id); if (p.scd[id] === s0 || !(p.scd[id] > G.t)) return; if (sk('u3')) p.scd[id] = G.t + (p.scd[id] - G.t) * (1 - .09 * sk('u3')); if (sk('u4')) A.ondaL = G.t + 6; };
  const up = updPlayer; updPlayer = function (dt) { const p = G.p, f = p.fome, s = p.sede, e = .22 * sk('q3'); up(dt); if (e) { if (p.fome < f && f - p.fome < 1) p.fome += (f - p.fome) * e; if (p.sede < s && s - p.sede < 1) p.sede += (s - p.sede) * e; } if (p.hp > 0) { if (sk('t9')) p.mana = Math.min(p.maxmana, p.mana + 3.4 * .12 * sk('t9') * dt); if (sk('q6') && Pirata.em() && Pirata.vig > 70) p.hp = Math.min(p.maxhp, p.hp + 1.6 * dt); } };
  const st = start; start = function (...a) { A.ondaL = A.tpA = A.tpT = A.dsT = A.pjT = 0; return st.apply(this, a); };
}
// ---------- a tela: o mastro de um navio no mar, com o pôr do sol por trás ----------
Copa.COR.p = { ceu: ['#0e2450', '#c8603a', '#ffcf82'], casca: ['#4a3020', '#7e5432', '#b07c4e', '#dcb07c'], folha: ['#b8a880', '#d8ccac', '#efe6d0', '#fffaf0'], flor: ['#ffd447', '#e8402c', '#6ad8e8'], seco: '#6a5a48' };
{ const c0 = Copa.cena; Copa.cena = function (g, W, H, m) {
  if (m !== 'p') return c0.call(this, g, W, H, m); const C = this.COR.p, d = g.createLinearGradient(0, 0, 0, H * .74), R = rng(18); d.addColorStop(0, C.ceu[0]); d.addColorStop(.62, C.ceu[1]); d.addColorStop(1, C.ceu[2]); g.fillStyle = d; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) ell(g, R() * W, R() * H * .34, .5 + R(), .5 + R(), 'rgba(255,246,226,' + (.2 + R() * .5) + ')'); Esc.brilho(g, W * .74, H * .68, H * .5, '255,190,100', .8); ell(g, W * .74, H * .68, H * .1, H * .1, '#fff0c0');
  for (let i = 0; i < 9; i++) { const x = R() * W, y = H * (.2 + R() * .36), s = .5 + R(); for (let j = 0; j < 7; j++) ell(g, x + j * 28 * s, y - Math.sin(j * .52) * 16 * s, 30 * s, 11 * s, j % 2 ? 'rgba(255,170,120,.32)' : 'rgba(120,60,90,.3)'); }
  for (const [x, w, h] of [[.1, .2, .1], [.92, .16, .07]]) { const P = [W * (x - w / 2), H * .75]; for (let i = 1; i < 12; i++) P.push(W * (x - w / 2 + w * i / 12), H * (.75 - Math.sin(i / 12 * Math.PI) * h - R() * .016)); P.push(W * (x + w / 2), H * .75); lis(g, P, '#3a2c4a'); for (let i = 0; i < 4; i++) { const X = W * (x - w * .3 + w * .2 * i), Y = H * (.75 - h * .8); curvaG(g, [X, Y + 20, X + 5, Y - 14, X + 12, Y - 40], 4, '#2a2038'); for (let j = 0; j < 6; j++) leafy(g, X + 12, Y - 40, 26, 6, j * 1.05, '#2a2038'); } }
  const q = g.createLinearGradient(0, H * .74, 0, H); q.addColorStop(0, '#c86a4a'); q.addColorStop(.25, '#3a5a86'); q.addColorStop(1, '#081a34'); g.fillStyle = q; g.fillRect(0, H * .74, W, H * .26); for (let i = 0; i < 90; i++) { const u = R(), y = H * (.75 + u * u * .25), x = R() * W; limb(g, x, y, x + 20 + u * 60, y, 1 + u * 2, Math.abs(x - W * .74) < W * .1 ? 'rgba(255,230,170,.6)' : 'rgba(255,220,190,.16)'); }
  for (const [x, y, s] of [[.22, .8, .34], [.86, .83, .42]]) { g.save(); g.translate(W * x, H * y); g.scale(s, s); naveP(g, rng(x * 99 | 0), 200, { y: 0, c: ['#3a2c3a', '#241a28', '#5a4454', '#140e18'], vela: '#d8a888', faixa: '#8a3a3a', canhoes: 5 }); g.restore(); }
  const f = g.createLinearGradient(0, H * .8, 0, H); f.addColorStop(0, 'rgba(6,14,30,0)'); f.addColorStop(1, 'rgba(6,14,30,.62)'); g.fillStyle = f; g.fillRect(0, H * .8, W, H * .2);
}; }
{ const s = document.createElement('style'); s.textContent = '#habil[data-m=p] .cx{background:#0c2434;border-color:#c89a4a}#habil[data-m=p] :is(#hbInfo,.rm,#hbAbas button:not(.on)){background-color:#163a50}#habil[data-m=p] .chf.nao{background:#0a1c2a;border-color:#24506a}#habil[data-m=p] .b2{background:#8a5a26;border-bottom-color:#4a2e10}body.tq #habil[data-m=p] header{background:#0c2434}'; document.head.appendChild(s); }
