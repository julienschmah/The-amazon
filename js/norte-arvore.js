'use strict';
// Yggdrasil: a árvore de habilidades do Norte, com habilidades que só existem aqui, e as melhorias dos chefes nórdicos
{
  const A = Arvore, dh = A.doHeroi; A.NOME.n = 'Yggdrasil'; A.doHeroi = function () { return G.opened && G.opened.no_h ? 'n' : dh.call(this); }; ZeroN.nomes = () => A.monta();
  Object.assign(A.DE, { haugbui: 'escudo,encanto', trolln: 'prende,cura', fafnir: 'veneno,fogo', garmr: 'vento,vento', nidhogg: 'veneno,veneno', skadi: 'prende,prende', fenrir: 'eco,cura', freia: 'cura,cura', loki: 'encanto,fogo', thor: 'raio,raio', heimdall: 'vento,escudo', jorm: 'veneno,escudo', hel: 'cura,encanto', odin: 'eco,raio', surtur: 'fogo,fogo' });
  Object.assign(A.REL, { coracaotroll: ['vida', 20], andvara: ['encs', .8], coleiragarm: ['vel', 3], brisingamen: ['vidas', .8], gjallarhorn: ['def', 3] });
  const N = (id, tr, c, l, max, n, ic, req, d) => ({ id, tr, c, l, max, n, ic, req, d }), B = Object.fromEntries(A.SK.a.map(s => [s.id, s])), M = (id, tr, c, l, req, n, ic, d) => Object.assign({}, B[id], { tr, c, l, req, n, ic, d }), v1 = x => pcA(x);
  A.TR.n = [['Fúria', 'O galho do berserker', '#ff7a5a'], ['Caminho', 'O galho do viajante', '#8fe0c0'], ['Seidr', 'O galho das runas', '#a8a0ff']];
  A.SK.n = [
    N('n1', 0, 1, 0, 3, 'Braço de remador', 'machadon', undefined, r => `Machado, seax, lança e outras armas de mão causam +${r * 10}% de dano.`),
    N('n2', 0, 0, 1, 3, 'Sangue de hidromel', 'hidromel', ['n1'], r => `+${r * 18} de vida máxima.`),
    N('n3', 0, 2, 1, 3, 'Racha-escudo', 'machadodin', ['n1'], r => `Cada golpe de mão no mesmo inimigo abre a guarda dele: +${r * 3}% de dano por golpe, até 5 vezes.`),
    N('n4', 0, 0, 2, 3, 'Parede de escudos', 'escudovik', ['n2'], r => `Parado ou andando devagar para trás, você recebe ${r * 9}% menos dano. Em movimento, ${r * 2}%.`),
    N('n6', 0, 2, 2, 3, 'Pele de urso', 'peleursa', ['n3'], r => `Quanto menos vida, mais forte você bate. Quase caindo, são ${r * 14}% a mais de dano.`),
    N('n7', 0, 1, 3, 2, 'Saque', 'pratan', ['n4', 'n6'], r => `Cada inimigo vencido devolve ${r * 2}% da sua vida.`),
    N('n8', 0, 0, 4, 1, 'Einherjar', 'elmoferro', ['n7'], () => 'Uma vez por dia, em vez de cair, você se levanta com metade da vida e bate 40% mais forte por 10 segundos.'),
    N('n9', 0, 2, 4, 2, 'Assunto de saga', 'd_fenrir', ['n7'], r => `Cada fera ou deus vencido no Norte dá +${r}% de dano para sempre.`),
    N('v1', 1, 1, 0, 3, 'Passo de esqui', 'botaspele', undefined, r => `Você anda ${r * 5}% mais rápido.`),
    N('n5', 1, 0, 1, 3, 'Sangue de inverno', 'geloeterno', ['v1'], r => `O frio demora mais para pegar em você: ${r * 6}% menos.`),
    N('v2', 1, 2, 1, 3, 'Olho de Skadi', 'arcon', ['v1'], r => `Funda, arco e flecha causam +${r * 10}% de dano.`),
    N('v3', 1, 0, 2, 2, 'Despensa cheia', 'arenqueseco', ['n5'], r => `Fome e sede caem ${r * 22}% mais devagar.`),
    N('v4', 1, 2, 2, 3, 'Ponta de gelo', 'flechan', ['v2'], r => `Seus tiros têm ${r * 14}% de chance de congelar o inimigo no lugar.`),
    N('v5', 1, 1, 3, 2, 'Salto na neve', 'travasgelo', ['v3', 'v4'], r => `Desviar levanta neve: ${12 + r * 12} de dano em volta e todo mundo fica lento.`),
    N('v6', 1, 0, 4, 1, 'Coração quente', 'fogueiran', ['v5'], () => 'Com o corpo bem quente, a sua vida volta sozinha aos poucos, até no meio da luta.'),
    N('v7', 1, 2, 4, 3, 'Caçador do inverno', 'chifrerena', ['v5'], r => `Inimigo preso ou lento leva +${r * 9}% de dano.`),
    M('e1', 2, 1, 0, undefined, 'Kenaz, a runa da tocha', 'runakenaz', r => `Magia: três brasas que explodem onde batem. Cada uma causa ${12 + r * 5} de dano. Gasta 14 de encanto.`),
    M('e2', 2, 0, 1, ['e1'], 'Isa, a runa do gelo', 'runaisa', r => `Magia: lanças de gelo saem do chão em linha e prendem por ${v1(1.2 + r * .35)} s. Gasta 22.`),
    M('e3', 2, 2, 1, ['e1'], 'Laguz, a runa da água', 'runalaguz', r => `Magia: uma fonte quente no chão cura ${30 + r * 14} de vida aos poucos, limpa veneno e esquenta o corpo. Gasta 30.`),
    M('e4', 2, 0, 2, ['e2'], 'Ansuz, a runa dos corvos', 'runaansuz', r => `Magia: ${3 + r} corvos caçam os inimigos por você. Gasta 24.`),
    N('w1', 2, 2, 2, 3, 'Poço de Mímir', 'seivayg', ['e3'], r => `+${r * 14} de encanto máximo, e ele volta ${r * 12}% mais rápido.`),
    M('e6', 2, 1, 3, ['e4', 'w1'], 'Thurisaz, a runa do trovão', 'runathur', r => `Magia: um martelo de luz cai na mira e causa ${70 + r * 30} de dano. Gasta 40.`),
    N('w2', 2, 0, 3, 3, 'Canto de seidr', 'cajadon', ['e4'], r => `Magias e poderes causam +${r * 10}% de dano.`),
    N('w3', 2, 2, 3, 3, 'Os nove mundos', 'ambar', ['w1'], r => `As magias voltam ${r * 9}% mais depressa.`),
    N('w4', 2, 1, 4, 2, 'Lâmina gravada', 'espadan', ['e6'], r => `Depois de uma magia, o seu próximo golpe de mão explode em runas: ${r * 45} de dano em volta.`)
  ];
  // ícones das runas
  for (const [k, i, c, c2] of [['runakenaz', 5, '255,140,50', '#ffd9a0'], ['runaisa', 10, '140,216,255', '#f0fbff'], ['runalaguz', 14, '110,240,200', '#e8fff6'], ['runaansuz', 3, '170,160,255', '#f0ecff'], ['runathur', 2, '120,190,255', '#ffffff']]) ICON[k] = g => { lis(g, [8, 7, 20, 2, 32, 7, 35, 22, 30, 36, 12, 37, 5, 24], '#3c4250'); lis(g, [10, 9, 20, 5, 30, 9, 32, 21, 28, 33, 13, 34, 8, 23], '#6a7284'); lis(g, [11, 10, 20, 6, 26, 8, 14, 20, 10, 22], '#8d96a8'); Esc.brilho(g, 20, 20, 17, c, .75); runa(g, 20, 20, 2.3, i, 'rgb(' + c + ')', 4.4); runa(g, 20, 20, 2.3, i, c2, 1.8); };
  // o que cada uma faz
  const dm = dmgMul; dmgMul = function (k) { const p = G.p; let m = dm(k); if (k === 'm') m *= 1 + .1 * sk('n1'); if (k === 'p') m *= 1 + .1 * sk('v2'); if (k === 's') m *= 1 + .1 * sk('w2'); if (sk('n6')) m *= 1 + .14 * sk('n6') * clamp(1 - p.hp / p.maxhp, 0, 1); if (sk('n9')) m *= 1 + .01 * sk('n9') * Dons.ganhos().length; if (A.einT > G.t) m *= 1.4; return m; };
  const cs = calcStats; calcStats = function () { cs(); const p = G.p; p.maxhp += 18 * sk('n2'); p.maxmana += 14 * sk('w1'); }; const li = ligeiro; ligeiro = (...a) => li(...a) + .05 * sk('v1');
  const hu = hurt; hurt = function (d, x, y, ex = {}) { if (!ex.dot && sk('n4')) d *= 1 - (G.p.moving ? .02 : .09) * sk('n4'); return hu(d, x, y, ex); };
  const di = die; die = function () { const p = G.p; if (!sk('n8') || G.revDay === G.day) return di(); G.revDay = G.day; p.hp = p.maxhp * .5; p.inv_t = 2; p.poison = 0; A.einT = G.t + 10; Som.play('nivel'); part(p.x, p.y, 60, ['#ffe28a', '#fff', '#ff8a5a'], { spd: 240, up: 240, life: 1.2, glow: 1 }); UI.msg('As valquírias olharam para você e disseram: ainda não.', '#ffe28a'); };
  const he = hitEnt; hitEnt = function (e, d, a, ex = {}) {
    if (!e || e.dead || ex.dot || e.immune) return he(e, d, a, ex); const mao = A.mao; let m = 1; if (sk('v7') && (e.root > 0 || e.slow > 0 || e.lento > 0)) m += .09 * sk('v7');
    if (mao && sk('n3')) { if (e.rachT > G.t) e.rachN = Math.min(5, e.rachN + 1); else e.rachN = 0; e.rachT = G.t + 4; m += .03 * sk('n3') * e.rachN; } if (A.tiro && sk('v4') && !e.boss && Math.random() < .14 * sk('v4')) { e.root = Math.max(e.root || 0, 1.2); part(e.x, e.y - 14, 8, ['#dff4ff', '#9adcff'], { up: 120 }); }
    if (mao && A.runaL > G.t) { A.runaL = 0; const x = e.x, y = e.y, q = 45 * sk('w4') * dmgMul('s'); A.mao = 0; zone('arvd', x, y, 110, .5, { c: '170,160,255' }); runaAr({ x, y: y + 40 }, 7, '170,160,255'); area(x, y, 110, q, { kb: 120 }, e); part(x, y, 24, ['#c8c0ff', '#fff'], { up: 200, spd: 200, glow: 1 }); Som.play('trovao'); A.mao = mao; he(e, d * m + q, a, ex); return; } return he(e, d * m, a, ex);
  };
  const ke = killEnt; killEnt = function (e) { const v = !e.dead; ke(e); if (v && e.dead && sk('n7') && e.def && e.def.dmg && !e.boss) { const p = G.p; p.hp = Math.min(p.maxhp, p.hp + p.maxhp * .02 * sk('n7')); } };
  const da = dash; dash = function () { const p = G.p, i = p.dashId; da(); if (p.dashId === i || !sk('v5')) return; area(p.x, p.y, 115, (12 + 12 * sk('v5')) * dmgMul('m'), { kb: 130, slow: 2.4 }); zone('arvd', p.x, p.y, 110, .45, { c: '220,240,255' }); part(p.x, p.y, 26, ['#fff', '#d0e6fa'], { z: 4, up: 150, spd: 230, size: 7 }); };
  const ca = cast; cast = function (id) { const p = G.p, s0 = p.scd[id]; ca(id); if (p.scd[id] === s0 || !(p.scd[id] > G.t)) return; if (sk('w3')) p.scd[id] = G.t + (p.scd[id] - G.t) * (1 - .09 * sk('w3')); if (sk('w4')) A.runaL = G.t + 6; };
  const up = updPlayer; updPlayer = function (dt) { const p = G.p, f = p.fome, s = p.sede, e = .22 * sk('v3'); up(dt); if (e) { if (p.fome < f && f - p.fome < 1) p.fome += (f - p.fome) * e; if (p.sede < s && s - p.sede < 1) p.sede += (s - p.sede) * e; } if (p.hp > 0) { if (sk('w1')) p.mana = Math.min(p.maxmana, p.mana + 3.4 * .12 * sk('w1') * dt); if (sk('v6') && Norte.em() && Norte.cal > 70) p.hp = Math.min(p.maxhp, p.hp + 1.6 * dt); } };
  const st = start; start = function (...a) { A.einT = A.runaL = 0; return st.apply(this, a); };
}
// ---------- a tela: a árvore do mundo na neve, com a aurora por trás ----------
Copa.COR.n = { ceu: ['#060a24', '#1c2c5a', '#5a7aa8'], casca: ['#2a2a36', '#4c4a58', '#7a7888', '#c4c8d8'], folha: ['#2a6a5a', '#3f8f72', '#7ac49a', '#d8f0e0'], flor: ['#ffe28a', '#a8d8ff', '#ffffff'], seco: '#3a4a60' };
{ const c0 = Copa.cena; Copa.cena = function (g, W, H, m) {
  if (m !== 'n') return c0.call(this, g, W, H, m); const C = this.COR.n, d = g.createLinearGradient(0, 0, 0, H), R = rng(33); d.addColorStop(0, C.ceu[0]); d.addColorStop(.6, C.ceu[1]); d.addColorStop(1, C.ceu[2]); g.fillStyle = d; g.fillRect(0, 0, W, H); for (let i = 0; i < 110; i++) ell(g, R() * W, R() * H * .6, .5 + R(), .5 + R(), 'rgba(230,240,255,' + (.2 + R() * .6) + ')');
  g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) for (let i = 0; i < 60; i++) { const u = i / 60, x = u * W, y = H * (.2 + k * .09) + Math.sin(u * 8 + k * 2) * 30, h = 90 + Math.sin(u * 21 + k) * 40, q = g.createLinearGradient(0, y - h, 0, y + 26), c = k === 1 ? '150,100,255' : '80,255,180'; q.addColorStop(0, 'rgba(' + c + ',0)'); q.addColorStop(.8, 'rgba(' + c + ',' + (.13 + .08 * Math.sin(u * 13 + k)) + ')'); q.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = q; g.fillRect(x, y - h, W / 60 + 1, h + 26); } g.restore();
  for (let k = 0; k < 2; k++) { const y0 = H * (.72 + k * .08), P = [-20, H]; for (let x = -20; x <= W + 60; x += 60) P.push(x, y0 - 40 - noise(x * .006 + k * 7, 2, 9) * 130 * (1 - k * .4)); P.push(W + 60, H); poly(g, P, k ? '#3a5078' : '#2a3c62'); for (let i = 2; i < P.length - 4; i += 2) if (P[i + 1] < P[i - 1] && P[i + 1] < P[i + 3]) lis(g, [P[i], P[i + 1], P[i] - 26, P[i + 1] + 26, P[i] - 6, P[i + 1] + 20, P[i] + 6, P[i + 1] + 30, P[i] + 24, P[i + 1] + 22], '#e4eefa'); }
  for (const [x, s] of [[.08, 1], [.2, .6], [.83, .8], [.94, 1.1]]) for (let i = 0; i < 5; i++) { const X = W * x, b = H * .92 - i * 24 * s, w = (40 - i * 7) * s; poly(g, [X - w, b, X, b - 40 * s, X + w, b], '#16302e'); lis(g, [X - w * .8, b - 3, X, b - 38 * s, X + w * .1, b - 20 * s, X - w * .3, b - 8], '#c8dcf0'); }
  g.fillStyle = '#c4d6ec'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, H * .92 - noise(x * .015, 4, 5) * 22); g.lineTo(W, H); g.fill(); for (let i = 0; i < 90; i++) ell(g, R() * W, R() * H, 1 + R() * 1.4, 1 + R() * 1.4, 'rgba(255,255,255,.6)');
  const f = g.createLinearGradient(0, H * .8, 0, H); f.addColorStop(0, 'rgba(8,14,34,0)'); f.addColorStop(1, 'rgba(8,14,34,.6)'); g.fillStyle = f; g.fillRect(0, H * .8, W, H * .2);
}; }
{ const s = document.createElement('style'); s.textContent = '#habil[data-m=n] .cx{background:#141a33;border-color:#8a94c8}#habil[data-m=n] :is(#hbInfo,.rm,#hbAbas button:not(.on)){background-color:#232c50}#habil[data-m=n] .chf.nao{background:#10152a;border-color:#2c365e}#habil[data-m=n] .b2{background:#3a467e;border-bottom-color:#1a2146}body.tq #habil[data-m=n] header{background:#141a33}'; document.head.appendChild(s); }
// os guardiões do Submundo também melhoram na árvore da Grécia
Object.assign(Arvore.DE, { caronte: 'escudo,vento', cerbero: 'fogo,veneno', minos: 'raio,raio', trivia: 'fogo,encanto', megera: 'cura,veneno', tanatos: 'eco,cura', tifao: 'fogo,fogo' }); Object.assign(Arvore.REL, { coleiracerbero: ['dano', 5], coracaotifao: ['dano', 6] });
