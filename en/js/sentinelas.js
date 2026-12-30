'use strict';
// Sentinelas: guerreiros que protegem cada cidade e vila. Ficam nas entradas e em volta, saem para lutar e não deixam bicho entrar.
// Não são bichos (não entram em G.ents): cada aparelho cuida dos seus, e só o dono de um bicho tira vida dele. Por isso nada muda na rede.
// k: nome em World.places; r: raio protegido, em blocos; n: quantos guerreiros; t: as roupas (TROPA); cor: pano do estandarte
const CIDADES = {
  mata: [{ k: 'vila', nm: 'Good Hope Village', r: 14, n: 9, t: ['zagaia', 'mateira', 'arqueiro'], cor: ['#2f8a4a', '#ffd447'] }],
  egito: [{ k: 'vila', nm: 'The Nile village', r: 24, n: 14, t: ['lanceiro', 'lanceiro', 'medjay'], cor: ['#2a6fb0', '#e2aa36'] }],
  grecia: [{ k: 'vila', nm: 'The city', r: 22, n: 14, t: ['hoplita', 'hoplita', 'toxotes'], cor: ['#a83a2e', '#f0dcae'] }, { k: 'porto', nm: 'The harbor', r: 10, n: 6, t: ['hoplita', 'toxotes'], cor: ['#2f6aa0', '#f0dcae'] }],
  norte: [{ k: 'vila', nm: 'Heimvik', r: 19, n: 12, t: ['huskarl', 'machadeiro', 'arqueiron'], cor: ['#a8402e', '#f0e2c0'] }, { k: 'fyrby', nm: 'The Fyrby fort', r: 14, n: 9, t: ['huskarl', 'huskarl', 'machadeiro'], cor: ['#34364a', '#e0b040'] }, { k: 'samit', nm: 'The Sámi camp', r: 11, n: 6, t: ['sami', 'samiarco'], cor: ['#3e6488', '#e0b040'] }, { k: 'elfos', nm: 'The elves\' dwelling', r: 12, n: 6, t: ['elfa', 'elfalanca'], cor: ['#5c9a84', '#ffe8a0'] }],
  piratas: [{ k: 'vila', nm: 'Nassau', r: 21, n: 14, t: ['corsario', 'machadeirop', 'piqueira'], cor: ['#1c1a22', '#f4ecd8'] }, { k: 'tortuga', nm: 'Tortuga', r: 13, n: 9, t: ['bucaneiro', 'bucaneiro', 'machadeirop'], cor: ['#a83a2e', '#f0dcae'] }, { k: 'palenque', nm: 'Palenque', r: 13, n: 9, t: ['maroon', 'maroona', 'maroonarco'], cor: ['#2f7a4a', '#ffd447'] }, { k: 'taino', nm: 'The Taíno village', r: 13, n: 8, t: ['tainol', 'tainoarco'], cor: ['#c8703c', '#fff0d0'] }],
  submundo: [{ k: 'elisio', nm: 'The Elysian Fields', r: 14, n: 8, t: ['heroi', 'heroi', 'heroiarco'], cor: ['#8a6a2a', '#fff0c0'] }]
};
const FALASENT = {
  mata: ['No wild beast gets into this village.', 'Sleep easy, we keep watch.', 'I saw jaguar tracks by the bank.'],
  egito: ['The desert stops here.', 'The village sleeps, we don\'t.', 'Enter in peace, traveler.'],
  grecia: ['Shield to shield. No one gets by.', 'The city is safe.', 'May Athena keep you.'],
  norte: ['Neither wolf nor dead gets by.', 'The fire is lit. Come in.', 'Long night, sharp axe.'],
  piratas: ['No king\'s ship docks here.', 'Get some sleep. The lookout is watching the horizon.', 'I saw a sail on the horizon. That\'s the third one already.'],
  submundo: ['No shade gets in here.', 'I fought at Troy. This is rest.', 'The Fields are at peace.']
};
// ---------- armas e escudos ----------
const ARMAS = { // a mão fica em (0, 0); de pé a arma aponta para cima
  lanca(g, c = '#d8dce4', h = 50, p = MAD) { limb(g, 0, 36, 0, -h, 2.8, p[0]); limb(g, -.6, 34, -.6, -h, .9, p[2]); poly(g, [-4, -h + 1, 0, -h - 17, 4, -h + 1, 0, -h + 5], c); limb(g, 0, -h - 13, 0, -h + 2, .8, '#fff'); limb(g, -2.2, -h + 5, 2.2, -h + 5, 2, '#5a3a20'); },
  zagaia(g) { limb(g, 0, 36, 0, -46, 2.8, '#8b6540'); for (const x of [-4, 0, 4]) limb(g, x * .5, -44, x, -60 - (x ? 0 : 5), 1.7, '#c8d0d4'); limb(g, -3, -45, 3, -45, 2.6, '#c0402c'); },
  terçado(g) { limb(g, 0, 6, 0, -4, 4, '#4a2c18'); lis(g, [-2.4, -4, 2.4, -4, 5, -30, 1, -38, -2, -28], '#c8d0d6'); limb(g, 3.6, -8, 4, -30, .8, '#fff'); },
  machado(g) { limb(g, 0, 20, 0, -34, 3, MAD[0]); lis(g, [0, -36, 15, -41, 18, -29, 14, -17, 0, -24], '#aab4c2'); limb(g, 15.4, -39, 14, -18, 1.4, '#fff'); },
  arco(g, k = 0, c = MAD) { const p = k * 9; curvaG(g, [-3, -28, 8, -14, 9, 0, 8, 14, -3, 28], 3, c[0]); curvaG(g, [-2.6, -26, 7, -14, 8, 0], 1, c[2]); limb(g, -3, -28, -3 - p, 0, .7, '#f4ecd8'); limb(g, -3 - p, 0, -3, 28, .7, '#f4ecd8'); if (k > .05) { limb(g, -3 - p, 0, 16 - p * .4, 0, 1.6, '#8a5a30'); poly(g, [15 - p * .4, -2.6, 22 - p * .4, 0, 15 - p * .4, 2.6], '#d8dce4'); } }
};
const ESCUDOS = {
  couro(g, b) { lis(g, [-15, -48 + b, -9, -51 + b, -2, -48 + b, -1, -16 + b, -16, -16 + b], '#4a2c18'); lis(g, [-14, -47 + b, -9, -49.6 + b, -3, -47 + b, -2.4, -17.4 + b, -14.8, -17.4 + b], '#e4d2ac'); for (const [x, y, r] of [[-11, -42, 3.2], [-5, -37, 2.6], [-11, -31, 3.6], [-6, -25, 3], [-12, -21, 2]]) ell(g, x, y + b, r, r * .8, '#6a4024', .4); },
  aspis(k) { return (g, b) => { const y = -34 + b; ell(g, -7, y + 1, 14, 15, '#5a3a14'); ell(g, -7.4, y, 13, 14, '#c8882e'); ell(g, -7.6, y, 10.4, 11.4, k === 1 ? '#2f5a8a' : k === 2 ? '#f4e8c0' : '#8a1a18'); g.strokeStyle = '#ffe0a0'; g.lineWidth = 1; g.beginPath(); g.ellipse(-7.4, y, 12.2, 13.2, 0, 2.6, 5); g.stroke(); if (k === 1) { curvaG(g, [-14, y + 2, -11, y - 5, -7, y + 1, -3, y + 6, 0, y - 2], 1.8, '#f0dcae'); } else { const q = k === 2 ? '#c8922a' : '#f0dcae'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, c = Math.cos(a), z = Math.sin(a); poly(g, [-7.6 + c * 8.6, y + z * 9.4, -7.6 - z * 2.2, y + c * 2.2, -7.6 + z * 2.2, y - c * 2.2], q); } ell(g, -7.6, y, 2.8, 3, k === 2 ? '#fff' : '#c8882e'); } }; }, // sol de oito raios
  redondo(k) { return (g, b) => escudoV(g, -9, -33 + b, 13, k); }
};
const ELMOG = (c, pl) => g => { curvaG(g, [-17, -50, -15, -66, -5, -82, 8, -80, 13, -72], 6.4, pl); for (let i = 0; i < 6; i++) limb(g, -14 + i * 4.6, -66 - Math.sin(i * .6) * 12, -16 + i * 4.8, -72 - Math.sin(i * .6) * 12, 1, tomP(pl, .6)); lis(g, [-12, -46, -13.4, -60, -7, -71, 5, -72, 13, -63, 13.6, -52, 11, -44, 8.4, -45, 8.6, -54, 1, -55, .4, -45, -5, -42], deg(g, -72, -42, c[2], c[1])); curve(g, [-11, -58, -4, -69, 7, -69], 1.6, '#fff0c0'); limb(g, 6, -57, 6.4, -48, 2.2, c[0]); };
const COCARV = g => { limb(g, -10.6, -55, 11, -56, 3.4, '#c0402c'); for (let i = 0; i < 6; i++) ell(g, -9 + i * 4, -55.4, 1.1, 1.3, i % 2 ? '#ffd447' : '#fff'); }, CHAPALHA = g => { ell(g, 1, -58, 19, 5, '#a87c2c'); ell(g, 1, -59, 18, 4.4, '#d8b050'); lis(g, [-9, -59, -7, -70, 9, -70, 11, -59], '#e2c060'); limb(g, -8.6, -60.6, 10.6, -60.6, 2.4, '#7a2a1c'); }, NEMESV = c => g => { lis(g, [-12, -42, -13, -58, -7, -68, 6, -68, 12, -58, 3, -61, -5, -56, -6, -42], c); for (let i = 0; i < 4; i++) limb(g, -12 + i * .4, -44 - i * 4, -6, -45 - i * 4, 1, '#2a6fb0'); limb(g, -9, -60, 11.6, -59, 2, '#e2aa36'); };
// ---------- as tropas: roupa, arma e escudo de cada lugar ----------
const TROPA = {}; {
  const P = PANO, br = ['#c8862a', '#8a541a', '#ffe0a0'], T3 = (a, w, e, o = {}) => Object.assign({ a, w, e }, o), S = (id, a) => Object.assign(a, { roupa: 'sent' + id });
  const linho = c => vesteV(P.linho, { gola: [c, '#c8862a'] }), peito = (c, d) => (g, R) => { linho(c)(g, R); for (const y of [-34, -30, -26]) limb(g, -11, y, 11, y, 1.2, d); limb(g, -7, -50, -6, -24, 1.4, d); limb(g, 7, -50, 6, -24, 1.4, d); };
  const cab = (id, pele, o) => S(id, Object.assign({ pele, cab: 'curto', cor: '#1c100a', corL: '#4a3020', pe: 'sandalia', barba: 0 }, o));
  TROPA.zagaia = T3(cab('zag', 'moreno', { calca: P.casca, veste: vesteV(P.verde, {}), manga: P.verde, chapeu: CHAPALHA, barba: 1 }), 'zagaia');
  TROPA.mateira = T3(cab('mat', 'bronze', { fem: 1, cab: 'longo', calca: P.terra, veste: vesteV(P.verm, {}), manga: P.verm, chapeu: COCARV }), 'terçado');
  TROPA.arqueiro = T3(cab('arq', 'bronze', { tinta: 1, calca: P.cru, veste: vesteV(P.cru, { mt: P.verde }), chapeu: COCARV, bracel: '#c0402c' }), 'arco');
  const eg = (id, pele, c, ch) => RE(id, pele, 0, P.linho, { barra: c, x: { cab: 'curto', chapeu: ch, bracel: '#e2aa36' } });
  TROPA.lanceiro = T3(eg('lan', 'bronze', '#2a6fb0', NEMESV('#f4ecd4')), 'lanca', ESCUDOS.couro, { c: '#d8a050' });
  TROPA.medjay = T3(eg('med', 'escuro', '#c0402c', g => { limb(g, -10, -55, 11, -56, 2.6, '#e2aa36'); leafy(g, -6, -57, 17, 3.4, -1.9, '#f4ecd8'); leafy(g, -3, -58, 15, 3, -1.6, '#d8c8a8'); }), 'arco');
  const gr = (id, pele, m, ch, o) => RG(id, pele, 0, P.linho, null, { x: Object.assign({ veste: peito(m, '#a83a2e'), greva: 1, chapeu: ch, saia: { h: 17, w: 9, c: P.verm, n: 8, barra: '#e2aa36' }, tras: capaN(P.verm) }, o) });
  TROPA.hoplita = T3(gr('hop', 'oliva', '#a83a2e', ELMOG(br, '#b03c30')), 'lanca', ESCUDOS.aspis(0));
  TROPA.toxotes = T3(gr('tox', 'moreno', '#2f6aa0', ELMOG(br, '#2f6aa0'), { tras: capaN(P.azul), saia: { h: 17, w: 9, c: P.azul, n: 8, barra: '#f0dcae' } }), 'arco');
  const no = (id, c, capa, cor, o = {}) => RNO(id, 'claro', o.fem, c, { cor, capa, ch: elmoN, pele2: o.pl || 0, x: { barba: o.fem ? 0 : 2 } });
  TROPA.huskarl = T3(no('hus', P.la, P.garan, '#a8502a', { pl: 1 }), 'lanca', ESCUDOS.redondo(0)); TROPA.machadeiro = T3(no('mac', P.casca, P.noite, '#d8a850'), 'machado', ESCUDOS.redondo(1)); TROPA.arqueiron = T3(no('arn', P.musg, P.casca, '#8a5a2c', { pl: 1, fem: 1 }), 'arco');
  const sa = (id, fem) => RNO(id, 'oliva', fem, P.pastel, { cor: '#1e1612', barra: '#e0b040', g: '#c03028', ch: gorroN(P.garan), v: { gola: ['#c03028', '#e0b040', '#c03028'] }, x: { barba: 0 } }); TROPA.sami = T3(sa('sa', 0), 'lanca'); TROPA.samiarco = T3(sa('sb', 1), 'arco');
  const el = (id, fem) => { const c = ['#a8dcc4', '#5c9a84', '#e0fff0']; return RNO(id, 'claro', fem, c, { cor: '#f0ecd8', corL: '#fff', nu: 1, capa: ['#7ac0b0', '#3e7a70', '#c0f4e4'], barra: '#ffe8a0', g: '#5c9a84', x: { barba: 0, cab: 'longo', chapeu: g => { limb(g, -10, -57, 11, -58, 2, '#ffe8a0'); ell(g, 5, -59, 2.2, 2.8, '#8affd0'); poly(g, [-6, -52, -17, -59, -7, -47], '#f0d0b0'); } } }); }; TROPA.elfa = T3(el('ela', 1), 'arco', 0, { luz: '200,255,230' }); TROPA.elfalanca = T3(el('elb', 0), 'lanca', 0, { c: '#d8fff0', luz: '200,255,230' });
  const he = (id, m) => gr(id, 'claro', '#c8922a', ELMOG(['#e0b850', '#a87c28', '#fff4c8'], '#f4ecd8'), { tras: capaN(P.linho), saia: { h: 17, w: 9, c: P.ouro, n: 8, barra: '#fff0c0' } }); TROPA.heroi = T3(he('hea'), 'lanca', ESCUDOS.aspis(2), { c: '#ffe8a0', luz: '255,236,170' }); TROPA.heroiarco = T3(he('heb'), 'arco', 0, { luz: '255,236,170' });
  const pt = (id, pele, fem, c, ch, o = {}) => RCA('s' + id, pele, fem, c, { x: Object.assign({ chapeu: ch, barba: fem ? 0 : 1 }, o) });
  TROPA.corsario = T3(pt('co', 'moreno', 0, P.anil, tricoG('#1c1a22', '#e0b040'), { barba: 1 }), 'terçado'); TROPA.machadeirop = T3(pt('mp', 'claro', 0, P.coralp, lencoP(P.breu)), 'machado'); TROPA.piqueira = T3(pt('pq', 'escuro', 1, P.lona, lencoP(P.coralp)), 'lanca'); TROPA.bucaneiro = T3(pt('bu', 'claro', 0, P.rapa, palhetaP()), 'terçado');
  TROPA.maroon = T3(pt('ma', 'escuro', 0, P.verde, turbP(P.verde, ['#ffd447', '#a87c1c', '#fff0b0'])), 'lanca'); TROPA.maroona = T3(pt('mb', 'escuro', 1, P.ouro, turbP(P.coralp, ['#ffd447', '#a87c1c', '#fff0b0'])), 'terçado'); TROPA.maroonarco = T3(pt('mc', 'escuro', 0, P.cana, lencoP(P.verde)), 'arco');
  TROPA.tainol = T3(pt('ta', 'bronze', 0, P.rapa, penasP(), { barba: 0, cab: 'longo', pe: 'nu' }), 'zagaia'); TROPA.tainoarco = T3(pt('tb', 'bronze', 1, P.lona, penasP(['#fff4dc', '#e8a040', '#c8482c', '#3f9a98']), { cab: 'longo', pe: 'nu' }), 'arco');
}
for (const k in TROPA) TROPA[k].id = k;
const Sentinelas = {
  L: [], F: [], mapa: '', bv: 0, sil: 0,
  pedra(x, y) { const m = { egito: Egito, grecia: Grecia, norte: Norte, piratas: Pirata, submundo: Submundo }[World.map]; return m ? m.pedra(x, y) : -9; },
  chao(x, y) { return World.waterAt(x, y) < -.5 && this.pedra(x, y) < -.7; },
  livre(x, y, r) { return this.chao(x, y) && this.chao(x + 26, y) && this.chao(x - 26, y) && Pedidos.solto(x, y, r); },
  // postos: dois guerreiros em cada estrada que chega, e os outros nos espaços que sobram
  monta() {
    this.FG.clear(); this.ES.clear(); this.L = []; this.F = []; this.mapa = World.map; this.W = World.objs; for (const D of CIDADES[World.map] || []) {
      const p = World.places[D.k]; if (!p) continue; const c = { D, x: p.x, y: p.y, R: D.r * T, G: [], E: [], amb: [], q: 0 }, R = c.R * .92, N = 120, tr = []; for (let i = 0; i < N; i++) { const a = i / N * TAU; tr.push(World.trailAt(p.x + Math.cos(a) * R, p.y + Math.sin(a) * R)); }
      const acha = (a, da) => { for (const q of [0, .04, -.04, .08, -.08, .13, -.13]) for (const m of [1, .94, 1.05, .87, .8, .72]) { const x = p.x + Math.cos(a + (da || 0) + q) * R * m, y = p.y + Math.sin(a + (da || 0) + q) * R * m; if (this.livre(x, y, 18) && c.G.every(g => hyp(g.hx - x, g.hy - y) > 54)) return [x, y, a]; } return null; };
      const bota = q => { if (!q || c.G.length >= D.n) return; const i = c.G.length; c.G.push({ c, hx: q[0], hy: q[1], x: q[0], y: q[1], a: q[2], i, f: Math.cos(q[2]) < 0 ? -1 : 1, an: 0, mv: 0, cd: rnd(0, 1), gp: 0, pr: 0, tr: 0, al: null, amigo: 1, ron: 0, rt: rnd(3, 12), T: TROPA[D.t[i % D.t.length]], s: 1.04 + hash2(i, D.n, 7) * .1 }); };
      const P = []; for (let i = 0; i < N; i++) if (tr[i] > .3 && tr[i] >= tr[(i + 1) % N] && tr[i] > tr[(i + N - 1) % N] && P.every(b => { const d = Math.abs(b - i); return Math.min(d, N - d) > 12; })) P.push(i);
      const la = 92 / R; for (const i of P.slice(0, 4)) { const a = i / N * TAU; for (const s of [-1, 1]) { bota(acha(a, s * la)); const e = [1.7, 2.1, 1.35].map(m => a + s * la * m).map(b => [p.x + Math.cos(b) * R, p.y + Math.sin(b) * R]).find(e => this.livre(e[0], e[1], 14) && c.G.every(g => hyp(g.hx - e[0], g.hy - e[1]) > 34)); if (e) c.E.push({ x: e[0], y: e[1], h: hash2(i, s, 3) * 9 }); } }
      for (let t = 0; t < 40 && c.G.length < D.n; t++) { const A = c.G.map(g => Math.atan2(g.hy - p.y, g.hx - p.x)).sort((a, b) => a - b); let b = t * .7, v = 0; A.forEach((a, i) => { const z = (i + 1 < A.length ? A[i + 1] : A[0] + TAU) - a; if (z > v) { v = z; b = a + z / 2; } }); const n = c.G.length; bota(acha(b)); if (c.G.length === n) bota(acha(b + (hash2(t, n, 5) - .5) * v * .9)); }
      this.L.push(c);
    }
  },
  // quem não é da conta dos guerreiros: chefes, bichos de casa, luta do quintal, desafios e golpes presos a um chefe
  alheio(e) { return e.dead || e.boss || e.cr || e.amigo || e.vz || e.tuto || e.falso || e.quintal || e.des || e.segura || e.dono || e.deE || e.servo || e.aoBater || e.fera !== undefined || e.feran !== undefined || e.camp === 'vila' || e.def.water || !e.def.spd || G.p.monta === e; },
  bravo: e => !!e.def.dmg, soEspanta: e => !!(e.camp || e.gd), // acampamentos têm conta própria: os guerreiros só mandam embora
  paz() { return !!(G.boss || Outro.k > .5 || Outro.cena || Prova.on || G.mode !== 'play'); },
  cidade(x, y, m = 0) { for (const c of this.L) if (hyp(x - c.x, y - c.y) < c.R + m) return c; return null; },
  // o bicho que chegou na cidade larga o herói: encara quem o ataca ou vai embora
  bicho(e, dt) {
    const c = e._gc, g = e._gg && e._gg.al === e && hyp(e._gg.x - e.x, e._gg.y - e.y) < 170 ? e._gg : null; if (e.st) { e.st = ''; e.cd = .8; } if (!e.fly && e.z) e.z = Math.max(0, e.z - 200 * dt); e.angry = 0; e.immune = 0;
    if (g) { const d = hyp(g.x - e.x, g.y - e.y), a = Math.atan2(g.y - e.y, g.x - e.x); if (d > e.r + 34) go(e, a, Math.min(e.def.spd, 150), dt); else { const b = Math.sin(G.t * 5 + e.hx); go(e, a, b > .8 ? 90 : b < -.8 ? -70 : 0, dt); } e.f = g.x > e.x ? 1 : -1; return; }
    const a = Math.atan2(e.y - c.y, e.x - c.x); go(e, a + Math.sin(G.t * 1.3 + e.hy) * .5, Math.max(e.def.spd, 110), dt); e.hx = c.x + Math.cos(a) * (c.R + 520); e.hy = c.y + Math.sin(a) * (c.R + 520); e.a = a; e.t = 2;
  },
  vigia(c) { // quem está perto demais, e quem vai cuidar dele
    c.amb = []; for (const e of G.ents) {
      if (this.alheio(e)) continue; const d = hyp(e.x - c.x, e.y - c.y) - c.R; if (d > 9 * T || World.waterAt(e.x, e.y) > .5) continue; const b = this.bravo(e);
      if (d < (b ? 2 * T : 0)) { e._gc = c; e._gz = G.t + .5; } if (b && !this.soEspanta(e) && d < (e.angry > 0 ? 6.5 : 3.5) * T) c.amb.push(e);
    }
    for (const g of c.G) if (g.al && (g.al.dead || !c.amb.includes(g.al) && hyp(g.al.x - c.x, g.al.y - c.y) > c.R + 9 * T)) g.al = null;
    for (const e of c.amb) { let n = c.G.filter(g => g.al === e).length; const q = e.maxhp > 160 ? 4 : 3; while (n < q) { let b = null, bd = 1100; for (const g of c.G) { if (g.al) continue; const d = hyp(g.x - e.x, g.y - e.y); if (d < bd) { bd = d; b = g; } } if (!b) break; b.al = e; b.pr = 0; n++; } }
  },
  fere(e, g, a) {
    if (e.dead) return; part(e.x, e.y, 5, '#a8252f', { size: 4, z: 20 }); e.flash = .1; Som.play('hit'); if (e.nr) return; const d = e.maxhp * (e.elite ? .16 : .3) + 6; e.hp -= d; e.kx = Math.cos(a) * 150; e.ky = Math.sin(a) * 150; text(e.x, e.y - (e.tall || 26) - 14, Math.round(d), '#ffe0a0');
    if (e.hp > 0) return; if (e._pl || e._dn) return killEnt(e); // se um herói já tinha batido, a vitória é dele
    e.dead = true; part(e.x, e.y, 14, ['#a8252f', '#d8c48c', '#fff'], { size: 6 }); const r = e._mr, v = typeof Mob3 !== 'undefined' && Mob3[e.type]; if (r && MobVivo.pode() && MobVivo.C.get(r.k) === r) zone('mobcai', e.x, e.y, 10, .75, { fr: r, f: e.f || 1, z0: e.z || 0, kx: Math.cos(a) * 18, voa: v && v.voa });
  },
  anda(g, x, y, v, dt) {
    const a = Math.atan2(y - g.y, x - g.x) + (g.des || 0), ox = g.x, oy = g.y; g.x += Math.cos(a) * v * dt; g.y += Math.sin(a) * v * dt; if (!this.chao(g.x, g.y) && this.chao(ox, oy)) { g.x = ox; g.y = oy; } else collide(g, 11);
    const m = hyp(g.x - ox, g.y - oy); g.mv = 1; g.an += v * dt * .055; if (Math.abs(x - g.x) > 8) g.f = x > g.x ? 1 : -1; if (m < v * dt * .45) { g.pr += dt; if (g.pr > .3 && !g.des) { g.des = pick([-1, 1]) * 1.2; g.dt = .7; } } else g.pr = Math.max(0, g.pr - dt * .4); if (g.des && (g.dt -= dt) < 0) g.des = 0;
  },
  luta(g, dt) {
    const e = g.al, c = g.c, d = hyp(e.x - g.x, e.y - g.y), a = Math.atan2(e.y - g.y, e.x - g.x), arco = g.T.w === 'arco', perto = e.r + 40; g.f = e.x > g.x ? 1 : -1; g.mira = Math.atan2(e.y - 16 - g.y + 40, Math.abs(e.x - g.x)); if (d < 180) e._gg = g;
    if (g.gp > 0) { const q = g.gp; g.gp -= dt; if (q > .18 && g.gp <= .18) { if (arco || g.arr) { this.F.push({ x: g.x + g.f * 16, y: g.y - 40, e, g, w: arco ? 'f' : 'l', v: arco ? 760 : 620 }); Som.play('swing'); } else if (d < perto + 26) this.fere(e, g, a); } return; }
    const longe = arco ? d < 400 : g.pr > .9 && d < 420 && !/terçado|machado/.test(g.T.w), alc = arco ? 330 : perto; if (d > alc && !(longe && g.cd <= 0)) { const k = hyp(g.x - c.x, g.y - c.y) > c.R + 8 * T; if (!k) this.anda(g, e.x + (arco ? 0 : ((g.i % 3) - 1) * 26), e.y + ((g.i % 2) * 2 - 1) * 9, 262, dt); }
    if (g.cd <= 0 && (d < perto || longe)) { g.arr = !arco && d >= perto; g.gp = g.gt = arco ? .5 : .36; g.cd = (arco ? 1.25 : .7) + rnd(0, .25); g.pr = 0; if (!arco && !g.arr) Som.play('swing'); }
  },
  tick(dt) {
    if (this.mapa !== World.map || this.W !== World.objs) this.monta(); if (!this.L.length || G.mode !== 'play') return; const p = G.p, paz = this.paz();
    for (const c of this.L) {
      const pd = hyp(p.x - c.x, p.y - c.y); if (pd > c.R + 26 * T) { if (!c.fora) { c.fora = 1; for (const g of c.G) { g.x = g.hx; g.y = g.hy; g.al = null; g.gp = g.mv = 0; } } continue; } c.fora = 0;
      if (paz) { for (const g of c.G) g.al = null; c.amb = []; } else if ((c.q -= dt) < 0) { c.q = .12; this.vigia(c); }
      if (pd < c.R && !G.opened['sen_' + World.map + c.D.k] && !Tuto.on() && !paz && c.G.length) { G.opened['sen_' + World.map + c.D.k] = 1; UI.msg(c.D.nm + ' has warriors on guard. No beast gets past here.', '#ffe9b0'); }
      if (!paz && c.amb.length && pd < c.R + 5 * T && !(this.sil > G.t)) { this.sil = G.t + 25; Som.play('whistle'); }
      for (const g of c.G) {
        g.mv = 0; g.cd -= dt; if (g.al) { this.luta(g, dt); continue; } if (g.gp > 0) { g.gp -= dt; continue; }
        const X = g.hx + (g.rx || 0), Y = g.hy + (g.ry || 0), d = hyp(X - g.x, Y - g.y); if (d > 9) { const v = hyp(g.hx - g.x, g.hy - g.y) > 190 ? 190 : 62; this.anda(g, X, Y, v, dt); if (g.pr > 2 && (Math.abs(g.x - G.cam.x) > G.view.w / 2 + 80 || Math.abs(g.y - G.cam.y) > G.view.h / 2 + 120)) { g.x = g.hx; g.y = g.hy; g.rx = g.ry = g.pr = 0; } else if (g.pr > 3 && d < 130) { g.rx = g.x - g.hx; g.ry = g.y - g.hy; g.pr = 0; } continue; }
        g.pr = 0; if ((g.rt -= dt) < 0) { g.rt = rnd(5, 13); if (g.rx || g.ry) g.rx = g.ry = 0; else if (g.i % 3 === 2) { const a = g.a + Math.PI / 2 * pick([-1, 1]), l = rnd(70, 150), x = Math.cos(a) * l, y = Math.sin(a) * l; if (this.livre(g.hx + x, g.hy + y, 16) && this.livre(g.hx + x / 2, g.hy + y / 2, 16)) { g.rx = x; g.ry = y; } } else g.f = Math.random() < .7 ? Math.cos(g.a) < 0 ? -1 : 1 : -g.f; }
        if (hyp(p.x - g.x, p.y - g.y) < 96) g.f = p.x > g.x ? 1 : -1;
      }
    }
    for (const s of this.F) { const y = s.e.y - 16, a = Math.atan2(y - s.y, s.e.x - s.x), m = s.v * dt; s.a = a; s.x += Math.cos(a) * m; s.y += Math.sin(a) * m; s.t = (s.t || 0) + dt; if (s.e.dead || s.t > 1.6) s.fim = 1; else if (hyp(s.e.x - s.x, y - s.y) < m + s.e.r) { s.fim = 1; this.fere(s.e, s.g, a); } } if (this.F.length) this.F = this.F.filter(s => !s.fim);
  },
  // ---------- desenho ----------
  lista(L) {
    if (this.mapa !== World.map) return; const nt = nightAmt(), X = G.cam.x, Y = G.cam.y, w = G.view.w / 2 + 70, h = G.view.h / 2 + 130, ve = o => Math.abs(o.x - X) < w && Math.abs(o.y - Y) < h; for (const c of this.L) { if (hyp(X - c.x, Y - c.y) > c.R + w + h) continue; for (const g of c.G) if (ve(g)) L.push([g.y, 6, { q: 'sent', g, x: g.x, y: g.y }]); for (const e of c.E) if (ve(e)) { L.push([e.y, 6, { q: 'sente', e, c, x: e.x, y: e.y }]); if (nt > .1) G.fires.push([e.x, e.y - 34, 190]); } } for (const s of this.F) L.push([s.y + 30, 6, { q: 'sentf', s, x: s.x, y: s.y }]);
  },
  pinta(g, o) {
    g.save(); if (o.q === 'sentf') { const s = o.s; g.translate(s.x, s.y); g.rotate(s.a || 0); if (s.w === 'f') { limb(g, -16, 0, 8, 0, 1.8, '#8a5a30'); poly(g, [7, -3, 15, 0, 7, 3], '#d8dce4'); poly(g, [-18, -3.4, -11, 0, -18, 3.4], '#f4ecd8'); } else { g.rotate(Math.PI / 2); (s.g.T.w === 'zagaia' ? ARMAS.zagaia : ARMAS.lanca)(g, s.g.T.c); } g.restore(); return; }
    g.translate(o.x, o.y); if (o.q === 'sente') { this.estandarte(g, o.e, o.c.D.cor); g.restore(); return; }
    const s = o.g, p = G.p, em = !!s.al, k = s.gp > 0 ? 1 - s.gp / s.gt : -1; this.figura(g, s, em, k);
    if (em && s.i % 2 === 0 && !(s.gp > 0)) text1(g, '!', 0, -98, '#ff9d4d', 20); else if (!em && p && this.perto === s) text1(g, FALASENT[World.map][s.i % 3], 0, -100, '#fff4d8', 13); g.restore();
  },
  // cada pose é desenhada uma vez e guardada: muitos guerreiros na tela custam pouco no celular
  FG: new Map(), fz: 0,
  figura(g, s, em, k) {
    const z = Math.min(G.z, 3) * 1.1, m = Math.round(clamp(s.mira || 0, -1, 1) * 3), A = s.T; if (this.fz !== z) { this.FG.clear(); this.fz = z; }
    const [n, i] = k >= 0 ? ['g' + m + (s.arr ? 'a' : ''), Math.min(6, k * 7 | 0)] : em && !s.mv ? ['e' + m, 0] : s.mv ? [em ? 'c' + m : 'a', ((s.an / TAU % 1 + 1) % 1 * 8 | 0)] : ['p', (G.t / 3 + s.i * .37) % 1 * 6 | 0], K = A.id + n + i; let c = this.FG.get(K);
    if (!c) { if (this.FG.size > 150) this.FG.delete(this.FG.keys().next().value); c = mkCanvas(200 * z, 190 * z); const r = c.getContext('2d'), t0 = G.t; r.setTransform(z, 0, 0, z, 100 * z, 150 * z); G.t = i / 6 * 3.93; try { this.pose(r, A, em, k >= 0 ? (i + .5) / 7 : -1, m / 3, s.arr, { t: i / 6 * 3, fase: 1, mv: s.mv, an: i / 8 * TAU }); } finally { G.t = t0; } this.FG.set(K, c); }
    g.save(); g.scale(s.f * s.s, s.s); g.drawImage(c, -100, -150, 200, 190); g.restore();
  },
  pose(g, A, em, k, mira, arr, o) {
    const arco = A.w === 'arco', corte = /terçado|machado/.test(A.w); let ang = 0, H = [15, -40], mT = null, tensa = 0;
    if (arco) { H = em || k >= 0 ? [19, -45] : [13, -34]; ang = em || k >= 0 ? mira : .5; tensa = k >= 0 && k < .64 ? k / .64 : 0; if (k >= 0) mT = [15 - tensa * 11, -45]; }
    else if (k >= 0) { const v = k < .4 ? -k / .4 * .5 : k < .55 ? (k - .4) / .15 * 1.5 - .5 : 1 - (k - .55) / .45; if (corte) { ang = .5 + v * 1.5; H = [13 + Math.max(0, v) * 7, -43 + v * 6]; } else { ang = 1.5 + clamp(mira, -.5, .5); H = [12 + v * 13, -39]; } }
    else if (em) { ang = corte ? .3 : 1.15; H = [14, -39]; } else if (corte) { ang = .35; H = [13, -33]; }
    if (A.luz) Esc.brilho(g, 0, -36, 50, A.luz, .3); const solta = arr && k > .5, fr = (g, b) => { if (A.e) A.e(g, b); if (A.a.frente) A.a.frente(g, b); if (solta) return; g.save(); g.translate(H[0], H[1] + b + 4); g.rotate(ang); arco ? ARMAS.arco(g, tensa) : ARMAS[A.w](g, A.c); g.restore(); };
    pintaGente(g, A.a, Object.assign(o, { maoF: H, frente: fr }, mT ? { maoT: mT } : {}), 1, 1);
  },
  ES: new Map(),
  estandarte(g, e, c) { // o pano balança em oito quadros guardados; só o fogo é desenhado na hora
    const z = Math.min(G.z, 3), i = ((G.t + e.h) / 3.5 % 1 * 8 | 0), K = c[0] + i + '|' + z; let m = this.ES.get(K); if (!m) { if (this.ES.size > 48) this.ES.clear(); m = mkCanvas(60 * z, 150 * z); const r = m.getContext('2d'); r.setTransform(z, 0, 0, z, 26 * z, 142 * z); this.pano(r, Math.sin(i / 8 * TAU) * 2.4, c); this.ES.set(K, m); } g.drawImage(m, -26, -142, 60, 150); drawFire(g, 15, -22, .55, G.t + e.h);
  },
  pano(g, v, c) { // lança com pano e braseiro na entrada
    ell(g, 0, 1, 15, 5, 'rgba(20,14,8,.34)'); limb(g, 0, 0, 0, -124, 4, MAD[1]); limb(g, -.8, 0, -.8, -122, 1.4, MAD[2]); limb(g, -13, -114, 13, -114, 2.8, MAD[0]); poly(g, [-4, -124, 0, -138, 4, -124], '#e2b850'); const P = [-12, -113, 12, -113, 12 + v * .5, -84, 11 + v, -62, v, -70, -11 + v, -62, -12 + v * .5, -84]; poly(g, P, c[0]); poly(g, [4, -113, 12, -113, 12 + v * .5, -84, 11 + v, -62, 5 + v, -66], 'rgba(0,0,0,.16)'); limb(g, -11.6, -109, 11.6, -109, 2, c[1]); ell(g, v * .3, -92, 6.4, 6.4, c[1]); ell(g, v * .3, -92, 3.6, 3.6, c[0]); ell(g, v * .3, -92, 1.4, 1.4, c[1]);
    for (const s of [-1, 1]) limb(g, 15 + s * 7, 2, 15 - s * 3, -20, 2.4, '#3a2c24'); ell(g, 15, -20, 10, 4.4, '#2a201a'); lis(g, [5, -21, 25, -21, 21, -13, 9, -13], '#5a463a');
  }
};
{
  for (const k in AI) { const f = AI[k]; AI[k] = function (e, dt, d, a) { return e._gz > G.t && !Sentinelas.paz() && !Sentinelas.alheio(e) ? Sentinelas.bicho(e, dt) : f.call(this, e, dt, d, a); }; }
  const s = spawnTick; spawnTick = function (dt) { s(dt); Sentinelas.tick(dt); };
  // bicho comum não nasce dentro da cidade nem na porta dela, a não ser que uma parte do jogo o tenha chamado
  const m = mk; mk = function (t, x, y, o) { const e = m(t, x, y, o); if (!o && !e.boss && !Tuto.on() && Sentinelas.mapa === World.map && G.p && !Sentinelas.alheio(e) && hyp(x - G.p.x, y - G.p.y) > 600 && Sentinelas.cidade(x, y, 3 * T)) e.dead = true; return e; };
  const h = hitEnt; hitEnt = function (e, d, a, ex) { if (e) e._pl = 1; return h(e, d, a, ex); };
  const l = Ev.lista; Ev.lista = function (L) { l.call(this, L); if (G.mode === 'title') return; const S = Sentinelas; S.perto = null; let b = 96; if (G.p && S.mapa === World.map) for (const c of S.L) for (const g of c.G) { const d = hyp(g.x - G.p.x, g.y - G.p.y); if (d < b) { b = d; S.perto = g; } } S.lista(L); };
  const q = Ev.pinta; Ev.pinta = function (g, o) { o.q === 'sent' || o.q === 'sente' || o.q === 'sentf' ? Sentinelas.pinta(g, o) : q.call(this, g, o); };
}
