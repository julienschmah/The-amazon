'use strict';
// Menu inicial: um passeio pelos mundos do jogo. As pinturas vêm de img/menu (feitas por ferramentas/pintar-menu.js); o que se mexe é desenhado aqui
const Menu = {
  // n: nome, l: frase, p: lugares, fx: centro da cena no celular em pé, c: cor, m: mapas do jogo salvo, d: chefes. A gruta é segredo: aparece como Amazônia
  M: [
    { id: 'mata', n: 'Amazon', l: 'The forest of legends, where it all begins', p: 'Rivers, flooded woods, a village and the Encante', fx: 1150, c: '#54e0a0', m: ['mata', 'gruta'], d: () => Dons.L.a.filter(k => !['barao', 'itaguacu', 'arata', 'teju'].includes(k)) },
    { id: 'rata', n: 'Ratanabá', l: 'The legendary city of stone and gold', p: 'Temples, crystals and guardians', fx: 1130, c: '#ffd766', m: ['rata'], d: () => ['barao', 'itaguacu', 'arata'] },
    { id: 'egito', n: 'Ancient Egypt', l: 'The time when the pyramids were rising', p: 'The Nile, the desert and the Duat', fx: 1190, c: '#ffb04a', m: ['egito'], d: () => Dons.L.e.filter(k => k !== 'ammit') },
    { id: 'tumba', n: 'Great Pyramid', l: 'Riddles in the dark, and something hungry', p: 'Corridors, riddles and the king\'s chamber', fx: 1150, c: '#ffc46a', m: ['tumba'], d: () => ['ammit'] },
    { id: 'grecia', n: 'Ancient Greece', l: 'Gods in chains are waiting for you', p: 'Islands, temples, Tartarus and Olympus', fx: 1240, c: '#8fd8ff', m: ['grecia', 'submundo'], d: () => Dons.L.g },
    { id: 'norte', n: 'The North', l: 'Ice, aurora and the end of days', p: 'Fjords, Yggdrasil and Asgard', fx: 1200, c: '#7af0d0', m: ['norte'], d: () => Dons.L.n }
  ],
  D: 11, i: 0, de: -1, k: 1, t: 0, mx: 0, my: 0, img: {}, vis: false, calmo: matchMedia('(prefers-reduced-motion:reduce)').matches,
  // ---------- imagens: no celular só ficam na memória a cena atual e as vizinhas ----------
  pega(n) { let q = this.img[n]; if (!q) { q = this.img[n] = new Image(); q.decoding = 'async'; q.src = 'img/menu/' + n + '.webp?v=33'; q.pt = 0; (q.decode ? q.decode() : new Promise((a, b) => { q.onload = a; q.onerror = b; })).then(() => { q.pt = 1; }, () => { q.pt = -1; }); } return q; },
  NAVIO: { egito: 'barca', grecia: 'argo', norte: 'drakkar' },
  nomes(i) { const id = this.M[i].id, L = ['f', 'm', 'p', ...Object.keys(PecasMenu[id])].map(k => id + '-' + k); if (this.NAVIO[id]) L.push(this.NAVIO[id]); return L; },
  pronta(i) { let r = true; for (const n of this.nomes(i)) if (!this.pega(n).pt) r = false; return r && this.img[this.M[i].id + '-f'].pt > 0; },
  arruma() { const N = this.M.length, fica = new Set([this.i, (this.i + 1) % N, this.de]); if (Tela.cel) for (const n in this.img) if (![...fica].some(i => i >= 0 && this.nomes(i).includes(n))) { this.img[n].src = ''; delete this.img[n]; } if (this.pronta(this.i)) this.pronta((this.i + 1) % N); },
  solta() { for (const n in this.img) this.img[n].src = ''; this.img = {}; this.tmp = null; }, // o jogo começou: devolve a memória
  // ---------- troca de mundo ----------
  vai(i, mao) { if (mao) this.mao = 1; if (i === this.i) { this.t = 0; return this.marca(); } this.de = this.k < .5 && this.de >= 0 ? this.de : this.i; this.i = i; this.k = 0; this.t = 0; this.marca(); },
  marca() { const m = this.M[this.i]; $$('#mundos button').forEach((b, j) => { b.classList.toggle('on', j === this.i); b.setAttribute('aria-pressed', j === this.i); if (j === this.i && $('#mundos').scrollWidth > $('#mundos').clientWidth + 4) $('#mundos').scrollTo({ left: b.offsetLeft - 60, behavior: 'smooth' }); }); const a = $('#lugar'); a.classList.remove('vem'); void a.offsetWidth; a.classList.add('vem'); a.innerHTML = `<b>${m.n}</b><p>${m.l}</p><small>${m.p}</small>`; $('#titulo').style.setProperty('--mc', m.c); },
  conta(s, m) { const o = s && s.opened || {}, d = s && s.done || {}, L = m.d(), n = L.filter(k => { const i = Dons.fera(k); return i < 0 ? d[k] : o['gr_m' + i]; }).length; return [n, L.length]; },
  cartoes(s) { // quanto já foi feito em cada mundo
    const aqui = s ? this.M.findIndex(m => m.m.includes(s.map || 'mata')) : -1; $$('#mundos button').forEach((b, j) => { const m = this.M[j], [n, t] = this.conta(s, m); b.querySelector('small').textContent = j === aqui ? 'You are here' : n ? n === t ? 'At peace' : n + ' of ' + t + (t > 1 ? ' bosses' : ' boss') : t + (t > 1 ? ' bosses' : ' boss'); b.classList.toggle('aqui', j === aqui); b.classList.toggle('paz', n === t); }); return Math.max(0, aqui);
  },
  // ---------- pintura ----------
  figura(g, id, k, t, i) { const q = this.img[id + '-' + k], r = PecasMenu[id][k]; if (!q || q.pt < 1 || !r) return; const [x, y, w, h, px, py] = r; let dx = 0, dy = 0, sy = 1, inc = 0; if (k === 'voa') { dy = Math.sin(t * 1.1) * 12; dx = Math.sin(t * .7) * 6; inc = Math.sin(t * .9) * .03; } else { const u = Math.sin(t * (k === 'heroi' ? 2.3 : 1.5) + i * 1.7); sy = 1 + u * (k === 'heroi' ? .011 : .009); inc = u * .004; } g.save(); g.translate(px + dx, py + dy); g.transform(1, 0, -inc, sy, 0, 0); g.drawImage(q, x - px, y - py, w, h); g.restore(); },
  navio(g, n, x, y, s, t, w, h, ax, ay) { const q = this.img[n]; if (!q || q.pt < 1) return; g.save(); g.translate(x, y + Math.sin(t * .9) * 1.6); g.rotate(Math.sin(t * .8) * .02); g.scale(s, s); g.drawImage(q, -ax, -ay, w, h); g.restore(); g.save(); g.globalAlpha = .4; g.strokeStyle = '#fff8e4'; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const u = (t * .3 + i / 4) % 1; g.lineWidth = 1.7 * (1 - u); g.beginPath(); g.moveTo(x - (60 + u * 210) * s * 1.3, y + 5 + i * 2); g.lineTo(x - (10 + u * 170) * s * 1.3, y + 5 + i * 2); g.stroke(); } g.restore(); },
  brasa(g, x, y, t, c = '255,150,60', r = 230) { const f = .5 + Math.sin(t * 11) * .07 + Math.sin(t * 7.3 + x) * .08; g.save(); g.globalCompositeOperation = 'lighter'; Esc.brilho(g, x, y, r, c, f); g.restore(); },
  poeira(g, t, n, c, o = {}) { const w = o.w || 1700, h = o.h || 760; g.fillStyle = c; for (let i = 0; i < n; i++) { const v = .4 + hash2(i, 7, 9), x = volta(hash2(i, 1, 9) * w + t * (o.vx || 6) * v + Math.sin(t * .6 + i) * 22, 0, w) - 50, y = volta(hash2(i, 2, 9) * h + t * (o.vy || -8) * v, 0, h), r = (o.r || 1.7) * v; g.globalAlpha = (o.a || .8) * Math.max(0, Math.sin(t * (.7 + v * .5) + i * 2.1)); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } g.globalAlpha = 1; },
  aves(g, L, t, y, s, v = 58) { for (let i = 0; i < L.length; i++) Aves.pinta(g, L[i], volta(t * v + 700 - i * 66, -300, 2100), y + i * 26 + Math.sin(t + i) * 8, s, t * 1.6 + i * .4, 1); },
  // atrás das figuras
  V0: {
    mata(g, t, M) {
      for (let i = 0; i < 34; i++) { const y = 526 + i * 7, w = (18 + i * 2.2) * (.6 + .4 * Math.sin(t * 1.9 + i * 1.3)); g.globalAlpha = .5 - i * .011; limb(g, 1130 - w + Math.sin(t * 1.4 + i) * 8, y, 1130 + w + Math.sin(t * 1.4 + i) * 8, y, 2, '#fff0c4'); } g.globalAlpha = 1; M.aves(g, ['garca', 'garca', 'garca'], t, 120, .72); CD.mist(g, 520, t * 1.3, '255,214,190');
      g.save(); g.beginPath(); g.rect(-70, -60, 1740, 728); g.clip(); ['cauda', 'corpo', 'peito', 'cobra'].forEach((k, i) => { const q = M.img['mata-' + k], r = PecasMenu.mata[k]; if (q && q.pt > 0) g.drawImage(q, r[0] + Math.sin(t * .5 + i) * 3, r[1] + (k === 'cobra' ? 9 + Math.sin(t * .6) * 9 : 7 + Math.sin(t * .8 - i * .9) * 7), r[2], r[3] + 2); }); g.restore();
      g.lineWidth = 2; for (const [x, w] of [[842, 62], [944, 90], [1066, 116], [1235, 176]]) for (let k = 0; k < 3; k++) { const u = (t * .3 + k / 3 + x * .01) % 1; g.strokeStyle = `rgba(255,232,196,${(1 - u) * .5})`; g.beginPath(); g.ellipse(x, 669 + u * 5, w * (.9 + u * .55), 3 + u * 17, 0, .15, Math.PI - .15); g.stroke(); }
    },
    rata(g, t, M) { M.aves(g, ['arara', 'caninde', 'arara'], t, 190, 1.05); g.save(); g.globalCompositeOperation = 'lighter'; Esc.brilho(g, 1120, 122, 190 + Math.sin(t * 1.3) * 18, '255,206,90', .4 + Math.sin(t * 1.3) * .1); g.restore(); },
    egito(g, t, M) { M.navio(g, 'barca', volta(t * 13 + 1000, -100, 1750), 646, .42, t, 560, 440, 280, 396); M.aves(g, ['garca', 'garca', 'garca'], t, 170, .62, 44); for (let i = 0; i < 24; i++) { const y = 612 + i * 7, w = (20 + i * 2) * (.6 + .4 * Math.sin(t * 1.9 + i * 1.3)); g.globalAlpha = .55 - i * .016; limb(g, 930 - w, y, 930 + w, y, 2, '#fff2c8'); } g.globalAlpha = 1; },
    tumba(g, t) { g.save(); g.globalCompositeOperation = 'lighter'; Esc.brilho(g, 1120, 400, 420 + Math.sin(t * .9) * 26, '255,196,96', .2 + Math.sin(t * .9) * .07); g.restore(); },
    grecia(g, t, M) { M.navio(g, 'argo', volta(t * 14 + 960, -150, 1800), 640, .46, t, 600, 460, 300, 410); M.aves(g, ['garca', 'garca'], t, 250, .55, 40); for (let i = 0; i < 40; i++) { const u = hash2(i, 5, 3), y = 574 + u * 190, a = Math.sin(t * 2 + i * 1.9); if (a > 0) { g.globalAlpha = a * .7; limb(g, hash2(i, 6, 3) * 1700 - 50 - 6 - u * 16, y, hash2(i, 6, 3) * 1700 - 50 + 6 + u * 16, y, 1.8, '#ffffff'); } } g.globalAlpha = 1; const c = t % 9; if (c < .5) { g.save(); g.globalCompositeOperation = 'lighter'; Esc.brilho(g, 1070, 170, 330, '255,240,190', (1 - c / .5) * .55 * Ajustes.v.clarao / 100); g.restore(); } },
    norte(g, t, M) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) Esc.brilho(g, volta(i * 300 + t * 16, 0, 1800) - 100, 200 + Math.sin(t * .4 + i * 2) * 50, 250, i % 2 ? '70,255,190' : '90,150,255', .1 + .09 * Math.sin(t * .7 + i * 1.7)); Esc.brilho(g, 1090, 330, 300, '120,255,210', .12 + Math.sin(t * .8) * .06); g.restore(); M.navio(g, 'drakkar', volta(t * 12 + 930, -170, 1800), 668, .46, t, 640, 500, 320, 440); }
  },
  // na frente das figuras
  V1: {
    mata(g, t, M) { drawFire(g, 704, 740, 1.75, t); M.brasa(g, 704, 720, t); CD.flies(g, t, 40); g.save(); g.translate(640, 60); CD.flies(g, t + 9, 26); g.restore(); },
    rata(g, t, M) { g.save(); g.globalCompositeOperation = 'lighter'; Esc.brilho(g, 1336, 452, 210, '255,180,60', .16 + Math.sin(t * 2) * .06); for (const [x, y, r] of [[1505, 690, 120], [1580, 700, 90]]) Esc.brilho(g, x, y, r, '110,230,255', .3 + Math.sin(t * 1.6 + x) * .14); g.restore(); M.poeira(g, t, 60, '#fff3b0', { r: 2.1 }); },
    egito(g, t, M) { M.poeira(g, t, 70, '#ffd9a0', { vx: 90, vy: 5, r: 1.9, a: .6 }); g.save(); g.globalAlpha = .16; g.strokeStyle = '#ffd9a0'; g.lineWidth = 2.4; for (let i = 0; i < 12; i++) { const x = volta(hash2(i, 3, 2) * 2400 + t * 210, 0, 2400) - 400, y = 752 + hash2(i, 4, 2) * 100; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 110, y - 14, x + 240, y + 3); g.stroke(); } g.restore(); },
    tumba(g, t, M) { drawFire(g, 968, 642, 1.15, t); M.brasa(g, 968, 622, t, '255,140,50', 170); M.poeira(g, t, 80, '#ffe2a0', { vx: 3, vy: 6, r: 1.6, a: .75 }); },
    grecia(g, t, M) { const f = .5 + .5 * Math.abs(Math.sin(t * 7) * Math.sin(t * 3.1)); g.save(); g.globalCompositeOperation = 'lighter'; Esc.brilho(g, 1350, 455, 120, '255,240,150', f * .6); g.restore(); M.poeira(g, t, 40, '#ffffff', { vx: 14, vy: -5, r: 1.8, a: .7 }); },
    norte(g, t, M) { drawFire(g, 740, 754, 1.6, t); M.brasa(g, 740, 736, t); g.fillStyle = '#fff'; for (let i = 0; i < 120; i++) { const z = .5 + hash2(i, 3, 5) * 1.1; g.globalAlpha = .4 + z * .35; g.beginPath(); g.arc(volta(hash2(i, 1, 5) * 3000 + t * 34 * z + Math.sin(t + i) * 14, 0, 1760) - 70, volta(hash2(i, 2, 5) * 3000 + t * 58 * z, 0, 980) - 50, 1.9 * z, 0, TAU); g.fill(); } g.globalAlpha = 1; }
  },
  pinta(g, i, W, H, tc) {
    const m = this.M[i], id = m.id, I = this.img, t = G.t, pe = W < H, f = I[id + '-f']; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#04100d'; g.fillRect(0, 0, W, H); if (!f || f.pt < 1) return;
    // em pé a cena ocupa a parte de cima e os botões ficam embaixo; deitado ela cobre tudo
    const z = this.calmo ? 1 : 1 + smooth(0, 1, tc / 16) * .045, k = Math.max(W / 1600, H * (pe ? .7 : 1) / 900) * (pe ? 1 : 1.04) * z, fx = pe ? m.fx : 800, ox = clamp(W / 2 - fx * k, W - 1660 * k, 60 * k), alto = H * (Tela.h <= 480 ? 1 - 70 / Tela.h : .82), oy = pe ? -20 * k : clamp(alto - (Tela.h <= 480 ? 748 : 774) * k, H - 938 * k, 0); // os pés das figuras ficam logo acima da faixa
    const P = (d, fn) => { g.setTransform(k, 0, 0, k, ox - this.mx * d * k, oy - this.my * d * .4 * k); fn(); }, cam = n => { const q = I[id + '-' + n]; if (q && q.pt > 0) g.drawImage(q, -66, -40, 1732, 980); };
    P(10, () => { cam('f'); this.V0[id](g, t, this); }); P(30, () => { cam('m'); let j = 0; for (const q in PecasMenu[id]) if (!['cauda', 'corpo', 'peito', 'cobra'].includes(q)) this.figura(g, id, q, t, j++); this.V1[id](g, t, this); }); P(58, () => cam('p')); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  },
  draw(g, dt) {
    const W = G.W, H = G.H, N = this.M.length, pe = W < H; this.mx = lerp(this.mx, touch.on ? Math.sin(G.t * .2) * .5 : mouse.x / Tela.w - .5, .04); this.my = lerp(this.my, touch.on ? 0 : mouse.y / Tela.h - .5, .04);
    if ((this.ar = (this.ar || 0) - dt) < 0) { this.ar = .4; this.arruma(); } const ok = this.pronta(this.i); if (ok) { this.t += dt; this.k = Math.min(1, this.k + dt / 1.3); }
    // o passeio espera a pessoa: para com uma tela aberta ou com o foco na faixa, e só segue para uma cena já carregada
    if (this.t > this.D && ok && UI.open === 'titulo' && !this.calmo && (touch.on || !$('#mundos').matches(':hover')) && this.pronta((this.i + 1) % N)) { if (!this.mao || this.t > this.D * 2.5) { this.mao = 0; this.vai((this.i + 1) % N); } }
    const b = $('#mundos .on i'); if (b) b.style.transform = `scaleX(${this.calmo || this.mao ? 1 : clamp(this.t / this.D, 0, 1)})`;
    if (this.k >= 1 || !ok) { this.pinta(g, ok || this.de < 0 ? this.i : this.de, W, H, ok ? this.t : this.D); if (ok && this.k >= 1) this.de = -1; }
    else { const c = this.tmp && this.tmp.width === W && this.tmp.height === H ? this.tmp : this.tmp = mkCanvas(W, H); if (this.de >= 0) this.pinta(g, this.de, W, H, this.D); else { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#04100d'; g.fillRect(0, 0, W, H); } this.pinta(c.getContext('2d'), this.i, W, H, this.t); g.globalAlpha = smooth(0, 1, this.k); g.drawImage(c, 0, 0); g.globalAlpha = 1; }
    g.setTransform(1, 0, 0, 1, 0, 0); if (pe) { const v = g.createLinearGradient(0, H * .3, 0, H * .72); v.addColorStop(0, 'rgba(3,12,16,0)'); v.addColorStop(.55, 'rgba(3,12,16,.72)'); v.addColorStop(1, 'rgba(3,12,16,1)'); g.fillStyle = v; g.fillRect(0, H * .3, W, H); const c = g.createLinearGradient(0, 0, 0, H * .19); c.addColorStop(0, 'rgba(3,12,18,.78)'); c.addColorStop(1, 'rgba(3,12,18,0)'); g.fillStyle = c; g.fillRect(0, 0, W, H * .19); }
    else { const v = g.createLinearGradient(0, 0, W * .56, 0); v.addColorStop(0, 'rgba(3,12,18,.86)'); v.addColorStop(.55, 'rgba(3,12,18,.5)'); v.addColorStop(1, 'rgba(3,12,18,0)'); g.fillStyle = v; g.fillRect(0, 0, W, H); const b = g.createLinearGradient(0, H * .74, 0, H); b.addColorStop(0, 'rgba(3,10,14,0)'); b.addColorStop(1, 'rgba(3,10,14,.8)'); g.fillStyle = b; g.fillRect(0, H * .74, W, H); const c = g.createRadialGradient(W, 0, 0, W, 0, W * .36); c.addColorStop(0, 'rgba(3,12,18,.85)'); c.addColorStop(.5, 'rgba(3,12,18,.55)'); c.addColorStop(1, 'rgba(3,12,18,0)'); g.fillStyle = c; g.fillRect(W * .6, 0, W * .4, W * .37); } Gfx.bloom(g);
  },
  open() {
    Delirio.zera(); G.mode = 'title'; G.boss = null; G.p = null; const s = loadSave(); $('#continuar').hidden = !s; $('#novo').classList.toggle('prim', !s); if (s) { const n = LORD.filter(k => s.done && s.done[k]).length; $('#contInfo').textContent = (this.M.find(m => m.m.includes(s.map || 'mata')) || this.M[0]).n + ', day ' + s.day + ', level ' + (s.p.lvl || 1) + ', ' + n + ' of 7 muiraquitãs'; }
    const i = this.cartoes(s); if (!this.vis) { this.vis = true; this.i = i; this.de = -1; this.k = this.t = 0; } this.marca(); UI.show('titulo');
  },
  carrega(fn) { UI.show('carrega'); setTimeout(() => { fn(); if (G.mode !== 'title') { this.vis = false; this.solta(); } }, 60); }
};
{ // a faixa dos mundos: tocar mostra a paisagem, não leva o jogo até lá
  const F = $('#mundos'); F.innerHTML = Menu.M.map((m, i) => `<button data-mundo="${i}" style="--c:${m.c}" aria-label="View the landscape: ${m.n}"><img src="img/menu/${m.id}-c.webp?v=31" alt="" draggable="false"><span><b>${m.n}</b><small></small></span><i></i></button>`).join('');
  F.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { Som.init(); Menu.vai(+b.dataset.mundo, 1); } }); F.addEventListener('focusin', e => { const b = e.target.closest('button'); if (b && (document.body.classList.contains('pad') || document.body.classList.contains('foco'))) Menu.vai(+b.dataset.mundo, 1); });
}
addEventListener('load', () => { const c = document.createElement('img'); c.id = 'emblema'; c.alt = ''; try { const q = mkCanvas(200, 200), k = q.getContext('2d'); k.scale(5, 5); ICON.muiraquita(k); c.src = q.toDataURL(); $('#titulo .mn').prepend(c); } catch (e) { } });
const novoJogo = () => { Som.init(); localStorage.removeItem(SAVE); Menu.carrega(() => start(false)); };
$('#novo').onclick = () => { Som.init(); loadSave() ? UI.show('confirma') : novoJogo(); }; $('#continuar').onclick = () => { Som.init(); Menu.carrega(() => start(true)); };
$('#confSim').onclick = novoJogo; for (const b of $$('[data-menu]')) b.addEventListener('click', () => UI.show('titulo')); $('#comoB').onclick = () => UI.show('como'); $('#opcB').onclick = () => { Som.init(); UI.show('opcoes'); }; $('#verAbre').onclick = () => { Som.init(); Queda.play(() => UI.show('titulo')); }; // só mostra: não mexe no jogo salvo
$('#sair').onclick = () => { save(); Menu.open(); }; $('#tutoPula').onclick = e => { e.stopPropagation(); Tuto.skip(); }; $('#tuto').onclick = () => { if (touch.on && Tuto.on()) Tuto.dobra(); };
{ // os botões de opções existem no menu e na pausa
  const graf = () => $$('.grafB').forEach(b => { b.textContent = 'Graphics: ' + (Gfx.hq ? 'high' : 'light'); }), som = () => $$('.somB').forEach(b => { b.textContent = Som.mute ? 'Sound: off' : 'Sound: on'; }), tela = () => $$('.telaB').forEach(b => { b.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; });
  $$('.grafB').forEach(b => b.onclick = () => { Gfx.hq = !Gfx.hq; Gfx.fixed = true; try { localStorage.setItem('amazonia-graf', Gfx.hq ? '1' : '0'); } catch (e) { } graf(); }); $$('.somB').forEach(b => b.onclick = () => { Som.toggle(); som(); }); $$('.telaB').forEach(b => b.onclick = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => { }); }); addEventListener('fullscreenchange', tela);
  try { const v = localStorage.getItem('amazonia-graf'); if (v) { Gfx.hq = v === '1'; Gfx.fixed = true; } } catch (e) { } const sh = UI.show; UI.show = function (n) { sh.call(this, n); graf(); som(); tela(); };
}
Gfx.init(); resize(); Menu.open(); requestAnimationFrame(frame);
