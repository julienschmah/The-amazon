'use strict';
// Itens no chão: tudo cai, brilha pela raridade e só entra na mochila com E
const RAROS = [['Common', '#f3ead2', '243,234,210'], ['Uncommon', '#8fe07a', '130,230,110'], ['Rare', '#6ac0ff', '90,180,255'], ['Epic', '#d08aff', '200,120,255'], ['Legendary', '#ffcf4a', '255,205,70']];
Object.assign(ITEMS, {
  gorro: { n: 'Saci\'s Cap', keep: 1, r: 3, d: 'Head. Blocks 9% of damage and makes you faster' }, lancafogo: { n: 'Curupira\'s Spear', w: 1, r: 3, d: 'Sets whoever it hits on fire. Damage 36' }, espelho: { n: 'Iara\'s Mirror', keep: 1, r: 3, d: 'Relic. Magic recovers 35% faster' },
  olhofogo: { n: 'Boitatá\'s Eye', keep: 1, r: 3, d: 'Relic. Fire on the ground doesn\'t hurt you and the night gets brighter' }, mantopena: { n: 'Matinta\'s Cloak', keep: 1, r: 3, d: 'Relic. Dodging costs 40% less stamina' }, ferradura: { n: 'Burning Horseshoe', keep: 1, r: 3, d: 'Feet. Blocks 10% of damage and you walk much faster' },
  garramap: { n: 'Mapinguari\'s Claw', w: 1, r: 3, d: 'Slashes, fells trees and breaks rock. Damage 46' }, escamaluz: { n: 'Scale of the Great Serpent', keep: 1, r: 4, d: 'Chest. Blocks 50% of damage' }, trabuco: { n: 'The Baron\'s Blunderbuss', w: 1, r: 3, d: 'Sprays lead. Uses cartridges' }, coracaopedra: { n: 'Heart of Itaguaçu', keep: 1, r: 3, d: 'Relic. All damage drops another 10%' },
  couroanaconda: { n: 'Anaconda\'s Hide', keep: 1, r: 3, d: 'Chest. Blocks 45% of damage' }, chapeuboto: { n: 'Boto\'s Hat', keep: 1, r: 3, d: 'Head. Blocks 12% of damage and health returns twice as fast' }, cajado: { n: 'Cuca\'s Staff', w: 1, r: 3, d: 'Fires a spell that explodes. Costs magic' }, mandibula: { n: 'The Ancient\'s Jaw', w: 1, r: 3, d: 'An axe of teeth, wide swing. Damage 42' }, raioalien: { n: 'Disintegrator', w: 1, r: 4, d: 'A weapon from another world. Costs magic' },
  liga: { n: 'Stellar alloy', r: 2, d: 'Metal from the ship. Dona Jaci trades good things for it' },
  cogusonho: { n: 'Dream mushroom', eat: 8, sonho: 34, r: 1, d: 'Messes with your head. Sometimes it reveals a secret. Then comes the hangover' }, frutaveu: { n: 'Veil fruit', eat: 16, drink: 8, sonho: 26, r: 1, d: 'Sweet and strange. Messes with your head. Then comes the hangover' }
});
for (const [k, r] of Object.entries({ escama: 1, pepita: 1, remedio: 1, cartucho: 1, dardo: 1, cristal: 2, facao: 1, espingarda: 2, lamina: 4 })) ITEMS[k].r = r;
Object.assign(ARMOR, { gorro: ['cabeca', .09], chapeuboto: ['cabeca', .12], ferradura: ['pes', .1], couroanaconda: ['peito', .45], escamaluz: ['peito', .5] });
Object.assign(WEAPONS, {
  lancafogo: { dmg: 36, reach: 106, cd: .54, arc: .46, chop: 10, mine: 10, fire: 3 }, garramap: { dmg: 46, reach: 74, cd: .46, arc: 1.25, chop: 34, mine: 34 }, mandibula: { dmg: 42, reach: 80, cd: .52, arc: 1.5, chop: 40, mine: 22 }, trabuco: { shot: 'chumbo', ammo: 'cartucho', dmg: 14, spd: 960, cd: .9, pellets: 9, spread: .4 },
  cajado: { shot: 'feitico', mana: 7, dmg: 30, spd: 520, cd: .5, blast: 62 }, raioalien: { shot: 'plasma', mana: 3, dmg: 24, spd: 1050, cd: .2 }
});
WLIST.push('lancafogo', 'garramap', 'mandibula', 'trabuco', 'cajado', 'raioalien');
const PREMIO = { saci: 'gorro', curupira: 'lancafogo', iara: 'espelho', boitata: 'olhofogo', matinta: 'mantopena', mula: 'ferradura', mapinguari: 'garramap', boiuna: 'escamaluz', barao: 'trabuco', itaguacu: 'coracaopedra', arata: 'lamina', anaconda: 'couroanaconda', boto: 'chapeuboto', cuca: 'cajado', jacareacu: 'mandibula', comandante: 'raioalien' };
RECIPES.push({ out: 'cartucho', n: 14, need: { liga: 1 }, near: 'jaci', cat: 'Trades with Dona Jaci' }, { out: 'cristal', n: 3, need: { liga: 1 }, near: 'jaci', cat: 'Trades with Dona Jaci' });
const raro = k => ITEMS[k].r || 0, tem = k => !!(G.p && G.p.inv[k]);
const Chao = {
  // um monte por tipo de item, com pulo ao cair
  solta(k, n, x, y, o) { if (n < 1) return; const a = rnd(0, TAU), v = rnd(30, 80), d = Object.assign({ k, n, x, y, z: 12, vz: 170, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, t: 0 }, o); if (!d.un) for (const q of G.drops) if (q.k === k && !q.un && hyp(q.x - x, q.y - y) < 26) { q.n += n; q.t = 0; return; } G.drops.push(d); },
  tick(dt) {
    for (const d of G.drops) { d.t += dt; if (d.z > 0 || d.vz > 0) { d.z += d.vz * dt; d.vz -= 520 * dt; d.x += d.vx * dt; d.y += d.vy * dt; if (d.z <= 0) { d.z = 0; if (d.vz < -90) { d.vz *= -.36; d.vx *= .5; d.vy *= .5; } else { d.vz = 0; const w = World.waterAt(d.x, d.y); part(d.x, d.y, 3, w > 0 ? '#d8f4ff' : '#c9b48a', { z: 0, up: 50, size: 3 }); } } } if (raro(d.k) > 2 && Math.random() < dt * 5) part(d.x + rnd(-9, 9), d.y, 1, RAROS[raro(d.k)][1], { z: 4, up: 80, g: -30, spd: 14, life: 1.1, size: 3.4, glow: 1 }); if (d.t > 420 && !d.un) d.dead = 1; }
    G.drops = G.drops.filter(d => !d.dead);
  },
  perto() { const p = G.p; let b = null, bd = 66; for (const d of G.drops) { const q = hyp(d.x - p.x, d.y - p.y); if (d.t > .3 && q < bd) { bd = q; b = d; } } return b; },
  nome: d => ITEMS[d.k].n + (d.n > 1 ? ' x' + d.n : ''),
  pega() { // pega tudo que está ao alcance da mão
    const p = G.p; let i = 0, un = null; for (const d of G.drops) { if (d.t < .3 || hyp(d.x - p.x, d.y - p.y) > 72) continue; d.dead = 1; if (KEEP(d.k) && tem(d.k)) { text(p.x, p.y - 44, 'You already have ' + ITEMS[d.k].n, '#cfd8ff'); continue; } const n = d.n; p.inv[d.k] = (p.inv[d.k] || 0) + n; G.texts.push({ x: p.x, y: p.y - 44 - i * 19, s: '+' + n + ' ' + ITEMS[d.k].n, col: RAROS[raro(d.k)][1], t: 1.3 }); i++; if (raro(d.k) > 2) un = d; }
    G.drops = G.drops.filter(d => !d.dead); UI.dirty = true; Som.play('pick'); if (un) { const r = RAROS[raro(un.k)]; Som.play('nivel'); zone('brilho', p.x, p.y, 20, .6); UI.msg(r[0] + ': ' + ITEMS[un.k].n + '. ' + (ITEMS[un.k].d || ''), r[1]); if (ITEMS[un.k].w) p.w = un.k; save(); }
  },
  draw(g, d) {
    const r = raro(d.k), R = RAROS[r], b = d.z > 0 ? 0 : Math.sin(G.t * 3 + d.x) * 2.4, s = r > 2 ? 36 : 27; ell(g, d.x, d.y, 11, 4.6, 'rgba(8,18,12,.34)');
    if (r) { const k = .5 + Math.sin(G.t * 3 + d.y) * .14; g.strokeStyle = 'rgba(' + R[2] + ',' + k + ')'; g.lineWidth = 2; g.beginPath(); g.ellipse(d.x, d.y, 15 + r * 2, 6.5 + r, 0, 0, TAU); g.stroke(); g.save(); g.globalCompositeOperation = 'lighter'; Esc.brilho(g, d.x, d.y - 12, 20 + r * 9, R[2], .16 + r * .09); if (r > 1) { const h = 46 + r * 34, w = 5 + r * 2, q = g.createLinearGradient(0, d.y, 0, d.y - h); q.addColorStop(0, 'rgba(' + R[2] + ',' + (.24 + r * .06) + ')'); q.addColorStop(1, 'rgba(' + R[2] + ',0)'); g.fillStyle = q; g.fillRect(d.x - w, d.y - h, w * 2, h); g.fillRect(d.x - w * .4, d.y - h, w * .8, h); } g.restore(); }
    g.drawImage(iconImg(d.k), d.x - s / 2, d.y - s + 4 - d.z + b, s, s);
  },
  nomes(g) { const p = G.p, L = []; for (const d of G.drops) { const q = hyp(d.x - p.x, d.y - p.y), r = raro(d.k); if (q < 175 || r > 2 && q < 620) L.push(d); } L.sort((a, b) => a.y - b.y); const alvo = G.tg && G.tg.drop, P = []; for (const d of L) { let y = d.y - (raro(d.k) > 2 ? 46 : 34); while (P.some(q => Math.abs(q[1] - y) < 15 && Math.abs(q[0] - d.x) < 74)) y -= 15; P.push([d.x, y]); text1(g, (d === alvo && !touch.on ? '[E] ' : '') + this.nome(d), d.x, y, d === alvo ? '#fff6d0' : RAROS[raro(d.k)][1], d === alvo ? 15 : 13); } },
  guarda() { return G.drops.filter(d => d.un).map(d => [d.k, d.n, Math.round(d.x), Math.round(d.y)]); },
  devolve(L) { for (const [k, n, x, y] of L || []) G.drops.push({ k, n, x, y, z: 0, vz: 0, vx: 0, vy: 0, t: 9, un: 1 }); }
};
// a barra mostra até dez armas; as mais simples somem primeiro, mas seguem na mochila. p.fora guarda a escolha do jogador: 1 = fora da barra, 0 = sempre nela
const naMao = () => { const f = G.p.fora || {}, w = G.p.w, L = WLIST.filter(k => G.p.inv[k] && (f[k] !== 1 || w === k)); for (const k of ['tacape', 'estilingue', 'lanca', 'facao', 'espingarda', 'zarabatana', 'tocha']) if (L.length > 10 && w !== k && f[k] !== 0 && L.includes(k)) L.splice(L.indexOf(k), 1); for (let i = L.length - 1; i >= 0 && L.length > 10; i--) if (L[i] !== w && f[L[i]] !== 0) L.splice(i, 1); return L.slice(0, 10); };
let ligeiro = () => (tem('ferradura') ? .12 : tem('botas') ? .06 : 0) + (worn('cabeca') === 'gorro' ? .06 : 0);
Object.assign(ICON, {
  gorro(g) { lis(g, [5, 30, 7, 18, 15, 8, 5, 5, 3, 12, 6, 3, 20, 2, 33, 14, 36, 29], deg(g, 2, 30, '#ff6a5a', '#e0202e', '#8a0d18')); lis(g, [3, 28, 20, 25, 38, 28, 37, 35, 20, 36, 4, 35], '#b3141f'); ell(g, 14, 13, 5, 3, 'rgba(255,220,200,.4)', -.6); },
  lancafogo(g) { limb(g, 5, 36, 25, 15, 3.4, '#4a3220'); limb(g, 6, 34, 24, 15, 1, '#a07a50'); poly(g, [21, 14, 36, 3, 27, 19], '#ff8a2a'); poly(g, [24, 14, 36, 3, 26, 16], '#ffe28a'); drawFire(g, 30, 16, .5, .4); for (let i = 0; i < 3; i++) leafy(g, 18 - i * 2, 20 + i * 2, 6, 2.2, 1, ['#e0402f', '#ffd447', '#2f8fe0'][i]); },
  espelho(g) { limb(g, 20, 26, 20, 38, 5, '#c98f2a'); ell(g, 20, 16, 14, 15, '#ffd447'); ell(g, 20, 16, 11, 12, '#1f8aa8'); ell(g, 17, 12, 6, 7, '#a8f0ff'); ell(g, 14, 8, 2, 2, '#fff'); for (let i = 0; i < 5; i++) ell(g, 20 + Math.cos(i * 1.26 - 1.57) * 14, 16 + Math.sin(i * 1.26 - 1.57) * 15, 2, 2, '#54e0c0'); },
  olhofogo(g) { ell(g, 20, 20, 17, 17, 'rgba(255,120,30,.35)'); ell(g, 20, 20, 13, 13, '#ff7a1f'); ell(g, 20, 20, 9.5, 11, '#ffd447'); ell(g, 20, 20, 3, 10, '#3a0a04'); ell(g, 15, 14, 3, 3, '#fff'); },
  mantopena(g) { for (let k = 0; k < 3; k++) for (let i = 0; i < 7 - k; i++) leafy(g, 8 + i * 4 + k * 2, 30 - k * 8, 8, 3, 1.57 + (i - 3) * .12, ['#33263f', '#5a4470', '#8a6fb0'][k]); lis(g, [9, 9, 20, 4, 31, 9, 28, 14, 12, 14], '#43324f'); ell(g, 20, 10, 3.4, 3.4, '#ffb52e'); },
  ferradura(g) { g.lineCap = 'round'; for (const [w, c] of [[11, 'rgba(255,110,30,.35)'], [8, '#5a4a48'], [3, '#ff9a3a']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(20, 18, 11, 2.3, 7.1); g.stroke(); } for (let i = 0; i < 6; i++) { const a = 2.6 + i * .8; ell(g, 20 + Math.cos(a) * 11, 18 + Math.sin(a) * 11, 1.4, 1.4, '#fff2b0'); } },
  garramap(g) { lis(g, [6, 22, 12, 12, 26, 14, 30, 24, 22, 32, 10, 31], deg(g, 12, 32, '#8a5a34', '#4a2c18')); for (let i = 0; i < 4; i++) { g.fillStyle = '#efe6cc'; g.beginPath(); g.moveTo(12 + i * 5, 17 - i); g.quadraticCurveTo(16 + i * 6, 6, 25 + i * 4, 2 + i * 4); g.quadraticCurveTo(20 + i * 5, 10 + i * 2, 17 + i * 5, 19); g.fill(); } },
  escamaluz(g) { lis(g, [20, 2, 34, 10, 34, 24, 20, 38, 6, 24, 6, 10], deg(g, 2, 38, '#bff0dc', '#3f8f8a', '#0f2f38')); lis(g, [20, 7, 29, 13, 29, 22, 20, 32, 11, 22, 11, 13], deg(g, 7, 32, '#7fe0c0', '#1f5a60')); ell(g, 15, 13, 4, 6, 'rgba(255,255,255,.55)', .5); },
  trabuco(g) { limb(g, 4, 30, 14, 25, 8, '#6b3a1c'); limb(g, 12, 26, 30, 14, 6, '#3a4045'); limb(g, 12, 25, 30, 13, 2, '#9aa4a8'); poly(g, [27, 10, 37, 3, 39, 15, 32, 19], '#c98f2a'); ell(g, 37, 9, 3, 6, '#1a1410', -.6); limb(g, 15, 27, 17, 32, 2.6, '#c98f2a'); },
  coracaopedra(g) { lis(g, [20, 36, 5, 20, 7, 8, 16, 6, 20, 11, 25, 6, 34, 9, 35, 20], '#8d8f86'); lis(g, [20, 32, 9, 19, 11, 11, 17, 10, 20, 15, 23, 10, 30, 12, 31, 19], '#6e7169'); for (const a of [[14, 13, 20, 20, 17, 27], [20, 20, 27, 18, 29, 13]]) curve(g, a, 2, '#6affd8'); ell(g, 20, 20, 3.4, 3.4, '#d8fff4'); },
  couroanaconda(g) { lis(g, [8, 5, 14, 9, 26, 9, 32, 5, 37, 14, 31, 18, 31, 36, 9, 36, 9, 18, 3, 14], deg(g, 5, 36, '#a8b04a', '#56641f')); for (let i = 0; i < 6; i++) { const x = 14 + (i % 2) * 12, y = 14 + (i >> 1) * 8.4; ell(g, x, y, 5, 3.6, '#1c220c'); ell(g, x, y, 2.6, 1.7, '#d8a83a'); } },
  chapeuboto(g) { ell(g, 20, 29, 18, 6, '#d8d0bc'); ell(g, 20, 27.6, 18, 5.4, '#fffaf0'); lis(g, [10, 27, 10, 12, 15, 9, 20, 12, 25, 9, 30, 12, 30, 27], deg(g, 9, 27, '#fffdf6', '#d8d0bc')); poly(g, [10, 21, 30, 21, 30, 26, 10, 26], '#e0406a'); },
  cajado(g) { curve(g, [8, 38, 14, 24, 22, 14], 3.6, '#4a3a5a'); curve(g, [22, 14, 30, 3, 34, 12], 3.4, '#4a3a5a'); curve(g, [34, 12, 33, 19, 27, 16], 3, '#4a3a5a'); ell(g, 27, 12, 9, 9, 'rgba(140,255,90,.35)'); ell(g, 27, 12, 5, 5, '#7dff4a'); ell(g, 25.6, 10.4, 1.8, 1.8, '#fff'); },
  mandibula(g) { limb(g, 6, 37, 22, 18, 4, '#5a3e26'); lis(g, [15, 21, 18, 7, 32, 2, 38, 8, 34, 20, 25, 27], '#e8dfc4'); for (let i = 0; i < 5; i++) poly(g, [20 + i * 4, 6 - i * .4 + (i > 3 ? 2 : 0), 24 + i * 3.4, 1 + i, 24 + i * 3.6, 9 + i], '#fffbe8'); limb(g, 20, 20, 31, 9, 2, '#a89a78'); },
  raioalien(g) { lis(g, [4, 18, 14, 12, 28, 13, 30, 20, 16, 23, 15, 33, 8, 33, 9, 23], deg(g, 12, 33, '#c8d2e0', '#5a6478')); limb(g, 28, 16, 37, 14, 4, '#3a4458'); ell(g, 37, 14, 4, 4, 'rgba(84,255,216,.45)'); ell(g, 37, 14, 2, 2, '#d8fff4'); for (let i = 0; i < 3; i++) ell(g, 14 + i * 5, 17, 1.8, 2.6, '#54ffd8'); },
  liga(g) { lis(g, [8, 26, 12, 12, 28, 8, 34, 20, 26, 33, 12, 34], deg(g, 8, 34, '#e0e8f4', '#6a7890')); poly(g, [14, 14, 27, 11, 22, 21], '#f8fcff'); limb(g, 13, 28, 27, 25, 2, '#54ffd8'); }
});
Object.assign(SHOTD, {
  feitico(g, s) { ell(g, -8, 0, 20, 10, 'rgba(140,80,255,.35)'); ell(g, 0, 0, 10, 9, '#7dff4a'); ell(g, 2, -2, 5, 4, '#f0ffd8'); for (let i = 0; i < 3; i++) ell(g, -12 - i * 7, Math.sin(G.t * 20 + i) * 5, 3.4 - i, 3.4 - i, '#b088ff'); },
  plasma(g, s) { ell(g, -8, 0, 22, 5, 'rgba(84,255,216,.4)'); limb(g, -12, 0, 6, 0, 4, '#54ffd8'); limb(g, -8, 0, 5, 0, 1.8, '#fff'); }
});
