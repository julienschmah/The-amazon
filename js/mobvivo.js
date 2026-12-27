'use strict';
// Bichos em volume dentro do jogo: escolhe a pose de cada um, assa os quadros aos poucos na placa de vídeo e guarda em folhas
const MobVivo = {
  C: new Map(), folhas: [], fila: new Map(), P: 1024, trab: 0, orc: 3e6, cerca: null, espera: 0, lento: 0, J: null, est: { para: 6, anda: 8, corre: 8, voa: 8, plana: 4, prep: 3, bote: 2, tonto: 4, come: 4, prepv: 6, botev: 6 },
  AGE: 'mira ergue crouch aim arma agacha enche fareja incha puxa carga risca agita enrola pisa machado pedra olhar gira canto marca braco soco'.split(' ').reduce((o, k) => (o[k] = 1, o), {}),
  ATACA: 'leap bite bote corta bate lingua desce mergulho choque toca salta arco leva'.split(' ').reduce((o, k) => (o[k] = 1, o), {}),
  MOLE: { tonto: 1, cansa: 1, ofega: 1, caida: 1, preso: 1, aberto: 1, abre: 1 },
  PASTA: 'veado capivara cutia paca lebreg cabra cabrag ovelhag eguad anta gazela hipon javalig queixada cervog galinha ema avestruz mutum ibis jabuti iguana'.split(' ').reduce((o, k) => (o[k] = 1, o), {}),
  // luz própria: [ponto ou altura, raio, cor, força]
  LUZ: { fogofatuo: [30, 54, '90,190,255', .55], sonda: [24, 44, '80,255,210', .4], sentinela: [30, 46, '255,190,80', .34], empusag: [66, 48, '255,140,40', .42], golem: [52, 40, '90,230,255', .3], automato: [40, 34, '255,150,50', .3], espectrog: [40, 52, '90,240,210', .3], bae: [34, 44, '255,220,130', .3], morcego: [28, 34, '90,200,255', .3], oncadourada: [30, 60, '255,210,90', .22] },
  // aumento de cada bicho, para ocupar no mapa o mesmo tamanho de antes
  TAM: { onca: 1.26, oncapreta: 1.28, jaguatirica: 1.19, leoae: 1.27, capivara: 1.21, queixada: 1.16, javalig: 0.94, cutia: 1.11, paca: 1.1, lebreg: 0.94, ourico: 1.2, tatu: 1.2, veado: 1.15, cervog: 1.04, gazela: 0.94, cabra: 1.42, cabrag: 1.06, ovelhag: 0.94, eguad: 1.11, anta: 1.24, hipon: 0.97, lobog: 0.96, lobo: 1.31, chacal: 0.94, raposag: 0.97, caog: 1.03, caramelo: 1.27, hienae: 1.13, ursog: 1.08, macaco: 1.33, guariba: 1.5, babuinoe: 1.5, quati: 1.3, ariranha: 1.39, tamandua: 1.33, preguica: 1.23, harpia: 1.5, estinfal: 1.12, ema: 1.5, avestruz: 1.39, mutum: 1.4, galinha: 1.34, ibis: 1.09, harpiag: 1.05, sirenag: 1.24, bae: 1.13, grifog: 1.12, garimpeiro: 1.03, cacador: 1.04, cinza: 1.17, golem: 1.18, sentinela: 1.35, sonda: 1.23, visagem: 1.5, sombra: 1.2, fogofatuo: 1.46, corposeco: 1.39, capelobo: 1.5, brotoso: 1.5, jacare: 1.23, crocnilo: 1.11, iguana: 1.39, tejuzinho: 1.45, jabuti: 1.15, piranha: 1.21, pirarucu: 1.3, percan: 0.94, tainha: 0.94, botinho: 1.27, poraque: 1.29, arraia: 1.16, sapo: 0.97, sapoflecha: 1.04, aranha: 1.19, tocandira: 0.94, escaravelho: 0.94, escorpiao: 0.94, caranguejog: 1.19, marimbondo: 1.21, morcegov: 1.07, morcego: 1.2, naja: 1.38, cobrag: 1.19, capataz: 1.23, ladraoe: 1.46, mumia: 1.11, arqueiroe: 1.15, ushabtie: 1.33, espartog2: 1.3, bronzeg: 1.5, automato: 1.37, satirog: 1.42, empusag: 1.2, espectrog: 1.06, centaurog: 1.5, minotauro: 1.88, ciclope: 2.05, medusa: 2.03, hidra: 1.76, oncadourada: 1.3, leaon: 1.62 },
  // o programa da placa de vídeo é compilado em segundo plano: até ficar pronto valem os desenhos antigos
  pode() { return this.vale && Vol.ok === true && Gfx.hq; },
  liga() {
    if (this.vale !== undefined) return; this.vale = false; if (/[?&]antigo\b/.test(location.search) || !Vol.inicia()) return; let r = ''; const gl = Vol.gl, x = gl.getExtension('WEBGL_debug_renderer_info'); r = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); this.placa = r;
    if (/swiftshader|llvmpipe|software|basic render/i.test(r) && !/[?&]volume\b/.test(location.search)) return; this.cel = touch.on || /Mobi|Android|iPhone|iPad/.test(navigator.userAgent); this.maxF = this.cel ? 14 : 40; this.orc = this.cel ? 8e5 : 4e6; if (this.cel) Object.assign(this.est, { para: 4, anda: 6, corre: 6, voa: 6, tonto: 2, come: 2, prepv: 4, botev: 4 }); this.vale = true;
    const g = () => { requestAnimationFrame(g); if (this.vale) try { if (Vol.ok === 'meio' && Vol.pronto() !== true) { if (Vol.ok === false) this.vale = false; return; } this.gira(); } catch (e) { console.warn('Bichos em volume desligados: ' + e.message); this.vale = false; } }; g();
  },
  // ---------- pose de cada quadro ----------
  pose(t, clip, i) {
    if (clip[0] === '_') { const n = this.quad(clip), ci = /^_(anda|para|corre|voa|mexe)$/.test(clip), a = ci ? 1 : i ? 1 : .5, u = i / n, an = clip === '_anda' || clip === '_corre'; return { pz: clip.slice(1), km: a, anda: clip === '_anda' ? 1 : 0, corre: clip === '_corre' ? 1 : 0, u: an ? u : 0, resp: ci ? u : i * .3 }; }
    const n = this.est[clip], u = i / n; switch (clip) {
      case 'para': return { resp: u }; case 'anda': return { anda: 1, u, resp: u }; case 'corre': return { corre: 1, u, resp: u, boca: .25 }; case 'voa': return { anda: 1, voa: 1, u, resp: u }; case 'plana': return { plana: 1, u, resp: u, voa: 1 };
      case 'prep': { const k = [.4, .8, 1][i]; return { prep: k, incha: k, toca: 1, boca: .3 * k, resp: i * .12 }; } case 'bote': { const k = [.6, 1][i]; return { bote: k, boca: 1, resp: .2, lingua: 1 }; }
      case 'prepv': return { prep: .9, incha: .8, u, resp: u, voa: 1, boca: .3 }; case 'botev': return { bote: 1, mergulho: 1, u, resp: u, voa: 1, boca: 1 };
      case 'tonto': return { resp: u, come: .5, agacha: .8, inc: -.24, boca: .5, tonto: 1 }; case 'come': return { resp: u, come: .9 + Math.sin(u * TAU) * .1, boca: .12 + (i % 2) * .16 };
    } return {};
  },
  // ---------- deuses e lendas: o corpo segue a pose que a luta pede ----------
  quad(c) { return c === '_anda' || c === '_corre' ? this.cel ? 6 : 8 : c === '_para' || c === '_voa' || c === '_mexe' ? this.cel ? 4 : 6 : 3; },
  escalaD(o) { return Math.min(this.escala(), Math.max(1, Math.floor(600 / ((o.larg || 165) * o.k * 1.93) * 4) / 4)); },
  figDeus(e, id) {
    const o = Deus3[id], pd = o.repouso || 'para', nm = o.cl ? o.cl(e) : e.pz || (e.mv > 5 ? 'anda' : pd), pz = (o.nm ? o.nm.includes(nm) : Vol.guardaRoupa.PZ[nm]) ? '_' + nm : '_para', t = G.t, S = this.escalaD(o), cab = o.vr ? o.vr(e) : e.solto || typeof has === 'function' && has(id) || e.st === 'livre' && !o.preso ? 0 : 1; if (pz !== e._dz) { e._dz = pz; e._dt0 = t; } const n = Math.min(o.q || 99, this.quad(pz)), u = t - (e._dt0 || 0), i = pz === '_corre' ? Math.floor(t * 2.3 % 1 * n) : pz === '_voa' || pz === '_mexe' ? Math.floor(t * 1.3 % 1 * n) : pz === '_anda' ? Math.floor((e.an || 0) * 1.6 / o.k % 1 * n) : pz === '_para' ? Math.floor(t * .4 % 1 * n) : u < .07 ? 0 : 1 + Math.floor(t * 1.4 % 1 * 2), k = this.chave(id, pz, Math.abs(i), 0, S, cab); let r = this.C.get(k); if (r) return r;
    this.pede(k, id, pz, Math.abs(i), 0, S, cab, 7); if (!e.falso) for (const q0 of o.pre || ['para', 'anda', 'lanca', 'ergue', 'conjura', 'mira', 'cansa']) { const q = '_' + q0; const j = this.chave(id, q, 1, 0, S, cab); if (!this.C.has(j)) this.pede(j, id, q, 1, 0, S, cab, 3); }
    for (let j = 1; j < n; j++) if (r = this.C.get(this.chave(id, pz, (Math.abs(i) + j) % n, 0, S, cab))) return r; if (e._mz && this.C.get(e._mz.k) === e._mz && e._mz.k.startsWith(id + '|')) return e._mz; const k0 = this.chave(id, '_para', 1, 0, S, cab); if (r = this.C.get(k0)) return r;
    const q = G.quadro || 0; if (this.sq === q) return null; this.sq = q; const j = this.monta(id, '_para', 1, 0, S, cab); Vol.faz(j, 0, j.H); return this.guarda(k0, j);
  },
  deus(g, e, id) { const r = this.figDeus(e, id); if (!r) return false; e._mz = r; const t = G.t; g.save(); g.translate(0, (e.fly ? -4 : 0) - (/^_(anda|para)/.test(e._dz) ? 0 : Math.sin(t * 2.2) * .8)); this.poe(g, r); g.restore(); return true; },
  // devolve verdadeiro quando desenhou a lenda no lugar do desenho antigo
  lenda(g, e, id) { const o = this.pode() && Deus3[id]; if (!o) return false; if (o.some && o.some(e)) return true; const t = G.t; if (o.outro && o.outro(g, e, t)) return true; g.save(); if (o.dz) o.dz(g, e, t); const r = this.deus(g, e, id); if (r && o.cima) o.cima(g, e, t); g.restore(); return r; },
  escala() { const z = clamp((G.z || 1) / (G.drs || 1) * (this.cel ? 1.05 : 1.2), .7, 3); return Math.ceil(z * 4) / 4; },
  // ---------- folhas de figuras: quando enche, a que está há mais tempo sem uso é apagada inteira ----------
  vaga(W, H) {
    const P = this.P; W += 2; H += 2; for (const f of this.folhas) { for (const l of f.L) if (l.h >= H && l.h < H * 1.35 + 6 && l.x + W <= P) { const x = l.x; l.x += W; return [f, x + 1, l.y + 1]; } if (f.y + H <= P) { const l = { y: f.y, h: H, x: W }; f.y += H; f.L.push(l); return [f, 1, l.y + 1]; } }
    let f; if (this.folhas.length < this.maxF) { const c = mkCanvas(P, P); f = { c, g: c.getContext('2d'), L: [], y: 0, q: 0, K: [] }; this.folhas.push(f); } else { f = this.folhas.reduce((a, b) => b.q < a.q ? b : a); for (const k of f.K) this.C.delete(k); f.K = []; f.L = []; f.y = 0; f.g.clearRect(0, 0, P, P); }
    const l = { y: 0, h: H, x: W }; f.y = H; f.L.push(l); return [f, 1, 1];
  },
  monta(t, clip, i, dir, S, cab) {
    const o = Mob3[t] || Deus3[t], b = new Corpo3(), p = this.pose(t, clip, i), y = o.yaw === undefined ? .42 : o.yaw; if (cab) p.cab = cab; if (this.TAM[t]) b.esc(this.TAM[t]); if (o.k) b.esc(o.k * 1.93); if (o.esc) b.esc(o.esc); o.corpo(b, p); return Vol.prepara(b, dir === 1 ? Math.max(y, 1.12) : dir === 2 ? -.86 : y, o.pit === undefined ? .36 : o.pit, S);
  },
  guarda(k, j) { const [f, x, y] = this.vaga(j.W, j.H), r = { f, sx: x, sy: y, W: j.W, H: j.H, x: j.x, y: j.y, w: j.w, h: j.h, pts: j.pts, k }; Vol.copia(j, f.g, x, y); f.K.push(k); f.q = G.quadro || 0; this.C.set(k, r); return r; },
  // um pouco de trabalho por quadro. Se a placa ainda está ocupada com o pedido anterior, espera e pede menos
  gira() {
    const q = G.quadro || 0, gl = Vol.gl; if (gl.isContextLost()) { this.J = this.cerca = null; const n = performance.now(); if (n > (this.tenta || 0)) { this.tenta = n + 4000; Vol.ok = undefined; if (Vol.inicia()) Vol.sujo = 1; } return; } // o aparelho tirou a placa do jogo: as figuras prontas continuam valendo
    if (this.cerca) { const ms = performance.now() - this.espera; if (gl.getSyncParameter(this.cerca, gl.SYNC_STATUS) !== gl.SIGNALED && ms < 1500) return; if (ms > 90) this.orc = Math.max(this.cel ? 1.5e5 : 6e5, this.orc * .7); else if (ms < 55) this.orc = Math.min(this.cel ? 6e6 : 1.6e7, this.orc * 1.2); gl.deleteSync(this.cerca); this.cerca = null; }
    if (q % 24 === 0 && q !== this.uq) { this.uq = q; this.adianta(); } if (!this.fila.size && !this.J) return; let sobra = this.orc, fez = 0;
    while (sobra > 0) {
      if (!this.J || Vol.job !== this.J.j) { let m = null; if (this.J) m = this.J.m; else { for (const x of this.fila.values()) { if (q - x.q > 40) { this.fila.delete(x.k); continue; } if (!m || x.p > m.p) m = x; } if (!m) break; this.fila.delete(m.k); } if (this.C.has(m.k)) { this.J = null; continue; } this.J = { m, j: m.cob ? this.montaCobra(m) : this.monta(m.t, m.clip, m.i, m.dir, m.S, m.cab), y: 0 }; }
      const J = this.J, j = J.j, c = j.W * (6 + j.n), n = Math.min(j.H - J.y, Math.max(6, Math.ceil(sobra / c))); Vol.faz(j, J.y, n); J.y += n; sobra -= n * c; fez = 1; if (J.y >= j.H) { J.m.cob ? this.guardaCobra(J.m, j) : this.guarda(J.m.k, j); this.J = null; }
    }
    if (fez) { this.cerca = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); this.espera = performance.now(); }
  },
  pede(k, t, clip, i, dir, S, cab, p) { const f = this.fila.get(k); if (f) { f.q = G.quadro || 0; f.p = Math.max(f.p, p); } else this.fila.set(k, { k, t, clip, i, dir, S, cab, p, q: G.quadro || 0 }); },
  chave(t, clip, i, dir, S, cab) { return t + '|' + clip + i + '|' + dir + '|' + S + '|' + (cab || 0); },
  // bicho que ainda vai entrar na tela já fica pronto
  adianta() { const p = G.p; if (!p || !Gfx.hq || G.mode === 'title') return; const S = this.escala(), V = new Set(), lx = G.view.w * .5 + 420, ly = G.view.h * .5 + 420; for (const e of G.ents) { if (!Mob3[e.type] || V.has(e.type) || Math.abs(e.x - G.cam.x) > lx || Math.abs(e.y - G.cam.y) > ly) continue; V.add(e.type); const v = Mob3[e.type].voa, c = v ? 'voa' : 'para', cab = e.type === 'hidra' ? e.cab || 5 : 0; for (const [q, i, pr] of [[c, 0, 3], [v ? 'prepv' : 'prep', v ? 0 : 2, 1], [v ? 'botev' : 'bote', v ? 0 : 1, 1], [v ? c : 'anda', 2, 1]]) { const k = this.chave(e.type, q, i, 0, S, cab); if (!this.C.has(k)) this.pede(k, e.type, q, i, 0, S, cab, pr); } } },
  // ---------- que pose usar agora ----------
  clipe(e, o) {
    const t = G.t, s = e.st || '', mv = e.mv || 0; if (s !== e._ms) { e._ms = s; e._mt = t; } const dt = Math.max(0, t - e._mt), v = o.voa, a = (e.hx || 0) * 3.7;
    const vb = v ? (o.rapido || (e.type === 'harpia' || e.type === 'abutree' ? 1.5 : /^morcego/.test(e.type) ? 3.4 : 2)) * (mv > 120 ? 1.25 : 1) : 0, ub = v ? t * vb + a : 0, qd = (c, u) => { const n = this.est[c]; return [c, Math.floor((u - Math.floor(u)) * n) % n]; };
    if (e.type === 'corposeco' && !e.acordou) return ['prep', 2]; if ((e.type === 'ushabtie' || e.type === 'bronzeg') && !e.ac && e.def && e.def.ai === 'pesado') return ['para', 0];
    if (this.MOLE[s]) return v ? qd(s === 'caida' ? 'plana' : 'prepv', ub) : qd('tonto', t * 1.1 + a); const golpe = (e._mb || 0) > t || this.ATACA[s] || (s === 'soco' || s === 'braco') && e.cd < .2 || e.hop > 0 || e.ab > .45;
    if (golpe) return v ? qd('botev', ub * 1.2) : ['bote', (e._mb || 0) > t || dt > .07 ? 1 : 0]; if (this.AGE[s] && s !== 'gira' || s === 'gira' && e.type === 'cacador') return v ? qd('prepv', ub * 1.2) : ['prep', Math.min(2, dt / .09 | 0)];
    if (v) { if ((e.type === 'harpia' || e.type === 'abutree') && Math.sin(t * .8 + a) > .1) return qd('plana', t * .5 + a); return qd('voa', ub); } if (o.agua) return qd('anda', t * (mv > 90 ? 2 : .9) + a);
    if (mv > 6) { const c = mv > 168 || s === 'corre' || s === 'run' || s === 'liga', H = (o.passoH || 26) * (this.TAM[e.type] || 1), u = (e.an || 0) * 62 / H / TAU / (c ? 1.7 : 1.1); return qd(c ? 'corre' : 'anda', u + a); }
    if (this.PASTA[e.type] && !(e.angry > 0) && Math.sin(t * .37 + a * 5) > .25) return qd('come', t * .9 + a); return qd('para', t * (e.angry > 0 ? .8 : .42) + a);
  },
  // de lado, vindo para a frente ou indo para o fundo
  lado(e, o) {
    if ((o.yaw || 0) > 1 || o.agua) return 0; const q = G.quadro || 0; if (e._dq !== q) { const dx = e.x - (e._dx === undefined ? e.x : e._dx), dy = e.y - (e._dy === undefined ? e.y : e._dy), k = .16; if (hyp(dx, dy) < 40) { e._vx = lerp(e._vx || 0, dx, k); e._vy = lerp(e._vy || 0, dy, k); } e._dx = e.x; e._dy = e.y; e._dq = q; const v = hyp(e._vx || 0, e._vy || 0); if (v > .35 && (e._dt || 0) < G.t) { const r = Math.abs(e._vy) / (Math.abs(e._vx) + .001), d = r > (e._dir ? 1.1 : 1.7) ? e._vy > 0 ? 1 : 2 : 0; if (d !== (e._dir || 0)) { e._dir = d; e._dt = G.t + .22; } } }
    return e._dir || 0;
  },
  // devolve a figura pronta mais parecida com a pedida, e pede a certa se faltar
  acha(e, pr = 5) {
    const o = Mob3[e.type], S = this.escala(), cab = e.type === 'hidra' ? e.cab || 5 : 0, [c, i] = this.clipe(e, o), d = this.lado(e, o), C = this.C, k = this.chave(e.type, c, i, d, S, cab); let r = C.get(k); if (r) return r; const b = o.voa ? 'voa' : 'para', b0 = this.chave(e.type, b, 0, 0, S, cab), nada = !C.has(b0); if (nada) this.pede(b0, e.type, b, 0, 0, S, cab, pr + 4); this.pede(k, e.type, c, i, d, S, cab, pr);
    const n = this.est[c]; for (const q of d ? [d, 0] : [0]) for (let j = 1; j < n; j++) { r = C.get(this.chave(e.type, c, (i + n - j) % n, q, S, cab)); if (r) return r; } r = d && C.get(this.chave(e.type, c, i, 0, S, cab)); if (r) return r; if (e._mr && C.get(e._mr.k) === e._mr && e._mr.k.startsWith(e.type + '|')) return e._mr; return C.get(b0) || null;
  },
  tinta(r, cor) { const c = this.tc || (this.tc = mkCanvas(Vol.L, Vol.L)), g = c.getContext('2d'); g.globalCompositeOperation = 'copy'; g.drawImage(r.f.c, r.sx, r.sy, r.W, r.H, 0, 0, r.W, r.H); g.globalCompositeOperation = 'source-atop'; g.fillStyle = cor; g.fillRect(0, 0, r.W, r.H); g.globalCompositeOperation = 'source-over'; return c; },
  // desenha com o pé na origem, olhando para a direita. Corte é a altura escondida embaixo (água ou areia)
  poe(g, r, cor, corte = 0) { r.f.q = G.quadro || 0; const sh = r.y + r.h > 0 && corte ? clamp((r.y + r.h + corte) / r.h, 0, .92) : 0, H = r.H * (1 - sh), h = r.h * (1 - sh); if (H < 1) return; if (cor) g.drawImage(this.tinta(r, cor), 0, 0, r.W, H, r.x, r.y + corte, r.w, h); else g.drawImage(r.f.c, r.sx, r.sy, r.W, H, r.x, r.y + corte, r.w, h); },
  desenha(g, e) {
    if (e.segs) return this.cobra(g, e);
    const o = Mob3[e.type], r = this.acha(e); if (!r) return false; e._mr = r; const t = G.t, s = e.st || '', z = e.z || 0, w = World.waterAt(e.x, e.y); let sx = 1, sy = 1, jx = 0, jy = 0, rot = 0, corte = 0;
    if (this.AGE[s] && !o.voa) jx = Math.sin(t * 58) * .55; if (e.flash > 0) { const k = e.flash / .1; sx = 1 + k * .07; sy = 1 - k * .08; rot = -.07 * k; } if (e.hop > 0 && !z) jy = -Math.sin(clamp(e.hop / .35, 0, 1) * Math.PI) * 15; if (s === 'liga') jx = Math.sin(t * 70) * .8;
    const nada = w > .5 && !o.voa && !e.fly && !z && World.map !== 'rata', areia = e.type === 'viborae' && (s === '' || s === 'agita'); if (o.agua) jy = 4 + Math.sin(t * 1.6 + (e.hx || 0)) * 1.5; else if (nada) corte = Math.min((o.alt ? o.alt * .3 : 12) * (this.TAM[e.type] || 1), 5 + w * 3); if (areia) corte = s === 'agita' ? 12 + Math.sin(t * 40) * 2 : 17;
    let al = 1; if (o.agua) al = .9; if (e.al !== undefined && /^(visagem|espectrog|bae|fantasman|fafnir|nidhogg|haugbui|lindormn)$/.test(e.type)) al = clamp(e.al * 1.15, 0, 1); const cor = e.root > 0 ? 'rgba(80,200,90,.32)' : e.pois > 0 ? 'rgba(120,220,60,.2)' : e.def && e.def.tint;
    if (nada || o.agua) { g.strokeStyle = 'rgba(214,244,248,.5)'; g.lineWidth = 1.5; for (let i = 0; i < 2; i++) { const q = (t * .6 + i / 2 + (e.hx || 0)) % 1; g.globalAlpha = (1 - q) * .6; g.beginPath(); g.ellipse(e.x, e.y + 1, e.r * (.9 + q * .9), e.r * (.34 + q * .34), 0, 0, TAU); g.stroke(); } g.globalAlpha = 1; }
    g.save(); g.translate(e.x + jx, e.y - z + jy); g.scale(e.f || 1, 1); if (rot) g.rotate(rot); g.scale(sx, sy); const A = g.globalAlpha; g.globalAlpha = A * al; this.poe(g, r, cor, corte);
    if (e.flash > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = A * Math.min(1, e.flash * 9); this.poe(g, r, '#fff0d8', corte); g.globalCompositeOperation = 'source-over'; } g.restore();
    const L = this.LUZ[e.type]; if (L && al > .1) { g.save(); g.globalCompositeOperation = 'lighter'; Esc.brilho(g, e.x, e.y - z - L[0] * (this.TAM[e.type] || 1), L[1] * (this.TAM[e.type] || 1) * (1 + Math.sin(t * 4 + (e.hx || 0)) * .07), L[2], L[3] * al); g.restore(); }
    if (areia) ell(g, e.x, e.y + 1, 15, 4.5, 'rgba(226,196,138,.75)'); return true;
  },
  // ---------- cobra comprida: uma figura só dela, refeita enquanto anda ----------
  montaCobra(m) { const e = m.cob, s = e.st || '', a = e.ha !== undefined ? e.ha : s === 'enrola' && e.ra !== undefined ? e.ra : Math.atan2(e.y - e.segs[1].y, e.x - e.segs[1].x), P = [[0, 0]]; for (const q of e.segs) { const x = q.x - e.x, y = q.y - e.y, u = P[P.length - 1]; if (hyp(x - u[0], y - u[1]) > 2) P.push([x, y]); } while (P.length < 4) { const u = P[P.length - 1]; P.push([u[0] - Math.cos(a) * 5, u[1] - Math.sin(a) * 5]); } m.x0 = e.x; m.y0 = e.y; const k = s === 'arma' || s === 'enrola' ? 1 : 0; e._up = lerp(e._up || 0, k, .4); return Vol.prepara(Vol.cobra(e.type, P, a, { arma: e._up, bote: s === 'bote' || (e._mb || 0) > G.t ? 1 : 0, t: G.t * .5 + (e.hx || 0) }), 0, .78, m.S); },
  guardaCobra(m, j) { const e = m.cob, r = e._cb && e._cb.c.width >= j.W && e._cb.c.height >= j.H ? e._cb : { c: mkCanvas(j.W + 48, j.H + 48) }, g = r.c.getContext('2d'); g.clearRect(0, 0, r.c.width, r.c.height); Vol.copia(j, g, 0, 0); e._cb = Object.assign(r, { W: j.W, H: j.H, x: j.x, y: j.y, w: j.w, h: j.h, x0: m.x0, y0: m.y0, f: r, sx: 0, sy: 0 }); },
  cobra(g, e) {
    const k = 'cobra' + (e._ci || (e._ci = this.nc = (this.nc || 0) + 1)), q = G.quadro || 0; if (q - (e._cq || -9) > (this.cel ? 4 : 1)) { e._cq = q; this.pede(k, e.type, 'cobra', 0, 0, this.escala(), 0, e._cb ? 6 : 9); this.fila.get(k).cob = e; } const r = e._cb; if (!r) return false; const w = World.waterAt(e.x, e.y) > .9;
    g.save(); if (!w) { g.save(); g.globalAlpha *= .3; g.strokeStyle = '#08120c'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = Vol.cobras[e.type].r * 1.7; g.beginPath(); g.moveTo(e.x, e.y + 2); for (const s of e.segs.slice(0, -2)) g.lineTo(s.x, s.y + 2); g.stroke(); g.restore(); } else g.globalAlpha *= .74;
    g.translate(e.x, e.y); this.poe(g, r, e.root > 0 ? 'rgba(80,200,90,.32)' : 0); if (e.flash > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, e.flash * 9); this.poe(g, r, '#fff0d8'); } g.restore(); return true;
  },
  serve(e) { return this.pode() && (e.segs ? Vol.cobras[e.type] : Mob3[e.type]); }
};
// quem encosta e morde mostra o bote
{ const b = bater; bater = function (e, d, a, ex) { if (d < e.r + G.p.r + 5) e._mb = G.t + .24; return b(e, d, a, ex); }; }
// ao cair, o corpo tomba e some devagar
{ const k = killEnt; killEnt = function (e) { const r = !e.dead && !e.boss && e._mr; k(e); if (r && e.dead && MobVivo.pode() && MobVivo.C.get(r.k) === r) { const v = Mob3[e.type]; zone('mobcai', e.x, e.y, 10, .75, { fr: r, f: e.f || 1, z0: e.z || 0, kx: clamp((e.kx || 0) * .12, -26, 26), voa: v && v.voa }); } };
  ZONE.mobcai = { u() {}, d(g, z) { const r = z.fr, k = 1 - z.t / z.l; if (MobVivo.C.get(r.k) !== r) return; const q = Math.min(1, k / .42), s = q * q; g.save(); g.globalAlpha = k < .5 ? 1 : (1 - k) * 2; g.translate(z.x + z.kx * q, z.y - z.z0 * (1 - s)); g.scale(z.f, 1); if (r.h > r.w * 1.1) { g.rotate(-1.35 * s); g.scale(1, 1 - .25 * s); } else { g.rotate(.13 * s); g.scale(1 + .08 * s, 1 - .5 * s); } MobVivo.poe(g, r); if (k < .16) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - k / .16; MobVivo.poe(g, r, '#fff0d8'); } g.restore(); } }; }
