'use strict';
// Ajustes: volumes, dificuldade, tremor, tamanho dos textos, nitidez e troca de teclas
const Ajustes = {
  v: { geral: 100, musica: 100, efeitos: 100, tremor: 100, clarao: 100, texto: 100, cine: 1, lente: 1, nitidez: 1, dif: 1, vibra: 1 },
  // dano: o que o herói recebe. fome: velocidade com que fome e sede caem
  DIF: [{ n: 'História', d: 'Você recebe metade do dano, e fome e sede caem devagar.', dano: .5, fome: .5 }, { n: 'Aventura', d: 'O jogo como ele foi feito.', dano: 1, fome: 1 }, { n: 'Lenda', d: 'Os golpes doem 40% mais, e fome e sede apertam.', dano: 1.4, fome: 1.25 }],
  NIT: [['Leve', 1.2e6], ['Normal', 1.9e6], ['Alta', 3.7e6], ['Máxima', 8.3e6]],
  dif() { return this.DIF[this.v.dif] || this.DIF[1]; },
  carrega() { try { const s = JSON.parse(localStorage.getItem('amazonia-ajustes')) || {}; for (const k in this.v) if (typeof s[k] === 'number' && isFinite(s[k])) this.v[k] = s[k]; } catch (e) { } this.aplica(); },
  guarda() { try { localStorage.setItem('amazonia-ajustes', JSON.stringify(this.v)); } catch (e) { } this.aplica(); },
  aplica() { const v = this.v; Som.volume(v.geral / 100, v.musica / 100, v.efeitos / 100); document.documentElement.style.setProperty('--txt', v.texto / 100); document.body.classList.toggle('txt', v.texto > 100); if (this.nt !== v.nitidez) { this.nt = v.nitidez; resize(); } },
  pinta() {
    const v = this.v, B = (k, n, max = 100, passo = 5) => `<label class="aj"><span>${n}</span><input type="range" data-a="${k}" min="${k === 'texto' ? 100 : 0}" max="${max}" step="${passo}" value="${v[k]}"><b>${v[k]}%</b></label>`;
    $('#ajL').innerHTML = `<div><h3>Som</h3>${B('geral', 'Volume geral')}${B('musica', 'Música')}${B('efeitos', 'Efeitos')}<h3>Imagem</h3>${B('texto', 'Tamanho dos textos', 140)}${B('tremor', 'Tremor da câmera')}${B('clarao', 'Clarões na tela')}<div class="aj"><span>Nitidez</span><button class="b2" data-x="nit">${this.NIT[v.nitidez][0]}</button></div><div class="aj"><span>Efeitos dos chefes</span><button class="b2" data-x="cine">${v.cine ? 'Completos' : 'Leves'}</button></div><div class="aj"><span>Imagem de cinema</span><button class="b2" data-x="len">${v.lente ? 'Ligada' : 'Desligada'}</button></div></div>
      <div><h3>Dificuldade</h3><div class="ajd">${this.DIF.map((d, i) => `<button class="b2 ${i === v.dif ? 'on' : ''}" data-d="${i}">${d.n}</button>`).join('')}</div><p class="ajp">${this.dif().d} Dá para mudar a qualquer hora.</p><h3>Controle</h3><div class="aj"><span>Vibração</span><button class="b2" data-x="vib">${v.vibra ? 'Ligada' : 'Desligada'}</button></div>
      <h3>Teclas</h3><div id="ajT">${Teclas.ACOES.map(([c, n]) => `<button class="b2 ajt" data-k="${c}"><span>${n}</span><kbd>${Teclas.tecla(Teclas.para[c] || c)}</kbd></button>`).join('')}</div><button class="b2" data-x="fab">Voltar às teclas de fábrica</button></div>`;
  },
  abre() { this.de = UI.open; Som.init(); UI.show('ajustes'); this.pinta(); },
  fecha() { Teclas.espera = null; UI.show(this.de === 'pausa' ? 'pausa' : 'opcoes'); },
  toca(e) {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset, v = this.v; if (d.d) { v.dif = +d.d; } else if (d.x === 'nit') v.nitidez = (v.nitidez + 1) % this.NIT.length; else if (d.x === 'cine') { v.cine = v.cine ? 0 : 1; Cine.nv = 3; } else if (d.x === 'len') { v.lente = v.lente ? 0 : 1; Olho.nv = 3; } else if (d.x === 'vib') v.vibra = v.vibra ? 0 : 1; else if (d.x === 'fab') Teclas.fabrica();
    else if (d.k) { const k = b.querySelector('kbd'); for (const q of $$('#ajT .on')) { q.classList.remove('on'); q.querySelector('kbd').textContent = Teclas.tecla(Teclas.para[q.dataset.k] || q.dataset.k); } b.classList.add('on'); k.textContent = 'aperte...'; Teclas.espera = c => { Teclas.espera = null; if (c !== 'Escape') { if (Teclas.FIXAS.includes(c) || /^(Digit|Meta|F\d)/.test(c)) $('#ajAv').textContent = 'Essa tecla já tem uso fixo no jogo. Escolha outra.'; else { Teclas.define(d.k, c); $('#ajAv').textContent = ''; } } this.pinta(); const n = $(`#ajT [data-k="${d.k}"]`); if (n) n.focus(); }; return; }
    this.guarda(); this.pinta();
  }
};
{ const S = document.createElement('section'); S.id = 'ajustes'; S.className = 'tela painel'; S.hidden = true; S.innerHTML = '<div class="cx"><header><h2>Som, imagem e controles</h2><button class="x" data-volta>Voltar</button></header><p id="ajAv" class="ajp" role="status"></p><div id="ajL" class="duas"></div></div>'; $('#opcoes').after(S);
  S.querySelector('.x').onclick = () => Ajustes.fecha(); $('#ajL').addEventListener('click', e => Ajustes.toca(e));
  $('#ajL').addEventListener('input', e => { const i = e.target; if (!i.dataset.a) return; Ajustes.v[i.dataset.a] = +i.value; i.nextElementSibling.textContent = i.value + '%'; Ajustes.guarda(); }); $('#ajL').addEventListener('change', e => { if (e.target.dataset.a === 'efeitos') Som.play('pick'); });
  const novo = (pai, antes) => { const b = document.createElement('button'); b.className = 'ajB'; b.textContent = 'Som, imagem e controles'; b.onclick = () => Ajustes.abre(); pai.insertBefore(b, antes); return b; }; novo($('#opcoes .col'), $('#opcoes .col').firstChild); novo($('#pausa .col'), $('#sair'));
  addEventListener('keydown', e => { if (e.code === 'Escape' && UI.open === 'ajustes') { e.stopImmediatePropagation(); Ajustes.fecha(); } }, true); }
// ---------- o que os ajustes mudam no jogo ----------
{ const h = hurt; hurt = function (d, x, y, ex) { return h(d * Ajustes.dif().dano, x, y, ex); };
  const u = updPlayer; updPlayer = function (dt) { const p = G.p, f = p.fome, s = p.sede; u(dt); const k = Ajustes.dif().fome - 1; if (k && !Tuto.on()) { if (p.fome < f && f - p.fome < 1) p.fome = clamp(p.fome - (f - p.fome) * k, 0, 100); if (p.sede < s && s - p.sede < 1) p.sede = clamp(p.sede - (s - p.sede) * k, 0, 100); } };
  const d = draw; draw = function () { const s = G.shake; G.shake = s * Ajustes.v.tremor / 100; try { d(); } finally { G.shake = s; } }; }
Ajustes.carrega();
