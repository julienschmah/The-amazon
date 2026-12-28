'use strict';
// Provação: depois do final de cada mundo, todos os chefes dele voltam em sequência e mais fortes. São três graus, e cada um dá um item que só existe ali.
Object.assign(ITEMS, {
  bracojade: { n: 'Escudo de jade', keep: 1, r: 4, d: 'Braço. Corta 16% do dano. O sapo no meio parece vigiar' },
  bordunatrovao: { n: 'Borduna do Trovão', w: 1, r: 4, d: 'Tupã bateu nela uma vez, e ela ainda responde. Dano 60, e cada golpe solta uma onda' },
  sapoouro: { n: 'Muiraquitã de ouro', keep: 1, r: 4, d: 'Relíquia. Mais 60 de vida máxima' }
});
{ const E = { pschent: { n: 'Pschent, a coroa dupla', keep: 1, r: 4, d: 'Cabeça. Corta 20% do dano' }, laminasekhmet: { n: 'Lâmina de Sekhmet', w: 1, r: 4, d: 'A leoa bebeu cerveja vermelha e largou esta espada. Dano 56, e queima' }, escaravelhocor: { n: 'Escaravelho do coração', keep: 1, r: 4, d: 'Relíquia. Uma vez por dia, você cai e levanta com metade da vida' } },
  H = { adamante: { n: 'Couraça de adamante', keep: 1, r: 4, d: 'Peito. Corta 52% do dano' }, crisaor: { n: 'Espada de Crisaor', w: 1, r: 4, d: 'O gigante nasceu segurando esta espada de ouro. Dano 70' }, fogoprometeu: { n: 'Fogo de Prometeu', keep: 1, r: 4, d: 'Relíquia. Devolve 2,5 de vida por segundo' } },
  V = { botavidar: { n: 'Botas de Vidar', keep: 1, r: 4, d: 'Pés. Corta 15% do dano e você anda mais rápido' }, gram: { n: 'Gram, a espada de Sigurd', w: 1, r: 4, d: 'Partida uma vez, forjada de novo, matou um dragão. Dano 78' }, valknut: { n: 'Valknut', keep: 1, r: 4, d: 'Relíquia. Você causa 12% mais dano' } };
  Object.assign(ITEMS, E, H, V); Object.assign(NILO, E); Object.assign(GREGO, H); Object.assign(NORDI, V); }
