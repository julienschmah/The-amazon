'use strict';
// Tela: medidas do jogo e o modo deitado. O iPhone não deixa a página travar a orientação,
// então, com o celular em pé e o modo deitado ligado, quem gira é a própria página.
const Tela = {
  w: innerWidth, h: innerHeight, girado: false, pref: '',
  cel: matchMedia('(hover:none) and (pointer:coarse)').matches,
  mede() {
    const W = innerWidth, H = innerHeight, C = document.body.classList, R = document.documentElement.style; this.girado = document.body.classList.contains('tq') && this.pref === 'deitado' && H > W; this.w = this.girado ? H : W; this.h = this.girado ? W : H;
    R.setProperty('--vw', this.w / 100 + 'px'); R.setProperty('--vh', this.h / 100 + 'px'); C.toggle('girado', this.girado); C.toggle('estreito', this.w <= 760); C.toggle('baixo', this.h <= 480); C.toggle('empe', this.h > this.w); C.toggle('deit', this.h <= this.w);
  },
  pt(e) { return this.girado ? { x: e.clientY, y: innerWidth - e.clientX } : { x: e.clientX, y: e.clientY }; }, // toque na tela -> ponto no jogo
  fr(el, e) { const r = el.getBoundingClientRect(); return this.girado ? [(e.clientY - r.top) / r.height, (r.right - e.clientX) / r.width] : [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }, // posição dentro de um elemento, de 0 a 1
  escolhe(v) { this.pref = v; try { localStorage.setItem('amazonia-tela', v); } catch (e) { } dispatchEvent(new Event('resize')); }
};
try { Tela.pref = localStorage.getItem('amazonia-tela') || ''; } catch (e) { }
if (Tela.cel) document.body.classList.add('tq');
Tela.mede(); addEventListener('resize', () => Tela.mede()); // vem antes dos outros: todos leem a medida nova