// cenas, montaria e retratos chamam o desenho direto: também ganham o bicho novo
for (const t of Object.keys(Mob3)) {
  const v = DRAW[t]; DRAW[t] = function (g, e) {
    if (!MobVivo.pode() || e.segs) return v && v.call(this, g, e); const q = Object.assign({ hx: 0, an: 0, mv: 0, st: '', type: t }, e); let r = MobVivo.acha(q, 9); if (!r) { const n = G.quadro || 0, S = MobVivo.escala(), c = Mob3[t].voa ? 'voa' : 'para', k = MobVivo.chave(t, c, 0, 0, S, 0); if (MobVivo.sq === n) return v && v.call(this, g, e); MobVivo.sq = n; const j = MobVivo.monta(t, c, 0, 0, S, 0); Vol.faz(j, 0, j.H); r = MobVivo.guarda(k, j); }
    MobVivo.poe(g, r); if (e.cr && G.p && G.p.monta === e.cr && typeof sela === 'function') { g.save(); if (MobVivo.sela[t]) g.translate(0, MobVivo.sela[t]); sela(g); g.restore(); }
  };
}
MobVivo.sela = { anta: 14 };
addEventListener('load', () => setTimeout(() => MobVivo.liga(), 300));
// os deuses são desenhados por uma função só: ela passa a usar o corpo em volume quando a placa permite
{ const d = deus; deus = function (g, e, id) { if (Deus3[id] && MobVivo.pode() && MobVivo.deus(g, e, id)) return; return d(g, e, id); }; }

// os bichos do Norte: luz própria, pasto e estados novos
Object.assign(MobVivo.LUZ, { brasan: [26, 66, '255,130,40', .5], geadan: [26, 60, '140,220,255', .4], fantasman: [44, 60, '110,230,240', .34], caofogon: [24, 54, '255,120,40', .36], muspeln: [58, 60, '255,130,50', .34], elfon: [40, 44, '200,110,255', .3], valquirian: [44, 60, '220,235,255', .24], trolln: [100, 90, '255,170,60', .26], nidhogg: [90, 110, '110,255,190', .24] });
for (const k of ['renan', 'ovelhan', 'lebren', 'alcen']) MobVivo.PASTA[k] = 1; for (const k of ['conjura', 'sopra', 'cospe', 'ouro', 'cava']) MobVivo.AGE[k] = 1; for (const k of ['cauda', 'morde']) MobVivo.ATACA[k] = 1;
