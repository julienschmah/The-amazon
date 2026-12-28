'use strict';
// Escultor em volume: cada bicho é um corpo de verdade em três dimensões (ossos, músculos, pelo, escama, pena, metal).
// A placa de vídeo calcula cada quadro uma vez, com luz, sombra e contorno; o jogo guarda a imagem pronta e só desenha.
const Vol = {
  gl: null, ok: undefined, MAXP: 460, L: 640, mats: [], matId: {}, feitos: 0,
  // ---------- materiais ----------
  // c: cor de cima, b: barriga, q: cor da marca, p: tipo de marca, e: tamanho da marca, pelo: comprimento, br: brilho, li: liso, em: luz própria, met: metal, al: relevo, tr: transparência
  mat(o) {
    const k = JSON.stringify(o); if (this.matId[k] !== undefined) return this.matId[k]; const h = s => { const n = parseInt((s || '#888888').slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255].map(v => Math.pow(v, 2.2)); }, c = h(o.c), b = h(o.b || o.c), q = h(o.q || o.c);
    this.mats.push([...c, o.p || 0, ...b, o.e || 4, ...q, o.pelo || 0, o.br === undefined ? .18 : o.br, o.li || 14, o.em || 0, o.met || 0, o.al === undefined ? 1 : o.al, o.lb === undefined ? 0 : o.lb, o.tr || 0, o.fio || 0]); this.sujo = 1; return this.matId[k] = this.mats.length - 1;
  },
  VS: '#version 300 es\nin vec2 a;out vec2 v;uniform vec4 J;void main(){v=J.xy+(a*.5+.5)*J.zw;gl_Position=vec4(a,0.,1.);}',
  FS: `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
in vec2 v;out vec4 o;uniform sampler2D P,M;uniform int N;uniform vec3 UP;uniform float PX,SO;
int A[40];int nA=0;
float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}
vec4 T(int i,int k){return texelFetch(P,ivec2(k,i),0);}
vec4 R(int m,int k){return texelFetch(M,ivec2(k,m),0);}
vec3 lo(vec3 p,int i){vec4 u=T(i,3),w=T(i,4);vec3 d=p-T(i,0).xyz;return vec3(dot(d,u.xyz),dot(d,w.xyz),dot(d,cross(u.xyz,w.xyz)));}
float sd(vec3 p,int i){
  vec4 a=T(i,0),b=T(i,1),t=T(i,2);float fl=T(i,3).w;vec3 q=lo(p,i);
  if(t.x<.5){float h=b.w,r2=T(i,4).w;q.z/=fl;float r=length(q.yz),m=1./max(1.,length(q.yz*vec2(1.,1./fl))/max(r,.001)),bb=clamp((a.w-r2)/max(h,.001),-.98,.98),aa=sqrt(1.-bb*bb),k=dot(vec2(r,q.x),vec2(-bb,aa));
    if(k<0.)return(length(vec2(r,q.x))-a.w)*m;if(k>aa*h)return(length(vec2(r,q.x-h))-r2)*m;return(dot(vec2(r,q.x),vec2(aa,bb))-a.w)*m;}
  if(t.x<1.5){vec3 r=b.xyz;float k0=length(q/r),k1=length(q/(r*r));return k0<.0001?-min(r.x,min(r.y,r.z)):k0*(k0-1.)/k1;}
  if(t.x<2.5){vec3 d=abs(q)-b.xyz+b.w;return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-b.w;}
  if(t.x<3.5){return length(vec2(length(q.xz)-b.x,q.y))-b.y;}
  float h=b.w*.5,r1=a.w,r2=T(i,4).w;q.z/=fl;vec2 c=vec2(length(q.yz),q.x-h),k1=vec2(r2,h),k2=vec2(r2-r1,2.*h),ca=vec2(c.x-min(c.x,c.y<0.?r1:r2),abs(c.y)-h),cb=c-k1+k2*clamp(dot(k1-c,k2)/dot(k2,k2),0.,1.);
  return((cb.x<0.&&ca.y<0.?-1.:1.)*sqrt(min(dot(ca,ca),dot(cb,cb)))-b.x)/max(1.,length(q.yz*vec2(1.,1./fl))/max(c.x,.001));
}
int nr;
float mp(vec3 p){float d=1e4,b=1e4;nr=0;for(int j=0;j<nA;j++){int i=A[j];float e=sd(p,i),k=T(i,2).z;if(e<b){b=e;nr=i;}float h=max(k-abs(d-e),0.)/k;d=min(d,e)-h*h*k*.25;}return d;}
float mpT(vec3 p){float d=1e4;for(int i=0;i<N;i++){vec4 a=T(i,0);d=min(d,sd(p,i));}return d;}
// coordenadas na pele: ao longo do osso e em volta dele
vec2 uvp(vec3 q,int i){vec4 t=T(i,2);float R0=t.x<.5||t.x>3.5?max(T(i,0).w,T(i,4).w):max(T(i,1).y,.5);return vec2(q.x,atan(q.y,q.z)*R0);}
float pelo(vec3 q,int i,float f){vec2 u=uvp(q,i);float s=T(i,2).w;return vn(vec3(u.x*.42/(.4+f*.22)+vn(vec3(u*.35,s))*1.6,u.y*1.5,s))*.65+vn(vec3(u.x*.9,u.y*3.1,s+9.))*.35;}
vec4 vor(vec2 p){vec2 n=floor(p),f=fract(p);float d=9.,d2=9.,id=0.;vec2 g0=vec2(0);for(int j=min(0,N);j<9;j++){vec2 g=vec2(j%3-1,j/3-1);float a=h1(vec3(n+g,1.7)),b=h1(vec3(n+g,5.3));vec2 r=g+vec2(a,b)*.7+.15-f;float e=dot(r,r);if(e<d){d2=d;d=e;id=a;g0=r;}else d2=min(d2,e);}return vec4(sqrt(d),sqrt(d2)-sqrt(d),id,atan(g0.y,g0.x));}
// marca: x quanto da cor da marca, y altura do relevo, z variação de claro e escuro
vec3 marca(int m,vec3 q,int i){
  vec4 m0=R(m,0),m1=R(m,1);int t=int(m0.w+.5);float e=m1.w;vec2 u=uvp(q,i);float s=T(i,2).w;
  if(t==0)return vec3(0,0,vn(q*.5+s)-.5);
  if(t==1){vec4 w=vor(u/e+s);float r=smoothstep(.2,.26,w.x)*(1.-smoothstep(.36,.43,w.x))*smoothstep(-.85,-.45,sin(w.w*3.+w.z*20.));return vec3(max(r,(1.-smoothstep(.05,.09,w.x))*step(.45,w.z)),0.,-.75*(1.-smoothstep(.2,.3,w.x)));}
  if(t==2){vec4 w=vor(u/e+s);return vec3(1.-smoothstep(.26,.34,w.x+w.z*.1),0.,vn(q*.6)-.5);}
  if(t==3){float k=sin(u.x/e*3.14159+vn(vec3(u*.16,s))*2.4);return vec3(smoothstep(.1,.45,k),0.,0.);}
  if(t==4||t==13){vec2 g=u/e;g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g)-.5;float id=h1(vec3(floor(g),s)),d=length(f*vec2(1.,1.12));float k=t==13?max(0.,1.-abs(f.y)*3.)*.6:0.;return vec3(step(.72,id)*.75,(sqrt(max(0.,.36-d*d))*1.5+k)*e*.3,(id-.5)*.6-smoothstep(.36,.56,d)*1.1);}
  if(t==5){vec2 g=u/e;g.y+=.5*mod(floor(g.x),2.);vec2 f=fract(g);float id=h1(vec3(floor(g),s)),c=f.x-(1.-pow(abs(f.y-.5)*2.,2.2))*.55;float b=smoothstep(-.02,.1,c)*.0;float sh=1.-smoothstep(.0,.35,abs(c+.02));return vec3(step(.62,id)*.7+sh*.35,(fract(-c+.45))*e*.16+(1.-smoothstep(0.,.08,abs(f.y-.5)))*.12,(id-.5)*.5-sh*.4+sin((f.x*2.+abs(f.y-.5)*3.)*22.)*.08);}
  if(t==6){float k=sin(u.y/e*3.14159+vn(vec3(u.x*.12,u.y*.2,s))*2.+u.x*.04);return vec3(0.,k*.5+vn(vec3(u*.3,s))*.5,k*.28);}
  if(t==7){float f=fb(vec3(q*.22+s)),c=abs(vn(q*.28+s*3.)-.5);return vec3(smoothstep(.55,.75,f)*.8,f*1.7-(1.-smoothstep(0.,.045,c))*1.1,(f-.5)*1.2-(1.-smoothstep(0.,.05,c))*.8);}
  if(t==8){float w=u.x/e+sin(u.y*.22+s)*.35+floor(s*7.)*.3,f=fract(w),id=h1(vec3(floor(w),s,2.));return vec3(smoothstep(.5,.8,fb(q*.3+s))*.55,smoothstep(0.,.14,f)*(1.-f*.5)*1.1,(id-.5)*.5-(1.-smoothstep(0.,.16,f))*1.2);}
  if(t==9){vec4 w=vor(u/e+s);float b=smoothstep(.03,.2,w.y);return vec3((1.-smoothstep(.1,.32,w.x)),b*1.5+sin(w.y*24.)*.12,(b-1.)*1.4);}
  if(t==10){return vec3(smoothstep(.62,.8,vn(q*.35+s))*.4,vn(q*1.4)*.22,(vn(q*.4+s)-.5)*.5);}
  if(t==11){float k=vn(vec3(u.x*.12,u.y*.9,s));return vec3(smoothstep(.55,.8,k),k*1.6,(k-.5)*1.3);}
  if(t==12){return vec3(smoothstep(.6,.85,fb(q*.2+s))*.8,vn(q*.55+s)*.42,(vn(q*.3)-.5)*.3);}
  if(t==14){float k=vn(vec3(u.x*.1,u.y*1.7,s));return vec3(k*.35,k*1.1,(k-.5)*1.1);}
  if(t==15){float k=abs(fract(u.x/e)-.5)*2.;return vec3(1.-smoothstep(.1,.2,abs(abs(u.y)*.0+q.y*.22-k+.4)),vn(vec3(u*1.8,s))*.4,0.);}
  if(t==17){return vec3(0.,sin(u.x/e*6.283)*.5,-smoothstep(.3,1.,-sin(u.x/e*6.283))*.7);}
  return vec3(0);
}
float mpD(vec3 p){float d=mp(p);int i=nr,m=int(T(i,2).y+.5);vec3 q=lo(p,i);float f=R(m,2).w;if(f>0.)d-=(pelo(q,i,f)-.4)*f;d-=marca(m,q,i).y*R(m,4).x*.55;return d;}
void main(){
  vec2 xy=v;float z1=-1e4,z0=1e4,ex=1e3;
  for(int i=0;i<N;i++){vec4 a=T(i,0),b=T(i,1),t=T(i,2);float r,d,zz,zy;
    if(t.x<.5||t.x>3.5){float fl=max(1.,T(i,3).w);r=max(a.w,T(i,4).w)*(t.x>3.5?1.02:1.)*fl+(t.x>3.5?b.x:0.);vec3 e=a.xyz+T(i,3).xyz*b.w;vec2 w=e.xy-a.xy,s=xy-a.xy;d=length(s-w*clamp(dot(s,w)/max(dot(w,w),.0001),0.,1.))-r;zz=max(a.z,e.z)+r;zy=min(a.z,e.z)-r;}
    else{r=t.x>2.5?b.x+b.y:t.x>1.5?length(b.xyz):max(b.x,max(b.y,b.z));d=length(xy-a.xy)-r;zz=a.z+r;zy=a.z-r;}
    ex=min(ex,d);if(d<4.+t.z*.5&&nA<40){A[nA++]=i;z1=max(z1,zz);z0=min(z0,zy);}
  }
  o=vec4(0);if(nA==0)return;
  vec3 p=vec3(xy,z1+2.);float md=1e3,d=0.;bool hit=false;
  for(int s=0;s<72;s++){d=mp(p);int i=nr;if(d<4.){float f=R(int(T(i,2).y+.5),2).w;if(f>0.)d-=(pelo(lo(p,i),i,f)-.4)*f;}md=min(md,d);if(d<.045){hit=true;break;}p.z-=max(d*.8,.04);if(p.z<z0-3.)break;}
  if(!hit){float a=1.-smoothstep(SO-PX*.6,SO+PX*.6,md);o=vec4(.045,.03,.04,1.)*a*.94;return;}
  vec2 E=vec2(1,-1)*max(.16,PX*.45);int Z=min(0,N);vec3 n=vec3(0),ng=vec3(0);
  // laços que a placa não consegue desenrolar: o preparo do programa cai de um minuto para poucos segundos
  for(int k=Z;k<4;k++){vec3 e=k==0?vec3(1,-1,-1):k==1?vec3(-1,-1,1):k==2?vec3(-1,1,-1):vec3(1);n+=e*mpD(p+e*E.x);}n=normalize(n);
  for(int k=Z;k<4;k++){vec3 e=k==0?vec3(1,-1,-1):k==1?vec3(-1,-1,1):k==2?vec3(-1,1,-1):vec3(1);ng+=e*mp(p+e*1.1);}ng=normalize(ng);
  mp(p);int ni=nr;
  // mistura dos materiais vizinhos
  vec3 al=vec3(0);vec4 sf=vec4(0),m4=vec4(0);float w=0.,fu=0.;float dn=sd(p,ni);
  for(int j=0;j<nA;j++){int i=A[j];float e=sd(p,i)-dn,k=min(T(i,2).z,T(ni,2).z);float x=i==ni?1.:max(0.,1.-e/(k*.42));if(x<=0.)continue;x*=x;int m=int(T(i,2).y+.5);vec4 a=R(m,0),b=R(m,1),c=R(m,2),g=R(m,3),h=R(m,4);vec3 q=lo(p,i);vec3 u=marca(m,q,i);vec3 co;
    if(int(a.w+.5)==16){vec3 r=normalize(q);float pu=length(vec2(r.y/max(b.w*.12,.3),r.z*(b.w<4.?1.9:1.)));bool fr=r.x>0.;co=fr&&pu<.42?vec3(.004):fr&&pu<.95?a.rgb*(.55+pu*.75):fr&&pu<1.06?vec3(.01):b.rgb;}
    else{float up=dot(ng,UP)+(vn(q*.5)-.5)*.5+h.y;co=mix(b.rgb,a.rgb,smoothstep(-.62,-.05,up));co=mix(co,c.rgb,clamp(u.x,0.,1.)*(h.z<0.?smoothstep(-.7,-.1,up):1.));co*=1.+u.z*.42*min(1.5,h.x+.35);if(c.w>0.){float f=pelo(q,i,c.w);co*=.62+f*.82;}}
    al+=co*x;sf+=g*x;m4+=h*x;fu+=c.w*x;w+=x;}
  al/=w;sf/=w;m4/=w;fu/=w;
  vec3 L=normalize(vec3(-.46,.74,.52)),V=vec3(0,0,1),H=normalize(L+V);
  float ao=1.,sca=1.;for(int k=Z+1;k<5;k++){float h=float(k)*1.15;ao-=max(0.,h-mp(p+ng*h))*.17*sca;sca*=.72;}ao=clamp(ao,.18,1.);
  float sh=1.;{float t=1.6;for(int k=Z;k<14;k++){float h=mpT(p+ng*.9+L*t);sh=min(sh,.5+h*2.2/t*1.6);t+=clamp(h,1.,7.);if(sh<.02||t>70.)break;}sh=clamp(sh,0.,1.);sh=sh*sh*(3.-2.*sh);}
  float nl=dot(n,L),wr=fu>0.?.28:.1,di=clamp((nl+wr)/(1.+wr),0.,1.)*mix(.22,1.,sh),sk=.5+.5*dot(n,UP),fr=pow(1.-clamp(dot(ng,V),0.,1.),3.);
  vec3 c=al*(vec3(1.,.93,.8)*di*1.75+vec3(.42,.55,.78)*sk*.55*ao+vec3(.5,.36,.2)*(1.-sk)*.34*ao);
  float sp=pow(max(dot(n,H),0.),sf.y)*sf.x*(sf.y*.06+.6);vec3 spc=mix(vec3(1.,.95,.86),al*2.6+.12,sf.w);c+=spc*sp*mix(.3,1.,sh)*mix(.75,2.,clamp(sf.w+step(1.4,sf.x),0.,1.));
  if(sf.w>0.){vec3 r=reflect(-V,n);float e=smoothstep(-.25,.5,r.y)*.75+smoothstep(.55,.6,r.y+r.x*.25)*.8*(1.-smoothstep(.7,.95,r.y));c=mix(c,al*(e*2.1+.14)*mix(vec3(1),vec3(.9,1.,1.15),e)*ao+spc*sp*2.2,sf.w*.62);}
  float rb=pow(clamp(dot(ng,normalize(vec3(.75,.32,-.15))),0.,1.),2.)*fr;c+=(al*1.6+.05)*vec3(.62,.78,1.)*rb*1.5*ao+al*fr*sk*(fu>0.?.6:.3);
  c*=mix(.5,1.,ao);c+=al*sf.z*2.6;
  c=c/(1.+max(max(c.r,c.g),c.b)*.22)*1.12;c=pow(clamp(c,0.,1.),vec3(1./2.2));c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.13);
  float al2=1.-m4.z*(m4.z>0.?.3+.7*clamp(dot(ng,V),0.,1.):0.);if(m4.z<0.)al2=1.;
  o=vec4(clamp(c,0.,1.)*al2,al2);
}`,
  inicia() {
    if (this.ok !== undefined) return this.ok; this.ok = false; try {
      const c = this.cv = document.createElement('canvas'); c.width = c.height = this.L; const gl = this.gl = c.getContext('webgl2', { alpha: true, antialias: false, depth: false, premultipliedAlpha: true, preserveDrawingBuffer: true }); if (!gl) return false;
      const sh = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); return q; }, p = this.p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, this.VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, this.FS)); gl.linkProgram(p); this.par = gl.getExtension('KHR_parallel_shader_compile'); this.ok = 'meio';
      if (!this.par) this.pronto();
    } catch (e) { console.warn('Sculptor turned off: ' + e.message); this.ok = false; } return this.ok;
  },
  // a placa prepara o programa em segundo plano; aqui só se pergunta se já acabou, sem parar o jogo
  pronto() {
    if (this.ok !== 'meio') return this.ok; const gl = this.gl, p = this.p, c = this.cv; if (this.par && !gl.isContextLost() && !gl.getProgramParameter(p, this.par.COMPLETION_STATUS_KHR)) return false; try {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) || 'programa');
      gl.useProgram(p); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      this.u = {}; for (const n of ['J', 'P', 'M', 'N', 'UP', 'PX', 'SO']) this.u[n] = gl.getUniformLocation(p, n); gl.uniform1i(this.u.P, 0); gl.uniform1i(this.u.M, 1);
      this.tx = [0, 1].map(i => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, v); return t; }); this.buf = new Float32Array(5 * 4 * this.MAXP);
      if (!c.ouve) { c.ouve = 1; c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ok = false; }); c.addEventListener('webglcontextrestored', () => { this.ok = undefined; this.sujo = 1;  }); }
      this.ok = true;
    } catch (e) { console.warn('Sculptor turned off: ' + e.message); this.ok = false; } return this.ok;
  },
  // desenha a lista de partes e devolve { c, x, y, w, h } em unidades do jogo, com o pé na origem
  assa(B, yaw, pit, S) { const j = this.prepara(B, yaw, pit, S); this.faz(j, 0, j.H); const c = mkCanvas(j.W, j.H); this.copia(j, c.getContext('2d'), 0, 0); return { c, x: j.x, y: j.y, w: j.w, h: j.h, pts: j.pts, t: 0 }; },
  // desenha só as linhas de y a y+n: num celular fraco a figura sai em fatias, uma por quadro
  faz(j, y, n) { const gl = this.gl; gl.enable(gl.SCISSOR_TEST); gl.scissor(0, y, j.W, n); gl.drawArrays(gl.TRIANGLES, 0, 3); },
  copia(j, g, x, y) { g.drawImage(this.cv, 0, this.L - j.H, j.W, j.H, x, y, j.W, j.H); this.feitos++; },
  prepara(B, yaw, pit, S) {
    const gl = this.gl, L = B.L, n = Math.min(L.length, this.MAXP), f = this.buf, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit), cam = (x, y, z) => { const X = x * cy - z * sy, Z = z * cy + x * sy; return [X, y * cp - Z * sp, Z * cp + y * sp]; }; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0, o = 0; i < n; i++, o += 20) {
      const q = L[i], a = cam(...q.a), u = cam(...q.u), v = cam(...q.v), cone = q.t === 0 || q.t === 4, r = cone ? Math.max(q.ra, q.rb) * Math.max(1, q.fl) + (q.pele || 0) : q.t === 3 ? q.r[0] + q.r[1] : q.t === 2 ? Math.hypot(...q.r) : Math.max(...q.r), fu = (this.mats[q.m][11] || 0) + 1.6, e = cone ? [a[0] + u[0] * q.h, a[1] + u[1] * q.h] : a;
      f[o] = a[0]; f[o + 1] = a[1]; f[o + 2] = a[2]; f[o + 3] = cone ? q.ra : 0; if (cone) { f[o + 4] = q.pele || 0; f[o + 5] = f[o + 6] = 0; f[o + 7] = q.h; } else { f[o + 4] = q.r[0]; f[o + 5] = q.r[1]; f[o + 6] = q.r[2] || 0; f[o + 7] = q.rd || 0; } f[o + 8] = q.t; f[o + 9] = q.m; f[o + 10] = Math.max(.02, q.k); f[o + 11] = q.s;
      f[o + 12] = u[0]; f[o + 13] = u[1]; f[o + 14] = u[2]; f[o + 15] = q.fl || 1; f[o + 16] = v[0]; f[o + 17] = v[1]; f[o + 18] = v[2]; f[o + 19] = cone ? q.rb : 0;
      x0 = Math.min(x0, a[0] - r - fu, e[0] - r - fu); x1 = Math.max(x1, a[0] + r + fu, e[0] + r + fu); y0 = Math.min(y0, a[1] - r - fu, e[1] - r - fu); y1 = Math.max(y1, a[1] + r + fu, e[1] + r + fu);
    }
    const lim = this.L - 2; S = Math.min(S, lim / (x1 - x0), lim / (y1 - y0)); const W = Math.max(2, Math.ceil((x1 - x0) * S)), H = Math.max(2, Math.ceil((y1 - y0) * S)), w = W / S, h = H / S;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tx[0]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 5, n, 0, gl.RGBA, gl.FLOAT, f.subarray(0, n * 20)); if (this.sujo) { this.sujo = 0; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.tx[1]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 5, this.mats.length, 0, gl.RGBA, gl.FLOAT, new Float32Array(this.mats.flat())); }
    gl.disable(gl.SCISSOR_TEST); gl.viewport(0, 0, this.L, this.L); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.viewport(0, 0, W, H); gl.uniform4f(this.u.J, x0, y0, w, h); gl.uniform1i(this.u.N, n); gl.uniform3f(this.u.UP, 0, cp, sp); gl.uniform1f(this.u.PX, 1 / S); gl.uniform1f(this.u.SO, B.contorno === undefined ? .62 : B.contorno);
    const pts = {}; for (const k in B.pt) { const [X, Y, Z] = cam(...B.pt[k]); pts[k] = [X, -Y, Z]; } return this.job = { W, H, n, x: x0, y: -y0 - h, w, h, pts };
  }
};
// Montador de corpos: guarda uma pilha de posições, como mãos segurando a peça. x para a frente, y para cima, z para quem olha
class Corpo3 {
  constructor() { this.L = []; this.M = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; this.P = []; this.pt = {}; this.k = 2.5; }
  dentro(fn) { const m = this.M.slice(); fn(this); this.M = m; return this; }
  t(x, y, z = 0) { const m = this.M; m[3] += m[0] * x + m[1] * y + m[2] * z; m[7] += m[4] * x + m[5] * y + m[6] * z; m[11] += m[8] * x + m[9] * y + m[10] * z; return this; }
  mul(r) { const m = this.M, o = m.slice(); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m[i * 4 + j] = o[i * 4] * r[j] + o[i * 4 + 1] * r[3 + j] + o[i * 4 + 2] * r[6 + j]; return this; }
  rz(a) { const c = Math.cos(a), s = Math.sin(a); return this.mul([c, -s, 0, s, c, 0, 0, 0, 1]); } // positivo levanta o nariz
  ry(a) { const c = Math.cos(a), s = Math.sin(a); return this.mul([c, 0, -s, 0, 1, 0, s, 0, c]); } // positivo vira para quem olha
  rx(a) { const c = Math.cos(a), s = Math.sin(a); return this.mul([1, 0, 0, 0, c, -s, 0, s, c]); }
  esc(s) { const m = this.M; for (const i of [0, 1, 2, 4, 5, 6, 8, 9, 10]) m[i] *= s; return this; }
  p(x, y, z = 0) { const m = this.M; return [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]]; }
  d(x, y, z) { const m = this.M, a = m[0] * x + m[1] * y + m[2] * z, b = m[4] * x + m[5] * y + m[6] * z, c = m[8] * x + m[9] * y + m[10] * z, l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; }
  get s() { const m = this.M; return Math.hypot(m[0], m[4], m[8]); }
  poe(q, k) { q.k = (k === undefined ? this.k : k) * this.s; q.s = (this.L.length * 7.13) % 50; this.L.push(q); return this; }
  // cone redondo de A até B
  c(A, ra, B, rb, m, k, fl = 1, t = 0, pele = 0) {
    const a = this.p(...A), b = this.p(...B), s = this.s; let u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const h = Math.hypot(...u) || .001; u = u.map(v => v / h); let w = this.d(0, 0, 1), dt = u[0] * w[0] + u[1] * w[1] + u[2] * w[2]; if (Math.abs(dt) > .97) { w = this.d(0, 1, 0); dt = u[0] * w[0] + u[1] * w[1] + u[2] * w[2]; } w = w.map((x, i) => x - u[i] * dt); const l = Math.hypot(...w); w = w.map(x => x / l);
    return this.poe({ t, a, u, v: [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], h, ra: ra * s, rb: rb * s, fl, m, pele: pele * s }, k);
  }
  tronco(A, ra, B, rb, m, k = .6, fl = 1, pele = .8) { return this.c(A, ra, B, rb, m, k, fl, 4, pele); } // cone de tampa reta: saias, chapéus, mantos
  // elipsoide: posição, raios e giros opcionais [subir, virar, rolar]
  e(x, y, z, rx, ry, rz, m, k, g) { return this.dentro(b => { b.t(x, y, z); if (g) { if (g[1]) b.ry(g[1]); if (g[0]) b.rz(g[0]); if (g[2]) b.rx(g[2]); } const s = b.s; b.poe({ t: 1, a: b.p(0, 0, 0), u: b.d(1, 0, 0), v: b.d(0, 1, 0), r: [rx * s, ry * s, rz * s], m }, k); }); }
  bx(x, y, z, rx, ry, rz, m, k, g, rd = .6) { return this.dentro(b => { b.t(x, y, z); if (g) { if (g[1]) b.ry(g[1]); if (g[0]) b.rz(g[0]); if (g[2]) b.rx(g[2]); } const s = b.s; b.poe({ t: 2, a: b.p(0, 0, 0), u: b.d(1, 0, 0), v: b.d(0, 1, 0), r: [rx * s, ry * s, rz * s], rd: Math.min(rd, rx, ry, rz) * s, m }, k); }); }
  anel(x, y, z, R, r, m, k = .3, g) { return this.dentro(b => { b.t(x, y, z); if (g) { if (g[1]) b.ry(g[1]); if (g[0]) b.rz(g[0]); if (g[2]) b.rx(g[2]); } const s = b.s; b.poe({ t: 3, a: b.p(0, 0, 0), u: b.d(1, 0, 0), v: b.d(0, 1, 0), r: [R * s, r * s, 0], m }, k); }); }
  // corrente de cones por vários pontos, com raio de r0 a r1
  fio(P, r0, r1, m, k, fl) { for (let i = 0; i < P.length - 1; i++) { const n = P.length - 1, a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n; this.c(P[i], a, P[i + 1], b, m, k, fl); } return this; }
  olho(x, y, z, r, m, lado, vx = .55) { this.e(x, y, z, r, r, r, m, .05, [0, lado * vx, 0]); this.pt[lado > 0 ? 'olho' : 'olho2'] = this.p(x, y, z); return this; }
  marca(n, x, y, z = 0) { this.pt[n] = this.p(x, y, z); return this; }
  // dois ossos: devolve a junta do meio. lado = 1 dobra para a frente
  junta(A, B, l1, l2, lado) { const dx = B[0] - A[0], dy = B[1] - A[1], d = Math.min(l1 + l2 - .01, Math.max(Math.hypot(dx, dy), Math.abs(l1 - l2) + .01)), a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), D = Math.hypot(dx, dy) || 1, ux = dx / D, uy = dy / D; return [A[0] + ux * a - uy * h * lado, A[1] + uy * a + ux * h * lado, ((A[2] || 0) + (B[2] || 0)) / 2]; }
}
const Mob3 = {}; // corpo de cada bicho, preenchido em bichos3d.js
