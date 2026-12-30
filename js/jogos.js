'use strict';
// Jogos salvos: três vagas. A vaga em uso fica sempre em SAVE, onde o resto do jogo já lê e grava
const Jogos = {
  N: 3, K: i => 'amazonia-vaga-' + i,
  atual() { const n = +localStorage.getItem('amazonia-vaga'); return n >= 1 && n <= this.N ? n : 1; },
  le(i) { return i === this.atual() ? loadSave() : loadSave(this.K(i)); },
  troca(i) { // guarda a vaga em uso e traz a outra; grava a cópia antes de apagar qualquer coisa
    const a = this.atual(); if (i === a) return true; const eu = localStorage.getItem(SAVE), ele = localStorage.getItem(this.K(i));
    try { if (eu) localStorage.setItem(this.K(a), eu); else localStorage.removeItem(this.K(a)); if (ele) localStorage.setItem(SAVE, ele); else localStorage.removeItem(SAVE); localStorage.setItem('amazonia-vaga', '' + i); localStorage.removeItem(this.K(i)); return true; }
    catch (e) { console.error(e); return false; }
  },
  onde: s => ({ mata: 'Amazônia', rata: 'Ratanabá', gruta: 'Amazônia', egito: 'Egito Antigo', tumba: 'Grande Pirâmide', grecia: 'Grécia Antiga', norte: 'Terras do Norte', piratas: 'Mar das Caraíbas' })[s.map || 'mata'] || 'Amazônia',
  conta: s => { const d = s.done || {}, o = s.opened || {}; return Object.keys(Dons.D).filter(k => { const i = Dons.fera(k); return i < 0 ? d[k] : o['gr_m' + i]; }).length; },
  abre() { this.apaga = 0; UI.show('jogos'); this.pinta(); },
  pinta() {
    $('#jgL').innerHTML = Array.from({ length: this.N }, (_, k) => k + 1).map(i => { const s = this.le(i); if (!s) return `<div class="jg vazio"><b>Jogo ${i}</b><p>Vaga livre</p><div><button data-n="${i}">Começar aqui</button></div></div>`;
      return `<div class="jg ${i === this.atual() ? 'on' : ''}"><b>Jogo ${i}</b><p>${this.onde(s)}<br>Dia ${s.day}, nível ${s.p.lvl || 1}<br>${this.conta(s)} de ${Object.keys(Dons.D).length} chefes</p><div>${this.apaga === i ? `<small>Apagar de vez? Não dá para recuperar.</small><button data-m="${i}">Manter</button><button class="b2" data-z="${i}">Apagar</button>` : `<button data-j="${i}">Jogar</button><button class="b2" data-a="${i}">Apagar</button>`}</div></div>`; }).join('');
  },
  toca(e) {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset, i = +(d.n || d.j || d.a || d.m || d.z); Som.init();
    if (d.a) { this.apaga = i; this.pinta(); const f = $('#jgL [data-m]'); if (f) f.focus(); return; } if (d.m) { this.apaga = 0; return this.pinta(); }
    if (d.z) { localStorage.removeItem(i === this.atual() ? SAVE : this.K(i)); this.apaga = 0; return this.pinta(); }
    if (!this.troca(i)) return void ($('#jgAv').textContent = 'Falta espaço para trocar de jogo. Apague um dos jogos salvos e tente de novo.'); Tela.pede(d.n ? novoJogo : () => Menu.carrega(() => start(true)));
  }
};
{ const S = document.createElement('section'); S.id = 'jogos'; S.className = 'tela vidro'; S.hidden = true; S.innerHTML = '<div class="cx largo"><h2>Jogos salvos</h2><p id="jgAv" role="status"></p><div id="jgL"></div><button data-volta>Voltar</button></div>'; $('#opcoes').before(S); $('#jgL').addEventListener('click', e => Jogos.toca(e)); S.querySelector('[data-volta]').onclick = () => Menu.open();
  const b = document.createElement('button'); b.id = 'jogosB'; b.innerHTML = '<b>Jogos salvos</b>'; b.onclick = () => Jogos.abre(); $('#novo').after(b);
  // Novo jogo com a vaga ocupada: em vez de apagar, mostra as vagas
  const nv = $('#novo').onclick; $('#novo').onclick = () => { if (loadSave()) { Som.init(); return Jogos.abre(); } nv(); }; const o = Menu.open; Menu.open = function () { o.call(this); b.hidden = ![1, 2, 3].some(i => Jogos.le(i)); }; b.hidden = ![1, 2, 3].some(i => Jogos.le(i));
}
