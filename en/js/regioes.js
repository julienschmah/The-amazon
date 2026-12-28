'use strict';
// Regiões em volta do miolo do mapa, segundo rio, vila, avião caído e outros lugares novos.
// As posições usam as coordenadas do miolo (0 a 480); números negativos ou acima de 480 caem no anel novo.
const REGIOES = {
  serra: { n: 'Waterfall Range', sub: 'Stone, cold mist and water falling from high above', x: 240, y: -125, r: 118, chao: [112, 122, 98] },
  nevoa: { n: 'Mist Forest', sub: 'Here the plants light up when it gets dark', x: 590, y: -75, r: 118, chao: [42, 92, 88] },
  varzea: { n: 'Flooded Lowlands', sub: 'Half the year river, half the year forest', x: 618, y: 262, r: 108, chao: [78, 88, 48] },
  lavrado: { n: 'Golden Grassland', sub: 'Tall grass, buriti palms and a whole lot of sky', x: 400, y: 615, r: 122, chao: [184, 160, 74] },
  flores: { n: 'Valley of Butterflies', sub: 'Ipê trees in bloom all year round', x: -20, y: 600, r: 122, chao: [104, 148, 70] },
  castanhal: { n: 'Grove of the Giants', sub: 'The oldest trees in the forest', x: -130, y: 300, r: 112, chao: [58, 72, 36] }
};
const POUSOS_NOVOS = [['ab12', 240, -62, 'High Range Shelter'], ['ab13', 510, -25, 'Mist Shelter'], ['ab14', 545, 262, 'Lowland Shelter'], ['ab15', 400, 572, 'Grassland Shelter'], ['ab16', 20, 572, 'Flower Shelter'], ['ab17', -55, 288, 'Brazil Nut Shelter'], ['ab18', -110, -70, 'Rubber Tree Shelter'], ['ab19', 640, 470, 'River\'s End Shelter']];
// [nome, x, y, raio livre, cor do chão]
const LUGARES = [
  ['queda', 254, 208, 8, [104, 78, 54]], ['vila', 206, 214, 14, [166, 130, 82]], ['cachoeira', 240, -158, 9, null], ['vovo', -130, 305, 9, [70, 62, 40]],
  ['mirante1', 276, 236, 3, [140, 108, 66]], ['mirante2', 250, -100, 3, [140, 118, 86]], ['mirante3', 575, -60, 3, [96, 92, 76]], ['mirante4', 610, 288, 3, [120, 100, 62]], ['mirante5', 390, 625, 3, [170, 130, 70]], ['mirante6', -10, 610, 3, [140, 108, 66]], ['mirante7', -150, 262, 3, [96, 80, 52]],
  ['geo1', -140, -150, 11, [150, 118, 70]], ['geo2', 655, 610, 11, [150, 118, 70]], ['seringal', -125, -40, 6, [128, 100, 62]],
  ['marco_serra', 222, -140, 4, [120, 118, 104]], ['marco_nevoa', 612, -100, 4, [60, 76, 76]], ['marco_varzea', 640, 240, 4, [96, 90, 60]], ['marco_lavrado', 440, 640, 4, [176, 140, 76]], ['marco_flores', -60, 630, 4, [130, 116, 70]], ['marco_castanhal', -165, 330, 4, [76, 66, 44]]
];
const VAUS2 = [-60, 90, 250, 400, 560]; // passagens rasas do segundo rio
const rio2 = x => 532 + 18 * Math.sin(x * .02 + 1) + 7 * Math.sin(x * .051);
const TRILHAS_NOVAS = [['casa', 'queda'], ['queda', 'mirante1'], ['mirante1', 'portal'], ['vila', 'vau1'], ['casa', 'vila'], ['garimpo3', 'ab12'], ['ab8', 'ab12'], ['ab12', 'mirante2'], ['mirante2', 'cachoeira'], ['cachoeira', 'marco_serra'], ['cuca', 'ab13'], ['ab13', 'mirante3'], ['mirante3', 'marco_nevoa'], ['boitata', 'ab14'], ['ab14', 'mirante4'], ['mirante4', 'marco_varzea'], ['mula', 'vs3'], ['ab9', 'vs4'], ['vs3', 'ab15'], ['vs4', 'ab15'], ['ab15', 'mirante5'], ['mirante5', 'marco_lavrado'], ['matinta', 'vs2'], ['vs2', 'ab16'], ['ab16', 'mirante6'], ['mirante6', 'marco_flores'], ['ab7', 'ab17'], ['ab17', 'vovo'], ['vovo', 'mirante7'], ['vovo', 'marco_castanhal'], ['mapinguari', 'ab18'], ['ab18', 'seringal'], ['ab18', 'geo1'], ['jacareacu', 'ab19'], ['ab14', 'ab19'], ['ab19', 'geo2']];
const LAGOS_NOVOS = [[240, -149, 6.6], [120, -110, 4.6], [330, -180, 5], [-60, -170, 4.4], [430, -120, 5], [650, -160, 5.4], [560, 70, 4.6], [680, 120, 5], [570, 390, 4.6], [690, 400, 5], [300, 650, 5], [480, 580, 4.6], [150, 610, 5], [-110, 540, 5.4], [40, 660, 4.8], [-190, 440, 5], [-90, 380, 4.4], [-200, 120, 5], [-60, 90, 4.4], [-190, -40, 4.6], [560, 650, 4.8], [420, -30, 4]];
function aguaNova(w, wx, wy, x, y, ry) { // soma as águas de fora do miolo
  if (x < 6 || x > 474) for (const f of [-150, 592]) { const d = Math.abs(wx - f); if (d < 7 && w > .5 && Math.abs(wy - ry) < 14) w = lerp(.5, w, smooth(2.8, 7, d)); }
  if (y > 480) { let b = 4.8 + noise(x * .05, 8, 9) * 3.4 - Math.abs(wy - rio2(wx)) * .8; for (const f of VAUS2) { const d = Math.abs(wx - f); if (d < 7 && b > .5) b = lerp(.5, b, smooth(2.8, 7, d)); } w = Math.max(w, b); }
  const fio = (c, k = 1.15) => k - Math.abs(c) * .9; if (x < 0) w = Math.max(w, fio(wx + 78 - 20 * Math.sin(wy * .03)), fio(wx + 205 - 14 * Math.sin(wy * .035 + 1))); if (x > 480) w = Math.max(w, fio(wx - 535 - 16 * Math.sin(wy * .032)), fio(wx - 680 - 14 * Math.sin(wy * .03 + 2)));
  if (x < 0 || y < 0 || x > 480 || y > 480) for (const [a, b, r] of LAGOS_NOVOS) { const dx = wx - a, dy = wy - b; if (dx * dx + dy * dy < 200) w = Math.max(w, r - Math.sqrt(dx * dx + dy * dy)); }
  const V = REGIOES.varzea; let d = hyp(wx - V.x, wy - V.y); if (d < V.r + 30) { d += (noise(x * .03, y * .03, 141) - .5) * 70; w = Math.max(w, Math.min(1.1, (noise(x * .085 + noise(x * .05, y * .05, 60) * 2, y * .085, 58) * .62 + noise(x * .21, y * .21, 59) * .38 - .5 - smooth(V.r - 34, V.r, d) * .5) * 11)); } // rasa: dá para atravessar a pé
  return w;
}
function regiao(tx, ty) { // região de um bloco e a força dela ali; null no miolo
  const x = tx - OFF, y = ty - OFF; if (x > 24 && x < 440 && y > 16 && y < 470) return null; let b = null, bw = .03, n = null;
  for (const k in REGIOES) { const q = REGIOES[k], dx = x - q.x, dy = y - q.y, d2 = dx * dx + dy * dy; if (d2 > (q.r + 36) * (q.r + 36)) continue; if (n === null) n = (noise(tx * .03, ty * .03, 140) - .5) * 58 + (noise(tx * .11, ty * .11, 142) - .5) * 14; const w = smooth(q.r, q.r - 18, Math.sqrt(d2) + n); if (w > bw) { bw = w; b = k; } }
  return b && { k: b, w: bw };
}
function lugaresNovos(W) {
  const P = W.places; for (const [k, x, y] of LUGARES) P[k] = W.land(x + OFF, y + OFF, k === 'cachoeira' ? 1.6 : 2.4); VAUS2.forEach((f, i) => P['vs' + (i + 1)] = { x: (f + OFF) * T, y: (rio2(f) + OFF) * T });
}
const sorteia = (R, L) => { let t = 0; for (const q of L) t += q[1]; let k = R() * t; for (const q of L) if ((k -= q[1]) < 0) return q; return L[0]; };
// o que cresce em cada região: [tipo, peso, variantes]. d = densidade de árvores, m = densidade do mato baixo
const MATO = {
  serra: { d: .075, m: .15, arv: [['pedraserra', 26, 4], ['arvore', 20, 4], ['pinha', 26, 3], ['rochedo', 9, 4], ['pedra', 12, 3], ['minerio', 8, 2]], baixo: [['samambaia', 20, 3], ['capimserra', 34, 3], ['orquidea', 14, 4], ['seixo', 16, 3], ['bromelia', 12, 3], ['erva', 6, 3], ['quartzo', 4, 3]] },
  nevoa: { d: .15, m: .2, arv: [['arvluz', 22, 3], ['arvore', 26, 4], ['retorcida', 20, 3], ['feto', 32, 3], ['sumauma', .8, 2]], baixo: [['cogluz', 26, 3], ['samambaia', 24, 3], ['orquidea', 16, 4], ['florluz', 18, 3], ['cipo', 8, 3], ['cogumelo', 5, 3], ['cogsonho', 1.4, 3], ['raizes', 8, 3]] },
  varzea: { d: .13, m: .17, arv: [['acai', 34, 3], ['raizalta', 26, 3], ['buriti', 14, 3], ['cacaueiro', 10, 2], ['arvore', 16, 4]], baixo: [['junco', 28, 3], ['heliconia', 18, 3], ['samambaia', 20, 3], ['cipo', 12, 3], ['barro', 9, 3], ['taioba', 20, 3]] },
  lavrado: { d: .028, m: .3, arv: [['buriti', 30, 3], ['cupinzeiro', 26, 3], ['cajueiro', 22, 2], ['ipe', 12, 3], ['pedra', 10, 3]], baixo: [['capimalto', 80, 4], ['algodoeiro', 5, 2], ['erva', 3, 3], ['seixo', 5, 3], ['florcampo', 14, 4]] },
  flores: { d: .085, m: .3, arv: [['ipe', 62, 3], ['arvore', 14, 4], ['cacaueiro', 8, 2], ['bananeira', 8, 2], ['colmeiam', 4, 1]], baixo: [['florcampo', 50, 4], ['heliconia', 16, 3], ['orquidea', 10, 4], ['girassolm', 8, 2], ['samambaia', 10, 3], ['algodoeiro', 4, 2], ['erva', 6, 3]] },
  castanhal: { d: .085, m: .16, arv: [['gigante', 24, 3], ['castanheira', 32, 2], ['arvore', 26, 4], ['cacaueiro', 10, 2], ['seringueira', 8, 2]], baixo: [['samambaia', 30, 3], ['raizes', 16, 3], ['cogumelo', 6, 3], ['taioba', 22, 3], ['cipo', 14, 3], ['galho', 10, 3]] }
};
function plantaRegiao(W, k, x, y, w, tr, q, v, s, c, R) {
  const M = MATO[k], tx = x / T, ty = y / T, ag = noise(tx * .13, ty * .13, 150), dens = M.d * (.35 + ag * 1.5) * c;
  if (tr < .12 && q < dens) { const [t, , n] = sorteia(R, M.arv); return W.add(t, x, y, { v: v * n | 0, s: s * (t === 'sumauma' ? .8 : 1) }); }
  if (k === 'serra' && tr < .04 && w < -2.2 && Math.abs(noise(tx * .05, ty * .05, 101) - .5) < .035 && q < .7) return W.add('pedraserra', x, y, { v: v * 4 | 0, s: 1 + R() * .5 });
  if (tr < .3 && k === 'nevoa' && q > .988) return W.add('cipoal', x, y, { v: v * 3 | 0, s });
  if (R() < M.m * (k === 'lavrado' ? .3 + smooth(.4, .6, ag) * 1.5 : .6 + ag * .8) * (tr > .3 ? .1 : 1)) { const [t, , n] = sorteia(R, M.baixo); W.add(t, x, y, { v: v * n | 0, s }); }
}
// plantas novas que também nascem no miolo, em pouca quantidade
function plantaComum(W, x, y, w, v, R) { const k = R(), t = w > -2.2 ? (k < .55 ? 'barro' : 'taioba') : k < .14 ? 'algodoeiro' : k < .3 ? 'minerio' : k < .42 ? 'seringueira' : k < .55 ? 'cacaueiro' : k < .62 ? 'colmeiam' : k < .8 ? 'orquidea' : 'taioba'; W.add(t, x, y, { v: v * (t === 'minerio' || t === 'algodoeiro' || t === 'seringueira' || t === 'cacaueiro' ? 2 : t === 'colmeiam' ? 1 : 3) | 0 }); }
function poeLugares(W, free) {
  const P = W.places, R = rng(777), A = (t, k, dx, dy, o) => W.add(t, P[k].x + dx, P[k].y + dy, o), vazio = (k, r) => free(P[k], r);
  // o avião e o rasto de árvores quebradas que ele abriu
  vazio('queda', 330); const q = P.queda; for (let i = 0; i < 17; i++) { const a = -.62, x = q.x + 120 + Math.cos(a) * i * 46, y = q.y - 40 + Math.sin(a) * i * 46; free({ x, y }, 92); if (i > 3 && W.waterAt(x, y) < -1) { const sd = i % 2 ? 1 : -1; W.add(i % 3 ? 'toco' : 'tronco', x - Math.sin(a) * sd * 82, y + Math.cos(a) * sd * 74, { v: i % 3, s: 1 }); if (i % 4 === 0) W.add('destroco', x + rnd2(R, 50), y + rnd2(R, 34), { v: i % 3 }); } }
  A('aviao', 'queda', 0, 0); A('destroco', 'queda', -190, 70, { v: 0 }); A('destroco', 'queda', 210, 110, { v: 1 }); A('destroco', 'queda', -90, 170, { v: 2 }); A('mala', 'queda', 120, 120, { id: 'mala1' }); A('mala', 'queda', -215, -30, { id: 'mala2', v: 1 });
  // vila ribeirinha
  vazio('vila', 660); for (const [t, x, y, v] of [['casinha', -330, -190, 0], ['casinha', 330, -210, 1], ['casinha', -400, 170, 2], ['casinha', 420, 130, 3], ['barraca', 0, -210, 0], ['barraca', 185, -20, 1], ['pocov', -40, 60, 0], ['varal', 300, 290, 0], ['mesona', -190, 40, 0], ['canoav', -520, -30, 0], ['bandeirola', 0, -95, 0], ['gol', -190, 440, 0], ['gol', 240, 440, 1], ['cercav', -520, 280, 0], ['girassolm', -250, 230, 0], ['girassolm', 470, 10, 1], ['bananeira', -510, -200, 0], ['acai', 500, -250, 1], ['cajueiro', 60, 230, 0]]) A(t, 'vila', x, y, { v });
  A('zefa', 'vila', -120, -150); A('raimundo', 'vila', -420, 20); A('tonho', 'vila', 225, 50); A('moleque', 'vila', 40, 330); A('fogueira', 'vila', -185, 130, { perm: true }); A('rede', 'vila', 400, 250, { perm: true }); A('bola', 'vila', 20, 440);
  vazio('cachoeira', 240); W.add('cachoeira', (240 + OFF) * T, (-154 + OFF) * T); vazio('vovo', 330); A('gigante', 'vovo', 0, -60, { v: 3, s: 1.5, vovo: 1 }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; A(i % 2 ? 'florluz' : 'orquidea', 'vovo', Math.cos(a) * 260, Math.sin(a) * 190, { v: i % 3 }); }
  for (let i = 1; i < 8; i++) { vazio('mirante' + i, 130); A('mirante', 'mirante' + i, 0, 0, { id: 'mr' + i }); }
  for (const k of ['geo1', 'geo2']) { vazio(k, 460); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; A('pedrageo', k, Math.cos(a) * 330, Math.sin(a) * 240, { v: i % 3 }); } A('bau', k, 0, -20, { id: k + 'a', loot: 'rico' }); A('bau', k, 90, 50, { id: k + 'b', loot: 'rico' }); A('totem', k, -110, 30, { v: 2 }); }
  vazio('seringal', 220); A('cabana', 'seringal', 0, -70); A('bau', 'seringal', 95, 40, { id: 'sr1', loot: 'rico' }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2; A('seringueira', 'seringal', Math.cos(a) * 270, Math.sin(a) * 210, { v: i % 2 }); }
  for (const k in REGIOES) { vazio('marco_' + k, 170); A('marco', 'marco_' + k, 0, 0, { k, v: Object.keys(REGIOES).indexOf(k), id: 'mc_' + k }); }
  // um pouco das plantas úteis no miolo, com reforço perto de casa
  for (let i = 0; i < 2600; i++) { const x = (30 + OFF + R() * 420) * T, y = (30 + OFF + R() * 420) * T, w = W.waterAt(x, y); if (w > -.95 || W.trailAt(x, y) > .1) continue; let ok = 1; W.query(x - 60, y - 60, x + 60, y + 60, o => { if (hyp(o.x - x, o.y - y) < (ODEF[o.type].r || 12) + 24) ok = 0; }); if (ok) plantaComum(W, x, y, w, R(), R); }
  for (const [t, n] of [['algodoeiro', 7], ['barro', 8], ['minerio', 5], ['cacaueiro', 3], ['colmeiam', 2]]) for (let i = 0, k = 0; i < 300 && k < n; i++) { const a = R() * TAU, d = 560 + R() * 900, x = P.casa.x + Math.cos(a) * d, y = P.casa.y + Math.sin(a) * d, w = W.waterAt(x, y); if (t === 'barro' ? w > -1 || w < -2.6 : w > -1.8) continue; let ok = 1; W.query(x - 70, y - 70, x + 70, y + 70, o => { if (hyp(o.x - x, o.y - y) < (ODEF[o.type].r || 12) + 26) ok = 0; }); if (ok) { W.add(t, x, y, { v: k % 2 }); k++; } }
}
const rnd2 = (R, k) => (R() - .5) * 2 * k;
