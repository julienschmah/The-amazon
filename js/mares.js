'use strict';
// Mares: leva a água de verdade do Egito (ceu.js) para a Amazônia, a Grécia e o Norte.
// O chão desses mapas era pintado quase opaco por cima da água; aqui ele fica transparente e deixa a água aparecer.
const Mares = {
  fundo: { mata: 'rgba(24,58,44,.5)', grecia: 'rgba(8,84,124,.5)', norte: 'rgba(10,44,70,.55)', piratas: 'rgba(6,96,120,.42)' },
  // fontes quentes do Norte continuam com a cor delas
  fica(px, py) { if (World.map !== 'norte') return false; const x = px / T, y = py / T; return hyp(x - 182, y - 153) < 14 || hyp(x - 109, y - 180) < 9; }
};
{ const gr = World.ground; World.ground = function (px, py, o) {
    const w = gr.call(this, px, py, o); if (o.length < 4 || o[3] >= 255 || !Mares.fundo[this.map] || Ceu.ok === false || Mares.fica(px, py)) return w;
    const q = World.waterAt(px, py); o[3] = lerp(236, o[3] * .34, smooth(-.02, .75, q)); return w;
  }; }
for (const k of ['pinheiro', 'pinhon', 'juncon', 'rochan', 'rochag', 'oliveira', 'cipreste', 'pedra']) REFLETE.add(k);
