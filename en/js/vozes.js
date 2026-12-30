'use strict';
// Narração: a voz lê a frase que está na tela nas cenas e nos filmes. Os arquivos ficam em vozes/<língua>/, e o nome de cada um sai do próprio texto (VOZES diz quantos segundos dura)
const VOZES = { pt: { '9jelp5': 6.04, '63zw11': 7.23, 'p3r661': 7.18, 'tq8jwd': 5.41, '1q9tg2x': 7.7, '9pualh': 5.69, '5k7v6n': 5.63, 'hirouj': 5.25, '1brb3yr': 6.94, '1c2200o': 4.62, 'nlvp8f': 5.68, 'jku20f': 7.42, '18f0bys': 6.25, '11uvxi6': 4.61, '2qdlan': 6.68, '1lassi5': 6.23, 'rt7dy2': 8.28, 'nrmgs7': 4.35, 'uhfe2s': 4.67, '1580eqx': 4.63, 'ojmnki': 6.77, '1iec7v': 5.66, '1ok937': 5.3, 'z25z3o': 4.36, 'e8cjyo': 5.56, '4ka6vk': 6.99, '1fuipv4': 4.52, '1jj8euw': 4.03, '10in662': 5.35, 'ht9e3n': 2.39, '10upif5': 3.18, '1m51trl': 7.08, 'etbjdq': 4.28, 'bzsl8c': 9.08, 'wtyixi': 7.84, 'gk51sk': 8.1, '6qmb5g': 6.46, '1cn6upw': 7.98, '1gs9mal': 5.01, 'xo0bnn': 7.05, 'n228dh': 3.87, 'oc384b': 4.76, 'rxlau4': 5.34, 'te195n': 7.8, 'si1hsr': 4.5, '1akhpja': 4.67, '1csydx5': 5.32, 'kn4vka': 6.47, 'g7t25o': 6.25, '14k2frf': 6.33, '4ydp4d': 6.83, '13gg7dh': 4.6, '9w9fdo': 1, '1s92ww7': 8.07, '1qvz0kf': 3.98, '1c6vf6l': 5.74, '15na6vf': 7.64, 'n63z8v': 7.43, '1i17r91': 5.9, '11r9ofx': 2.99, 'x5x2sc': 6.1, '1b86wu9': 7.82, '1n1f50c': 4.59, '1ldth15': 4.21, '9a8ojh': 5.81, '10tqi9v': 5.61, 'gbnz8y': 5.59, 'nj6bj8': 6.41, 'vj811q': 5.88, '1i3gecs': 5.47, '6l8uhx': 5.49, '1qxcv3j': 1.44, 'wznayi': 1.6, 'bxorvq': 3.41, '12k5c6x': 8.15, 'ncz23j': 3.9, '15wllq4': 3.71 }, en: { '1s6cuxc': 6.11, '4d6z53': 7.9, '1v1aczg': 7.57, '1l3vpqo': 5.69, '15beoyo': 6.64, 'ldgkso': 5.95, 'jl9717': 6.66, 'mvvz2k': 4.92, '1frbbeb': 8.15, '1qjl902': 5.78, '5s1bf4': 6.25, '10ylkzf': 8.35, '19a6q6o': 5.91, 'lrywex': 7.79, 'y7zh8q': 5.03, '1ht6tio': 0.8, 'f555r6': 9.2, 'w0bk43': 4.71, 'bn1bbh': 3.1, '17t18dj': 6.53, 'viuwiv': 8.57, 'z2n7zv': 4.67, '1lcoa76': 4.71, '1m5pazr': 5.59, '1viod5w': 6.86, 'e97uml': 5.99, '1i5869f': 7.06, '1mshlya': 5.81, '1899oxb': 4.89, '1oanivs': 5.68, 'j1yh1k': 9.05, '6ywlqj': 6.14, '1dsg6nm': 7.69, '1v66qke': 1.32, '2lwn9y': 1.3, '1s2rgek': 2.36, 'p9h4fc': 8.22, '7rcs2h': 2.91, '1jki1oy': 3.77, 'pz5gh6': 3.83, 'oi8mam': 4.85, 'qudd8o': 7.21, '119n5yb': 5.24, 's7fjla': 5.29, 'c1leu6': 5.18, 'hoh14k': 4.91, '5045g5': 6.54, '1x9tkys': 4.25, '1gq9hqz': 3.97, 'jq7b4q': 5.01, 'oxg4m1': 7.77, '1khwoj1': 8.47, 'y1hku7': 10.74, '192l5s0': 1.76, 'pglapo': 3.24, 'em05hx': 7.47, '1pnygen': 4.53, '1xwn9md': 5.25, '1w6v3gi': 6.95, '1vvcnxw': 3.69, '1e7r5r3': 4.8, '1vzujxa': 4.95, '18cfhsh': 6.82, 'fk4zmy': 4.83, 'jlfuu2': 5.22, '1eo6l5u': 5.68, 'n5nm5b': 6.02, '1wqirgq': 6.44, 'ulvrcq': 6.06, 'r77xcj': 5.6, '19ekowb': 7.17, '1ce27xd': 6.43, '1phoqjm': 7.87 } };
const Voz = {
  lingua: Lingua.en && VOZES.en ? 'en' : 'pt', a: null, pre: {},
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
  Ajustes.pinta = function () { p.call(this); const e = $('#ajL [data-a="efeitos"]'); if (e) e.closest('.aj').insertAdjacentHTML('afterend', `<label class="aj"><span>Narration</span><input type="range" data-a="voz" min="0" max="100" step="5" value="${this.v.voz}"><b>${this.v.voz}%</b></label>`); }; Ajustes.carrega();
  const t = Som.toggle; Som.toggle = function () { const r = t.call(this); if (r) Voz.para(); return r; };
}
