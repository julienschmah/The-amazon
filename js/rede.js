'use strict';
// Rede: jogar com amigos. Cada aparelho roda o jogo inteiro, com o seu herói e a sua mochila.
// - Todo bicho tem um dono: o aparelho do herói mais perto. Só o dono pensa por ele; nos outros ele é um retrato (e.nr = dono).
// - Chefe também tem dono (posição, vida e fase), mas cada aparelho roda uma sombra da luta mirando no próprio herói:
//   os golpes, a cena e o som são os mesmos do jogo sozinho, e cada um só apanha do que vê na sua tela.
// - Quem cai, sai ou se afasta passa os seus bichos para outro amigo.
const Rede = {
  VER: 'mq48-1', MAX: 4, SITE: 'https://julienschmah.github.io/The-amazon/', CORES: ['#7de0ff', '#ffb86a', '#c8a0ff', '#9cf07a'],
  GRITOS: ['Venha cá!', 'Preciso de ajuda!', 'Vamos ao chefe?', 'Valeu!'],
  on: false, jg: false, cod: '', cx: '', vis: 0, vaga: '', ent: 0, A: new Map(), B: new Map(), estado: '', aviso: '', nv: 0,
  nome() { return (localStorage.getItem('amazonia-nome') || '').trim().slice(0, 14) || 'Amigo'; },
  limpaCod: s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6),
  sorteia() { const L = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; return [...crypto.getRandomValues(new Uint8Array(6))].map(b => L[b % L.length]).join(''); },
  link() { const l = location, meu = l.protocol === 'https:' && !/^(localhost|127\.)/.test(l.hostname); return (meu ? l.origin + l.pathname.replace(/(index|en)\.html$/, '') : this.SITE) + '?sala=' + this.cod; },
  // ---------- entrar e sair ----------
  liga(cod) {
    Object.assign(this, { on: true, cod, cx: '', vis: 0, tp: 0, te: 0, tk: 0, th: 0, to: 0, tr: 0, seq: 0, obra: null, mapaV: '', tira: [], clk: null, nave: !!G.nave }); this.ut = this.dorm = 0; this.A.clear(); this.B.clear();
    Fio.extra = () => ({ v: this.VER, j: this.jg ? 1 : 0, n: 1 + [...this.A.values()].filter(a => a.jg).length }); Fio.recusa = (id, x) => x.v !== this.VER || Fio.P.size >= this.MAX - 1; Fio.aoVer = (id, x) => this.viu(id, x); Fio.aoMudar = (id, ok, troca) => ok ? this.veio(id) : this.foi(id, troca); Fio.aoLer = (id, o) => { try { this.le(id, o); } catch (e) { this.cx = ''; if (this.nv++ < 20) console.error(e); } };
    Fio.abre(cod).catch(e => { console.error(e); this.para('Não consegui abrir a ligação neste aparelho.'); });
  },
  cria() { if (this.on || !G.p) return; if (Provar_on()) return this.diz('Volte ao seu jogo de verdade para chamar amigos.'); this.vaga = ''; this.jg = true; this.ent = 0; G.opened.rd_id = G.opened.rd_id || Fio.id(); this.liga(this.sorteia()); this.estado = 'aberta'; this.diz(''); },
  entra(c) { const cod = this.limpaCod(c); if (cod.length !== 6) return this.diz('O código tem 6 letras e números.'); if (this.on) this.sai(); this.jg = false; this.ent = Date.now(); this.liga(cod); this.estado = 'procura'; this.t0 = Date.now(); this.diz('Procurando a partida ' + cod + '...'); },
  viu(id, x) { if (this.jg || this.estado !== 'procura' || !x.j) return; if (x.v !== this.VER) return this.para('Seu amigo está com outra versão do jogo. Atualizem os dois e tentem de novo.'); if (x.n >= this.MAX) return this.para('Essa partida já está cheia. Cabem ' + this.MAX + ' jogadores.'); this.achou = 1; this.diz('Partida encontrada. Ligando os aparelhos...'); },
  veio(id) { Fio.para(id, { t: 'ola', nome: this.nome(), ent: this.ent, jg: this.jg }); for (const e of G.ents) e._rd = null; this.invS = ''; },
  para(m) { const era = this.jg; this.sai(); this.diz(m); if (era) UI.msg(m, '#ffb14a'); },
  sai() { if (!this.on) return; if (this.jg && G.p) this.passaTudo(1); this.on = this.jg = false; this.cx = ''; this.estado = this.cod = ''; this.achou = 0; Fio.fecha(); this.A.clear(); this.B.clear(); G.ents = G.ents.filter(e => !e.nr); if (G.boss && G.boss.nr) G.boss = null; this.pinta(); },
  chefeSala() { let m = this.jg ? this.ent : Infinity, k = Fio.eu; for (const [id, a] of this.A) if (a.jg && (a.ent < m || a.ent === m && id < k)) { m = a.ent; k = id; } return k; }, // quem cuida do relógio e recebe quem chega
  foi(id, troca) {
    const a = this.A.get(id); this.A.delete(id); if (!a || !this.on) return; if (this.jg && a.jg && !troca) UI.msg(a.nome + ' saiu da partida.', '#ffd9a0');
    const eu = this.menor(a.m); for (const [n, e] of [...this.B]) if (e.nr === id) { if (eu && !e.nab && !e.dead && this.pode()) this.adota(e); else this.some(e); } this.pinta();
  },
  menor(m) { return World.map === m && ![...this.A].some(([id, a]) => a.jg && a.m === m && a.md === 'play' && !this.mudo(a) && id < Fio.eu); },
  // aparelho mudo: fechou de repente, perdeu a internet ou apagou a tela. Os bichos dele passam para outro amigo sem esperar a ligação cair
  mudo: a => !a || performance.now() - (a.tn || 0) > 2500,
  dormi() { const t = performance.now(); return t - (this.ut || t) > 2500 || t < (this.dorm || 0); }, // este aparelho é que ficou parado: o que os amigos têm é mais novo
  cede(e, id) { e.nr = id; e.nx = e.x; e.ny = e.y; e.nt = e._v = performance.now(); e.nvx = e.nvy = 0; e._viva = 1; e._du = 0; if (e.boss) e.sst = e.st; this.B.set(e.nid, e); },
  repetido(e, id) { const t = performance.now(); if (this.dormi()) return true; if (!e._du || t - e._dv > 1500) e._du = t; e._dv = t; return id < Fio.eu && t - e._du > 5000; }, // dois donos: um deles larga
  // ---------- quem está por perto ----------
  pode: () => G.mode === 'play' && !!G.p,
  aqui(vivo) { const L = []; for (const a of this.A.values()) if (a.jg && a.m === World.map && a.visto && (!vivo || a.md === 'play' && !this.mudo(a))) L.push(a); return L; },
  // ---------- mensagens ----------
  num: (v, d = 0) => typeof v === 'number' && isFinite(v) ? v : d,
  le(id, o) {
    let a = this.A.get(id); const num = this.num;
    if (o.t === 'ola') { const novo = !a || !a.jg; if (!a) { a = this.novoA(id); this.A.set(id, a); } a.nome = String(o.nome || 'Amigo').slice(0, 14); a.ent = num(o.ent); a.jg = !!o.jg; if (a.jg && novo && this.jg) { UI.msg(a.nome + ' entrou na partida!', '#8dffa8'); Som.play('nivel'); } if (!this.jg && a.jg && this.estado === 'procura' && !this.pediu) { this.pediu = 1; setTimeout(() => { this.pediu = 0; if (!this.on || this.jg) return; this.estado = 'baixa'; this.diz('Recebendo o mundo de ' + a.nome + '...'); const k = this.chefeSala(); Fio.para(this.A.has(k) ? k : id, { t: 'querom' }); }, 500); } return this.pinta(); }
    if (!a) return; if (o.t === 'querom') { if (this.jg) Fio.para(id, { t: 'mundo', s: this.mundo() }); return; } if (o.t === 'mundo') return this.recebeMundo(o.s, a);
    if (!this.jg || !a.jg) return; const f = this['r_' + o.t]; if (f) f.call(this, a, o, id);
  },
  // ---------- o mundo de quem abriu a partida ----------
  mundo() {
    if (G.mode === 'play' && !G.boss) save(); const s = loadSave(CHAVE) || {}; const p = G.p; s.fogs = s.fogs || {}; for (const k in s.fogs) { const f = s.fogs[k], L = []; let c = '0', n = 0; for (const x of f) if (x === c) n++; else { L.push(n); c = x; n = 1; } L.push(n); s.fogs[k] = L.join(','); }
    s.opened = Object.assign({}, G.opened); s.done = Object.assign({}, G.done); if (p) Object.assign(s.p, { x: p.x, y: p.y, inv: p.inv, lvl: p.lvl, pts: p.pts, sk: p.sk, w: p.w }); s.map = World.map; delete s.ev; return s;
  },
  HEROI: /^(dons|es_|toc|amz|egh|grh|p\d|tb_casa|sb_)/, // o que em "opened" é de cada herói, e não do mundo
  recebeMundo(s, a) {
    if (this.jg || this.estado !== 'baixa' || !s || !s.p || !s.opened) return; const wid = String(s.opened.rd_id || a.id).replace(/[^a-f0-9]/g, '').slice(0, 16), K = 'amazonia-save-rede-' + wid;
    for (const k in s.fogs) { let r = '', c = 0; for (const n of String(s.fogs[k]).split(',')) { r += String(c).repeat(clamp(+n || 0, 0, 120000)); c = 1 - c; } s.fogs[k] = r; if (!/[01]/.test(r)) delete s.fogs[k]; }
    const lim = i => { const r = {}; for (const k in i || {}) if (ITEMS[k] && i[k] > 0) r[k] = Math.floor(+i[k]) || 1; return r; }; s.p.inv = lim(s.p.inv); s.day = this.num(s.day, 1); s.tut = 99; const eu = loadSave(K), px = this.num(s.p.x), py = this.num(s.p.y);
    if (eu && eu.p) { // já jogou aqui antes: volta com o herói dele, no mesmo mundo
      const dif = Math.max(0, (s.p.lvl || 1) - (eu.p.lvl || 1)), op = Object.assign({}, eu.opened, s.opened); for (const k in eu.opened) if (this.HEROI.test(k)) op[k] = eu.opened[k]; for (const k in op) if (this.HEROI.test(k) && !(k in eu.opened)) delete op[k];
      const mesmo = this.tempo(eu.map) === this.tempo(s.map); if (mesmo) { s.p = Object.assign({}, eu.p, { lvl: (eu.p.lvl || 1) + dif, pts: (eu.p.pts || 0) + dif }); s.opened = op; } s.done = Object.assign({}, eu.done, s.done);
    }
    const q = Math.random() * TAU; s.p.x = px + Math.cos(q) * 46; s.p.y = py + Math.sin(q) * 30; s.p.hp = 9999; s.p.fome = Math.max(70, this.num(s.p.fome)); s.p.sede = Math.max(70, this.num(s.p.sede)); s.home = s.home && s.home.x ? s.home : { x: px, y: py, map: s.map };
    for (const k of Object.keys(localStorage).filter(k => /^amazonia-save-rede-/.test(k) && k !== K).slice(2)) localStorage.removeItem(k);
    try { localStorage.setItem(K, JSON.stringify(s)); } catch (e) { return this.para('Falta espaço neste aparelho para guardar a partida.'); }
    this.diz('Entrando...'); Menu.carrega(() => {
      this.entrando = 1; this.vaga = K; try { start(true); } finally { this.entrando = 0; } const p = G.p; p.hp = p.maxhp; p.mana = p.maxmana; p.inv_t = 3; collide(p, p.r, true); this.jg = true; this.estado = 'aberta'; this.aviso = ''; this.nave = !!G.nave; Conquistas.t = 1e9; // as vitórias copiadas do amigo não viram conquistas
      Fio.todos({ t: 'ola', nome: this.nome(), ent: this.ent, jg: true }); setTimeout(() => UI.msg('Você entrou na partida de ' + a.nome + '!', '#8dffa8'), 700);
    });
  },
  tempo: m => m === 'egito' || m === 'tumba' ? 'egito' : m === 'grecia' || m === 'submundo' ? 'grecia' : m === 'norte' || m === 'piratas' ? m : 'mata',
  // ---------- heróis dos amigos ----------
  novoA(id) { const a = Object.assign(newPlayer.call ? { r: 13, hp: 100, maxhp: 100, inv: {}, w: 'punhos', cd: 0, aim: 0, walk: 0, inv_t: 0, dash: 0, swing: 0, conf: 0, flash: 0, lvl: 1, sk: {}, f: 1, x: 0, y: 0 } : {}, { id, nome: 'Amigo', m: '', md: '', cor: 0, jg: false, ent: 0, n: -1, visto: 0, av: 1 }); const U = [...this.A.values()].map(b => b.cor); a.cor = this.CORES.findIndex((c, i) => i && !U.includes(i)); if (a.cor < 1) a.cor = 1; return a; },
  r_p(a, o) { // retrato do herói, 15 vezes por segundo, por um canal que pode perder pacote
    const n = this.num; if (!(o.n > a.n)) return; a.n = o.n; const v = o.v; if (!Array.isArray(v)) return; const muda = a.m !== o.m || !a.visto; a.m = String(o.m); a.md = String(o.md); a.visto = performance.now(); const x = n(v[0]), y = n(v[1]), t = performance.now(), dt = (t - (a.tn || t)) / 1000;
    if (!muda && dt > .01 && dt < .5) { a.vx = (x - a.nx) / dt; a.vy = (y - a.ny) / dt; } else a.vx = a.vy = 0; a.nx = x; a.ny = y; a.tn = t; if (muda || hyp(a.x - x, a.y - y) > 300) { a.x = x; a.y = y; }
    a.aim = n(v[2]); a.f = v[3] < 0 ? -1 : 1; if (n(v[4]) > a.swing + .2) { a.swing = n(v[4]); a.cd = .5; } a.hp = n(v[5]); a.maxhp = Math.max(1, n(v[6], 100)); a.lvl = n(v[7], 1); const b = v[8] | 0; a.moving = !!(b & 1); a.run = !!(b & 2); a.deep = !!(b & 4); a.boat = b & 8 ? 1 : 0; a.dash = b & 16 ? .1 : 0; a.conf = b & 32 ? .2 : 0; a.piscar = b & 64; a.ou = b & 128; a.oc = b & 256; if (WEAPONS[o.w]) a.w = o.w; a.monta = o.mt && ANIMALS[o.mt] ? a.monta && a.monta.t === o.mt ? a.monta : { t: String(o.mt) } : null;
  },
  r_inv(a, o) { const r = {}; for (const k of o.i || []) if (typeof k === 'string' && ITEMS[k]) r[k] = 1; a.inv = r; },
  meuP() { const p = G.p, r = v => Math.round(v * 10) / 10; return { t: 'p', n: ++this.seq, m: World.map, md: G.mode, w: p.w, mt: p.monta ? p.monta.t : undefined, v: [r(p.x), r(p.y), Math.round(p.aim * 100) / 100, p.f, r(p.swing), Math.round(p.hp), p.maxhp, p.lvl, (p.moving && !UI.open ? 1 : 0) | (p.run ? 2 : 0) | (p.deep ? 4 : 0) | (p.boat ? 8 : 0) | (p.dash > 0 ? 16 : 0) | (p.conf > 0 ? 32 : 0) | (p.inv_t > 0 ? 64 : 0) | (Outro.k > .5 ? 128 : 0) | (UI.open || document.hidden ? 256 : 0)] }; },
  anda(dt) { for (const a of this.A.values()) { if (!a.visto) continue; const id = Math.min(.15, (performance.now() - a.tn) / 1000), k = 1 - Math.exp(-14 * dt), ox = a.x, oy = a.y; a.x += (a.nx + (a.vx || 0) * id - a.x) * k; a.y += (a.ny + (a.vy || 0) * id - a.y) * k; a.walk += Math.min(30, hyp(a.x - ox, a.y - oy)) * .055; a.swing = Math.max(0, a.swing - dt * 5); a.cd -= dt; a.inv_t = a.piscar ? .2 : 0; a.gr = Math.max(0, (a.gr || 0) - dt); } },
  pintaA(g, a) {
    const o = G.p, morto = a.md === 'dead'; ell(g, a.x, a.y + 1, a.deep ? 0 : 15, 6, 'rgba(8,18,12,.35)'); if (!a.deep) { g.strokeStyle = this.CORES[a.cor]; g.globalAlpha = .55; g.lineWidth = 2; g.beginPath(); g.ellipse(a.x, a.y + 1, 18, 7.4, 0, 0, TAU); g.stroke(); } g.globalAlpha = a.ou ? .38 : 1; G.p = a;
    try { if (morto) { g.save(); g.translate(a.x, a.y - 8); g.rotate(-1.45 * a.f); g.translate(-a.x, -a.y + 24); drawPlayer(g); g.restore(); } else Gfx.figure(g, a.x, a.y, 100, 125, drawPlayer, {}); } finally { G.p = o; g.globalAlpha = 1; }
  },
  nomes(g) {
    const V = G.view, x0 = G.cam.x - V.w / 2, y0 = G.cam.y - V.h / 2, z = touch.on ? Math.max(14, 12 * G.dpr / G.z) : 14; for (const a of this.A.values()) {
      if (!a.jg || !a.visto || a.m !== World.map) continue; const c = this.CORES[a.cor], y = a.y - (a.monta ? 128 : 96), dentro = a.x > x0 + 20 && a.x < x0 + V.w - 20 && y > y0 + 10 && a.y < y0 + V.h - 10;
      if (dentro) { text1(g, a.nome + (a.oc && a.md === 'play' ? ' (parado)' : ''), a.x, y, c, z); if (a.md === 'dead') text1(g, 'Caiu! Chegue perto', a.x, y + z * 1.3, '#ff8a7a', z); else { g.fillStyle = 'rgba(10,20,14,.75)'; g.fillRect(a.x - 24, y + 5, 48, 6); g.fillStyle = a.hp < a.maxhp * .3 ? '#ff5a4a' : c; g.fillRect(a.x - 23, y + 6, 46 * clamp(a.hp / a.maxhp, 0, 1), 4); } if (a.gr > 0) text1(g, a.grito, a.x, y - z * 1.5, '#fff', z * 1.25); }
      else { const dx = a.x - G.cam.x, dy = a.y - 40 - G.cam.y, k = Math.min((V.w / 2 - 62) / Math.abs(dx || 1), (V.h / 2 - 74) / Math.abs(dy || 1)), x = G.cam.x + dx * k, yy = G.cam.y + dy * k, an = Math.atan2(dy, dx); g.save(); g.translate(x, yy); g.rotate(an); poly(g, [18, 0, 2, -10, 6, 0, 2, 10], '#10180f'); poly(g, [15, 0, 4, -7, 7, 0, 4, 7], c); g.restore(); text1(g, a.nome + ' ' + Math.round(hyp(a.x - G.p.x, a.y - G.p.y) / T) + ' m', x, yy + 24, a.md === 'dead' ? '#ff8a7a' : c, z); }
    }
  },
  // ---------- bichos ----------
  meuTipo: e => !(e.falso || e.vz || e.tuto || e.amigo || e.cr && !e.boss || e.dead), presoAoDono: e => !!(e.deE || e.dono || !e.boss && e.minion && e.aoBater), // golpes presos a funções do dono não mudam de aparelho
  PULA: { type: 1, def: 1, segs: 1, nid: 1, nr: 1, nx: 1, ny: 1, nt: 1, nvx: 1, nvy: 1, sst: 1, semIA: 1, nab: 1, flash: 1, an: 1, lx: 1, ly: 1, dead: 1, kx: 1, ky: 1, x: 1, y: 1, pois: 1, burn: 1, nada: 1, calado: 1 },
  simples(v, d = 0) { if (v === null) return true; const t = typeof v; if (t === 'number') return isFinite(v); if (t === 'string') return v.length < 60; if (t === 'boolean') return true; if (t !== 'object' || d > 2) return false; const L = Array.isArray(v) ? v : Object.getPrototypeOf(v) === Object.prototype ? Object.values(v) : null; return !!L && L.length < 40 && L.every(x => this.simples(x, d + 1)); },
  foto(e, tudo) {
    const u = tudo || !e._rd ? (e._rd = {}) : e._rd, r = {}; let n = 0; const X = Math.round(e.x * 10) / 10, Y = Math.round(e.y * 10) / 10; if (u.x !== X || u.y !== Y) { r.x = u.x = X; r.y = u.y = Y; n++; }
    for (const k in e) { if (k[0] === '_' || this.PULA[k]) continue; let v = e[k]; const t = typeof v; if (t === 'function' || v === undefined) continue; if (t === 'number') { if (!isFinite(v)) continue; if (!Number.isInteger(v)) v = Math.round(v * 100) / 100; if ((k === 't' || k === 'cd' || k === 'angry') && e.boss && u[k] !== undefined && v < u[k]) continue; } else if (t === 'object') { if (!this.simples(v)) continue; const s = JSON.stringify(v); if (s.length > 500 || u[k] === s) continue; u[k] = s; r[k] = v; n++; continue; } if (u[k] === v) continue; u[k] = r[k] = v; n++; }
    if (!u.T) { r.T = u.T = e.type; r.an = Math.round(e.an * 10) / 10; if (e.aoBater && !e.boss) r.$ab = 1; if (!e.boss && e.def !== ANIMALS[e.type]) r.$d = [e.def.n, e.def.dmg, e.def.xp]; if (e.segs) r.$s = e.segs.flatMap(s => [Math.round(s.x), Math.round(s.y)]); n++; }
    if (e.segs && e.segs.length > 2) { const s = e.segs, q = Math.round(hyp(s[1].x - s[2].x, s[1].y - s[2].y)); if (q > 2 && u.$g !== q) r.$g = u.$g = q; } return n ? r : null;
  },
  manda(dt) {
    const O = this.aqui(); if (!O.length) return; const L = [], K = [], cheio = (this.tk -= dt) < 0; if (cheio) this.tk = .8;
    for (const e of G.ents) { if (e.nr || !this.meuTipo(e)) continue; if (!e.boss && !O.some(a => hyp(a.x - e.x, a.y - e.y) < 1700)) { e._rd = null; continue; } if (!e.nid) e.nid = Fio.eu.slice(0, 8) + (this.nn = (this.nn || 0) + 1).toString(36); let tudo = false; if (!(e._rf > G.t)) { tudo = !!e._rf; e._rf = G.t + rnd(3, 5); } const f = this.foto(e, tudo); if (f) L.push([e.nid, f]); if (cheio) K.push(e.nid); }
    if (L.length || cheio) this.praMapa({ t: 'e', L, k: cheio ? K : undefined });
  },
  praMapa(o, leve) { o.m = World.map; for (const a of this.aqui()) Fio.para(a.id, o, leve); },
  r_e(a, o, id) {
    if (o.m !== World.map || !G.p) return; for (const [n, f] of o.L || []) {
      let e = this.B.get(n); if (!e) { const meu = G.ents.find(q => q.nid === n && !q.nr); if (meu) { if (!this.repetido(meu, id)) continue; this.cede(meu, id); e = meu; } else { if (!f.T) continue; e = this.nasce(n, f, id); if (!e) continue; } } if (!e.nr) continue; e.nr = id; e._v = performance.now(); this.poe(e, f);
    }
    if (o.k) { const S = new Set(o.k); for (const [n, e] of [...this.B]) if (e.nr === id && !S.has(n)) this.some(e); }
  },
  nasce(n, f, id) {
    const T1 = String(f.T), B = Object.prototype.hasOwnProperty.call(LEGENDS, T1); if (!B && !Object.prototype.hasOwnProperty.call(ANIMALS, T1)) return null;
    if (B) { const meu = G.ents.find(q => q.type === T1 && !q.nr && !q.dead); if (meu) { if (Fio.eu < id) return null; meu.dead = true; meu.calado = 1; if (G.boss === meu) G.boss = null; } } // os dois chamaram o mesmo chefe: vale o de um só
    const cx = this.cx; this.cx = 'rede'; const e = mk(T1, this.num(f.x), this.num(f.y)); this.cx = cx; e.nid = n; e.nr = id; e.nx = e.x; e.ny = e.y; e.nt = performance.now(); e.nvx = e.nvy = 0; e.st = ''; if (f.$ab) e.nab = 1; if (f.$d && e.def) e.def = Object.assign({}, e.def, { n: String(f.$d[0]), dmg: this.num(f.$d[1]), xp: this.num(f.$d[2]) }); e.an = this.num(f.an); this.B.set(n, e); return e;
  },
  poe(e, f) {
    if (f.x !== undefined) { const t = performance.now(), dt = (t - e.nt) / 1000, x = this.num(f.x), y = this.num(f.y); if (dt > .02 && dt < .4) { e.nvx = clamp((x - e.nx) / dt, -900, 900); e.nvy = clamp((y - e.ny) / dt, -900, 900); } else e.nvx = e.nvy = 0; e.nx = x; e.ny = y; e.nt = t; } if (f.$g) e._gp = f.$g; if (f.$s && e.segs && f.$s.length === e.segs.length * 2) e._ss = f.$s;
    const sombra = e.boss && !e.semIA; if (sombra) { // a sombra só obedece quando o dono muda de golpe
      for (const k of ['hp', 'maxhp', 'r']) if (typeof f[k] === 'number') e[k] = f[k]; if (f.st === undefined || f.st === e.sst) return; e.sst = f.st; if (e.st === f.st || !e._viva) return; const pr = e.st === 'aperta' && G.p.preso; if (pr) G.p.preso = 0; e._pare = f.st === 'aperta' ? 1 : 0; this.prepara(e, f.st);
    }
    for (const k in f) { if (k[0] === '_' || k[0] === '$' || k === 'T' || k === 'constructor' || this.PULA[k]) continue; const v = f[k]; if (sombra && v && typeof v === 'object' && e[k] !== undefined) continue; if (typeof e[k] === 'function' || k === 'cr') continue; e[k] = v; }
  },
  // a sombra entra no golpe pelo começo, como o dono: sem isso faltam a mira, as marcas no chão e o aviso
  prepara(e, st) { const D = typeof BOSS_D !== 'undefined' && BOSS_D[e.type], q = D && D[st], L = World.places[e.type]; if (!q || !q.i || !L || !G.p || !e.lt) return; e.aoBater = null; const cx = this.cx; this.cx = 'sombra'; try { e.st = st; q.i(e, L, hyp(G.p.x - e.x, G.p.y - e.y), Math.atan2(G.p.y - e.y, G.p.x - e.x)); } catch (x) { console.warn('Sombra de ' + e.type + ' em ' + st + ': ' + x.message); } finally { this.cx = cx; } },
  // uma conta sem valor não pode tirar o chefe do mapa nem parar a partida
  firme(e) { if (isFinite(e.x) && isFinite(e.y)) { e._bx = e.x; e._by = e.y; return; } const P = World.places[e.type] || G.p; e.x = e._bx === undefined ? P.x : e._bx; e.y = e._by === undefined ? P.y : e._by; e.z = 0; e.kx = e.ky = 0; if (e.nr) { e.nx = e.x; e.ny = e.y; e.nvx = e.nvy = 0; } if (e.boss && e.livre) e.livre(); },
  // retrato: anda até onde o dono disse. Devolve true quando a sombra do chefe deve lutar neste aparelho
  puxa(e, dt) {
    e.flash -= dt; const id = Math.min(.16, (performance.now() - e.nt) / 1000), tx = e.nx + e.nvx * id, ty = e.ny + e.nvy * id, d = hyp(tx - e.x, ty - e.y), k = d > 260 ? 1 : 1 - Math.exp(-(e.boss ? 8 : 13) * dt); e.x += (tx - e.x) * k; e.y += (ty - e.y) * k; e.tall = TALL[e.type] || 22; if (!(e.boss && !e.semIA)) { e.an += Math.min(400, e.mv || 0) * dt * .055; for (const q of ['t', 'cd', 'hop']) if (e[q] > 0) e[q] -= dt; } if (e.angry > 0) e.angry -= dt;
    if (e.segs) { if (e._ss && !(e.boss && !e.semIA && e._viva)) { if (hyp(e._ss[0] - e.segs[0].x, e._ss[1] - e.segs[0].y) > 200) e.segs.forEach((s, i) => { s.x = e._ss[i * 2]; s.y = e._ss[i * 2 + 1]; }); e._ss = null; } if (!e.boss || e.semIA) chain(e.segs, e.x, e.y, e._gp || 11); }
    e.pois = e.burn = 0; const luta = e.boss && !e.semIA && hyp(e.x - G.p.x, e.y - G.p.y) < 26 * T; if (!luta) return false; e._viva = 1; return !e._pare;
  },
  ia(e, dt, d, a) { try { BOSS[e.type](e, dt, d, a); } catch (x) { e._err = (e._err || 0) + 1; if (e._err === 3) { e.semIA = 1; console.warn('Sombra de ' + e.type + ' desligada: ' + x.message); } } },
  some(e) { e.dead = true; this.B.delete(e.nid); if (G.boss === e) { G.boss = null; G.zones = G.zones.filter(z => z.cx0 !== 'sombra'); if (G.p && G.p.preso) G.p.preso = 0; } },
  adota(e) { e.nr = null; e._rd = null; e._rf = 0; e.pois = e.burn = 0; e._al = G.t + 7; e._dn = null; e._pare = 0; this.B.delete(e.nid); },
  // ---------- passar um bicho para outro amigo ----------
  passa(e, a) { const segs = e.segs && e.segs.flatMap(s => [Math.round(s.x), Math.round(s.y)]), f = this.foto(e, true); f.T = e.type; if (segs) f.$s = segs; Fio.para(a.id, { t: 'dono', m: World.map, id: e.nid, f }); if (e.boss) e.sst = e.st; e.nr = a.id; e.nx = e.x; e.ny = e.y; e.nt = performance.now(); e.nvx = e.nvy = 0; e.nab = e.aoBater && !e.boss ? 1 : 0; if (!e.boss) e.aoBater = null; e._viva = 1; e._v = performance.now(); this.B.set(e.nid, e); },
  r_dono(a, o, id) {
    if (o.m !== World.map || !G.p || !o.f) return; let e = this.B.get(o.id), novo = !e; if (!e) { if (G.ents.some(q => q.nid === o.id)) return; e = this.nasce(o.id, o.f, id); if (!e) return; } this.poe(e, o.f); if (!e.boss || e.semIA || novo) { const s = e.semIA; e.semIA = 1; this.poe(e, o.f); e.semIA = novo ? 0 : s; } if (e.boss && novo) e.st = ''; if (o.f.$s && e.segs && o.f.$s.length === e.segs.length * 2 && !e._viva) e.segs.forEach((q, i) => { q.x = o.f.$s[i * 2]; q.y = o.f.$s[i * 2 + 1]; }); this.adota(e); e.semIA = 0; e.nab = 0; if (!this.pode()) { const b = this.aqui(1).find(b => b.id !== id); if (b) this.passa(e, b); }
  },
  perto(e, L) { let b = null, bd = 1e9; for (const a of L) { const d = hyp(a.x - e.x, a.y - e.y); if (d < bd) { bd = d; b = a; } } return b && [b, bd]; },
  partilha(dt) { // o bicho vai para o aparelho de quem está mais perto; o chefe troca de alvo de tempos em tempos
    if ((this.tr -= dt) > 0) return; this.tr = .3; const L = this.aqui(1).filter(a => !a.ou); if (!L.length || !this.pode()) return; const p = G.p;
    for (const e of G.ents) {
      if (e.nr || !this.meuTipo(e) || !e.nid || this.presoAoDono(e)) continue; const [a, d2] = this.perto(e, L), d = hyp(p.x - e.x, p.y - e.y);
      if (!e.boss) { if (d2 < d * .6 - 40 && d2 < 1500 && !(e.st && d < 260) && !p.preso) this.passa(e, a); continue; }
      if (e._al === undefined) e._al = G.t + 7; const P = World.places[e.type] || e, longe = hyp(p.x - P.x, p.y - P.y) > 22 * T, perto = L.filter(b => hyp(b.x - P.x, b.y - P.y) < 16 * T); if (!perto.length) continue; if (longe) { this.passa(e, perto[0]); continue; }
      if (G.t < e._al || p.preso || G.ents.some(q => !q.nr && !q.dead && !q.boss && this.presoAoDono(q))) continue; e._al = G.t + rnd(6, 10); const dn = e._dn || {}; e._dn = null; let best = null, bv = (dn.eu || 0) + 20 + rnd(0, 60); for (const b of perto) { const v = (dn[b.id] || 0) + rnd(0, 90); if (v > bv) { bv = v; best = b; } } if (best) this.passa(e, best);
    }
  },
  passaTudo(sai) { // caiu, viajou ou saiu: ninguém perde a luta por isso
    if (!G.p) return; const L = this.aqui(1); for (const e of G.ents) { if (e.nr || e.dead || !this.meuTipo(e) || !e.nid) continue; const q = L.length && this.perto(e, L); if (q && !this.presoAoDono(e) && q[1] < (e.boss ? 24 * T : 1500)) this.passa(e, q[0]); else if (sai !== 1 && this.presoAoDono(e) && L.length) e.dead = true; } if (sai) this.manda(9);
  },
  // ---------- golpes e vitórias ----------
  limpo(x) { const r = {}; for (const k in x || {}) if (k[0] !== '_' && ['number', 'string', 'boolean'].includes(typeof x[k])) r[k] = x[k]; return r; },
  golpe(e, dmg, a, ex) { if (e.dead) return; e.flash = .1; if (!ex.dot) { Som.play('hit'); part(e.x, e.y, 5, e.boss ? ['#ffe28a', '#fff', '#ff9d4d'] : '#a8252f', { size: 4, z: 24 }); } if (!e.nab) text(e.x, e.y - (e.tall || 26) - 14, Math.max(1, Math.round(dmg)), ex.dot ? '#ffb14a' : e.weak > 1 ? '#ffe14d' : '#fff'); Fio.para(e.nr, { t: 'golpe', id: e.nid, d: Math.round(dmg * 10) / 10, a: Math.round((a || 0) * 100) / 100, x: this.limpo(ex) }); },
  r_golpe(a, o, id) { const e = G.ents.find(q => q.nid === o.id); if (!e || e.dead) return; if (e.nr) { if (e.nr !== id) Fio.para(e.nr, o); return; } const d = clamp(this.num(o.d), 0, 1e6), x = this.limpo(o.x), an = this.num(o.a); if (e.aoBater && !e.boss) return e.aoBater(d, an, x); if (e.immune) return; (e._dn = e._dn || {})[id] = (e._dn[id] || 0) + d; feriu(e, d, an, x); },
  r_morte(a, o, id) {
    let e = this.B.get(o.id); const B = LEGENDS[o.T]; if (!e && this.dormi()) { e = G.ents.find(q => q.nid === o.id && !q.nr && !q.dead); if (e) this.cede(e, id); } if (!e || o.m !== World.map) { if (B && o.b) UI.msg(a.nome + ' venceu ' + B.n + '!', '#ffe28a'); return; } this.B.delete(o.id); const p = G.p, d = hyp(p.x - e.x, p.y - e.y); if (d > (e.boss ? 45 * T : 1500) || e.dead) { this.some(e); return; }
    e.nr = null; e.nab = 0; e.aoBater = null; e.x = this.num(o.x, e.x); e.y = this.num(o.y, e.y); if (o.lt) e.loot = o.lt.filter(q => ITEMS[q[0]] && q[1] > 0 && q[1] < 50); e.hp = 0; if (p.preso) p.preso = 0; this.cx = 'morte'; try { killEnt(e); } finally { this.cx = ''; } e.dead = true;
  },
  // golpes à distância de amigos (só para ver) e de bichos (valem para todos)
  r_tiro(a, o) { if (o.m !== World.map || !G.p) return; const cx = this.cx; this.cx = 'rede'; for (const q of (o.L || []).slice(0, 40)) { if (typeof q.type !== 'string' || !isFinite(q.x) || !isFinite(q.y) || !isFinite(q.vx) || !isFinite(q.vy) || hyp(q.x - G.p.x, q.y - G.p.y) > 1900) continue; const s = this.limpo(q); s.t = this.num(s.t, 1); s.r = this.num(s.r, 7); s.a = this.num(s.a); if (q.ex) s.ex = this.limpo(q.ex); if (s.o === 'p') { s.vis = 1; s.dmg = 0; s.blast = 0; s.ex = { vis: 1 }; } else s.o = 'e'; G.shots.push(s); } this.cx = cx; },
  VEJO: { raiz: 1, mare: 1, raio: 1, brilho: 1, impacto: 1 },
  r_zona(a, o) { if (o.m !== World.map || !G.p) return; for (const q of (o.L || []).slice(0, 40)) { const base = ['onda', 'aviso', 'fogo', 'fedor', 'brilho', 'impacto'].includes(q.type); if (!base && !(ZONE[q.type] && q.type !== 'eg') || !isFinite(q.x) || !isFinite(q.y) || !isFinite(q.r) || !(q.t > 0) || hyp(q.x - G.p.x, q.y - G.p.y) > 1900) continue; const z = this.limpo(q); z.l = z.t; z.tick = 0; if (q.hit) z.hit = []; if (z.vis) z.dmg = 0; z.cx0 = 'zs'; G.zones.push(z); } },
  r_magia(a, o) { if (o.m !== World.map || !G.p) return; if (o.k === 'canto' && hyp(a.nx - G.p.x, a.ny - G.p.y) < 300 && this.pode()) { const p = G.p, h = Math.round(p.maxhp * .18); p.hp = Math.min(p.maxhp, p.hp + h); p.poison = 0; text(p.x, p.y - 66, '+' + h, '#8dffa8'); } part(a.nx, a.ny, 22, [this.CORES[a.cor], '#fff'], { spd: 170, up: 170, life: .9, glow: 1 }); if (o.d && LEGENDS[o.d]) UI.msg(a.nome + ' usou o poder de ' + LEGENDS[o.d].n.split(',')[0] + '!', this.CORES[a.cor]); },
  r_grito(a, o) { const s = this.GRITOS[o.i | 0]; if (!s) return; a.grito = s; a.gr = 4; UI.msg(a.nome + ': ' + s, this.CORES[a.cor]); Som.play('pagina'); },
  grita(i) { Fio.todos({ t: 'grito', i }); UI.show(''); UI.msg('Você: ' + this.GRITOS[i], '#fff'); },
  // ---------- caiu: um amigo levanta ----------
  r_levanta(a) { if (G.mode !== 'dead') return; const p = G.p; G.mode = 'play'; p.hp = Math.round(p.maxhp * .4); p.inv_t = 2.5; p.poison = p.conf = p.slow = p.preso = 0; p.fome = Math.max(30, p.fome); p.sede = Math.max(30, p.sede); UI.show(''); Som.play('nivel'); part(p.x, p.y, 40, ['#6af0b4', '#fff'], { spd: 200, up: 200, life: 1.1, glow: 1 }); UI.msg(a.nome + ' levantou você!', '#8dffa8'); },
  caido() { const p = G.p; if (!p || G.mode !== 'play') return null; let b = null, bd = 78; for (const a of this.aqui()) if (a.md === 'dead') { const d = hyp(a.x - p.x, a.y - p.y); if (d < bd) { bd = d; b = a; } } return b; },
  // ---------- mundo: árvores, construções, relógio ----------
  achaObj(t, x, y) { let f = null; World.query(x - 6, y - 6, x + 6, y + 6, o => { if (o.type === t && !o.gone && Math.abs(o.x - x) < 3 && Math.abs(o.y - y) < 3) f = o; }); return f; },
  r_tira(a, o) { if (o.m !== World.map || !G.p) return; this.cx = 'rede'; try { for (const [t, x, y] of o.L || []) { const q = this.achaObj(t, this.num(x), this.num(y)); if (!q) continue; const d = ODEF[t]; if (!d || d.struct || q.id !== undefined) continue; if (hyp(q.x - G.p.x, q.y - G.p.y) < 900 && d.wood) part(q.x, q.y, 18, ['#4f9a3f', '#86bd4e', '#2f7434'], { z: 80, spd: 140, size: 7 }); World.remove(q); q.hp = q.max; const st = d.wood && t !== 'tronco' ? World.add('toco', q.x, q.y) : null; G.regrow.push({ o: q, t: G.t + (d.pickup ? 240 : 420), st }); } } finally { this.cx = ''; } },
  resumo() { const M = new Map(); for (const o of Base.L) { if (o.gone || o.perm) continue; const d = o.d, q = [o.type, Math.round(o.x), Math.round(o.y), Math.round(o.hp), o.m || 0]; if (d) q.push(d); const s = d ? { ...d } : 0; if (s) { delete s.h; delete s.g; delete s.esp; if (s.a !== undefined) s.a = s.a > 0 ? 1 : 0; if (s.m !== undefined) s.m = s.m >= 1 ? 1 : 0; } M.set(q[0] + ' ' + q[1] + ' ' + q[2], [q, (o.m || 0) + JSON.stringify(s)]); } return M; },
  obras(dt) {
    if ((this.to -= dt) > 0) return; this.to = 1; const M = this.resumo(), V = this.obra; this.obra = M; if (!V || this.mapaV !== World.map) { if (this.mapaV !== World.map || !V) { this.mapaV = World.map; Fio.todos({ t: 'chega', m: World.map }); } return; }
    const p = [], s = []; for (const [k, [q, j]] of M) { const v = V.get(k); if (!v || v[1] !== j) p.push(q); } for (const [k, [q]] of V) if (!M.has(k)) s.push(q.slice(0, 3)); if (p.length || s.length) this.praMapa({ t: 'obra', p, s });
  },
  r_chega(a, o, id) { a.m = o.m; for (const e of G.ents) e._rd = null; if (!this.menorSem(o.m, id)) return; const M = this.resumo(); Fio.para(id, { t: 'obra', m: World.map, p: [...M.values()].map(v => v[0]), tudo: 1 }); const L = G.regrow.filter(r => !r.o.id && ODEF[r.o.type]).slice(-400).map(r => [r.o.type, Math.round(r.o.x), Math.round(r.o.y)]); if (L.length) Fio.para(id, { t: 'tira', m: World.map, L }); },
  menorSem(m, id) { return World.map === m && ![...this.A].some(([k, a]) => k !== id && a.jg && a.m === m && k < Fio.eu); },
  r_obra(a, o) {
    if (o.m !== World.map || !G.p) return; this.cx = 'rede'; try {
      const acha = q => Base.L.find(z => z.type === q[0] && Math.round(z.x) === q[1] && Math.round(z.y) === q[2]); for (const q of o.s || []) { const z = acha(q); if (z) { World.remove(z); Base.L = Base.L.filter(y => y !== z); } }
      for (const q of (o.p || []).slice(0, 4000)) { const [t, x, y, hp, m, d] = q, D = ODEF[t]; if (!D || !D.struct || !isFinite(x) || !isFinite(y)) continue; let z = acha(q); if (!z) { World.query(x - 60, y - 60, x + 60, y + 60, w => Base.limpa(w, x, y, t === 'piso' || t === 'teto' || t === 'canteiro' ? 34 : 44)); z = Base.poe(t, x, y, { hp: this.num(hp, 60), m: m || 0, d }); z.nasce = G.t; } else { z.m = m || 0; if (d && typeof d === 'object') { if (z.d) { const mesmo = UI.ar === z; for (const k of Object.keys(z.d)) if (!(k in d)) delete z.d[k]; Object.assign(z.d, d); if (mesmo && UI.open === 'arca') UI.arca(); } else z.d = d; } } }
      Base.liga();
    } finally { this.cx = ''; } this.obra = this.resumo();
  },
  hora(dt) {
    const c = G.clock + G.day; if (this.clk !== null && Math.abs(c - this.clk) > .02 + dt / 60) Fio.todos({ t: 'hora', c: G.clock, d: G.day, r: G.raining ? 1 : 0, rt: G.rainT, p: 1 }); this.clk = c; if ((this.th -= dt) > 0) return; this.th = 3; if (this.chefeSala() !== Fio.eu) return; Fio.todos({ t: 'hora', c: G.clock, d: G.day, r: G.raining ? 1 : 0, rt: G.rainT });
    if (G.nave && !this.nave) { this.nave = true; Fio.todos({ t: 'nave', n: this.limpo(G.nave) }); }
  },
  r_hora(a, o, id) { if (!o.p && this.chefeSala() !== id) return; const c = clamp(this.num(o.c), 0, 1), d = Math.max(1, Math.floor(this.num(o.d, 1))), dif = c + d - G.clock - G.day; if (Math.abs(dif) > .003) { G.clock = c; G.day = d; if (o.p && dif > .02) UI.msg(a.nome + ' descansou. ' + (nightAmt() > .5 ? 'A noite caiu.' : 'O tempo passou.'), '#cfd8ff'); } this.clk = G.clock + G.day; if (!G.boss && G.rainT > -5000 && !o.p) { G.raining = !!o.r; G.rainT = clamp(this.num(o.rt, 60), 0, 600); } },
  r_ev(a, o) { if (World.map !== 'mata' || Ev.k || G.boss || !EVENTOS[o.k] || o.k === 'invasao' || Tuto.on()) return; this.cx = 'rede'; Ev.comeca(o.k); Ev.va = this.num(o.va); this.cx = ''; },
  r_nave(a, o) { if (G.nave || !o.n || !isFinite(o.n.x)) return; G.nave = this.limpo(o.n); this.nave = true; if (World.map === 'mata') { World.add('cratera', G.nave.x, G.nave.y + 20); World.add('nave', G.nave.x, G.nave.y, { v: 0 }); World.places.comandante = { x: G.nave.x, y: G.nave.y }; UI.msg('Uma nave caiu na mata!', '#7dffe0'); } },
  // ---------- a cada quadro ----------
  FORA: { filme: 1, dead: 1, win: 1 },
  fundo(dt) { // com amigos o mundo não para: nem na mochila, nem caído, nem numa cena
    if (!G.p) return; if (G.mode === 'play') { const p = G.p, K = {}, m = [touch.mx, touch.my, touch.fire, mouse.down]; for (const k in keys) { K[k] = keys[k]; keys[k] = false; } touch.mx = touch.my = 0; touch.fire = mouse.down = false; if (UI.open && !['mochila', 'arca', 'mapa', 'habil', 'diario', 'semente'].includes(UI.open)) p.inv_t = Math.max(p.inv_t, .3); try { update(dt); } finally { for (const k in K) keys[k] = K[k]; [touch.mx, touch.my, touch.fire, mouse.down] = m; } }
    else if (this.FORA[G.mode]) { G.t += dt; updEnts(dt); updShots(dt); updZones(dt); updFx(dt); }
  },
  tick(dt) {
    if (!this.jg) { if (this.estado === 'procura' && !this.achou && Date.now() - this.t0 > 22000) this.para(Fio.quadros() ? 'Não encontrei essa partida. Confira o código e veja se o jogo do seu amigo está aberto.' : 'Sem internet, ou a rede bloqueou a ligação.'); else if (this.on && this.estado !== 'aberta' && Fio.falhas > 1 || this.on && this.achou && this.estado === 'procura' && Date.now() - this.t0 > 50000) this.para('Encontrei a partida, mas as duas redes não deixaram ligar um aparelho no outro. Tentem os dois no Wi-Fi, ou troquem o 4G pelo Wi-Fi.'); return; }
    if (!G.p || G.mode === 'title') return; const ag = performance.now(); if (ag - (this.ut || ag) > 2500) this.dorm = ag + 4000; this.ut = ag; this.anda(dt); const vm = World.map; if (this.vm !== vm) { this.vm = vm; this.B.clear(); this.obra = null; for (const a of this.A.values()) a.visto = a.m === vm ? a.visto : 0; }
    for (const [n, e] of [...this.B]) { const mu = this.mudo(this.A.get(e.nr)), ve = performance.now() - e._v; if (!e.dead && mu && ve > 2500 && !e.nab && !this.presoAoDono(e) && this.pode() && this.menor(vm)) { this.adota(e); if (!G.ents.includes(e)) G.ents.push(e); continue; } if (e.dead || ve > (mu && e.boss ? 20000 : 6000)) { this.some(e); continue; } if (!G.ents.includes(e)) G.ents.push(e); }
    const b = G.boss; if (b && (b.dead || b.nr && hyp(b.x - G.p.x, b.y - G.p.y) > 28 * T)) G.boss = null; if (!G.boss) for (const e of G.ents) if (e.boss && !e.dead && hyp(e.x - G.p.x, e.y - G.p.y) < 25 * T) { G.boss = e; if (e.nr && !e._ap) { e._ap = 1; Som.play('boss'); UI.bossIntro(LEGENDS[e.type]); } break; }
    if ((this.tp -= dt) < 0) { this.tp = 1 / 15; if (this.A.size) Fio.todos(this.meuP(), true); } if ((this.ti2 = (this.ti2 || 0) - dt) < 0) { this.ti2 = 1; const i = Object.keys(G.p.inv).filter(k => ITEMS[k] && G.p.inv[k] > 0 && (KEEP(k) || k === 'flecha') && (!ARMOR[k] || worn(ARMOR[k][0]) === k)), s = i.join(); if (s !== this.invS) { this.invS = s; Fio.todos({ t: 'inv', i }); } }
    for (const e of G.ents) this.firme(e); this.partilha(dt); if ((this.te -= dt) < 0) { this.te = 1 / 12; this.manda(1 / 12); if (this.fT && this.fT.length) { this.praMapa({ t: 'tiro', L: this.fT.splice(0) }); } if (this.fZ && this.fZ.length) this.praMapa({ t: 'zona', L: this.fZ.splice(0) }); if (this.tira.length) this.praMapa({ t: 'tira', L: this.tira.splice(0) }); }
    this.obras(dt); this.hora(dt); if ((this.tq = (this.tq || 0) - dt) < 0) { this.tq = 1; if (UI.open === 'amigos') this.pinta(); }
  },
  // ---------- tela de amigos ----------
  diz(s) { this.aviso = s; this.pinta(); },
  abre() { for (const i of ['#amNome', '#amNome2']) $(i).value = localStorage.getItem('amazonia-nome') || ''; UI.show('amigos'); this.pinta(); },
  fechaTela() { if (G.mode === 'title') { if (this.on && !this.jg) this.sai(); this.aviso = ''; UI.show('titulo'); } else UI.show(''); },
  pinta() {
    const S = $('#amigos'); if (!S || S.hidden) return; const tit = G.mode === 'title', q = s => S.querySelector(s); q('#amA').textContent = this.aviso; q('#amFora').hidden = !tit || this.on; q('#amSala').hidden = !(this.on && this.jg); q('#amCria').hidden = tit || this.on; q('#amCancela').hidden = !(this.on && !this.jg); q('#amTemJogo').hidden = !loadSave(); q('#amSemJogo').hidden = !!loadSave(); q('#amVolta').textContent = tit ? 'Voltar' : 'Voltar ao jogo';
    if (this.on && this.jg) { q('#amCod').textContent = this.cod; const L = q('#amL'); L.textContent = ''; const li = (n, c, x) => { const d = document.createElement('div'), b = document.createElement('b'), i = document.createElement('i'); d.style.borderColor = c; b.textContent = n; i.textContent = x; d.append(b, i); L.append(d); }; li(this.nome() + ' (você)', '#fff', G.p ? 'Nível ' + G.p.lvl : ''); const on = { mata: 'na Amazônia', rata: 'em Ratanabá', gruta: 'na gruta', egito: 'no Egito', tumba: 'na Grande Pirâmide', grecia: 'na Grécia', norte: 'nas Terras do Norte', piratas: 'no Mar das Caraíbas' }; for (const a of this.A.values()) li(a.nome, this.CORES[a.cor], a.jg ? 'Nível ' + a.lvl + (on[a.m] ? ', ' + on[a.m] : '') : 'entrando...'); q('#amEsp').textContent = this.A.size ? '' : Fio.quadros() ? 'Esperando seus amigos. Deixe o jogo aberto.' : 'Abrindo a partida...'; q('#amG').hidden = !this.A.size; }
  }
};
const Provar_on = () => typeof Provar !== 'undefined' && Provar.on;
// ================= ligação com o jogo =================
{ const m = mk; mk = function (type, x, y, o) { const e = m(type, x, y, o); if (!Rede.on || Rede.cx === 'rede') return e; if (Rede.cx === 'sombra' || Rede.cx === 'morte') { e.dead = true; return e; } if (e.boss) { const n = Rede.aqui(1).filter(a => hyp(a.x - x, a.y - y) < 32 * T).length; if (n) { e.hp *= 1 + .55 * n; e.maxhp = e.hp; } } else if (o && (o.camp || o.gd) && G.ents.some(q => q.nr && !q.dead && (o.camp ? q.camp === o.camp : q.gd === o.gd))) e.dead = true; return e; }; }
{ const s = shoot; shoot = function (o, ...a) { const n = G.shots.length; s(o, ...a); if (!Rede.on || !Rede.A.size) return; const c = Rede.cx; if (!(c === 'mob' && o === 'e' || c === '' && o === 'p')) return; for (const q of G.shots.slice(n)) { const r = Rede.limpo(q); r.vx = q.vx; if (q.ex) r.ex = Rede.limpo(q.ex); (Rede.fT = Rede.fT || []).push(r); } }; }
{ const z = zone; zone = function (type, ...a) { z(type, ...a); if (!Rede.on) return; const q = G.zones[G.zones.length - 1], c = Rede.cx; q.cx0 = c; if (!Rede.A.size || type === 'eg' || type === 'mobcai' || q.cheg) return; if (c === 'mob' || c === '' && Rede.VEJO[type]) { const r = Rede.limpo(q); delete r.cx0; if (q.hit) r.hit = 1; if (c === '') r.vis = 1; (Rede.fZ = Rede.fZ || []).push(r); } }; }
// uma zona que nasceu na luta de um chefe continua sendo da luta; a de um amigo só aparece, não machuca
for (const k in ZONE) { const Z = ZONE[k], u = Z.u; if (!u) continue; Z.u = function (z, dt, d) { if (!Rede.on) return u.call(this, z, dt, d); const c = Rede.cx; Rede.cx = z.cx0 === 'sombra' || z.cx0 === 'chefe' ? z.cx0 : 'zs'; if (z.vis) Rede.vis++; try { return u.call(this, z, dt, d); } finally { if (z.vis) Rede.vis--; Rede.cx = c; } }; }
{ const s = updShots, z = updZones; updShots = function (dt) { if (!Rede.on) return s(dt); Rede.cx = 'zs'; try { s(dt); } finally { Rede.cx = ''; } }; updZones = function (dt) { if (!Rede.on) return z(dt); Rede.cx = 'zs'; try { z(dt); } finally { Rede.cx = ''; } }; const e = updEnts; updEnts = function (dt) { try { e(dt); } finally { Rede.cx = ''; } }; }
{ const h = hitEnt; hitEnt = function (e, d, a, ex = {}) { if (Rede.vis || ex.vis) return; if (Rede.on && !e.nr && e.boss) (e._dn = e._dn || {}).eu = (e._dn.eu || 0) + d; return h(e, d, a, ex); }; const u = hurt; hurt = function (...a) { return Rede.vis ? false : u(...a); }; }
{ const k = killEnt; killEnt = function (e) { if (!Rede.on) return k(e); if (e.nr) return; const v = !e.dead && Rede.cx !== 'morte' && e.nid && Rede.meuTipo(e), x = e.x, y = e.y, lt = e.loot && e.boss ? e.loot : undefined; try { k(e); } finally { if (v && e.dead) Fio.todos({ t: 'morte', id: e.nid, m: World.map, T: e.type, b: e.boss ? 1 : 0, x: Math.round(x), y: Math.round(y) }); } }; }
{ const d = die; die = function () { d(); if (Rede.on && Rede.jg && G.mode === 'dead') { if (G.p) G.p.preso = 0; Rede.passaTudo(); Fio.todos(Rede.meuP()); } }; const u = UI.dead; UI.dead = function () { u.call(this); if (Rede.on && Rede.aqui(1).length) setTimeout(() => { if (G.mode === 'dead') $('#morte p').textContent += '\n\nUm amigo pode levantar você: ele só precisa chegar perto e apertar E, ou o botão Usar.'; }, 960); };
  const r = respawn; respawn = function () { if (!Rede.on) return r(); const B = [...Rede.B.values()].filter(e => !e.dead); r(); for (const e of B) if (Rede.B.has(e.nid) && !G.ents.includes(e)) G.ents.push(e); }; const s = UI.show; UI.show = function (n) { if (n === 'morte' && Rede.on && G.mode !== 'dead') return; s.call(this, n); if (n === 'amigos') Rede.pinta(); }; }
{ const t = target; target = function () { const a = Rede.on && Rede.caido(); return a ? { rede: a, o: { type: 'jaci', x: a.x, y: a.y }, t: 'Levantar ' + a.nome } : t(); }; const i = interact; interact = function () { const a = Rede.on && Rede.caido(); if (!a) return i(); Fio.para(a.id, { t: 'levanta' }); Som.play('luzes'); part(a.x, a.y, 24, ['#6af0b4', '#fff'], { spd: 140, up: 160, glow: 1 }); }; }
{ const tr = Hist.travel; Hist.travel = function (...a) { if (Rede.on && Rede.jg) { Rede.passaTudo(1); Rede.B.clear(); } return tr.apply(this, a); };
  const st = start; start = function (...a) { if (Rede.entrando) CHAVE = Rede.vaga; else { if (Rede.on) Rede.sai(); Rede.vaga = ''; if (!Provar_on()) CHAVE = SAVE; if (Conquistas.t > 1e8) Conquistas.t = 2; } return st.apply(this, a); }; const mo = Menu.open; Menu.open = function (...a) { if (Rede.on && Rede.jg) Rede.sai(); return mo.apply(this, a); }; }
{ const r = World.remove; World.remove = function (o) { const novo = Rede.on && Rede.A.size && (!Rede.cx || Rede.cx === 'zs') && !this.gerando && !o.gone && o.id === undefined; r.call(this, o); if (!novo) return; const d = ODEF[o.type]; if (d && !d.struct && (d.wood || d.stone || d.pickup || d.corta)) Rede.tira.push([o.type, Math.round(o.x), Math.round(o.y)]); }; }
{ const c = cast; cast = function (id) { const p = G.p, m = p && p.mana; c(id); if (Rede.on && p && p.mana < m) Rede.praMapa({ t: 'magia', k: id }); }; const s = Dons.surge; Dons.surge = function (k, ...a) { if (Rede.on && Rede.jg) Rede.praMapa({ t: 'magia', d: k }); return s.call(this, k, ...a); }; }
{ const c = Ev.comeca; Ev.comeca = function (k) { if (Rede.on && Rede.jg && Rede.cx !== 'rede') { if (Rede.chefeSala() !== Fio.eu) { this.prox = 60; return; } c.call(this, k); Fio.todos({ t: 'ev', k, va: this.va }); return; } return c.call(this, k); }; }
{ const l = Ev.lista; Ev.lista = function (L) { l.call(this, L); if (!Rede.on || G.mode === 'title') return; const X = G.cam.x, Y = G.cam.y, w = G.view.w / 2 + 90, h = G.view.h / 2 + 140; for (const a of Rede.aqui()) { if (Math.abs(a.x - X) < w && Math.abs(a.y - Y) < h) L.push([a.y, 6, { rede: a }]); if (!a.ou) G.fires.push([a.x, a.y - 20, /^tocha/.test(a.w) ? 320 : 150, !/^tocha/.test(a.w)]); } }; const p = Ev.pinta; Ev.pinta = function (g, o) { return o.rede ? Rede.pintaA(g, o.rede) : p.call(this, g, o); }; const n = Chao.nomes; Chao.nomes = function (g) { n.call(this, g); if (Rede.on) Rede.nomes(g); }; }
{ const m = UI.marks; UI.marks = function () { const L = m.call(this); if (Rede.on && !this.open) for (const a of Rede.aqui()) L.push(['entrada', a, Rede.CORES[a.cor]]); return L; }; const mp = UI.map; UI.map = function () { mp.call(this); if (!Rede.on) return; const q = $('#mapao').getContext('2d'), z = 900 / WS; for (const a of Rede.aqui()) { ell(q, a.x * z, a.y * z, 10, 10, '#10180f'); ell(q, a.x * z, a.y * z, 7, 7, Rede.CORES[a.cor]); text1(q, a.nome, a.x * z, a.y * z - 14, Rede.CORES[a.cor], 17); } }; }
{ let ul = 0; const q = quadro; quadro = function (n) {
    if (!Rede.on) return q(n); Rede.cx = ''; Rede.vis = 0; const real = clamp((n - ul) / 1000 || .016, 0, .3), dt = Math.min(.04, real); ul = n; // os recados seguem o relógio de verdade, mesmo em aparelho lento
    const roda = G.mode === 'play' && !UI.open; q(n); if (Rede.on && Rede.jg && !roda && G.mode !== 'title') Rede.fundo(dt); Rede.tick(real); };
  // janela escondida: o navegador para de desenhar, mas os amigos continuam jogando
  let v = performance.now(); const bate2 = () => { const t = performance.now(), d = Math.min(1.2, (t - v) / 1000); v = t; if (!Rede.on || !document.hidden) return; try { Rede.cx = ''; Rede.vis = 0; if (Rede.jg && G.mode !== 'title') for (let s = d; s > .001; s -= .04) Rede.fundo(Math.min(.04, s)); Rede.tick(Math.min(d, .2)); } catch (e) { if (Rede.nv++ < 20) console.error(e); } };
  try { const w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),100)'], { type: 'text/javascript' }))); w.onmessage = bate2; w.onerror = () => setInterval(bate2, 100); } catch (e) { setInterval(bate2, 100); } }
