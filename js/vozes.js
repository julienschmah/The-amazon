'use strict';
// Narração: a voz lê a frase que está na tela nas cenas e nos filmes. Os arquivos ficam em vozes/<língua>/, e o nome de cada um sai do próprio texto (VOZES diz quantos segundos dura)
const VOZES = { pt: { '11uvxi6': 4.61, '2qdlan': 6.68, '1lassi5': 6.23, 'rt7dy2': 8.28, 'nrmgs7': 4.35, 'uhfe2s': 4.67, '1580eqx': 4.63, 'ojmnki': 6.77, '1iec7v': 5.66, '1ok937': 5.3, 'z25z3o': 4.36, 'e8cjyo': 5.56, '4ka6vk': 6.99, '1fuipv4': 4.52, '1jj8euw': 4.03, '10in662': 5.35, 'ht9e3n': 2.39, '10upif5': 3.18, '1m51trl': 7.08, 'etbjdq': 4.28, 'bzsl8c': 9.08, 'wtyixi': 7.84, 'gk51sk': 8.1, '6qmb5g': 6.46, '1cn6upw': 7.98, '1gs9mal': 5.01, 'xo0bnn': 7.05, 'n228dh': 3.87, 'oc384b': 4.76, 'rxlau4': 5.34, 'te195n': 7.8, 'si1hsr': 4.5, '1akhpja': 4.67, '1csydx5': 5.32, 'kn4vka': 6.47, 'g7t25o': 6.25, '14k2frf': 6.33, '4ydp4d': 6.83, '13gg7dh': 4.6, '9w9fdo': 1, '1s92ww7': 8.07, '1qvz0kf': 3.98, '1c6vf6l': 5.74, '15na6vf': 7.64, 'n63z8v': 7.43, '1i17r91': 5.9, '11r9ofx': 2.99, 'x5x2sc': 6.1, '1b86wu9': 7.82, '1n1f50c': 4.59, '1ldth15': 4.21, '9a8ojh': 5.81, '10tqi9v': 5.61, 'gbnz8y': 5.59, 'nj6bj8': 6.41, 'vj811q': 5.88, '1i3gecs': 5.47, '6l8uhx': 5.49, '1qxcv3j': 1.44, 'wznayi': 1.6, 'bxorvq': 3.41, '12k5c6x': 8.15, 'ncz23j': 3.9, '15wllq4': 3.71 } };
const Voz = {
  lingua: 'pt', a: null, pre: {},
  id(s) { let a = 5381; for (const c of s) a = (a * 33 ^ c.codePointAt(0)) >>> 0; return a.toString(36); },
  dur(s) { const T = VOZES[this.lingua]; return T && s && this.vale() ? T[this.id(s)] || 0 : 0; },
  vale() { return !Som.mute && Ajustes.v.voz > 0 && Ajustes.v.geral > 0; },
  forca() { const v = Ajustes.v; return clamp((v.geral / 100) ** 2 * (v.voz / 100) ** 2, 0, 1); },
  busca(s) { if (!this.dur(s)) return null; const k = this.lingua + '/' + this.id(s); if (!this.pre[k]) { const a = this.pre[k] = new Audio('vozes/' + k + '.mp3'); a.preload = 'auto'; } return this.pre[k]; },
  fala(s, espera = .35) {
    this.para(); const a = this.busca(s); if (!a) return; this.a = a; a.currentTime = 0; a.volume = this.forca(); this.abaixa(true);
    a.onended = () => { if (this.a === a) this.para(); }; this.tm = setTimeout(() => { const p = a.play(); if (p) p.catch(() => { if (this.a === a) this.para(); }); }, espera * 1000);
  },
  para() { clearTimeout(this.tm); const a = this.a; this.a = null; if (a) { a.onended = null; a.pause(); } this.abaixa(false); },
  // a música dá lugar à voz e volta quando ela acaba
  abaixa(s) { if (!Som.mus || !Som.ctx) return; const m = Ajustes.v.musica / 100; Som.mus.gain.setTargetAtTime(m * m * (s ? .5 : 1), Som.ctx.currentTime, .25); }
};
{ // cenas de quadros
  const x = Hist.text, e = Hist.end; Hist.text = function () { x.call(this); Voz.fala(this.sl[this.i][0], this.i ? .3 : .9); const n = this.sl[this.i + 1]; if (n) Voz.busca(n[0]); }; Hist.end = function () { Voz.para(); e.call(this); };
  // filmes de viagem: o quadro espera a frase acabar
  const f = Barco.filme; Barco.filme = function (L, fim) {
    const T = L.map(q => typeof q[1] === 'function' ? q[1]() : q[1]), N = L.map((q, i) => { const d = Voz.dur(T[i]), r = q.slice(); r[0] = Math.max(q[0], d ? d + 1.5 : 0); r[1] = T[i]; r[3] = () => { if (q[3]) q[3](); Voz.fala(T[i], .45); if (T[i + 1]) Voz.busca(T[i + 1]); }; return r; }); Voz.busca(T[0]);
    return f.call(this, N, () => { Voz.para(); fim(); });
  };
  // a queda do avião
  const q = Queda.prox, g = Queda.fim; Queda.prox = function () { q.call(this); if (UI.open !== 'queda') return; const s = this.C[this.i]; if (!s) return; Voz.fala(s[1], .5); for (let i = this.i + 1; i < this.C.length && i < this.i + 3; i++) if (this.C[i][1]) Voz.busca(this.C[i][1]); }; Queda.fim = function () { Voz.para(); g.call(this); };
}
{ // volume próprio nos ajustes
  Ajustes.v.voz = 100; const a = Ajustes.aplica, p = Ajustes.pinta; Ajustes.aplica = function () { a.call(this); if (Voz.a) { Voz.a.volume = Voz.forca(); if (!Voz.vale()) Voz.para(); else Voz.abaixa(true); } };
  Ajustes.pinta = function () { p.call(this); const e = $('#ajL [data-a="efeitos"]'); if (e) e.closest('.aj').insertAdjacentHTML('afterend', `<label class="aj"><span>Narração</span><input type="range" data-a="voz" min="0" max="100" step="5" value="${this.v.voz}"><b>${this.v.voz}%</b></label>`); }; Ajustes.carrega();
  const t = Som.toggle; Som.toggle = function () { const r = t.call(this); if (r) Voz.para(); return r; };
}
