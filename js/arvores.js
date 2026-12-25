'use strict';
// Árvores: cada mapa tem a sua, com habilidades próprias. Os chefes vencidos ali viram um segundo ramo, pago com essência
const pcA = v => ('' + Math.round(v * 10) / 10).replace('.', ',');
const Arvore = {
  SK: {}, TR: {}, W0: {}, A0: {}, C0: {}, fila: [], fren: 0, frenT: 0, manto: 0, escT: 0, venT: 0, espT: 0, golpes: 0, bote: 0, tiro: 0, h0: 0,
  NOME: { a: 'Sumaúma', e: 'Árvore de Ished', g: 'Oliveira de Atena' },
  CH: 'D', // 'D:saci' melhora o poder do Saci, 'I:saci' melhora o item dele
  mapa: () => Dons.mapa(),
  doHeroi() { const O = G.opened || {}; return O.gr_h ? 'g' : O.eg_h ? 'e' : 'a'; },
  // ---------- troca de mapa ----------
  monta() {
    if (!G.p) return; const m = this.mapa(); SKILLS.splice(0, SKILLS.length, ...this.SK[m]); TREES.splice(0, TREES.length, ...this.TR[m]);
    for (const k in SPELLS) SPELLS[k].n = SKILLS.find(s => s.id === SPELLS[k].sk).n; if (!SKILLS.some(s => s.id === UI.sel) && !/:/.test(UI.sel)) UI.sel = SKILLS[0].id; if (/:/.test(UI.sel)) UI.sel = SKILLS[0].id;
    this.migra(m); this.aplica(); UI.dirty = true;
  },
  // jogo salvo de antes: pontos gastos em habilidades que não existem mais neste mapa voltam para a mão
  migra(m) {
    if (this.doHeroi() !== m) return; const p = G.p; let n = 0; p.sk = p.sk || {}; for (const k in p.sk) { if (k.includes(':')) continue; const s = SKILLS.find(q => q.id === k); if (!s) { n += p.sk[k]; delete p.sk[k]; } else if (p.sk[k] > s.max) { n += p.sk[k] - s.max; p.sk[k] = s.max; } }
    if (n) { p.pts += n; setTimeout(() => UI.msg('A árvore deste mapa é nova. Seus ' + n + ' pontos voltaram para você escolher de novo.', '#ffe14d'), 3200); }
  },
  // ---------- essência ----------
  extra() { const k = 'es_' + this.mapa(); return G.opened[k] || 0; },
  total() { return Dons.ganhos().length * 3 + this.extra(); },
  preco: r => r < 2 ? 1 : 2, // preço do próximo grau: 1, 1, 2
  gasto() { let n = 0; for (const k in G.p.sk) if (k.includes(':')) for (let r = 0; r < G.p.sk[k]; r++) n += this.preco(r); return n; },
  livre() { return this.total() - this.gasto(); },
  ganha(n, x, y) { const k = 'es_' + this.mapa(); G.opened[k] = (G.opened[k] || 0) + n; Som.play('luzes'); text(x, y - 70, '+' + n + ' essência', '#ffd98a', 1); part(x, y - 20, 26, ['#ffd98a', '#fff', '#c9b5ff'], { up: 220, spd: 150, glow: 1 }); if (!G.opened.es_dica) { G.opened.es_dica = 1; UI.msg('Essência! Ela melhora os poderes e os itens dos chefes que você venceu. ' + (touch.on ? 'Toque em Nível' : 'Aperte K') + ' e abra Chefões.', '#ffd98a'); } UI.dirty = true; },
  podeC(id) { const [t, k] = id.split(':'), r = sk(id); if (!Dons.tem(k)) return 'Vença ' + Dons.dono(k) + ' primeiro'; if (r >= 3) return 'Melhoria completa'; if (this.livre() < this.preco(r)) return 'Falta essência'; if (t === 'I' && !Dons.item(k)) return 'Sem item'; return ''; },
  sobe(id) { if (this.podeC(id)) return false; const h = G.p.maxhp; G.p.sk[id] = sk(id) + 1; this.aplica(); calcStats(); G.p.hp += Math.max(0, G.p.maxhp - h); Som.play('nivel'); if (G.p.sk[id] === 3) { Som.play('win'); UI.msg('Despertou! ' + this.nomeC(id) + ' chegou ao grau máximo.', '#ffd98a'); } UI.dirty = true; save(); return true; },
  nomeC(id) { const [t, k] = id.split(':'); return t === 'D' ? Dons.D[k].n : ITEMS[Dons.item(k)].n; },
  devolve() { if (G.boss) return UI.msg('Agora não. Termine a luta primeiro.', '#ffb14a'); for (const k in G.p.sk) if (k.includes(':')) delete G.p.sk[k]; this.aplica(); calcStats(); UI.dirty = true; save(); },
  // ---------- o que cada melhoria faz ----------
  // despertar do poder e do item de cada chefe
  DE: {
    saci: 'vento,vento', curupira: 'fogo,fogo', iara: 'cura,encanto', boitata: 'fogo,fogo', matinta: 'encanto,vento', mula: 'fogo,vento', mapinguari: 'prende,prende', anaconda: 'veneno,escudo', boto: 'cura,encanto', cuca: 'veneno,veneno', jacareacu: 'eco,prende', barao: 'fogo,fogo', itaguacu: 'escudo,escudo', arata: 'raio,raio', comandante: 'raio,raio', teju: 'fogo,fogo', boiuna: 'cura,escudo',
    sobek: 'prende,escudo', bastet: 'eco,vento', tot: 'raio,encanto', anubis: 'eco,cura', horus: 'eco,raio', isis: 'cura,cura', osiris: 'veneno,escudo', seth: 'raio,raio', ra: 'fogo,fogo', ammit: 'cura,cura', cleopatra: 'encanto,vento',
    minotauro: 'eco,prende', medusa: 'prende,escudo', hidra: 'veneno,veneno', leaon: 'escudo,escudo', ciclope: 'eco,encanto', hermes: 'vento,vento', dioniso: 'veneno,veneno', demeter: 'cura,cura', artemis: 'eco,raio', apolo: 'encanto,cura', hefesto: 'fogo,fogo', ares: 'fogo,cura', afrodite: 'cura,escudo', atena: 'escudo,escudo', poseidon: 'eco,prende', hades: 'prende,vento', hera: 'eco,encanto', zeus: 'raio,raio', cronos: 'vento,prende'
  },
  DN: { fogo: 'uma explosão de brasas queima quem está perto do alvo', raio: 'três raios caem nos inimigos mais próximos', cura: 'você recupera 12% da vida', veneno: 'uma nuvem envenena todos em volta do alvo', prende: 'quem está perto do alvo fica preso no chão', escudo: 'por 3 segundos você recebe metade do dano', vento: 'por 4 segundos você corre 30% mais', encanto: 'você recupera 20 de encanto', eco: 'o golpe se repete sozinho com metade da força' },
  // relíquias: o que cada grau soma
  REL: { espelho: ['encs', .8], olhofogo: ['dano', 4], mantopena: ['vel', 3], coracaopedra: ['def', 3], brasateju: ['dano', 4], penatot: ['encs', 1], olhohorus: ['dano', 4], nodeisis: ['vidas', .8], penamaat: ['dano', 4], ampulheta: ['vida', 20], venenohidra: ['dano', 4], olhociclope: ['enc', 15], cornucopia: ['vida', 20], liraapolo: ['vidas', .8], cintoaf: ['def', 3], diadema: ['encs', 1] },
  REN: { encs: v => `+${pcA(v)} de encanto por segundo`, dano: v => `+${v}% de dano em tudo`, vel: v => `você anda ${v}% mais rápido`, def: v => `você recebe ${v}% menos dano`, vidas: v => `+${pcA(v)} de vida por segundo`, vida: v => `+${v} de vida máxima`, enc: v => `+${v} de encanto máximo` },
  tipoI(it) { return WEAPONS[it] ? 'arma' : ARMOR[it] ? 'armadura' : 'reliquia'; },
  usaM(k) { const q = Dons.D[k]; if (q.usaM === undefined) q.usaM = (q.f0 || q.f).toString().match(/\bm\b/g).length > 1; return q.usaM; },
  textoC(id, r) {
    const [t, k] = id.split(':'), [a, b] = this.DE[k].split(','); if (t === 'D') return (this.usaM(k) ? `+${r * 20}% de força e recarga ${r * 8}% menor.` : `Recarga ${r * 12}% menor.`) + (r > 2 ? ` Despertar: ao usar, ${this.DN[a]}.` : '');
    const it = Dons.item(k), ti = this.tipoI(it); if (ti === 'arma') return `+${r * 15}% de dano e golpes ${r * 4}% mais rápidos.` + (r > 2 ? ` Despertar: a cada 3 segundos de luta, ${this.DN[b === 'eco' ? 'raio' : b]}.` : '');
    if (ti === 'armadura') return `Protege mais ${pcA(r * 2.5)}% e dá +${r * 8} de vida.` + (r > 2 ? ` Despertar: ao levar um golpe, a cada 6 segundos, ${this.DN[b]}.` : ''); const [s, v] = this.REL[it] || ['dano', 3]; return this.REN[s](Math.round(v * r * 10) / 10).replace(/^./, c => c.toUpperCase()) + '.' + (r > 2 ? ` Despertar: a cada 8 inimigos vencidos, ${this.DN[b]}.` : '');
  },
  itens() { return Dons.lista().map(k => [k, Dons.item(k), sk('I:' + k)]).filter(q => q[1] && q[2] && G.p.inv[q[1]]); },
  aplica() {
    for (const k in this.W0) Object.assign(WEAPONS[k], this.W0[k]); for (const k in this.A0) ARMOR[k][1] = this.A0[k]; this.W0 = {}; this.A0 = {}; if (!G.p) return; const r = {}; this.rel = r;
    const raz = 1 - .05 * sk('k6'); if (raz < 1) for (const k in WEAPONS) if (!WEAPONS[k].shot) this.poeW(k, { cd: WEAPONS[k].cd * raz });
    for (const [k, it, n] of this.itens()) { const ti = this.tipoI(it), w = WEAPONS[it]; if (ti === 'arma') { const o = { dmg: Math.round(w.dmg * (1 + .15 * n)), cd: w.cd * (1 - .04 * n) }; if (w.wave) o.wave = w.wave * (1 + .15 * n); this.poeW(it, o); } else if (ti === 'armadura') { this.A0[it] = ARMOR[it][1]; ARMOR[it][1] = Math.min(.8, ARMOR[it][1] + .025 * n); r.vida = (r.vida || 0) + 8 * n; } else { const [s, v] = this.REL[it] || ['dano', 3]; r[s] = (r[s] || 0) + v * n; } }
    for (const k in Dons.D) { const q = Dons.D[k]; if (this.C0[k] === undefined) this.C0[k] = q.cd; const n = sk('D:' + k); q.cd = Math.round(this.C0[k] * (1 - (this.usaM(k) ? .08 : .12) * n) * 10) / 10; }
  },
  poeW(k, o) { const w = WEAPONS[k]; if (!this.W0[k]) this.W0[k] = { dmg: w.dmg, cd: w.cd, wave: w.wave }; Object.assign(w, o); },
  // ---------- despertares ----------
  solta(q, x, y, m) {
    const p = G.p, em = (r, n = 6) => nearFoes(x, y, r).slice(0, n); if (q === 'fogo') { zone('arvd', x, y, 120, .5, { c: '255,140,50' }); area(x, y, 120, 26 * m, { fire: 4 }); part(x, y, 30, ['#ffe28a', '#ff7a1f', '#ff4a2a'], { up: 210, spd: 210, glow: 1 }); Som.play('fire'); }
    else if (q === 'raio') { for (const e of nearFoes(x, y, 420).slice(0, 3)) { zone('clarao', e.x, e.y, 46, .28); hitEnt(e, 34 * m, 0, { kb: 60 }); } Som.play('trovao'); }
    else if (q === 'cura') { const h = p.maxhp * .12; p.hp = Math.min(p.maxhp, p.hp + h); text(p.x, p.y - 74, '+' + Math.round(h), '#8dffa8'); part(p.x, p.y, 22, ['#8dffa8', '#fff'], { up: 150, glow: 1 }); }
    else if (q === 'veneno') { zone('arvd', x, y, 140, .9, { c: '140,230,80' }); for (const e of em(140, 12)) hitEnt(e, 8 * m, 0, { poison: 6, dot: 1 }); part(x, y, 26, ['#a8e04a', '#5a9a2a', '#e0ffa0'], { up: 90, spd: 130, size: 8 }); }
    else if (q === 'prende') { zone('arvd', x, y, 140, .8, { c: '220,190,120' }); for (const e of em(140, 12)) Dons.prende(e, 1.6); part(x, y, 22, ['#d8c48c', '#8a6a3a'], { up: 160, spd: 120 }); Som.play('raiz'); }
    else if (q === 'escudo') { this.escT = G.t + 3; zone('arvd', p.x, p.y, 60, .6, { c: '140,220,255' }); Som.tone(520, 900, .3, .1, 'triangle'); }
    else if (q === 'vento') { this.venT = G.t + 4; part(p.x, p.y, 20, ['#fff', '#cfefff'], { up: 60, spd: 170 }); Som.play('dash'); }
    else if (q === 'encanto') { p.mana = Math.min(p.maxmana, p.mana + 20); text(p.x, p.y - 74, '+20 encanto', '#c9b5ff'); part(p.x, p.y, 18, ['#c9b5ff', '#fff'], { up: 150, glow: 1 }); }
  },
  tick(dt) {
    const p = G.p; for (let i = this.fila.length - 1; i >= 0; i--) if (this.fila[i].t < G.t) { const q = this.fila.splice(i, 1)[0]; q.f(); }
    if (this.frenT && this.frenT < G.t) { this.fren = this.frenT = 0; } const r = this.rel || {}; if (r.vidas && p.hp > 0) p.hp = Math.min(p.maxhp, p.hp + r.vidas * dt); const er = (r.encs || 0) + 3.4 * .25 * sk('s5'); if (er) p.mana = Math.min(p.maxmana, p.mana + er * dt); if (sk('d6')) p.poison = 0;
    for (const e of G.ents) if (e.sang > 0 && !e.dead) { e.sang -= dt; if ((e.sangT = (e.sangT || 0) - dt) < 0) { e.sangT = .5; hitEnt(e, e.sangD, 0, { dot: 1 }); part(e.x, e.y, 2, '#c8323c', { size: 4, z: 18 }); } }
    if ((this.inv = (this.inv || 0) - dt) < 0) { this.inv = .5; const s = this.itens().map(q => q[1] + q[2]).join(); if (s !== this.invS) { this.invS = s; const h = p.hp; this.aplica(); calcStats(); p.hp = Math.min(h, p.maxhp); UI.dirty = true; } }
  }
};
ZONE.arvd = { u() { }, d(g, z, k) { const q = 1.15 - k * .5; ell(g, z.x, z.y, z.r * q, z.r * .62 * q, 'rgba(' + z.c + ',' + k * .22 + ')'); g.strokeStyle = 'rgba(' + z.c + ',' + k * .9 + ')'; g.lineWidth = 7 * k + 1; g.beginPath(); g.ellipse(z.x, z.y, z.r * q, z.r * .62 * q, 0, 0, TAU); g.stroke(); } };
ICON.essencia = g => { ell(g, 20, 20, 17, 17, 'rgba(255,217,138,.28)'); lis(g, [20, 3, 27, 14, 35, 20, 27, 27, 20, 37, 13, 27, 5, 20, 13, 14], '#e8a030'); lis(g, [20, 8, 25, 16, 31, 20, 25, 25, 20, 32, 15, 25, 9, 20, 15, 16], '#ffd98a'); ell(g, 20, 20, 5, 6, '#fffbe8'); };
// ícones das magias gregas
Object.assign(ICON, {
  quimeraf(g) { for (let i = -2; i < 3; i++) { g.save(); g.translate(8, 24); g.rotate(i * .26 - .3); lis(g, [0, -2, 16, -5, 29, 0, 16, 4], ['#ff5a2a', '#ff8a2a', '#ffc040'][Math.abs(i)]); lis(g, [2, -1, 14, -2, 22, 0, 14, 2], '#fff0a0'); g.restore(); } ell(g, 8, 25, 7, 8, '#b8742a'); poly(g, [3, 19, 1, 10, 8, 17], '#8a5218'); ell(g, 10, 23, 1.6, 1.8, '#fff'); },
  olhopedra(g) { lis(g, [2, 20, 12, 10, 20, 8, 29, 10, 38, 20, 29, 30, 20, 32, 11, 30], '#8a9088'); lis(g, [6, 20, 13, 13, 20, 11, 28, 13, 34, 20, 28, 27, 20, 29, 12, 27], '#e8f0d8'); ell(g, 20, 20, 8, 8, '#3f9a4a'); ell(g, 20, 20, 2.4, 7, '#0a1a0c'); for (const a of [[8, 8, 6, 2, 11, 3], [20, 6, 18, 0, 24, 2], [32, 8, 32, 2, 37, 5]]) curve(g, a, 2.6, '#4f8f4a'); },
  asclepio(g) { ell(g, 20, 20, 17, 17, 'rgba(150,255,170,.24)'); limb(g, 20, 4, 20, 37, 3.6, '#a87a40'); ell(g, 20, 4, 3.4, 3.4, '#ffe28a'); curve(g, [20, 34, 34, 28, 20, 23], 3.4, '#3f9a5a'); curve(g, [20, 23, 6, 18, 20, 13], 3.4, '#3f9a5a'); curve(g, [20, 13, 30, 10, 28, 6], 3.4, '#5ac078'); ell(g, 28, 6, 3, 2.4, '#5ac078'); },
  constela(g) { const P = [[6, 28], [14, 14], [23, 20], [33, 7], [32, 31]]; for (let i = 0; i < 4; i++) limb(g, ...P[i], ...P[i + 1], 1.6, 'rgba(180,210,255,.8)'); for (const [x, y] of P) { ell(g, x, y, 6, 6, 'rgba(150,190,255,.3)'); poly(g, [x, y - 6, x + 1.6, y - 1.6, x + 6, y, x + 1.6, y + 1.6, x, y + 6, x - 1.6, y + 1.6, x - 6, y, x - 1.6, y - 1.6], '#fff'); } },
  carrosol(g) { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; limb(g, 20 + Math.cos(a) * 11, 16 + Math.sin(a) * 11, 20 + Math.cos(a) * 16, 16 + Math.sin(a) * 16, 2.4, '#ffb030'); } ell(g, 20, 16, 10, 10, '#ffd447'); ell(g, 18, 14, 5, 5, '#fff6c8'); poly(g, [6, 26, 30, 26, 35, 16, 9, 24], '#e8902a'); ell(g, 14, 31, 6.4, 6.4, '#a8641a'); ell(g, 14, 31, 3.4, 3.4, '#ffd98a'); }
});
// ---------- Amazônia ----------
{
  const o = Object.fromEntries(SKILLS.map(s => [s.id, s])), P = (id, tr, c, l, req, x) => Object.assign({ id }, o[id], x, { tr, c, l, req });
  Arvore.TR.a = [['Força', 'O galho da onça', '#ff8a5a'], ['Mata', 'O galho do caçador', '#8fd860'], ['Encantaria', 'O galho dos encantados', '#a58bff']];
  Arvore.SK.a = [
    P('f1', 0, 1, 0), P('f2', 0, 0, 1, ['f1']), P('f3', 0, 2, 1, ['f1']), P('f4', 0, 0, 2, ['f2']), P('f5', 0, 2, 2, ['f3']), P('f6', 0, 1, 3, ['f4', 'f5']),
    P('f7', 0, 0, 3, ['f4'], { max: 3, n: 'Casca de jatobá', ic: 'madeira', d: r => `Você recebe ${r * 4}% menos dano de tudo.` }), P('f8', 0, 1, 4, ['f6'], { max: 2, n: 'Bote da sucuri', ic: 'couroanaconda', d: r => `Inimigo com menos de 35% da vida leva ${r * 15}% mais dano.` }),
    P('m1', 1, 1, 0), P('m2', 1, 0, 1, ['m1']), P('m4', 1, 2, 1, ['m1']), P('m3', 1, 0, 2, ['m2']), P('m5', 1, 2, 2, ['m4']), P('m6', 1, 1, 3, ['m3', 'm5']),
    P('m7', 1, 0, 3, ['m3'], { max: 3, n: 'Faro de mateiro', ic: 'mochilao', d: r => `Bicho vencido tem ${r * 12}% de chance de deixar tudo em dobro.` }), P('m8', 1, 1, 4, ['m6'], { max: 3, n: 'Ponto fraco', ic: 'zarabatana', d: r => `${r * 6}% de chance de um golpe valer por dois.` }),
    P('e1', 2, 1, 0), P('e2', 2, 0, 1, ['e1']), P('e3', 2, 2, 1, ['e1']), P('e4', 2, 0, 2, ['e2']), P('e5', 2, 2, 2, ['e3']), P('e6', 2, 1, 3, ['e4', 'e5']),
    P('e7', 2, 2, 3, ['e5'], { max: 3, n: 'Reza da benzedeira', ic: 'erva', d: r => `As magias voltam ${r * 8}% mais depressa.` }), P('e8', 2, 1, 4, ['e6'], { max: 3, n: 'Olho do pajé', ic: 'olhofogo', d: r => `Magias e poderes causam +${r * 8}% de dano.` })
  ];
  const M = (base, id, tr, c, l, req) => Object.assign({}, o[id], base[id], { tr, c, l, req }), N = (id, tr, c, l, max, n, ic, req, d) => ({ id, tr, c, l, max, n, ic, req, d });
  // ---------- Egito ----------
  Arvore.TR.e = [['Leoa', 'O galho de Sekhmet', '#ff7a4a'], ['Deserto', 'O galho do nômade', '#f0c860'], ['Heka', 'O galho da magia', '#5fd0e8']];
  Arvore.SK.e = [
    N('g1', 0, 1, 0, 3, 'Garra de Sekhmet', 'khopesh', undefined, r => `Faca, lança, khopesh e outras armas de mão causam +${r * 10}% de dano.`),
    N('g2', 0, 0, 1, 3, 'Sangue do Nilo', 'coracao', ['g1'], r => `+${r * 18} de vida máxima.`),
    N('g4', 0, 2, 1, 3, 'Fio de bronze', 'facae', ['g1'], r => `Seus golpes de mão abrem um corte que sangra por 3 segundos: ${r * 6} de dano por segundo.`),
    N('g5', 0, 0, 2, 3, 'Escudo do faraó', 'escudoe', ['g2'], r => `Você recebe ${r * 5}% menos dano.`),
    N('g3', 0, 2, 2, 3, 'Fome da leoa', 'pelechacal', ['g4'], r => `Cada inimigo vencido aumenta seu dano em ${r * 4}% por 5 segundos. Soma até 4 vezes.`),
    N('g6', 0, 1, 3, 2, 'Tampa do sarcófago', 'machadoe', ['g5', 'g3'], r => `A cada 5 golpes de mão, um deles bate ${40 + r * 30}% mais forte e deixa o inimigo parado.`),
    N('g8', 0, 0, 4, 3, 'Justiça de Maat', 'penamaat', ['g6'], r => `Chefes e guardas de elite levam ${r * 6}% mais dano.`),
    N('g7', 0, 2, 4, 1, 'Ira de Sekhmet', 'garrabastet', ['g6'], () => 'Com menos de 40% da vida, seus golpes causam 25% mais dano e devolvem um pouco de vida.'),
    N('d1', 1, 1, 0, 3, 'Passo de nômade', 'sandalia', undefined, r => `Você anda ${r * 5}% mais rápido.`),
    N('d2', 1, 0, 1, 2, 'Cantil fundo', 'aguan', ['d1'], r => `Fome e sede caem ${r * 22}% mais devagar.`),
    N('d3', 1, 2, 1, 3, 'Arqueiro núbio', 'arcoe', ['d1'], r => `Funda, arco e flecha causam +${r * 10}% de dano.`),
    N('d5', 1, 0, 2, 3, 'Saqueador de tumbas', 'deben', ['d2'], r => `Inimigo vencido tem ${r * 14}% de chance de deixar tudo em dobro.`),
    N('d4', 1, 2, 2, 2, 'Miragem', 'vento', ['d3'], r => `Depois de desviar, nada acerta você por ${pcA(.3 + r * .3)} s. O calor engana os olhos.`),
    N('d7', 1, 1, 3, 2, 'Vento do Khamsin', 'bocareia', ['d5', 'd4'], r => `Desviar levanta areia: ${14 + r * 12} de dano em volta, e quem estiver perto trava por um instante.`),
    N('d6', 1, 0, 4, 1, 'Pele de areia', 'peconha', ['d7'], () => 'Nenhum veneno pega em você, e o que deixa lento dura a metade.'),
    N('d8', 1, 2, 4, 3, 'Olho do falcão', 'olhohorus', ['d7'], r => `${r * 7}% de chance de um golpe valer por dois.`),
    M(HABE, 'e1', 2, 1, 0), M(HABE, 'e2', 2, 0, 1, ['e1']), M(HABE, 'e3', 2, 2, 1, ['e1']), M(HABE, 'e4', 2, 0, 2, ['e2']),
    N('h5', 2, 2, 2, 3, 'Lótus azul', 'lotusa', ['e3'], r => `+${r * 22} de encanto máximo.`), M(HABE, 'e6', 2, 1, 3, ['e4', 'h5']),
    N('h7', 2, 0, 3, 3, 'Palavras de poder', 'hpapiro', ['e4'], r => `Magias e poderes causam +${r * 10}% de dano.`), N('h8', 2, 2, 3, 3, 'Livro de Tot', 'penatot', ['h5'], r => `As magias voltam ${r * 9}% mais depressa.`),
    N('h9', 2, 1, 4, 1, 'Livro dos mortos', 'ankh', ['e6'], () => 'Uma vez por dia, em vez de cair, você se levanta com metade da vida e queima quem está em volta.')
  ];
  // ---------- Grécia ----------
  const HG = {}; for (const [k, ic] of [['e1', 'quimeraf'], ['e2', 'olhopedra'], ['e3', 'asclepio'], ['e4', 'constela'], ['e6', 'carrosol']]) HG[k] = Object.assign({}, HABG[k], { ic });
  Arvore.TR.g = [['Areté', 'O galho do herói', '#ff9a6a'], ['Métis', 'O galho da astúcia', '#a8d868'], ['Astra', 'O galho das estrelas', '#8ab4ff']];
  Arvore.SK.g = [
    N('k1', 0, 1, 0, 3, 'Braço de Héracles', 'clavag', undefined, r => `Clava, xifos, dóri e outras armas de mão causam +${r * 10}% de dano.`),
    N('k4', 0, 0, 1, 3, 'Icor nas veias', 'coracao', ['k1'], r => `+${r * 18} de vida máxima.`),
    N('k6', 0, 2, 1, 3, 'Pancrácio', 'xifos', ['k1'], r => `Seus golpes de mão são ${r * 5}% mais rápidos.`),
    N('k2', 0, 0, 2, 3, 'Falange', 'aspis', ['k4'], r => `Cada inimigo perto de você corta ${pcA(r * 2)}% do dano que você leva. Conta até 5.`),
    N('k5', 0, 2, 2, 2, 'Investida espartana', 'lancag', ['k6'], r => `O primeiro golpe depois de desviar causa ${20 + r * 25}% mais dano e empurra longe.`),
    N('k7', 0, 1, 3, 2, 'Fúria de Aquiles', 'elmoc', ['k2', 'k5'], r => `Com mais de 80% da vida, você causa ${r * 12}% mais dano.`),
    N('k8', 0, 0, 4, 1, 'Calcanhar protegido', 'grevas', ['k7'], () => 'Nenhum golpe sozinho tira mais de 35% da sua vida.'),
    N('k3', 0, 2, 4, 2, 'Os doze trabalhos', 'peleleao', ['k7'], r => `Cada fera ou deus vencido na Grécia dá +${r}% de dano para sempre.`),
    N('t1', 1, 1, 0, 3, 'Passo de Atalanta', 'sandaliag', undefined, r => `Você anda ${r * 5}% mais rápido.`),
    N('t3', 1, 0, 1, 2, 'Mesa espartana', 'paog', ['t1'], r => `Fome e sede caem ${r * 22}% mais devagar.`),
    N('t2', 1, 2, 1, 3, 'Olho de Órion', 'arcog', ['t1'], r => `Funda, arco e flecha causam +${r * 10}% de dano.`),
    N('t4', 1, 0, 2, 2, 'Pulmão de Maratona', 'vento', ['t3'], r => `Correr e desviar gasta ${r * 22}% menos fôlego.`),
    N('t7', 1, 2, 2, 3, 'Rede de Ártemis', 'esparto', ['t2'], r => `Seus tiros têm ${r * 12}% de chance de prender o inimigo no lugar.`),
    N('t5', 1, 1, 3, 2, 'Cavalo de Troia', 'crinac', ['t4', 't7'], r => `O primeiro golpe em quem ainda não foi atacado causa ${r * 40}% mais dano.`),
    N('t6', 1, 0, 4, 3, 'Astúcia de Odisseu', 'dracma', ['t5'], r => `+${r * 8}% de experiência e ${r * 10}% de chance de o inimigo deixar tudo em dobro.`),
    N('t8', 1, 2, 4, 1, 'Moeda de Caronte', 'ossog', ['t5'], () => 'Uma vez por dia, o barqueiro aceita a moeda e devolve você com metade da vida.'),
    M(HG, 'e1', 2, 1, 0), M(HG, 'e2', 2, 0, 1, ['e1']), M(HG, 'e3', 2, 2, 1, ['e1']), M(HG, 'e4', 2, 0, 2, ['e2']),
    N('s5', 2, 2, 2, 3, 'Taça de néctar', 'nectar', ['e3'], r => `O encanto volta ${r * 25}% mais rápido.`), M(HG, 'e6', 2, 1, 3, ['e4', 's5']),
    N('s7', 2, 0, 3, 3, 'Música das esferas', 'liraapolo', ['e4'], r => `Magias e poderes causam +${r * 10}% de dano.`), N('s8', 2, 2, 3, 3, 'Oráculo de Delfos', 'essenciag', ['s5'], r => `${r * 12}% de chance de uma magia não gastar encanto.`),
    N('s9', 2, 1, 4, 2, 'Manto de estrelas', 'elmohades', ['e6'], r => `Depois de lançar uma magia, você recebe ${r * 18}% menos dano por 2 segundos.`)
  ];
}
Zero.nomes = ZeroG.nomes = () => Arvore.monta();
// ---------- os poderes dos chefes passam pela melhoria ----------
for (const k in Dons.D) { const q = Dons.D[k], f = q.f; q.f0 = f; q.f = function (p, a, t, m) {
  const r = sk('D:' + k), v = f.call(this, p, a, t, m * (1 + .2 * r)); if (v === false || r < 3) return v; const d = Arvore.DE[k].split(',')[0], X = t.x, Y = t.y;
  if (d === 'eco') Arvore.fila.push({ t: G.t + .9, f: () => { if (G.p === p && G.mode === 'play') f.call(this, p, a, { x: X, y: Y }, m * .8); } }); else Arvore.solta(d, X, Y, m); return v;
}; }
// ---------- ganchos do jogo ----------
{
  const A = Arvore, dm = dmgMul; dmgMul = function (k) {
    const p = G.p, r = A.rel || {}; let m = dm(k) * (1 + (r.dano || 0) / 100); if (k === 'm') m *= 1 + .1 * (sk('g1') + sk('k1')); if (k === 'p') m *= 1 + .1 * (sk('d3') + sk('t2')); if (k === 's') m *= 1 + .08 * sk('e8') + .1 * (sk('h7') + sk('s7'));
    if (A.fren) m *= 1 + .04 * sk('g3') * A.fren; if (sk('g7') && p.hp < p.maxhp * .4) m *= 1.25; if (sk('k7') && p.hp > p.maxhp * .8) m *= 1 + .12 * sk('k7'); if (sk('k3')) m *= 1 + .01 * sk('k3') * Dons.ganhos().length; return m;
  };
  const cs = calcStats; calcStats = function () { cs(); const p = G.p, r = A.rel || {}; p.maxhp += 18 * (sk('g2') + sk('k4')) + (r.vida || 0); p.maxmana += 22 * sk('h5') + (r.enc || 0); };
  const li = ligeiro; ligeiro = (...a) => li(...a) + .05 * (sk('d1') + sk('t1')) + ((A.rel || {}).vel || 0) / 100 + (A.venT > G.t ? .3 : 0);
  const hu = hurt; hurt = function (d, x, y, ex = {}) {
    const p = G.p; if (sk('d6')) { ex = Object.assign({}, ex, { poison: 0 }); if (ex.slow) ex.slow *= .5; } if (ex.dot) return hu(d, x, y, ex);
    d *= 1 - .04 * sk('f7') - .05 * sk('g5'); d *= 1 - Math.min(.3, ((A.rel || {}).def || 0) / 100); if (sk('k2')) d *= 1 - .02 * sk('k2') * Math.min(5, nearFoes(p.x, p.y, 210).length); if (A.escT > G.t) d *= .5; if (A.manto > G.t) d *= 1 - .18 * sk('s9');
    A.h0 = p.hp; const r = hu(d, x, y, ex); A.h0 = 0; if (r && G.mode === 'play' && !(A.armT > G.t)) for (const [k, it, n] of A.itens()) if (n > 2 && A.tipoI(it) === 'armadura' && worn(ARMOR[it][0]) === it) { A.armT = G.t + 6; A.solta(A.DE[k].split(',')[1], p.x, p.y, dmgMul('m')); break; } return r;
  };
  const di = die; die = function () {
    const p = G.p, c = p.maxhp * .35; if (sk('k8') && A.h0 > c) { p.hp = A.h0 - c; return; } if ((sk('h9') || sk('t8')) && G.revDay !== G.day) { G.revDay = G.day; p.hp = p.maxhp * .5; p.inv_t = 2; p.poison = 0; Som.play('nivel'); part(p.x, p.y, 50, ['#ffe28a', '#fff', '#8dffc8'], { spd: 220, up: 220, life: 1.2, glow: 1 }); if (sk('h9')) A.solta('fogo', p.x, p.y, 2 * dmgMul('s')); UI.msg(naGrecia() ? 'Caronte aceitou a moeda e remou de volta.' : 'O Livro dos mortos abriu a porta de volta.', '#8dffc8'); return; } di();
  };
  const he = hitEnt; hitEnt = function (e, d, a, ex = {}) {
    if (!e || e.dead || ex.dot || e.immune) return he(e, d, a, ex); const p = G.p, melee = A.mao; let m = 1; if (sk('f8') && e.hp < e.maxhp * .35) m += .15 * sk('f8'); if (sk('g8') && (e.boss || e.elite || e.ralo)) m += .06 * sk('g8'); if (sk('t5') && !e.boss && !e.tocado) m += .4 * sk('t5'); e.tocado = 1;
    if (melee && A.bote) { m += .2 + .25 * sk('k5'); ex = Object.assign({}, ex, { kb: 420 }); A.boteU = 1; } if (melee && A.quinto) { m += .4 + .3 * sk('g6'); if (!e.boss) e.root = Math.max(e.root || 0, 1.1); part(e.x, e.y, 10, ['#ffe28a', '#d8b070'], { up: 160 }); }
    const c = .06 * sk('m8') + .07 * sk('d8'); if (c && Math.random() < c) { m *= 2; text(e.x, e.y - (e.tall || 26) - 34, 'Em cheio!', '#ffb14a'); } if (melee && sk('g4')) { e.sang = 3; e.sangD = 3 * sk('g4') * dmgMul('m'); } if (A.tiro && sk('t7') && !e.boss && Math.random() < .12 * sk('t7')) e.root = Math.max(e.root || 0, 1.2);
    if (melee && sk('g7') && p.hp < p.maxhp * .4) p.hp = Math.min(p.maxhp, p.hp + Math.min(6, d * m * .05)); return he(e, d * m, a, ex);
  };
  const us = updShots; updShots = function (dt) { A.tiro = 1; try { us(dt); } finally { A.tiro = 0; } };
  const at = attack; attack = function () {
    const p = G.p, w = WEAPONS[p.w], c0 = p.cd, L = !w.shot; if (c0 > 0) return at(); if (L) { A.mao = 1; A.quinto = sk('g6') && ++A.golpes % 5 === 0 ? 1 : 0; A.bote = sk('k5') && A.dashT > G.t ? 1 : 0; A.boteU = 0; } try { at(); } finally { A.mao = A.quinto = 0; if (A.boteU) A.dashT = 0; A.bote = 0; }
    if (!(p.cd > 0) || Math.abs(p.cd - w.cd) > .001 || A.espT > G.t) return; for (const [k, it, n] of A.itens()) if (it === p.w && n > 2) { const f = nearFoes(p.x, p.y, L ? w.reach + 90 : 460).find(e => e.def && e.def.dmg || e.boss); if (!f) return; let d = A.DE[k].split(',')[1]; if (d === 'eco') d = 'raio'; A.espT = G.t + 3; A.solta(d, f.x, f.y, dmgMul(L ? 'm' : 'p')); return; }
  };
  const da = dash; dash = function () {
    const p = G.p, f = p.folego, i = p.dashId; da(); if (p.dashId === i) return; if (sk('t4')) p.folego += (f - p.folego) * .22 * sk('t4'); A.dashT = G.t + 1.6; if (sk('d4')) p.inv_t = Math.max(p.inv_t, .24 + .3 + .3 * sk('d4'));
    if (sk('d7')) { area(p.x, p.y, 115, (14 + 12 * sk('d7')) * dmgMul('m'), { kb: 160 }); for (const e of nearFoes(p.x, p.y, 125)) if (!e.boss) e.root = Math.max(e.root || 0, .7); zone('arvd', p.x, p.y, 110, .45, { c: '232,192,120' }); part(p.x, p.y, 24, ['#e8c078', '#c8924a'], { z: 4, up: 120, spd: 220, size: 7 }); }
  };
  const up = updPlayer; updPlayer = function (dt) { const p = G.p, f = p.fome, s = p.sede, v = p.folego, e = .22 * (sk('d2') + sk('t3')); up(dt); if (e) { if (p.fome < f && f - p.fome < 1) p.fome += (f - p.fome) * e; if (p.sede < s && s - p.sede < 1) p.sede += (s - p.sede) * e; } if (sk('t4') && p.folego < v && v - p.folego < 2) p.folego += (v - p.folego) * .22 * sk('t4'); A.tick(dt); };
  const ca = cast; cast = function (id) { const p = G.p, s0 = p.scd[id], m = p.mana; ca(id); if (p.scd[id] === s0 || !(p.scd[id] > G.t)) return; p.scd[id] = G.t + (p.scd[id] - G.t) * (1 - .08 * sk('e7') - .09 * sk('h8')); if (sk('s8') && Math.random() < .12 * sk('s8')) { p.mana = m; text(p.x, p.y - 84, 'O oráculo pagou!', '#c9b5ff'); } if (sk('s9')) A.manto = G.t + 2; };
  const gx = gainXP; gainXP = function (n, q) { gx(n * (1 + .08 * sk('t6')), q); };
  const ke = killEnt; killEnt = function (e) {
    if (e.dead) return ke(e); ke(e); if (!e.dead || e.boss || !e.def) return; const c = .12 * sk('m7') + .14 * sk('d5') + .1 * sk('t6'); if (c && !e.minion && Math.random() < c) for (const k in e.def.drop) drop(k, e.def.drop[k], e.x, e.y); if (!e.def.dmg) return; if (sk('g3')) { A.fren = Math.min(4, A.fren + 1); A.frenT = G.t + 5; }
    if (++A.kn >= 8) for (const [k, it, n] of A.itens()) if (n > 2 && A.tipoI(it) === 'reliquia') { A.kn = 0; let d = A.DE[k].split(',')[1]; A.solta(d === 'eco' ? 'raio' : d, e.x, e.y, dmgMul('m')); break; }
  }; A.kn = 0;
  const bd = bossDown; bossDown = function (e) { const j = has(e.type); bd(e); if (j && Dons.D[e.type]) A.ganha(1, G.p.x, G.p.y); else if (Dons.D[e.type]) text(G.p.x, G.p.y - 100, '+3 essências', '#ffd98a', 1); A.invS = 0; };
  resetSkills = function () { const p = G.p; if (G.boss) return UI.msg('Agora não. Termine a luta primeiro.', '#ffb14a'); for (const k in p.sk) if (!k.includes(':')) { p.pts += p.sk[k]; delete p.sk[k]; } A.fren = 0; A.aplica(); calcStats(); UI.dirty = true; save(); };
  const le = learn; learn = function (s) { if (!s) return; le(s); A.aplica(); };
  const st = start; start = function (...a) { Object.assign(A, { fila: [], fren: 0, frenT: 0, manto: 0, escT: 0, venT: 0, espT: 0, armT: 0, dashT: 0, kn: 0, invS: 0 }); const r = st.apply(this, a); A.monta(); const h = G.p.hp; calcStats(); G.p.hp = Math.min(h, G.p.maxhp); return r; };
  const ds = Dons.mostra; Dons.mostra = function (k) { ds.call(this, k); if (UI.open === 'premio' || !$('#premio').hidden) $('#premio p').textContent += '\n\nVocê também ganhou 3 essências para melhorar este poder e este item na árvore, em Chefões.'; };
}
