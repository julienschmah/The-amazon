'use strict';
// Lente: recebe cada quadro da abertura já desenhado e trata como filme: brilho que vaza, riscos de luz, foco, raios de sol, chuva no vidro, cor e grão.
// Se o aparelho não aguentar, Lente.ok fica falso e o quadro aparece sem tratamento
const Lente = {
  ok: null, T: {},
  V: `#version 300 es
in vec2 aP; out vec2 u; void main() { u = aP * .5 + .5; gl_Position = vec4(aP, 0., 1.); }`,
  CLARO: `#version 300 es
precision highp float; in vec2 u; out vec4 cor; uniform sampler2D uI; uniform float uCorte;
void main() { vec3 c = textureLod(uI, u, 2.).rgb; float l = max(c.r, max(c.g, c.b)), k = max(l - uCorte, 0.) / (1. - uCorte); cor = vec4(c * k * k * (3. - 2. * k), 1.); }`,
  BORRA: `#version 300 es
precision highp float; in vec2 u; out vec4 cor; uniform sampler2D uI; uniform vec2 uD;
void main() { vec3 c = texture(uI, u).rgb * .2042; c += (texture(uI, u + uD * 1.4).rgb + texture(uI, u - uD * 1.4).rgb) * .1801 + (texture(uI, u + uD * 3.3).rgb + texture(uI, u - uD * 3.3).rgb) * .1240 + (texture(uI, u + uD * 5.2).rgb + texture(uI, u - uD * 5.2).rgb) * .0665 + (texture(uI, u + uD * 7.1).rgb + texture(uI, u - uD * 7.1).rgb) * .0273; cor = vec4(c, 1.); }`,
  FEIXE: `#version 300 es
precision highp float; in vec2 u; out vec4 cor; uniform sampler2D uI; uniform vec2 uS; uniform float uT;
void main() { vec2 d = (uS - u) / 30.; float j = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)) + uT)), q = 1.; vec2 p = u + d * j; vec3 c = vec3(0.); for (int i = 0; i < 28; i++) { c += texture(uI, clamp(p, 0., 1.)).rgb * q; q *= .955; p += d; } cor = vec4(c / 16., 1.); }`,
  FINAL: `#version 300 es
precision highp float; in vec2 u; out vec4 cor;
uniform sampler2D uI, uA, uB, uR, uF; uniform float uT, uAsp, uDes, uTudo, uZoom, uCa, uGrao, uGota, uExp, uRisco, uBri, uFx, uSat, uCon, uPe; uniform vec4 uFoco, uVeu; uniform vec2 uZc, uPan, uPx; uniform vec3 uSom, uLuz;
float h1(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 gota(vec2 p, float n, float t) { p *= n; p.y += t * .02 * n * 0.; vec2 i = floor(p), f = fract(p) - .5; float a = h1(i), b = h1(i + 7.1), v = fract(a * 7. + t * (.06 + b * .1)), r = (.05 + .19 * b * b) * smoothstep(1., .55, v) * smoothstep(0., .04, v) * step(.74, h1(i + 3.3)); vec2 d = f - vec2(a - .5, b - .5) * .5; d.y *= .82; d.y += v * v * .12; float l = length(d); return l < r ? vec3(d / r, 1. - smoothstep(r * .7, r, l)) : vec3(0.); }
void main() {
  vec2 q = u - .5, a = vec2(uAsp, 1.); q *= 1. - .035 * dot(q * a, q * a) * .5; vec2 p = q + .5; float gl = 0.;
  if (uGota > 0.) { vec3 g = gota(q * a, 7., uT) + gota(q * a + 5.3, 13., uT * 1.3); p -= g.xy * g.z * .07 * uGota; gl = g.z * max(0., dot(g.xy, vec2(-.5, .7))) * uGota; }
  float j = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .005837)) + fract(uT * 7.3))); vec3 c;
  float co = clamp(smoothstep(uFoco.z, uFoco.w, length((u - uFoco.xy) * a)) * uDes + uTudo, 0., 1.4);
  if (uZoom > .001 || dot(uPan, uPan) > 1e-7) { vec2 d = (uZc - p) * uZoom + uPan; c = vec3(0.); for (int i = 0; i < 14; i++) c += textureLod(uI, p + d * ((float(i) + j) / 14. - .3), 1. + co * 3.).rgb; c /= 14.; }
  else if (co > .02) { float R = co * .021, an = j * 6.283, W = 0.; c = vec3(0.); for (int i = 0; i < 22; i++) { float r = sqrt((float(i) + .5) / 22.); vec2 o = vec2(cos(an), sin(an)) * r * R / a; vec3 s = textureLod(uI, p + o, 1. + co * 2.2).rgb; float w = 1. + pow(max(s.r, max(s.g, s.b)), 6.) * 5.; c += s * w; W += w; an += 2.39996; } c /= W; }
  else { vec2 o = q * dot(q * a, q * a) * uCa * .3; c = vec3(texture(uI, p + o).r, texture(uI, p).g, texture(uI, p - o).b); vec3 m = (texture(uI, p + vec2(uPx.x, 0.)).rgb + texture(uI, p - vec2(uPx.x, 0.)).rgb + texture(uI, p + vec2(0., uPx.y)).rgb + texture(uI, p - vec2(0., uPx.y)).rgb) * .25; c += (c - m) * .22; }
  vec3 A = texture(uA, p).rgb, B = texture(uB, p).rgb; c = c * c; c += (A * A * .24 + B * B * .3) * uBri; c += A * vec3(1., .22, .06) * .05 * uBri; c += texture(uR, p).rgb * vec3(.2, .36, .6) * uRisco; c += texture(uF, p).rgb * uFx; c += gl * .35;
  c *= uExp; c = c / (1. + max(c - .72, 0.) * .75); c = sqrt(max(c, 0.));
  float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, uSat); c = mix(c, c * c * (3. - 2. * c), uCon); l = clamp(l, 0., 1.); c += uSom * (1. - l) * (1. - l) * .5 + uLuz * l * l * .5; c = max(c, 0.) * (1. - uPe * .012) + uPe * .012;
  c *= 1. - .42 * smoothstep(.35, 1.25, length(q * vec2(uAsp * .86, 1.35)));
  float gr = h1(gl_FragCoord.xy + floor(uT * 24.) * vec2(37., 17.)) - .5; c += gr * uGrao * (1. - l * .65); c = mix(c, uVeu.rgb, uVeu.a); cor = vec4(c, 1.);
}`,
  prepara(cv) {
    if (this.ok !== null) return; this.ok = false; try {
      const gl = this.gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return; this.cv = cv; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ok = false; });
      const sh = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); return q; }, pr = f => { const p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, this.V), b = sh(gl.FRAGMENT_SHADER, f); gl.attachShader(p, a); gl.attachShader(p, b); gl.bindAttribLocation(p, 0, 'aP'); gl.linkProgram(p); return { p, u: {}, sh: b }; };
      this.P = { claro: pr(this.CLARO), borra: pr(this.BORRA), feixe: pr(this.FEIXE), final: pr(this.FINAL) }; const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); this.ok = 1;
    } catch (e) { this.erro = e; }
  },
  pronta() { if (!this.ok) return false; if (this.certo) return true; const gl = this.gl; for (const k in this.P) if (!gl.getProgramParameter(this.P[k].p, gl.LINK_STATUS)) { this.erro = k + ' ' + gl.getProgramInfoLog(this.P[k].p) + gl.getShaderInfoLog(this.P[k].sh); this.ok = false; return false; } this.src = this.tex(); return this.certo = true; },
  tex(mip = 1) { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); for (const [a, b] of [[gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return t; },
  alvo(k, w, h) { const gl = this.gl; let q = this.T[k]; w = Math.max(2, w | 0); h = Math.max(2, h | 0); if (!q) q = this.T[k] = { t: this.tex(0), f: gl.createFramebuffer(), w: 0 }; if (q.w !== w || q.h !== h) { q.w = w; q.h = h; gl.bindTexture(gl.TEXTURE_2D, q.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, q.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, q.t, 0); } return q; },
  passo(prog, ent, sai, U = {}) {
    const gl = this.gl, P = this.P[prog]; gl.useProgram(P.p); ent.forEach(([n, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(this.loc(P, n), i); }); for (const n in U) { const v = U[n], l = this.loc(P, n); if (!l) continue; if (typeof v === 'number') gl.uniform1f(l, v); else gl['uniform' + v.length + 'fv'](l, v); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, sai ? sai.f : null); gl.viewport(0, 0, sai ? sai.w : this.cv.width, sai ? sai.h : this.cv.height); gl.drawArrays(gl.TRIANGLES, 0, 3);
  },
  loc(P, n) { return n in P.u ? P.u[n] : P.u[n] = this.gl.getUniformLocation(P.p, n); },
  // medidas neutras; cada plano muda só o que precisa
  BASE: { foco: [.5, .5, .3, .8], des: 0, tudo: 0, zoom: 0, zc: [.5, .5], pan: [0, 0], ca: .01, grao: .055, gota: 0, exp: 1, risco: .4, bri: 1, sol: null, fx: .16, sat: 1.04, con: .3, pe: 1, som: [-.02, .02, .05], luz: [.05, .02, -.04], veu: [0, 0, 0, 0], corte: .8 },
  passa(src, t, o) {
    const gl = this.gl, W = src.width, H = src.height, p = Object.assign({}, this.BASE, o); p.veu = p.veu || this.BASE.veu; if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.src); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D);
    this.trata(W, H, t, p);
  },
  // o tratamento em si, com a imagem já guardada em this.src
  trata(W, H, t, p) {
    const gl = this.gl, w = W / 4, h = H / 4, a = this.alvo('a', w, h), b = this.alvo('b', w, h), c = this.alvo('c', w / 4, h / 4), d = this.alvo('d', w / 4, h / 4), r = this.alvo('r', w / 4, h), r2 = this.alvo('r2', w / 4, h), f = this.alvo('f', w / 2, h / 2);
    this.passo('claro', [['uI', this.src]], a, { uCorte: p.corte }); if (p.sol) this.passo('feixe', [['uI', a.t]], f, { uS: [p.sol[0], p.sol[1]], uT: t % 1 });
    this.passo('borra', [['uI', a.t]], r, { uD: [2.2 / w, 0] }); this.passo('borra', [['uI', r.t]], r2, { uD: [2 / r.w, 0] }); this.passo('borra', [['uI', r2.t]], r, { uD: [5 / r.w, 0] });
    this.passo('borra', [['uI', a.t]], b, { uD: [1 / w, 0] }); this.passo('borra', [['uI', b.t]], a, { uD: [0, 1 / h] }); this.passo('borra', [['uI', a.t]], c, { uD: [1 / c.w, 0] }); this.passo('borra', [['uI', c.t]], d, { uD: [0, 1 / c.h] }); this.passo('borra', [['uI', d.t]], c, { uD: [1.6 / c.w, 0] }); this.passo('borra', [['uI', c.t]], d, { uD: [0, 1.6 / c.h] });
    this.passo('final', [['uI', this.src], ['uA', a.t], ['uB', d.t], ['uR', r.t], ['uF', f.t]], null, { uT: t, uAsp: W / H, uDes: p.des, uTudo: p.tudo, uZoom: p.zoom, uZc: p.zc, uPan: p.pan, uPx: [1 / W, 1 / H], uCa: p.ca, uGrao: p.grao, uGota: p.gota, uExp: p.exp, uRisco: p.risco, uBri: p.bri, uFx: p.sol ? p.fx * p.sol[2] : 0, uSat: p.sat, uCon: p.con, uPe: p.pe, uFoco: p.foco, uSom: p.som, uLuz: p.luz, uVeu: p.veu });
  }
};
