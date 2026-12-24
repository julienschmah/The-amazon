'use strict';
// TEMPORÁRIO: botão na pausa para experimentar o Egito sem vencer a Amazônia. Para tirar, apague este arquivo e a linha dele no index.html
const Provar = {
  K: 'amazonia-teste-egito', on: false, vai: false,
  abre() { // o jogo de verdade é salvo antes, e o teste grava numa cópia separada
    save(); const real = loadSave(), novo = !loadSave(this.K); if (!real) return UI.msg('Não consegui salvar o seu jogo, então não abri o teste.', '#ff9d7a');
    if (novo) {
      const s = real, p = s.p, sobe = Math.max(0, 26 - p.lvl); s.tut = 99; s.map = 'mata'; for (const k of [...LORD, ...RLORD, 'arata', 'boiuna']) s.done[k] = 1; p.lvl += sobe; p.pts = (p.pts || 0) + sobe; if (sobe) p.xp = 0;
      for (const [k, n] of [['lamina', 1], ['armadura', 1], ['elmo', 1], ['tamara', 10], ['pao', 6]]) p.inv[k] = Math.max(p.inv[k] || 0, n); p.w = 'lamina'; p.x = World.map === 'mata' ? p.x : 0; if (!p.x) { p.x = s.home.x; p.y = s.home.y; }
      try { localStorage.setItem(this.K, JSON.stringify(s)); } catch (e) { return UI.msg('Falta espaço no navegador para abrir o teste. Seu jogo está salvo.', '#ff9d7a'); }
    }
    Menu.carrega(() => { this.vai = true; try { start(true); } finally { this.vai = false; } G.p.hp = G.p.maxhp; G.p.mana = G.p.maxmana; if (World.map !== 'egito') { World.map === 'mata' && !G.opened.eg_veio ? Barco.resgate() : Barco.vai(); } setTimeout(() => UI.msg('Modo de teste. Seu jogo da Amazônia está guardado. Para voltar, use a pausa.', '#8fd8ff'), 1500); });
  },
  sai() { save(); Menu.carrega(() => { start(true); UI.msg('Você voltou ao seu jogo de verdade.', '#8fd8ff'); }); }
};
{ const s = start; start = function (...a) { Provar.on = Provar.vai; CHAVE = Provar.on ? Provar.K : SAVE; return s.apply(this, a); }; const v = Barco.volta; Barco.volta = function () { Provar.on ? Provar.sai() : v.call(this); }; }
{ const b = document.createElement('button'); b.id = 'provarB'; b.onclick = () => Provar.on ? Provar.sai() : Provar.abre(); $('#pausa .col').appendChild(b); const sh = UI.show; UI.show = function (n) { sh.call(this, n); if (n === 'pausa') { b.textContent = Provar.on ? 'Voltar à Amazônia' : 'Ver o Egito (teste)'; b.hidden = !Provar.on && !!(G.opened && G.opened.eg_veio); } }; }
