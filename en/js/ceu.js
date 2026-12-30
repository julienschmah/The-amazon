'use strict';
// O céu do Egito visto na água: a câmera olha de cima, então o céu aparece refletido no Nilo, nos canais e nos oásis, em luz de verdade (HDR),
// com sol, nuvens, pôr do sol, lua e estrelas. As margens, os templos, os bichos e o herói também aparecem refletidos e balançam com a onda.
// Depois da noite do jogo vem um segundo passo, que só soma luz: brilho do sol na água, estrelas e raios de sol. Sem WebGL 2 fica a água de antes.
const Ceu = {
  ok: undefined, q: 1, dx: 0, dy: 0, MW: 96, MH: 72,
  VS: '#version 300 es\nin vec2 a;out vec2 uv;void main(){uv=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}',
  FS: `#version 300 es
precision highp float;precision highp sampler2D;
in vec2 uv;out vec4 o;uniform sampler2D N,A,F;uniform vec4 V;uniform vec2 O;uniform vec3 S,D;uniform float T,PS;uniform vec3 R0,R1,PD;uniform vec2 BR;uniform sampler2D H;uniform float HK;
// H sombra das árvores que cai na água, HK a força dela
float sombra(vec2 n){if(HK<.01)return 0.;vec2 b=uv+n*vec2(.010,.014),k=vec2(.0045,.0075);float a=(texture(H,b).a*2.+texture(H,b+k).a+texture(H,b-k).a+texture(H,b+vec2(k.x,-k.y)).a+texture(H,b+vec2(-k.x,k.y)).a)/6.;return clamp(a*1.15,0.,1.)*HK;}
// N ruído, A água e pedra em volta da tela, F o que se reflete. V a parte do mapa na tela, S direção do sol ou da lua, D: noite, hora dourada, força da tempestade
vec4 nz(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture(N,(i+f+.5)/256.);}
vec4 rd(vec2 i){return texelFetch(N,ivec2(mod(i,256.)),0);}
vec2 mapa(vec2 p){return texture(A,((p-O)*2.+.5)/vec2(96.,72.)).xy;}
float fb(vec2 p){return nz(p).x*.5+nz(p*2.03+7.).y*.27+nz(p*4.1+3.).z*.15+nz(p*8.3).w*.08;}
vec3 ceu(vec3 d,vec2 par,out float nu){
  float e=clamp(d.y,0.,1.),n=D.x,g=D.y;vec3 zen=mix(mix(vec3(.045,.19,.56),vec3(.13,.13,.40),g),vec3(.006,.013,.05),n),hor=mix(mix(vec3(.62,.72,.80),vec3(1.7,.62,.20),g),vec3(.02,.045,.12),n);
  float k=pow(1.-e,mix(2.6,1.7,g));vec3 c=mix(zen,hor,k);c=mix(c,vec3(1.25,.36,.42),g*(1.-n)*smoothstep(.75,.4,e)*smoothstep(.1,.5,e)*.5);
  float sd=max(dot(d,S),0.);vec3 sol=mix(mix(vec3(1.,.93,.78),vec3(1.,.52,.2),g),vec3(.62,.75,1.),n);
  c+=sol*(pow(sd,9.)*mix(.05,1.0,g)+pow(sd,90.)*mix(.35,1.9,g))*mix(1.,.07,n);
  vec2 q=d.xz/(d.y+.22)*1.5+par+vec2(T*.012,T*.005);float a=fb(q),b=fb(q-S.xz*.16);nu=smoothstep(mix(.52,.47,max(g,n)),.74,a);float lz=clamp((a-b)*4.+.55,0.,1.);
  vec3 cl=mix(mix(vec3(.50,.56,.68),vec3(1.35,1.32,1.28),lz),mix(vec3(.42,.20,.36),vec3(2.9,1.15,.45),lz),g);cl=mix(cl,mix(vec3(.012,.02,.05),vec3(.10,.13,.22),lz),n);c=mix(c,cl,nu*.86);
  c=mix(c,vec3(.62,.38,.18)*mix(1.,.12,n),D.z*.75);return c;}
vec3 astros(vec3 d,vec2 par,float nu){vec2 q=d.xz/(d.y+.3)*26.+par*4.;vec3 c=vec3(0.);for(int i=0;i<2;i++){vec2 z=q*(i==0?1.:2.1),id=floor(z),f=fract(z);vec4 r=rd(id+float(i)*91.);if(r.x>.62){float l=length(f-.2-r.yz*.6);c+=mix(vec3(.7,.82,1.),vec3(1.,.86,.66),r.w)*smoothstep(.13,.0,l)*(.35+1.5*r.w*r.w)*(.65+.35*sin(T*(1.5+r.y*3.)+r.z*40.));}}
  float vl=smoothstep(.45,.0,abs(dot(q,vec2(.034,.021))-.35+(nz(q*.05).x-.5)*.5));c+=vec3(.10,.10,.19)*vl*fb(q*.16)*1.5;return c*(1.-nu);}
float al(vec2 p,float c){return nz(p*vec2(.75,1.25)+vec2(T*.16,T*.23)).x*1.05+nz(p*vec2(1.5,2.6)+vec2(-T*.32,T*.27)).y*.5+(nz(p*vec2(3.6,6.2)+vec2(T*.5,-T*.42)).z*.23+nz(p*vec2(8.,13.)+vec2(-T*.7,T*.8)).w*.1)*c;}
vec4 refl(vec2 p,float h0){float e=.1;vec2 k=vec2(al(p+vec2(e,0.),.25)-al(p-vec2(e,0.),.25),al(p+vec2(0.,e),.25)-al(p-vec2(0.,e),.25))/e*.5;vec2 b=uv+k*vec2(.0055,.0075),y=vec2(0.,.0035),x=vec2(.0016,0.);return (texture(F,b)*2.+texture(F,b+y)+texture(F,b-y)+texture(F,b+y*2.2+x)+texture(F,b-y*2.2-x))/6.;}
void main(){
  vec2 p=V.xy+uv*V.zw,m=mapa(p);float w=m.x,mask=smoothstep(.0,.16,w)*smoothstep(.12,-.12,m.y);vec3 c=vec3(0.);float af=1.;
  vec3 sol=mix(mix(vec3(1.,.93,.76),vec3(1.,.56,.24),D.y),vec3(.62,.76,1.),D.x);
  if(w>-.35){
    float d=smoothstep(0.,2.6,w),am=mix(.13,.27,d)*(1.+D.z*1.6),e=.06,h0=al(p,1.);vec2 n=vec2(al(p+vec2(e,0.),1.)-h0,al(p+vec2(0.,e),1.)-h0)/e*am;
    vec3 r=normalize(vec3((uv.x-.5)*1.15-n.x*.62,.80,.72+(.5-uv.y)*.95+n.y*.62));vec2 par=V.xy*.012;float nu;vec3 s=ceu(r,par,nu);
    float so=sombra(n)*(1.-.42*smoothstep(.60,.74,nz(p*2.6+n*1.5+vec2(sin(T*.6)*.25,T*.05)).x));float gl=max(dot(r,S),0.),br=(pow(gl,420.)*8.+pow(gl,60.)*mix(.07,.20,D.y))*mix(.36,1.,D.y);vec2 cp=p*vec2(5.,8.)+n*5.+vec2(T*.12,0.);vec4 rr=rd(floor(cp));float fa=smoothstep(.33,.05,length(fract(cp)-.5))*step(.86,rr.x)*pow(max(sin(T*(1.+rr.y*2.4)+rr.z*40.),0.),9.)*smoothstep(.55,.96,gl);
    br*=1.-so*.92;fa*=1.-so*.92;
    if(PS<.5){
      float dia=mix(1.,.16,D.x);vec3 fu=mix(R0,R1,smoothstep(-.1,1.7,w))*mix(vec3(1.),vec3(1.25,.72,.62),D.y)*dia;
      float ca=nz(p*2.1+n*1.6+vec2(T*.13,T*.1)).x-nz(p*2.3-n*1.4-vec2(T*.11,-T*.12)).y;fu+=vec3(.42,.55,.40)*smoothstep(.09,.0,abs(ca))*(1.-smoothstep(.1,1.3,w))*dia*.42;
      float fr=clamp(.40+.26*(1.-uv.y)+dot(n,vec2(.2,-.62)),.16,.86)*(BR.x>0.?mix(BR.y>0.?.58:.46,1.,D.x):1.);br*=BR.x>0.?mix(.4,1.,max(D.x,D.y)):1.;c=mix(fu,s,fr)+sol*(br*mix(1.,.3,D.x)*(1.-nu*.8)+fa*2.4);
      // parede de pedra refletida ao pé da falésia
      vec2 pr=p+n*vec2(.6,.35);float h=9.;for(int i=1;i<15;i++){float t=float(i)*.34;if(mapa(pr-vec2(0.,t)).y>0.){h=t;break;}}
      if(h<5.){h=max(h-1.75,0.);float z=h+.2*nz(pr*1.2).x,f=fract(z*2.9);vec3 k=mix(vec3(.13,.06,.03),vec3(.36,.19,.09),smoothstep(0.,.3,f)*smoothstep(1.,.6,f))*mix(1.,.2,D.x);k=mix(vec3(dot(k,vec3(.33))),k,PD.x)*PD.yzz;c=mix(c,k,smoothstep(2.9,1.7,h)*.78);}
      vec4 q=refl(p,h0);vec3 qc=q.rgb/max(q.a,.02);qc*=qc;c=mix(c,qc*mix(vec3(.78,.86,.88),vec3(.42,.5,.62),D.x)+fu*.12,q.a*(.70+.14*smoothstep(-.5,.5,n.y)));
      // espuma: línguas que vão e vêm na margem e cristas no mar aberto
      if(BR.x>0.){float on=w-.16-.14*sin(T*.7+nz(p*.35).x*9.),re=nz(p*3.1+vec2(T*.15,-T*.1)).x*.6+nz(p*7.3-vec2(T*.2,0.)).y*.4,es=smoothstep(.22,.0,abs(on)+(re-.5)*.34)*smoothstep(-.12,.02,w);
        es+=smoothstep(.1,.0,abs(w-.62-.1*sin(T*.7+1.6+nz(p*.35).x*9.))+(re-.38)*.3)*.55;es*=BR.x;es+=smoothstep(.80,.93,nz(p*vec2(.5,1.1)+vec2(T*.1,T*.16)).x*.55+re*.5)*BR.y*smoothstep(1.4,3.,w);
        c=mix(c,vec3(.95,.98,1.)*mix(mix(vec3(1.),vec3(1.2,.8,.6),D.y),vec3(.12,.16,.26),D.x),clamp(es,0.,.86));}
      c*=mix(vec3(1.),vec3(.09,.17,.16),so);
      c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));o=vec4(c,1.);return;}
    vec4 q=refl(p,h0);float li=(1.-q.a*.85)*mask;c+=sol*(pow(gl,420.)*mix(.7,1.2,D.y)*(1.-nu*.8)*mix(1.,.5,D.x)+fa*mix(.5,.6,D.x))*li*(1.-so*.9);
    if(D.x>.02)c+=(astros(r,par,nu)*.95+s*.55)*D.x*li;
  }else if(PS<.5){o=vec4(.03,.2,.25,1.);return;}
  // raios de sol pela poeira
  vec2 cs=vec2(S.x>0.?1.12:-.12,-.22),v=uv-cs;v.x*=V.z/V.w;float an=atan(v.y,abs(v.x)),l=length(v),ra=nz(vec2(an*7.+T*.02,3.)).x*.6+nz(vec2(an*17.-T*.035,8.)).y*.4;
  c+=sol*smoothstep(.42,.86,ra)*smoothstep(1.75,.1,l)*(1.-D.x)*(1.-D.z)*mix(.04,.12,D.y);c+=sol*smoothstep(1.25,.0,l)*(1.-D.x)*mix(.015,.05,D.y);
  c=c/(1.+max(max(c.r,c.g),c.b)*.35);o=vec4(c,max(max(c.r,c.g),c.b));
}`,
  inicia() {
    if (this.ok !== undefined) return this.ok; this.ok = false; if (/[?&]semgl/.test(location.search)) return false; try {
      const c = this.cv = this.cv || document.createElement('canvas'), gl = this.gl = this.gl || c.getContext('webgl2', { alpha: true, antialias: false, depth: false, premultipliedAlpha: true, preserveDrawingBuffer: false, failIfMajorPerformanceCaveat: true }); if (!gl) return false;
      const sh = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); return q; }, p = this.p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, this.VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, this.FS)); gl.linkProgram(p); this.par = gl.getExtension('KHR_parallel_shader_compile'); this.ok = 'meio';
      if (!c.ouve) { c.ouve = 1; c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ok = false; }); c.addEventListener('webglcontextrestored', () => { this.ok = undefined; if (Egito.em()) this.inicia(); }); }
    } catch (e) { console.warn('Sky turned off: ' + e.message); this.ok = false; } return this.ok;
  },
  pronto() {
    if (this.ok !== 'meio') return this.ok === true; const gl = this.gl, p = this.p; if (this.par && !gl.isContextLost() && !gl.getProgramParameter(p, this.par.COMPLETION_STATUS_KHR)) return false; try {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) || gl.getShaderInfoLog(gl.getAttachedShaders(p)[1]) || 'programa');
      gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      this.u = {}; for (const n of ['V', 'O', 'S', 'D', 'T', 'PS', 'R0', 'R1', 'PD', 'BR', 'HK']) this.u[n] = gl.getUniformLocation(p, n); 'NAFH'.split('').forEach((n, i) => gl.uniform1i(gl.getUniformLocation(p, n), i));
      this.tx = [0, 1, 2, 3].map(i => { const t = gl.createTexture(), w = i ? gl.CLAMP_TO_EDGE : gl.REPEAT; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, w], [gl.TEXTURE_WRAP_T, w]]) gl.texParameteri(gl.TEXTURE_2D, a, v); return t; });
      const R = rng(4127), d = new Float32Array(256 * 256 * 4); for (let i = 0; i < d.length; i++) d[i] = R(); gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, 256, 256, 0, gl.RGBA, gl.FLOAT, d); this.mk = null; this.ok = true;
    } catch (e) { console.warn('Sky turned off: ' + e.message); this.ok = false; } return this.ok === true;
  },
  // cor da água: rasa, funda; pedra da margem [cor, luz, azul]; espuma [margem, mar aberto]
  AG: {
    egito: [[.12, .36, .31], [.008, .085, .125], [1, 1, 1], [0, 0]], mata: [[.17, .24, .10], [.022, .075, .058], [.5, .8, .8], [.35, 0]],
    grecia: [[.10, .52, .50], [.004, .11, .23], [.35, 1.7, 1.75], [.9, .4]], norte: [[.10, .25, .29], [.006, .05, .095], [.15, 1, 1.12], [.7, .45]], piratas: [[.13, .66, .60], [.004, .12, .25], [.7, 1.1, 1.05], [1, .42]]
  },
  pedra: (x, y) => World.muro ? World.sample(World.muro, x, y) : -9,
  vale() { return !!this.AG[World.map] && Gfx.hq && G.p && this.pronto(); },
  // onde está o sol: nasce de um lado, passa alto e se põe do outro; à noite é a lua
  sol() {
    const c = G.clock, n = nightAmt(), dia = n < .5, u = dia ? clamp(c / .64, 0, 1) : clamp((c - .66) / .34, 0, 1), x = lerp(.8, -.8, u), y = .42 + .95 * Math.sin(Math.PI * u) * (dia ? 1 : .55), l = hyp(x, y, .8), g = clamp(Math.max(smooth(.42, .58, c) * (1 - smooth(.66, .72, c)), 1 - smooth(.03, .15, c)), 0, 1); return { s: [x / l, y / l, .8 / l], n, g };
  },
  // a água, a pedra e a direção da luz mudam pouco: só reenvia o mapa quando a câmera anda meio bloco
  mapa(x0, y0) {
    const X = Math.floor(x0 / T * 2) - 10, Y = Math.floor(y0 / T * 2) - 10, k = X + '_' + Y; if (this.mk === k && this.mo === World.grid) return; this.mk = k; this.mo = World.grid; const W = this.MW, H = this.MH, n = World.GN, d = this.md || (this.md = new Float32Array(W * H * 4)); for (let j = 0, o = 0; j < H; j++) for (let i = 0; i < W; i++, o += 4) { const q = clamp(Y + j, 0, n - 1) * n + clamp(X + i, 0, n - 1); d[o] = World.grid[q]; d[o + 1] = World.muro ? World.muro[q] : -9; }
    const gl = this.gl; gl.activeTexture(gl.TEXTURE1); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, W, H, 0, gl.RGBA, gl.FLOAT, d); this.ox = X / 2; this.oy = Y / 2;
  },
  perto: (x, y, a) => a.some(q => World.waterAt(x, y + q) > .08 && Ceu.pedra(x, y + q) < 0),
  // figuras de ponta-cabeça: árvores, templos, barcos, o herói e quem estiver na margem
  espelho(x0, y0, vw, vh, w, h) {
    const c = this.rf || (this.rf = mkCanvas(1, 1)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const g = c.getContext('2d'), z = w / vw, L = []; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h);
    World.query(x0 - 260, y0 - 380, x0 + vw + 260, y0 + vh + 40, o => { const d = ODEF[o.type]; if (d.flat || !(d.tall || d.build || REFLETE.has(o.type))) return; if (o.rn === undefined) o.rn = this.perto(o.x, o.y, [4, 26, 60, 110, 170]); if (o.rn) L.push(o); }); L.sort((a, b) => a.y - b.y);
    for (const o of L) { const s = Spr.get(o.type, o.v); g.setTransform(o.s * z, 0, 0, -o.s * .82 * z, (o.x - x0) * z, (o.y + (o.type === 'barcae' || o.type === 'barcom' ? 46 * o.s : 3) - y0) * z); g.drawImage(s.c, -s.w / 2, -s.ay, s.w, s.h); }
    if (World.map === 'egito') for (const o of Vivos.L) if (o.k === 'barco' && Math.abs(o.x - x0 - vw / 2) < vw / 2 + 200 && Math.abs(o.y - y0 - vh / 2) < vh / 2 + 300) { const s = Spr.get('barcae', o.v % 3); g.setTransform(o.f * z, 0, 0, -.82 * z, (o.x - x0) * z, (o.y + 46 - y0) * z); g.drawImage(s.c, -s.w / 2, -s.ay, s.w, s.h); }
    const vira = (y, fn) => { g.save(); g.setTransform(z, 0, 0, -.86 * z, -x0 * z, (y + 2 - y0 + y * .86) * z); try { fn(g); } finally { g.restore(); } }, p = G.p; let n = Gfx.nf; if (!p.deep && this.perto(p.x, p.y, [2, 22, 48, 80])) vira(p.y, drawPlayer);
    let k = 0; for (const e of G.ents) if (k < 5 && !e.segs && !e.dead && e.x > x0 - 60 && e.x < x0 + vw + 60 && e.y > y0 - 90 && e.y < y0 + vh + 30 && !(e.def.water && World.waterAt(e.x, e.y) > 1) && this.perto(e.x, e.y, [2, 24, 56])) { k++; vira(e.y, q => drawEnt(q, e)); } Gfx.nf = n; if (this.barcos) this.barcos(g, z);
    const gl = this.gl; gl.activeTexture(gl.TEXTURE2); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  },
  // sombra das árvores na água: só as que ficam perto da margem. O mesmo rumo e o mesmo tamanho da sombra que cai na terra (Gfx.rumo)
  cai(o) { const h = SIZES[o.type] ? SIZES[o.type][2] * o.s : 90; for (const sx of [-1, -.5, 0, .5, 1]) for (const k of [.35, .7, 1]) if (World.waterAt(o.x + sx * h * k, o.y + h * k * (.5 + Math.abs(sx) * .12)) > .02) return true; return false; },
  naAgua(x0, y0, vw, vh, fn) { World.query(x0 - 420, y0 - 300, x0 + vw + 420, y0 + vh + 20, o => { const d = ODEF[o.type]; if (d.flat || !(d.tall || d.build)) return; if (o.sn === undefined) o.sn = this.cai(o); if (o.sn) fn(o, Spr.get(o.type, o.v)); }); },
  sombras(x0, y0, vw, vh, w, h) {
    const k = World.map === 'mata' ? (1 - nightAmt()) * (1 - G.rain * .6) : 0; this.hk = k < .05 ? 0 : k; if (!this.hk) return; const c = this.hc || (this.hc = mkCanvas(1, 1)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const g = c.getContext('2d'), z = w / vw, [sx, sy] = Gfx.rumo(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
    this.naAgua(x0, y0, vw, vh, (o, s) => { const a = o.s * z; g.setTransform(a, 0, -sx * a, -sy * a, (o.x - x0) * z, (o.y - y0 - 2) * z); g.drawImage(s.sh, -s.w / 2, -s.ay, s.w, s.h); });
    const gl = this.gl; gl.activeTexture(gl.TEXTURE3); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  },
  // aparelho sem a água nova: a mesma sombra, desenhada direto por cima
  sombraSimples(g, x0, y0, x1, y1) { const k = (1 - nightAmt()) * (1 - G.rain * .6); if (k < .05) return; const [sx, sy] = Gfx.rumo(); g.save(); g.globalAlpha = k * .3; this.naAgua(x0, y0, x1 - x0, y1 - y0, (o, s) => { g.save(); g.transform(o.s, 0, -sx * o.s, -sy * o.s, o.x, o.y - 2); g.drawImage(s.sh, -s.w / 2, -s.ay, s.w, s.h); g.restore(); }); g.restore(); },
  // há água na tela? sem água não há o que refletir
  temAgua(x0, y0, vw, vh) { for (let j = 0; j <= 8; j++) for (let i = 0; i <= 14; i++) if (World.waterAt(x0 + vw * i / 14, y0 + vh * j / 8) > -.4) return true; return false; },
  passo(ps, x0, y0, vw, vh, w, h) {
    const gl = this.gl, c = this.cv, q = this.sol(), u = this.u; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } gl.viewport(0, 0, w, h); gl.uniform4f(u.V, x0 / T, y0 / T, vw / T, vh / T); gl.uniform2f(u.O, this.ox, this.oy); gl.uniform3f(u.S, ...q.s); gl.uniform3f(u.D, q.n, q.g, World.map === 'egito' ? Egito.areia : World.map === 'norte' ? 0 : G.rain * (World.map === 'piratas' ? .45 : .25)); const A = this.AG[World.map]; gl.uniform3f(u.R0, ...A[0]); gl.uniform3f(u.R1, ...A[1]); gl.uniform3f(u.PD, ...A[2]); gl.uniform2f(u.BR, ...A[3]); gl.uniform1f(u.T, G.t % 3600); gl.uniform1f(u.PS, ps); gl.uniform1f(u.HK, this.molha ? this.hk || 0 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  },
  agua(g, x0, y0, vw, vh) {
    this.molha = this.temAgua(x0, y0, vw, vh); this.mapa(x0, y0); if (!this.molha) { g.fillStyle = '#0d4654'; g.fillRect(x0, y0, vw, vh); return; } const d = (touch.on ? 2.2 : 1.6) * this.q, w = Math.ceil(G.W / d), h = Math.ceil(G.H / d); this.espelho(x0, y0, vw, vh, Math.ceil(w / 1.4), Math.ceil(h / 1.4)); this.sombras(x0, y0, vw, vh, Math.ceil(w / 2), Math.ceil(h / 2)); this.passo(0, x0, y0, vw, vh, w, h);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = true; g.drawImage(this.cv, 0, 0, G.W, G.H); g.restore();
  },
  luz(x0, y0, vw, vh) {
    if (Outro.k > .5) return; const d = (this.molha ? touch.on ? 2.2 : 1.6 : 4) * this.q, w = Math.ceil(G.W / d), h = Math.ceil(G.H / d); this.passo(1, x0, y0, vw, vh, w, h); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - Outro.k; g.drawImage(this.cv, 0, 0, G.W, G.H);
    const s = this.sol(), k = s.g * (1 - s.n); if (k > .03) { const e = s.s[0] > 0, a = g.createLinearGradient(e ? G.W : 0, 0, e ? G.W * .15 : G.W * .85, G.H); a.addColorStop(0, 'rgba(240,140,70,.6)'); a.addColorStop(.5, 'rgba(236,96,90,.3)'); a.addColorStop(1, 'rgba(70,40,130,.62)'); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = k * .8; g.fillStyle = a; g.fillRect(0, 0, G.W, G.H); } g.restore();
  }
};
const REFLETE = new Set(['papiro', 'juncoe', 'moitae', 'rochae', 'rochacu', 'rochaou', 'barcae', 'barcom', 'trabalhador', 'mahaf', 'tamareira', 'babosa']);
// ================= pegadas =================
// Cada marca é um relevo de verdade: um lado fica na sombra, o outro pega luz e a areia empurrada forma uma borda. O vento apaga aos poucos.
const Pegadas = {
  L: [], S: {}, viu: new WeakMap(), W: null,
  T: { ave: ['ibis', 'avestruz', 'ibise'], casco: ['gazela'], cobra: ['naja', 'viborae'], inseto: ['escaravelho', 'escorpiao'], pata: ['chacal', 'hienae', 'leoae', 'crocnilo', 'hipon', 'babuinoe', 'gatoe'] },
  // fundura num ponto; u para a frente, v para o lado, em pontos do jogo
  F: {
    pe(u, v) { const e = (a, b, r, s) => smooth(1.18, .72, hyp((u - a) / r, (v - b) / s)); return Math.max(e(3.1, .3, 4.3, 2.9), e(-4.4, 0, 2.9, 2.4), e(-.8, .5, 4, 1.8) * .8); },
    pata(u, v) { const e = (a, b, r, s) => smooth(1.2, .65, hyp((u - a) / r, (v - b) / s)); return Math.max(e(-1.6, 0, 2.3, 2.6), e(2.2, -2.6, 1.4, 1.1), e(3.5, -.9, 1.5, 1.1), e(3.5, .9, 1.5, 1.1), e(2.2, 2.6, 1.4, 1.1)); },
    casco(u, v) { const e = (a, b, r, s) => smooth(1.2, .7, hyp((u - a) / r, (v - b - (u - a) * -.12 * Math.sign(b)) / s)); return Math.max(e(0, 1.4, 3.3, 1.2), e(0, -1.4, 3.3, 1.2)); },
    ave(u, v) { const s = a => { const c = Math.cos(a), q = Math.sin(a), t = clamp(u * c + v * q, 0, 5.6); return smooth(1.05, .4, hyp(u - c * t, v - q * t)); }, t = clamp(-u, 0, 2.6); return Math.max(s(0), s(.62), s(-.62), smooth(.95, .4, hyp(u + t, v))); },
    inseto(u, v) { const e = (a, b) => smooth(.95, .35, hyp(u - a, v - b)); return Math.max(e(-2, 2.8), e(1, 3.2), e(-1, -3.2), e(2, -2.8)) * .8; },
    cobra(u, v) { return smooth(2.1, .9, Math.abs(v - Math.sin(u * .33) * 2.6)) * smooth(9.6, 7.4, Math.abs(u)); }
  },
  selo(t, i, m) { // desenho pronto para cada um dos 32 rumos
    const nv = World.map === 'norte', k = t + i + (m ? 'm' : '') + (nv ? 'n' : ''); if (this.S[k]) return this.S[k]; const R = 14, Z = 3, n = R * 2 * Z, c = mkCanvas(n, n), g = c.getContext('2d'), im = g.createImageData(n, n), a = i / 32 * TAU, ca = Math.cos(a), sa = Math.sin(a), f = this.F[t], N = n + 16, M = new Float32Array(N * N), B = new Float32Array(N * N); // o relevo é calculado uma vez só, depois é só somar vizinhos
    for (let j = 0; j < N; j++) for (let q = 0; q < N; q++) { const x = (q - 7.5) / Z - R, Y = ((j - 7.5) / Z - R) / .74; M[j * N + q] = f(x * ca + Y * sa, (-x * sa + Y * ca) * (m ? -1 : 1)); }
    const V = []; for (let q = 0; q < 8; q++) V.push(Math.round(Math.sin(q * .785) * 4.2) * N + Math.round(Math.cos(q * .785) * 5.1)); for (let j = 6; j < N - 6; j++) for (let q = 6; q < N - 6; q++) { const o = j * N + q; let t = 0; for (const v of V) t += M[o + v]; B[o] = t / 8; }
    const al = o => B[o] * .55 - M[o];
    for (let j = 0, o = 0; j < n; j++) for (let q = 0; q < n; q++, o += 4) { const k = (j + 8) * N + q + 8, h = M[k], b = B[k]; if (h + b < .01) continue; const gx = (al(k + 2) - al(k - 2)) * .8, gy = (al(k + 2 * N) - al(k - 2 * N)) * .8, l = -(gx * .74 + gy * .68) * 1.25, fu = h * .46, s = clamp(-l, 0, 1) * .8 + fu, p = clamp(l, 0, 1) * .95 * (1 - h * .45), A = Math.min(.95, s + p); if (A < .01) continue; const w = p / (s + p); im.data[o] = lerp(nv ? 58 : 66, 255, w); im.data[o + 1] = lerp(nv ? 84 : 32, nv ? 255 : 232, w); im.data[o + 2] = lerp(nv ? 132 : 20, nv ? 255 : 184, w); im.data[o + 3] = A * 255; }
    g.putImageData(im, 0, 0); return this.S[k] = c;
  },
  C: [0, 0, 0, 0],
  // 0 não marca, 1 areia fofa. Pedra, piso de templo e mato não guardam pegada
  fofa(x, y) { const w = World.waterAt(x, y); if (World.map === 'piratas') return w > -.08 || Pirata.pedra(x, y) > -.2 ? 0 : smooth(-6, -2.6, w) * .8; if (World.map === 'norte') return w > -.08 || Norte.pedra(x, y) > -.2 ? 0 : smooth(.3, .62, Norte.neve(x / T, y / T)); if (w > -.08 || Egito.pedra(x, y) > -.2) return 0; const tx = x / T, ty = y / T, C = this.C; if (Egito.fertil(tx, ty, w) > .5) return w > -1.1 ? .55 : 0; C[0] = C[1] = C[2] = C[3] = 0; Areias.chao(tx, ty, noise(tx * 1.7, ty * 1.7, 5), noise(tx * .35, ty * .35, 6), w, C); return (1 - C[3]) * (1 - smooth(.2, .6, World.trailAt(x, y)) * .55); },
  poe(x, y, a, t, s, m, al = 1) { const f = this.fofa(x, y); if (f < .2) return false; const w = World.waterAt(x, y), L = this.L; L.push({ x, y, i: ((Math.round(a / TAU * 32) % 32) + 32) % 32, t, s, m, f: Math.min(1, f * al), u: smooth(-1.2, -.5, w), v: 1 }); const lim = touch.on ? 260 : 520; if (L.length > lim) L.splice(0, L.length - lim); return true; },
  anda(o, x, y, t, s, passo, lado, al) {
    let q = this.viu.get(o); if (!q) return void this.viu.set(o, { x, y, m: 0 }); const dx = x - q.x, dy = y - q.y, d = hyp(dx, dy); if (d > 90) { q.x = x; q.y = y; return; } if (d < passo) return; q.x = x; q.y = y; q.m ^= 1; const a = Math.atan2(dy / .74, dx), k = lado ? (q.m ? 1 : -1) * lado : 0; if (this.poe(x - Math.sin(a) * k, y + Math.cos(a) * k * .74, a, t, s, q.m, al) && o === G.p) this.poeira(x, y, dx, dy);
  },
  poeira(x, y, dx, dy) { if (!G.p.run && !(G.p.dash > 0) || World.waterAt(x, y) > -.9) return; for (let i = 0; i < 3; i++) part(x + rnd(-4, 4), y, 1, pick(['#e6c48c', '#d2a86e', '#f0d8a8']), { z: 1, up: 46, spd: 26, size: 2.6, life: .5 }); },
  tick(dt) {
    if (this.W !== World.objs) { this.W = World.objs; this.L = []; this.viu = new WeakMap(); } const p = G.p, k = dt / 95 * (1 + Egito.areia * 9); for (const q of this.L) q.v -= k; if (this.L.length && this.L[0].v <= 0) this.L = this.L.filter(q => q.v > 0);
    if (!p.deep && !p.boat) p.monta ? this.anda(p, p.x, p.y, 'casco', 1.6, 17, 5.5, 1) : this.anda(p, p.x, p.y + 1, 'pe', 1.42, p.run ? 30 : 21, 5.6, 1);
    const X = G.cam.x, Y = G.cam.y, mx = G.view.w * .5 + 120, my = G.view.h * .5 + 120; for (const e of G.ents) { if (e.def.fly || e.z > 5 || e.segs || e.dead || Math.abs(e.x - X) > mx || Math.abs(e.y - Y) > my) continue; let t = e.pg; if (!t) { t = 'pe'; for (const q in this.T) if (this.T[q].includes(e.type)) t = q; e.pg = t; } const s = clamp((e.r || 13) / (t === 'inseto' ? 12 : 10), 1, e.boss ? 3 : 2); this.anda(e, e.x, e.y + 1, t, s, t === 'cobra' ? 14 : t === 'inseto' ? 8 * s : t === 'pata' ? 11 * s : 15 * s, t === 'cobra' || t === 'inseto' ? 0 : 4 * s, .95); }
  },
  pinta(g, x0, y0, x1, y1) { g.save(); for (const q of this.L) { if (q.x < x0 - 30 || q.x > x1 + 30 || q.y < y0 - 30 || q.y > y1 + 30) continue; const c = this.selo(q.t, q.i, q.t === 'cobra' || q.t === 'inseto' ? 0 : q.m), r = 14 * q.s, a = q.f * Math.min(1, q.v * 2.2); if (q.u > .05) { g.globalAlpha = a * q.u * .3; ell(g, q.x, q.y, 7 * q.s, 5 * q.s, '#3a2418'); } g.globalAlpha = a; g.drawImage(c, q.x - r, q.y - r, r * 2, r * 2); } g.restore(); }
};
// ---------- encaixes: só no mapa do Egito ----------
{
  const wl = Gfx.waterLayer; Gfx.waterLayer = function (g, x0, y0, vw, vh) { if (!Ceu.AG[World.map]) return wl.call(this, g, x0, y0, vw, vh); if (Ceu.ok === undefined) Ceu.inicia(); if (Ceu.vale()) return Ceu.agua(g, x0, y0, vw, vh); wl.call(this, g, x0, y0, vw, vh); if (World.map !== 'egito') { if (Ceu.ok !== false) { g.fillStyle = Mares.fundo[World.map]; g.fillRect(x0, y0, vw, vh); } return; } if (Areias.ok === true) { g.fillStyle = 'rgba(6,62,80,.55)'; g.fillRect(x0, y0, vw, vh); } };
  const li = light; light = function (x0, y0, vw, vh, nt) { li(x0, y0, vw, vh, nt); if (Ceu.vale() && Ceu.mk) Ceu.luz(x0, y0, vw, vh); };
  const dp = drawPrints; drawPrints = function (g, ...a) { dp(g, ...a); if (World.map === 'mata' && !Ceu.vale()) Ceu.sombraSimples(g, ...a); if (World.map === 'egito' || World.map === 'norte' || World.map === 'piratas') Pegadas.pinta(g, ...a); };
  const st = spawnTick; spawnTick = function (dt) { st(dt); if ((World.map === 'egito' || World.map === 'norte' || World.map === 'piratas') && G.p) Pegadas.tick(dt); };
  const ini = Areias.inicia; Areias.inicia = function () { Ceu.inicia(); return ini.call(this); };
  // aparelho apertado: primeiro a água fica menos nítida; só depois o jogo baixa os gráficos
  const au = Gfx.auto; Gfx.auto = function (dt) { if (Ceu.AG[World.map] && this.slow > 2 && Ceu.q < 2 && Ceu.ok === true) { Ceu.q = Ceu.q < 1.4 ? 1.5 : 2; this.slow = 0; } au.call(this, dt); };
}
