'use strict';
// Olho: a imagem do jogo inteiro passa por aqui antes de chegar à tela, como nos jogos grandes.
// 1) sombras das tochas: cada pixel anda até as quatro luzes mais fortes e vê se há um tronco no caminho; 2) luz com relevo, tirado da própria pintura;
// 3) brilho que vaza, exposição automática, cor de cada mundo, calor, gelo e gotas na lente. Nas lutas de chefe quem manda é a lente do cinema.js
const Olho = {
  ok: undefined, on: 0, nv: 3, flash: [], ondas: [], ca: 0, zoom: 0, mal: 0, OC: 5, N: 10,
  VS: '#version 300 es\nin vec2 aP;out vec2 u;void main(){u=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}',
  // sombras: 4 luzes, uma por canal
  FS1: `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uM;uniform vec4 uL[4];uniform vec2 uA;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float s(vec4 l,float j){if(l.w<=0.)return 1.;vec2 d=l.xy-u;if(length(d*uA)>l.z)return 1.;float a=0.;for(int i=0;i<16;i++){float t=(float(i)+j)/16.;a+=texture(uM,u+d*t*.93).r*smoothstep(0.,.10,t);}return exp(-a*1.15);}
void main(){float j=h(gl_FragCoord.xy);o=vec4(s(uL[0],j),s(uL[1],j),s(uL[2],j),s(uL[3],j));}`,
  FS2: `#version 300 es
precision highp float;in vec2 u;out vec4 cor;uniform sampler2D uI,uS;uniform vec2 uR;uniform vec4 uL[10],uO[4];uniform vec3 uC[10],uSom,uLuz;uniform float uT,uOn,uNo,uRel,uBri,uSat,uCon,uCa,uZoom,uCalor,uGelo,uGota,uMal,uNit,uGrao;uniform int uNL;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p){return vec2(h1(p),h1(p+37.7));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec3 claro(vec2 p,float l){vec2 e=exp2(l)/uR*.62;vec3 c=(textureLod(uI,p+e,l).rgb+textureLod(uI,p-e,l).rgb+textureLod(uI,p+vec2(e.x,-e.y),l).rgb+textureLod(uI,p+vec2(-e.x,e.y),l).rgb)*.25;return c*smoothstep(.70,1.,max(c.r,max(c.g,c.b)));}
void main(){
  vec2 a=vec2(uR.x/uR.y,1.),p=.5+(u-.5)*(1.-uZoom),px=1./uR;float br=0.;
  for(int i=0;i<4;i++){vec4 o=uO[i];if(o.w<=0.)continue;vec2 d=(p-o.xy)*a;d.y*=1.3;float l=length(d)+1e-4,w=(l-o.z)/(.012+o.z*.2),q=exp(-w*w);p-=d/l/a*q*w*o.w*.03;br+=q*o.w*.10;}
  if(uCalor>0.)p+=vec2(sin(p.y*82.-uT*6.+sin(p.x*19.+uT)*2.),0.)*.00065*uCalor*smoothstep(.15,.9,u.y);
  if(uGota>0.)for(int i=0;i<2;i++){float e=i==0?7.:12.;vec2 z=u*a*e,id=floor(z),f=fract(z)-.5,r=h2(id+float(i)*51.);float t=fract(uT*.11+r.x*7.),v=step(.86,h1(id+floor(uT*.11+r.x*7.)*3.1+9.))*smoothstep(1.,.35,t)*smoothstep(0.,.04,t);vec2 d=f-(r-.5)*.5+vec2(0.,t*.16);float l=length(d*vec2(1.2,1.))/.17;p-=d*smoothstep(1.,.2,l)*v*.09*uGota;}
  vec2 q=u-.5,o=q*(.0004+dot(q*a,q*a)*.010)*uCa;vec3 b0=texture(uI,p).rgb,c=uCa>.02?vec3(texture(uI,p+o).r,b0.g,texture(uI,p-o).b):b0;
  float x1=lu(texture(uI,p+vec2(px.x,0.)).rgb),x0=lu(texture(uI,p-vec2(px.x,0.)).rgb),y1=lu(texture(uI,p+vec2(0.,px.y)).rgb),y0=lu(texture(uI,p-vec2(0.,px.y)).rgb),L=lu(b0);
  c+=c*clamp((L-(x1+x0+y1+y0)*.25)*uNit,-.16,.16)/max(L,.12);
  // luzes com relevo
  if(uNL>0){vec2 g=(vec2(x1-x0,y1-y0)*.6+vec2(lu(textureLod(uI,p+vec2(px.x*3.,0.),1.5).rgb)-lu(textureLod(uI,p-vec2(px.x*3.,0.),1.5).rgb),lu(textureLod(uI,p+vec2(0.,px.y*3.),1.5).rgb)-lu(textureLod(uI,p-vec2(0.,px.y*3.),1.5).rgb)))*uRel;vec3 n=normalize(vec3(-g,1.)),lz=vec3(0.),ba=c+.035;vec4 sb=texture(uS,u);float es=0.;
    for(int i=0;i<10;i++){if(i>=uNL)break;vec4 l=uL[i];vec2 d=(l.xy-p)*a;d.y*=1.25;float r=length(d)/l.z;if(r>=1.)continue;float f=(1.-r)*(1.-r),s=i<4?sb[i]:1.;vec3 D=normalize(vec3(d,l.z*.30));float k=max(dot(n,D),0.),e=pow(max(dot(n,normalize(D+vec3(0.,0.,1.))),0.),26.)*.35;lz+=uC[i]*(k*1.15+e-.35)*f*s*l.w;es+=(1.-s)*f*l.w;}
    c*=1.-clamp(es*.95,0.,.62)*uNo;c+=ba*lz*(1.-.62*smoothstep(.3,.85,L));}
  vec3 b=claro(p,2.)*.42+claro(p,4.)*.55+claro(p,6.)*.6;c+=b*uBri*(1.-c*.75);c+=br*uLuz;
  // exposição: o olho fecha no claro e abre no escuro
  float md=lu(textureLod(uI,vec2(.5),12.).rgb);c*=mix(1.,clamp(.47/max(md,.05),.80,1.06),.75);c=mix(c,1.-exp(-c*1.9)*(1.+c*.35),smoothstep(.62,1.15,max(c.r,max(c.g,c.b))));
  float l=lu(c);c=mix(vec3(l),c,uSat*(1.-uMal*.72));c=mix(c,c*c*(3.-2.*c),uCon);l=clamp(l,0.,1.);c+=uSom*(1.-l)*(1.-l)+(uLuz-.5)*l*l*.13;
  float bo=length(q*vec2(1.02,1.12))*1.42;
  if(uGelo>0.){float g=ns(u*a*9.)*.5+ns(u*a*23.)*.3+ns(u*a*57.)*.2,k=smoothstep(1.02-uGelo*.42,1.25-uGelo*.2,bo+(g-.5)*.55);c=mix(c,vec3(.74,.88,1.)*(.62+g*.6),k*.72*uGelo);}
  c=mix(c,vec3(.36,.0,.03),uMal*smoothstep(.55,1.15,bo)*(.55+.2*sin(uT*5.2)));c+=(h1(gl_FragCoord.xy+floor(mod(uT,60.)*24.)*vec2(37.,17.))-.5)*uGrao;
  cor=vec4(mix(b0,c,uOn),1.);
}`,
  // cor de cada mundo: [sombra, luz, saturação, contraste, brilho]
  COR: {
    mata: [[-.004, .014, .022], [1, .93, .74], 1.10, .20, .34], rata: [[.0, .02, .032], [1, .9, .66], 1.08, .2, .5], gruta: [[.0, .008, .03], [.66, .86, 1], 1.05, .16, .6],
    egito: [[.018, .004, .026], [1, .86, .62], 1.06, .18, .3], tumba: [[.014, .006, .02], [1, .8, .5], 1.04, .18, .6], grecia: [[.0, .012, .036], [1, .94, .80], 1.14, .26, .22], norte: [[.0, .014, .04], [.86, .94, 1], 1.02, .24, .3], piratas: [[.0, .014, .034], [1, .93, .80], 1.16, .24, .22]
  },
  vivo() { return this.ok === true && this.nv > 0 && Gfx.hq && !!Ajustes.v.lente && !Cine.C && (G.mode === 'play' || G.mode === 'dead') && !cv.classList.contains('sonho') && !this.gl.isContextLost(); },
  luz(x, y, r, c, l = .3, f = 1) { if (this.flash.length > 7) this.flash.shift(); this.flash.push({ x, y, r, c, t: 0, l, f }); },
  onda(x, y, f = 1, l = .5) { if (this.ondas.length > 3) this.ondas.shift(); this.ondas.push({ x, y, f, t: 0, l }); },
  // ---------- preparo, sem travar: a placa monta o programa em segundo plano ----------
  inicia() {
    if (this.ok !== undefined) return; if (Cine.ok === null && !Ajustes.v.cine && Gfx.hq && Ajustes.v.lente) { const n = Cine.nivel; Cine.nivel = () => 3; try { Cine.prepara(); } finally { Cine.nivel = n; } } if (!Cine.gl || !Cine.ok) return; const gl = this.gl = Cine.gl; this.ok = false;
    try {
      this.par = gl.getExtension('KHR_parallel_shader_compile'); const faz = f => { const P = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, this.VS], [gl.FRAGMENT_SHADER, f]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); gl.attachShader(P, q); } gl.bindAttribLocation(P, 0, 'aP'); gl.linkProgram(P); return P; };
      this.P1 = faz(this.FS1); this.P2 = faz(this.FS2); this.ok = 'meio';
    } catch (e) { this.erro = e; }
  },
  pronto() {
    if (this.ok !== 'meio') return this.ok === true; const gl = this.gl; if (this.par && !(gl.getProgramParameter(this.P1, this.par.COMPLETION_STATUS_KHR) && gl.getProgramParameter(this.P2, this.par.COMPLETION_STATUS_KHR))) return false; this.ok = false;
    for (const P of [this.P1, this.P2]) if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { this.erro = gl.getAttachedShaders(P).map(s => gl.getShaderInfoLog(s)).join(' ') + gl.getProgramInfoLog(P); console.warn('Imagem de cinema desligada: ' + this.erro); return false; }
    this.U = new Map([[this.P1, {}], [this.P2, {}]]); this.t0 = Cine.tx || (Cine.tx = gl.getParameter(gl.TEXTURE_BINDING_2D)); const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, v); return t; };
    this.tM = tex(); this.tS = tex(); this.fb = gl.createFramebuffer(); this.sw = 0; gl.bindTexture(gl.TEXTURE_2D, this.t0); this.on = 0; return this.ok = true;
  },
  u(n, x, v = 0) { const M = this.U.get(this.pr), gl = this.gl; let l = M[n]; if (l === undefined) l = M[n] = gl.getUniformLocation(this.pr, n); if (!l) return; if (typeof x === 'number') gl.uniform1f(l, x); else gl['uniform' + (v || x.length) + 'fv'](l, x); },
  // troncos, pedras e casas que fazem sombra, vistos de cima e em tamanho pequeno
  mascara(x0, y0, vw, vh) {
    const w = Math.ceil(vw / this.OC), h = Math.ceil(vh / this.OC), c = this.oc || (this.oc = mkCanvas(1, 1)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const q = c.getContext('2d'), z = w / vw; q.setTransform(1, 0, 0, 1, 0, 0); q.fillStyle = '#000'; q.fillRect(0, 0, w, h); q.setTransform(z, 0, 0, z, -x0 * z, -y0 * z); q.fillStyle = '#fff'; q.beginPath();
    World.query(x0 - 120, y0 - 120, x0 + vw + 120, y0 + vh + 120, o => { const d = ODEF[o.type]; if (!d.r || d.flat || d.sem || GLOW[o.type] || /^(fogueira|braseiro|lareira|forno|fogao)/.test(o.type)) return; const r = d.r * o.s * .9, x = o.x, y = o.y + (OY[o.type] || 0); q.moveTo(x + r, y); q.ellipse(x, y, r + (d.cap || 0) * o.s, r * .72, 0, 0, TAU); }); q.fill();
    const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.tM); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  },
  junta(X, Y, vw, vh, nt) { // as luzes que contam, da mais forte para a mais fraca
    const L = [], p = G.p, esc = Math.max(nt, (G.gl || 0) * .7, World.map === 'gruta' || World.map === 'tumba' || World.map === 'submundo' ? .9 : 0); if (esc > .12) for (const [x, y, r, fria] of G.luzes || G.fires || []) { const eu = p && hyp(x - p.x, y - p.y + 20) < 3; L.push([x, y, r * 1.25, eu && fria ? .22 * esc : (fria ? .55 : 1.15) * esc, fria ? [.62, .80, 1] : [1, .60, .26], 1]); }
    for (const s of G.shots) { const c = this.TIRO[s.type]; if (c) L.push([s.x, s.y - 20, 170, .8, c, 0]); } for (const f of this.flash) { const k = 1 - f.t / f.l; L.push([f.x, f.y, f.r, 1.5 * k * k * f.f, f.c, 0]); }
    return L.filter(l => l[0] > X - l[2] && l[0] < X + vw + l[2] && l[1] > Y - l[2] && l[1] < Y + vh + l[2]).sort((a, b) => b[5] - a[5] || b[3] * b[2] - a[3] * a[2] || a[0] - b[0]).slice(0, this.N);
  },
  TIRO: { fogo: [1, .5, .18], brasa: [1, .5, .18], chama: [1, .45, .14], agua: [.35, .75, 1], luz: [.6, 1, .85], sol: [1, .8, .4], onda: [.6, .9, 1], plasma: [.5, .7, 1], verde: [.45, 1, .4], feitico: [.75, .5, 1], nota: [1, .75, .9] },
  passa() {
    if (this.ok === undefined) this.inicia(); if (!this.pronto() || !this.vivo()) { this.on = 0; return; }
    const gl = this.gl, c = Cine.cv, V = G.view, X = G.cam.x - V.w / 2, Y = G.cam.y - V.h / 2, nt = nightAmt(), T3 = gl.TEXTURE_2D, sx = x => (x - X) / V.w, sy = y => 1 - (y - Y) / V.h, tr = Cine.aj('tremor'), K = this.COR[World.map] || this.COR.mata, p = G.p;
    if (c.width !== G.W || c.height !== G.H) { c.width = G.W; c.height = G.H; } const L = this.nv > 1 ? this.junta(X, Y, V.w, V.h, nt) : [], A = new Float32Array(40), B = new Float32Array(30); L.forEach((l, i) => { A.set([sx(l[0]), sy(l[1]), l[2] / V.h, l[3]], i * 4); B.set(l[4], i * 3); }); const som = this.nv > 2 && L.some((l, i) => i < 4 && l[5]);
    gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE0);
    if (som) { // 1: sombras em um quarto do tamanho
      this.mascara(X, Y, V.w, V.h); const w = Math.ceil(G.W / 4), h = Math.ceil(G.H / 4); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); if (this.sw !== w || this.sh !== h) { this.sw = w; this.sh = h; gl.bindTexture(T3, this.tS); gl.texImage2D(T3, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, T3, this.tS, 0); }
      gl.bindTexture(T3, this.tM); gl.viewport(0, 0, w, h); this.pr = this.P1; gl.useProgram(this.P1); const S = A.slice(0, 16); L.forEach((l, i) => { if (i < 4 && !l[5]) S[i * 4 + 3] = 0; }); this.u('uL', S, 4); this.u('uA', [V.w / V.h, 1]); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    gl.viewport(0, 0, G.W, G.H); this.pr = this.P2; gl.useProgram(this.P2); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(T3, this.tS); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(T3, this.t0); gl.texImage2D(T3, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(T3);
    const M = this.U.get(this.P2); if (!M.fix) { M.fix = 1; gl.uniform1i(gl.getUniformLocation(this.P2, 'uI'), 0); gl.uniform1i(gl.getUniformLocation(this.P2, 'uS'), 1); M.nl = gl.getUniformLocation(this.P2, 'uNL'); }
    const O = new Float32Array(16); this.ondas.forEach((o, i) => { const q = o.t / o.l; O.set([sx(o.x), sy(o.y), .02 + (1 - (1 - q) ** 2) * .34 * o.f, (1 - q) * o.f * (.35 + .65 * tr)], i * 4); });
    const vida = p && G.mode === 'play' ? p.hp / p.maxhp : 1, dia = 1 - nt; this.mal = lerp(this.mal, vida < .28 ? 1 - vida / .28 * .6 : 0, .06); this.on = Math.min(1, this.on + .03);
    gl.uniform1i(M.nl, L.length); this.u('uL', A, 4); this.u('uC', B, 3); this.u('uO', O, 4); this.u('uR', [G.W, G.H]); this.u('uT', G.t % 3600); this.u('uOn', this.on); this.u('uNo', som ? 1 : 0); this.u('uRel', 2.6); this.u('uBri', K[4] * (1 + nt * .9)); this.u('uSat', K[2]); this.u('uCon', K[3] * (1 - nt * .5)); this.u('uSom', K[0]); this.u('uLuz', K[1]);
    this.u('uCa', this.ca * tr); this.u('uZoom', this.zoom * .02 * tr); this.u('uCalor', World.map === 'egito' ? dia * smooth(.08, .2, G.clock) * (1 - smooth(.5, .6, G.clock)) : 0); this.u('uGelo', World.map === 'norte' ? clamp(1 - (Norte.cal || 100) / 45, 0, 1) : 0); this.u('uGota', World.map === 'norte' || World.map === 'gruta' || World.map === 'tumba' || World.map === 'submundo' ? 0 : G.rain); this.u('uMal', this.mal); this.u('uNit', G.drs < 1 ? .9 : .28); this.u('uGrao', .014);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.useProgram(Cine.P); gl.bindTexture(T3, this.t0); Cine.mostra(true);
  },
  tick(dt) { for (const k of ['flash', 'ondas']) { const L = this[k]; if (!L.length) continue; for (const o of L) o.t += dt; if (L.some(o => o.t >= o.l)) this[k] = L.filter(o => o.t < o.l); } this.ca *= Math.exp(-6 * dt); this.zoom *= Math.exp(-8 * dt); }
};
// ================= ritmo: o jogo baixa a resolução aos poucos antes de tirar efeitos, e volta quando dá =================
const Ritmo = {
  g: 0, md: 14, ruim: 0, bom: 0, calma: 6, volta: 40, E: [[1, 3], [.86, 3], [.86, 2], [.74, 2], [.74, 1], [.64, 0]],
  aplica(n) { this.g = n; const [r, v] = this.E[n]; Olho.nv = v; this.calma = 1.2; try { localStorage.setItem('amazonia-ritmo', n); } catch (e) { } if ((G.drs || 1) !== r) { G.drs = r; resize(); } },
  passa(ms) {
    if (document.hidden || UI.open || G.mode !== 'play' || ms > 250 || ms < 1) return; const s = ms / 1000; if (this.calma > 0) { this.calma -= s; this.md = 14; return; } this.md = this.md * .96 + ms * .04;
    if (!Gfx.hq) { const r = this.md > 38 ? .8 : 1; if (!this.sem) { this.sem = 1; if ((G.drs || 1) !== 1) { G.drs = 1; resize(); } this.calma = 1.5; } else if (r < (G.drs || 1)) { G.drs = r; resize(); this.calma = 2; } return; } // modo leve: o peso é do processador, a resolução volta
    if (this.md > 40 && this.g < this.E.length - 1) { if ((this.ruim += s) > .7) { this.ruim = 0; this.volta = 1e9; this.aplica(this.E.length - 1); } return; } // muito lento: vai direto ao fim da escada
    if (this.md > 21) { this.bom = 0; if ((this.ruim += s) > 1.4 && this.g < this.E.length - 1) { this.ruim = 0; if (this.subiu > 0) this.volta = 1e9; this.aplica(this.g + 1); } } else { this.ruim = Math.max(0, this.ruim - s); if (this.subiu > 0) this.subiu -= s; if (this.g && this.md < 17.6 && (this.bom += s) > this.volta) { this.bom = 0; this.subiu = 8; this.aplica(this.g - 1); } }
  }
};
{ const d = draw; draw = function () { d(); Olho.passa(); }; const u = updFx; updFx = function (dt) { u(dt); Olho.tick(dt); };
  const a = Gfx.auto; Gfx.auto = function (dt) { if (Ritmo.g < Ritmo.E.length - 1 && !Cine.C) this.slow = Math.min(this.slow, 1); else if (Ritmo.md > 40 && this.slow > 1) this.slow += dt * 1.5; a.call(this, dt); };
  let un = 0; const q = quadro; quadro = function (n) { if (un) Ritmo.passa(n - un); un = n; q(n); };
  const s = start; start = function (...x) { if (!Ritmo.leu) { Ritmo.leu = 1; let n = 0; try { n = +localStorage.getItem('amazonia-ritmo') || 0; } catch (e) { } if (n > 0 && n < Ritmo.E.length) Ritmo.aplica(n); } Ritmo.calma = Math.min(9, Ritmo.g ? 5 : 9); return s.apply(this, x); }; const t = Hist.travel; Hist.travel = function (...x) { Ritmo.calma = 7; Olho.on = 0; return t.apply(this, x); }; }
