'use strict';
// Ajustes: volumes, dificuldade, tremor, tamanho dos textos, nitidez e troca de teclas
const Ajustes = {
  v: { geral: 100, musica: 100, efeitos: 100, tremor: 100, clarao: 100, texto: 100, cine: 1, lente: 1, nitidez: 1, dif: 1, vibra: 1 },
  // dano: o que o herói recebe. fome: velocidade com que fome e sede caem
  DIF: [{ n: 'Story', d: 'You take half damage, and hunger and thirst drop slowly.', dano: .5, fome: .5 }, { n: 'Adventure', d: 'The game as it was made.', dano: 1, fome: 1 }, { n: 'Legend', d: 'Blows hurt 40% more, and hunger and thirst press harder.', dano: 1.4, fome: 1.25 }],
  NIT: [['Light', 1.2e6], ['Normal', 1.9e6], ['High', 3.7e6], ['Maximum', 8.3e6]],
  dif() { return this.DIF[this.v.dif] || this.DIF[1]; },
  carrega() { try { const s = JSON.parse(localStorage.getItem('amazonia-ajustes')) || {}; for (const k in this.v) if (typeof s[k] === 'number' && isFinite(s[k])) this.v[k] = s[k]; } catch (e) { } this.aplica(); },
  guarda() { try { localStorage.setItem('amazonia-ajustes', JSON.stringify(this.v)); } catch (e) { } this.aplica(); },
  aplica() { const v = this.v; Som.volume(v.geral / 100, v.musica / 100, v.efeitos / 100); document.documentElement.style.setProperty('--txt', v.texto / 100); document.body.classList.toggle('txt', v.texto > 100); if (this.nt !== v.nitidez) { this.nt = v.nitidez; resize(); } },
  pinta() {
    const v = this.v, B = (k, n, max = 100, passo = 5) => `<label class="aj"><span>${n}</span><input type="range" data-a="${k}" min="${k === 'texto' ? 100 : 0}" max="${max}" step="${passo}" value="${v[k]}"><b>${v[k]}%</b></label>`;
    $('#ajL').innerHTML = `<div><h3>Sound</h3>${B('geral', 'Master volume')}${B('musica', 'Music')}${B('efeitos', 'Effects')}<h3>Image</h3>${B('texto', 'Text size', 140)}${B('tremor', 'Camera shake')}${B('clarao', 'Screen flashes')}<div class="aj"><span>Sharpness</span><button class="b2" data-x="nit">${this.NIT[v.nitidez][0]}</button></div><div class="aj"><span>Boss effects</span><button class="b2" data-x="cine">${v.cine ? 'Full' : 'Light'}</button></div><div class="aj"><span>Cinematic image</span><button class="b2" data-x="len">${v.lente ? 'On' : 'Off'}</button></div></div>
      <div><h3>Difficulty</h3><div class="ajd">${this.DIF.map((d, i) => `<button class="b2 ${i === v.dif ? 'on' : ''}" data-d="${i}">${d.n}</button>`).join('')}</div><p class="ajp">${this.dif().d} You can change it anytime.</p><h3>Controller</h3><div class="aj"><span>Vibration</span><button class="b2" data-x="vib">${v.vibra ? 'On' : 'Off'}</button></div>
      <h3>Keys</h3><div id="ajT">${Teclas.ACOES.map(([c, n]) => `<button class="b2 ajt" data-k="${c}"><span>${n}</span><kbd>${Teclas.tecla(Teclas.para[c] || c)}</kbd></button>`).join('')}</div><button class="b2" data-x="fab">Restore default keys</button></div>`;
  },
  abre() { this.de = UI.open; Som.init(); UI.show('ajustes'); this.pinta(); },
  fecha() { Teclas.espera = null; UI.show(this.de === 'pausa' ? 'pausa' : 'opcoes'); },
  toca(e) {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset, v = this.v; if (d.d) { v.dif = +d.d; } else if (d.x === 'nit') v.nitidez = (v.nitidez + 1) % this.NIT.length; else if (d.x === 'cine') { v.cine = v.cine ? 0 : 1; Cine.nv = 3; } else if (d.x === 'len') { v.lente = v.lente ? 0 : 1; Olho.nv = 3; } else if (d.x === 'vib') v.vibra = v.vibra ? 0 : 1; else if (d.x === 'fab') Teclas.fabrica();
    else if (d.k) { const k = b.querySelector('kbd'); for (const q of $$('#ajT .on')) { q.classList.remove('on'); q.querySelector('kbd').textContent = Teclas.tecla(Teclas.para[q.dataset.k] || q.dataset.k); } b.classList.add('on'); k.textContent = 'aperte...'; Teclas.espera = c => { Teclas.espera = null; if (c !== 'Escape') { if (Teclas.FIXAS.includes(c) || /^(Digit|Meta|F\d)/.test(c)) $('#ajAv').textContent = 'That key has a fixed use in the game. Choose another.'; else { Teclas.define(d.k, c); $('#ajAv').textContent = ''; } } this.pinta(); const n = $(`#ajT [data-k="${d.k}"]`); if (n) n.focus(); }; return; }
    this.guarda(); this.pinta();
  }
};
{ const S = document.createElement('section'); S.id = 'ajustes'; S.className = 'tela painel'; S.hidden = true; S.innerHTML = '<div class="cx"><header><h2>Sound, image and controls</h2><button class="x" data-volta>Back</button></header><p id="ajAv" class="ajp" role="status"></p><div id="ajL" class="duas"></div></div>'; $('#opcoes').after(S);
  S.querySelector('.x').onclick = () => Ajustes.fecha(); $('#ajL').addEventListener('click', e => Ajustes.toca(e));
  $('#ajL').addEventListener('input', e => { const i = e.target; if (!i.dataset.a) return; Ajustes.v[i.dataset.a] = +i.value; i.nextElementSibling.textContent = i.value + '%'; Ajustes.guarda(); }); $('#ajL').addEventListener('change', e => { if (e.target.dataset.a === 'efeitos') Som.play('pick'); });
  const novo = (pai, antes) => { const b = document.createElement('button'); b.className = 'ajB'; b.textContent = 'Sound, image and controls'; b.onclick = () => Ajustes.abre(); pai.insertBefore(b, antes); return b; }; novo($('#opcoes .col'), $('#opcoes .col').firstChild); novo($('#pausa .col'), $('#sair'));
  addEventListener('keydown', e => { if (e.code === 'Escape' && UI.open === 'ajustes') { e.stopImmediatePropagation(); Ajustes.fecha(); } }, true); }
// ---------- o que os ajustes mudam no jogo ----------
{ const h = hurt; hurt = function (d, x, y, ex) { return h(d * Ajustes.dif().dano, x, y, ex); };
  const u = updPlayer; updPlayer = function (dt) { const p = G.p, f = p.fome, s = p.sede; u(dt); const k = Ajustes.dif().fome - 1; if (k && !Tuto.on()) { if (p.fome < f && f - p.fome < 1) p.fome = clamp(p.fome - (f - p.fome) * k, 0, 100); if (p.sede < s && s - p.sede < 1) p.sede = clamp(p.sede - (s - p.sede) * k, 0, 100); } };
  const d = draw; draw = function () { const s = G.shake; G.shake = s * Ajustes.v.tremor / 100; try { d(); } finally { G.shake = s; } }; }
Ajustes.carrega();
