'use strict';
// Língua: index.html é o jogo em português e en.html é o mesmo jogo em inglês (feito por ferramentas/ingles.js). Os jogos salvos são os mesmos nos dois.
const Lingua = {
  en: document.documentElement.lang === 'en',
  // a escolha da pessoa manda; sem escolha, quem já jogava em português continua, e quem chega com o navegador em outra língua vê em inglês
  quer() {
    try {
      const l = localStorage.getItem('amazonia-lingua'); if (l === 'en' || l === 'pt') return l; if (navigator.webdriver) return '';
      if (Object.keys(localStorage).some(k => /^amazonia-(save|vaga)/.test(k))) return ''; return /^pt/i.test(navigator.language || 'pt') ? 'pt' : 'en';
    } catch (e) { return ''; }
  },
  vai(l) { location.replace((l === 'en' ? 'en.html' : 'index.html') + location.search + location.hash); },
  troca() { if (G.mode !== 'title') save(); const l = this.en ? 'pt' : 'en'; try { localStorage.setItem('amazonia-lingua', l); } catch (e) { } this.vai(l); },
  botao(c) { const b = document.createElement('button'); b.className = 'lgB ' + c; b.lang = this.en ? 'pt-BR' : 'en'; b.textContent = this.en ? 'Português' : 'English'; b.onclick = () => this.troca(); return b; }
};
{ const l = Lingua.quer(); if (l && (l === 'en') !== Lingua.en) Lingua.vai(l); }
addEventListener('DOMContentLoaded', () => {
  $('#titulo').append(Lingua.botao('lgT')); const c = $('#opcoes .col'); c.append(Lingua.botao('b2'));
  const p = Ajustes.pinta; Ajustes.pinta = function () { p.call(this); const d = document.createElement('div'); d.className = 'aj'; d.innerHTML = '<span>Língua do jogo</span>'; d.append(Lingua.botao('b2')); $('#ajL [data-x="nit"]').closest('div').parentElement.append(d); };
});
