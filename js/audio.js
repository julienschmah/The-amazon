'use strict';
const Som = {
  ctx: null, mute: false, next: 0, beat: 0, nb: 0,
  init() {
    if (this.ctx) { this.ctx.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const c = this.ctx = new C(); this.mesa = c.createGain(); this.mesa.connect(c.destination); this.out = c.createGain(); this.out.connect(this.mesa); this.mus = c.createGain(); this.mus.connect(this.mesa); this.volume();
    const b = this.nbuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const loop = (f, q, type) => { const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0; s.connect(fl).connect(g).connect(this.out); s.start(); return g; };
    this.wind = loop(320, .4, 'lowpass'); this.water = loop(900, .6, 'bandpass'); this.rain = loop(2600, .3, 'highpass');
  },
  toggle() { this.mute = !this.mute; this.volume(); try { localStorage.setItem('amazonia-mudo', this.mute ? '1' : '0'); } catch (e) { } return this.mute; },
  vol: [1, 1, 1], // geral, música, efeitos
  volume(...v) { if (v.length) this.vol = v; if (!this.mesa) return; const [g, m, e] = this.vol; this.mesa.gain.value = this.mute ? 0 : .5 * g * g; this.mus.gain.value = m * m; this.out.gain.value = e * e; },
  tone(f, f2, d, v = .2, type = 'sine', at = 0) { if (!this.ctx) return; const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.02, d * .2)); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(this.out); o.start(t); o.stop(t + d + .02); },
  noise(f, d, v = .3, type = 'lowpass', at = 0) { if (!this.ctx) return; const c = this.ctx, t = c.currentTime + at, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nbuf; fl.type = type; fl.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(fl).connect(g).connect(this.out); s.start(t, Math.random()); s.stop(t + d); },
  play(k) {
    if (!this.ctx || this.mute) return;
    ({
      swing: () => this.noise(1800, .12, .13, 'bandpass'), hit: () => { this.noise(700, .12, .4); this.tone(190, 70, .12, .25, 'triangle'); }, chop: () => { this.noise(1100, .09, .4); this.tone(260, 110, .08, .2, 'square'); }, fall: () => { this.noise(420, .7, .5); this.tone(110, 40, .5, .3, 'triangle'); },
      shot: () => { this.noise(1500, .34, .8); this.tone(150, 38, .26, .5, 'square'); }, bow: () => { this.tone(420, 130, .13, .2, 'triangle'); this.noise(2600, .09, .1, 'highpass'); }, blow: () => this.noise(1300, .1, .3, 'bandpass'),
      pick: () => { this.tone(520, 780, .09, .14); this.tone(780, 1040, .1, .1, 'sine', .06); }, craft: () => [0, .08, .16].forEach((a, i) => this.tone(330 * (1 + i * .25), 340 * (1 + i * .25), .15, .13, 'triangle', a)), eat: () => [0, .1, .2].forEach(a => this.noise(900, .06, .25, 'bandpass', a)), drink: () => [0, .12, .24].forEach(a => this.tone(300, 520, .09, .15, 'sine', a)),
      hurt: () => { this.tone(230, 90, .22, .3, 'sawtooth'); this.noise(500, .14, .3); }, dead: () => this.tone(210, 45, 1.3, .35, 'sawtooth'), dash: () => this.noise(900, .2, .2, 'bandpass'), roar: () => { this.tone(125, 48, .9, .45, 'sawtooth'); this.noise(300, .9, .5); }, slam: () => { this.tone(85, 26, .5, .7); this.noise(220, .5, .7); },
      fire: () => this.noise(700, .4, .35, 'bandpass'), splash: () => this.noise(1200, .32, .22, 'bandpass'), laugh: () => [0, .13, .26, .39, .52].forEach((a, i) => this.tone(620 - i * 38, 430 - i * 25, .1, .16, 'square', a)), whistle: () => { this.tone(1500, 2300, .32, .13); this.tone(2300, 1250, .5, .13, 'sine', .33); },
      song: () => [440, 554, 659, 554, 740, 659].forEach((f, i) => this.tone(f, f * 1.01, .55, .11, 'sine', i * .36)), win: () => [392, 494, 587, 784, 988].forEach((f, i) => this.tone(f, f, .55, .18, 'triangle', i * .14)), boss: () => { this.tone(65, 48, 1.6, .5, 'sawtooth'); [0, .3, .6].forEach(a => this.tone(95, 38, .28, .6, 'sine', a)); }
    }[k] || (this.ex || {})[k] || (() => { }))();
  },
  tick(dt, night, water, rain, boss) {
    if (!this.ctx) return; const t = this.ctx.currentTime, s = (g, v) => g.gain.setTargetAtTime(v, t, .5); s(this.wind, .1 + Ev.vento * .42); s(this.water, water * .12); s(this.rain, rain * .09);
    if ((this.next -= dt) < 0) { if (night > .5) { const f = rnd(3700, 4600); for (let i = 0; i < 4; i++) this.tone(f, f, .035, .025, 'sine', i * .065); if (Math.random() < .18) { this.tone(310, 240, .3, .06); this.tone(290, 220, .4, .06, 'sine', .42); } this.next = rnd(.3, 1); } else { const f = rnd(1500, 3300), n = rndi(1, 5); for (let i = 0; i < n; i++) this.tone(f * rnd(.9, 1.1), f * rnd(1, 1.5), .08, .03, 'sine', i * .12); this.next = rnd(.6, 2.6); } }
    if (World.map === 'rata' && !boss && (this.rt = (this.rt || 3) - dt) < 0) { this.rt = rnd(5, 9); const b = pick([196, 220, 262, 294]); [1, 1.5, 2].forEach((k, i) => this.tone(b * k, b * k, 3, .05, 'sine', i * .5)); }
    if (boss && (this.nb -= dt) < 0) { this.nb = .2; const p = this.beat++ % 16; if ([0, 3, 6, 8, 11, 14].includes(p)) this.tone(100, 40, .2, .32); if (p % 4 === 2) this.noise(2200, .05, .1, 'highpass'); if ([4, 12, 15].includes(p)) this.tone(210, 130, .11, .16, 'triangle'); }
  }
};
try { Som.mute = localStorage.getItem('amazonia-mudo') === '1'; } catch (e) { }
