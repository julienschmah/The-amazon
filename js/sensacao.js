'use strict';
// Sensação: o que faz cada golpe, passo e esquiva parecer de verdade. Pausa no impacto, combo, esquiva perfeita, rastro da lâmina,
// câmera com molas, vento que passa em ondas, capim que amassa, sombra do sol nos personagens, som com direção e passos.
// No jogo com amigos nada mexe no tempo: cada aparelho segue o mesmo relógio.
const Tato = {
  hs: 0, hc: 0, tm: 0, tv: 1, esc: 1, kx: 0, ky: 0, vx: 0, vy: 0, lx: 0, ly: 0, n: -1, ult: -9, forca: 1, mao: 0, perf: -1, contra: 0, bufA: 0, bufD: 0, combo: 0, comboT: 0, comboP: 0, mortes: 0, mortesT: 0,
  R: [], F: [], O: [], E: [], fx: [], pool: [], passo: 0, W: null,
  zera() { Object.assign(this, { hs: 0, tm: 0, esc: 1, kx: 0, ky: 0, vx: 0, vy: 0, lx: 0, ly: 0, n: -1, contra: 0, bufA: 0, bufD: 0, combo: 0, comboT: 0, mortes: 0, R: [], F: [], O: [], E: [], fx: [] }); },
  hq: () => Gfx.hq,
  // ---------- tempo ----------
  pausa(s) { if (Rede.on || this.hc > 0) return; this.hs = Math.max(this.hs, s); this.hc = s + .09; },
  lenta(v, s) { if (Rede.on || G.boss) return; this.tv = v; this.tm = Math.max(this.tm, s); },
  relogio(dt) { if (this.hc > 0) this.hc -= dt; if (this.hs > 0) { this.hs -= dt; return .05; } if (this.tm > 0) this.tm -= dt; this.esc = lerp(this.esc, this.tm > 0 ? this.tv : 1, 1 - Math.exp(-(this.tm > 0 ? 26 : 7) * dt)); return this.esc > .985 ? this.esc = 1 : this.esc; },
  // ---------- câmera ----------
  chute(a, f) { const m = 11; this.kx = clamp(this.kx + Math.cos(a) * f, -m, m); this.ky = clamp(this.ky + Math.sin(a) * f, -m, m); },
  camera(dt) { // olha um pouco para onde você corre e para onde você mira
    const p = G.p, m = touch.on ? p : toWorld(mouse.x, mouse.y), k = 1 - Math.exp(-7 * dt), q = 1 - Math.exp(-2.6 * dt), r = p.dash > 0 ? 1 : p.run ? .9 : .55; this.lx = lerp(this.lx, (p.mx || 0) * 74 * r, q); this.ly = lerp(this.ly, (p.my || 0) * 50 * r, q);
    G.cam.x = lerp(G.cam.x, p.x + this.lx + clamp((m.x - p.x) * .16, -110, 110), k); G.cam.y = lerp(G.cam.y, p.y - 20 + this.ly + clamp((m.y - p.y) * .16, -80, 80), k);
  },
  tremor(s) { const t = performance.now() / 1000, f = Cine.aj('tremor'), n = (a, b) => (noise(t * 17, a, b) - .5) * 2; return [n(3.3, 61) * s * .95 + this.kx * f, n(8.7, 62) * s * .95 + this.ky * f]; },
  // ---------- vento e capim ----------
  rajada(x, y) { const s = Math.sin(x * .0034 + y * .0016 - G.t * 1.5) * .5 + .5, q = s * s * s * s; return q * (.75 + .25 * Math.sin(G.t * 7 + x * .05)) * (1 + G.rain); },
  amassa(x, y) { let k = 0; for (const f of this.fx) { const dx = x - f.x, d = hyp(dx, y - f.y); if (d < f.r) { const u = 1 - f.t / f.l; k += (dx >= 0 ? 1 : -1) * (1 - d / f.r) * f.f * u * Math.cos(f.t * 11); } } for (const e of this.E) { const dx = x - e.x; if (dx < 30 && dx > -30 && Math.abs(y - e.y) < 20) k += (dx >= 0 ? .6 : -.6) * (1 - Math.abs(dx) / 30); } return clamp(k, -1.5, 1.5); },
  sopro(x, y, r, f = 1, l = .7) { if (this.fx.length > 5) this.fx.shift(); this.fx.push({ x, y, r, f, l, t: 0 }); },
  corta(a, alc, arco) { // a lâmina corta o capim, que volta a crescer
    const F = Gfx.tufts, p = G.p; if (!F || World.map !== 'mata') return; let c = 0; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const x = (p.x / T | 0) + i, y = (p.y / T | 0) + j; if (x < 0 || y < 0 || x >= N || y >= N) continue; const k = y * N + x, X = (x + .5) * T, Y = (y + .5) * T, d = hyp(X - p.x, Y - p.y); if (d > alc || Math.abs(angDiff(a, Math.atan2(Y - p.y, X - p.x))) > arco || F[k] === 255 || !(F[k] & 7)) continue; F[k] = 0; this.cortou.push([k, G.t + 75, F]); if (c++ < 5) part(X, Y, 4, ['#4f8d3a', '#9cc452', '#2f6a34'], { z: 14, up: 120, spd: 90, size: 3.4 }); } if (c) Som.noise(3400, .1, .07, 'highpass');
  },
  cortou: [],
  // ---------- golpe ----------
  cor() { const w = WEAPONS[G.p.w] || {}, k = G.p.w; return w.fire ? '255,150,60' : /raio|mjolnir|gungnir|zeus/.test(k) ? '150,200,255' : /veneno|cuca|hidra/.test(k) ? '170,255,110' : w.wave ? '255,226,150' : '236,246,255'; },
  golpeou(w) { // chamado quando a arma acabou de bater no ar ou em alguém
    const p = G.p, fim = this.n === 2, spin = p.spin > .25; this.R.push({ a: p.aim, d: this.n % 2 ? -1 : 1, t: 0, l: fim ? .27 : .19, al: w.reach * (spin ? 1.3 : 1) * (fim ? 1.14 : 1), arco: spin ? Math.PI : w.arc < .6 ? w.arc : Math.min(1.7, w.arc * 1.25), c: this.cor(), fim, lan: w.arc < .6 }); if (this.R.length > 4) this.R.shift();
    if (p.w !== 'punhos') { this.corta(p.aim, w.reach * .95, w.arc + .2); this.sopro(p.x + Math.cos(p.aim) * 30, p.y + Math.sin(p.aim) * 22, w.reach * 1.2, fim ? 1.1 : .6, .5); } if (!p.boat && !p.monta) { p.kx += Math.cos(p.aim) * (fim ? 150 : 55); p.ky += Math.sin(p.aim) * (fim ? 150 : 55); }
    if (fim) { Som.noise(900, .22, .2, 'bandpass'); Som.tone(190, 70, .2, .12, 'triangle'); }
  },
  acertou(e, d, a, ex) {
    const p = G.p, fim = this.forca > 1, peso = clamp(d / Math.max(20, e.maxhp * .3), 0, 1), z = e.z || 0, y = e.y - (e.tall || 26) * .5 - z, c = ex.fire ? '255,160,70' : this.cor(), f = fim ? 1.5 : .6 + peso * .7;
    e._ha = a; e._ht = performance.now(); e._hf = Math.min(1, .5 + peso * .6 + (fim ? .4 : 0)); this.faisca(e.x, y, a, 4 + f * 6 | 0, c, 1 + peso); this.chute(a, 2 + f * 3.4); Olho.luz(e.x, y, 130 + f * 60, c.split(',').map(v => v / 255), .2, .75 + f * .3);
    if (this.mao || fim) this.pausa(fim ? .085 : e.boss ? .028 : .032 + peso * .034); if (fim) { Olho.onda(e.x, y, .55, .35); Olho.ca = Math.max(Olho.ca, .7); Olho.zoom = Math.max(Olho.zoom, .6); G.shake = Math.max(G.shake, 4.5); Som.tone(92, 34, .26, .34); Som.noise(420, .16, .26); this.sopro(e.x, e.y, 110, 1); }
    if (peso > .3 || fim) Som.tone(120, 52, .14, .16 + peso * .12, 'triangle'); Controle.vibra(.2 + peso * .4 + (fim ? .3 : 0), .3, fim ? 110 : 50);
    this.combo = this.comboT > 0 ? this.combo + 1 : 1; this.comboT = 2.6; this.comboP = 1;
    // desequilíbrio: depois de apanhar bastante, bicho comum fica tonto um instante
    if (!e.boss && !e.nr && !e.dead && e.def && e.def.dmg && z < 3 && !e.elite) { e._po = (e._pt > G.t ? e._po || 0 : 0) + d * (fim ? 1.6 : 1); e._pt = G.t + 3; if (e._po > e.maxhp * .42 && !(e._pi > G.t)) { e._po = 0; e._ton = G.t + .5; e._pi = G.t + 2.6; } }
  },
  matou(e) {
    const y = e.y - (e.tall || 26) * .5, a = e._ha || 0; Olho.luz(e.x, y, 230, [1, .86, .6], .38, 1.1); Olho.onda(e.x, y, .5, .42); this.faisca(e.x, y, a, 14, '255,226,170', 1.7); this.sopro(e.x, e.y, 130, 1.1); this.pausa(.07); Som.tone(66, 30, .3, .26); const n = Math.min(9, 3 + (e.def && e.def.hp || 20) / 30 | 0);
    if (hyp(e.x - G.p.x, e.y - G.p.y) < 700) for (let i = 0; i < n; i++) { const q = rnd(0, TAU), v = rnd(60, 190); this.O.push({ x: e.x, y, vx: Math.cos(q) * v, vy: Math.sin(q) * v - 60, t: 0, d: .28 + i * .035 }); } if (this.O.length > 60) this.O.splice(0, this.O.length - 60);
    if (!e.def || !e.def.dmg) return; this.mortes = this.mortesT > 0 ? this.mortes + 1 : 1; this.mortesT = 5; const perto = G.ents.some(o => o !== e && !o.dead && o.def && o.def.dmg && !o.def.water && o.angry > 0 && hyp(o.x - G.p.x, o.y - G.p.y) < 420); if (this.mortes >= 3 && !perto) { this.mortes = 0; this.lenta(.3, .42); Olho.ca = 1; Olho.zoom = 1; }
  },
  faisca(x, y, a, n, c, f = 1) { if (!this.hq()) n = n / 3 | 0; for (let i = 0; i < n; i++) { const q = a + rnd(-.75, .75), v = rnd(160, 520) * f; this.F.push({ x, y, vx: Math.cos(q) * v, vy: Math.sin(q) * v * .8 - 40, t: 0, l: rnd(.12, .3), c, w: rnd(1, 2.6) }); } if (this.F.length > 150) this.F.splice(0, this.F.length - 150); },
  perfeita(sx, sy) {
    const p = G.p; this.perf = p.dashId; this.perfT = G.t + 1.2; this.contra = G.t + 1.6; p.folego = Math.min(100, p.folego + 22); p.inv_t = Math.max(p.inv_t, .3); this.lenta(.28, .5); text(p.x, p.y - 74, 'Esquiva perfeita!', '#9fe8ff', 1); Olho.onda(p.x, p.y - 20, .9, .6); Olho.ca = 1.1; Olho.luz(p.x, p.y - 20, 260, [.5, .8, 1], .5, 1.1); Som.tone(620, 1240, .3, .12); Som.tone(930, 1860, .4, .07, 'sine', .06); Som.noise(5200, .3, .05, 'highpass'); Controle.vibra(.1, .6, 120); this.sopro(p.x, p.y, 150, 1);
  },
  // ---------- a cada quadro ----------
  tick(dt) { // tempo de verdade
    const s = Math.exp(-15 * dt); this.kx *= s; this.ky *= s; this.comboP = Math.max(0, this.comboP - dt * 6); if (this.comboT > 0 && (this.comboT -= dt) <= 0) this.combo = 0; if (this.mortesT > 0) this.mortesT -= dt;
    for (const f of this.F) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= Math.exp(-5 * dt); f.vy = f.vy * Math.exp(-5 * dt) + 260 * dt; } if (this.F.length) this.F = this.F.filter(f => f.t < f.l); for (const f of this.fx) f.t += dt; if (this.fx.length) this.fx = this.fx.filter(f => f.t < f.l); for (const r of this.R) r.t += dt; if (this.R.length) this.R = this.R.filter(r => r.t < r.l);
    const p = G.p; if (!p) return; let foi = 0; for (const o of this.O) { o.t += dt; if (o.t < o.d) { o.vx *= Math.exp(-4 * dt); o.vy *= Math.exp(-4 * dt); } else { const a = Math.atan2(p.y - 28 - o.y, p.x - o.x), v = 260 + (o.t - o.d) * 1500; o.vx = lerp(o.vx, Math.cos(a) * v, Math.min(1, dt * 14)); o.vy = lerp(o.vy, Math.sin(a) * v, Math.min(1, dt * 14)); if (hyp(p.x - o.x, p.y - 28 - o.y) < 24 || o.t > 2.4) { o.f = 1; foi = 1; } } o.x += o.vx * dt; o.y += o.vy * dt; } if (foi) { this.O = this.O.filter(o => !o.f); if ((this.sO || 0) < performance.now()) { this.sO = performance.now() + 55; Som.tone(880 + rnd(0, 240), 1320, .07, .03); } }
    for (const q of this.fant || []) q.t += dt; if (this.fant) this.fant = this.fant.filter(q => q.t < .28);
  },
  jogo(dt) { // tempo do jogo
    const p = G.p; if (this.W !== World.objs) { this.W = World.objs; this.zera(); this.cortou = []; } this.E = G.ents.filter(e => !e.dead && !(e.z > 8) && !e.def.fly && Math.abs(e.x - p.x) < 640 && Math.abs(e.y - p.y) < 420).slice(0, 8);
    while (this.cortou.length && this.cortou[0][1] < G.t) { const [k, , F] = this.cortou.shift(); if (F === Gfx.tufts) F[k] = 255; }
    if (this.bufD > performance.now() && p.dash <= 0) { this.bufD = 0; dash(); }
    if (p.dash > 0 && this.hq()) { if ((this.fd = (this.fd || 0) - dt) < 0) { this.fd = .045; this.sombraHeroi(); } } else this.fd = 0;
    if (p.moving && !p.deep && !p.boat && p.dash <= 0) { const n = Math.floor(p.walk * 3 / Math.PI); if (n !== this.passo) { this.passo = n; this.pisa(p); } }
  },
  pisa(p) {
    if (p.monta) return void Som.tone(95, 60, .06, .05, 'triangle'); const w = World.waterAt(p.x, p.y), m = World.map, f = p.run ? 1.5 : 1, r = rnd(.88, 1.14); if (w > 0) { Som.noise(1100 * r, .16, .055 * f, 'bandpass'); return; } if (m === 'piratas' && w > -3.4) Som.noise(760 * r, .11, .055 * f, 'lowpass'); else if (m === 'norte' && Norte.neve(p.x / T, p.y / T) > .4) { Som.noise(2300 * r, .1, .05 * f, 'bandpass'); Som.noise(900 * r, .07, .045 * f, 'lowpass', .035); } else if (m === 'egito' && Ceu.pedra(p.x, p.y) < -.2 && World.trailAt(p.x, p.y) < .4) Som.noise(700 * r, .12, .06 * f, 'lowpass'); else if (m === 'rata' || m === 'tumba' || m === 'gruta' || m === 'submundo') { Som.tone(210 * r, 90, .04, .035 * f, 'triangle'); Som.noise(1700 * r, .04, .04 * f, 'bandpass'); } else { Som.noise(480 * r, .08, .06 * f); if (m === 'mata') Som.noise(3100 * r, .06, .014 * f, 'highpass'); }
    if (p.run && w < -1 && m !== 'egito') part(p.x, p.y, 2, m === 'norte' && Norte.neve(p.x / T, p.y / T) > .4 ? ['#ffffff', '#dfeaf6'] : m === 'grecia' || m === 'piratas' ? ['#d8c49a', '#efe2c0'] : ['#8a7450', '#a8946a'], { z: 1, up: 44, spd: 30, size: 2.8, life: .45 });
  },
  sombraHeroi() { const p = G.p, z = Math.min(1, G.z) * .8, w = p.boat ? 112 : 60, up = 96, bx = p.boat ? 62 : 24, o = this.pool.length > 6 ? this.pool.shift() : mkCanvas(1, 1); this.pool.push(o); o.width = w * 2 * z; o.height = (up + bx) * z; const q = o.getContext('2d'), iv = p.inv_t; p.inv_t = 0; try { q.setTransform(z, 0, 0, z, -(p.x - w) * z, -(p.y - up) * z); drawPlayer(q); } finally { p.inv_t = iv; } q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(120,214,255,.66)'; q.fillRect(0, 0, o.width, o.height); (this.fant = this.fant || []).push({ c: o, x: p.x - w, y: p.y - up, w: w * 2, h: up + bx, t: 0 }); },
  // ---------- desenho ----------
  antes(g) { if (this.fant) for (const f of this.fant) { g.globalAlpha = .5 * (1 - f.t / .28); g.drawImage(f.c, f.x, f.y, f.w, f.h); } g.globalAlpha = 1; },
  depois(g) { // por cima dos personagens
    const p = G.p; if (!p || G.mode === 'title') return; g.save(); g.lineCap = 'round'; g.globalCompositeOperation = 'lighter';
    for (const r of this.R) { const u = r.t / r.l, k = 1 - (1 - Math.min(1, u * 1.5)) ** 3, al = (1 - u) ** 1.3, x = p.x, y = p.y - 26; if (r.lan) { const R0 = r.al * (.35 + .75 * k), dx = Math.cos(r.a), dy = Math.sin(r.a) * .85; for (const [w, q] of [[12, .16], [5, .4], [1.8, .95]]) { g.strokeStyle = 'rgba(' + r.c + ',' + al * q + ')'; g.lineWidth = w; g.beginPath(); g.moveTo(x + dx * R0 * .3, y + dy * R0 * .3); g.lineTo(x + dx * R0, y + dy * R0); g.stroke(); } continue; }
      const A = r.a - r.arco * r.d, B = A + r.arco * 2 * k * r.d, R1 = r.al * (r.fim ? 1.06 : 1), n = 20; // lua crescente: fina no começo do movimento, larga onde a lâmina está
      for (const [de, lg, q] of [[0, r.fim ? 34 : 23, .20], [.25, r.fim ? 22 : 14, .34], [.5, r.fim ? 11 : 7, .75]]) { g.fillStyle = 'rgba(' + r.c + ',' + Math.min(1, al * q * (r.fim ? 1.25 : 1)) + ')'; g.beginPath(); for (let i = 0; i <= n; i++) { const c = lerp(lerp(A, B, de), B, i / n); g.lineTo(x + Math.cos(c) * R1, y + Math.sin(c) * R1 * .82); } for (let i = n; i >= 0; i--) { const h = i / n, c = lerp(lerp(A, B, de), B, h), R2 = R1 - lg * Math.sin(Math.min(1, h * 1.08) * Math.PI * .5) * (h > .92 ? (1 - h) / .08 * .7 + .3 : 1); g.lineTo(x + Math.cos(c) * R2, y + Math.sin(c) * R2 * .82); } g.fill(); } }
    for (const f of this.F) { const u = 1 - f.t / f.l; g.strokeStyle = 'rgba(' + f.c + ',' + u + ')'; g.lineWidth = f.w * u + .4; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(f.x - f.vx * .032, f.y - f.vy * .032); g.stroke(); }
    for (const o of this.O) { const k = Math.min(1, o.t * 8); if (glowSpr) { g.globalAlpha = .5 * k; g.drawImage(warmSpr, o.x - 13, o.y - 13, 26, 26); } g.globalAlpha = k; ell(g, o.x, o.y, 2.3, 2.3, '#fff2b8'); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    // aviso de golpe: um lampejo curto na cabeça de quem vai atacar, e estrelas em quem ficou tonto
    for (const e of this.E) { if (e.dead) continue; const y = e.y - (e.tall || 24) - 12 - (e.z || 0); if (e._at !== undefined && G.t - e._at < .3 && !e.boss) { const u = (G.t - e._at) / .3, r = 15 * Math.sin(u * Math.PI); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + u * .8; poly(g, [e.x + Math.cos(a) * r, y + Math.sin(a) * r, e.x + Math.cos(a + .8) * r * .2, y + Math.sin(a + .8) * r * .2, e.x + Math.cos(a - .8) * r * .2, y + Math.sin(a - .8) * r * .2], '#ff8a5a'); } ell(g, e.x, y, r * .28, r * .28, '#fff4e0'); g.globalCompositeOperation = 'source-over'; }
      if (e._ton > G.t) for (let i = 0; i < 3; i++) { const a = G.t * 7 + i * TAU / 3; ell(g, e.x + Math.cos(a) * 13, y + Math.sin(a) * 4, 2.4, 2.4, '#ffe14d'); } }
    if (this.contra > G.t) { g.globalAlpha = .5 + .3 * Math.sin(G.t * 16); g.strokeStyle = '#9fe8ff'; g.lineWidth = 2; g.beginPath(); g.ellipse(p.x, p.y + 1, 22, 9, 0, 0, TAU); g.stroke(); } g.restore();
  },
  particulas(g, x0, y0, x1, y1) { // faíscas viram riscos de luz; o resto continua como bolinha
    const L = []; for (const q of G.parts) { const y = q.y - q.z; if (q.x < x0 - 20 || q.x > x1 + 20 || y < y0 - 20 || y > y1 + 20) continue; if (q.glow && this.hq()) { L.push(q); continue; } g.globalAlpha = clamp(q.t / q.l * 1.5, 0, 1); ell(g, q.x, y, q.s, q.s * .85, q.col); }
    if (L.length) { const o = g.globalCompositeOperation; g.lineCap = 'round'; for (const q of L) { const k = clamp(q.t / q.l * 1.5, 0, 1), y = q.y - q.z; g.globalAlpha = k; g.strokeStyle = q.col; g.lineWidth = q.s * (.7 + .5 * k); g.beginPath(); g.moveTo(q.x, y); g.lineTo(q.x - q.vx * .026 + .1, y - (q.vy - q.vz) * .026); g.stroke(); } g.globalCompositeOperation = 'lighter'; if (warmSpr) for (const q of L) { const r = q.s * 2.6; g.globalAlpha = clamp(q.t / q.l, 0, 1) * .3; g.drawImage(warmSpr, q.x - r, q.y - q.z - r, r * 2, r * 2); } g.globalCompositeOperation = o; } g.globalAlpha = 1;
  },
  numero(g, t) { // o número pula, cresce com a força e some subindo
    const i = (t._T = t._T || t.t) - t.t, num = typeof t.s === 'number' || /^\d+$/.test(t.s), k = i < .16 ? 1 + (1 - i / .16) ** 2 * (num ? 1.1 : .35) : 1, z = num ? clamp(.92 + Math.log10(Math.max(1, +t.s)) * .24, .9, 1.7) : 1; g.globalAlpha = clamp(t.t * 2, 0, 1); if (k * z < 1.02 && k * z > .98) return text1(g, t.s, t.x, t.y, t.col, t.big ? 24 : 15); g.save(); g.translate(t.x, t.y); g.scale(k * z, k * z); text1(g, t.s, 0, 0, t.col, t.big ? 24 : 15); g.restore();
  },
  placar(g) { // contador de golpes seguidos
    if (this.combo < 5 || G.mode !== 'play' || UI.open) return; const e = Math.min(G.W / 1280, G.H / 720) * (touch.on ? 1.35 : 1), k = 1 + this.comboP * .28, c = this.combo > 29 ? '#ff7a4a' : this.combo > 14 ? '#ffc83a' : '#fff2c8', x = G.W * .5, y = G.H * (touch.on ? .30 : .215); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = Math.min(1, this.comboT * 1.6); g.translate(x, y); g.scale(e * k, e * k); text1(g, this.combo + ' golpes', 0, 0, c, 25); g.fillStyle = 'rgba(10,20,14,.55)'; g.fillRect(-44, 9, 88, 4); g.fillStyle = c; g.fillRect(-44, 9, 88 * clamp(this.comboT / 2.6, 0, 1), 4); g.restore();
  },
  // sombra comprida do sol no herói e nos bichos, com a forma do corpo deles
  sombras(q, L, x0, y0, z, sx, sy, c) {
    if (Ritmo.g > 3) return; let n = 0; const poe = (x, y, s, fn) => { q.save(); q.setTransform(z * s, 0, -sx * z, -sy * z, (x - x0) * z, (y - y0 - 1) * z); fn(); q.restore(); };
    for (const [, k, o] of L) if (k === 1 && !o.segs && !o.dead && n < 26) { const r = o._mr; if (!r || !r.f || World.waterAt(o.x, o.y) > .3) continue; n++; poe(o.x + (o.z || 0) * sx, o.y, o.f || 1, () => q.drawImage(r.f.c, r.sx, r.sy, r.W, r.H, r.x, r.y, r.w, r.h)); }
    const p = G.p; if (p && G.mode !== 'title' && !p.deep && !p.boat) { const iv = p.inv_t; p.inv_t = 0; poe(p.x, p.y, 1, () => { q.translate(-p.x, -p.y); drawPlayer(q); }); p.inv_t = iv; }
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-in'; q.fillStyle = '#0c1a16'; q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'source-over';
  }
};
// ================= folhagem bem perto da câmera: anda mais depressa que o chão e dá profundidade =================
const Frente = {
  S: {}, k: 1,
  T: {
    mata(g, R) { for (let i = 0; i < 7; i++) { const a = -2.7 + i * .42 + R() * .2, l = 120 + R() * 70; g.save(); g.translate(200, 330); g.rotate(a + 1.57); g.fillStyle = ['#0d2a18', '#14391f', '#0a2014'][i % 3]; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-58, -l * .3, -40, -l * .9, 0, -l * 1.5); g.bezierCurveTo(40, -l * .9, 58, -l * .3, 0, 0); g.fill(); g.restore(); } },
    palma(g, R, c = ['#1d3a1c', '#2c5226']) { for (let i = 0; i < 6; i++) { const a = -2.9 + i * .5 + R() * .2; for (let j = 0; j < 13; j++) { const u = j / 13, x = 200 + Math.cos(a) * 230 * u, y = 320 + Math.sin(a) * 230 * u + u * u * 70; for (const s of [-1, 1]) limb(g, x, y, x + Math.cos(a + s * 1) * 56 * (1.1 - u), y + Math.sin(a + s * 1) * 56 * (1.1 - u) + 14, 9, c[j % 2]); } } },
    egito(g, R) { this.palma(g, R, ['#3c4420', '#56602c']); },
    grecia(g, R) { for (let i = 0; i < 5; i++) { const a = -2.8 + i * .55 + R() * .2; for (let j = 0; j < 14; j++) { const u = j / 14, x = 200 + Math.cos(a) * 220 * u, y = 320 + Math.sin(a) * 220 * u; ell(g, x + (j % 2 ? 18 : -18), y, 23, 9, ['#33452e', '#55694a'][j % 2], a + (j % 2 ? .7 : -.7)); } } },
    piratas(g, R) { this.palma(g, R, ['#1f4a2c', '#357040']); },
    norte(g, R) { for (let i = 0; i < 6; i++) { const a = -2.9 + i * .5 + R() * .15; for (let j = 0; j < 12; j++) { const u = j / 12, x = 200 + Math.cos(a) * 220 * u, y = 320 + Math.sin(a) * 220 * u; for (const s of [-1, 1]) limb(g, x, y, x + Math.cos(a + s * .8) * 48 * (1.1 - u), y + Math.sin(a + s * .8) * 48 * (1.1 - u), 11, j % 3 ? '#142e24' : '#1f4033'); } } }
  },
  arte(m, v) { const k = m + v; if (this.S[k]) return this.S[k]; const c = mkCanvas(400, 400), g = c.getContext('2d'); this.T[m](g, rng(v * 97 + 11)); const p = mkCanvas(50, 50), q = p.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, 50, 50); const o = mkCanvas(200, 200), r = o.getContext('2d'); r.imageSmoothingQuality = 'high'; for (const [x, y] of [[0, 0], [3, 2], [-3, -2], [2, -3], [-2, 3]]) { r.globalAlpha = .45; r.drawImage(p, x, y, 200, 200); } return this.S[k] = o; }, // desfocada: diminui e aumenta de novo
  pinta(g, x0, y0, vw, vh) {
    const m = World.map; if (!Gfx.hq || !this.T[m] || m === 'palma' || !G.p || G.mode === 'title' || Ritmo.g > 2) return; const luta = G.boss || Base.on || Outro.cena || G.ents.some(e => e.angry > 0 && e.def.dmg && hyp(e.x - G.p.x, e.y - G.p.y) < 380); this.k = lerp(this.k, luta ? 0 : 1, .05); if (this.k < .03) return;
    const F = 1.5, C = 620, cx = x0 + vw / 2, cy = y0 + vh / 2, ox = cx * F, oy = cy * F, den = m === 'egito' ? .16 : m === 'mata' ? .42 : .24; for (let j = Math.floor((oy - vh / 2 - 260) / C); j <= (oy + vh / 2 + 260) / C; j++) for (let i = Math.floor((ox - vw / 2 - 260) / C); i <= (ox + vw / 2 + 260) / C; i++) { if (hash2(i, j, 881) > den) continue; const X = (i + hash2(i, j, 882)) * C - ox, Y = (j + hash2(i, j, 883)) * C - oy, d = Math.max(Math.abs(X) / (vw / 2), Math.abs(Y) / (vh / 2)), a = smooth(.74, 1.02, d) * this.k * .9; if (a < .03) continue; const s = 300 + hash2(i, j, 884) * 160; g.save(); g.translate(cx + X, cy + Y); g.rotate(Math.atan2(-Y, -X) + Math.PI / 2 + Math.sin(G.t * .8 + i) * .04 + this.v(i, j)); g.globalAlpha = a; g.drawImage(this.arte(m, hash2(i, j, 885) * 3 | 0), -s / 2, -s * .62, s, s); g.restore(); }
  },
  v: (i, j) => Tato.rajada(i * 620, j * 620) * .06
};
// ================= som com direção, variação e ambiente =================
{
  const cria = Som.init; Som.init = function () { const n = !this.ctx; cria.call(this); const c = this.ctx; if (!n || !c) return; try { const f = this.lp = c.createBiquadFilter(), k = c.createDynamicsCompressor(); f.type = 'lowpass'; f.frequency.value = 20000; f.Q.value = .4; k.threshold.value = -9; k.knee.value = 8; k.ratio.value = 7; k.attack.value = .003; k.release.value = .16; this.mesa.disconnect(); this.mesa.connect(f).connect(k).connect(c.destination); this.cn = {}; } catch (e) { this.lp = null; this.mesa.connect(c.destination); } };
  Som.canal = function (q) { const c = this.ctx; if (!c.createStereoPanner || !G.p) return this.out; const dx = q.x - G.p.x, d = hyp(dx, q.y - G.p.y), p = Math.round(clamp(dx / 520, -1, 1) * 3), v = Math.min(3, d / 260 | 0), k = p + '_' + v; if (!this.cn[k]) { const s = c.createStereoPanner(), g = c.createGain(); s.pan.value = p / 3 * .75; g.gain.value = [1, .72, .42, .2][v]; s.connect(g).connect(this.out); this.cn[k] = s; } return this.cn[k]; };
  for (const n of ['tone', 'noise']) { const f = Som[n]; Som[n] = function (a, b, ...r) { if (!this.ctx) return; const v = this.vr || 1, o = this.out; if (this.pos && this.cn) this.out = this.canal(this.pos); try { return n === 'tone' ? f.call(this, a * v, b * v, ...r) : f.call(this, a * v, b, ...r); } finally { this.out = o; } }; }
  const VA = new Set(['swing', 'hit', 'chop', 'hurt', 'dash', 'bow', 'shot', 'slam', 'splash', 'fire', 'roar', 'blow', 'pick']), pl = Som.play; Som.play = function (k) { this.vr = VA.has(k) ? rnd(.91, 1.1) : 1; try { return pl.call(this, k); } finally { this.vr = 1; } };
  const tk = Som.tick; Som.tick = function (...a) { tk.apply(this, a); if (!this.lp) return; const p = G.p, v = p && G.mode === 'play' ? p.hp / p.maxhp : 1, f = Tato.esc < .8 ? 1100 : UI.open === 'pausa' ? 1500 : v < .28 ? 1500 + v * 9000 : 20000; if (f !== this.lf) { this.lf = f; this.lp.frequency.setTargetAtTime(f, this.ctx.currentTime, .12); } if (v < .28 && v > 0 && !UI.open && (this.cor8 = (this.cor8 || 0) - a[0]) < 0) { this.cor8 = .55 + v * 1.5; this.tone(62, 38, .13, .3); this.tone(56, 34, .13, .2, 'sine', .17); } };
}
for (const [k, r] of [['forjan', 150], ['forjaanao', 230], ['caldeiran', 130]]) if (!GLOW[k]) GLOW[k] = r; // fogos do Norte que não iluminavam a noite
// ================= ligação com o jogo =================
{
  const up = update; update = function (dt) { Tato.tick(dt); up(dt * Tato.relogio(dt)); if (G.mode === 'play' && G.p) Tato.jogo(dt); };
  const at = attack; attack = function () {
    const p = G.p, w = WEAPONS[p.w], c0 = p.cd; if (c0 > 0 || !w || w.shot || p.w === 'vara') { at(); if (c0 <= 0 && p.cd > 0 && w && w.shot && p.w !== 'vara') { Tato.bufA = 0; Tato.chute(p.aim + Math.PI, 3.4); Olho.luz(p.x + Math.cos(p.aim) * 30, p.y - 22 + Math.sin(p.aim) * 24, 150, [1, .85, .6], .12, .7); } return; }
    const prox = G.t - Tato.ult < w.cd * 1.25 + .5 ? (Tato.n + 1) % 3 : 0; Tato.forca = prox === 2 ? 1.35 : 1; Tato.mao = 1; try { at(); } finally { Tato.forca = 1; Tato.mao = 0; } if (!(p.cd > 0)) return; Tato.n = prox; Tato.ult = G.t; Tato.bufA = 0; Tato.golpeou(w); if (prox === 2) p.cd *= 1.25; // o terceiro golpe é o forte, e a mão demora um pouco mais para voltar
  };
  const he = hitEnt; hitEnt = function (e, d, a, ex = {}) {
    if (!e || Rede.vis || ex.vis || ex.dot || e.dead || e.immune) return he(e, d, a, ex); const meu = Tato.mao; if (meu) { if (Tato.forca > 1) { d *= Tato.forca; ex = Object.assign({}, ex, { kb: Math.max(ex.kb || 130, 270) }); } if (Tato.contra > G.t) { Tato.contra = 0; d *= 1.6; Tato.forca = Math.max(Tato.forca, 1.01); text(e.x, e.y - (e.tall || 26) - 36, 'Contra-ataque!', '#9fe8ff'); } }
    const h = e.hp, os = Som.pos; Som.pos = e; let r; try { r = he(e, d, a, ex); } finally { Som.pos = os; } if (e.hp < h || e.nr && e.flash > 0) Tato.acertou(e, e.nr ? d : h - e.hp, a || 0, ex); return r;
  };
  const ke = killEnt; killEnt = function (e) { const v = !e.dead && !e.nr && !e.boss, os = Som.pos; Som.pos = e; try { ke(e); } finally { Som.pos = os; } if (v && e.dead && Rede.cx !== 'morte') Tato.matou(e); };
  const hu = hurt; hurt = function (d, x, y, ex = {}) {
    const p = G.p; if (p && !ex.dot && p.dash > 0 && G.mode === 'play' && !Rede.vis && !Outro.cena && Outro.k < .5 && p.dashId !== Tato.perf && G.t - p.dashId < .17 && !(Tato.perfT > G.t)) { Tato.perfeita(x, y); return false; }
    const h = p.hp, r = hu(d, x, y, ex); if (r && !ex.dot && p.hp < h) { const a = x === undefined ? rnd(0, TAU) : Math.atan2(p.y - y, p.x - x), f = clamp((h - p.hp) / p.maxhp * 5, .3, 1.4); Tato.chute(a, 4 + f * 4); Tato.pausa(.04 + f * .03); Olho.ca = Math.max(Olho.ca, .7 + f * .6); Tato.combo = 0; } return r;
  };
  const da = dash; dash = function () { const p = G.p, i = p.dashId; if (p.dash > 0 && !p.preso) { Tato.bufD = performance.now() + 190; return; } da(); if (p.dashId !== i) { Tato.sopro(p.x, p.y, 90, .9); Tato.chute(Math.atan2(p.dy, p.dx), 3); } };
  const pl = updPlayer; updPlayer = function (dt) { pl(dt); const p = G.p; if (Tato.bufA > performance.now() && p.cd <= 0 && G.mode === 'play' && !mouse.down && !touch.fire && !G.placing && !Base.on && !UI.open && p.w !== 'vara') { Tato.bufA = 0; attack(); } };
  cv.addEventListener('mousedown', e => { if (e.button === 0 && !touch.on && G.mode === 'play' && !UI.open && !G.placing && G.p && G.p.cd > 0) Tato.bufA = performance.now() + 240; });
  // cada bicho sabe quando está tonto, avisa antes de atacar e o som dele vem do lado certo
  const liga = (O, chefe) => { for (const k of Object.keys(O)) { const f = O[k]; if (typeof f !== 'function') continue; O[k] = function (e, dt, d, a) { if (!chefe && e._ton > G.t && !(e.z > 3)) return step(e, 0, 0, dt); const s0 = e.st, os = Som.pos; Som.pos = e; try { return f.call(this, e, dt, d, a); } finally { Som.pos = os; if (!chefe && e.st !== s0 && MobVivo.AGE[e.st] && e.def && e.def.dmg && d < 520) { e._at = G.t; const o = Som.pos; Som.pos = e; Som.tone(1250, 1700, .06, .03); Som.pos = o; } } }; } }; liga(AI, 0); liga(BOSS, 1);
  // o corpo estica e achata com a pancada
  const de = drawEnt; drawEnt = function (g, e) { const u = e._ht ? (performance.now() - e._ht) / 230 : 1; if (u >= 1 || e.segs) return de(g, e); const k = Math.exp(-u * 3.2) * Math.cos(u * 15) * .17 * (e._hf || .6) * (e.boss ? .35 : 1), a = e._ha || 0, i = Math.exp(-u * 6) * 7 * (e._hf || .6) * (e.boss ? .3 : 1); g.save(); g.translate(e.x + Math.cos(a) * i, e.y + Math.sin(a) * i * .6); g.scale(1 + k, 1 - k); g.translate(-e.x, -e.y); de(g, e); g.restore(); };
  const dp = drawPlayer; drawPlayer = function (g) { const p = G.p; if (!(p.dash > 0) && !(p.swing > .55) || UI.open === 'cena') return dp(g); const k = p.dash > 0 ? .13 * Math.min(1, p.dash / .12) : (p.swing - .55) * -.12, h = Math.abs(p.dx || 0) > .5 || p.dash <= 0 ? 1 : -1; g.save(); g.translate(p.x, p.y); g.scale(1 + k * h, 1 - k * h); g.translate(-p.x, -p.y); dp(g); g.restore(); };
  const vu = vultos; vultos = function (g, ...a) { vu(g, ...a); Tato.depois(g); }; const ch = Cine.chao; Cine.chao = function (g) { ch.call(this, g); Tato.antes(g); };
  const am = drawAmbient; drawAmbient = function (g, x0, y0, vw, vh, ...r) { am(g, x0, y0, vw, vh, ...r); Frente.pinta(g, x0, y0, vw, vh); };
  const nu = Chao.nomes; Chao.nomes = function (g) { nu.call(this, g); Tato.placar(g); };
  const st = start; start = function (...a) { Tato.zera(); return st.apply(this, a); };
}
