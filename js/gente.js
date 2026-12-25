'use strict';
// Gente: corpo humano articulado e esculpido, usado pelo herói e pelos moradores do Egito e da Grécia.
// Cada parte (coxa, canela, braço, mão, tronco, cabeça) é esculpida uma vez por cor e depois só movida.
const TOM = { // pele: meio, sombra, luz
  heroi: ['#b87a4e', '#8a5232', '#dba274'], escuro: ['#6e4428', '#4a2a18', '#94623e'], bronze: ['#8e5a36', '#643a20', '#b88056'], moreno: ['#a56c42', '#774628', '#cc9264'], oliva: ['#c08e64', '#8e603e', '#e2b88e'], claro: ['#d8a67e', '#a87654', '#f0caa6'], velho: ['#b08262', '#7e563c', '#d2a888']
};
const Gente = {
  S: 4.6,
  p(id, w, h, ax, ay, fn, o) { return Esc.peca('gn_' + id, w, h, ax, ay, fn, Object.assign({ S: this.S, raio: 3, bump: .7, spec: .16, shin: 14, rk: .35, amb: .5, rim: [255, 214, 160] }, o)); },
  // uma parte comprida, presa em (ax, ay) e apontada para (bx, by)
  osso(g, p, ax, ay, bx, by, sx = 1) { Esc.poe(g, p, ax, ay, Math.atan2(by - ay, bx - ax) - Math.PI / 2, sx, 1); },
  // cotovelo ou joelho: devolve a dobra entre dois pontos
  dobra(ax, ay, bx, by, a, b, s) { let d = hyp(bx - ax, by - ay) || .01; const k = clamp(d, Math.abs(a - b) + .1, a + b - .05), q = Math.atan2(by - ay, bx - ax), u = Math.acos(clamp((a * a + k * k - b * b) / (2 * a * k), -1, 1)); return [ax + Math.cos(q + u * s) * a, ay + Math.sin(q + u * s) * a]; },
  coxa(c, w = 1) { return this.p('cx' + c + w, 16, 22, 8, 4, g => Esc.dentro(g, [-4.6 * w, -3, 4.6 * w, -3, 4.7 * w, 4, 3.5 * w, 14, 0, 16, -3.5 * w, 14, -4.7 * w, 4], c[0], g => { limb(g, -1.6, 0, -1, 12, 2.2, c[2]); limb(g, 3.4, 0, 2.4, 13, 1.8, c[1]); })); },
  canela(c, w = 1) { return this.p('cn' + c + w, 14, 20, 7, 3, g => Esc.dentro(g, [-3.2 * w, -2.6, 3.1 * w, -2.6, 2.9 * w, 3, 2.1 * w, 13, 0, 14.5, -2.1 * w, 13, -4.1 * w, 5], c[0], g => { ell(g, .4, .4, 1.9, 1.7, c[2]); limb(g, 1.2, 3, .8, 11, 1.2, c[2]); limb(g, -2.6, 3, -1.6, 10, 1.4, c[1]); })); },
  pe(k, c) {
    return this.p('pe' + k + c, 18, 16, 6, 10, g => {
      if (k === 'bota' || k === 'galocha') { const b = k === 'bota' ? ['#6e4228', '#4a2a18', '#a8743c'] : ['#35493a', '#1f2c23', '#7a9a80']; Esc.dentro(g, [-3.6, -8.6, 3.2, -8.6, 3, -1.8, 6, .2, 9.6, 1.8, 9.8, 4.4, -3.8, 4.4, -3.4, -2], b[0], g => { limb(g, -3, -7.6, 3, -7.6, 1.8, b[2]); for (let i = 0; i < 3; i++) limb(g, .4 + i * 1.2, -4.6 + i * 1.6, 3.4 + i, -5 + i * 1.6, .7, b[2]); }); limb(g, -3, 4.1, 8.8, 4.1, 1.4, '#1c120c'); return; }
      Esc.dentro(g, [-2.8, -3.4, 2, -3.4, 2.9, -.4, 5.8, .8, 8.8, 2, 9, 3.9, -3.2, 3.9, -3.4, 1], c[0], g => { limb(g, 1, -1, 6, 1.6, 1.2, c[2]); for (let i = 0; i < 3; i++) limb(g, 6.4 + i * .9, 2.2 + i * .2, 7 + i * .9, 3.6, .4, c[1]); });
      if (k !== 'nu') { const s = k === 'sandaliab' ? ['#c8862a', '#ffd98a'] : k === 'grevas' ? ['#b87a34', '#ffe0a0'] : ['#7a4a26', '#b98552']; limb(g, -2.8, 4, 8.2, 4, 1.5, s[0]); limb(g, 2.4, -1, 4.6, 3.4, 1.1, s[0]); limb(g, 5.6, 1.4, 4.6, 3.4, 1, s[0]); limb(g, -2.6, -1.8, 2.4, -2.2, 1.2, s[0]); limb(g, -2.2, -2.2, 1.8, -2.6, .5, s[1]); if (k === 'grevas' || k === 'grega') for (let i = 0; i < 2; i++) limb(g, -2.4, -4.6 - i * 2.6, 2.4, -5.4 - i * 2.4, 1, s[0]); }
    });
  },
  braco(c, w = 1) { return this.p('br' + c + w, 14, 17, 7, 4, g => Esc.dentro(g, [-3.2 * w, -3, 3.2 * w, -3, 3.3 * w, 3, 2.3 * w, 9, 0, 11, -2.3 * w, 9, -3.3 * w, 3], c[0], g => { ell(g, -.8, .6, 1.9 * w, 3, c[2]); limb(g, 2.2 * w, 1, 1.6, 8, 1.1, c[1]); })); },
  ante(c, w = 1) { return this.p('an' + c + w, 12, 16, 6, 3, g => Esc.dentro(g, [-2.4 * w, -2, 2.4 * w, -2, 2.6 * w, 2.6, 1.6 * w, 9, 0, 10.6, -1.6 * w, 9, -2.6 * w, 2.6], c[0], g => { limb(g, -.8, 0, -.5, 8, 1.3, c[2]); limb(g, 1.7, 1, 1, 8, .9, c[1]); })); },
  mao(c) { return this.p('ma' + c, 11, 11, 5, 4, g => { Esc.dentro(g, [-2.2, -2.4, 2.2, -2.4, 3, .4, 2.4, 3.8, -1.8, 3.8, -2.8, .4], c[0]); for (let i = 0; i < 3; i++) limb(g, -1.2 + i * 1.3, 1.6, -1.2 + i * 1.3, 3.4, .5, c[1]); limb(g, 2, -1, 3.2, 1.4, 1.3, c[2]); }, { raio: 2 }); },
  // tronco nu, em coordenadas do corpo inteiro (pés em 0)
  TR: { m: [-5, -50.4, 5, -50.4, 10.6, -48.4, 12, -43.6, 9.8, -36, 7.9, -30.4, 8.6, -23.6, -8.4, -23.6, -7.7, -30.4, -9.2, -36, -11.6, -43.6, -10.2, -48.4], f: [-4, -50, 4, -50, 8.2, -48, 9.4, -43.6, 8.4, -39, 6.4, -31.6, 8.8, -23.6, -8.4, -23.6, -6, -31.6, -7.4, -39, -8.8, -43.6, -7.8, -48] },
  tronco(id, sx, c, fn) {
    return this.p('tr' + id + sx + c, 34, 40, 17, 56, (g, R) => { limb(g, .4, -47, .8, -53, 6.2, c[1]); Esc.dentro(g, this.TR[sx], c[0], g => {
      if (sx === 'm') { ell(g, -4.6, -43.4, 5.4, 3.8, c[2]); ell(g, 5.4, -43.4, 4.8, 3.6, c[2]); curve(g, [-10, -40.6, -4.4, -37.6, .6, -40.6], 1.2, c[1]); curve(g, [.8, -40.6, 5.6, -37.8, 10, -41], 1.2, c[1]); limb(g, .8, -45, .8, -27, .9, c[1]); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) ell(g, .8 + s * 2.6, -35.2 + i * 3.4, 2.1, 1.4, c[2]); limb(g, -8, -36, -5.4, -28, 1.2, c[1]); limb(g, 8.6, -36, 6.6, -28, 1.4, c[1]); curve(g, [-6, -48.6, -2, -47.4, .6, -48.4], .8, c[1]); curve(g, [1.6, -48.4, 5, -47.4, 8, -48.6], .8, c[1]); }
      if (fn) fn(g, R);
    }); }, { raio: 4.4, bump: .8 });
  },
  // cabeça de três quartos, olhando para a direita, com centro em (0, 0)
  cabeca(o) {
    const c = TOM[o.pele] || TOM.heroi, H = o.cor || '#1e1412', L = o.corL || '#4a3226', k = o.cab || 'curto', f = o.fem ? 1 : 0;
    return this.p('cb' + [o.pele, H, k, o.barba, f, o.olho, o.kohl, o.tinta].join(), 34, 40, 17, 20, (g, R) => {
      const fio = (P, n, a, l = 4) => Esc.pelos(g, R, P, n, l, a, [H, H, L], .7);
      if (k === 'longo') { const P = [-6, -8, -10, -2, -10.6, 7, -9, 14, -3, 13, -2, 2]; Esc.dentro(g, P, H); fio(P, 70, () => 1.7, 6); }
      if (k === 'peruca') { const P = [-8, -7, -11, 0, -10.6, 11, -3, 11.6, -2.4, -2]; Esc.dentro(g, P, H); for (let i = 0; i < 5; i++) limb(g, -9.4 + i * 1.6, -4, -9.8 + i * 1.7, 10.4, .6, L); }
      if (k === 'coque') { ell(g, -9, -3.4, 4.4, 4.6, H); fio([-13, -7, -5, -8, -5, 1, -13, 1], 26, () => 2.4, 3); }
      Esc.dentro(g, f ? [-6, -6, 0, -9, 6, -7.4, 7.7, -2.4, 7.4, 2, 5.8, 5.8, 3, 8.2, .4, 7.8, -3.6, 4.6, -6.2, 1] : [-6.6, -6, 0, -9, 6.4, -7.4, 8, -2.4, 8, 2.2, 6.8, 6.2, 3.4, 9, -.2, 8.6, -4.2, 5.4, -6.6, 1], c[0], g => { ell(g, 1.4, -4.2, 5, 2.6, c[2]); ell(g, 5.6, 2.8, 2, 1.5, c[2]); ell(g, -.6, 3, 2.6, 1.7, c[2]); curve(g, [-4.6, 4, -1, 8, 4, 8.6], 1.6, c[1]); });
      ell(g, -4.6, .8, 1.7, 2.4, c[0]); curve(g, [-5, -.4, -3.6, .4, -4.8, 2], .6, c[1]);
      // olhos, sobrancelha, nariz e boca
      for (const [x, w] of [[1.5, 1.8], [6, 1.45]]) { ell(g, x, -.5, w + .35, 1.35, c[1]); ell(g, x, -.35, w, 1.1, '#fbf4ea'); ell(g, x + .35, -.35, .98, 1.08, o.olho || '#3a2012'); ell(g, x + .4, -.3, .5, .6, '#0c0706'); ell(g, x + .05, -.75, .34, .3, '#fff'); curve(g, [x - w - .2, -.5, x, -1.9, x + w + .2, -.6], .62, '#1a0e0a'); if (o.kohl) { limb(g, x - w - 1.7, .1, x - w, -.2, .7, '#120a0c'); curve(g, [x - w, .4, x, 1.2, x + w, .3], .55, '#120a0c'); } curve(g, [x - w - .3, -2.7, x - .1, f ? -4 : -3.6, x + w + .2, -2.9], f ? .6 : 1, o.velho ? '#c8c0b4' : H); }
      curve(g, [4.2, -1.6, 5.5, 1.4, 5.3, 2.5], .75, c[1]); curve(g, [3.6, 2.8, 4.8, 3.6, 5.8, 2.7], .6, c[1]); limb(g, 4.3, -1, 4.6, 1.6, .7, c[2]);
      if (f) { lis(g, [1.8, 5.1, 3.4, 4.5, 4.2, 4.8, 5, 4.5, 6.2, 5.1, 4, 6.3], '#a84a44'); } else { curve(g, [1.9, 5.2, 4, 5.7, 6.2, 5], .75, '#6a2e22'); curve(g, [2.8, 6.4, 4, 6.8, 5.2, 6.3], .5, c[1]); }
      if (o.tinta) { limb(g, -.6, 2.2, 2.6, 2.7, .9, '#b8281c'); limb(g, 6.2, 2.6, 7.4, 2.2, .9, '#b8281c'); limb(g, -.2, 3.5, 2.2, 3.8, .55, '#b8281c'); }
      if (o.velho) { curve(g, [-1.6, 1.4, -.6, 2.2, 1, 2], .4, c[1]); curve(g, [.6, 3.2, 1, 4.6, .4, 5.8], .45, c[1]); }
      if (o.barba) { const P = o.barba > 1 ? [-5, 2, -3.4, 4.4, .6, 4, 2.6, 3.9, 6.4, 3.9, 7.4, 3, 7, 8, 4, 14.4, .4, 13, -3.4, 8] : [-5.2, 1.6, -3.4, 4.4, .6, 4.2, 2.4, 3.9, 6.6, 3.9, 7.6, 2.6, 7, 7.2, 3.4, 10, -.4, 9.2, -4.4, 5.8]; Esc.dentro(g, P, H); fio(P, o.barba > 1 ? 80 : 46, () => 1.4, 3); limb(g, 2.6, 5.6, 5.4, 5.5, .8, '#8a4236'); }
      // cabelo por cima
      if (k === 'careca') { curve(g, [-4, -7, 0, -9.6, 4, -7.6], 1.2, c[2]); if (o.velho) for (let i = 0; i < 7; i++) limb(g, -6.4, -2 + i, -7.6, -1 + i, 1, '#d8d0c4'); return; }
      if (k === 'crianca') { limb(g, -5, -3, -8, 7, 2.8, H); limb(g, -5, 1, -7, 4, 3, '#e2aa36'); curve(g, [-4, -7, 0, -9.6, 4, -7.6], 1.2, c[2]); return; }
      const P = k === 'peruca' ? [-8, 2, -9, -7, -3, -11.6, 4, -11, 8.4, -7, 8.6, -3.6, 4, -4.4, -2.4, -4, -3.4, 4, -8, 6] : k === 'cacho' ? [-6.6, 3, -9, -4, -6.4, -10, 0, -12, 6.4, -10, 8.8, -4.4, 6.4, -4.8, 3, -6, -1.6, -4.8, -3.6, -.8, -4.4, 3] : [-6, 3.6, -9, -3, -7, -9.6, 0, -12, 6.6, -10, 8.8, -4.4, 6.2, -6, 3, -6.2, -1.4, -5.4, -3.2, -2, -4, 2];
      Esc.dentro(g, P, H); if (k === 'cacho') for (let i = 0; i < 20; i++) { const a = Math.PI * (.86 + i % 10 / 9 * 1.18), r = i < 10 ? 8.6 : 6, x = Math.cos(a) * r, y = -3 + Math.sin(a) * r * .86; ell(g, x, y, 2.1, 1.9, H); g.strokeStyle = L; g.lineWidth = .5; g.beginPath(); g.arc(x, y, 1.1, i, i + 4); g.stroke(); }
      else if (k === 'peruca') { for (let i = 0; i < 9; i++) curve(g, [-1, -11, -6 + i * 1.7, -8, -7 + i * 1.9, -4], .5, L); limb(g, -8, -5.4, 8.2, -5, 1.2, o.faixa || '#e2aa36'); }
      else { fio(P, 90, (x, y) => k === 'curto' ? 2.6 - x * .06 : 2.9 - x * .1, 4); if (k === 'curto') for (let i = 0; i < 6; i++) curve(g, [-2 + i * 1.7, -9, 1 + i * 1.5, -8, 2 + i * 1.35, -4.4 - (i % 2)], 1.1, i % 2 ? L : H); if (k === 'coque') limb(g, -6.8, -4.6, 5, -9.4, 1.2, o.faixa || '#d8b04a'); }
    }, { raio: 3.4, bump: .55, spec: .14 });
  },
  // saia, saiote, quíton: o pano segue as pernas. c = [meio, sombra, luz]
  saia(g, y0, w0, y1, w1, a, b, c, o = {}) {
    const e = Math.min(a, b), d = Math.max(a, b), L = Math.min(-w1, e - 4.4), D = Math.max(w1, d + 4.4), q = g.createLinearGradient(L, 0, D, 0); q.addColorStop(0, c[0]); q.addColorStop(.3, c[2]); q.addColorStop(.62, c[0]); q.addColorStop(1, c[1]);
    const via = () => { g.beginPath(); g.moveTo(-w0, y0); g.quadraticCurveTo(-w0 - 1, (y0 + y1) / 2, L, y1); g.quadraticCurveTo((L + D) / 2, y1 + 3, D, y1 - .4); g.quadraticCurveTo(w0 + 1, (y0 + y1) / 2, w0, y0); g.closePath(); };
    via(); g.fillStyle = q; g.fill(); g.save(); via(); g.clip(); const n = o.n || 6; for (let i = 0; i <= n; i++) { const u = i / n, x0 = lerp(-w0, w0, u), x1 = lerp(L, D, u); curve(g, [x0, y0, (x0 + x1) / 2 + (u - .5) * 2, (y0 + y1) / 2, x1, y1 + 3], i % 2 ? .7 : 1.1, i % 2 ? c[2] : c[1]); }
    if (o.barra) { curve(g, [L - 1, y1 - 1.6, (L + D) / 2, y1 + 1.5, D + 1, y1 - 2], 2, o.barra); if (o.grega) for (let i = 0; i < 9; i++) { const x = lerp(L, D, (i + .5) / 9), y = y1 - 1.4 + Math.sin((i + .5) / 9 * Math.PI) * 1.4; g.fillStyle = o.grega; g.fillRect(x - .5, y - 1, 1, 1.8); } }
    const s = g.createLinearGradient(0, y0, 0, y0 + 6); s.addColorStop(0, 'rgba(30,14,6,.34)'); s.addColorStop(1, 'rgba(30,14,6,0)'); g.fillStyle = s; g.fillRect(-20, y0, 40, 6); g.restore();
  },
  // desenha a pessoa. a posição de cada mão vem em maoF e maoT; sem elas, os braços balançam
  pinta(g, o) {
    const c = TOM[o.pele] || TOM.heroi, t = o.t || 0, mv = o.mv ? 1 : 0, an = o.an || 0, s = mv ? Math.sin(an) : 0, sx = o.fem ? 'f' : 'm', W = o.fem ? .86 : 1, resp = mv ? 0 : Math.sin(t * 2.1) * .5, b = 4 + (mv ? Math.abs(Math.cos(an)) * 2 - .6 : 0), gir = mv ? .05 + Math.sin(an) * .025 : (o.inc || 0);
    const pas = [[s * 9.4, Math.max(0, Math.cos(an)) * 5.4 * mv], [-s * 9.4, Math.max(0, -Math.cos(an)) * 5.4 * mv]], qy = -25 - b, cal = o.calca, cc = cal || c;
    const J = pas.map(([x, up], i) => { const hx = i ? 3 : -2.6, fx = hx * .9 + x + (mv ? 0 : i ? 1.6 : -1.4), fy = -4 - up, [kx, ky] = this.dobra(hx, qy, fx, fy, 13, 12.8, -1); return { hx, fx, fy, kx, ky, r: up * .07 * (x > 0 ? -.4 : 1) }; });
    const perna = (j, tras) => { this.osso(g, this.coxa(cc, cal ? 1.12 : W), j.hx, qy, j.kx, j.ky); this.osso(g, this.canela(c, W), j.kx, j.ky, j.fx, j.fy); if (cal) { const q = Math.atan2(j.fy - j.ky, j.fx - j.kx) - Math.PI / 2; Esc.poe(g, this.p('barra' + cal, 13, 8, 6.5, 3, g => { Esc.dentro(g, [-5, -2.4, 5, -2.4, 5, 2.8, -5, 2.8], cal[0]); limb(g, -4, 2, 4, 2, 1, cal[2]); }), j.kx, j.ky, q); } if (o.greva) Esc.poe(g, this.p('greva', 12, 16, 6, 3, g => { Esc.dentro(g, [-3.4, -3, 3.8, -3.4, 3.6, 4, 2.6, 11, -2.4, 11, -4, 4], '#c8862a', g => { limb(g, 1, -2, .6, 10, 1.4, '#ffe6a8'); }); }, { spec: .8 }), j.kx, j.ky, Math.atan2(j.fy - j.ky, j.fx - j.kx) - Math.PI / 2); Esc.poe(g, this.pe(o.pe || 'nu', c), j.fx, j.fy, j.r); if (tras) { g.save(); g.globalCompositeOperation = 'source-over'; limb(g, j.hx, qy + 3, j.kx, j.ky, 7, 'rgba(20,10,20,.2)'); limb(g, j.kx, j.ky, j.fx, j.fy, 4.4, 'rgba(20,10,20,.2)'); g.restore(); } };
    const ombro = i => [i ? 7.6 * W : -7.8 * W, -46.2 - b + resp * .6];
    const braco = i => { // 0 = de trás, 1 = da frente
      const [ax, ay] = i ? [-7.6 * W, -46 - b + resp * .6] : [7.4 * W, -46 - b + resp * .6], h = (i ? o.maoF : o.maoT) || [ax + (i ? 0 : 1.4) + (i ? -s : s) * 8.4 + (i ? -1.4 : 1), ay + 19 - Math.abs(s) * 2.4], d = i ? (o.cotF || 1) : (o.cotT || 1), [ex, ey] = this.dobra(ax, ay, h[0], h[1], 9.6, 9.4, d), q = Math.atan2(h[1] - ey, h[0] - ex), mc = o.manga; this.osso(g, this.braco(mc || c, mc ? 1.16 : W), ax, ay, ex, ey); const wx = ex + Math.cos(q) * Math.min(9.6, hyp(h[0] - ex, h[1] - ey)), wy = ey + Math.sin(q) * Math.min(9.6, hyp(h[0] - ex, h[1] - ey)); this.osso(g, this.ante(o.mangaL ? mc : c, W), ex, ey, wx, wy); if (o.bracel) { const u = .62; limb(g, lerp(ex, wx, u) - Math.sin(q) * 1.9, lerp(ey, wy, u) + Math.cos(q) * 1.9, lerp(ex, wx, u) + Math.sin(q) * 1.9, lerp(ey, wy, u) - Math.cos(q) * 1.9, 2.2, o.bracel); } Esc.poe(g, this.mao(c), wx, wy, q - Math.PI / 2); if (o.ombreira) o.ombreira(g, ax, ay, i); };
    this.braco2 = braco; g.save(); if (o.tras) o.tras(g, b, J); if (!o.semPe) { perna(J[1], 1); }
    g.save(); g.translate(0, qy); g.rotate(gir); g.translate(0, -qy); braco(0); g.restore();
    if (!o.semPe) perna(J[0]); const xk = j => j.kx * .6 + j.fx * .4;
    g.save(); g.translate(0, qy); g.rotate(gir); g.translate(0, -qy); Esc.poe(g, this.tronco(o.roupa || 'nu', sx, c, o.veste), 0, -b + resp * .3); g.restore();
    if (!o.semPe && o.saia) { const l = o.saia, y1 = -l.h, j = l.h > 9 ? J.map(j => lerp(j.hx, j.kx, clamp((29 - l.h) / 13, 0, 1))) : J.map(xk); this.saia(g, qy - 4, (l.w0 || 8) * W, y1 - (b - 4) * .4, l.w || 9, j[0], j[1], l.c, l); }
    g.save(); g.translate(0, qy); g.rotate(gir); g.translate(0, -qy); if (o.cinto) o.cinto(g, -b); if (o.meio) o.meio(g, -b + resp * .3); const hy = -58.6 - b + resp * .8; g.save(); g.translate(.8, hy); if (o.olhaY) g.rotate(o.olhaY); Esc.poe(g, this.cabeca(o), 0, 0); if (((t + (o.fase || 1)) % 4.2) < .13) for (const x of [1.5, 6]) { ell(g, x, -.4, 2.1, 1.5, c[0]); limb(g, x - 1.5, .1, x + 1.5, .1, .6, '#2a160e'); } if (o.chapeu) { g.save(); g.translate(-.8, 43.9); g.scale(.86, .86); o.chapeu(g); g.restore(); } g.restore(); if (o.frente) o.frente(g, -b); if (!o.semBraco) braco(1); g.restore(); g.restore(); return b;
  }
};
