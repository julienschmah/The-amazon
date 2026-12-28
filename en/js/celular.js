'use strict';
// Celular: alavanca que nasce debaixo do dedo, listas que deslizam, cartões que se recolhem e a escolha da tela deitada
if (Tela.cel) touch.on = true;
{ // o iPhone às vezes avisa a virada antes de terminar de medir
  const refaz = () => { if (innerWidth !== (Tela.girado ? Tela.h : Tela.w) || innerHeight !== (Tela.girado ? Tela.w : Tela.h)) dispatchEvent(new Event('resize')); };
  addEventListener('orientationchange', () => { setTimeout(refaz, 120); setTimeout(refaz, 500); }); if (window.visualViewport) visualViewport.addEventListener('resize', refaz); addEventListener('touchstart', () => setTimeout(() => { if (Tela.pref === 'deitado' && innerHeight > innerWidth && !Tela.girado) dispatchEvent(new Event('resize')); }, 0), { passive: true });
  for (const n of ['gesturestart', 'dblclick']) document.addEventListener(n, e => { if (touch.on) e.preventDefault(); }); document.addEventListener('touchmove', e => { if (e.cancelable && (Tela.girado || !e.target.closest('.tela,.op'))) e.preventDefault(); }, { passive: false });
}
{ // alavanca: vale em toda a parte esquerda da tela
  const Z = $('#zona'), A = $('#alavanca'), K = A.firstElementChild, R = 46; let id = null, o = null;
  const mv = e => { const q = Tela.pt(e); let x = (q.x - o.x) / R, y = (q.y - o.y) / R; const l = hyp(x, y); if (l > 1) { x /= l; y /= l; } touch.mx = l < .14 ? 0 : x; touch.my = l < .14 ? 0 : y; K.style.transform = `translate(${x * 40}px,${y * 40}px)`; };
  const solta = () => { id = null; touch.mx = touch.my = 0; K.style.transform = A.style.transform = ''; A.classList.remove('on'); };
  Z.addEventListener('pointerdown', e => {
    if (id !== null) return; id = e.pointerId; try { Z.setPointerCapture(id); } catch (_) { } A.style.transform = ''; const r = A.getBoundingClientRect(), c = Tela.pt({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }), q = Tela.pt(e), m = r.width / 2 + 4;
    o = hyp(q.x - c.x, q.y - c.y) < R ? c : { x: clamp(q.x, m, Tela.w * .42), y: clamp(q.y, m, Tela.h - m) }; A.style.transform = `translate(${o.x - c.x}px,${o.y - c.y}px)`; A.classList.add('on'); mv(e);
  });
  Z.addEventListener('pointermove', e => { if (e.pointerId === id) mv(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) Z.addEventListener(n, e => { if (e.pointerId === id) solta(); });
  const sh = UI.show; UI.show = function (n) { sh.call(this, n); if (n) solta(); };
}
{ // deslizar com o dedo: armas sempre; o resto só quando a página está girada, porque aí o navegador rola para o lado errado
  let a = null, corta = 0; const rola = (el, x) => { for (; el && el !== document.body; el = el.parentElement) { const s = getComputedStyle(el); if (x ? el.scrollWidth > el.clientWidth + 1 && /auto|scroll/.test(s.overflowX) : el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(s.overflowY)) return el; } return null; };
  addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; corta = 0; if (a) { a.v = 0; a.fim = 1; } if (!(e.target.closest('#armas') || Tela.girado && e.target.closest('.tela,#obra'))) { a = null; return; } const q = Tela.pt(e); a = { id: e.pointerId, x: q.x, y: q.y, t: e.timeStamp, ex: rola(e.target, 1), ey: rola(e.target, 0), v: 0, eixo: '', q }; }, true);
  addEventListener('pointermove', e => { if (!a || a.fim || e.pointerId !== a.id) return; const q = Tela.pt(e); if (!a.eixo) { const dx = Math.abs(q.x - a.x), dy = Math.abs(q.y - a.y); if (Math.max(dx, dy) < 9) return; a.eixo = dx > dy ? (a.ex ? 'x' : 'n') : (a.ey ? 'y' : 'n'); a.q = q; corta = 1; } if (a.eixo === 'n') return; const d = a.eixo === 'x' ? a.q.x - q.x : a.q.y - q.y, el = a.eixo === 'x' ? a.ex : a.ey; el[a.eixo === 'x' ? 'scrollLeft' : 'scrollTop'] += d; a.v = a.v * .6 + d / Math.max(4, e.timeStamp - a.t) * .4; a.t = e.timeStamp; a.q = q; }, true);
  const fim = e => { if (!a || e.pointerId !== a.id || a.fim) return; a.fim = 1; if (e.timeStamp - a.t > 80) a.v = 0; const b = a; let u = performance.now(); const anda = n => { if (Math.abs(b.v) < .03 || !b.eixo || b.eixo === 'n') return; const dt = Math.min(32, Math.max(0, n - u)); u = n; (b.eixo === 'x' ? b.ex : b.ey)[b.eixo === 'x' ? 'scrollLeft' : 'scrollTop'] += b.v * dt; b.v *= Math.pow(.995, dt); requestAnimationFrame(anda); }; requestAnimationFrame(anda); };
  addEventListener('pointerup', fim); addEventListener('pointercancel', fim); addEventListener('click', e => { if (corta) { corta = 0; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
}
{ // alturas dos cartões, para um não cobrir o outro
  const R = document.documentElement.style, P = { esq: '--esq', tuto: '--tuto' }; if (window.ResizeObserver) { const ob = new ResizeObserver(L => { for (const { target: t } of L) R.setProperty(P[t.id], (t.offsetHeight ? t.offsetHeight + 8 : 0) + 'px'); }); for (const k in P) ob.observe($('#' + k)); }
  const tk = UI.tick; UI.tick = function (dt) { tk.call(this, dt); if (!touch.on || !G.p) return; const q = !!G.tg, b = $('[data-t=usar]'); if (b._q !== q) { b._q = q; b.classList.toggle('luz', q); } const h = $('[data-t=habil]'), n = G.p.pts ? '' + G.p.pts : ''; if (h._n !== n) { h._n = n; n ? h.dataset.n = n : delete h.dataset.n; } const w = G.p.w; if (this._w !== w) { this._w = w; const s = $('#armas .on'), E = $('#armas'); if (s) E.scrollLeft = s.offsetLeft - (E.clientWidth - s.offsetWidth) / 2; } };
  $('#minimapa').addEventListener('click', () => { if (touch.on) toggle('mapa'); });
}
// ---------- tela deitada ----------
Object.assign(Tela, {
  async deita() { // no Android dá para usar a tela cheia e travar de verdade; no iPhone a página gira
    this.escolhe('deitado'); const r = document.documentElement; if (r.requestFullscreen && screen.orientation && screen.orientation.lock) try { await r.requestFullscreen(); await screen.orientation.lock('landscape'); } catch (e) { }
  },
  pede(fn) { if (!touch.on || this.pref || Tela.w >= Tela.h || Math.min(Tela.w, Tela.h) > 600) return fn(); this.fn = fn; UI.show('girar'); },
  segue() { const f = this.fn; this.fn = null; if (f) f(); }
});
$('#girSim').onclick = () => { Som.init(); Tela.deita(); Tela.segue(); }; $('#girNao').onclick = () => { Som.init(); Tela.escolhe('empe'); Tela.segue(); };
addEventListener('resize', () => { if (UI.open === 'girar' && Tela.w > Tela.h) Tela.segue(); });
for (const id of ['#novo', '#continuar']) { const f = $(id).onclick; $(id).onclick = () => Tela.pede(f); }
{ // botões das Opções e da Pausa
  const pinta = () => { for (const b of $$('.deitB')) { b.hidden = !touch.on || innerWidth > innerHeight; b.textContent = Tela.girado ? 'Play upright' : 'Play sideways'; } for (const b of $$('.telaB')) b.hidden = !document.documentElement.requestFullscreen; };
  for (const b of $$('.deitB')) b.onclick = () => { Tela.girado ? Tela.escolhe('empe') : Tela.deita(); pinta(); }; addEventListener('resize', pinta); const sh = UI.show; UI.show = function (n) { sh.call(this, n); pinta(); }; pinta();
}
dispatchEvent(new Event('resize'));
