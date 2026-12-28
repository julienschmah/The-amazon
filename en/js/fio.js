'use strict';
// Fio: liga os aparelhos dos amigos direto uns nos outros (WebRTC), sem servidor próprio.
// Para um achar o outro, eles trocam bilhetes por quadros de recado públicos (MQTT). Os bilhetes vão cifrados
// com uma chave feita do código da partida; o jogo em si nunca passa por esses quadros.
const Fio = {
  QUADROS: ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'],
  // sem um servidor TURN, algumas redes muito fechadas (4G de certas operadoras, empresas) não conseguem ligar. Se houver um, ele entra aqui
  GELO: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }],
  eu: '', sala: '', ws: [], P: new Map(), vi: new Set(), on: false, falhas: 0, aoMudar() { }, aoLer() { }, extra: () => ({}),
  id: () => [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, '0')).join(''),
  async abre(cod) {
    this.fecha(); const vez = this.vez = {}; this.eu = this.id(); this.sala = cod; this.on = true; this.falhas = 0; this.vistos = 0;
    const te = new TextEncoder(), k0 = await crypto.subtle.importKey('raw', te.encode(cod), 'PBKDF2', false, ['deriveBits']), b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('muiraquita-partida'), iterations: 120000 }, k0, 384));
    if (this.vez !== vez) return; this.chave = await crypto.subtle.importKey('raw', b.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']); if (this.vez !== vez) return; this.topico = 'mq/' + [...b.slice(32)].map(x => x.toString(16).padStart(2, '0')).join('');
    this.ws = this.QUADROS.map(u => this.quadro(u, vez)); this.ti = setInterval(() => this.pulso(), 1000); this.tn = 0;
  },
  fecha() { if (this.on) for (const id of [...this.P.keys()]) this.solta(id, 1); this.on = false; this.vez = null; clearInterval(this.ti); for (const q of this.ws) q.fim(); this.ws = []; this.P.clear(); this.vi.clear(); },
  // ---------- quadro de recados: o mínimo de MQTT 3.1.1 ----------
  quadro(url, vez) {
    const F = this, q = { on: false, w: null, buf: new Uint8Array(0), n: 0, fim() { this.morto = 1; clearTimeout(this.re); if (this.w) try { this.w.close(); } catch (e) { } } }, te = new TextEncoder(), str = s => { const b = te.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
    const pac = (h, corpo) => { let n = corpo.length; const L = []; do { let d = n % 128; n = n / 128 | 0; if (n) d |= 128; L.push(d); } while (n); const r = new Uint8Array(1 + L.length + corpo.length); r[0] = h; r.set(L, 1); r.set(corpo, 1 + L.length); return r; };
    const liga = () => {
      if (q.morto || F.vez !== vez) return; let w; try { w = q.w = new WebSocket(url, 'mqtt'); } catch (e) { return; } w.binaryType = 'arraybuffer'; q.buf = new Uint8Array(0);
      w.onopen = () => w.send(pac(0x10, [...str('MQTT'), 4, 2, 0, 40, ...str('mq' + F.id())]));
      w.onmessage = m => {
        const a = new Uint8Array(m.data), b = new Uint8Array(q.buf.length + a.length); b.set(q.buf); b.set(a, q.buf.length); q.buf = b;
        for (; ;) { const B = q.buf; if (B.length < 2) return; let i = 1, n = 0, k = 1, d; do { if (i >= B.length) return; d = B[i++]; n += (d & 127) * k; k *= 128; } while (d & 128 && i < 5); if (B.length < i + n) return; const c = B.slice(i, i + n), t = B[0] >> 4; q.buf = B.slice(i + n);
          if (t === 2) { if (c[1]) return w.close(); w.send(pac(0x82, [0, 1, ...str(F.topico), 0])); } else if (t === 9) { q.on = true; q.n = 0; F.tn = 0; } else if (t === 3) { const l = c[0] << 8 | c[1]; F.recado(c.slice(2 + l)); } }
      };
      w.onclose = () => { q.on = false; if (q.morto || F.vez !== vez) return; q.re = setTimeout(liga, Math.min(20000, 1500 * 2 ** q.n++)); }; w.onerror = () => { };
    };
    q.manda = b => { if (q.on && q.w.readyState === 1) q.w.send(pac(0x30, [...str(F.topico), ...b])); }; q.ping = () => { if (q.on && q.w.readyState === 1) q.w.send(new Uint8Array([0xC0, 0])); }; liga(); return q;
  },
  async prega(o) { if (!this.on || !this.chave) return; o.de = this.eu; o.n = this.id(); const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.chave, new TextEncoder().encode(JSON.stringify(o)))), b = new Uint8Array(12 + c.length); b.set(iv); b.set(c, 12); for (const q of this.ws) q.manda(b); },
  async recado(b) { let o; try { o = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, this.chave, b.slice(12)))); } catch (e) { return; } if (!this.on || o.de === this.eu || o.para && o.para !== this.eu || this.vi.has(o.n)) return; this.vi.add(o.n); if (this.vi.size > 600) this.vi.delete(this.vi.values().next().value); this.fila = (this.fila || Promise.resolve()).then(() => this.trata(o)).catch(e => console.warn('Thread:', e.message)); },
  quadros() { return this.ws.filter(q => q.on).length; },
  pulso() { // avisa que está na sala: rápido no começo, devagar depois; e desiste de ligações que não andam
    if (!this.on) return; const t = Date.now(); if (!(t < this.tn) && this.quadros()) { const novo = ![...this.P.values()].some(p => p.ok); this.tn = t + (novo ? 2500 : 7000); this.prega({ t: 'oi', x: this.extra() }); } if ((this.tp = (this.tp || 0) + 1) % 20 === 0) for (const q of this.ws) q.ping();
    for (const [id, p] of this.P) { if (!p.ok && t - p.t0 > 16000) { this.falhas++; this.solta(id); } else if (p.ok && p.mal && t - p.mal > 7000) this.solta(id); }
  },
  // ---------- ligação direta ----------
  async trata(o) {
    const id = o.de; let p = this.P.get(id);
    if (o.t === 'oi') { this.vistos++; if (this.aoVer) this.aoVer(id, o.x || {}); if (p || this.recusa && this.recusa(id, o.x || {})) return; if (this.eu < id) return this.oferece(id); if (!o.para) this.prega({ t: 'oi', para: id, x: this.extra() }); return; }
    if (o.t === 'tchau') { if (p) this.solta(id); return; }
    if (o.t === 'oferta') { if (this.recusa && this.recusa(id, o.x || {})) return; if (p) this.solta(id, 0, 1); p = this.nova(id, o.k); if (this.cedo && this.cedo.k === o.k) p.fg.push(...this.cedo.c); this.cedo = null; p.pc.ondatachannel = e => this.canal(p, e.channel); await p.pc.setRemoteDescription(o.d); await p.pc.setLocalDescription(await p.pc.createAnswer()); this.prega({ t: 'resposta', para: id, k: o.k, d: p.pc.localDescription }); return this.gelo(p); }
    if (o.t === 'gelo' && (!p || p.k !== o.k)) { this.cedo = { k: o.k, c: (this.cedo && this.cedo.k === o.k ? this.cedo.c : []).concat(o.c) }; return; } // chegou antes da oferta
    if (!p || p.k !== o.k) return; if (o.t === 'resposta' && p.pc.signalingState === 'have-local-offer') { await p.pc.setRemoteDescription(o.d); return this.gelo(p); }
    if (o.t === 'gelo') { p.fg.push(...o.c); return this.gelo(p); }
  },
  async gelo(p) { if (!p.pc.remoteDescription) return; for (const c of p.fg.splice(0)) try { await p.pc.addIceCandidate(c); } catch (e) { } },
  nova(id, k) {
    const pc = new RTCPeerConnection({ iceServers: this.GELO }), p = { id, k, pc, fg: [], ok: false, t0: Date.now(), mal: 0, junta: {} }; this.P.set(id, p); let L = [], tm = 0;
    pc.onicecandidate = e => { if (!e.candidate) return; L.push(e.candidate.toJSON()); if (!tm) tm = setTimeout(() => { tm = 0; if (this.P.get(id) === p) this.prega({ t: 'gelo', para: id, k, c: L.splice(0) }); }, 160); };
    pc.onconnectionstatechange = () => { const s = pc.connectionState; if (this.P.get(id) !== p) return; if (s === 'failed') { if (!p.ok) this.falhas++; this.solta(id); } else p.mal = s === 'disconnected' ? Date.now() : 0; }; return p;
  },
  async oferece(id) { const k = this.id(), p = this.nova(id, k); this.canal(p, p.pc.createDataChannel('certo')); this.canal(p, p.pc.createDataChannel('leve', { ordered: false, maxRetransmits: 0 })); await p.pc.setLocalDescription(await p.pc.createOffer()); this.prega({ t: 'oferta', para: id, k, d: p.pc.localDescription, x: this.extra() }); },
  canal(p, c) { p[c.label] = c; c.onmessage = e => this.chega(p, e.data); c.onopen = () => { if (c.label !== 'certo' || p.ok) return; p.ok = true; this.falhas = 0; this.aoMudar(p.id, true); }; c.onclose = () => { if (this.P.get(p.id) === p) this.solta(p.id); }; },
  solta(id, quieto, troca) { const p = this.P.get(id); if (!p) return; this.P.delete(id); if (quieto && p.ok) this.envia(p, { t: '_tchau' }); const f = () => { try { p.pc.close(); } catch (e) { } }; quieto ? setTimeout(f, 250) : f(); if (p.ok && !quieto) this.aoMudar(id, false, troca); },
  // ---------- mensagens do jogo ----------
  envia(p, o, leve) { const c = leve && p.leve && p.leve.readyState === 'open' ? p.leve : p.certo; if (!c || c.readyState !== 'open') return; const s = typeof o === 'string' ? o : JSON.stringify(o); if (leve && c.bufferedAmount > 65536) return; if (s.length <= 14000) return c.send(s); const k = this.id(), n = Math.ceil(s.length / 14000); for (let i = 0; i < n; i++) p.certo.send('#' + k + ' ' + i + ' ' + n + ' ' + s.slice(i * 14000, (i + 1) * 14000)); },
  para(id, o, leve) { const p = this.P.get(id); if (p && p.ok) this.envia(p, o, leve); },
  todos(o, leve) { const s = JSON.stringify(o); for (const p of this.P.values()) if (p.ok) this.envia(p, s, leve); },
  chega(p, s) {
    if (typeof s !== 'string' || this.P.get(p.id) !== p) return; if (s[0] === '#') { const m = /^#(\w+) (\d+) (\d+) /.exec(s.slice(0, 60)); if (!m || +m[3] > 400) return; const J = p.junta[m[1]] || (p.junta[m[1]] = { n: 0, L: [] }); J.L[+m[2]] = s.slice(m[0].length); if (++J.n < +m[3]) return; delete p.junta[m[1]]; s = J.L.join(''); }
    let o; try { o = JSON.parse(s); } catch (e) { return; } if (o.t === '_tchau') return this.solta(p.id); this.aoLer(p.id, o);
  }
};