Object.assign(ARMOR, { bracojade: ['braco', .16], pschent: ['cabeca', .2], adamante: ['peito', .52], botavidar: ['pes', .15] });
Object.assign(WEAPONS, {
  bordunatrovao: { dmg: 60, reach: 92, cd: .5, arc: 1.2, chop: 40, mine: 30, wave: 20 }, laminasekhmet: { dmg: 56, reach: 86, cd: .38, arc: 1.35, chop: 34, mine: 22, fire: 3 },
  crisaor: { dmg: 70, reach: 92, cd: .4, arc: 1.3, chop: 36, mine: 24 }, gram: { dmg: 78, reach: 94, cd: .42, arc: 1.3, chop: 38, mine: 26 }
});
WLIST.push('bordunatrovao', 'laminasekhmet', 'crisaor', 'gram'); Inv.VEL.botavidar = 9;
Object.assign(PEITO_E, { adamante: ['#8a9ad0', '#2a3358'] });
VESTE.adamante = g => { escamado(g, '#1c2444', '#7a8cd0', '#f0f4ff', 4.6); curve(g, [-11, -36, 0, -27, 12, -36], 2, '#ffd86a'); ell(g, .6, -31, 2.6, 2.6, '#ffd86a'); ell(g, .6, -31, 1.2, 1.2, '#fff'); limb(g, -13, -19, 13, -19, 2.4, '#ffd86a'); };
CAB_E.pschent = g => { lis(g, [-11, -54, -13, -64, -9, -72, 9, -70, 12, -62, 11, -54], '#c8402e'); lis(g, [-7, -62, -6, -78, 0, -90, 6, -78, 8, -62], '#f6f0e2'); ell(g, 0, -90, 3.4, 4, '#f6f0e2'); poly(g, [8, -62, 12, -82, 15, -82, 12, -58], '#c8402e'); limb(g, -11, -55, 11, -55, 3, '#ffd447'); ell(g, 2, -58, 2.4, 3.2, '#ffd447'); };
Object.assign(MAO_E, {
  bordunatrovao(g) { const k = .5 + Math.sin(G.t * 9) * .25; ell(g, 50, 0, 34, 17, 'rgba(120,220,255,' + k * .3 + ')'); limb(g, -8, 1, 34, 1, 5.4, '#4a2a18'); lis(g, [28, -6, 50, -12, 74, -13, 84, 0, 74, 14, 50, 13, 28, 8], '#6b3a1e'); lis(g, [32, -4, 52, -9, 72, -10, 76, -4, 50, -3], '#a5683a'); for (const x of [6, 14, 22]) limb(g, x, -3, x + 2, 5, 2.4, '#e0402e'); for (const x of [44, 56, 68]) limb(g, x, -9, x - 3, 10, 2, '#54e0c0'); g.strokeStyle = 'rgba(200,245,255,' + (.4 + k) + ')'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(34, 2); for (let i = 1; i < 8; i++) g.lineTo(34 + i * 7, Math.sin(i * 2.4 + (G.t * 14 | 0)) * 8); g.stroke(); },
  laminasekhmet(g) { const k = .5 + Math.sin(G.t * 7) * .2; ell(g, 50, -4, 34, 18, 'rgba(255,90,30,' + k * .35 + ')'); limb(g, 2, 1, 20, 1, 5.4, '#7a1c14'); ell(g, 0, 1, 5, 5, '#ffd447'); limb(g, 20, -8, 20, 10, 4.4, '#ffd447'); lis(g, [21, -3, 38, -8, 58, -20, 80, -18, 86, -8, 70, -8, 56, 2, 40, 6, 21, 6], '#c8401e'); lis(g, [24, -1, 40, -5, 60, -16, 78, -15, 62, -9, 44, 1, 24, 3], '#ffb03a'); for (const x of [34, 46]) ell(g, x, 0, 2.2, 2.2, '#fff0c0'); },
  crisaor(g) { ell(g, 50, 0, 36, 13, 'rgba(255,220,110,' + (.2 + Math.sin(G.t * 4) * .06) + ')'); laminaG(g, 84, '#ffd45a', '#c8862a', '#4a1f5a'); for (let i = 0; i < 5; i++) ell(g, 30 + i * 9, 1, 1.7, 1.7, '#fff6d0'); for (const s of [-1, 1]) curve(g, [18, s * 6, 26, s * 14, 34, s * 9], 2.6, '#ffe28a'); ell(g, 18, 1, 4, 4, '#7ad0ff'); },
  gram(g) { const k = .5 + Math.sin(G.t * 4) * .2; ell(g, 52, 1, 38, 12, 'rgba(150,210,255,' + k * .35 + ')'); laminaV(g, 88, '#e8f2ff', '#d8a83a', '#26344e'); limb(g, 50, -5, 54, 7, 1.4, '#8ab8e8'); for (let i = 0; i < 6; i++) runa(g, 29 + i * 9, 1, .5, i * 3 + 1, '#5ab0ff', 2); }
});
{ const mao = (k, z) => g => { g.translate(6, 34); g.rotate(-.78); g.scale(z, z); MAO_E[k](g, { swing: 0, cd: 0 }); }; for (const k of ['bordunatrovao', 'laminasekhmet', 'crisaor', 'gram']) ICON[k] = mao(k, .47); }
Object.assign(ICON, {
  bracojade(g) { ell(g, 20, 20, 17.6, 18, '#0a3a28'); ell(g, 20, 20, 16, 16.4, '#ffd447'); ell(g, 20, 20, 13.8, 14.2, '#0f7a54'); ell(g, 18.4, 17.6, 11, 11, '#4fd8a0'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ell(g, 20 + Math.cos(a) * 14.9, 20 + Math.sin(a) * 15.3, 1.1, 1.1, '#8a5a14'); } for (const s of [-1, 1]) { curve(g, [20 + s * 4, 23, 20 + s * 10, 24, 20 + s * 7, 29], 2.6, '#d8fff0'); curve(g, [20 + s * 4, 17, 20 + s * 9, 17, 20 + s * 8, 11.6], 2.2, '#d8fff0'); } lis(g, [20, 10, 25.4, 14, 26, 21, 23, 27, 17, 27, 14, 21, 14.6, 14], '#d8fff0'); for (const s of [-1, 1]) ell(g, 20 + s * 2.9, 14, 1.4, 1.4, '#0a3a28'); },
  sapoouro(g) { ell(g, 20, 21, 17, 16, 'rgba(255,214,90,.25)'); for (const s of [-1, 1]) { curve(g, [20 + s * 7, 25, 20 + s * 17, 28, 20 + s * 11, 35], 4.4, '#c8861e'); curve(g, [20 + s * 7, 17, 20 + s * 15, 17, 20 + s * 14, 9], 3.6, '#c8861e'); } lis(g, [20, 6, 29, 12, 31, 24, 25, 33, 15, 33, 9, 24, 11, 12], deg(g, 6, 33, '#fff0a0', '#d8961e')); for (const s of [-1, 1]) { ell(g, 20 + s * 5, 12, 3, 3, '#fff'); ell(g, 20 + s * 5, 12, 1.6, 1.6, '#0f6a4a'); } ell(g, 20, 24, 4.4, 4.4, '#54e0a0'); ell(g, 18.6, 22.6, 1.5, 1.5, '#fff'); },
  pschent(g) { g.translate(20, 88); g.scale(.96, .96); CAB_E.pschent(g); },
  escaravelhocor(g) { for (const s of [-1, 1]) { lis(g, [20 + s * 6, 14, 20 + s * 18, 6, 20 + s * 17, 20, 20 + s * 8, 22], '#2a6fb0'); for (const y of [20, 26, 31]) limb(g, 20 + s * 8, y, 20 + s * 15, y + 3, 2, '#c8861e'); } ell(g, 20, 23, 10, 12, '#0f7a68'); ell(g, 18, 20, 5, 7, 'rgba(180,255,230,.5)'); limb(g, 20, 14, 20, 34, 1.4, '#06382e'); ell(g, 20, 11, 6, 4.6, '#0a5a4c'); ell(g, 20, 5, 4, 4, '#ff7a3a'); },
  adamante(g) { lis(g, [8, 8, 15, 6, 20, 12, 25, 6, 32, 8, 35, 18, 30, 20, 29, 35, 11, 35, 10, 20, 5, 18], deg(g, 6, 35, '#c8d4ff', '#2a3870')); for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) lis(g, [12 + i * 4.6, 17 + r * 4.4, 16 + i * 4.6, 17 + r * 4.4, 14 + i * 4.6, 21 + r * 4.4], (i + r) % 2 ? '#eef2ff' : '#5a6cb8'); ell(g, 20, 15, 3.4, 3.4, '#ffd86a'); limb(g, 11, 33, 29, 33, 2.6, '#ffd86a'); },
  fogoprometeu(g) { curve(g, [8, 37, 16, 26, 22, 18], 5, '#6a8a3a'); curve(g, [9, 36, 16, 26, 21, 19], 1.6, '#b8d870'); ell(g, 25, 13, 13, 13, 'rgba(255,150,40,.3)'); drawFire(g, 24, 18, .62, .4); },
  botavidar(g) { for (const x of [3, 19]) { lis(g, [x + 3, 7, x + 12, 7, x + 13, 24, x + 18, 29, x + 17, 34, x + 1, 34, x + 2, 20], deg(g, 7, 34, '#8a94a8', '#2c3446')); limb(g, x + 1, 34, x + 17, 34, 3, '#d8a83a'); limb(g, x + 3, 9, x + 12, 9, 3, '#e8ecf4'); limb(g, x + 4, 18, x + 12, 17, 1.8, '#d8a83a'); limb(g, x + 4, 23, x + 13, 22, 1.8, '#d8a83a'); } },
  valknut(g) { ell(g, 20, 21, 18, 17, 'rgba(120,190,255,.18)'); g.lineJoin = 'round'; for (const [x, y] of [[20, 14], [14, 24], [26, 24]]) for (const [w, c] of [[4.4, '#26344e'], [2.4, '#9ad4ff']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 9, y + 7); g.lineTo(x - 9, y + 7); g.closePath(); g.stroke(); } }
});
const Prova = {
  on: false, s: null, L: [], fase: '', esp: 0, dentro: 0, sumiu: 0, mk: 0, av: 6,
  M: {
    a: { n: 'Provação da Mata', fim: 'boiuna', c: '110,255,190', cor: ['#6affc0', '#ffe28a'], cura: 'remedio', it: ['bracojade', 'bordunatrovao', 'sapoouro'], ex: [['pepita', 6], ['cristal', 4]], L: [['mata', 'saci curupira boto anaconda iara matinta boitata jacareacu mula cuca mapinguari'], ['rata', 'barao itaguacu arata'], ['mata', 'boiuna']] },
    e: { n: 'Provação do Duat', fim: 'cleopatra', c: '255,200,90', cor: ['#ffc83a', '#5ab0ff'], cura: 'unguento', it: ['pschent', 'laminasekhmet', 'escaravelhocor'], ex: [['ouroe', 6], ['lapis', 4]], L: [['egito', 'sobek bastet tot anubis horus isis osiris seth ra cleopatra']] },
    g: { n: 'Provação do Olimpo', fim: 'zeus', c: '150,180,255', cor: ['#9ab8ff', '#ffe28a'], cura: 'balsamog', it: ['adamante', 'crisaor', 'fogoprometeu'], ex: [['dracma', 8], ['oricalco', 4]], L: [['grecia', 'hermes dioniso demeter artemis apolo hefesto ares afrodite atena poseidon'], ['submundo', 'hades caronte cerbero minos trivia megera tanatos tifao'], ['grecia', 'hera cronos zeus']] },
    n: { n: 'Provação de Vígríd', fim: 'surtur', c: '255,130,80', cor: ['#ff8a4a', '#9ad4ff'], cura: 'unguenton', it: ['botavidar', 'gram', 'valknut'], ex: [['pratan', 8], ['ferroceu', 4]], L: [['norte', 'skadi fenrir freia loki thor heimdall jorm hel odin surtur']] }
  },
  // hp e dor multiplicam o chefe; marca é de quantos em quantos segundos o chão responde, e quantas marcas caem
  G: [{ n: 'Desperta', hp: 1.06, dor: 1, vidas: 4, d: 'Chefes um pouco mais fortes. Você pode cair três vezes.' }, { n: 'Feroz', hp: 1.2, dor: 1.1, vidas: 3, marca: 7, q: 1, d: 'Chefes fortes, e marcas de luz estouram no chão. Você pode cair duas vezes.' }, { n: 'Lendária', hp: 1.35, dor: 1.2, vidas: 2, marca: 5.5, q: 3, d: 'Chefes no limite, e as marcas vêm em trio. Você pode cair uma vez.' }],
  mundo: () => Dons.mapa(),
  livre(w = this.mundo()) { return !!G.p && !!this.M[w] && has(this.M[w].fim); },
  lista(w) { const o = []; for (const [m, s] of this.M[w].L) for (const k of s.split(' ')) if (has(k)) o.push([m, k]); return o; },
  guarda() { const O = G.opened; return O.pv || (O.pv = {}); }, // recordes: pv.a = { g: graus vencidos, t: [melhores tempos], m: [maior chefe] }
  rec(w) { const a = this.guarda(); return a[w] || (a[w] = { g: 0, t: [0, 0, 0], m: [0, 0, 0] }); },
  hora: s => (s / 60 | 0) + ' min ' + String(s % 60 | 0).padStart(2, '0') + ' s',
  // ---------- começo, meio e fim ----------
  comeca(g, cont) {
    const w = this.mundo(), p = G.p, O = G.opened; if (this.on || !this.livre()) return; if (Rede.on) return UI.msg('A Provação é só sua. Saia do jogo com amigos para começar.', '#ffd9a0'); if (G.boss || Outro.on || Outro.cena || Tuto.on() || World.map === 'tumba' || p.boat && World.waterAt(p.x, p.y) > .6) return UI.msg('Aqui não dá. Vá para um lugar calmo, em terra firme.', '#ffd9a0');
    const at = cont && O.pv_at && O.pv_at.w === w ? O.pv_at : null; G.p.monta = null; O.pv_volta = { map: World.map, x: p.x, y: p.y, home: Object.assign({}, G.home), clock: G.clock }; this.s = O.pv_at = at || { w, g, i: 0, vidas: this.G[g].vidas, t: 0 }; this.L = this.lista(w); this.s.i = Math.min(this.s.i, this.L.length - 1); this.on = true; p.hp = p.maxhp; p.mana = p.maxmana; UI.show(''); this.proximo();
  },
  proximo() {
    const [m, k] = this.L[this.s.i], p = G.p; UI.fade((this.s.i + 1) + ' de ' + this.L.length); if (World.map !== m) { const h = p.hp, e = p.mana; Hist.travel(m, true); p.hp = h; p.mana = e; } const q = World.places[k]; G.ents = []; G.shots = []; G.zones = []; G.boss = null;
    let x = q.x, y = q.y + 190; for (let i = 0; i < 60 && World.waterAt(x, y) > -.1; i++) { const r = 190 + i * 13; x = q.x + Math.cos(i * .7 + 1.57) * r; y = q.y + Math.sin(i * .7 + 1.57) * r; }
    Object.assign(p, { x, y, kx: 0, ky: 0, preso: 0, poison: 0, conf: 0, slow: 0, inv_t: 2.6, fome: Math.max(60, p.fome), sede: Math.max(60, p.sede) }); collide(p, p.r, true); G.cam.x = p.x; G.cam.y = p.y; this.casa = { x: p.x, y: p.y }; G.clock = LEGENDS[k].night ? .8 : .3; this.fase = 'espera'; this.esp = 1.9; UI.dirty = true; save();
  },
  luta() {
    const k = this.L[this.s.i][1], q = World.places[k], g = this.G[this.s.g]; this.dentro = 1; try { startBoss(k, q.x, q.y - 40); } finally { this.dentro = 0; } this.fase = 'luta'; this.sumiu = 0; this.mk = (g.marca || 0) + 3; const e = G.boss; if (e) { e.hp *= g.hp; e.maxhp *= g.hp; } this.k = k;
  },
  venceu(e) { // no lugar da festa de sempre: sem fala, sem item repetido, e a próxima luta já vem
    const p = G.p, s = this.s, M = this.M[s.w]; Cine.acaba(e); if (Outro.on) Outro.sai(); Eq.cai = null; Dons.at.cronos = 0; G.boss = null; G.shots = G.shots.filter(s => s.o === 'p'); G.zones = []; for (const o of G.ents) if (o.minion) o.dead = true; if (G.rainT < 0) G.rainT = 60; G.shake = 14; Som.play('win'); part(e.x, e.y, 80, [...M.cor, '#fff'], { size: 8, spd: 260, up: 260, life: 1.5, glow: 1 }); gainXP((LEGENDS[e.type].xp || 0) * .15);
    p.hp = Math.min(p.maxhp, p.hp + p.maxhp * .5); p.mana = p.maxmana; p.poison = p.preso = 0; p.inv_t = 3; give(M.cura, 1, p.x, p.y); s.i++; const r = this.rec(s.w); r.m[s.g] = Math.max(r.m[s.g], s.i); this.fase = s.i >= this.L.length ? 'fim' : 'troca'; this.esp = this.fase === 'fim' ? 3.4 : 2.8; UI.dirty = true; save();
  },
  tombou() { // o herói caiu
    const p = G.p, s = this.s; G.mode = 'play'; UI.show(''); G.shots = []; G.zones = []; G.ents = []; G.boss = null; if (Outro.on) Outro.sai(); p.hp = p.maxhp; p.mana = p.maxmana; p.poison = p.preso = p.conf = p.slow = 0; if (--s.vidas > 0) { Som.play('nivel'); part(p.x, p.y, 50, [...this.M[s.w].cor, '#fff'], { spd: 220, up: 220, life: 1.2, glow: 1 }); UI.msg(s.vidas === 1 ? 'Levante! Esta é a última chance.' : 'Levante! Você ainda tem ' + s.vidas + ' vidas.', '#ffe28a'); return this.proximo(); }
    this.acaba(false);
  },
  volta() { // devolve o herói ao lugar de onde ele saiu
    const V = G.opened.pv_volta, p = G.p; this.on = false; this.fase = ''; if (!V) return; delete G.opened.pv_volta; if (G.rainT < 0) G.rainT = 60; G.boss = null; G.ents = []; G.shots = []; G.zones = []; if (World.map !== V.map) Hist.travel(V.map, true); Object.assign(p, { x: V.x, y: V.y, kx: 0, ky: 0, preso: 0, poison: 0, inv_t: 2, hp: p.maxhp, mana: p.maxmana }); G.home = V.home; G.clock = V.clock; G.cam.x = p.x; G.cam.y = p.y; Eq.cai = null; UI.dirty = true; save();
  },
  para() { if (!this.on) return; this.volta(); UI.show(''); UI.msg('A Provação ficou guardada. Continue de onde parou pela pausa.', '#ffe28a'); },
  acaba(v) {
    const s = this.s, M = this.M[s.w], g = s.g, r = this.rec(s.w), n = this.L.length; let novo = false, melhor = false; delete G.opened.pv_at; this.volta(); if (v) { melhor = !r.t[g] || s.t < r.t[g]; if (melhor) r.t[g] = Math.round(s.t); r.g = Math.max(r.g, g + 1); const it = M.it[g]; if (!G.p.inv[it]) { G.p.inv[it] = 1; novo = true; } for (const [k, q] of M.ex) give(k, q * (g + 1), G.p.x, G.p.y); calcStats(); G.p.hp = G.p.maxhp; Som.play('win'); }
    UI.dirty = true; save(); const it = M.it[g]; $('#premio h2').textContent = v ? 'Provação ' + this.G[g].n + ' vencida!' : 'A Provação venceu desta vez';
    $('#premio p').textContent = v ? n + ' chefes em ' + this.hora(s.t) + (melhor ? '. É o seu melhor tempo!' : '. Seu melhor tempo é ' + this.hora(r.t[g]) + '.') + (novo ? '\n\n' + ITEMS[it].n + '. ' + ITEMS[it].d + '.' : '') + (g < 2 && r.g === g + 1 ? '\n\nA Provação ' + this.G[g + 1].n + ' está aberta.' : '') : 'Você passou por ' + s.i + ' de ' + n + ' chefes em ' + this.hora(s.t) + '. Seus itens continuam todos com você.'; UI.prize(v ? it : 'caveira');
  },
  // ---------- a cada quadro ----------
  tick(dt) {
    if (!this.on) return this.aviso(dt); const p = G.p, s = this.s, k = this.L[Math.min(s.i, this.L.length - 1)][1]; G.clock = LEGENDS[k].night ? .8 : .3;
    if (this.fase === 'luta') {
      const e = G.boss; if (!e || e.dead) { if ((this.sumiu += dt) > 3) this.luta(); return; } this.sumiu = 0; if (!Outro.cena) s.t += dt; const g = this.G[s.g], d = hyp(p.x - this.casa.x, p.y - this.casa.y); if (d > 1150 && !Outro.on) { p.x = this.casa.x + (p.x - this.casa.x) / d * 1140; p.y = this.casa.y + (p.y - this.casa.y) / d * 1140; }
      if (s.g && Math.random() < dt * 14) part(e.x + rnd(-e.r, e.r), e.y - rnd(0, (e.tall || 60) * .7), 1, this.M[s.w].cor, { up: 90, spd: 26, life: .8, size: 5, glow: 1 });
      if (g.marca && !e.immune && !Outro.cena && !Outro.on && (this.mk -= dt) <= 0) { this.mk = g.marca * (e.hp < e.maxhp * .4 ? .7 : 1); this.marca(p.x, p.y, 0); for (let i = 1; i < g.q; i++) { const a = rnd(0, TAU); this.marca(p.x + (p.mx || 0) * 150 + Math.cos(a) * 95, p.y + (p.my || 0) * 110 + Math.sin(a) * 70, i * .28); } } return;
    }
    p.inv_t = Math.max(p.inv_t, .3); if ((this.esp -= dt) > 0) return; if (this.fase === 'espera') this.luta(); else if (this.fase === 'troca') this.proximo(); else if (this.fase === 'fim') this.acaba(true);
  },
  marca(x, y, at) { // círculo que enche no chão e estoura: dá tempo de sair andando
    const c = this.M[this.s.w].c, T0 = 1.15 + at, R = 64, cor = this.M[this.s.w].cor; zE(x, y, T0, { r: R, lz: 120, u(z, dt) { if (z.t > dt * 1.2 || z.ok) return; z.ok = 1; Som.tone(90, 40, .3, .25, 'sine'); part(x, y, 22, [...cor, '#fff'], { up: 260, spd: 150, size: 6, glow: 1 }); G.shake = Math.max(G.shake, 4); const p = G.p; if (hyp(p.x - x, (p.y - y) * 1.35) < R + p.r * .5) hurt(20, x, y); }, dd(g, z) { const q = 1 - z.t / T0; elip(g, x, y, R, 'rgba(' + c + ',.95)', 3, R * .72); ell(g, x, y, R * q, R * .72 * q, 'rgba(' + c + ',.34)'); } });
  },
  aviso(dt) { if ((this.av -= dt) > 0) return; this.av = 5; const w = this.mundo(); if (!this.livre(w) || G.boss || UI.open || Outro.cena || G.opened['pv_av' + w]) return; G.opened['pv_av' + w] = 1; UI.msg('Novo: a ' + this.M[w].n + '! Todos os chefes em sequência, com itens raros. Abra a pausa para começar.', '#ffe14d'); save(); },
  // ---------- a tela ----------
  abre() {
    const w = this.mundo(), M = this.M[w], r = this.rec(w), L = this.lista(w), at = G.opened.pv_at, E = $('#provaV'); $('#prova h2').textContent = M.n; E.style.setProperty('--pv', 'rgb(' + M.c + ')');
    E.innerHTML = `<p>Os ${L.length} chefes que você venceu aqui voltam, um atrás do outro e mais fortes. Entre as lutas você recupera metade da vida. Cair não custa nenhum item.</p><div class="pvR">${L.map(q => `<img src="${icon('d_' + q[1])}" alt="${Dons.dono(q[1])}" title="${Dons.dono(q[1])}">`).join('')}</div>`
      + (at && at.w === w ? `<button id="provaC">Continuar: ${this.G[at.g].n}, chefe ${at.i + 1} de ${L.length}</button>` : '')
      + `<div class="pvG">${this.G.map((g, i) => { const it = M.it[i], ok = r.g > i, ab = r.g >= i; return `<div class="${ok ? 'ok' : ab ? '' : 'nao'}"><h3>${g.n}</h3><p>${g.d}</p><div class="pvI"><img src="${icon(it)}" alt=""><span><b>${ITEMS[it].n}</b>${ITEMS[it].d}</span></div><small>${ok ? 'Vencida. Melhor tempo: ' + this.hora(r.t[i]) : r.m[i] ? 'Você já chegou ao chefe ' + Math.min(L.length, r.m[i] + 1) + ' de ' + L.length : ab ? 'Ainda não vencida' : 'Vença a ' + this.G[i - 1].n + ' primeiro'}</small><button data-g="${i}"${ab ? '' : ' disabled'}>${ok ? 'Jogar de novo' : 'Começar'}</button></div>`; }).join('')}</div>`;
    for (const b of E.querySelectorAll('[data-g]')) b.onclick = () => this.comeca(+b.dataset.g); const c = $('#provaC'); if (c) c.onclick = () => this.comeca(at.g, 1); UI.show('prova');
  }
};
{
  const S = document.createElement('section'); S.id = 'prova'; S.className = 'tela painel'; S.hidden = true; S.innerHTML = '<div class="cx"><header><h2></h2><button class="x" data-fechar>Fechar</button></header><div id="provaV"></div></div>'; $('#pausa').before(S); S.querySelector('.x').onclick = () => UI.show('');
  const b = document.createElement('button'); b.id = 'provaB'; b.onclick = () => Prova.on ? Prova.para() : Prova.abre(); $('#pausa .col').insertBefore(b, $('#pausa .col').children[1]);
  const sh = UI.show; UI.show = function (n) { if (n === 'morte' && G.mode !== 'dead') return; const r = sh.apply(this, arguments); if (n === 'pausa') { b.hidden = !Prova.on && !Prova.livre(); b.textContent = Prova.on ? 'Parar a Provação' : 'Provação dos chefes'; } return r; };
  const sp = spawnTick; spawnTick = function (dt) { if (!Prova.on) { sp(dt); return Prova.tick(dt); } if (Prova.fase === 'luta') sp(dt); if (Prova.on) Prova.tick(dt); };
  const sb = startBoss; startBoss = function () { if (Prova.on && !Prova.dentro) return; return sb.apply(this, arguments); };
  const bd = bossDown; bossDown = function (e) { if (!Prova.on) return bd(e); if (Prova.fase === 'luta') Prova.venceu(e); };
  const h = hurt; hurt = function (d, x, y, ex) { return h(Prova.on && G.boss ? d * Prova.G[Prova.s.g].dor : d, x, y, ex); };
  const d = die; die = function () { const k = Prova.k, a = Prova.on && G.opened['mt_' + k]; if (tem('escaravelhocor') && G.opened.pv_esc !== G.day) { const p = G.p; G.opened.pv_esc = G.day; p.hp = p.maxhp * .5; p.inv_t = 2.4; p.poison = 0; Som.play('nivel'); part(p.x, p.y, 60, ['#54e0c0', '#ffcf5a', '#fff'], { spd: 240, up: 240, life: 1.3, glow: 1 }); UI.msg('O escaravelho pesou o seu coração e disse: ainda não.', '#7affd8'); return; } d(); if (!Prova.on || G.mode !== 'dead') return; if (a) G.opened['mt_' + k] = a; else delete G.opened['mt_' + k]; Prova.tombou(); };
  const es = escudo; escudo = function (g, x, y, s, ...a) { if (deFora() || !G.p || worn('braco') !== 'bracojade') return es(g, x, y, s, ...a); g.save(); g.translate(x, y); g.scale(s * .9, s * .9); g.translate(-20, -20); ICON.bracojade(g); g.restore(); };
  const st = start; start = function (...a) { Prova.on = false; Prova.fase = ''; Prova.av = 6; const r = st.apply(this, a); if (G.opened.pv_volta) { Prova.volta(); UI.show(''); } return r; };
  const cs = calcStats; calcStats = function () { cs(); if (tem('sapoouro')) G.p.maxhp += 60; }; const u = updPlayer; updPlayer = function (dt) { u(dt); const p = G.p; if (G.mode === 'play' && p.hp > 0 && tem('fogoprometeu')) p.hp = Math.min(p.maxhp, p.hp + 2.5 * dt); };
  const he = hitEnt; hitEnt = function (e, q, a, ex) { return he(e, tem('valknut') ? q * 1.12 : q, a, ex); }; const ba = Inv.bate; Inv.bate = function () { return ba.call(this) * (tem('valknut') ? 1.12 : 1); }; const li = ligeiro; ligeiro = (...a) => li(...a) + (tem('botavidar') ? .09 : 0);
  const hg = Hist.goal; Hist.goal = function () { return Prova.on ? null : hg.apply(this, arguments); }; const t = UI.tick; UI.tick = function (dt) { t.call(this, dt); if (!Prova.on) return; const s = Prova.s, q = 'Provação ' + Prova.G[s.g].n + ' · chefe ' + Math.min(s.i + 1, Prova.L.length) + ' de ' + Prova.L.length + ' · ' + (s.vidas > 1 ? s.vidas + ' vidas' : 'última vida'), E = $('#missao'); if (E.textContent !== q) E.textContent = q; };
}
