'use strict';
// Tutorial: você chega sem nada e aprende a colher, fabricar armas e armaduras, caçar e usar o fogo
const TQ = () => touch.on, inv0 = k => (G.p && G.p.inv[k]) || 0;
const perto = (...t) => { const p = G.p; let b = null, bd = 1e9; World.query(p.x - 900, p.y - 700, p.x + 900, p.y + 700, o => { if (!t.includes(o.type)) return; const d = hyp(o.x - p.x, o.y - p.y); if (d < bd) { bd = d; b = o; } }); return b; };
const casaP = (x, y) => ({ x: World.places.casa.x + x, y: World.places.casa.y + y });
const beira = q => { let b = q, bd = 1e9; for (let r = 0; r < 260; r += 12) for (let a = 0; a < TAU; a += .5) { const x = q.x + Math.cos(a) * r, y = q.y + Math.sin(a) * r, w = World.waterAt(x, y); if (w > -.1 && w < .4 && r < bd) { bd = r; b = { x, y }; } } return b; };
const PASSOS = [
  { t: 'Reviste o avião', d: () => (TQ() ? 'Use a alavanca para andar. Chegue perto dos destroços e toque em Usar.' : 'Ande com W, A, S e D. Chegue perto dos destroços e aperte E.') + ' Ainda dá para salvar alguma coisa.', ok: () => G.opened.aviao, a: () => ({ x: World.places.queda.x, y: World.places.queda.y + 10 }) },
  { t: 'Ache a Dona Jaci', d: () => 'Siga a trilha até a casa de palafita da sua avó. ' + (TQ() ? 'Perto dela, toque em Usar.' : 'Perto dela, aperte E.'), ok: () => G.tf.jaci, a: () => casaP(118, -10) },
  { t: 'Junte material', d: () => 'Pegue galhos e cipó no chão do quintal. ' + (TQ() ? 'Chegue perto e toque em Usar.' : 'Chegue perto e aperte E.'), n: [['madeira', 3], ['cipo', 1]], a: () => inv0('madeira') < 3 ? perto('galho') : perto('cipo', 'samambaia') },
  { t: 'Faça sua primeira arma', d: () => (TQ() ? 'Toque em Mochila' : 'Aperte C') + ' e fabrique um Tacape. É simples, mas dói.', ok: () => inv0('tacape'), craft: 'tacape' },
  { t: 'Treine no espantalho', d: () => (TQ() ? 'Fique perto e segure Atacar.' : 'Mire com o mouse e clique para bater.') + ' Acerte três vezes.', ok: () => (G.tf.hit || 0) >= 3, c: () => [G.tf.hit || 0, 3], a: () => perto('espantalho') },
  { t: 'Material para o machado', d: () => 'Pedrinhas ficam no chão e na praia. O machado derruba árvores e quebra rochas.', n: [['madeira', 2], ['pedra', 3], ['cipo', 2]], a: () => inv0('pedra') < 3 ? perto('seixo') : inv0('madeira') < 2 ? perto('galho') : perto('cipo', 'samambaia'), pula: () => inv0('machado') },
  { t: 'Faça o Machado de pedra', d: () => 'Abra a mochila' + (TQ() ? '' : ' (C)') + ' e fabrique o Machado de pedra.', ok: () => inv0('machado'), craft: 'machado' },
  { t: 'Derrube uma árvore', d: () => 'Bata na árvore até ela cair e ' + (TQ() ? 'toque em Usar' : 'aperte E') + ' para pegar a madeira do chão. Não exagere: a mata fica com raiva de quem derruba demais.', ok: () => G.tf.tree, a: () => perto('arvore', 'acai', 'bananeira', 'embauba', 'buriti', 'castanheira') },
  { t: 'Fibra para a armadura', d: () => 'Samambaias e cipós dão fibra. Junte seis.', n: [['cipo', 6]], a: () => perto('cipo', 'samambaia'), pula: () => inv0('fibra') },
  { t: 'Vista sua primeira armadura', d: () => 'Fabrique o Colete de fibra. Armadura funciona sozinha: basta ter. O herói veste a melhor peça de cada parte do corpo, e na mochila você pode trocar.', ok: () => worn('peito'), craft: 'fibra' },
  { t: 'Cace uma capivara', d: () => 'Ela foge, então chegue de lado. O que ela soltar cai no chão: ' + (TQ() ? 'toque em Usar' : 'aperte E') + ' para pegar a carne e o couro.', ok: () => inv0('carne') || inv0('assada'), a: () => G.drops.find(d => d.k === 'carne') || Tuto.cap() },
  { t: 'Asse a carne', d: () => 'Fique ao lado da fogueira, abra a mochila' + (TQ() ? '' : ' (C)') + ' e asse a carne. Crua faz mal.', ok: () => inv0('assada') || G.tf.comeu, a: () => perto('fogueira'), craft: 'assada' },
  { t: 'Beba do rio', d: () => 'Vá até a beira da água e ' + (TQ() ? 'toque em Usar.' : 'aperte E.') + ' Você bebe e enche a cabaça.', ok: () => G.tf.agua, a: () => beira(World.places.praia) },
  { t: 'Volte para a Dona Jaci', d: () => 'Ela guardou uma coisa para você.', ok: () => G.tf.fim, a: () => casaP(118, -10) }
];
const Tuto = {
  on: () => !!G.p && G.tut < PASSOS.length && World.map === 'mata',
  cur() { return this.on() ? PASSOS[G.tut] : null; },
  begin() { UI.msg('O avião acabou. Você só tem a roupa do corpo.', '#cfe8ff'); this.draw(); },
  has(s) { return s.pula && s.pula() || (s.n ? s.n.every(([k, q]) => inv0(k) >= q) : s.ok()); },
  cap() { let c = G.ents.filter(e => e.type === 'capivara' && !e.dead).sort((a, b) => hyp(a.x - G.p.x, a.y - G.p.y) - hyp(b.x - G.p.x, b.y - G.p.y))[0]; if (!c) { const p = G.p, h = casaP(0, 120); for (let i = 0; i < 40 && !c; i++) { const a = rnd(0, TAU), x = h.x + Math.cos(a) * rnd(420, 620), y = h.y + Math.sin(a) * rnd(300, 480); if (World.waterAt(x, y) < -1.5 && hyp(x - p.x, y - p.y) > 260) c = mk('capivara', x, y); } } if (c) c.tuto = 1; return c; },
  talk() { // fala da Dona Jaci durante o tutorial
    const f = s => { $('#fala h2').textContent = 'Dona Jaci'; $('#fala p').textContent = s; UI.show('fala'); };
    if (!G.tf.jaci) { G.tf.jaci = 1; return f('Minha criança! Eu vi aquele avião cair e gelei. Foi a Cobra Grande que mandou o raio. Ela não anda boa da cabeça.\n\nPerdeu tudo, mas está de pé. Aqui ninguém ganha arma pronta. A gente faz.\n\nPegue uns galhos e cipó ali no quintal. Vou ensinar você a fazer a primeira.'); }
    if (G.tut === PASSOS.length - 1 && !G.tf.fim) { G.tf.fim = 1; G.done.chapeu = 1; give('remedio', 2); give('banana', 3); return f('Agora sim, parece gente da mata. Tome o chapéu do seu avô, dois remédios e umas bananas.\n\nOs guardiões da mata estão fora de si. Vença o desafio de cada um e eles vão lembrar quem são. Cada um guarda um muiraquitã, o sapinho verde. Com três deles, dizem, uma porta se abre.\n\nFaça uma lança ou um arco antes de ir. ' + LEGENDS.saci.hint); }
    f(this.cur().t + '.\n\n' + this.cur().d());
  },
  tick(dt) { if (!this.on()) { const E = $('#tuto'); if (!E.hidden) E.hidden = true; return; } if ((this.q = (this.q || 0) - dt) > 0) return; this.q = .15; const s = this.cur(); if (this.has(s) && !(s.ok && G.tut === PASSOS.length - 1 && UI.open)) { G.tut++; while (this.on() && G.tut < PASSOS.length - 1 && this.has(PASSOS[G.tut])) G.tut++; /* o que já está feito não é pedido de novo */ Som.play('nivel'); gainXP(6, true); if (!this.on()) { this.fim(); return; } UI.msg('Muito bem! ' + PASSOS[G.tut].t + '.', '#9ff0c0'); } this.draw(); },
  fim() { $('#tuto').hidden = true; UI.dirty = true; UI.msg('Você aprendeu o básico. A mata é sua.', '#ffe14d'); save(); },
  skip() { G.tut = 99; if (!G.done.chapeu) G.done.chapeu = 1; this.fim(); UI.talk(true); },
  draw() { const E = $('#tuto'), s = this.cur(); E.hidden = !s; if (!s) return; const c = s.n || (s.c ? null : []), h = `<small>Aprendendo ${G.tut + 1} de ${PASSOS.length}</small><b>${s.t}</b><p>${s.d()}</p>` + (s.n ? `<div>${s.n.map(([k, q]) => `<span class="${inv0(k) >= q ? 'ok' : ''}"><img src="${icon(k)}" alt="${ITEMS[k].n}">${Math.min(inv0(k), q)}/${q}</span>`).join('')}</div>` : s.c ? `<div><span>${Math.min(...s.c())} de ${s.c()[1]}</span></div>` : ''); if (this.dt !== G.tut) { this.dt = G.tut; this.ab = G.t + 10; } if (this.ab < 1e8 && this.ab > G.t + 10) this.ab = G.t + 10; E.classList.toggle('aberto', !touch.on || this.ab > G.t); if (E._h !== h) { E._h = h; E.firstElementChild.innerHTML = h; } },
  dobra() { this.ab = this.ab > G.t ? 0 : 1e9; this.draw(); }, // no celular o cartão se recolhe sozinho, e um toque abre ou fecha
  alvo() { const s = this.cur(); if (!s || !s.a) return null; if (!(G.t - (this.at || -9) < .4) || this.as !== G.tut) { this.at = G.t; this.as = G.tut; this.av = s.a() || casaP(0, 120); } return this.av; },
  seta(g, x0, y0, vw, vh) { // seta que balança em cima do alvo, ou na borda da tela quando ele está longe
    const o = this.alvo(); if (!o || UI.open) return; const m = 70; let x = o.x, y = o.y - (SIZES[o.type] ? Math.min(92, SIZES[o.type][2] * .7) : 78) - 14; const fora = x < x0 + m || x > x0 + vw - m || y < y0 + m || y > y0 + vh - m; let r = Math.PI / 2; if (fora) { const cx = x0 + vw / 2, cy = y0 + vh / 2, a = Math.atan2(o.y - cy, o.x - cx), k = Math.min((vw / 2 - m) / Math.abs(Math.cos(a) || .001), (vh / 2 - m - 30) / Math.abs(Math.sin(a) || .001)); x = cx + Math.cos(a) * k; y = cy + Math.sin(a) * k; r = a; } const b = Math.sin(G.t * 5) * 6;
    g.save(); g.translate(x, y); g.rotate(r); g.translate(b, 0); ell(g, 0, 0, 30, 30, 'rgba(255,212,71,.16)'); poly(g, [20, 0, -6, -17, -2, -6, -18, -6, -18, 6, -2, 6, -6, 17], '#2a1c06'); poly(g, [16, 0, -3, -12, 0, -4, -15, -4, -15, 4, 0, 4, -3, 12], '#ffd447'); g.restore();
  }
};
