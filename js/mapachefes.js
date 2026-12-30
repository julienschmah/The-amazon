'use strict';
// Chefões derrotados no mapa: selo verde no lugar de cada um, lista embaixo e nomes que não ficam um em cima do outro.
// Só entra na conta quem já aparece no mapa ou já foi vencido, então os chefes secretos continuam secretos
const Vencidos = {
  desenha: false, vivos: 0, COR: '#8df0a0',
  // [chave, lugar, nome, ícone, marca do mapa que o selo substitui]
  todos() {
    const P = World.places, L = [], b = (k, o, ic, m) => L.push({ k, o, ic: ic || PREMIO[k], m: m || k, n: (LEGENDS[k] || ANIMALS[k]).n.split(',')[0], ok: has(k) });
    const feras = (F, S) => F.forEach(([k, , , ic], i) => L.push({ k, o: P[k], ic, m: 'ob' + i, n: ANIMALS[k].n.split(',')[0], ok: S.livreM(i) }));
    switch (World.map) {
      case 'mata': LORD.forEach(k => b(k, P[k], 'muiraquita')); b('boiuna', P.altar, 'muiraquita'); EXTRAS.forEach(k => b(k, P[k], 'caveira')); b('comandante', G.nave, 'naveic', 'nave'); b('teju', P.queda2 && { x: P.queda2.x, y: P.queda2.y - 90 }, 0, 'ag'); break;
      case 'gruta': b('teju', P.arena, 0, 'arena'); break;
      case 'rata': for (const k of ['barao', 'itaguacu', 'arata']) b(k, P[k]); break;
      case 'egito': [...DEUSES, 'cleopatra'].forEach(k => b(k, P[k])); b('ammit', P.portap, 0, 'tumba'); break;
      case 'tumba': b('ammit', P.rei, 0, 'rei'); break;
      case 'grecia': feras(FERAG, Grecia); [...OLIMPO, 'cronos'].forEach(k => b(k, P[k])); break;
      case 'submundo': SUBT.forEach(k => b(k, P[k])); break;
      case 'norte': feras(FERAN, Norte); [...ASES, 'surtur'].forEach(k => b(k, P[k])); break;
      case 'piratas': feras(FERAP, Pirata); [...PIRAS, 'jones'].forEach(k => b(k, P[k])); break;
    }
    return L;
  },
  selo(q, x, y, ic) {
    ell(q, x, y, 21, 21, '#07140c'); ell(q, x, y, 18.5, 18.5, '#1f6b3c'); ell(q, x, y, 15.5, 15.5, '#10301d'); if (ic) q.drawImage(iconImg(ic), x - 13, y - 13, 26, 26);
    ell(q, x + 14, y + 12, 11, 11, '#07140c'); ell(q, x + 14, y + 12, 9, 9, '#3fdc78'); q.save(); q.lineCap = q.lineJoin = 'round'; q.strokeStyle = '#06210f'; q.lineWidth = 3.4; q.beginPath(); q.moveTo(x + 9.5, y + 12.5); q.lineTo(x + 13, y + 16); q.lineTo(x + 19, y + 8.5); q.stroke(); q.restore();
  },
  // cada nome procura um canto livre em volta do seu ponto; objetivo e chefes escolhem primeiro
  nomes(q, L, icones) {
    const postos = [], area = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
    L.sort((a, b) => a.p - b.p); for (const t of L) {
      q.font = 'bold ' + t.z + 'px "Trebuchet MS",sans-serif'; const w = q.measureText(t.s).width / 2 + 3, h = t.z; let m = null, mv = 1e9;
      const lado = w + 26, C = [[0, 0], [0, 48], [lado, 24], [-lado, 24], [lado, 6], [-lado, 6], [lado, 42], [-lado, 42], [0, -18], [0, 66], [0, -36], [0, 84]];
      for (let i = 0; i < C.length; i++) { const x = clamp(t.x + C[i][0], w + 4, 896 - w), y = clamp(t.y + C[i][1], h + 4, 890), r = [x - w, y - h, x + w, y + 5]; let v = i * 12; for (const o of postos) v += area(r, o) * 3; for (const o of icones) v += area(r, o); if (v < mv) { mv = v; m = [x, y, r]; } if (!v) break; }
      postos.push(m[2]); text1(q, t.s, m[0], m[1], t.c, t.z);
    }
  },
  lista(L) {
    const E = $('#mapVenc'), V = L.filter(b => b.ok), n = V.length, t = Math.max(n, this.vivos + n), s = !t ? '' : t === 1 && n ? 'Chefão derrotado: ' : 'Chefões derrotados: ' + n + ' de ' + t + (n ? '. ' : '.');
    const nomes = V.map(b => b.n).join(', '); if (E._s === s + nomes) return; E._s = s + nomes; E.hidden = !s; E.textContent = ''; const b = document.createElement('b'); b.textContent = s; E.append(b, nomes);
  }
};
{ const m = UI.marks; UI.marks = function () {
  const a = m.call(this), L = Vencidos.todos(), ok = new Map(L.filter(b => b.ok && b.o).map(b => [b.m, b]));
  if (Vencidos.desenha) { const tem = new Set(a.map(q => q[0])); Vencidos.vivos = L.filter(b => !b.ok && b.k !== 'teju' && b.k !== 'ammit' && tem.has(b.m)).length; return a.filter(q => !ok.has(q[0])); }
  for (const q of a) if (ok.has(q[0])) { if (q[2]) q[2] = Vencidos.COR; ok.delete(q[0]); } for (const b of ok.values()) a.push([b.k, b.o, Vencidos.COR, b.n]); return a;
};
const mp = UI.map; UI.map = function () {
  const q = $('#mapao').getContext('2d'), z = 900 / WS, V = Vencidos, T0 = text1, N = [], L = V.todos(), I = []; let M = [];
  const mk = this.marks; this.marks = function () { return M = mk.call(this); }; V.desenha = true;
  text1 = function (g, s, x, y, c, t = 14) { if (g !== q) return T0(g, s, x, y, c, t); if (s) N.push({ s, x, y, c, z: t, p: c === '#ffd447' ? 0 : s === 'Lembrança' ? 3 : 2 }); };
  try { mp.call(this); } finally { text1 = T0; this.marks = mk; V.desenha = false; }
  const chefes = new Set(L.map(b => b.m)); for (const [k, o, col, nm] of M) { const x = o.x * z, y = o.y * z, r = col ? 10 : 18; I.push([x - r, y - r, x + r, y + r]); if (chefes.has(k)) for (const t of N) if (t.s === nm && t.p) t.p = 1; }
  for (const b of L) if (b.ok && b.o) { const x = b.o.x * z, y = b.o.y * z; V.selo(q, x, y, b.ic); I.push([x - 21, y - 21, x + 25, y + 23]); N.push({ s: b.n, x, y: y - 26, c: V.COR, z: 17, p: 1 }); }
  V.nomes(q, N, I); const g = $('.leg'), s = g.textContent.replace(/ ?Verde: (?:fera|assombração) vencida\./, '').replace(/Roxo: [^.]*\./, 'Selo verde: chefão derrotado.'); if (s !== g.textContent) g.textContent = s; V.lista(L);
  const p = G.p; q.save(); q.translate(p.x * z, p.y * z); q.rotate(p.aim); poly(q, [18, 0, -12, -11, -6, 0, -12, 11], '#fff'); q.restore();
}; }
