'use strict';
// Rosto de perto: nas cenas a câmera chega junto, então cabeça, braços e pernas são pintados com o triplo da nitidez, pele macia e olhos vivos.
// As medidas são as mesmas de gente.js; só vale enquanto Gente.fino está ligado
{
  const G0 = { p: Gente.p, cabeca: Gente.cabeca };
  // amacia a pintura por dentro, sem borrar o contorno
  const macia = (g, k, d = 7) => { const c = g.canvas, m = mkCanvas(c.width / d, c.height / d), q = m.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, m.width, m.height); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = k; g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, c.width, c.height); g.restore(); };
  Gente.p = function (id, w, h, ax, ay, fn, o) {
    if (!this.fino) return G0.p.call(this, id, w, h, ax, ay, fn, o); const t = id.slice(0, 2), k = { cx: .8, cn: .75, br: .8, an: .75, ma: .35, tr: .3 }[t] || 0;
    return G0.p.call(this, 'F' + id, w, h, ax, ay, k ? (g, R) => { fn(g, R); macia(g, k, 9); } : fn, Object.assign({}, o, { S: 9, bump: k ? .2 : .32, spec: t === 'tr' ? .06 : .1, rk: .4 }));
  };
  const rg = (g, x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r), v = corU(c).map(z => z * 255 | 0).join(); q.addColorStop(0, 'rgba(' + v + ',' + a + ')'); q.addColorStop(1, 'rgba(' + v + ',0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  Gente.cabeca = function (o) {
    const k = o.cab || 'curto'; if (!this.fino || !['curto', 'longo', 'coque'].includes(k) || o.barba) return G0.cabeca.call(this, o);
    const c = TOM[o.pele] || TOM.heroi, H = o.cor || '#1e1412', L = o.corL || '#4a3226', f = o.fem, id = 'gnR' + [o.pele, H, k, f, o.velho, o.tinta, o.olho, o.riso || 0].join();
    return Esc.peca(id, 36, 42, 18, 21, (g, R) => {
      const mecha = (n, P) => { for (let i = 0; i < n; i++) { const q = P(i / (n - 1), R); g.globalAlpha = .55 + R() * .45; curve(g, q, .28 + R() * .42, [H, H, L, claroC(L, 1.35), claroC(H, .6)][R() * 5 | 0]); } g.globalAlpha = 1; };
      if (k === 'longo') { Esc.dentro(g, [-5, -8, -10, -3, -11, 6, -10, 15, -3, 15, -1, 3], claroC(H, .8)); mecha(70, u => [-4 - u * 4, -8 + u * 3, -8 - u * 4 + R(), 3, -3 - u * 7, 13 + R() * 3]); }
      if (k === 'coque') { Esc.dentro(g, [-13.4, -5, -12, -10, -6, -10, -4, -4, -6, 1, -12, 1], claroC(H, .85)); mecha(34, u => [-5, -8 + u * 7, -10 - u * 2, -10 + u * 11, -12.6, -5 + u * 4]); }
      // pescoço, orelha e rosto
      Esc.dentro(g, [-4, 3, 2.4, 6, 2.8, 12, -4.4, 12], c[1]);
      const F = f ? [-6.4, -6, 0, -9.4, 6.2, -7.6, 7.3, -2.6, 7, 1.6, 5.8, 5.2, 3.2, 8.3, 1, 7.9, -3.2, 4.8, -6.2, .8] : [-6.6, -6, 0, -9.4, 6.4, -7.6, 7.7, -2.6, 7.6, 2.2, 6.6, 6.2, 3.8, 9, .4, 8.8, -3.8, 5.6, -6.6, 1];
      Esc.dentro(g, F, c[0], g => { rg(g, 2.4, -4.6, 7.5, c[2], .85); rg(g, 1.4, 3, 4, c[2], .5); rg(g, 6.6, 2.2, 2.6, c[2], .55); rg(g, -5.4, 4, 7, c[1], .95); rg(g, 3, 10, 5, c[1], .9); rg(g, 1.6, 2.7, 2.8, '#d8604a', f ? .34 : .18); rg(g, 7, 2.4, 1.8, '#d8604a', f ? .3 : .16); rg(g, 1.4, -1.2, 2.7, c[1], .55); rg(g, 6.2, -1.1, 2, c[1], .55); rg(g, -3, -8, 6, c[1], .7); });
      ell(g, -4.9, .9, 1.7, 2.5, c[0]); rg(g, -4.7, 1.1, 1.8, c[1], .9); curve(g, [-5.9, -.4, -5, -1.9, -3.9, -.4], .34, c[2]); if (f) { ell(g, -4.9, 4.4, .7, .9, '#ffd98a'); ell(g, -5.1, 4.1, .22, .25, '#fff'); }
      // olhos: branco com sombra da pálpebra, íris com luz, cílios
      for (const [x, w, q] of [[1.5, 1.95, 1], [6, 1.5, .86]]) {
        const y = -.4, a = o.velho ? .82 : 1; g.save(); g.beginPath(); g.moveTo(x - w, y + .15); g.quadraticCurveTo(x - .1, y - 2.05 * a, x + w, y - .15); g.quadraticCurveTo(x + .2, y + 1.5 * a, x - w, y + .15); g.closePath(); g.fillStyle = '#fbf5ec'; g.fill(); g.clip(); const ix = x + .42 * q, cor = o.olho || '#3a2012'; ell(g, ix, y - .12, 1.08 * q, 1.18, claroC(cor, .55)); ell(g, ix, y - .08, .92 * q, 1.02, cor); rg(g, ix, y + .5, .9, claroC(cor, 2.4), .85); ell(g, ix, y - .1, .47 * q, .54, '#0a0605'); const s = g.createLinearGradient(0, y - 1.7, 0, y + .1); s.addColorStop(0, 'rgba(40,16,10,.62)'); s.addColorStop(1, 'rgba(40,16,10,0)'); g.fillStyle = s; g.fillRect(x - 3, y - 2, 6, 2.4); ell(g, ix - .38, y - .52, .32, .34, '#fff'); ell(g, ix + .4, y + .32, .15, .16, 'rgba(255,255,255,.8)'); g.restore();
        curve(g, [x - w + .1, y + .05, x - .1, y - 2.1 * a, x + w - .1, y - .25], f ? .46 : .4, '#170b08'); if (f && q === 1) curve(g, [x - w + .1, y + .05, x - w - .4, y - .2, x - w - .75, y - .7], .32, '#170b08'); curve(g, [x - w + .3, y + .75, x + .2, y + 1.5 * a, x + w - .3, y + .5], .18, c[1]); curve(g, [x - w - .1, y - 1, x - .1, y - 2.75, x + w, y - 1.2], .22, c[1]);
        const sb = o.velho ? '#cfc6ba' : claroC(H, 1.1), e = f ? 3.5 : 3.1; g.beginPath(); g.moveTo(x - w - .5, y - e + .65); g.quadraticCurveTo(x - .2, y - e - 1.15, x + w + .35, y - e + .35); g.quadraticCurveTo(x - .1, y - e - .15 + (f ? -.1 : .3), x - w - .5, y - e + .65); g.fillStyle = sb; g.fill();
      }
      // nariz, boca e marcas
      curve(g, [4.7, -1.6, 5.7, .9, 5.7, 2.1], .3, c[1]); rg(g, 4.7, 1.3, 1.5, c[2], .75); rg(g, 5, 2.9, 1.5, c[1], .75); curve(g, [3.7, 2.6, 4.2, 3.2, 4.7, 2.75], .3, claroC(c[1], .75)); curve(g, [5, 2.8, 5.5, 3.1, 5.95, 2.5], .28, claroC(c[1], .75)); ell(g, 4.75, 1.55, .5, .36, 'rgba(255,240,220,.4)');
      const bo = f ? '#b4524a' : '#8e4636', rs = o.riso === undefined ? .4 : o.riso; g.fillStyle = bo; g.beginPath(); g.moveTo(2, 5.1 - rs * .5); g.quadraticCurveTo(3.4, 4.3, 4.3, 4.72); g.quadraticCurveTo(5.1, 4.3, 6.2, 5 - rs * .5); g.quadraticCurveTo(5.2, 6.5, 4.2, 6.5); g.quadraticCurveTo(3, 6.4, 2, 5.1 - rs * .5); g.fill(); curve(g, [1.8, 5 - rs * .55, 4.2, 5.75, 6.35, 4.9 - rs * .55], .26, '#4a1a14'); rg(g, 4.3, 5.95, 1, '#ffb8a0', f ? .7 : .35); curve(g, [3.2, 7.1, 4.2, 7.4, 5.1, 7], .22, c[1]);
      if (o.velho) for (const q of [[-1.4, .9, -.7, 1.7, .5, 1.7], [-1.6, 1.8, -.7, 2.5, .3, 2.4], [1, 3.1, 1.2, 4.6, .5, 5.8], [6.7, 3.2, 6.9, 4.4, 6.5, 5.2], [.2, -5.6, 3, -6.1, 6, -5.5], [.6, -6.7, 3, -7.1, 5.4, -6.6]]) curve(g, q, .24, c[1]);
      if (o.tinta) for (const q of [[-.4, 1.95, 2.8, 2.55, .75], [-.1, 3.15, 2.4, 3.55, .5], [6.3, 2.5, 7.3, 2.2, .7], [6.2, 3.5, 7, 3.3, .45]]) limb(g, ...q, 'rgba(190,38,26,.88)');
      // cabelo por cima, fio a fio
      const P = f ? [-5.4, 4, -9, -2, -7.6, -9.4, -.4, -12.4, 6, -10.6, 7.9, -6, 6.6, -5.4, 3.2, -8.2, -1.6, -6.4, -4, -2, -4.6, 2] : [-5.6, 3.4, -8.8, -3, -7, -9.6, 0, -12.2, 6.6, -10.2, 8.4, -5, 6.2, -6.4, 3, -6.8, -1.4, -6, -3.8, -2, -4.6, 1.6];
      Esc.dentro(g, P, claroC(H, .85), g => { rg(g, 0, -11, 6, L, .8); }); if (f) mecha(90, u => [2.6 + u * 2.4 - R() * 2, -11.2 + u * 1.4, -4 - u * 1.4 + u * 7 * (R() < .3), -10.8 + u * 5, -8.6 + R() * 3.4, -3 + R() * 7]); else mecha(76, u => [-4 + u * 8, -11.4 + Math.abs(u - .5) * 2, -6 + u * 13, -10 + R(), -7.6 + u * 15.4, -5 + Math.abs(u - .4) * -2 + R() * 2.4 + (u < .3 ? 5 * (.3 - u) * 3 : 0)]);
      if (f) { mecha(16, u => [3.4, -10.6, 7.6 + u * .6, -8.4, 7.7 + u * .5, -3 + u * 3]); curve(g, [-7, -7.6, -3.4, -11.4, 1, -11.4], .7, claroC(L, 1.6).replace('rgb', 'rgba').replace(')', ',.45)')); } if (k === 'coque') limb(g, -7, -4.8, -3.4, -9.6, 1, o.faixa || '#d8b04a');
    }, { S: 11, raio: 3.6, bump: .1, spec: .07, shin: 20, rk: .5, amb: .56, rim: [255, 214, 160] });
  };
}
