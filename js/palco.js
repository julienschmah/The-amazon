'use strict';
// Palco: quem projeta as cenas da história e os filmes de viagem, em tela cheia, com a luz do Estúdio.
// Onde a placa de vídeo não ajuda, os mesmos planos são pintados do jeito simples, no mesmo enquadramento
const Palco = {
  // tamanho da figura em pontos: teto menor no celular, e desce sozinho se o aparelho cansar
  mede(w, h) { const d = Math.min(devicePixelRatio || 1, 1.5), k = Math.min(1, Math.sqrt((Tela.cel ? 1.25e6 : 2.1e6) / (w * d * h * d))) * d * (Estudio.L ? Estudio.red : 1); return [Math.max(2, Math.round(w * k)), Math.max(2, Math.round(h * k))]; },
  // devolve true quando o quadro saiu pelo Estúdio; false quando foi pintado em cv; null enquanto a placa ainda se prepara
  pinta(cv, W, H, M, t, fn, lt, espera) {
    const e = this.sem ? -1 : Estudio.estado(); if (e === 0 && espera) return null; if (e < 0 && Estudio.L) Estudio.fecha();
    if (e === 1) try { Estudio.quadro(W, H, M, t, fn, lt); const c = Estudio.L.cv; if (c.parentNode !== cv.parentNode) cv.parentNode.insertBefore(c, cv); return true; } catch (x) { console.warn('Estudio', x); this.sem = 1; Estudio.fecha(); }
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.save(); g.setTransform(M[0], 0, 0, M[0], M[1], M[2]); Gente.fino = 1; try { fn(g); } finally { Gente.fino = 0; g.restore(); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; const v = g.createRadialGradient(W / 2, H * .46, H * .3, W / 2, H / 2, Math.max(W, H) * .68); v.addColorStop(0, 'rgba(4,8,14,0)'); v.addColorStop(1, 'rgba(4,6,12,.66)'); g.fillStyle = v; g.fillRect(0, 0, W, H); return false;
  },
  abre() { if (!this.sem) Estudio.abre(); }, fecha() { Estudio.fecha(); Estudio.vista = null; Guarda.limpa(); }
};
// ---------- as cenas da história ----------
Object.assign(Hist, {
  play(id, done) { Palco.abre(); this.sl = CENAS[id](); this.i = 0; this.done = done; UI.show('cena'); this.text(); this.tc = performance.now(); this.un = 0; if (!this.on) { this.on = true; requestAnimationFrame(() => this.loop()); } },
  loop() {
    if (UI.open !== 'cena') { this.on = false; Palco.fecha(); return; } requestAnimationFrame(() => this.loop()); const cv = $('#cenaCv'), em = Tela.h > Tela.w * 1.05, w = Tela.w, h = em ? Math.min(Tela.h * .64, w * 1.18) : Tela.h, n = performance.now();
    if (cv.style.height !== h + 'px') { $('#cena').style.setProperty('--ch', h + 'px'); cv.style.height = h + 'px'; } const [W, H] = Palco.mede(w, h), asp = W / H, t = (n - this.t0) / 1000, z = 1.012 + Math.min(t, 40) * .0016, s = Math.max(H / 620, W / 1480) * z;
    // num quadro estreito a câmera passeia de um lado ao outro, para mostrar a cena inteira
    const larg = W / s, sobra = Math.max(0, 860 - larg) / 2, dx = em ? Math.sin(clamp((t - 1.2) / 5.5, 0, 1) * Math.PI * 2) * sobra : 0, M = [s, W / 2 - (480 + dx) * s, em ? H - 620 * s : (H - 620 * s) * .7]; Estudio.vista = [-M[1] / s, (W - M[1]) / s, (H - M[2]) / s]; G.t += Math.min(.05, (n - (this.un || n)) / 1000);
    const r = Palco.pinta(cv, W, H, M, t, g => this.sl[this.i][1](g, t), {}, n - this.tc < 2500); if (r === null) { this.t0 = n; cv.style.opacity = 0; return; } const o = clamp(t / .6, 0, 1); cv.style.opacity = r ? 0 : o; if (r) { const c = Estudio.L.cv; c.style.height = h + 'px'; c.style.opacity = o; if (this.un) Estudio.ritmo(n - this.un); } this.un = n;
  }
});
// ---------- os filmes de viagem ----------
Barco.filme = function (L, fim) {
  let d = $('#filmeE'); if (!d) { d = document.createElement('div'); d.id = 'filmeE'; d.innerHTML = '<canvas></canvas><i class="fx"></i><i class="fx"></i><p></p><button>Pular</button>'; document.body.appendChild(d); d.querySelector('button').onclick = () => this.corta && this.corta(); }
  Palco.abre(); d.hidden = false; const c = d.querySelector('canvas'), tx = d.querySelector('p'), fx = d.querySelectorAll('.fx'), t00 = performance.now(); UI.show(''); G.mode = 'filme'; let i = -1, t0 = 0, vivo = true, un = 0, comecou = false; tx.textContent = '';
  const prox = () => { i++; t0 = performance.now(); if (i >= L.length) return this.corta(); tx.textContent = ''; if (L[i][3]) L[i][3](); };
  this.corta = () => { if (!vivo) return; vivo = false; this.corta = null; d.hidden = true; Palco.fecha(); G.mode = 'play'; keys.Space = keys.Enter = false; fim(); };
  const roda = () => {
    if (!vivo) return; const n = performance.now(); if (!comecou) { if (!Palco.sem && Estudio.estado() === 0 && n - t00 < 2500) { c.style.opacity = 0; return requestAnimationFrame(roda); } comecou = true; prox(); }
    let t = (performance.now() - t0) / 1000; if (t > L[i][0]) { prox(); if (!vivo) return; t = 0; } const [dur, fa, fn] = L[i], fala = typeof fa === 'function' ? fa() : fa, w = Tela.w, h = Tela.h, [W, H] = Palco.mede(w, h), s = Math.max(W / 960, Math.min(H * .78 / 430, W / 560)), M = [s, W / 2 - 480 * s, H / 2 - 270 * s]; Estudio.vista = [-M[1] / s, (W - M[1]) / s, (H - M[2]) / s]; G.t += Math.min(.05, (n - (un || n)) / 1000);
    const r = Palco.pinta(c, W, H, M, t, g => fn(g, t, dur), {}, false), o = Math.min(clamp(t / .7, 0, 1), clamp((dur - t) / .6, 0, 1)); c.style.opacity = r ? 0 : o; if (r) { Estudio.L.cv.style.opacity = o; if (un) Estudio.ritmo(n - un); } un = n; const fb = Math.max(0, (h - 430 * s * h / H) / 2, h * .085) + 'px'; if (fx[0].style.height !== fb) fx[0].style.height = fx[1].style.height = fb;
    const q = Math.floor(clamp((t - .4) / Math.min(2.2, dur * .4), 0, 1) * fala.length); if (tx.textContent.length !== q) tx.textContent = fala.slice(0, q); tx.style.opacity = clamp((dur - t) / .5, 0, 1); requestAnimationFrame(roda);
  }; requestAnimationFrame(roda);
};
{ const s = document.createElement('style'); s.textContent = `
#cena{padding:0!important;background:#000;display:block;overflow:hidden}#cena[hidden]{display:none}
#cena .film{position:absolute;inset:0;width:100%;height:100%;max-width:none}#cena .film canvas{position:absolute;left:0;top:0;width:100%;height:var(--ch,100%);border-radius:0;display:block}
#cena .lg{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:flex-end;gap:28px;border-radius:0;padding:70px max(34px,env(safe-area-inset-right)) max(24px,env(safe-area-inset-bottom)) max(34px,env(safe-area-inset-left));background:linear-gradient(transparent,rgba(2,6,10,.62) 42%,rgba(2,6,10,.9))}
#cena .lg p{flex:1;min-height:0;margin:0;max-width:900px;color:#fff6e0;font-size:clamp(16px,calc(var(--vh)*2.9),25px);line-height:1.42;text-shadow:0 2px 10px #000,0 0 3px #000}#cena .lg div{flex:none;margin:0 0 0 auto}#cena .lg small{margin-right:8px;color:#e4dcc4;white-space:nowrap}
body.baixo #cena .lg{padding-top:36px;padding-bottom:max(12px,env(safe-area-inset-bottom));gap:16px}body.baixo #cena .lg p{font-size:15.5px;line-height:1.34}
body.empe #cena .lg{top:var(--ch);display:block;padding-top:18px;background:#05090c}body.empe #cena .lg p{font-size:clamp(17px,calc(var(--vw)*4.6),24px)}body.empe #cena .lg div{margin-top:20px}body.empe #cena .lg small{margin-right:auto}
#filmeE{position:fixed;inset:0;z-index:90;background:#000}#filmeE[hidden]{display:none}#filmeE canvas{position:absolute;left:0;top:0;width:100%;height:100%}#filmeE .fx{position:absolute;left:0;right:0;top:0;background:#000}#filmeE .fx+.fx{top:auto;bottom:0}
#filmeE p{position:absolute;left:50%;bottom:max(calc(var(--vh)*3.2),14px);transform:translateX(-50%);width:min(860px,calc(var(--vw)*88));margin:0;text-align:center;color:#fff4d8;font:500 clamp(16px,calc(var(--vw)*2.1),24px)/1.4 Georgia,serif;text-shadow:0 2px 10px #000,0 0 3px #000;text-wrap:balance}#filmeE button{position:absolute;right:max(18px,env(safe-area-inset-right));top:18px;background:rgba(0,0,0,.5);color:#ffe9b8;border:1px solid rgba(255,233,184,.5);border-radius:8px;padding:9px 18px;font:600 15px "Trebuchet MS",sans-serif;cursor:pointer}`; document.head.appendChild(s); }
// ao ganhar de quem abre uma cena, a placa já vai se preparando
{ const b = bossDown; bossDown = function (e) { if (e.type === 'arata' || e.type === 'boiuna') Palco.abre(); b(e); }; }
