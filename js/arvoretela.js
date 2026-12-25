'use strict';
// A tela da árvore: uma árvore de verdade por mapa. Os galhos acendem e dão folha conforme você aprende
const Copa = {
  aba: 'h', ramo: 0, cv: null, ch: '', ult: '', fila: [], selT: 0,
  // cores de cada mapa: céu, chão, casca, folhas, flor
  COR: {
    a: { ceu: ['#0c2a24', '#164a36', '#2c6a42'], casca: ['#2e1f14', '#5a3d26', '#8a6440', '#c09a68'], folha: ['#1f5a2c', '#2f7a38', '#4fa048', '#8cc85a'], flor: ['#ffd447', '#ff8ab0', '#fff0a0'], seco: '#24402e' },
    e: { ceu: ['#0c1434', '#3a2a5a', '#a85a3a'], casca: ['#3a2414', '#6a4426', '#9a6c3e', '#e0b070'], folha: ['#2a6a50', '#3f8a5c', '#7ab068', '#c8d078'], flor: ['#ffd447', '#5fd0e8', '#ffe9a0'], seco: '#4a4038' },
    g: { ceu: ['#123a6a', '#3a7ab0', '#e0b890'], casca: ['#3e362c', '#6a5e4c', '#948670', '#d0c4a8'], folha: ['#4a6a4a', '#6a8a5c', '#94ac78', '#d0dcb0'], flor: ['#3a2a4a', '#6a4a7a', '#fff'], seco: '#5a6a5c' }
  },
  uma() { return document.body.classList.contains('estreito'); }, // tela estreita: um galho por vez
  lugar(s, W, H) { const u = this.uma(), m = 5, x = u ? (s.c + .5) / 3 : (s.tr + (s.c + .5) / 3) / 3, q = u ? 0 : (s.tr - 1) * .012 * s.l; return [(u ? x : .035 + x * .93) * W + q * 0, H - 82 - s.l * ((H - 140) / (m - 1))]; },
  cena(g, W, H, m) {
    const C = this.COR[m], d = g.createLinearGradient(0, 0, 0, H); d.addColorStop(0, C.ceu[0]); d.addColorStop(.6, C.ceu[1]); d.addColorStop(1, C.ceu[2]); g.fillStyle = d; g.fillRect(0, 0, W, H); const R = rng(m === 'a' ? 5 : m === 'e' ? 9 : 14);
    if (m !== 'g') for (let i = 0; i < 70; i++) ell(g, R() * W, R() * H * .55, .5 + R(), .5 + R(), 'rgba(255,250,220,' + (.15 + R() * .5) + ')');
    if (m === 'a') {
      Esc.brilho(g, W * .66, H * .1, 90, '220,255,210', .35); ell(g, W * .66, H * .1, 20, 20, '#e8f6d8');
      for (let k = 0; k < 3; k++) { g.fillStyle = ['#12382a', '#0f3024', '#0a241b'][k]; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 24; x += 24) g.lineTo(x, H * (.55 + k * .13) - noise(x * .01 + k * 9, 3, 7) * 70 - Math.abs(Math.sin(x * .05 + k)) * 14); g.lineTo(W, H); g.fill(); }
      for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(200,240,210,.05)'; g.beginPath(); g.ellipse(W * R(), H * (.5 + i * .12), W * .4, 16, 0, 0, TAU); g.fill(); }
    } else if (m === 'e') {
      Esc.brilho(g, W * .5, H * .74, W * .4, '255,170,80', .5); ell(g, W * .5, H * .74, 44, 44, '#ffc870');
      for (const [x, s] of [[.16, 1], [.34, .62], [.84, 1.15]]) { const X = W * x, b = H * .84, w = 120 * s, h = 116 * s; poly(g, [X - w, b, X, b - h, X + w * .2, b], '#a86a38'); poly(g, [X + w * .2, b, X, b - h, X + w, b], '#5a3420'); for (let i = 1; i < 7; i++) limb(g, X - w * (1 - i / 7), b - h * i / 7, X + w * .2 * (1 - i / 7), b - h * i / 7, 1, 'rgba(60,30,14,.4)'); }
      g.fillStyle = '#7a4a28'; g.fillRect(0, H * .84, W, H); g.fillStyle = 'rgba(80,170,190,.5)'; g.beginPath(); g.moveTo(0, H * .9); g.quadraticCurveTo(W * .5, H * .86, W, H * .92); g.lineTo(W, H * .96); g.quadraticCurveTo(W * .5, H * .9, 0, H * .95); g.fill();
    } else {
      Esc.brilho(g, W * .2, H * .2, 160, '255,240,190', .6); ell(g, W * .2, H * .2, 26, 26, '#fff6d0'); for (let i = 0; i < 9; i++) ell(g, W * R(), H * (.12 + R() * .3), 46 + R() * 50, 11, 'rgba(255,255,255,.16)');
      lis(g, [-20, H * .8, W * .3, H * .5, W * .48, H * .34, W * .6, H * .42, W * .8, H * .6, W + 20, H * .8], 'rgba(120,140,180,.6)'); lis(g, [W * .36, H * .46, W * .48, H * .34, W * .58, H * .42, W * .5, H * .44], 'rgba(255,255,255,.6)');
      g.fillStyle = '#2f6a94'; g.fillRect(0, H * .76, W, H); for (let i = 0; i < 24; i++) limb(g, W * R(), H * (.78 + R() * .1), W * R() * .02 + W * R(), H * (.78 + R() * .1), .5, 'rgba(255,255,255,.05)');
      for (const x of [.1, .9]) { const X = W * x, b = H * .9; for (let i = -1; i < 2; i++) { g.fillStyle = '#e8e0d0'; g.fillRect(X + i * 26 - 6, b - 110, 12, 110); g.fillStyle = 'rgba(90,80,100,.3)'; g.fillRect(X + i * 26 + 1, b - 110, 5, 110); g.fillStyle = '#fff'; g.fillRect(X + i * 26 - 9, b - 114, 18, 6); } g.fillStyle = '#e8e0d0'; g.fillRect(X - 42, b - 128, 84, 14); poly(g, [X - 46, b - 128, X, b - 152, X + 46, b - 128], '#f4eee0'); }
      g.fillStyle = '#7a8a54'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, H * .9 - noise(x * .02, 4, 5) * 18); g.lineTo(W, H); g.fill();
    }
    const f = g.createLinearGradient(0, H * .8, 0, H); f.addColorStop(0, 'rgba(6,16,10,0)'); f.addColorStop(1, 'rgba(6,16,10,.72)'); g.fillStyle = f; g.fillRect(0, H * .7, W, H);
  },
  galho(g, x0, y0, x1, y1, w0, w1, C, on, cor) { // galho grosso que afina, com casca e seiva acesa
    const n = 12, cx = x0 + (x1 - x0) * .12, cy = y0 + (y1 - y0) * .62, P = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; P.push([u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1, lerp(w0, w1, t)]); }
    const faz = (k, c, dx = 0) => { const A = [], B = []; for (let i = 0; i <= n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], l = hyp(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = P[i][2] * k / 2; A.push([P[i][0] + nx * (w + dx), P[i][1] + ny * (w + dx)]); B.unshift([P[i][0] - nx * (w - dx), P[i][1] - ny * (w - dx)]); } g.fillStyle = c; g.beginPath(); [...A, ...B].forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); };
    faz(1.22, C.casca[0]); faz(1, C.casca[1]); faz(.55, C.casca[2], w0 * .1); faz(.16, C.casca[3], w0 * .2);
    if (on) { g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const [w, a] of [[9, .18], [4, .45], [1.6, .95]]) { g.strokeStyle = cor; g.globalAlpha = a; g.lineWidth = w; g.beginPath(); P.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); } g.restore(); }
  },
  pinta(W, H) {
    const m = Arvore.mapa(), S = SKILLS.filter(s => !this.uma() || s.tr === this.ramo), K = [m, W, H, this.uma() ? this.ramo : 'x', S.map(s => sk(s.id)).join('')].join('|'); if (this.cv && this.ch === K) return this.cv; const dp = Math.min(2, devicePixelRatio || 1), c = this.cv = this.cv || document.createElement('canvas'); this.ch = K; c.width = W * dp; c.height = H * dp; const g = c.getContext('2d'); g.setTransform(dp, 0, 0, dp, 0, 0); this.cena(g, W, H, m); const C = this.COR[m], R = rng(21), pos = s => this.lugar(s, W, H), nivel = S.reduce((a, s) => a + sk(s.id), 0);
    // raízes e tronco
    const X = W / 2, w = this.uma() ? 54 : 84; for (const q of [-2, -1, 1, 2]) this.galho(g, X, H - 26, X + q * w * .9, H + 14, w * .42, 6, C); lis(g, [X - w * .56, H + 6, X - w * .36, H - 26, X - w * .3, H - 60, X + w * .3, H - 60, X + w * .36, H - 26, X + w * .56, H + 6], C.casca[1]);
    const ra = S.filter(s => !s.req); for (const s of ra) { const [x, y] = pos(s); this.galho(g, X, H - 22, x, y, w * .5, 22, C, sk(s.id), TREES[s.tr][2]); }
    for (const s of S) for (const r of s.req || []) { const q = SKILLS.find(z => z.id === r), [a, b] = pos(q), [x, y] = pos(s); this.galho(g, a, b, x, y, 19 - s.l * 2.4, 13 - s.l * 1.8, C, sk(r) && sk(s.id), TREES[s.tr][2]); }
    for (let i = 0; i < 16; i++) { const y = H - R() * 60, x = X + (R() - .5) * w * .5; curve(g, [x, y, x + 3, y - 9, x - 1, y - 18], 1.6, i % 2 ? C.casca[0] : C.casca[2]); }
    // copa: quanto mais graus, mais folha e flor
    for (const s of S) {
      const [x, y] = pos(s), r = sk(s.id), n = r ? 16 + r * 12 : 7; for (let i = 0; i < n; i++) { const a = R() * TAU, d = 24 + R() * (r ? 26 : 12), fx = x + Math.cos(a) * d * 1.15, fy = y + Math.sin(a) * d * .85; leafy(g, fx, fy, m === 'g' ? 15 : 12 + R() * 6, m === 'g' ? 3.2 : 5.4, a + (R() - .5) * 1.4, r ? C.folha[R() * 4 | 0] : C.seco); }
      if (r) { Esc.brilho(g, x, y, 60, this.rgb(TREES[s.tr][2]), .34); for (let i = 0; i < r * 3; i++) { const a = R() * TAU, d = 34 + R() * 16, c = C.flor[i % 3]; if (m === 'g') { ell(g, x + Math.cos(a) * d, y + Math.sin(a) * d * .85, 3.4, 4.6, c === '#fff' ? '#8a9a5a' : c, .3); } else for (let q = 0; q < 5; q++) ell(g, x + Math.cos(a) * d + Math.cos(q * 1.26) * 3, y + Math.sin(a) * d * .85 + Math.sin(q * 1.26) * 3, 2.2, 2.2, c); } }
    }
    if (m === 'a') for (let i = 0; i < 6; i++) { const x = W * (.08 + i * .17), l = 40 + R() * 70; curve(g, [x, 0, x + 12, l * .5, x - 4, l], 2.4, '#2f5a2c'); for (let q = 1; q < 6; q++) leafy(g, x + 5, l * q / 6, 9, 4, q % 2 ? .4 : 2.7, '#3f7a38'); }
    if (nivel > 20) for (let i = 0; i < 26; i++) Esc.brilho(g, R() * W, R() * H * .8, 7, '255,240,160', .5); return c;
  },
  rgb: h => { const n = parseInt(h.slice(1), 16); return (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255); },
  bolas: (r, m) => '<b class="gr3">' + Array.from({ length: m }, (_, i) => `<i class="${i < r ? 'on' : ''}"></i>`).join('') + '</b>',
  habil() {
    const E = $('#arvores'), u = this.uma(); if (u) { const s = SKILLS.find(q => q.id === UI.sel); if (s && this.ult !== UI.sel) this.ramo = s.tr; } this.ult = UI.sel; const pts = i => SKILLS.filter(s => s.tr === i).reduce((a, s) => a + sk(s.id), 0);
    E.innerHTML = `<div class="rms ${u ? 'uma' : ''}">${TREES.map((t, i) => u ? `<button class="rm ${i === this.ramo ? 'on' : ''}" data-r="${i}" style="--c:${t[2]}"><b>${t[0]}</b><small>${pts(i)} graus</small></button>` : `<div class="rm" style="--c:${t[2]}"><b>${t[0]}</b><small>${t[1]}</small></div>`).join('')}</div><div class="copa"></div>`;
    const D = E.lastElementChild, W = Math.max(280, D.clientWidth || 640), H = D.clientHeight || 480, c = this.pinta(W, H); c.className = 'fundo'; D.append(c); const S = SKILLS.filter(s => !u || s.tr === this.ramo);
    D.insertAdjacentHTML('beforeend', S.map(s => { const w = canLearn(s), r = sk(s.id), [x, y] = this.lugar(s, W, H); return `<button class="no ${s.sp ? 'mag' : ''} ${r ? 'tem' : ''} ${r >= s.max ? 'max' : ''} ${!w ? 'pode' : ''} ${UI.sel === s.id ? 'sel' : ''}" data-s="${s.id}" aria-label="${s.n}, ${r} de ${s.max}" style="--c:${TREES[s.tr][2]};left:${x / W * 100}%;top:${y / H * 100}%"><img src="${icon(s.ic)}" alt="">${this.bolas(r, s.max)}<em>${s.n}</em></button>`; }).join(''));
  },
  chefes() {
    const L = Dons.lista().sort((x, y) => Dons.tem(y) - Dons.tem(x)); $('#arvores').innerHTML = `<div class="chs">${L.map(k => { const t = Dons.tem(k), it = Dons.item(k), no = (q, ic) => { const id = q + ':' + k, r = sk(id), w = Arvore.podeC(id); return `<button class="no nc ${r ? 'tem' : ''} ${r > 2 ? 'max' : ''} ${!w ? 'pode' : ''} ${UI.sel === id ? 'sel' : ''}" data-s="${id}" aria-label="${Arvore.nomeC(id)}, ${r} de 3"><img ${q === 'D' ? `data-ic="${ic}"` : `src="${icon(ic)}"`} alt="">${Copa.bolas(r, 3)}</button>`; }; return t ? `<div class="chf" style="--c:rgb(${Dons.D[k].c})"><h4>${Dons.dono(k)}</h4><div>${no('D', 'd_' + k)}${it ? no('I', it) : ''}</div></div>` : `<div class="chf nao"><h4>${Dons.dono(k)}</h4><div><u>?</u></div><small>Vença para abrir</small></div>`; }).join('')}</div>`; this.medalha();
  },
  medalha: () => { const i = $('#arvores img[data-ic]'); if (!i || UI.open !== 'habil') return; const k = i.dataset.ic, f = () => { i.src = icon(k); i.removeAttribute('data-ic'); }; if (iconCache[k]) { f(); return Copa.medalha(); } f(); requestAnimationFrame(Copa.medalha); },
  info() {
    const E = $('#hbInfo'); if (this.aba === 'c') {
      const id = UI.sel; if (!/:/.test(id)) { E.innerHTML = `<div class="tx"><b>Os troféus viram força</b><p>Vença um chefe deste mapa para melhorar o poder e o item que ele deixou. Cada chefe dá 3 essências. Guardas de elite também deixam essência.</p></div>`; return; }
      const [t, k] = id.split(':'), r = sk(id), w = Arvore.podeC(id), pr = Arvore.preco(r), it = Dons.item(k), falta = t === 'I' && it && !G.p.inv[it]; E.innerHTML = `<img src="${icon(t === 'D' ? 'd_' + k : it)}" alt=""><div class="tx"><b>${Arvore.nomeC(id)}</b><small>${t === 'D' ? 'Poder' : { arma: 'Arma', armadura: 'Armadura', reliquia: 'Relíquia' }[Arvore.tipoI(it)]} · ${Dons.dono(k)}</small><p>${r ? '<u>Agora</u> ' + Arvore.textoC(id, r) : t === 'D' ? Dons.D[k].d : ITEMS[it].d}</p>${r < 3 ? `<p class="px"><u>Grau ${r + 1}</u> ${Arvore.textoC(id, r + 1)}</p>` : ''}${falta ? '<p class="av">Este item não está com você. Pegue de volta para sentir a melhoria.</p>' : ''}</div><button id="aprender" ${w ? 'disabled' : ''}>${w || `Melhorar, ${pr} ${pr > 1 ? 'essências' : 'essência'}`}</button>`; return;
    }
    const s = SKILLS.find(q => q.id === UI.sel) || SKILLS[0], r = sk(s.id), w = canLearn(s); E.innerHTML = `<img src="${icon(s.ic)}" alt=""><div class="tx"><b>${s.n}</b><small>${s.sp ? 'Magia' + (touch.on ? '' : ', tecla ' + (Teclas.nome ? Teclas.nome('Key' + SPELLS[s.sp].k) : SPELLS[s.sp].k)) : 'Sempre ativa'} · grau ${r} de ${s.max}</small><p>${r ? '<u>Agora</u> ' + s.d(r) : s.d(1)}</p>${r && r < s.max ? `<p class="px"><u>Grau ${r + 1}</u> ${s.d(r + 1)}</p>` : ''}</div><button id="aprender" ${w ? 'disabled' : ''}>${w || (r ? 'Melhorar, 1 ponto' : 'Aprender, 1 ponto')}</button>`;
  }
};
UI.tree = function () {
  const fa = document.activeElement, fk = fa && fa.closest && fa.closest('#habil') ? fa.dataset.s || fa.id || (fa.dataset.r !== undefined ? 'sel' : '') : 'sel'; // o foco do controle não se perde quando a tela se redesenha
  const p = G.p, c = Copa.aba === 'c', e = Arvore.livre(); if (c && !/:/.test(UI.sel)) { const k = Dons.ganhos()[0]; if (k) UI.sel = 'D:' + k; } if (!c && /:/.test(UI.sel)) UI.sel = SKILLS[0].id; $('#habil').dataset.m = Arvore.mapa(); $('#habil h2').textContent = Arvore.NOME[Arvore.mapa()];
  $('#hbPts').innerHTML = `<span>Nível ${p.lvl}</span><span class="xpb" title="Experiência"><i style="width:${p.lvl < MAXLVL ? p.xp / need(p.lvl) * 100 : 100}%"></i></span><span class="pt ${p.pts ? 'on' : ''}">${p.pts} ${p.pts === 1 ? 'ponto' : 'pontos'}</span><span class="es ${e > 0 ? 'on' : ''}"><img src="${icon('essencia')}" alt="">${e} ${e === 1 ? 'essência' : 'essências'}</span>`;
  $('#hbAbas').innerHTML = `<button id="hbA_h" class="${c ? '' : 'on'}">Habilidades${p.pts ? ` <em>${p.pts}</em>` : ''}</button><button id="hbA_c" class="${c ? 'on' : ''}">Chefões${e > 0 && Dons.ganhos().length ? ` <em>${e}</em>` : ''}</button>`; c ? Copa.chefes() : Copa.habil(); Copa.info(); $('#hbReset').textContent = c ? 'Devolver as essências' : 'Devolver todos os pontos'; if (fk && !touch.on && UI.open === 'habil') { const b = $(`#arvores [data-s="${fk}"]`) || fk !== 'sel' && document.getElementById(fk) || $('#arvores .no.sel') || $('#arvores .no'); if (b && b !== document.activeElement && !b.disabled) b.focus({ preventScroll: true }); }
};
{
  const a = document.createElement('div'); a.id = 'hbAbas'; $('#arvores').before(a); a.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { Copa.aba = b.id.slice(-1); $('#habil .cx').scrollTop = 0; Som.tone(560, 700, .05, .05); b.blur(); UI.tree(); } });
  // um toque escolhe; tocar de novo no que já está escolhido aprende
  $('#arvores').addEventListener('click', e => { const r = e.target.closest('.rm[data-r]'); if (r) { Copa.ramo = +r.dataset.r; const s = SKILLS.find(q => q.tr === Copa.ramo); UI.sel = s.id; return UI.tree(); } const b = e.target.closest('.no'); if (!b) return; const id = b.dataset.s; if (id === UI.sel) { id.includes(':') ? Arvore.sobe(id) : learn(SKILLS.find(s => s.id === id)); Copa.brilha = id; } }, true);
  $('#arvores').addEventListener('click', () => { if (!Copa.brilha) return; const b = $(`#arvores [data-s="${Copa.brilha}"]`); Copa.brilha = ''; if (b) b.classList.add('nova'); });
  $('#hbInfo').addEventListener('click', e => { if (e.target.id !== 'aprender' || !UI.sel.includes(':')) return; e.stopImmediatePropagation(); Arvore.sobe(UI.sel); UI.tree(); }, true);
  $('#hbReset').onclick = () => { Copa.aba === 'c' ? Arvore.devolve() : resetSkills(); UI.tree(); };
  $('#arvores').addEventListener('focusin', e => { const b = e.target.closest('.no'); if (!b || b.dataset.s === UI.sel || !(document.body.classList.contains('foco') || typeof Controle !== 'undefined' && Controle.on)) return; UI.sel = b.dataset.s; $$('#arvores .no').forEach(q => q.classList.toggle('sel', q === b)); Copa.ult = UI.sel; Copa.info(); }); // com controle ou setas, passar por cima já mostra
  // no celular a árvore abre mostrando a habilidade escolhida, que costuma estar perto da raiz
  const sh = UI.show; UI.show = function (n) { if (n === 'habil' && document.activeElement) document.activeElement.blur(); sh.call(this, n); if (n !== 'habil') return; UI.tree(); const C = $('#habil .cx'), b = $('#arvores .no.sel'); C.scrollTop = 0; if (b && C.scrollHeight > C.clientHeight + 40 && Copa.aba === 'h') { const y = b.offsetTop + b.parentElement.offsetTop; C.scrollTop = Math.max(0, y - C.clientHeight * .42); } };
  let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (UI.open === 'habil') UI.tree(); }, 180); });
  // a barra do jogo também avisa quando há essência sobrando
  const sp = UI.spells; UI.spells = function () { sp.call(this); const e = Arvore.livre(); if (e > 0 && Dons.ganhos().length) $('#nivel').insertAdjacentHTML('beforeend', ` <em class="ess">${e} ess.</em>`); };
}
