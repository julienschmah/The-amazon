'use strict';
// Estúdio: a luz de cinema das cenas da história e dos filmes de viagem. Cada plano continua sendo desenhado à mão;
// o céu, as nuvens, a lua, a água com reflexo e a luz nas pessoas são calculados pela placa de vídeo, e a Lente dá o acabamento.
// Enquanto um plano é desenhado, CD.sky, CD.moon, CD.river e companhia só anotam o que querem (this.E); sem placa, elas pintam como antes
const corU = c => { if (c[0] === '#') { const n = c.length < 5 ? c.slice(1).replace(/./g, '$&$&') : c.slice(1); return [0, 2, 4].map(i => parseInt(n.slice(i, i + 2), 16) / 255); } const v = (c.match(/[\d.]+/g) || [0, 0, 0]).map(Number); return v.slice(0, 3).map(x => x / 255); };
const Estudio = {
  E: null, L: null, ok: null, quem: null, red: 1,
  CENA: `#version 300 es
precision highp float; in vec2 u; out vec4 cor;
uniform sampler2D uB, uA; uniform vec4 uM, uAst, uW, uLa, uLb, uLc; uniform vec3 uS0, uS1, uS2, uAc, uWa, uWb, uAmb, uRim, uLca, uLcb, uLcc; uniform vec2 uPx; uniform float uT, uEst, uNuv, uCeu, uSolo, uCal; uniform vec4 uOn[5];
float h1(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float nz(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y); }
float fb(vec2 p) { float s = 0., a = .5; for (int i = min(0, int(uT)); i < 4; i++) { s += a * nz(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= .5; } return s; }
vec2 uv(vec2 p) { vec2 q = (p * uM.x + uM.yz) * uPx; return vec2(q.x, 1. - q.y); } // ponto da cena (960 x 540) na figura
vec4 fig(sampler2D s, vec2 p) { return texture(s, clamp(uv(p), .001, .999)); }
vec3 ceu(vec2 p, float fino) {
  float y = p.y / 540.; vec3 c = mix(uS0, uS1, smoothstep(0., .6, y)); c = mix(c, uS2, smoothstep(.5, 1., y)); if (uCeu < .5) return c;
  vec2 d = p - uAst.xy; float l = length(d), r = uAst.z, sol = step(1.5, uAst.w), tem = step(.5, uAst.w), ha = exp(-l / (r * 1.6 + 20.)) * .75 + exp(-l / 210.) * .42; float nv = 0., bo = 0.;
  if (uNuv > 0.) { float k = 340. / (abs(430. - p.y) + 130.); vec2 q = vec2((p.x - 480.) * .0042 * k + uT * .006, (430. - p.y) * .0085 * k); q += (fb(q * 1.7 + 4.) - .5) * .5; float a = fb(q * vec2(1.15, 2.5) + 7.), b = fb((q + (uAst.xy - p) * vec2(.00012, -.00012) * 2.) * vec2(1.15, 2.5) + 7.); nv = smoothstep(1. - uNuv * .62, 1.12 - uNuv * .3, a + .13) * smoothstep(-90., 60., p.y); bo = clamp((a - b) * 7. + .32, 0., 1.); }
  if (uEst > 0. && fino > .5) { vec2 g = p / 9., i = floor(g), f = fract(g) - .5; float a = h1(i), m = step(.91, a), z = h1(i + 9.); vec2 o = vec2(h1(i + 3.), h1(i + 5.)) - .5; float s = m * exp(-dot(f - o * .7, f - o * .7) * mix(150., 34., z * z * z * z)) * (.5 + .5 * sin(uT * (1. + z * 3.) + a * 90.) * .6 + .3); float vi = fb(p * .006 + 2.) * exp(-pow((p.y - 150. + (p.x - 480.) * .33) / 95., 2.)); c += (s * mix(vec3(.75, .85, 1.), vec3(1., .86, .7), z) + vi * vec3(.13, .13, .22) + h1(floor(p * 1.1)) * step(.985, h1(floor(p * 1.1) + 2.)) * vi * .8) * uEst * smoothstep(430., 160., p.y) * (1. - nv) * (1. - min(1., ha * 1.4) * tem); }
  c += uAc * ha * tem * mix(.55, .85, sol) * (1. - nv * .3);
  if (tem > .5) { float e = r * .04 + 1., k = 1. - smoothstep(r - e, r + e, l); vec3 q = uAc; if (sol < .5 && k > 0.) { vec2 m = d / r; float z = sqrt(max(0., 1. - dot(m, m))), ma = smoothstep(.42, .66, fb(m * 2.1 + 5.)), cr = fb(m * 7. + 1.); q = uAc * (.98 - ma * .24 - (cr - .5) * .16) * (.8 + .2 * z); } else q = mix(uAc, vec3(1.), .65) * 1.05; c = mix(c, q, k * (1. - nv * .55)); }
  if (uNuv > 0.) { vec3 es = mix(uS0, uS1, .55) * .82, cl = mix(uS1, uAc, .55 * tem + .1) + uAc * ha * .55 * tem; c = mix(c, mix(es, cl, bo), nv * .78); }
  c += uS2 * exp(-abs(p.y - uW.x) / 60.) * .1; return c;
}
vec3 fundo(vec2 p, float fino) { vec3 c = ceu(p, fino); vec4 b = fig(uB, p); return c * (1. - b.a) + b.rgb; }
vec2 onda(vec2 p, float t) { float e = .14; vec2 q = p + vec2(nz(p * .7 + t * .3), nz(p * .7 + 9. - t * .26)) * .8; float a = nz(q + vec2(t * .7, t * .22)) * .62 + nz(q * 2.3 - vec2(t * .5, -t * .8)) * .38, b = nz(q + vec2(e, 0.) + vec2(t * .7, t * .22)) * .62 + nz(q * 2.3 + vec2(e * 2.3, 0.) - vec2(t * .5, -t * .8)) * .38, c = nz(q + vec2(0., e) + vec2(t * .7, t * .22)) * .62 + nz(q * 2.3 + vec2(0., e * 2.3) - vec2(t * .5, -t * .8)) * .38; return vec2(b - a, c - a) / e; }
void main() {
  vec2 p = vec2((u.x / uPx.x - uM.y) / uM.x, ((1. - u.y) / uPx.y - uM.z) / uM.x); vec3 c; float lin = uW.y, am2 = 0., d = 0.; vec2 n = vec2(0.), w = vec2(0.), q = p; bool ag = uW.z > .5 && p.y > uW.x; // o céu é calculado uma vez só: no ponto, ou no ponto refletido
  if (ag) {
    d = p.y - uW.x; float z = 1. / (d + 7.), am = uW.w; w = vec2((p.x - 480.) * z * 2.1, z * 330.); n = onda(w, uT) * am; n += (onda(p * vec2(.022, .07), uT * .9) - 0.) * .35 * am * smoothstep(20., 140., d);
    for (int i = min(0, int(uT)); i < 5; i++) { vec4 o = uOn[i]; if (o.w <= 0.) continue; vec2 e = (p - o.xy) * vec2(1., 3.1); float l = length(e), s = exp(-pow((l - o.z) / 13., 2.)) + .5 * exp(-pow((l - o.z * .62) / 10., 2.)); n += normalize(e + .01) * sin((l - o.z) * .42) * s * o.w; }
    am2 = 2.5 + d * .085; q = vec2(p.x + n.x * am2 * 1.5, uW.x - d * .94 + n.y * am2 * 2.1 - 1.); q.y = min(q.y, uW.x - .5);
  }
  vec3 r = fundo(q, ag ? 0. : 1.); c = r;
  if (ag) {
    float f = mix(.94, .5, smoothstep(0., 260., d)) + n.y * .1; vec3 b = mix(uWa, uWb, smoothstep(0., 210., d)); c = mix(b, r, clamp(f, 0., 1.) * uCal); c += (r - b) * .06;
    float br = max(0., n.y * .8 + n.x * .22); c += mix(uS1, uS2, .5) * pow(clamp(br, 0., 1.), 2.) * .24;
    if (uAst.w > .5) { float x = (p.x + n.x * am2 * 1.4 - uAst.x) / (uAst.z * .62 + d * .3), g = exp(-x * x), s = nz(vec2(p.x * .045 + n.x * .8, p.y * .3 + w.y * 1.4 - uT * 1.5)), t = nz(vec2(p.x * .1 - uT * .4, p.y * .55 + uT * .8)); c += uAc * g * (pow(s, 5.) * 1.5 + smoothstep(.72, .9, t * .55 + s * .5) * 1.1 + .1) * smoothstep(0., 14., d) * mix(1., .55, smoothstep(140., 260., d)); }
    float y0 = p.y - lin; if (y0 > -26.) { vec2 m = vec2(p.x + n.x * (2. + max(y0, 0.) * .13), lin - y0 * .92 + n.y * (2. + max(y0, 0.) * .2)); vec4 a = fig(uA, m); float k = smoothstep(150., 0., y0) * .82 * smoothstep(-26., -4., y0); c = mix(c, a.rgb / max(a.a, .001) * uAmb * .8, a.a * k); }
    c = mix(c, uS2 * .6 + uS1 * .4, exp(-d / 9.) * .34);
  }
  vec4 a = fig(uA, p); if (a.a > .003) {
    vec3 q = a.rgb / a.a, l = uAmb; l += uLca * uLa.w * exp(-dot(p - uLa.xy, p - uLa.xy) / (uLa.z * uLa.z)) + uLcb * uLb.w * exp(-dot(p - uLb.xy, p - uLb.xy) / (uLb.z * uLb.z)) + uLcc * uLc.w * exp(-dot(p - uLc.xy, p - uLc.xy) / (uLc.z * uLc.z));
    float mx = max(q.r, max(q.g, q.b)), pr = smoothstep(.93, 1., mx) * smoothstep(.6, .8, dot(q, vec3(.33))) * .7; q *= mix(l, vec3(1.), pr);
    if (dot(uRim, uRim) > 0.) { vec2 s = normalize(uAst.xy - p + .01) * 2.1; float o = (1. - fig(uA, p + s).a) * .6 + (1. - fig(uA, p + s * 2.1).a) * .4; q += uRim * o * (.5 + mx * .8); }
    c = c * (1. - a.a) + q * a.a;
  }
  c += uLca * uLa.w * .11 * exp(-length(p - uLa.xy) / uLa.z * 1.7) + uLcb * uLb.w * .11 * exp(-length(p - uLb.xy) / uLb.z * 1.7); cor = vec4(clamp(c, 0., 1.), 1.);
}`,
  // ---------- preparo: tudo nasce quando a primeira cena abre e some quando ela fecha ----------
  abre() {
    if (this.L || this.ok === false) return; const L = Object.create(Lente); Object.assign(L, { ok: null, T: {}, certo: false, erro: 0 }); const cv = document.createElement('canvas'); cv.className = 'estL'; L.prepara(cv); if (!L.ok) { this.ok = false; return; }
    const gl = L.gl, s = (t, x) => { const q = gl.createShader(t); gl.shaderSource(q, x); gl.compileShader(q); return q; }, p = gl.createProgram(), f = s(gl.FRAGMENT_SHADER, this.CENA); gl.attachShader(p, s(gl.VERTEX_SHADER, L.V)); gl.attachShader(p, f); gl.bindAttribLocation(p, 0, 'aP'); gl.linkProgram(p); L.P.cena = { p, u: {}, sh: f }; this.par = gl.getExtension('KHR_parallel_shader_compile'); this.L = L; this.t0 = performance.now(); this.lentos = 0; this.red = 1;
  },
  // 0: ainda montando, 1: pronto, -1: este aparelho não consegue
  estado() { if (this.ok === false || !this.L) return -1; const L = this.L; if (L.certo && L.ok) return 1; const gl = L.gl; if (this.par && L.ok && !gl.isContextLost()) for (const k in L.P) if (!gl.getProgramParameter(L.P[k].p, this.par.COMPLETION_STATUS_KHR)) return performance.now() - this.t0 > 9000 ? -1 : 0; if (L.pronta()) return 1; this.ok = false; if (L.erro) console.warn('Estudio', L.erro); return -1; },
  fecha() { const L = this.L; this.E = null; if (L) { const x = L.gl.getExtension('WEBGL_lose_context'); L.cv.remove(); if (x) x.loseContext(); this.L = null; } if (this.b) { for (const k of ['a', 'b']) if (this[k]) this[k].width = this[k].height = 1; this.a = this.b = null; } },
  tela(k, W, H) { let c = this[k]; if (!c) c = this[k] = mkCanvas(W, H); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } return c; },
  manda(t, c, i) { const gl = this.L.gl; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); },
  // corta a figura em duas: o que já foi pintado fica atrás; o que vier depois, na frente
  corta(g) { const E = this.E; if (!E || E.cortou) return false; E.cortou = 1; const b = this.b.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'copy'; b.drawImage(this.a, 0, 0); b.globalCompositeOperation = 'source-over'; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.a.width, this.a.height); g.restore(); return true; },
  y(g, x, y) { const m = g.getTransform(), s = this.M; return [(m.a * x + m.c * y + m.e - s[1]) / s[0], (m.b * x + m.d * y + m.f - s[2]) / s[0]]; },
  // pinta um plano inteiro. M = [escala, x, y]: onde a cena de 960 x 540 cai na figura
  quadro(W, H, M, t, fn, lt = {}) {
    const L = this.L, gl = L.gl, a = this.tela('a', W, H), b = this.tela('b', W, H), g = a.getContext('2d'); this.M = M; const E = this.E = { s: [[0, 0, 0], [0, 0, 0], [0, 0, 0]], ast: [0, 0, 1, 0], ac: [1, 1, 1], est: 0, nuv: .55, agua: null, lin: 0, on: [], luz: [], amb: null, rim: null, lt: {}, calma: 1, refl: 1, ceu: 0 };
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.clearRect(0, 0, W, H); g.save(); g.setTransform(M[0], 0, 0, M[0], M[1], M[2]); Gente.fino = 1; try { fn(g); } finally { g.restore(); this.E = null; Gente.fino = 0; }
    if (!E.cortou) { const q = this.b.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'copy'; q.drawImage(a, 0, 0); q.globalCompositeOperation = 'source-over'; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); }
    if (!L.tb) { L.tb = L.tex(0); L.ta = L.tex(0); } this.manda(L.tb, b, 0); this.manda(L.ta, a, 1); if (L.cv.width !== W || L.cv.height !== H) { L.cv.width = W; L.cv.height = H; }
    if (L.sw !== W || L.sh !== H) { L.sw = W; L.sh = H; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, L.src); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); if (!L.fs) L.fs = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, L.fs); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, L.src, 0); }
    const s = E.s, me = s[1], mx = Math.max(.25, ...me), amb = E.amb || me.map(v => lerp(1, v / mx, E.ceu ? .2 : 0)), Z = [0, 0, 0], z = [0, 0, 1, 0], l = i => E.luz[i] || [z, Z], w = E.agua, U = { uM: [M[0], M[1], M[2], 0], uPx: [1 / W, 1 / H], uT: t, uS0: s[0], uS1: s[1], uS2: s[2], uAst: E.ast, uAc: E.ac, uEst: E.est, uNuv: E.nuv, uCeu: E.ceu, uW: w ? [w[0], E.lin || w[0] + 90, 1, E.calma] : [420, 0, 0, 1], uWa: w ? w[1] : Z, uWb: w ? w[2] : Z, uCal: E.refl, uAmb: amb, uRim: E.rim || (E.ast[3] ? E.ac.map(v => v * .3) : Z), uLa: l(0)[0], uLca: l(0)[1], uLb: l(1)[0], uLcb: l(1)[1], uLc: l(2)[0], uLcc: l(2)[1] };
    const on = new Float32Array(20); E.on.slice(-5).forEach((o, i) => on.set(o, i * 4)); gl.useProgram(L.P.cena.p); gl.uniform4fv(L.loc(L.P.cena, 'uOn'), on); L.passo('cena', [['uB', L.tb], ['uA', L.ta]], { f: L.fs, w: W, h: H }, U); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, L.src); gl.generateMipmap(gl.TEXTURE_2D);
    const o = Object.assign({}, L.BASE, { grao: .045, ca: .006, con: .26, bri: .9, risco: .16 }, lt, E.lt); if (E.raios && E.ast[3]) o.sol = [(E.ast[0] * M[0] + M[1]) / W, 1 - (E.ast[1] * M[0] + M[2]) / H, E.raios]; L.trata(W, H, t, o);
  },
  // se os quadros demoram, a cena baixa a nitidez sozinha; se nem assim, o aviso para usar o jeito simples
  ritmo(ms) { if (ms > 250 || document.hidden) return; this.lentos = lerp(this.lentos || 16, ms, .06); if (this.lentos > 34 && performance.now() - (this.tr || this.t0 + 1500) > 1600) { this.tr = performance.now(); if (this.red > .5) { this.red *= .8; this.lentos = 22; } } }
};
