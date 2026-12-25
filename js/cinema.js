'use strict';
// Cinema: tudo que transforma uma luta de chefe em cena de filme. Câmera, câmera lenta, faixas pretas, ondas de choque, marcas no chão,
// clarões, a derrota em luz e a lente (calor, brilho que vaza, raios de luz e cor). O clima de cada arena fica em palcos.js
// Níveis: 3 completo com lente, 2 sem lente, 1 leve. Clarões e tremor obedecem aos ajustes
const Cine = {
  k: '', C: null, e: null, L: null, on: 0, t: 0, ph: 0, S: null, m: {}, mapa: '', nv: 3, md: 16, ruim: 0,
  tm: 0, tv: 1, esc: 1, barra: 0, bq: 0, foco: 0, fq: 0, fx: 0, fy: 0, zoom: 0, ca: 0, puxa: 0, us: 0, ultC: -9, nC: 0,
  ondas: [], luz: [], marca: [], fant: [], pecas: [], pool: [], cl: null, fim: null, zs: [],
  aj(k) { return typeof Ajustes === 'undefined' ? 1 : Ajustes.v[k] / 100; },
  nivel() { return !Gfx.hq || typeof Ajustes !== 'undefined' && !Ajustes.v.cine ? 1 : this.nv; },
  zera() { Object.assign(this, { k: '', C: null, e: null, mapa: '', on: 0, t: 0, ph: 0, m: {}, tm: 0, esc: 1, barra: 0, bq: 0, foco: 0, fq: 0, zoom: 0, ca: 0, puxa: 0, ondas: [], luz: [], marca: [], fant: [], pecas: [], cl: null, fim: null, zs: [] }); this.mostra(false); document.body.classList.remove('filmando'); },
  // ---------- o que os palcos e as lutas podem pedir ----------
  onda(x, y, f = 1, l = .8) { if (this.ondas.length > 3) this.ondas.shift(); this.ondas.push({ x, y, f, t: 0, l }); },
  brilha(x, y, r, c, l = .5, al = .8) { if (this.luz.length < 26) this.luz.push({ x, y, r, c, t: 0, l, al }); },
  queima(x, y, r, c, l = 7) { if (this.marca.length > 15) this.marca.shift(); this.marca.push({ x, y, r, c, t: 0, l, s: Math.random() * 6 | 0, a: rnd(0, TAU) }); },
  // no máximo dois clarões por segundo, sempre abaixo do que o jogador escolheu
  clarao(c, a = .3, l = .3) { const f = this.aj('clarao'), n = performance.now() / 1000; if (f <= 0 || n - this.ultC < .5) return; this.ultC = n; this.cl = { c, a: Math.min(.6, a) * f, t: 0, l }; },
  lenta(v, s) { this.tv = v; this.tm = Math.max(this.tm, s); },
  peca(l, d, o = {}) { if (this.pecas.length < 14) this.pecas.push(Object.assign({ t: 0, l, d }, o)); },
  // ---------- começo, fase e fim ----------
  comeca(e) {
    const veio = this.on > .4; this.zera(); this.mapa = World.map; this.k = e.type; this.e = e; this.C = PALCO[e.type] || PALCO.padrao; const P = World.places[e.type]; this.L = P ? { x: P.x, y: P.y } : { x: e.x, y: e.y }; this.ph = this.fase(e); this.on = veio ? .5 : 0;
    this.prepara(); this.bq = 1; this.fq = .72; this.fx = e.x; this.fy = e.y - (e.tall || TALL[e.type] || 40) * .6; this.ini = 1.7; this.lenta(.3, 1.25); G.p.inv_t = Math.max(G.p.inv_t, 1.9); this.onda(e.x, e.y, 1.5, 1.1); this.clarao(this.C.cor[1], .35, .5); this.brilha(e.x, e.y - 40, 420, this.C.cor[0], 1.4, .9); this.explode(e.x, e.y, 40, 1.1);
    Som.tone(46, 30, 1.6, .5); Som.noise(140, 1.8, .35); Som.tone(this.C.nota || 220, (this.C.nota || 220) * 1.5, 1.5, .09, 'sawtooth', .12);
  },
  fase(e) { return typeof e.ph === 'number' ? e.ph : e.hp < e.maxhp * .34 ? 2 : e.hp < e.maxhp * .67 ? 1 : 0; },
  muda(e) {
    this.lenta(.28, .75); this.bq = 1; this.fq = .5; this.ini = Math.max(this.ini || 0, 1); this.fx = e.x; this.fy = e.y - 50; const c = this.C.cor; this.clarao(c[1], .4, .45); this.onda(e.x, e.y, 2, 1.1); setTimeout(() => { if (this.e === e) this.onda(e.x, e.y, 1.3, 1); }, 260); this.brilha(e.x, e.y - 40, 620, c[0], 1.2, 1); this.queima(e.x, e.y, 170, c[0], 16); this.explode(e.x, e.y, 60, 1.6); this.zoom = 1; this.ca = 1; G.p.inv_t = Math.max(G.p.inv_t, .8);
    Som.tone(58, 28, 1.4, .55); Som.noise(200, 1.3, .4); if (this.C.fase) this.C.fase(this.S || this.monta(), this.ph);
  },
  explode(x, y, n, f = 1) { const c = this.C ? this.C.cor : ['255,220,140', '255,255,255', '255,150,60'], q = this.nivel(); part(x, y, n * [0, .4, .7, 1][q] | 0, c.map(k => 'rgb(' + k + ')'), { spd: 300 * f, up: 260 * f, size: 6, life: 1.2, glow: 1, z: 24, g: 170 }); },
  acaba(e) { // a derrota: o corpo racha em luz, estoura e se desfaz em pontos que vão para o herói
    if (!this.C) { this.C = PALCO[e.type] || PALCO.padrao; this.L = { x: e.x, y: e.y }; this.mapa = World.map; } const F = this.fim = { x: e.x, y: e.y - (e.z || 0), t: 0, h: e.tall || 60, mot: [], foi: 0, cor: this.C.cor }; this.e = null; this.on = Math.max(this.on, .8);
    this.lenta(.22, 1.35); this.bq = 1; this.fq = .8; this.ini = 2.5; this.fx = e.x; this.fy = F.y - F.h * .5; this.zoom = 1; this.ca = 1.2; G.p.inv_t = Math.max(G.p.inv_t, 3); this.clarao('255,255,255', .4, .4); this.onda(e.x, e.y, 2.2, 1.3);
    Som.tone(880, 1760, 1.2, .1); Som.tone(60, 26, 2, .6); Som.noise(300, 1.6, .35, 'bandpass');
    try { this.retrata(e, F); } catch (q) { F.c = null; }
  },
  retrata(e, F) { // guarda a última imagem do chefe e as cores do corpo dele
    let w = Math.max(230, e.r * 5), up = Math.max(190, F.h * 1.9 + 50), dn = 60; if (e.segs) { w = 330; up = 300; dn = 220; } const z = Math.min(1.5, G.z), c = F.c = mkCanvas(w * 2 * z, (up + dn) * z), q = c.getContext('2d'); F.w = w; F.up = up; F.dn = dn; const fl = e.flash, wk = e.weak, d = e.dead; e.flash = 0; e.weak = 1; e.dead = false; const gz = G.z; G.z = z;
    try { q.setTransform(z, 0, 0, z, -(e.x - w) * z, -(F.y - up) * z); const ez = e.z; if (ez) q.translate(0, ez - (e.z || 0)); drawEnt(q, e); } finally { G.z = gz; e.flash = fl; e.weak = wk; e.dead = d; }
    const W = 46, H = Math.round(W * c.height / c.width), m = mkCanvas(W, H), k = m.getContext('2d', { willReadFrequently: true }); k.drawImage(c, 0, 0, W, H); const D = k.getImageData(0, 0, W, H).data, B = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (D[i + 3] > 130) B.push([(x + .5) / W * w * 2 - w, (y + .5) / H * (up + dn) - up, 'rgb(' + D.slice(i, i + 3).map(v => Math.min(255, v * 1.25 + 40)).join() + ')']); }
    const n = [0, 60, 170, 300][this.nivel()], s = Math.max(1, B.length / n); for (let i = 0; i < B.length; i += s) F.mot.push(B[i | 0]); const bb = m.getContext('2d'); bb.globalCompositeOperation = 'source-in'; bb.fillStyle = '#fff'; F.br = mkCanvas(c.width, c.height); const r = F.br.getContext('2d'); r.drawImage(c, 0, 0); r.globalCompositeOperation = 'source-in'; r.fillStyle = 'rgb(' + F.cor[1] + ')'; r.fillRect(0, 0, c.width, c.height);
  },
  // ---------- tempo ----------
  antes() { this.zs = G.zones.filter(z => z.l > .15); this.sh = G.shake; },
  passa(dt) { // dt é o tempo de verdade, sem câmera lenta
    if (this.mapa && this.mapa !== World.map) return this.zera(); const b = G.boss, p = G.p; if (b && b !== this.e && !b.dead) this.comeca(b); if (!this.k && !this.fim) return;
    this.t += dt; if (this.tm > 0) this.tm -= dt; if (this.ini > 0 && (this.ini -= dt) <= 0) { this.bq = 0; this.fq = 0; } const vivo = b && b === this.e || this.fim; this.on = clamp(this.on + (vivo ? dt / 1.1 : -dt / 2.2), 0, 1); if (!vivo && this.on <= 0) return this.zera(); if (!b) this.e = null;
    const am = (a, z, v) => lerp(a, z, 1 - Math.exp(-v * dt)); this.barra = am(this.barra, this.bq, 6); this.foco = am(this.foco, this.fq, this.fq ? 5 : 3.4); this.zoom = am(this.zoom, this.bq ? .55 : 0, 4); this.ca = am(this.ca, 0, 4); this.puxa = am(this.puxa, 0, 7); document.body.classList.toggle('filmando', this.barra > .25);
    for (const k of ['ondas', 'luz', 'marca', 'pecas', 'fant']) { const L = this[k]; for (const o of L) o.t += dt; if (L.some(o => o.t >= o.l)) this[k] = L.filter(o => o.t < o.l); } if (this.cl && (this.cl.t += dt) > this.cl.l) this.cl = null;
    if (b) { const f = this.fase(b); if (f > this.ph) { this.ph = f; this.muda(b); } if (this.ini > 0) { this.fx = am(this.fx, b.x, 8); this.fy = am(this.fy, b.y - 50, 8); } this.golpe(b); this.rastro(b, dt); if (this.S && this.C.vive && !UI.open) this.C.vive(this.monta(), dt); } if (this.fim) this.desfaz(dt);
    this.hpA = p.hp;
  },
  golpe(b) { // um tremor novo quer dizer pancada: a onda, a luz e a marca saem do lugar onde ela caiu
    const s = G.shake - this.sh; if (s > 3.4 && G.t - this.us > .13) { this.us = G.t; let q = null, d = 1e9; for (const z of this.zs) if (z.t < .09 && !G.zones.includes(z) || z.t < .05) { const k = hyp(z.x - G.cam.x, z.y - G.cam.y); if (k < 760 && k < d) { d = k; q = z; } } const x = q ? q.x : b.x, y = q ? q.y : b.y, f = clamp(G.shake / 14, .3, 1.25), r = q && q.r ? clamp(q.r, 50, 170) : 90, c = this.C.cor; this.onda(x, y, f, .65); this.brilha(x, y - 14, 130 + f * 190, c[0], .42, .5); this.queima(x, y, r * .95, c[0], 5 + f * 3); if (f > .7) { this.puxa = .5 * f; this.ca = Math.max(this.ca, .6 * f); } if (this.nivel() > 1) part(x, y, 8 + f * 12 | 0, [this.C.po || '#8a7a64', 'rgb(' + c[0] + ')'], { spd: 210, up: 230, size: 6, life: .9, z: 4 }); }
    if (this.hpA - G.p.hp > 8) { this.ca = 1; this.puxa = Math.max(this.puxa, .35); }
    const h = this.hpB; this.hpB = b.hp; if (h && this.ub === b && h - b.hp > b.maxhp * .045 && b.hp > 0) { this.lenta(.12, .07); this.onda(b.x, b.y - 30, .5, .4); this.brilha(b.x, b.y - 40, 190, '255,250,225', .25, .9); } this.ub = b;
  },
  rastro(b, dt) { // sombras de luz quando o chefe corre
    const v = hyp(b.x - (this.bx || b.x), b.y - (this.by || b.y)) / Math.max(dt, .004); this.bx = b.x; this.by = b.y; if (this.nivel() < 3 || b.segs || v < 330 || v > 6000 || this.t - (this.ur || 0) < .055 || b.r > 60) return; this.ur = this.t; const w = Math.max(100, b.r * 3.4), up = Math.max(150, (b.tall || 60) * 1.7), z = .75, o = this.pool.length > 7 ? this.pool.shift() : mkCanvas(1, 1); this.pool.push(o); o.width = w * 2 * z; o.height = (up + 40) * z; const q = o.getContext('2d'), gz = G.z, hq = Gfx.hq, wk = b.weak; G.z = z; Gfx.hq = false; b.weak = 1;
    try { const y = b.y - (b.z || 0); q.setTransform(z, 0, 0, z, -(b.x - w) * z, -(y - up) * z); q.translate(0, 0); drawEnt(q, b); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(' + this.C.cor[0] + ',.72)'; q.fillRect(0, 0, o.width, o.height); this.fant.push({ c: o, x: b.x - w, y: y - up, w: w * 2, h: up + 40, by: b.y, t: 0, l: .34 }); } finally { G.z = gz; Gfx.hq = hq; b.weak = wk; }
  },
  desfaz(dt) {
    const F = this.fim, p = G.p; F.t += dt; if (F.t > .85 && !F.foi) { F.foi = 1; this.onda(F.x, F.y, 3, 1.5); this.clarao('255,255,255', .6, .7); this.brilha(F.x, F.y - F.h * .5, 760, F.cor[0], 1.6, 1); this.queima(F.x, F.y, 230, F.cor[0], 14); this.explode(F.x, F.y, 90, 1.7); G.shake = Math.max(G.shake, 18); Som.play('slam'); Som.noise(120, 2.4, .6); [523, 659, 784, 1046, 1318].forEach((f, i) => Som.tone(f, f * 1.004, 1.8, .09, 'sine', .1 + i * .09));
      F.v = F.mot.map(([x, y, c]) => ({ x: F.x + x, y: F.y + y, c, vx: x * rnd(1, 3.4) + rnd(-60, 60), vy: (y + F.h * .5) * rnd(.6, 2) - rnd(40, 190), s: rnd(1.6, 4.2), d: rnd(.5, 1.35) })); }
    if (F.v) for (const q of F.v) { const k = clamp((F.t - .85 - q.d) * 1.6, 0, 1); q.vx *= Math.exp(-1.7 * dt); q.vy *= Math.exp(-1.7 * dt); q.x += (q.vx + Math.sin(F.t * 3 + q.d * 9) * 26 * (1 - k)) * dt; q.y += (q.vy - 26 * (1 - k)) * dt; if (k > 0) { const a = Math.min(1, dt * (2 + k * 9)); q.x = lerp(q.x, p.x, a); q.y = lerp(q.y, p.y - 30, a); if (hyp(q.x - p.x, q.y - p.y + 30) < 16) q.f = 1; } }
    if (F.v) { const n = F.v.length; F.v = F.v.filter(q => !q.f); if (F.v.length < n && Math.random() < .4) this.brilha(p.x, p.y - 26, 70, F.cor[0], .25, .5); } if (F.t > 4.2) this.fim = null;
  },
  // ---------- desenho ----------
  monta(g) { const c = G.cam, v = G.view, S = this.S || (this.S = {}), n = this.nivel(); return Object.assign(S, { g: g || S.g, x: c.x - v.w / 2, y: c.y - v.h / 2, w: v.w, h: v.h, cx: c.x, cy: c.y, t: G.t, r: this.t, X: this.L.x, Y: this.L.y, e: this.e, p: G.p, ph: this.ph, n, q: [0, .34, .7, 1][n] * Math.min(1, v.w * v.h / 7e5), m: this.m, k: this.on, C: this.C }); },
  chao(g) { // logo acima do piso, abaixo dos avisos de golpe
    if (!this.C) return; const S = this.monta(g), c = this.C; { const b = (c.breu === undefined ? .56 : c.breu) * this.on * (1 - .72 * nightAmt()), q = (c.fundo || c.cor[2]).split(',').map(v => v * .1 | 0); g.fillStyle = 'rgba(' + q + ',' + b + ')'; g.fillRect(S.x - 20, S.y - 20, S.w + 40, S.h + 40); } // o piso escurece, para a luz dos efeitos e os lutadores aparecerem
    g.save(); g.globalCompositeOperation = 'lighter'; Fx.br(S, G.p.x, G.p.y - 14, 92, 74, '255,236,206', .2 * this.on); if (c.clareia && this.e) Fx.br(S, this.e.x, this.e.y - (this.e.tall || 60) * .5, 190, 170, c.cor[0], c.clareia * this.on); g.restore(); g.save(); if (c.chao) c.chao(S, this.on); g.restore();
    if (this.marca.length) { g.save(); for (const m of this.marca) { const q = Math.min(1, m.t * 9), a = 1 - m.t / m.l; g.save(); g.translate(m.x, m.y); g.scale(1, .68); g.rotate(m.a); g.globalAlpha = .5 * Math.min(1, a * 2); g.drawImage(Fx.puff('14,8,8'), -m.r, -m.r, m.r * 2, m.r * 2); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * a * .95; const r = m.r * 1.15 * q; g.drawImage(Fx.rachas(m.s, m.c), -r, -r, r * 2, r * 2); g.restore(); } g.restore(); }
    if (this.e && c.aura) { g.save(); g.globalCompositeOperation = 'lighter'; Fx.auraBaixo(S, c.aura, c.cor); g.restore(); }
    for (const f of this.fant) { g.globalAlpha = .5 * (1 - f.t / f.l); g.drawImage(f.c, f.x, f.y, f.w, f.h); } g.globalAlpha = 1;
  },
  ar(g) { // por cima de tudo, já com a noite pintada
    if (!this.C) return; const S = this.monta(g), c = this.C; g.save(); g.setTransform(G.z, 0, 0, G.z, -S.x * G.z, -S.y * G.z); if (c.tom) { const [r, a] = c.tom; g.fillStyle = 'rgba(' + r + ',' + a * this.on * (1 + this.ph * .14) + ')'; g.fillRect(S.x, S.y, S.w, S.h); }
    g.save(); if (c.ar) c.ar(S, this.on); g.restore(); g.globalCompositeOperation = 'lighter'; g.save(); if (c.luz) c.luz(S, this.on); g.restore(); if (this.e && c.aura) { g.save(); Fx.auraAlto(S, c.aura, c.cor); g.restore(); }
    for (const o of this.pecas) { g.save(); o.d(S, o.t / o.l, o); g.restore(); } for (const l of this.luz) { const a = 1 - l.t / l.l; Fx.br(S, l.x, l.y, l.r * (.7 + .3 * (1 - a)), l.r * .8 * (.7 + .3 * (1 - a)), l.c, a * a * l.al * .75); }
    if (this.nivel() < 3 || !this.ok) for (const o of this.ondas) { const q = o.t / o.l; g.strokeStyle = 'rgba(' + c.cor[1] + ',' + (1 - q) * .5 * Math.min(1, o.f) + ')'; g.lineWidth = 16 * (1 - q) * o.f; g.beginPath(); g.ellipse(o.x, o.y, 20 + q * 330 * o.f, (20 + q * 330 * o.f) * .72, 0, 0, TAU); g.stroke(); }
    if (this.fim) this.pintaFim(S); g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  },
  pintaFim(S) {
    const F = this.fim, g = S.g, u = clamp(F.t / .85, 0, 1), cy = F.y - F.h * .5; if (!F.foi) { g.globalCompositeOperation = 'source-over'; if (F.c) { const tr = u * 3.5, X = F.x - F.w + rnd(-tr, tr), Y = F.y - F.up + rnd(-tr, tr); g.globalAlpha = 1; g.drawImage(F.c, X, Y, F.w * 2, F.up + F.dn); g.globalAlpha = u * u * .95; g.drawImage(F.br, X, Y, F.w * 2, F.up + F.dn); } g.globalCompositeOperation = 'lighter'; const n = 5 + u * 13 | 0; for (let i = 0; i < n; i++) { const a = hash2(i, 3, 88) * TAU + F.t * (i % 2 ? .4 : -.3), l = (120 + hash2(i, 4, 88) * 420) * smooth(i / 20, 1, u + .15); Fx.lasca(S, F.x, cy, a, l, 8 + 18 * u, F.cor[i % 2], .75 * u); } Fx.br(S, F.x, cy, 90 + u * 190, 90 + u * 190, F.cor[1], u); return; }
    const k = F.t - .85; if (F.v) { g.globalCompositeOperation = 'lighter'; for (const q of F.v) { g.globalAlpha = .9; g.fillStyle = q.c; const s = q.s * (1 + Math.sin(k * 9 + q.d * 20) * .3); g.fillRect(q.x - s / 2, q.y - s / 2, s, s); } g.globalAlpha = 1; if (S.n > 1) for (let i = 0; i < F.v.length; i += 4) Fx.br(S, F.v[i].x, F.v[i].y, 13, 13, F.cor[0], .5); }
    if (k < 1.7) { const a = 1 - k / 1.7; Fx.leque(S, F.x, cy, 300 + k * 330, F.cor[0], a * .7, k * .5); Fx.coluna(S, F.x, F.y, 60 * a + 8, 900, F.cor[1], a); }
  },
  tela(g) { // o que cobre a tela toda: clarão e faixas de cinema
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (this.cl) { const c = this.cl; g.fillStyle = 'rgba(' + c.c + ',' + c.a * (1 - c.t / c.l) ** 2 + ')'; g.fillRect(0, 0, G.W, G.H); } if (this.barra > .01 && !(this.ok && this.nivel() > 2 && !cv.classList.contains('sonho'))) { const h = G.H * .095 * this.barra; g.fillStyle = '#000'; g.fillRect(0, 0, G.W, h); g.fillRect(0, G.H - h, G.W, h); }
  },
  desenha(d) {
    if (!this.C || G.mode !== 'play' && G.mode !== 'dead') { d(); this.mostra(false); return; } const c = G.cam, x = c.x, y = c.y, f = this.foco, v = G.view; if (f > .01) { c.x = clamp(lerp(x, this.fx, f), v.w / 2, WS - v.w / 2); c.y = clamp(lerp(y, this.fy, f), v.h / 2, WS - v.h / 2); }
    try { d(); this.tela(g); this.lente(); } finally { c.x = x; c.y = y; }
  },
  // ---------- a lente ----------
  ok: null, V: `#version 300 es
in vec2 aP; out vec2 u; void main() { u = aP * .5 + .5; gl_Position = vec4(aP, 0., 1.); }`,
  F: `#version 300 es
precision highp float; in vec2 u; out vec4 cor; uniform sampler2D uI; uniform vec2 uR, uC; uniform vec3 uSol, uSom, uLuz, uFe; uniform vec4 uO[4]; uniform float uT, uZoom, uCa, uPuxa, uCalor, uBri, uSat, uCon, uGrao, uVin, uBar;
float h1(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 claro(vec2 p, float l) { vec2 e = exp2(l) / uR * .62; vec3 c = textureLod(uI, p + e, l).rgb + textureLod(uI, p - e, l).rgb + textureLod(uI, p + vec2(e.x, -e.y), l).rgb + textureLod(uI, p + vec2(-e.x, e.y), l).rgb; c *= .25; float m = max(c.r, max(c.g, c.b)); return c * smoothstep(.66, 1., m); }
void main() {
  vec2 a = vec2(uR.x / uR.y, 1.), p = uC + (u - uC) * (1. - uZoom); float br = 0.;
  for (int i = 0; i < 4; i++) { vec4 o = uO[i]; if (o.w <= 0.) continue; vec2 d = (p - o.xy) * a; d.y *= 1.3; float l = length(d) + 1e-4, w = (l - o.z) / (.025 + o.z * .16), q = exp(-w * w); p -= d / l / a * q * w * o.w * .05; br += q * o.w * .16; }
  if (uCalor > 0.) p += vec2(sin(p.y * 70. - uT * 7. + sin(p.x * 21. + uT) * 2.), cos(p.x * 46. + uT * 4. + p.y * 30.) * .6) * .00055 * uCalor;
  float j = h1(gl_FragCoord.xy + fract(uT) * 61.); vec3 c; vec2 q = p - .5;
  if (uPuxa > .01) { vec2 d = (uC - p) * uPuxa * .13; c = vec3(0.); for (int i = 0; i < 9; i++) c += textureLod(uI, p + d * ((float(i) + j) / 9.), .6).rgb; c /= 9.; }
  else { vec2 o = q * (.0007 + dot(q * a, q * a) * .012) * uCa; c = vec3(texture(uI, p + o).r, texture(uI, p).g, texture(uI, p - o).b); }
  vec3 b = claro(p, 2.) * .5 + claro(p, 4.) * .62 + claro(p, 6.) * .6; c += b * uBri * (1. - c * .72);
  if (uSol.z > 0.) { vec2 d = (uSol.xy - p) / 12.; vec3 f = vec3(0.); float k = 1.; vec2 s = p + d * j; for (int i = 0; i < 12; i++) { vec3 t = textureLod(uI, s, 3.).rgb; f += t * smoothstep(.55, 1., max(t.r, max(t.g, t.b))) * k; k *= .9; s += d; } c += f / 12. * uFe * uSol.z * (1. - c * .6); }
  c += br * uLuz * 1.4; c /= 1. + max(c - .7, 0.) * .55; float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, uSat); c = mix(c, c * c * (3. - 2. * c), uCon); l = clamp(l, 0., 1.); c += uSom * (1. - l) * (1. - l) * .22 + (uLuz - .5) * l * l * .16;
  c *= 1. - uVin * smoothstep(.45, 1.2, length(q * a * vec2(1.05, 1.5))); c += (h1(gl_FragCoord.xy + floor(uT * 24.) * vec2(37., 17.)) - .5) * uGrao; c *= smoothstep(uBar - .003, uBar, .5 - abs(u.y - .5)); cor = vec4(c, 1.);
}`,
  prepara() {
    if (this.ok !== null || this.nivel() < 3) return; this.ok = false; try {
      const c = this.cv = document.createElement('canvas'), j = document.getElementById('jogo'); c.id = 'lentej'; c.hidden = true; j.after(c); const gl = this.gl = c.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!gl) return; c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ok = false; this.mostra(false); });
      const P = this.P = gl.createProgram(), sh = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); gl.attachShader(P, q); return q; }; sh(gl.VERTEX_SHADER, this.V); const fs = sh(gl.FRAGMENT_SHADER, this.F); gl.bindAttribLocation(P, 0, 'aP'); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { this.erro = gl.getShaderInfoLog(fs) + gl.getProgramInfoLog(P); return; } gl.useProgram(P);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, v); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); this.U = {}; this.ok = true;
    } catch (e) { this.erro = e; }
  },
  mostra(v) { if (this.cv && this.cv.hidden === v) this.cv.hidden = !v; },
  un(n) { return n in this.U ? this.U[n] : this.U[n] = this.gl.getUniformLocation(this.P, n); },
  lente() {
    if (!this.ok || this.nivel() < 3 || cv.classList.contains('sonho')) return this.mostra(false); const gl = this.gl, c = this.cv, C = this.C, L = C.lente || {}, k = this.on, tr = this.aj('tremor'), v = G.view; if (c.width !== G.W || c.height !== G.H) { c.width = G.W; c.height = G.H; } gl.viewport(0, 0, G.W, G.H);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D); const u = (n, x) => { const l = this.un(n); if (l) typeof x === 'number' ? gl.uniform1f(l, x) : gl['uniform' + x.length + 'fv'](l, x); }, sx = x => (x - G.cam.x) / v.w + .5, sy = y => .5 - (y - G.cam.y) / v.h, f3 = s => s.split(',').map(q => q / 255), O = new Float32Array(16);
    this.ondas.forEach((o, i) => { const q = o.t / o.l; O.set([sx(o.x), sy(o.y), .03 + (1 - (1 - q) ** 2) * (.4 + .3 * o.f), (1 - q) * o.f * (.35 + .65 * tr)], i * 4); }); gl.uniform4fv(this.un('uO'), O);
    const e = this.e || this.fim, foc = this.foco > .05 || this.puxa > .05 ? [clamp(e ? sx(e.x) : .5, .1, .9), clamp(e ? sy(e.y - 50) : .5, .1, .9)] : [.5, .5], sol = L.sol ? typeof L.sol === 'function' ? L.sol(this.S) : L.sol : null, cor = C.cor;
    u('uR', [G.W, G.H]); u('uC', foc); u('uT', (G.t + this.t * .01) % 600); u('uZoom', this.zoom * .09 * tr); u('uCa', (.35 + this.ca * 3.2 * tr) * k); u('uPuxa', this.puxa * tr); u('uCalor', (L.calor || 0) * k * (1 + this.ph * .3)); u('uBri', (L.brilho === undefined ? .5 : L.brilho) * k); u('uSat', 1 + ((L.sat || 1.06) - 1) * k); u('uCon', (L.con === undefined ? .22 : L.con) * k); u('uGrao', .028 * k); u('uBar', this.barra > .01 ? .095 * this.barra : -1); u('uVin', (L.vin === undefined ? .4 : L.vin) * k); u('uSol', sol ? [sol[0], sol[1], sol[2] * k * Fx.livre(this.S, this.S.x + sol[0] * v.w, this.S.y)] : [0, 0, 0]); u('uFe', f3(sol && sol[3] || cor[0])); u('uSom', (L.som || [0, .02, .06]).map(q => q * k)); u('uLuz', f3(L.luz || cor[1]).map(q => lerp(.5, q, k)));
    gl.drawArrays(gl.TRIANGLES, 0, 3); this.mostra(true);
  },
  // se o aparelho não acompanha, primeiro sai a lente, depois diminuem as partículas
  ritmo(ms) { if (!this.C || UI.open || document.hidden || ms > 250 || this.on < .9 || this.ini > 0) return; this.md = this.md * .95 + ms * .05; if (this.md > 25 && this.nv > 1) { if ((this.ruim += ms) > 2200) { this.nv--; this.ruim = 0; this.md = 16; } } else this.ruim = Math.max(0, this.ruim - ms); }
};
// ================= ligação com o jogo =================
{ const u = update; update = function (dt) { if (!Cine.C && !G.boss) return u(dt); const q = Cine.tm > 0 ? Cine.tv : 1; Cine.esc = lerp(Cine.esc, q, 1 - Math.exp(-(q < Cine.esc ? 30 : 7) * dt)); if (Cine.esc > .985) Cine.esc = 1; Cine.antes(); u(dt * Cine.esc); if (G.mode === 'play') Cine.passa(dt); };
  const d = draw; draw = function () { Cine.desenha(d); }; const b = bossDown; bossDown = function (e) { Cine.acaba(e); b(e); }; const l = Ev.luzes; Ev.luzes = function (g, ...a) { l.call(this, g, ...a); Cine.ar(g); };
  const q = quadro; quadro = function (n) { if (Cine.un0) Cine.ritmo(n - Cine.un0); Cine.un0 = n; q(n); if (Cine.cv && (G.mode === 'title' || G.mode === 'filme' || G.mode === 'win' || UI.open === 'queda')) { Cine.mostra(false); if (Cine.C && G.mode === 'title') Cine.zera(); } };
  const r = UI.reward; UI.reward = function (t, L) { if (!Cine.fim) return r.call(this, t, L); setTimeout(() => r.call(this, t, L), 1700); }; const s = start; start = function (...a) { Cine.zera(); Cine.nv = 3; const v = s.apply(this, a); setTimeout(() => Cine.prepara(), 2600); return v; }; const re = respawn; respawn = function () { Cine.zera(); re(); }; }