// ================= tela =================
{ const S = document.createElement('section'); S.id = 'amigos'; S.className = 'tela vidro'; S.hidden = true;
  S.innerHTML = `<div class="cx"><h2>Jogar com amigos</h2><p id="amA" role="status"></p>
<div id="amFora"><label>Seu nome<input id="amNome" maxlength="14" autocomplete="off" spellcheck="false" placeholder="Como seus amigos vão ver você"></label>
<div class="amB"><h3>Entrar na partida de um amigo</h3><div class="amE"><input id="amC" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Código" aria-label="Código da partida"><button id="amEntra">Entrar</button></div><small>Você começa com a mesma força do seu amigo. O seu jogo salvo não muda.</small></div>
<div class="amB"><h3>Chamar amigos para o meu jogo</h3><div id="amTemJogo"><button id="amAbre">Abrir meu jogo para amigos</button></div><small id="amSemJogo">Comece um jogo primeiro. Depois, na pausa, toque em Jogar com amigos.</small></div></div>
<div id="amCria"><label>Seu nome<input id="amNome2" maxlength="14" autocomplete="off" spellcheck="false" placeholder="Como seus amigos vão ver você"></label><p>Até ${Rede.MAX - 1} amigos entram no seu mundo, cada um no seu aparelho.</p><button id="amCr">Criar partida</button></div>
<div id="amSala"><small>Código da partida</small><div id="amCod"></div><div class="bts"><button id="amConv">Enviar convite</button></div><p id="amEsp"></p><div id="amL"></div><div id="amG"></div><button id="amSair" class="b2">Sair da partida</button></div>
<button id="amCancela" class="b2">Cancelar</button><button id="amVolta" class="b2">Voltar</button></div>`; $('#opcoes').before(S); const q = s => S.querySelector(s);
  for (const i of [q('#amNome'), q('#amNome2')]) { i.value = localStorage.getItem('amazonia-nome') || ''; i.oninput = () => { try { localStorage.setItem('amazonia-nome', i.value.slice(0, 14)); } catch (e) { } }; }
  // letras digitadas aqui não podem mexer no jogo
  addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' && S.contains(e.target)) { e.stopImmediatePropagation(); if (e.code === 'Enter') e.target.id === 'amC' ? q('#amEntra').click() : e.target.blur(); if (e.code === 'Escape') Rede.fechaTela(); } else if (e.code === 'Escape' && UI.open === 'amigos') { e.stopImmediatePropagation(); Rede.fechaTela(); } }, true);
  q('#amEntra').onclick = () => { Som.init(); q('#amC').blur(); Rede.entra(q('#amC').value); }; q('#amCr').onclick = () => Rede.cria(); q('#amSair').onclick = () => { if (Rede.vaga) { save(); Menu.open(); } else { Rede.sai(); Rede.diz('Você saiu. O seu jogo continua só com você.'); } }; q('#amVolta').onclick = () => Rede.fechaTela(); q('#amCancela').onclick = () => { Rede.sai(); Rede.diz(''); };
  q('#amAbre').onclick = () => { Som.init(); Tela.pede(() => Menu.carrega(() => { start(true); Rede.cria(); Rede.abre(); })); };
  q('#amConv').onclick = async () => { const l = Rede.link(), t = 'Vem jogar Muiraquitã comigo! Código: ' + Rede.cod; if (navigator.share && touch.on) { try { await navigator.share({ title: 'Muiraquitã', text: t, url: l }); return; } catch (e) { if (e.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(t + '\n' + l); Rede.diz('Convite copiado. Cole na conversa com seus amigos.'); } catch (e) { Rede.diz('Passe este código para seus amigos: ' + Rede.cod); } };
  Rede.GRITOS.forEach((s, i) => { const b = document.createElement('button'); b.className = 'b2'; b.textContent = s; b.onclick = () => Rede.grita(i); q('#amG').append(b); });
  const b = document.createElement('button'); b.id = 'amigosB'; b.innerHTML = '<b>Jogar com amigos</b>'; b.onclick = () => { Som.init(); Rede.abre(); }; $('#comoB').before(b); const c = document.createElement('button'); c.id = 'amigosP'; c.textContent = 'Jogar com amigos'; c.onclick = () => Rede.abre(); $('#pausa .col').children[0].after(c);
  // convite aberto pelo link
  const m = /[?&]sala=([A-Za-z0-9]+)/.exec(location.search); if (m) { q('#amC').value = Rede.limpaCod(m[1]); history.replaceState(null, '', location.pathname); setTimeout(() => { if (G.mode === 'title') { Rede.abre(); Rede.diz('Convite recebido. Escreva seu nome e toque em Entrar.'); } }, 400); } }
