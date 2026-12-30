'use strict';
// TEMPORÁRIO: botões na pausa para experimentar o Egito, a Grécia, o Norte e o mar dos piratas sem vencer os mapas anteriores. Para tirar, apague este arquivo e a linha dele no index.html
const Provar = {
  L: { egito: 'amazonia-teste-egito2', grecia: 'amazonia-teste-grecia', norte: 'amazonia-teste-norte', piratas: 'amazonia-teste-piratas' }, K: '', on: false, vai: false,
  abre(m) { // o jogo de verdade é salvo antes, e cada teste grava numa cópia separada
    save(); const real = loadSave(), K = this.L[m], novo = !loadSave(K); if (!real) return UI.msg('Não consegui salvar o seu jogo, então não abri o teste.', '#ff9d7a');
    if (novo) {
      const s = real, p = s.p; s.tut = 99; s.map = 'mata'; for (const k of [...LORD, ...RLORD, 'arata', 'boiuna', ...(m !== 'egito' ? [...DEUSES, 'cleopatra'] : []), ...(m === 'norte' || m === 'piratas' ? [...OLIMPO, 'cronos'] : []), ...(m === 'piratas' ? [...ASES, 'surtur'] : [])]) s.done[k] = 1;
      if (m === 'grecia') { s.opened = s.opened || {}; for (const k in s.opened) if (/^gr_/.test(k)) delete s.opened[k]; for (const k of [...OLIMPO, 'cronos']) delete s.done[k]; s.opened.eg_veio = 1; }
      if (m !== 'egito') { for (const k in s.opened) if (/^su?b_/.test(k)) delete s.opened[k]; for (const k of [...SUBB, 'tifao']) delete s.done[k]; }
      if (m === 'norte') { s.opened = s.opened || {}; for (const k in s.opened) if (/^no_/.test(k) || k === 'noh') delete s.opened[k]; for (const k of [...ASES, 'surtur']) delete s.done[k]; s.opened.eg_veio = s.opened.gr_veio = 1; }
      if (m === 'piratas') { s.opened = s.opened || {}; for (const k in s.opened) if (/^pi_/.test(k) || k === 'pih') delete s.opened[k]; for (const k of [...PIRAS, 'jones']) delete s.done[k]; s.opened.eg_veio = s.opened.gr_veio = s.opened.no_veio = 1; }
      p.x = World.map === 'mata' ? p.x : 0; if (!p.x) { p.x = s.home.x; p.y = s.home.y; }
      try { localStorage.setItem(K, JSON.stringify(s)); } catch (e) { return UI.msg('Falta espaço no navegador para abrir o teste. Seu jogo está salvo.', '#ff9d7a'); }
    }
    Menu.carrega(() => { this.vai = true; this.K = K; try { start(true); } finally { this.vai = false; } G.p.hp = G.p.maxhp; G.p.mana = G.p.maxmana; if (World.map !== m) { if (m === 'piratas') G.opened.pi_veio ? Andorinha.embarca() : Andorinha.ida(); else if (m === 'norte') G.opened.no_veio ? Dracar.embarca() : Dracar.ida(); else if (m === 'grecia') G.opened.gr_veio ? Argo.embarca() : Argo.ida(); else World.map === 'mata' && !G.opened.eg_veio ? Barco.resgate() : Barco.vai(); } setTimeout(() => UI.msg('Modo de teste. Seu jogo de verdade está guardado. Para voltar, use a pausa.', '#8fd8ff'), 1500); });
  },
  sai() { save(); Menu.carrega(() => { start(true); UI.msg('Você voltou ao seu jogo de verdade.', '#8fd8ff'); }); }
};
{ const s = start; start = function (...a) { Provar.on = Provar.vai; CHAVE = Provar.on ? Provar.K : SAVE; return s.apply(this, a); }; const v = Barco.volta; Barco.volta = function () { Provar.on ? Provar.sai() : v.call(this); }; }
{ const B = {}; for (const m of ['egito', 'grecia', 'norte', 'piratas']) { const b = B[m] = document.createElement('button'); b.id = 'provar_' + m; b.onclick = () => Provar.on ? Provar.sai() : Provar.abre(m); $('#pausa .col').appendChild(b); }
  const sh = UI.show; UI.show = function (n) { sh.call(this, n); if (n !== 'pausa') return; B.egito.textContent = Provar.on ? 'Voltar ao meu jogo' : 'Ver o Egito (teste)'; B.egito.hidden = !Provar.on && !!(G.opened && G.opened.eg_veio); B.grecia.textContent = 'Ver a Grécia (teste)'; B.grecia.hidden = Provar.on || !!(G.opened && G.opened.gr_veio); B.norte.textContent = 'Ver o Norte (teste)'; B.norte.hidden = Provar.on || !!(G.opened && G.opened.no_veio); B.piratas.textContent = 'Ver o mar dos piratas (teste)'; B.piratas.hidden = Provar.on || !!(G.opened && G.opened.pi_veio); }; }
