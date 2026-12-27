'use strict';
// O chão do Egito pintado pela placa de vídeo: dunas com crista, ondas de vento, falésias em camadas, lajes no alto, sombra das rochas e margem do Nilo.
// Tudo sai da posição no mapa, então os pedaços do chão se encaixam sem emenda. Sem WebGL 2 volta o chão de Egito.ground, ponto a ponto.
const Areias = {
  ok: undefined, S: 1152, F: 6,
  VS: '#version 300 es\nin vec2 a;out vec2 uv;void main(){uv=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}',
  FS: `#version 300 es
precision highp float;precision highp sampler2D;
in vec2 uv;out vec4 o;uniform sampler2D N,A,B,M;uniform vec2 O;uniform float PX,TM;
// N: ruído. A: água, pedra, trilha, verde. B: lavoura 1, lavoura 2, terra vermelha. M: chão das moradas dos deuses
vec4 nz(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture(N,(i+f+.5)/256.);}
vec4 rd(vec2 i){return texelFetch(N,ivec2(mod(i,256.)),0);}
// o mesmo ruído, com conta exata: a mistura da placa tem poucos passos e deixa riscos onde a escala é grande
vec4 nq(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(rd(i),rd(i+vec2(1.,0.)),f.x),mix(rd(i+vec2(0.,1.)),rd(i+1.),f.x),f.y);}
float fb(vec2 p){return nz(p).x*.55+nz(p*2.1+7.3).y*.3+nz(p*4.3+3.1).z*.15;}
vec4 cub(sampler2D s,vec2 p){vec2 c=(p-O)*2.+16.,i=floor(c),f=c-i,f2=f*f,f3=f2*f;
  vec2 w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3,g0=w0+w1,g1=w2+w3,h0=i-1.+w1/g0+.5,h1=i+1.+w3/g1+.5;
  return (texture(s,vec2(h0.x,h0.y)/64.)*g0.x+texture(s,vec2(h1.x,h0.y)/64.)*g1.x)*g0.y+(texture(s,vec2(h0.x,h1.y)/64.)*g0.x+texture(s,vec2(h1.x,h1.y)/64.)*g1.x)*g1.y;}
vec2 tort(vec2 p){return (nz(p*1.1+40.).xy-.5)*.42+(nz(p*3.7+11.).zw-.5)*.15;}
float R(vec2 p){return cub(A,p+tort(p)).y;}
// distância às bordas de células: x distância à borda, y sorteio da célula, zw vetor até o centro
vec4 cel(vec2 p){vec2 i=floor(p),f=p-i,mr=vec2(0.),mg=mr;float md=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),r=g+rd(i+g).xy*.8+.1-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
  float e=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),r=g+rd(i+g).xy*.8+.1-f;if(dot(r-mr,r-mr)>1e-4)e=min(e,dot(.5*(mr+r),normalize(r-mr)));}return vec4(e,rd(i+mg+77.).z,mr);}
// ---------- parede da falésia: s ao longo, z altura ----------
float cam(float s,float z){return z*2.9+(nz(vec2(s*.33,3.7)).x-.5)*1.5+(nz(vec2(s*1.5,9.2)).y-.5)*.34;}
float par(vec2 q){float L=cam(q.x,q.y),i=floor(L),f=L-i;vec4 r=rd(vec2(i,31.));float du=.55+r.y*.45,b=smoothstep(0.,.2,f)*smoothstep(1.,.62+r.z*.2,f);
  float rib=nz(vec2(q.x*1.25+(nz(q*vec2(.8,1.1)).z-.5)*.5,q.y*.28+5.)).x,rb2=nz(vec2(q.x*3.4+r.x*9.,q.y*.6+i*1.7)).y,j=abs(nz(vec2(q.x*2.1+r.w*37.,i*3.3)).z-.5);
  return r.x*.42+b*.34*du+rib*1.3+rb2*.3+nz(q*vec2(6.,11.)).w*.11-smoothstep(.035,.0,j)*.3*step(.62,r.w);}
// ---------- alto da falésia: lajes em degraus gastas pelo vento ----------
float niv(vec2 p){return (nq(p*.15+3.).x*.72+nq(p*.41+9.).y*.28)*6.5+(nq(p*1.9).z-.5)*.2;}
float alt2(vec2 p){float f=niv(p),i=floor(f),t=f-i;return i*.34+smoothstep(0.,.17,t)*.34+nq(p*2.3).x*.13+nz(p*7.).y*.05;}
// ---------- areia ----------
float duna(vec2 p,out float cr){vec2 q=p+(vec2(nq(p*.085).x,nq(p*.085+31.).y)-.5)*9.+(nq(p*.33+13.).xy-.5)*1.5;float u=dot(q,vec2(.128,.062)),f=fract(u),k=smoothstep(.34,.6,nz(p*.052+17.).x+(nz(p*.21).y-.5)*.24);
  cr=smoothstep(.775,.785,f)*pow(clamp((1.-f)/.215,0.,1.),1.15)*k;float h=f<.78?pow(f/.78,1.5):1.-smoothstep(.78,1.,f);return h*k*1.25;}
float onda(vec2 p){vec2 q=p+(nz(p*.31+3.).xy-.5)*1.15+(nz(p*1.5).zw-.5)*.3+(nz(p*4.).xy-.5)*.06;float u=dot(q,vec2(3.1,1.35)),f=fract(u);return smoothstep(0.,.66,f)*smoothstep(1.,.7,f)*(.45+.55*nz(p*vec2(1.2,2.1)+8.).x);}
// pedrinhas: rgb não, só (altura, luz, sombra, sorteio)
vec4 seixo(vec2 p,float e,float q){vec2 c=p*e,i=floor(c),f=c-i;vec4 r=rd(i+e*13.);if(r.x>q)return vec4(0.);float a=.1+r.y*.2;vec2 m=vec2(.34)+r.zw*.32,d=(f-m)*mat2(.8+r.z*.3,r.w*.4-.2,.2-r.w*.4,1.25);float an=atan(d.y,d.x),l=length(d)/(a*(1.+.14*sin(an*3.+r.y*20.)+.08*sin(an*5.+r.z*30.)));
  vec2 s=f-m-vec2(a*.5,a*.36);return vec4(smoothstep(1.,1.-3.*PX*e/a,l),.5+.5*clamp(dot(d/a,vec2(-.62,-.78)),-1.,1.),smoothstep(1.25,.55,length(s*vec2(.86,1.3))/a),r.w);}
void main(){
  vec2 p=O+uv*16.;vec4 a=cub(A,p),b=cub(B,p);vec2 tw=tort(p);float w=a.x+(nz(p*2.6+5.).x-.5)*.16*smoothstep(1.6,.2,abs(a.x)),m=R(p),ver=clamp(b.z,0.,1.);
  vec2 gr=vec2(R(p+vec2(.09,0.))-R(p-vec2(.09,0.)),R(p+vec2(0.,.09))-R(p-vec2(0.,.09)))/.18;float gl=max(length(gr),.35),dr=m/gl,cob=smoothstep(-.75,.75,dr/PX);
  vec4 n1=nz(p*1.7),n2=nz(p*.35);float gro=rd(floor(p/PX*.62)).x-.5;vec3 c=vec3(0.);float al=1.;
  // ========== chão ==========
  if(cob<1.){
    float cr,cx,h0=duna(p,cr),hx=duna(p+vec2(.16,0.),cx),hy=duna(p+vec2(0.,.16),cx);vec2 dg=(vec2(hx,hy)-h0)/.16;
    float cal=smoothstep(.66,.8,nz(p*.13+61.).z*.8+n2.y*.24+(n1.w-.5)*.08),molh=smoothstep(-1.25,-.15,w),fe=a.w,tr=a.z;
    float oa=(.35+.65*smoothstep(.3,.65,nz(p*.27+9.).w))*(1.-cr*.85)*(1.-cal*.8)*(1.-molh),o0=onda(p),od=(onda(p+vec2(.035,.014))-o0)/.035;
    float luz=clamp(dot(dg,vec2(1.24,.65)),0.,.5);float q=clamp(.5+luz*.62-od*.0125*oa+(n1.x-.5)*.09+(n2.x-.5)*.26,0.,1.);
    vec3 s0=mix(vec3(.545,.375,.245),vec3(.50,.225,.155),ver),s1=mix(vec3(.785,.605,.395),vec3(.725,.385,.225),ver),s2=mix(vec3(.89,.745,.52),vec3(.85,.52,.31),ver);
    c=q<.5?mix(s0,s1,q*2.):mix(s1,s2,q*2.-1.);c=mix(c,mix(s0,s1,.3+.2*n1.y)*vec3(1.,.985,1.06),cr*.86);c+=vec3(.07,.06,.035)*smoothstep(.9,1.22,h0)*(1.-cr);
    c*=mix(vec3(1.),vec3(1.03,.955,.9),smoothstep(.45,.75,nz(p*.09+25.).y));
    // chão duro de barro rachado e cascalho
    if(cal>.01){vec4 v=cel(p*1.05+n1.xy*.55);float j=smoothstep(.05,.008,v.x)*smoothstep(.3,.65,n1.w*.5+cal*.45),br=smoothstep(.02,.16,v.x);vec3 k=mix(s1*vec3(.98,.98,1.),s2,.25+.35*v.y)*(.93+.09*br+.05*dot(normalize(v.zw+1e-4),vec2(.6,.7)));k=mix(k,s0*.85,j*.7);c=mix(c,k,cal*.9);}
    // verde da beira do rio e lavoura
    float e=smoothstep(.2,.75,fe+(n1.y-.5)*.55+(n2.x-.5)*.3);
    if(e>.004){vec2 gx=p*vec2(11.,3.6)+nz(p*2.).xy*2.;float f1=nz(gx).x,f2=nz(gx*1.9+20.).y,v=smoothstep(.25,.75,n2.w+(n1.z-.5)*.5);vec3 k=mix(vec3(.24,.335,.135),vec3(.42,.485,.19),v)*(.62+.52*f1+.28*f2);k=mix(k,vec3(.60,.60,.27),smoothstep(.62,.9,f1*f2*1.7)*.5);
      float te=smoothstep(.45,.62,nz(p*.8+50.).x+(n1.w-.5)*.3);k=mix(k,vec3(.36,.27,.165)*(.85+.3*n1.x),te*.55);
      float l1=smoothstep(.4,.6,b.x),l2=smoothstep(.4,.6,b.y),lv=max(l1,l2);if(lv>.01){float su=abs(fract(p.y*1.45+(n1.x-.5)*.12)-.5)*2.,fo=nz(p*vec2(5.5,6.)).x;vec3 t=mix(vec3(.25,.17,.105),vec3(.43,.31,.19),su)*(.86+.28*n1.y);t=mix(t,mix(vec3(.33,.45,.16),vec3(.66,.56,.22),step(l1,l2))*(.72+.5*fo),smoothstep(.45,.75,su+(fo-.5)*.8)*.85);k=mix(k,t,lv);}
      vec3 bo=vec3(.44,.335,.2)*(.88+.24*n1.x);c=mix(c,bo,smoothstep(.0,.4,e));c=mix(c,k,smoothstep(.25,.8,e+(f1-.5)*.35));}
    // estradas: terra batida, sulcos de trenó e trechos de laje
    float k=smoothstep(.1,.46,tr+(n1.x-.5)*.26);
    if(k>.004){vec3 t=mix(s1,s2,.42)*vec3(.985,.975,.985)*(.93+.12*n1.y+.08*nz(p*6.).x);t*=1.-.1*smoothstep(.1,.0,abs(tr-.66))*smoothstep(.3,.5,n2.y);float q2=smoothstep(.47,.6,n2.z*.7+n1.w*.35);
      if(q2>.01){vec4 v=cel(p*vec2(1.05,1.4)+n1.xy*.16);float d=v.x;vec3 l=mix(vec3(.70,.565,.40),vec3(.84,.71,.52),v.y)*(.93+.12*nz(p*5.).z+.12*smoothstep(.12,.02,d)*clamp(dot(normalize(v.zw+1e-4),vec2(.6,.8)),-1.,1.)*1.6);l=mix(l,vec3(.44,.31,.2),smoothstep(.06,.02,d));t=mix(t,l,q2*smoothstep(.45,.75,tr+(v.y-.5)*.35));}
      c=mix(c,t,k*.92);c*=1.-.12*smoothstep(.0,.5,k)*smoothstep(1.,.5,k);}
    // pedras soltas
    float gru=smoothstep(.55,.8,nz(p*.45+90.).x);float qs=(.02+.1*cal+.16*gru+.2*smoothstep(.04,.16,tr)*smoothstep(.42,.2,tr)+.32*smoothstep(-1.5,-.2,m)*(.4+n2.x))*(1.-smoothstep(.2,.5,e)*.8)*smoothstep(.05,-.5,w);
    vec3 pc=mix(vec3(.80,.63,.45),vec3(.66,.34,.23),ver);for(int i=0;i<2;i++){vec4 z=seixo(p+float(i)*3.7,i==0?1.7:4.3,i==0?qs*.7:qs*.6);c*=1.-z.z*.34*(1.-z.x);c=mix(c,mix(pc,vec3(.56,.47,.42),step(.72,z.w))*(.36+.86*z.y+.14*nz(p*14.).x),z.x);}
    c+=gro*.045;
    // chão próprio de cada deus
    if(TM>.5){vec4 M0=texture(M,uv);vec3 k2=M0.rgb/max(M0.a,.01);k2*=1.+(nz(p*9.).x-.5)*.07+gro*.05;c=mix(c,k2,M0.a);}
    // sombra das rochas para a direita e encosto escuro no pé
    float so=0.;if(m>-6.){for(int i=1;i<8;i++){float t=float(i)*.29;so=max(so,smoothstep(-.05,.3,R(p-vec2(.93,.3)*t))*(1.-smoothstep(1.3,2.1,t)));}}
    float ao=smoothstep(-.95,0.,dr);c*=mix(vec3(1.),vec3(.56,.52,.62),max(so*.82,ao*ao*.55));
    // molhado, espuma e fundo do rio
    if(w>-1.7){float bo=(n1.x-.5)*.3;c*=mix(vec3(1.),vec3(.67,.62,.58),smoothstep(-.95,-.35,w+bo*.6));c=mix(c,vec3(.86,.80,.66),smoothstep(.07,.0,abs(w+.5+bo*.5+(n2.y-.5)*.3))*.16);
      float ag=smoothstep(-.012,.03,w);if(ag>0.){float d=smoothstep(0.,2.7,w);vec3 f=mix(vec3(.60,.58,.40),vec3(.17,.42,.42),smoothstep(0.,.75,w));f=mix(f,vec3(.05,.27,.335),d);f*=1.+(n1.y-.5)*.12*(1.-d);f*=1.-so*.35;f=mix(f,vec3(.05,.17,.2),smoothstep(-.7,0.,dr)*.6);float A1=mix(.42,.1,smoothstep(0.,1.5,w));A1=mix(1.,A1,smoothstep(.0,.35,w));
        float es=smoothstep(.055,.0,abs(w-.07-(n1.z-.5)*.1))*smoothstep(.28,.6,nz(p*3.1+70.).x)+smoothstep(.03,.0,abs(w-.3-(n1.w-.5)*.2))*.4*smoothstep(.45,.7,nz(p*2.3+30.).y);f=mix(f,vec3(.93,.95,.87),es*.75);A1=mix(A1,1.,es*.6);c=mix(c,f,ag);al=mix(1.,A1,ag);}}
  }
  // ========== pedra ==========
  if(cob>0.){
    float h=9.,lo=0.;for(int i=1;i<13;i++){float t=float(i)*.27;if(R(p+vec2(0.,t))<0.){h=t;break;}lo=t;}
    vec3 k;float topo=1.;vec3 r0=mix(vec3(.80,.585,.375),vec3(.70,.36,.215),ver),r1=mix(vec3(.89,.735,.515),vec3(.82,.50,.315),ver),r2=mix(vec3(.665,.425,.275),vec3(.52,.225,.15),ver);
    if(h<9.){for(int i=0;i<5;i++){float t=(lo+h)*.5;if(R(p+vec2(0.,t))<0.)h=t;else lo=t;}}
    vec2 pe=p+vec2(0.,h);float s=p.x+pe.y*.62,Hf=2.35+(nz(vec2(s*.21,71.)).x-.5)*1.1+(nz(vec2(s*1.1,55.)).y-.5)*.34+(nz(vec2(s*4.,15.)).z-.5)*.12;topo=smoothstep(-.8,.8,(h-Hf)/PX);
    if(topo<1.){
      vec2 g=vec2(R(pe+vec2(.2,0.))-R(pe-vec2(.2,0.)),R(pe+vec2(0.,.2))-R(pe-vec2(0.,.2)));float nx=-g.x/max(length(g),.01);vec2 q=vec2(s,h);float v=h/Hf,e=.03,H0=par(q),Hx=par(q+vec2(e,0.)),Hz=par(q+vec2(0.,e));
      vec3 n=normalize(vec3(-(Hx-H0)/e*.34+nx*.85,-(Hz-H0)/e*.2+.12,1.)),L=normalize(vec3(-.62,.62,.62));float df=max(dot(n,L),0.),id=floor(cam(s,h));vec4 r=rd(vec2(id,31.)),rr=rd(vec2(id,90.));
      k=mix(r0,r1*1.06,smoothstep(.25,.8,rr.x));k=mix(k,r2,smoothstep(.6,.9,rr.y)*.8);k*=.93+.14*nz(q*vec2(3.,9.)).x+.06*nz(q*vec2(17.,30.)).y;k=mix(k,k*vec3(.80,.70,.66),smoothstep(.55,.85,nz(vec2(s*2.7,h*.35+8.)).w)*.55);
      float oc=smoothstep(.35,1.35,H0);k*=mix(vec3(.40,.31,.33),vec3(1.05,1.03,1.),df*1.08+.13)*(.62+.44*oc);k*=.74+.3*smoothstep(0.,1.,v);k+=vec3(.13,.095,.05)*pow(df,5.);
      k*=1.-.2*smoothstep(.8,.96,v)*smoothstep(1.,.97,v);
      // areia e blocos caídos no pé
      float ta=.16+.5*smoothstep(.35,.8,nz(vec2(s*.55,44.)).x)+(nz(vec2(s*2.2,12.)).y-.5)*.16;if(h<ta+.25){vec4 z=seixo(vec2(s,-h)+9.,2.6,.55);float am=smoothstep(ta,ta-.05,h);vec3 t=mix(r0,r1,.35)*(.66+.32*h/max(ta,.1)+(n1.x-.5)*.12)*mix(1.,.8,step(0.,nx)*nx);k=mix(k,t,am*.95);float zs=smoothstep(ta+.22,ta,h);k*=1.-z.z*.4*zs*(1.-z.x);k=mix(k,mix(r0,r2,z.w)*(.42+.8*z.y),z.x*zs);}
      k*=.72+.28*smoothstep(0.,.35,h);
    }
    vec3 u=vec3(0.);if(topo>0.){float e=.05,H0=alt2(p),dx=(alt2(p+vec2(e,0.))-H0)/e,dy=(alt2(p+vec2(0.,e))-H0)/e;float f=niv(p),id=floor(f);vec4 r=rd(vec2(id,140.));u=mix(r0,r1,.15+.75*r.x);u=mix(u,r2,smoothstep(.5,1.,r.y)*.34);u*=1.-.1*smoothstep(.75,1.,fract(f));
      float lz=clamp(dot(vec2(dx,dy),vec2(.72,.62)),-1.1,.8);u*=.95+lz*.17+(n1.x-.5)*.1+(nz(p*5.).y-.5)*.08;vec4 v=cel(p*.62+n1.xy*.35);float j=smoothstep(.035,.008,v.x)*smoothstep(.42,.62,nz(p*.4+80.).x);u*=1.-j*.42;u*=1.+smoothstep(.09,.04,v.x)*smoothstep(.42,.62,nz(p*.4+80.).x)*.07;
      // areia que o vento deixou em cima
      float sm=smoothstep(.46,.6,nz(p*.2+120.).x*.7+n2.x*.3+(.5-fract(f))*.1+(n1.y-.5)*.12),oo=onda(p),od=(onda(p+vec2(.035,.014))-oo)/.035;vec3 t=mix(mix(vec3(.765,.575,.365),vec3(.725,.385,.225),ver),mix(vec3(.875,.715,.475),vec3(.85,.52,.31),ver),clamp(.5-od*.011+(n2.y-.5)*.4,0.,1.));u=mix(u,t,sm*.9);
      vec4 z=seixo(p+21.,1.9,.05);u*=1.-z.z*.34*(1.-z.x);u=mix(u,r0*(.5+.75*z.y),z.x);
      u*=1.+.26*smoothstep(.16,.0,h-Hf)-.12*smoothstep(.5,.16,h-Hf)*step(.16,h-Hf);
      float ou=dot(-gr/gl,vec2(-.7,-.72));u*=1.+smoothstep(.34,.0,dr)*(ou>0.?ou*.2:ou*.62);
    }
    k=mix(k,u,topo);if(TM>.5){vec4 M0=texture(M,uv);}
    k+=gro*.04;c=mix(c,k,cob);al=mix(al,1.,cob);
  }
  c=clamp(c,0.,.93);o=vec4(c*al,al);
}`,
  inicia() {
    if (this.ok !== undefined) return this.ok; this.ok = false; if (/[?&]semgl/.test(location.search)) return false; try {
      const c = this.cv = this.cv || document.createElement('canvas'); c.width = c.height = this.S; const gl = this.gl = this.gl || c.getContext('webgl2', { alpha: true, antialias: false, depth: false, premultipliedAlpha: true, preserveDrawingBuffer: true, failIfMajorPerformanceCaveat: true }); if (!gl) return false;
      const sh = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); return q; }, p = this.p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, this.VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, this.FS)); gl.linkProgram(p); this.par = gl.getExtension('KHR_parallel_shader_compile'); this.ok = 'meio';
      if (!c.ouve) { c.ouve = 1; c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ok = false; if (World.job && World.job.gl) World.job = null; }); c.addEventListener('webglcontextrestored', () => { this.ok = undefined; if (Egito.em()) this.inicia(); }); }
    } catch (e) { console.warn('Areias desligadas: ' + e.message); this.ok = false; } return this.ok;
  },
  // a placa prepara o programa em segundo plano. Aqui só se pergunta se já acabou
  pronto() {
    if (this.ok !== 'meio') return this.ok === true; const gl = this.gl, p = this.p; if (this.par && !gl.isContextLost() && !gl.getProgramParameter(p, this.par.COMPLETION_STATUS_KHR)) return false; try {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) || gl.getShaderInfoLog(gl.getAttachedShaders(p)[1]) || 'programa');
      gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      this.u = {}; for (const n of ['O', 'PX', 'TM']) this.u[n] = gl.getUniformLocation(p, n); 'NABM'.split('').forEach((n, i) => gl.uniform1i(gl.getUniformLocation(p, n), i));
      this.tx = [0, 1, 2, 3].map(i => { const t = gl.createTexture(), w = i ? gl.CLAMP_TO_EDGE : gl.REPEAT; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, w], [gl.TEXTURE_WRAP_T, w]]) gl.texParameteri(gl.TEXTURE_2D, a, v); return t; });
      const R = rng(7717), d = new Float32Array(256 * 256 * 4); for (let i = 0; i < d.length; i++) d[i] = R(); gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, 256, 256, 0, gl.RGBA, gl.FLOAT, d); this.ok = true; this.dono = null;
    } catch (e) { console.warn('Areias desligadas: ' + e.message); this.ok = false; } return this.ok === true;
  },
  // tamanho do pedaço: mais nítido em tela grande, mais leve no celular
  lado: () => touch.on || !Gfx.hq || G.z < 1.12 ? CH : 1152,
  morada: (x, y) => { for (const k in EP) if (CHAO_D[k] && x + 16 > EP[k][0] - 21 && x < EP[k][0] + 21 && y + 16 > EP[k][1] - 21 && y < EP[k][1] + 21) return true; return false; },
  begin(cx, cy) {
    const X = cx * 32 - 16, Y = cy * 32 - 16, n = World.GN, A = new Float32Array(64 * 64 * 4), B = new Float32Array(64 * 64 * 4);
    for (let j = 0, o = 0; j < 64; j++) for (let i = 0; i < 64; i++, o += 4) { const a = clamp(X + i, 0, n - 1), b = clamp(Y + j, 0, n - 1), q = b * n + a, w = World.grid[q], x = a / 2, y = b / 2; A[o] = w; A[o + 1] = World.muro[q]; A[o + 2] = World.trail[q]; const f = A[o + 3] = Egito.fertil(x, y, w), l = f > .1 ? Egito.lavoura(x, y) : 0; B[o] = +(l === 1); B[o + 1] = +(l === 2); B[o + 2] = smooth(34, 16, hyp(x - EP.seth[0], y - EP.seth[1])); }
    return { gl: 1, cx, cy, k: cy * 100 + cx, A, B, L: this.lado(), M: this.morada(cx * 16, cy * 16) ? new Uint8Array(256 * 256 * 4) : null, j: 0, y: 0 };
  },
  // uma fatia do trabalho; tudo de uma vez quando o pedaço já precisa aparecer
  passo(J, tudo) {
    if (J.M && J.j < 256) { const t0 = performance.now(), C = [0, 0, 0, 0]; for (; J.j < 256 && (tudo || performance.now() - t0 < 5); J.j++) for (let i = 0, o = J.j * 1024; i < 256; i++, o += 4) { const tx = J.cx * 16 + (i + .5) / 16, ty = J.cy * 16 + (J.j + .5) / 16; C[0] = C[1] = C[2] = C[3] = 0; this.chao(tx, ty, noise(tx * 1.7, ty * 1.7, 5), noise(tx * .35, ty * .35, 6), World.waterAt(tx * T, ty * T), C); J.M[o] = clamp(C[0], 0, 255); J.M[o + 1] = clamp(C[1], 0, 255); J.M[o + 2] = clamp(C[2], 0, 255); J.M[o + 3] = C[3] * 255; } if (!tudo) return false; }
    const gl = this.gl, L = J.L; if (this.dono !== J) { this.dono = J; J.y = 0; const t = (i, a, w, d, f, ty) => { gl.activeTexture(gl.TEXTURE0 + i); gl.texImage2D(gl.TEXTURE_2D, 0, a, w, w, 0, f, ty, d); }; t(1, gl.RGBA16F, 64, J.A, gl.RGBA, gl.FLOAT); t(2, gl.RGBA16F, 64, J.B, gl.RGBA, gl.FLOAT); if (J.M) t(3, gl.RGBA8, 256, J.M, gl.RGBA, gl.UNSIGNED_BYTE); else t(3, gl.RGBA8, 1, new Uint8Array(4), gl.RGBA, gl.UNSIGNED_BYTE); gl.viewport(0, 0, L, L); gl.uniform2f(this.u.O, J.cx * 16, J.cy * 16); gl.uniform1f(this.u.PX, 16 / L); gl.uniform1f(this.u.TM, J.M ? 1 : 0); }
    const n = tudo ? L : Math.ceil(L / this.F); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, J.y, L, n); gl.drawArrays(gl.TRIANGLES, 0, 3); J.y += n; return J.y >= L;
  },
  // o mesmo de Moradas.chao, guardando também quanto do chão foi coberto
  chao(tx, ty, n, n2, w, C) {
    let k = '', a = 0, b = 0; for (const q in EP) { const p = EP[q]; if (Math.abs(tx - p[0]) < 21 && Math.abs(ty - p[1]) < 21 && CHAO_D[q]) { k = q; a = tx - p[0]; b = ty - p[1]; break; } } if (!k) return;
    const duna = smooth(.52, .68, noise(tx * .21, ty * .3, 361) * .8 + noise(tx * 1.1, ty * 1.1, 362) * .24), mix = (r, g, bl, q) => { q = clamp(q, 0, 1); C[0] = lerp(C[0], clamp(r, 0, 255), q); C[1] = lerp(C[1], clamp(g, 0, 255), q); C[2] = lerp(C[2], clamp(bl, 0, 255), q); C[3] = lerp(C[3], 1, q); }, borda = (W, H) => smooth(-.1, .5, Math.min(W - Math.abs(a), H - Math.abs(b)) + (n - .5) * 1.5 + (n2 - .5) * 2.4); CHAO_D[k](a, b, tx, ty, n, n2, mix, borda, duna, w);
  },
  finish(J) { const L = J.L, c = mkCanvas(L, L), g = c.getContext('2d'); g.drawImage(this.cv, 0, this.S - L, L, L, 0, 0, L, L); g.scale(L / CH, L / CH); detail(g, J.cx, J.cy); c.areia = 1; this.dono = null; World.chunks.set(J.k, c); while (World.chunks.size > 30) World.chunks.delete(World.chunks.keys().next().value); return c; }
};
// ---------- o que se pinta por cima do chão ----------
Areias.lista = null;
Areias.selos = function () {
  const mk = (n, w, h, fn) => Array.from({ length: n }, (_, i) => Selos.mk(w, h, (g, R) => fn(g, R, i)));
  this.lista = {
    tufo: mk(6, 56, 44, (g, R, i) => { ell(g, 4, 13, 17, 5, 'rgba(70,40,24,.3)'); for (let k = 0; k < 30; k++) { const a = -Math.PI * (.08 + R() * .84), l = 11 + R() * 17, x = (R() - .5) * 9; curve(g, [x, 12, x + Math.cos(a) * l * .45, 12 + Math.sin(a) * l * .7, x + Math.cos(a) * l, 12 + Math.sin(a) * l * .78], 1.5 - k * .02, k < 10 ? '#6b5228' : k < 21 ? ['#a08544', '#8c7a3c'][i % 2] : '#dcc27a'); } }),
    caco: mk(5, 40, 26, (g, R) => { for (let k = 0; k < 3; k++) { const x = -11 + k * 10 + R() * 4, y = -4 + R() * 9, s = 3 + R() * 3.4, a = R() * 6, P = []; for (let q = 0; q < 5; q++) P.push(x + Math.cos(a + q * 1.25) * s * (.7 + R() * .5), y + Math.sin(a + q * 1.25) * s * .66); poly(g, P.map((v, q) => v + (q % 2 ? 1.5 : 1.3)), 'rgba(70,38,22,.4)'); poly(g, P, ['#b5633a', '#c9824e', '#8f4a2c'][k]); limb(g, P[0], P[1], P[2], P[3], .9, 'rgba(255,220,170,.6)'); } }),
    rastro: mk(4, 120, 60, (g, R) => { const d = R() * 18 - 9; for (let k = 0; k < 26; k++) { const t = k / 25, x = -54 + t * 108, y = Math.sin(t * 4 + d) * 11 + d * t; for (const s of [-1, 1]) ell(g, x + (s > 0 ? 2 : 0), y + s * 3, 1.5, .9, 'rgba(104,64,36,.42)', .4); } }),
    bloco: mk(5, 100, 64, (g, R, i) => {
      const w = 25 + R() * 12, h = 12 + R() * 5, F = 11, q = () => (R() - .5) * 3.4, c = R() < .5 ? -1 : 1, T1 = [-w, -h + 3, -w + 4, -h + q(), -w * .3, -h + q() * .5, w * .35, -h + q() * .5, w - 7 - R() * 6, -h, w - 3, -h + 5, w, -h + 9, w + q() * .4, h - 5, w * .3, h - 3 + q() * .5, -w * .4, h - 3 + q() * .5, -w + 1, h - 5]; g.rotate((R() - .5) * .44); g.scale(c, 1);
      g.save(); g.translate(8, 9); poly(g, T1, 'rgba(66,38,34,.3)'); g.restore(); g.save(); g.translate(0, F); poly(g, T1, '#7d5638'); g.restore(); poly(g, [-w, 0, w, 0, w, h + F - 6, -w + 1, h + F - 6], '#8a6040'); const l = g.createLinearGradient(-w, -h, w, h); l.addColorStop(0, '#d9b888'); l.addColorStop(.6, '#c29a6c'); l.addColorStop(1, '#ab8157'); poly(g, T1, l);
      g.strokeStyle = 'rgba(246,222,178,.75)'; g.lineWidth = 1.5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-w + 1, h - 6); for (let k = 0; k < 10; k += 2) g.lineTo(T1[k], T1[k + 1]); g.stroke(); for (let k = 0; k < 40; k++) ell(g, -w + 3 + R() * (w * 2 - 7), -h + 4 + R() * (h * 2 - 10), .6 + R() * 1.1, .6, R() < .6 ? 'rgba(104,66,40,.3)' : 'rgba(255,236,200,.35)'); if (i % 2) curve(g, [w * .1, -h + 2, w * .2 + q(), 0, w * .05, h - 4], 1.1, 'rgba(84,50,32,.6)');
      g.strokeStyle = 'rgba(98,60,38,.55)'; g.lineWidth = 1.3; g.beginPath(); const x = -w * .62; if (i === 0) { g.ellipse(x + 8, -2, 6, 3.2, 0, 0, TAU); g.moveTo(x + 23, -7); g.lineTo(x + 23, 3); } else if (i === 2) for (let k = 0; k < 6; k++) g.lineTo(x + k * 5, k % 2 ? -5 : 1); else if (i === 4) { g.arc(x + 9, -2, 4, 0, TAU); g.moveTo(x + 18, -5); g.lineTo(x + 28, -5); g.moveTo(x + 18, 0); g.lineTo(x + 28, 0); } g.stroke();
      for (let k = 0; k < 12; k++) { const u = k / 11, X = -w - 7 + u * (w * 2 + 14); ell(g, X, h + F - 5 + Math.sin(u * 5 + i) * 2, 8, 5 + R() * 3, 'rgba(206,166,114,.6)'); }
    }),
    osso: mk(3, 50, 26, (g, R, i) => { const o = (x, y, X, Y, w) => { limb(g, x + 1, y + 2, X + 1, Y + 2, w, 'rgba(66,40,28,.35)'); limb(g, x, y, X, Y, w, '#e9dcc0'); limb(g, x, y - w * .25, X, Y - w * .25, w * .3, '#fff8e6'); }; o(-14, 5, 13, -4, 3.4 - i * .5); for (const [x, y] of [[-15, 3], [-14, 7], [13, -6], [15, -2]]) ell(g, x, y, 2.7, 2.4, '#efe4cc'); if (i > 1) o(-2, 9, 12, 7, 2); })
  };
};
Egito.detalhe0 = Egito.detalhe;
Egito.detalhe = function (g, cx, cy) {
  Selos.init(); if (!Areias.lista) Areias.selos(); const X = cx * CH, Y = cy * CH, R = rng(cx * 73 + cy * 919 + 9), L = Areias.lista, seth = (x, y) => hyp(x / T - EP.seth[0], y / T - EP.seth[1]) < 30, morada = (x, y) => Object.keys(CHAO_D).some(k => EP[k] && Math.abs(x / T - EP[k][0]) < 16 && Math.abs(y / T - EP[k][1]) < 16);
  const poe = (n, x, y, s, a = 0) => { const q = L[n][R() * L[n].length | 0]; g.save(); g.translate(x, y); if (a) g.rotate(a); g.scale(R() < .5 && n !== 'bloco' ? -s : s, s); g.drawImage(q.c, -q.w / 2, -q.h / 2, q.w, q.h); g.restore(); };
  for (let i = 0; i < 240; i++) {
    const x = 50 + R() * (CH - 100), y = 34 + R() * (CH - 68), t = R(), s = .75 + R() * .5, px = X + x, py = Y + y, w = World.waterAt(px, py), m = this.pedra(px, py); if (w > -.35) continue; if (m > -.35) { if (m > .5 && t < .02 && this.pedra(px, py + 3.4 * T) > .3) poe('tufo', x, y, s * .8); continue; }
    const fe = this.fertil(px / T, py / T, w), tr = World.trailAt(px, py);
    if (fe > .4) { if (this.lavoura(px / T, py / T)) continue; if (t < .34) leafy(g, x, y, 5 + R() * 4, 2, R() * 6, ['#6f8a3a', '#8aa04a', '#56702e'][R() * 3 | 0]); else if (t < .4) { const c = ['#fff4d8', '#f2c84a', '#d86a7a', '#8a9ae8'][R() * 4 | 0]; for (let k = 0; k < 4; k++) ell(g, x + Math.cos(k * 1.57) * 2, y + Math.sin(k * 1.57) * 1.6, 1.5, 1.2, c); ell(g, x, y, 1, .9, '#a86a1a'); } continue; }
    if (morada(px, py)) { if (t < .03) poe('caco', x, y, s * .8, R() * 6); continue; } if (tr > .3) { if (t < .02) poe('caco', x, y, s * .8, R() * 6); continue; }
    const perto = smooth(-3, -.6, m); if (t < .022 + perto * .05) poe('tufo', x, y, s * .9); else if (t > .97) poe('rastro', x, y, s, R() * 6); else if (t > .958) poe('caco', x, y, s, R() * 6); else if (t > .9555 && !seth(px, py)) poe('bloco', x, y, s); else if (t > .953) poe('osso', x, y, s, R() * 6);
  }
};
// planta de água que nascia em cima da falésia sai do caminho
Areias.limpa = W => { for (const o of W.objs) if (/^(lotus|papiro|juncoe)$/.test(o.type) && Egito.pedra(o.x, o.y) > -.35) W.remove(o); };
// ---------- encaixes: só no mapa do Egito ----------
{
  const be = World.begin, ch = World.chunk, ah = World.ahead, mo = World.monta;
  World.monta = function (map) { if (map === 'egito') Areias.inicia(); mo.call(this, map); if (map === 'egito') Areias.limpa(this); };
  World.chunk = function (cx, cy) {
    if (this.map !== 'egito' || !Areias.pronto()) return ch.call(this, cx, cy); const k = cy * 100 + cx, c = this.chunks.get(k); if (c) { this.chunks.delete(k); this.chunks.set(k, c); return c; }
    let J = this.job; if (J && J.gl && J.k === k) this.job = null; else J = Areias.begin(cx, cy); while (!Areias.passo(J, true)); return Areias.finish(J);
  };
  World.begin = function (cx, cy) { return this.map === 'egito' && Areias.pronto() ? Areias.begin(cx, cy) : be.call(this, cx, cy); };
  World.ahead = function (...a) {
    if (this.map === 'egito' && Areias.pronto()) {
      if (this.job && !this.job.gl) this.job = null; const J = this.job; if (J) { if (Areias.passo(J, false)) { this.job = null; const c = this.chunks.get(J.k); if (!c || !c.areia) Areias.finish(J); } return; }
      // pedaços pintados antes de a placa ficar pronta são trocados um a um, do mais recente para o mais antigo
      let v = -1; for (const [k, c] of this.chunks) if (!c.areia) v = k; if (v >= 0) { this.job = Areias.begin(v % 100, v / 100 | 0); return; }
    } ah.apply(this, a);
  };
}
// a placa leva alguns segundos para preparar o programa na primeira vez: começa antes de o Egito aparecer
{ const cedo = () => { try { const s = loadSave(); if (s && (s.map === 'egito' || s.opened && s.opened.eg_veio)) Areias.inicia(); } catch (e) { } }; setTimeout(cedo, 2500); for (const k of ['resgate', 'vai']) { const f = Barco[k]; Barco[k] = function (...a) { Areias.inicia(); return f.apply(this, a); }; } }
