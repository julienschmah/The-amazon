'use strict';
// Controle de videogame. No jogo ele vira as mesmas teclas e a mesma mira do mouse; nos menus ele leva o foco de botão em botão.
const Controle = {
  id: -1, b: [], on: false, mira: 0, foco: null, rep: 0, mx: 0, my: 0,
  // botões do padrão da web: 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT, 8 View, 9 Menu, 10 L3, 11 R3, 12 a 15 direcional
  SOZ: { 0: 'KeyE', 1: 'Space', 3: 'KeyC', 8: 'KeyM', 9: 'Escape', 11: 'KeyT', 12: 'KeyQ', 13: 'KeyH', 14: 'KeyR', 15: 'KeyF' },
  LT: { 0: 'KeyZ', 1: 'KeyX', 2: 'KeyV', 3: 'KeyB', 5: 'KeyG', 8: 'KeyK', 12: 'KeyU', 13: 'KeyL', 14: 'KeyY', 15: 'KeyN' },
  manda(c) { for (const t of ['keydown', 'keyup']) document.body.dispatchEvent(new KeyboardEvent(t, { code: c, bubbles: true, cancelable: true })); },
  vibra(f, g, ms) { const p = navigator.getGamepads && navigator.getGamepads()[this.id], v = p && p.vibrationActuator; if (v && this.on && Ajustes.v.vibra) try { v.playEffect('dual-rumble', { duration: ms, strongMagnitude: f, weakMagnitude: g }).catch(() => { }); } catch (e) { } },
  eixo(x, y) { const l = hyp(x, y); if (l < .2) return [0, 0, 0]; const k = Math.min(1, (l - .2) / .72); return [x / l * k, y / l * k, k]; },
  le() {
    const L = navigator.getGamepads ? [...navigator.getGamepads()].filter(p => p && p.connected && p.mapping === 'standard') : []; if (!L.length) return null;
    const ativo = L.find(p => p.buttons.some(b => b.pressed) || p.axes.some(a => Math.abs(a) > .4)), p = ativo || L.find(p => p.index === this.id) || L[0]; if (ativo) { this.id = p.index; if (!this.on) { this.on = true; } Teclas.poeControle(true, p.id); } return p;
  },
  passo(dt) {
    const p = this.le(); if (!p) { if (this.on) this.larga(); return; } const B = p.buttons.map(b => b.pressed || b.value > .5), A = this.b, novo = i => B[i] && !A[i], solto = i => !B[i] && A[i]; this.b = B; if (!Teclas.controle) this.on = false;
    if (!this.on) { touch.mx = touch.pad ? 0 : touch.mx; touch.my = touch.pad ? 0 : touch.my; touch.pad = false; $('#padAj').hidden = $('#padMira').hidden = true; return; }
    const L = this.eixo(p.axes[0], p.axes[1]), R = this.eixo(p.axes[2], p.axes[3]); if (B.some((v, i) => v && !A[i])) Som.init();
    const caixa = this.caixa(); $('#padMira').hidden = UI.open !== 'mapa'; if (caixa || G.mode !== 'play') { this.para(); $('#padAj').hidden = true; if (caixa) this.menu(caixa, L, R, B, novo, dt); else if (G.mode === 'filme' && (novo(9) || novo(1))) this.manda('Escape'); return; } this.foco = null; this.jogo(L, R, B, novo, solto, dt);
  },
  larga() { this.on = false; this.para(); this.b = []; Teclas.poeControle(false); $('#padAj').hidden = $('#padMira').hidden = true; if (G.mode === 'play' && !UI.open) UI.show('pausa'); }, // o controle desligou no meio do jogo
  para() { if (this.rt) { this.rt = false; mouse.down = false; Pesca.solto = 1; } if (this.lt) { this.lt = false; Base.dir = 0; Base.ult = ''; } touch.mx = touch.my = 0; touch.pad = touch.corre = false; this.corre = false; },
  // ---------- jogando ----------
  jogo(L, R, B, novo, solto, dt) {
    const p = G.p, lt = B[6], obra = Base.on; if (Outro.cena) { this.para(); if (novo(0) || novo(1) || novo(9)) this.manda('KeyE'); return; }
    touch.pad = true; touch.mx = L[0]; touch.my = L[1]; if (novo(10)) this.corre = !this.corre; if (!L[2]) this.corre = false; touch.corre = this.corre;
    this.aponta(L, R, dt, obra); $('#padAj').hidden = !lt || obra; if (lt && !this.ajV) this.ajuda(); this.ajV = lt;
    if (obra) return this.obra(B, novo, solto);
    if (G.placing) { if (novo(7) || novo(0)) { const m = toWorld(mouse.x, mouse.y); place(m.x, m.y); } if (novo(1)) G.placing = null; if (novo(9)) this.manda('Escape'); return; }
    const at = B[7] || B[2] && !lt; if (at !== !!this.rt) { this.rt = at; mouse.down = at; if (!at) Pesca.solto = 1; }
    if (!lt) { if (novo(4)) this.arma(-1); if (novo(5)) this.arma(1); } const M = lt ? this.LT : this.SOZ; for (const i in M) if (novo(+i)) this.manda(M[i]); if (lt && novo(9)) this.manda('Escape');
  },
  arma(d) { const L = naMao(), i = L.indexOf(G.p.w); if (!L.length) return; G.p.w = L[((i < 0 ? 0 : i + d) + L.length) % L.length]; UI.dirty = true; Som.play('pick'); },
  // a mira é a do mouse: o analógico direito manda; solto, ela procura o inimigo mais perto e depois o rumo do passo
  aponta(L, R, dt, livre) {
    const p = G.p, S = (x, y) => [((x - G.cam.x) / G.view.w + .5) * G.W / G.dpr, ((y - G.cam.y) / G.view.h + .5) * G.H / G.dpr];
    if (livre) { mouse.x = clamp(mouse.x + R[0] * 760 * dt, 8, Tela.w - 8); mouse.y = clamp(mouse.y + R[1] * 760 * dt, 8, Tela.h - 8); return; }
    const [px, py] = S(p.x, p.y - 24), Z = G.z / G.dpr; if (R[2]) { const d = (G.placing ? 130 : 90 + 230 * R[2]) * Z; this.mira = 1.1; mouse.x = px + R[0] / R[2] * d; mouse.y = py + R[1] / R[2] * d; this.ax = R[0] / R[2]; this.ay = R[1] / R[2]; return; }
    this.mira -= dt; let tx, ty; const e = this.mira > 0 || G.placing ? null : this.alvo(); if (e) [tx, ty] = S(e.x, e.y - Math.min(40, (e.tall || 30) * .4)); else { if (L[2] && !(this.mira > 0)) { this.ax = L[0] / L[2]; this.ay = L[1] / L[2]; } tx = px + (this.ax === undefined ? 1 : this.ax) * 115 * Z; ty = py + (this.ay || 0) * 115 * Z; } const k = 1 - Math.exp(-22 * dt); mouse.x = lerp(mouse.x, tx, k); mouse.y = lerp(mouse.y, ty, k);
  },
  alvo() { const p = G.p; let b = null, bd = 460; for (const e of G.ents) { if (e.dead || e.immune || !(e.boss || e.def.dmg)) continue; let d = hyp(e.x - p.x, e.y - p.y); if (e === this.ult) d *= .75; if (d < bd) { bd = d; b = e; } } return this.ult = b; },
  obra(B, novo, solto) {
    const at = B[7] || B[0], ti = B[6]; if (at !== !!this.rt) { this.rt = at; mouse.down = at; Base.ult = ''; } if (ti !== !!this.lt) { this.lt = ti; Base.dir = ti ? 1 : 0; Base.ult = ''; } if (novo(1) || novo(13) || novo(9)) return this.manda('KeyH');
    const roda = (s, d) => { const L = $$('#obra ' + s), i = L.findIndex(b => b.classList.contains('on')), b = L[(i + d + L.length) % L.length]; if (b) { obraToca({ target: b }); const n = $('#obra .op .on'); if (n) n.scrollIntoView({ inline: 'center', block: 'nearest' }); } }; if (novo(14)) roda('.op button', -1); if (novo(15)) roda('.op button', 1); if (novo(4)) roda('[data-c]', -1); if (novo(5)) roda('[data-c]', 1);
  },
  ajuda() { const N = c => `<span><b>${Teclas.nome(c)}</b> `, a = []; for (const k in SPELLS) if (sk(SPELLS[k].sk)) a.push(N('Key' + SPELLS[k].k) + ($(`#magias [data-m="${k}"]`) || {}).title?.split(',')[0] + '</span>'); a.push(N('KeyK') + 'Habilidades</span>'); if (Dons.ganhos().length) a.push(N('KeyL') + 'Trocar poderes</span>'); $('#padAj').innerHTML = a.join(''); },
  // ---------- menus ----------
  caixa() { if (UI.open) return $('#' + UI.open); return null; },
  botoes(C) { return [...C.querySelectorAll('button,input')].filter(b => !b.disabled && b.offsetParent !== null && b.getBoundingClientRect().width > 0); },
  marca: b => b.id || JSON.stringify(b.dataset) + (b.dataset.a || b.dataset.k ? '' : b.textContent),
  poe(b, C) { if (!b) return; this.foco = { C, m: this.marca(b), i: this.botoes(C).indexOf(b) }; b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); },
  atual(C) { // depois de a tela se redesenhar, volta para o mesmo botão
    const L = this.botoes(C), a = document.activeElement; if (a && a !== document.body && L.includes(a)) { if (!this.foco || this.foco.C !== C) this.foco = { C, m: this.marca(a), i: L.indexOf(a) }; return a; }
    const f = this.foco && this.foco.C === C ? this.foco : null, b = f ? L.find(b => this.marca(b) === f.m) || L[Math.min(f.i, L.length - 1)] : L.find(b => b.classList.contains('prim')) || L.find(b => b.classList.contains('dica')) || L.find(b => !b.classList.contains('x')) || L[0]; if (b) this.poe(b, C); return b;
  },
  move(C, dx, dy) {
    const a = this.atual(C); if (!a) return; if (a.type === 'range' && dx) { a.value = +a.value + dx * +a.step; a.dispatchEvent(new Event('input', { bubbles: true })); a.dispatchEvent(new Event('change', { bubbles: true })); return; }
    const r = a.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; let b = null, bd = 1e9;
    for (const q of this.botoes(C)) { if (q === a) continue; const s = q.getBoundingClientRect(), ex = Math.max(s.left - r.right, r.left - s.right, 0), ey = Math.max(s.top - r.bottom, r.top - s.bottom, 0), ux = s.left + s.width / 2 - x, uy = s.top + s.height / 2 - y; if (dx ? ux * dx <= 4 || ex === 0 && ey > 0 : uy * dy <= 4 || ey === 0 && ex > 0) continue; const d = dx ? ex + ey * 3 + Math.abs(uy) * .4 : ey + ex * 3 + Math.abs(ux) * .4; if (d < bd) { bd = d; b = q; } }
    if (b) { this.poe(b, C); Som.tone(640, 700, .04, .05); }
  },
  volta(C) { // o botão B
    const n = UI.open; if (['titulo', 'morte', 'vitoria', 'carrega', 'confirma'].includes(n)) { if (n === 'confirma') $('#confirma [data-menu]').click(); return; } if (n === 'queda') return $('#quedaPula').click(); if (n === 'cena') return Hist.end(); const b = C.querySelector('[data-volta],[data-menu]') || C.querySelector('[data-fechar]') || C.querySelector('.x'); if (b) b.click(); else UI.show('');
  },
  menu(C, L, R, B, novo, dt) {
    if (UI.open === 'queda') { if (novo(9) || novo(1)) this.volta(C); return; } if (UI.open === 'cena') { if (novo(0)) Hist.next(); else if (novo(9) || novo(1)) Hist.end(); return; }
    const rola = R[1] || 0; if (rola) { const q = [...C.querySelectorAll('*'), C].find(e => e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)); if (q) q.scrollTop += rola * 900 * dt; }
    if (UI.open === 'mapa') return this.mapa(C, L, novo, dt);
    if (Teclas.espera) { if (novo(1) || novo(9)) Teclas.espera('Escape'); return; }
    this.atual(C); if (novo(1)) return this.volta(C); if (novo(9)) { if (UI.open === 'pausa') return UI.show(''); if (G.mode === 'play') return this.volta(C); } if (UI.open === 'mochila' && novo(3)) return UI.show('');
    const dx = B[15] || L[0] > .55 ? 1 : B[14] || L[0] < -.55 ? -1 : 0, dy = B[13] || L[1] > .55 ? 1 : B[12] || L[1] < -.55 ? -1 : 0, k = dx + ',' + dy; if (k !== this.dir) { this.dir = k; this.rep = .38; if (dx || dy) this.move(C, dy ? 0 : dx, dy); } else if ((dx || dy) && (this.rep -= dt) < 0) { this.rep = .095; this.move(C, dy ? 0 : dx, dy); }
    if (novo(0)) { const a = this.atual(C); if (a && a.type !== 'range') { this.poe(a, C); a.click(); } }
  },
  mapa(C, L, novo, dt) { // no mapa o analógico leva uma mira, para escolher o abrigo
    const m = $('#padMira'), r = $('#mapao').getBoundingClientRect(); if (this.mp !== UI.open + G.quadro0) { this.mp = UI.open + G.quadro0; if (!this.pm) this.pm = [.5, .5]; this.pm = [clamp(G.p.x / WS, 0, 1), clamp(G.p.y / WS, 0, 1)]; }
    this.pm[0] = clamp(this.pm[0] + L[0] * .62 * dt, 0, 1); this.pm[1] = clamp(this.pm[1] + L[1] * .62 * dt, 0, 1); const x = r.left + this.pm[0] * r.width, y = r.top + this.pm[1] * r.height; m.style.left = x + 'px'; m.style.top = y + 'px'; if (novo(1) || novo(8) || novo(9)) return UI.show(''); if (novo(0)) $('#mapao').dispatchEvent(new MouseEvent('click', { clientX: x, clientY: y, bubbles: true }));
  }
};
{ const a = document.createElement('div'); a.id = 'padAj'; a.hidden = true; const m = document.createElement('i'); m.id = 'padMira'; m.hidden = true; document.body.append(a, m); const sh = UI.show; UI.show = function (n) { if (n === 'mapa') G.quadro0 = (G.quadro0 || 0) + 1; Controle.dir = ''; sh.call(this, n); };
  const h = hurt; hurt = function (...q) { const r = h(...q); if (r && !(q[3] && q[3].dot)) Controle.vibra(.55, .4, 160); return r; }; const b = bossDown; bossDown = function (e) { b(e); Controle.vibra(.9, .9, 600); };
  const t1 = text1, M = new Map(); text1 = function (g, s, ...r) { if (Teclas.muda()) { const k = Teclas.controle + '|' + s; let v = M.get(k); if (v === undefined) { if (M.size > 400) M.clear(); M.set(k, v = Teclas.txt('' + s)); } s = v; } t1(g, s, ...r); }; const rp = Teclas.repinta; Teclas.repinta = function () { M.clear(); rp.call(this); };
  // mexer o mouse de verdade devolve a mira a ele
  let ux = 0, uy = 0, soma = 0; addEventListener('mousemove', e => { if (!e.isTrusted) return; const d = hyp(e.screenX - ux, e.screenY - uy); ux = e.screenX; uy = e.screenY; if (!Controle.on) return; soma += d; if (soma > 60) { soma = 0; Teclas.poeControle(false); } else e.stopImmediatePropagation(); }, true); addEventListener('mousedown', e => { if (e.isTrusted && Controle.on) Teclas.poeControle(false); }, true);
  let ua = 0; const laco = n => { requestAnimationFrame(laco); const dt = Math.min(.05, (n - ua) / 1000 || .016); ua = n; try { Controle.passo(dt); } catch (e) { if (!Controle.erro) { Controle.erro = 1; console.error(e); } } }; requestAnimationFrame(laco);
  // setas do teclado também andam pelos menus
  addEventListener('keydown', e => { const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.code]; if (!d || !e.isTrusted || !UI.open || ['cena', 'queda', 'mapa', 'carrega'].includes(UI.open)) return; const C = Controle.caixa(); if (!C) return; e.preventDefault(); document.body.classList.add('foco'); if (!C.contains(document.activeElement)) { Controle.foco = null; Controle.atual(C); } else Controle.move(C, ...d); }, true); addEventListener('pointerdown', () => document.body.classList.remove('foco'), true);
}
