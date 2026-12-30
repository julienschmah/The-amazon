'use strict';
// Dons: cada chefe vencido entrega um poder que só ele tem. Três cabem na mão; cada mundo guarda a sua escolha
const Dons = {
  D: {}, at: {}, fila: [], hist: [], esp: 0, ate: 0, sel: 0, TECLA: ['Y', 'U', 'N'],
  L: { a: ['saci', 'curupira', 'iara', 'boitata', 'matinta', 'mula', 'mapinguari', 'anaconda', 'boto', 'cuca', 'jacareacu', 'barao', 'itaguacu', 'arata', 'comandante', 'teju', 'boiuna'], e: [...DEUSES, 'ammit', 'cleopatra'], g: [...FERAG.map(f => f[0]), ...OLIMPO, 'cronos'] },
  // n: nome, cd: recarga, c: cor, d: descrição, f(p, a, t, m): o golpe. Devolver false quer dizer que não havia em quem usar
  cria(k, n, cd, c, d, f) { this.D[k] = { n, cd, c, d, f }; },
  mapa: () => naGrecia() ? 'g' : noNilo() ? 'e' : 'a',
  fera: k => FERAG.findIndex(f => f[0] === k),
  tem(k) { const i = this.fera(k); return i < 0 ? has(k) : !!G.opened['gr_m' + i]; },
  item(k) { const i = this.fera(k); return i < 0 ? PREMIO[k] : FERAG[i][3]; },
  dono: k => (LEGENDS[k] || ANIMALS[k]).n.split(',')[0],
  lista() { return this.L[this.mapa()].filter(k => k !== 'teju' || this.tem(k)); }, // o que é segredo só aparece depois de vencido
  ganhos() { return this.lista().filter(k => this.tem(k)); },
  mao() { const O = G.opened.dons || (G.opened.dons = {}), m = this.mapa(), a = O[m] || (O[m] = [null, null, null]); for (let i = 0; i < 3; i++) if (a[i] && (!this.D[a[i]] || !this.tem(a[i]))) a[i] = null; return a; },
  on(k) { return (this.at[k] || 0) > G.t; },
  liga(k, s) { this.at[k] = G.t + s; },
  zera() { this.at = {}; this.hist = []; },
  carrega() { // jogo salvo de antes dos dons: quem já venceu o chefe recebe o poder
    this.zera(); this.fila = []; const novo = !G.opened.dons, n = this.ganhos().length, a = this.mao(); if (a.every(k => !k)) this.ganhos().slice(-3).forEach((k, i) => { a[i] = k; });
    if (novo && n) setTimeout(() => UI.msg('Novidade: os chefes que você já venceu deram ' + (n > 1 ? n + ' poderes' : 'um poder') + '. ' + (touch.on ? 'Os botões redondos ficam perto do Atacar.' : 'Use com Y, U e N. Troque com L.'), '#ffe14d'), 2600); UI.dirty = true;
  },
  ganha(k) { if (!this.D[k]) return; const a = this.mao(); let i = a.indexOf(k); if (i < 0 && (i = a.indexOf(null)) >= 0) a[i] = k; this.fila.push(k); this.esp = 2.4; if (k === 'cronos') this.ate = performance.now() + 7000; UI.dirty = true; save(); },
  mostra(k) {
    const q = this.D[k], i = this.mao().indexOf(k), it = this.item(k); Som.play('nivel'); $('#premio h2').textContent = 'Poder novo: ' + q.n;
    $('#premio p').textContent = q.d + '\n\n' + (i < 0 ? 'Seus três espaços estão cheios. Escolha qual levar na tela de poderes.' : touch.on ? 'Ele já está num dos botões redondos, perto do Atacar.' : 'Ele já está na tecla ' + this.TECLA[i] + '.') + (it ? '\nItem só deste chefe: ' + ITEMS[it].n + '.' : ''); UI.prize('d_' + k); $('#premioDons').hidden = false;
  },
  tick(dt) {
    if (!this.fila.length) return; if (G.mode !== 'play' || UI.open || G.boss || Outro.cena || Barco.corta || Chegada.k || performance.now() < this.ate) { if (UI.open || G.mode !== 'play') this.esp = .8; return; }
    if ((this.esp -= dt) < 0) { this.esp = .8; this.mostra(this.fila.shift()); }
  },
  passo(dt) { // lembra os últimos cinco segundos, para a areia do tempo
    const p = G.p; if ((this.ht = (this.ht || 0) - dt) > 0) return; this.ht = .25; this.hist.push([p.x, p.y, p.hp]); if (this.hist.length > 20) this.hist.shift();
  },
  usa(i) {
    const p = G.p, k = p && this.mao()[i]; if (G.mode !== 'play' || UI.open || Base.on || Outro.cena || Tuto.on() || Chegada.k) return; if (!k) { if (this.ganhos().length) UI.show('dons'); return; }
    const q = this.D[k], id = 'd_' + k, r = (p.scd[id] || 0) - G.t; if (r > 0) { if (!(this.av > G.t)) { this.av = G.t + 1; text(p.x, p.y - 70, 'Volta em ' + Math.ceil(r) + ' s', '#cfd8ff'); } return; }
    let a = p.aim, t; if (touch.on) { const f = this.foes(p.x, p.y, 460)[0]; t = f ? { x: f.x, y: f.y } : { x: p.x + Math.cos(a) * 190, y: p.y + Math.sin(a) * 190 }; if (f) a = Math.atan2(f.y - p.y, f.x - p.x); } else { t = toWorld(mouse.x, mouse.y); const d = hyp(t.x - p.x, t.y - p.y); if (d > 420) { t.x = p.x + (t.x - p.x) / d * 420; t.y = p.y + (t.y - p.y) / d * 420; } a = Math.atan2(t.y - p.y, t.x - p.x); }
    const x = p.x, y = p.y; if (q.f(p, a, t, dmgMul('s')) === false) return UI.msg('Nenhum inimigo por perto para esse poder.', '#ffd9a0'); p.scd[id] = G.t + q.cd; p.casting = .3; this.surge(k, x, y, a); UI.dirty = true;
  },
  // ---------- ajudas dos golpes ----------
  foes: (x, y, r) => nearFoes(x, y, r).filter(e => e.def.dmg || e.boss),
  Z(x, y, t, o) { return zE(x, y, t, Object.assign({ don: 1 }, o)); },
  prende(e, s) { e.root = Math.max(e.root || 0, s); },
  leva(e, a, v, dt) { const k = e.boss ? .12 : 1; e.x += Math.cos(a) * v * k * dt; e.y += Math.sin(a) * v * k * dt; },
  toca: (e, x, y, r) => hyp(e.x - x, e.y - y) < r + e.r || !!e.segs && e.segs.some(s => hyp(s.x - x, s.y - y) < r + e.r * .6),
  cura(n, mudo) { const p = G.p; if (p.hp <= 0) return; p.hp = Math.min(p.maxhp, p.hp + n); if (!mudo) text(p.x, p.y - 66, '+' + Math.round(n), '#8dffa8'); },
  apaga(fn) { for (const s of G.shots) if (s.o === 'e' && !s.dead && fn(s)) { s.dead = true; part(s.x, s.y, 4, '#fff', { size: 3, glow: 1 }); } },
  cada(z, dt, s) { z.tk = (z.tk === undefined ? 0 : z.tk) - dt; if (z.tk > 0) return false; z.tk = s; return true; },
  abre: (z, s = .25) => Math.min(1, (z.l - z.t) / s, z.t / s),
  raio(g, x0, y0, x1, y1, k, c, sem) { const R = rng(sem | 0), P = [x0, y0], n = Math.max(4, hyp(x1 - x0, y1 - y0) / 34 | 0); for (let i = 1; i < n; i++) P.push(lerp(x0, x1, i / n) + (R() - .5) * 38, lerp(y0, y1, i / n) + (R() - .5) * 26); P.push(x1, y1); g.lineCap = g.lineJoin = 'round'; for (const [w, q] of [[17, 'rgba(' + c + ',' + k * .35 + ')'], [7, 'rgba(' + c + ',' + k * .85 + ')'], [2.6, 'rgba(255,255,255,' + k + ')']]) { g.strokeStyle = q; g.lineWidth = w; g.beginPath(); g.moveTo(P[0], P[1]); for (let i = 2; i < P.length; i += 2) g.lineTo(P[i], P[i + 1]); g.stroke(); } },
  // ---------- a figura do chefe, desenhada uma vez e guardada ----------
  img: {},
  figura(k) {
    if (this.img[k]) return this.img[k]; const c = this.img[k] = mkCanvas(420, 440), g = c.getContext('2d'); g.translate(210, 390); const cobra = k === 'boitata' || k === 'boiuna' || k === 'anaconda';
    try { DRAW[k === 'anaconda' ? 'boiuna' : k](g, falso(k, { solto: 1, po: POSE.para.slice(), t: 0, ph: 0, def: LEGENDS[k] || ANIMALS[k], tall: TALL[k] || 60, r: 30, segs: cobra ? Array.from({ length: 24 }, (_, j) => ({ x: -j * 11, y: Math.sin(j * .5) * 16 })) : undefined })); } catch (e) { console.warn('dom', k, e); }
    if (k === 'anaconda') { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(128,132,30,.55)'; g.fillRect(0, 0, 420, 440); } return c;
  },
  pinta(g, k, x, y, s, f = 1) { const c = this.figura(k); g.save(); g.translate(x, y); g.scale(s * f, s); g.drawImage(c, -210, -390); g.restore(); },
  surge(k, x, y, a) { // o dono do poder aparece atrás do herói, feito de luz
    const c = this.D[k].c, f = Math.cos(a) < 0 ? -1 : 1, s = k === 'cronos' || k === 'ammit' || k === 'teju' ? .62 : .8; Som.tone(220, 660, .35, .1, 'triangle'); part(x, y, 18, ['rgb(' + c + ')', '#fff'], { up: 190, spd: 120, glow: 1 });
    this.Z(x, y, 1.05, { lz: 190, dd(g, z, k2) { elip(g, x, y, 26 + (1 - k2) * 90, 'rgba(' + c + ',' + k2 * .7 + ')', 5 * k2 + 1, (26 + (1 - k2) * 90) * .6); }, cc(g, z, k2) { const u = 1 - k2, q = Math.min(1, u * 5, k2 * 2.2); g.save(); g.globalCompositeOperation = 'lighter'; Esc.brilho(g, x, y - 90, 170, c, .3 * q); g.restore(); g.globalAlpha = q * .72; Dons.pinta(g, k, x - f * 26, y - 14 - u * 34, s, f); } });
  }
};
// ---------- medalhas: o rosto de cada chefe num aro de ouro, jade ou bronze ----------
Dons.ROSTO = { saci: [-4, -155, 50], curupira: [-2, -150, 52], iara: [0, -85, 46], boitata: [16, -16, 44], matinta: [0, -138, 54], mula: [84, -165, 66], mapinguari: [7, -165, 64], anaconda: [11, -30, 60], boto: [7, -155, 50], cuca: [24, -122, 56], jacareacu: [64, -73, 62], comandante: [5, -170, 60], barao: [4, -176, 54], itaguacu: [4, -176, 62], arata: [0, -75, 92], boiuna: [11, -30, 60], teju: [70, -70, 70], sobek: [36, -218, 70], bastet: [0, -205, 56], tot: [6, -214, 62], anubis: [11, -222, 66], horus: [5, -215, 58], isis: [5, -220, 60], osiris: [5, -228, 64], seth: [20, -218, 64], ra: [7, -222, 66], ammit: [80, -167, 66], cleopatra: [5, -198, 58], hermes: [5, -212, 56], dioniso: [5, -212, 56], demeter: [5, -214, 60], artemis: [5, -208, 56], apolo: [8, -212, 62], hefesto: [5, -220, 60], ares: [2, -218, 66], afrodite: [5, -210, 52], atena: [5, -214, 62], poseidon: [7, -218, 62], hades: [5, -222, 62], hera: [5, -220, 64], zeus: [5, -244, 64], cronos: [2, -300, 84], minotauro: [9, -165, 58], medusa: [0, -118, 50], hidra: [30, -165, 80], leaon: [50, -55, 50], ciclope: [5, -185, 54] };
Dons.icones = m => { for (const k of Dons.L[m]) ICON['d_' + k] = g => {
  const [x, y, r] = Dons.ROSTO[k], A = { a: ['#8ff0b8', '#1f7a52', '#0a2a1e'], e: ['#ffe28a', '#b8801c', '#3a240a'], g: ['#eaf4ff', '#5f8ac8', '#14244a'], n: ['#dfe8f0', '#7a5ac8', '#161a38'], p: ['#ffe9a8', '#1f8a9a', '#06263a'] }[m], c = Dons.D[k].c; ell(g, 20, 20, 19.4, 19.4, A[2]); g.strokeStyle = deg(g, 1, 39, A[0], A[1]); g.lineWidth = 2.6; g.beginPath(); g.arc(20, 20, 17.6, 0, TAU); g.stroke();
  g.save(); g.beginPath(); g.arc(20, 20, 16.2, 0, TAU); g.clip(); const q = g.createRadialGradient(20, 14, 2, 20, 20, 19); q.addColorStop(0, 'rgb(' + c + ')'); q.addColorStop(1, A[2]); g.fillStyle = q; g.fillRect(0, 0, 40, 40); if (k === 'teju') { g.translate(20, 20); g.scale(.82, .82); g.translate(-20, -20); ICON.brasateju(g); } else g.drawImage(Dons.figura(k), 210 + x - r, 390 + y - r, r * 2, r * 2, 3.8, 3.8, 32.4, 32.4); g.restore(); ell(g, 13, 7.4, 5, 1.8, 'rgba(255,255,255,.35)', -.5);
}; }; for (const m in Dons.L) Dons.icones(m);
// ---------- encaixes: o que os poderes mudam enquanto duram ----------
{ const DEFESA = { itaguacu: .4, leaon: .2, afrodite: .5 }, SALVA = ['saci', 'matinta', 'isis', 'hades', 'cleopatra', 'cronos'];
  const h = hurt; hurt = function (d, x, y, ex = {}) { // golpes de chefe não passam enquanto o corpo é vento, sombra ou pena
    if (!ex.dot) { if (SALVA.some(k => Dons.on(k))) return false; for (const k in DEFESA) if (Dons.on(k)) d *= DEFESA[k]; } const r = h(d, x, y, ex);
    if (r && !ex.dot && Dons.on('leaon')) { const p = G.p, e = Dons.foes(p.x, p.y, 210)[0]; if (e) { hitEnt(e, 34 * dmgMul('s'), Math.atan2(e.y - p.y, e.x - p.x)); part(e.x, e.y - 20, 10, ['#ffd447', '#fff'], { up: 140, glow: 1 }); } } return r;
  };
  const b = hitEnt; hitEnt = function (e, d, a, ex = {}) { const v = !ex.dot && !e.dead && !e.immune && G.p; if (v && Dons.on('hades')) { Dons.at.hades = 0; d *= 3; text(e.x, e.y - (e.tall || 30) - 34, 'Das sombras!', '#9affe0'); part(e.x, e.y - 20, 24, ['#5affd0', '#1a2a3a', '#fff'], { up: 190, spd: 170, glow: 1 }); G.shake = Math.max(G.shake, 9); } const r = b(e, d, a, ex); if (v && Dons.on('ares')) Dons.cura(2.5, 1); return r; };
  const m = dmgMul; dmgMul = k => m(k) * (Dons.on('ares') ? 1.5 : 1); const l = ligeiro; ligeiro = (...q) => l(...q) + (Dons.on('saci') ? .45 : 0) + (Dons.on('matinta') ? .7 : 0) + (Dons.on('hermes') ? .35 : 0) + (Dons.on('ares') ? .15 : 0) + (Dons.on('hades') ? .15 : 0);
  // a hora parada: bichos, tiros e golpes que já existiam ficam congelados; o que o herói faz depois continua valendo
  const ue = updEnts; updEnts = function (dt) { if (!Dons.on('cronos')) return ue(dt); for (const e of G.ents) e.flash -= dt; G.ents = G.ents.filter(e => !e.dead); };
  const us = updShots; updShots = function (dt) { if (!Dons.on('cronos')) return us(dt); const E = G.shots.filter(s => s.o === 'e'); G.shots = G.shots.filter(s => s.o !== 'e'); us(dt); G.shots.push(...E.filter(s => !s.dead)); };
  const uz = updZones; updZones = function (dt) { if (!Dons.on('cronos')) return uz(dt); const P = G.zones.filter(z => z.pausa); G.zones = G.zones.filter(z => !z.pausa); uz(dt); if (Dons.on('cronos')) G.zones.push(...P); };
  const s = start; start = function (...q) { Dons.zera(); const r = s.apply(this, q); Dons.carrega(); return r; }; const rs = respawn; respawn = function () { Dons.zera(); rs(); }; const tr = Hist.travel; Hist.travel = function (...q) { Dons.zera(); const r = tr.apply(this, q); UI.dirty = true; return r; };
  const bd = bossDown; bossDown = function (e) { const novo = !has(e.type); bd(e); Dons.at.cronos = 0; if (novo && has(e.type)) Dons.ganha(e.type); }; const vf = Grecia.vence; Grecia.vence = function (e) { const novo = !this.livreM(e.fera); vf.call(this, e); if (novo) Dons.ganha(FERAG[e.fera][0]); };
  const sb = startBoss; startBoss = function (...q) { Dons.hist = []; return sb.apply(this, q); }; const u = updPlayer; updPlayer = function (dt) { u(dt); if (G.mode === 'play') Dons.passo(dt); };
  const li = light; light = function (...q) { if (G.fires) for (const z of G.zones) if (z.lz) G.fires.push([z.x, z.y - 20, z.lz, 1]); li(...q); };
  const dp = drawPlayer; drawPlayer = function (g) { const p = G.p; if (UI.open === 'cena' || !p.scd) return dp(g); if (Dons.on('matinta')) return Dons.ave(g, p); if (Dons.on('hades')) { const o = g.globalAlpha; g.globalAlpha = o * .32; dp(g); g.globalAlpha = o; return; } dp(g); };
}
// ---------- barra, teclas e a tela de escolha ----------
{ const el = document.createElement('div'); el.id = 'dons'; $('#hud').insertBefore(el, $('#magias').nextSibling); el.addEventListener('pointerdown', e => { const s = e.target.closest('.dn'); if (s) { e.preventDefault(); Dons.usa(+s.dataset.d); } });
  const T1 = document.createElement('section'); T1.id = 'donsT'; T1.className = 'tela painel'; T1.hidden = true; T1.innerHTML = '<div class="cx"><header><h2>Poderes dos chefes</h2><span id="dnN"></span><button class="x">Fechar</button></header><p id="dnA"></p><div id="dnM"></div><div id="dnL"></div></div>'; $('#habil').after(T1); T1.querySelector('.x').onclick = () => UI.show('');
  const bt = document.createElement('button'); bt.id = 'premioDons'; bt.className = 'b2'; bt.textContent = 'Escolher poderes'; bt.hidden = true; $('#premio .cx').appendChild(bt); bt.onclick = () => UI.show('dons');
  const abre = t => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => UI.show('dons'); return b; }; { const b = abre('Poderes dos chefes'); b.id = 'hbDons'; $('#hbPts').after(b); $('#habilB').after(abre('Poderes dos chefes')); }
  const sh = UI.show; UI.show = function (n) { if (n === 'dons') n = 'donsT'; bt.hidden = true; sh.call(this, n); if (n === 'donsT') { const a = Dons.mao(), v = a.indexOf(null); Dons.sel = v < 0 ? 0 : v; this.donsT(); } };
  UI.donsT = function () {
    const L = Dons.lista(), n = Dons.ganhos().length, a = Dons.mao(), K = i => touch.on ? i + 1 : Dons.TECLA[i]; $('#dnN').textContent = n + ' de ' + L.length; $('#dnA').textContent = n ? 'Você leva três por vez. Toque num espaço e depois no poder que quer pôr nele.' : 'Cada chefe vencido entrega um item e um poder que só ele tem. Vença o primeiro para começar.';
    $('#dnM').innerHTML = a.map((k, i) => `<button class="dm ${i === Dons.sel ? 'sel' : ''}" data-i="${i}"><u>${K(i)}</u>${k ? `<img src="${icon('d_' + k)}" alt=""><b>${Dons.D[k].n}</b>` : '<b>Vazio</b>'}</button>`).join('');
    $('#dnL').innerHTML = [...L].sort((x, y) => Dons.tem(y) - Dons.tem(x)).map(k => { const q = Dons.D[k], t = Dons.tem(k), i = a.indexOf(k), it = Dons.item(k); return t ? `<button class="dc ${i >= 0 ? 'on' : ''}" data-k="${k}"><img data-ic="d_${k}" alt=""><span><b>${q.n}${i >= 0 ? ` <em>${K(i)}</em>` : ''}</b><small>${Dons.dono(k)} · recarga ${q.cd} s</small><i>${q.d}</i>${it ? `<small class="ex"><img src="${icon(it)}" alt="">${ITEMS[it].n}</small>` : ''}</span></button>` : `<div class="dc nao"><u>?</u><span><b>Poder escondido</b><small>Vença ${Dons.dono(k)}</small></span></div>`; }).join(''); UI.pintaM();
  };
  UI.pintaM = () => { const i = $('#dnL img[data-ic]'); if (!i || UI.open !== 'donsT') return; i.src = icon(i.dataset.ic); i.removeAttribute('data-ic'); requestAnimationFrame(UI.pintaM); }; // uma medalha por quadro, para a tela abrir na hora
  $('#dnM').addEventListener('click', e => { const b = e.target.closest('.dm'); if (b) { Dons.sel = +b.dataset.i; UI.donsT(); } });
  $('#dnL').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; if (G.boss) return UI.msg('Agora não. Termine a luta primeiro.', '#ffb14a'); const a = Dons.mao(), k = b.dataset.k, j = a.indexOf(k); if (j === Dons.sel) a[j] = null; else { if (j >= 0) a[j] = a[Dons.sel]; a[Dons.sel] = k; const v = a.indexOf(null); if (v >= 0) Dons.sel = v; } Som.play('craft'); UI.dirty = true; UI.donsT(); save(); });
  const sl = UI.slots; UI.slots = function () { sl.call(this); const v = Dons.ganhos().length && !Tuto.on(); el.hidden = !v; if (!v) { el.innerHTML = ''; return; } el.innerHTML = Dons.mao().map((k, i) => `<div class="sl dn ${k ? '' : 'vz'}" data-d="${i}" title="${k ? Dons.D[k].n : 'Escolher poder'}"><u>${Dons.TECLA[i]}</u>${k ? `<img src="${icon('d_' + k)}" alt="${Dons.D[k].n}">` : '<b>+</b>'}<s></s><em></em></div>`).join(''); };
  const br = UI.bars; UI.bars = function () { br.call(this); const p = G.p, a = el.hidden ? [] : Dons.mao(); for (const d of el.children) { const k = a[+d.dataset.d]; if (!k) continue; const r = Math.max(0, (p.scd['d_' + k] || 0) - G.t), [s, m] = [d.children[2], d.children[3]]; s.style.height = clamp(r / Dons.D[k].cd, 0, 1) * 100 + '%'; const t = r > 0 ? '' + Math.ceil(r) : ''; if (m.textContent !== t) m.textContent = t; d.classList.toggle('luz', !r); d.classList.toggle('ativo', Dons.on(k)); } };
  const tk = UI.tick; UI.tick = function (dt) { tk.call(this, dt); if (G.p && G.mode !== 'title') Dons.tick(dt); };
  const rw = UI.reward; UI.reward = function (t, L) { const it = PREMIO[t]; if (it && t !== 'arata' && !/no chão/.test(L.pd || '')) L = Object.assign({}, L, { pd: (L.pd || '') + '\n\nCaiu no chão: ' + ITEMS[it].n + '. Pegue antes de ir embora.' }); rw.call(this, t, L); };
  addEventListener('keydown', e => { if (e.repeat || G.mode !== 'play' || Outro.cena) return; if (e.code === 'KeyL' && (!UI.open || UI.open === 'donsT')) return UI.show(UI.open ? '' : 'dons'); if (UI.open) return; const i = ['KeyY', 'KeyU', 'KeyN'].indexOf(e.code); if (i >= 0) Dons.usa(i); });
  cv.addEventListener('mousedown', e => { if (e.button === 2 && !touch.on && !G.placing && !Base.on) Dons.usa(0); }, true);
}
