(()=>{
 const G=window.G,D=G&&G.coverData,TX=G&&G.coverTex,$=s=>document.querySelector(s),title=$('#scr-title'),stage=$('#stage');if(!D||!TX||!title||!stage)return;
 const calm=matchMedia('(prefers-reduced-motion:reduce)'),shown=()=>title.classList.contains('on'),dots=G.dots,sin=Math.sin,cos=Math.cos,clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);
 const out=x=>1-Math.pow(1-clamp(x),3),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 title.classList.add('c3d','c3d-wait');
 const now=()=>{const h=new Date().getHours();return h>=6&&h<17?'day':h>=17&&h<20?'eve':'night'};
 const SKY={day:{l:[1.06,1.02,.945],s:[.765,.75,.88],k:[1,1,1],sun:1,lamp:0,w:0},
  eve:{l:[1.09,.93,.84],s:[.72,.62,.80],k:[1,.97,.95],sun:.92,lamp:.85,sk:['#8d86c9','#ffb79c','#ffdcc6'],w:.75},
  night:{l:[1.10,.94,.70],s:[.55,.53,.80],k:[.95,.93,.97],sun:0,lamp:1.25,sk:['#3a3d74','#7f7fbd','#8d8cc6'],w:1}};
 const S={sky:'day',t0:-1e9,h:{},back:-1e9},LAMP=[120,300],HOLD=190;Object.assign(S,{m:[0,0],mt:[0,0],mk:0});      // m：镜头现在歪到哪；mk：挪多少（像素）
 const cv=document.createElement('canvas'),gl=/[?&]nogl/.test(location.search)?null:cv.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'});let P=null;
 const VS=`#version 300 es
 in vec2 q;uniform vec4 B;uniform mat3 M;out vec2 lq,p;void main(){lq=q;vec3 s=M*vec3(B.xy+q*B.zw,1.);p=s.xy;gl_Position=vec4(s.x/800.-1.,1.-s.y/450.,0.,1.);}`;
 const FS=`#version 300 es
 precision highp float;in vec2 lq,p;out vec4 o;uniform sampler2D C,E,N,W,Y,NB;uniform vec4 B,T,fo;uniform vec2 Z,lp,mo;uniform vec3 Lt,Sh,Ik,k0,k1,k2;uniform float t,sun,sunw,lamp,lampw,ring,win,kind,al,hov,dim,br,sky,dark,lift,cut,foc,z0,vt;
 float dt(vec2 v,float n){v=mat2(.752,-.659,.659,.752)*v/n;return (2.-cos(6.28318*v.x)-cos(6.28318*v.y))*.25;}
 float cutd(float v,float e){float f=max(fwidth(e)*.75,.03);return smoothstep(-f,f,v-(1.-e)*.98);}
 float ink(vec3 c){return clamp((.55-dot(c,vec3(.3,.6,.1)))/.35,0.,1.);}
 vec2 at(vec2 q){return(T.xy+clamp(q,.5/T.zw,1.-.5/T.zw)*T.zw)/Z;}
 void main(){
  if(kind>3.5){float r=length((p-vec2(800.,430.))*vec2(1.,1.2))/1000.;o=vec4(0.,0.,0.,1.)*cutd(dark*2.25-(1.02-r)*1.02,dt(p,17.));return;}
  if(kind>2.5){      // 泡面的热气：两缕往上飘的白点
   float y=1.-lq.y,s=0.;for(int i=0;i<2;i++){float f=float(i),x=.36+.26*f+(.13*sin(y*6.+f*2.1-t*1.5)+.06*sin(y*13.-t*2.3+f))*y;s=max(s,1.-abs(lq.x-x)/(.07+.13*y));}
   s=clamp(s,0.,1.)*smoothstep(0.,.18,y)*(1.-smoothstep(.45,1.,y));o=vec4(Ik,1.)*cutd(s*.74,dt(p,8.6))*.78*al;return;}
  if(kind>1.5){      // 指到的东西背后一圈往外散的浅点
   float r=length((p-fo.xy)/fo.zw);o=vec4(1.,.992,.955,1.)*cutd(clamp((1.46-r)*1.05+.10*sin(t*2.6-r*7.),0.,.62)*al,dt(p,13.))*.86;return;}
  vec2 q0=lq;if(mo.x!=0.||mo.y!=0.)for(int i=0;i<3;i++)q0=lq-mo*(texture(N,at(q0)).r-z0)/B.zw;
  vec2 uv=at(q0);vec4 c=texture(C,uv);
  if(kind>.5){float g=vt<.995?cutd(vt*1.1-.04,dt(p,6.4)):1.;o=vec4(mix(c.rgb*Ik,c.rgb*(sunw>.01?Lt:Sh),lift),1.)*c.a*al*g;return;}
  vec4 d=texture(E,uv);int id=int(texelFetch(E,ivec2(uv*vec2(textureSize(E,0))),0).b*255.+.5);
  float a=c.a*al;if(id==48)a*=ring;if(id==32)a*=clamp(hov*1.6,0.,1.);if(id==32||id==48)a*=1.-cut;
  if(id==176){vec2 b=p/vec2(1600.,900.);for(int i=0;i<3;i++)b=(p-mo*(texture(NB,b).r-z0))/vec2(1600.,900.);if(int(texelFetch(Y,ivec2(clamp(b,0.,.9999)*vec2(textureSize(Y,0))),0).b*255.+.5)!=160)discard;}
  if(a<.004)discard;
  float w=sin(t*1.5-length(p-vec2(900.,120.))*.0105),k=d.r*(1.-d.r)*4.,k3=d.g*(1.-d.g)*4.,e=dt(p,8.6),r=clamp((sun*1.6-.2-(1600.-p.x)/1600.*.95-p.y/900.*.3)*2.4,0.,1.);
  float v=clamp(d.r*sunw+br*k*w*.28,0.,1.)*1.12*smoothstep(0.,1.,r)-.06;if(r<.001||sunw<.01)v=-1.;
  float v2=clamp(d.g*lampw+br*k3*sin(t*1.5-length(p-lp)*.013)*.26,0.,1.)*1.12*clamp((lamp*1.5-length(p-lp)/1250.)*3.,0.,1.)-.06;if(lamp<.001||lampw<.01)v2=-1.;
  float lu=dot(c.rgb,vec3(.3,.6,.1)),ni=smoothstep(.16,.34,lu);
  vec2 wd=texture(W,p/vec2(1600.,900.)).rg;float lv=clamp(wd.r*sunw*1.5+wd.g*lampw*.8,0.,1.),vs=.30+.42*(1.-lv)+br*w*.11,vh=.36*clamp((p.x*.55-p.y*.35)/900.+.10,0.,1.)*sunw*(1.+br*w*.45);
  vec3 sd=(c.rgb*Sh+.03*Sh)*mix(vec3(1.),vec3(.75,.73,.88),cutd(vs,e)*ni),li=c.rgb*Lt;li+=(1.-li)*cutd(vh,e)*.36*ni;
  vec3 q=mix(sd,li,cutd(v,e));q=mix(q,max(q,c.rgb*vec3(1.12,.95,.70)),cutd(v2,e));
  float ln=clamp((.80-lu)/.62,0.,1.),lon=step(.01,lampw)*step(.12,lamp);
  if(id==32||id==48||id==192)q=c.rgb*Ik;
  if(id==96)q=mix(q,vec3(1.,.85,.5),win);
  if(id==128)q=mix(q,vec3(1.,.85,.5),max(win,.5));
  if(id==160||id==168){float y=clamp(p.y/900.*1.9,0.,1.);vec3 g=mix(c.rgb,mix(k0,k1,y),sky);g=mix(g,mix(vec3(1.),k1*.45+.55,sky),cutd(clamp(y*1.25-.10,0.,.62)+br*y*.09*sin(t*1.1-p.y*.012-p.x*.004),dt(p,13.))*.55);q=mix(g,c.rgb*Ik,ln*(sky>.5?1.:step(.5,ln)));}
  if(id==176){vec3 g=mix(c.rgb,k2,sky)*mix(vec3(.84,.85,.97),vec3(1.),cutd(d.r*max(sunw,.85)*1.12-.06,e));q=mix(g,c.rgb*Ik,ln);}
  if(id==208)q=mix(q,mix(vec3(1.,.843,.518),c.rgb*Ik,clamp((.62-lu)/.45,0.,1.)),lon);
  if(id==224)q=mix(q,vec3(1.,.965,.82),lon);
  if(id!=32&&id!=48&&id!=192)q*=1.-clamp(ink(texture(C,at(q0-vec2(2.,1.6)/B.zw)).rgb)-ink(c.rgb),0.,1.)*.75*vec3(0.,.30,.26);
  float rr=length((p-vec2(800.,470.))/vec2(980.,640.)),vg=clamp((rr-.70)*1.25+br*.05*sin(t*1.2-rr*6.),0.,.72)*step(.70,rr);
  vg=max(vg,foc*clamp((length((p-fo.xy)/fo.zw)-1.25)*.40,0.,.33));if(id!=32&&id!=48)q*=1.-cutd(vg,dt(p,17.))*step(.002,vg)*vec3(.20,.24,.08);
  q=mix(q,c.rgb*vec3(1.,.96,.88),lift);q+=hov*.035;float gy=dot(q,vec3(.3,.6,.1));q=mix(q,mix(vec3(gy),vec3(.93,.91,.90),.42),dim);
  o=vec4(q,1.)*a;}`;
 function init(){
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x},pr=gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.bindAttribLocation(pr,0,'q');gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const u={};for(let i=0,n=gl.getProgramParameter(pr,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(pr,i).name;u[a]=gl.getUniformLocation(pr,a)}
  ['C','E','N','W','Y','NB'].forEach((n,i)=>gl.uniform1i(u[n],i));gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);return{u,t:{}}}
 const load=(k,src)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{if(Math.max(i.naturalWidth,i.naturalHeight)>gl.getParameter(gl.MAX_TEXTURE_SIZE))return no(Error('图太大 '+k));while(gl.getError());gl.bindTexture(gl.TEXTURE_2D,P.t[k]=gl.createTexture());gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);if(gl.getError())return no(Error('图没装上 '+k));const m=k==='obj'||k==='bg'||k==='paper';if(m)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,m?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);if(m)gl.texParameterf(gl.TEXTURE_2D,gl.TEXTURE_MAX_LOD,1);for(const w of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);ok()};i.onerror=no;i.src=src||TX[k]});
 let live=!!gl;if(live)try{P=init()}catch(e){console.warn('封面着色器没编译过，退回静态图',e);live=false}
 const el=live?cv:new Image();el.className='c3d-cv';el.setAttribute('aria-hidden','true');if(!live){el.alt='';}title.append(el);
 const DROP={b_low:60,b_mid:170,b_con:280,b_new:390},IN={cup:[200,300,60],nb:[330,620,200],note:[480,40,260]};
 const SEQ=[['*bg_p'],['cloud'],['*aura'],['*steam'],['cup'],['t_set','cup'],['lap'],['st','lap'],['pencil'],['b_low'],['b_mid'],['b_con'],['t_cont','b_con'],['b_new'],['note'],['t_load','note'],['nb'],['t_gal','nb'],['*paper']];
 const HK={lap:'start',b_con:'continue',note:'load',nb:'notebook',cup:'settings'},hv=n=>(S.h[HK[n]]||{v:0}).v,lab=n=>clamp((S.h[HK[n]]||{w:0}).w),MINE={pc:'start',bk:'continue',nb:'notebook'};
 const pulled=()=>{const h=S.h.continue;return h?lv&&lv.k==='bk'?Math.max(h.v,ease((performance.now()-lv.t0)/260)):Math.max(0,h.v):0},lapAt=()=>Math.round(clamp(Math.max(hv('lap'),lv&&lv.k==='pc'?(performance.now()-lv.t0)/130:0))*4),conAt=()=>clamp(Math.round(pulled()*8),0,8);
 const layer=n=>D.l[n==='lap'||n==='st'?n+lapAt():n==='b_con'?'con'+conAt():n==='t_cont'?n+conAt():n];
 const box=n=>layer(n).b,mul=(a,b)=>[a[0]*b[0]+a[3]*b[1],a[1]*b[0]+a[4]*b[1],0,a[0]*b[3]+a[3]*b[4],a[1]*b[3]+a[4]*b[4],0,a[0]*b[6]+a[3]*b[7]+a[6],a[1]*b[6]+a[4]*b[7]+a[7],1],I=[1,0,0,0,1,0,0,0,1];
 const at=(cx,cy,sx,sy,r=0,dx=0,dy=0)=>{const c=cos(r),s=sin(r);return[c*sx,s*sx,0,-s*sy,c*sy,0,cx+dx-c*sx*cx+s*sy*cy,cy+dy-s*sx*cx-c*sy*cy,1]};
 function place(n,τ,T){ // 东西现在在哪儿：开场的位置 × 指到时的动作
  if(n==='lap')return I;const b=box(n),cx=b[0]+b[2]/2,by=b[1]+b[3],h=hv(n);
  if(n in DROP){const x=clamp((τ-DROP[n])/240);if(x<=0)return null;const q=x*x,l=clamp((τ-DROP[n]-240)/300),sq=l<1&&x>=1?sin(l*9.4)*(1-l)*.035:0,m=at(cx,by,1+sq*.6,1-sq,(1-q)*.10*(n==='b_mid'||n==='b_new'?1:-1),0,-(1-q)*(b[1]+b[3]+40));
   if(n!=='b_con')return m;const f=pulled()*8,j=conAt(),a=D.cc[Math.min(j,7)],b_=D.cc[Math.min(j,7)+1];return mul([1,0,0,0,1,0,(b_[0]-a[0])*(f-j),(b_[1]-a[1])*(f-j),1],m)}
  if(!IN[n])return I;const [d,dx,dy]=IN[n],x=out((τ-d)/430);if(x<=0)return null;const wob=n==='cup'?sin(T*.012)*.02*h*(calm.matches?0:1):0;
  return n==='cup'?at(cx,by,1,1,(1-x)*.2+h*.03+wob,(1-x)*dx,(1-x)*dy-h*7):at(cx,by,1+h*(n==='note'?.09:.035),1+h*(n==='note'?.09:.035),(1-x)*(n==='nb'?.12:-.4)-h*(n==='note'?.10:.022),(1-x)*dx,(1-x)*dy-h*(n==='note'?20:15))}
 function draw(T){
  const u=P.u,t=dots&&dots.web?dots.t:T/1000,τ=calm.matches?1e6:T-S.t0,s=SKY[S.sky],L_=lv?T-lv.t0:-1,fa=lv&&lv.on?0:1,cut=lv?ease(L_/HOLD):0,pc=lv&&lv.k==='pc';
  const tx=(i,k)=>{if(P.t[k]){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,P.t[k])}},bz=(k,z)=>{tx(0,k);tx(1,k+'_d');tx(2,k+'_z');gl.uniform2f(u.Z,...z)};tx(3,'wide');tx(4,'bg_d');tx(5,'bg_z');
  gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform3fv(u.Lt,s.l);gl.uniform3fv(u.Sh,s.s);gl.uniform3fv(u.Ik,s.k);(s.sk||['#ffffff','#ffffff','#ffffff']).forEach((c,i)=>gl.uniform3fv(u['k'+i],hex(c)));gl.uniform1f(u.sky,s.sk?1:0);gl.uniform1f(u.t,t);gl.uniform1f(u.cut,cut);gl.uniform1f(u.br,calm.matches?0:1-cut);
  gl.uniform1f(u.sunw,s.sun);gl.uniform1f(u.lampw,s.lamp);gl.uniform2f(u.lp,...LAMP);const lx=(τ-820)/60;gl.uniform1f(u.lamp,s.lamp?(lx<0?0:lx<1?.14:lx<2?0:out((τ-940)/900)*1.15+.13):0);
  gl.uniform1f(u.sun,ease((τ-780)/1150)*1.32);gl.uniform1f(u.win,s.w);gl.uniform1f(u.z0,D.z0);
  let top=null;for(const n in HK){const h=S.h[HK[n]];if(h&&h.v>.02&&(!top||h.v>top.v))top={n,v:clamp(h.v)}}
  const fz=top&&box(top.n),fo=fz?(q=>[(Math.max(0,q[0])+Math.min(1600,q[0]+q[2]))/2,(q[1]+Math.min(900,q[1]+q[3]))/2,Math.max(150,Math.min(1600,q[0]+q[2])-Math.max(0,q[0]))*.62,Math.max(120,Math.min(900,q[1]+q[3])-q[1])*.66])(fz):[800,450,400,300],foc=top?top.v*(1-cut):0,px=1-cut,mx=-S.m[0]*S.mk*px,my=-S.m[1]*S.mk*px;gl.uniform4f(u.fo,...fo);
  const q=(b,tx,m,o={})=>{gl.uniform4f(u.B,...b);gl.uniform4f(u.T,...tx);gl.uniformMatrix3fv(u.M,false,m);gl.uniform1f(u.kind,o.k||0);gl.uniform1f(u.al,o.a??1);gl.uniform1f(u.ring,o.r||0);gl.uniform1f(u.hov,o.h||0);gl.uniform1f(u.dim,o.d||0);gl.uniform1f(u.lift,o.l||0);gl.uniform1f(u.vt,o.vt??1);gl.uniform1f(u.foc,o.f??foc);gl.uniform2f(u.mo,o.flat?0:mx,o.flat?0:my);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)},full=[0,0,1600,900];
  const cd=S.h.continue&&S.h.continue.b.disabled?1:0,go=lv?ease(L_/360):0,bk=ease((T-S.back)/320),pu=clamp(pulled());
  if(fa>0){bz('bg',[1600,900]);q(full,full,I,{a:fa});bz('obj',D.at)}
  for(const [n,p] of SEQ){
   if(n==='*paper'){if(go<1){bz('paper',[1600,900]);q(full,full,at(800,450,1+go*.22,1+go*.26),{k:1,flat:1,a:lv?1-ease((L_-120)/240):bk});bz('obj',D.at)}continue}
   if(fa<=0&&!p)continue;
   if(n==='*steam'){if(!calm.matches)q(D.steam||[1176,206,150,190],[0,0,1,1],I,{k:3,flat:1,a:(1-cut)*clamp((τ-1500)/900)});continue}
   if(n==='*aura'){if(foc>.02)q(full,[0,0,1,1],I,{k:2,flat:1,a:foc});continue}
   if(n==='*bg_p'){if(pu>.01)q(D.l.bg_p.b,D.l.bg_p.t,I,{a:pu});continue}
   const w=place(p||n,τ,T);if(!w)continue;const L=layer(n),own=p?0:hv(n);
   if(p){const lb=lab(p),mine=lv&&MINE[lv.k]===HK[p];if(lb<=.004||fa<=0)continue;const [bx,by,bw,bh]=L.b,h=hv(p),k=1+h*(n==='t_cont'||n==='st'?0:.045),x=lv&&!mine?clamp(L_/HOLD):0;
    q(L.b,L.t,mul(w,at(bx+bw/2,by+bh/2,k,k)),{k:1,vt:lb*(1-x),l:mine?cut:0,a:p==='b_con'&&cd?.45:1});continue}
   if(n==='cloud'){const c=calm.matches?0:sin(t*.11)*17*(1-cut);q(L.b,L.t,[1,0,0,0,1,0,c,0,1],{});continue}
   q(L.b,L.t,w,{r:n==='b_con'?clamp(own*1.6):0,h:own,f:top&&n===top.n?0:foc,d:n==='b_con'?cd*.5*(1-cut)*lab(n):0,l:S.sky==='night'&&(n==='note'||n==='nb')?.5*(1-cut):0});
   const sh={b_low:'low_p',b_mid:'mid_p',pencil:'pencil_p'}[n];if(sh&&pu>.01)q(D.l[sh].b,D.l[sh].t,w,{a:pu})}
  if(S.rv&&S.rv<1e9){const x=clamp((T-S.rv)/760);gl.uniform1f(u.dark,1-ease(x));q(full,[0,0,1,1],I,{k:4});if(x>=1)S.rv=0}}
 const hull=A=>{A=A.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const h=Q=>{const r=[];for(const p of Q){while(r.length>1){const a=r[r.length-2],b=r[r.length-1];if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])<=0)r.pop();else break}r.push(p)}r.pop();return r};return[...h(A),...h(A.reverse())]};
 const rect=n=>{const [x,y,w,h]=box(n);return[[x+w*.04,y+h*.42],[x+w*.80,y+h*.03],[x+w*.90,y+h*.5],[x+w*.1,y+h*.92]]};
 const HIT={start:['btn-new','开始游戏',()=>[...D.hull.lap0,...D.hull.lap1],26],continue:['btn-continue','继续游戏',()=>[...D.hull.con0,...D.hull.con8],25],load:['btn-load','读档',()=>D.hull.note,27],notebook:['btn-gal','鉴赏',()=>D.hull.nb,24],settings:['btn-set','设置',()=>D.hull.cup,28]};
 for(const k in HIT){const [id,name,ls,z]=HIT[k],b=$('#'+id),o=b&&b.closest('.title-object');if(!o)continue;const H=hull(ls()),X=H.map(p=>p[0]),Y=H.map(p=>p[1]),x0=Math.max(0,Math.min(...X)),y0=Math.max(0,Math.min(...Y)),x1=Math.max(...X),y1=Math.min(900,Math.max(...Y));
  Object.assign(o.style,{left:x0+'px',top:y0+'px',width:x1-x0+'px',height:y1-y0+'px',zIndex:z});const clip=P=>b.style.setProperty('clip-path',`polygon(${P.map(p=>`${(p[0]-x0).toFixed(1)}px ${(p[1]-y0).toFixed(1)}px`)})`,'important'),near=k==='continue'?hull(D.hull.con0.slice()):H,wide=q=>{if(near!==H){clip(q?H:near);o.style.zIndex=q?30:z}};clip(near);b.setAttribute('aria-label',name);
  const nt=o.querySelector('.continue-context'),ns=o.querySelector('.no-save-label');if(nt)Object.assign(nt.style,{left:D.anc.c1[0]-330-x0+'px',top:D.anc.c1[1]-196-y0+'px',right:'auto',bottom:'auto'});if(ns)Object.assign(ns.style,{left:(D.anc.c0[0]+D.anc.c2[0])/2-81-x0+'px',top:(D.anc.c0[1]+D.anc.c2[1])/2-96-y0+'px'});
  const h=S.h[k]={to:0,v:0,s:0,w:0,b},on=()=>{if(lv)return;if(!h.over&&k==='continue'&&!b.disabled)snd('page',.35);h.over=true;h.peek=false;wide(!b.disabled);for(const j in S.h)if(S.h[j]!==h&&!S.h[j].over)S.h[j].to=0;h.to=1;kick()},off=()=>{if(h.pin||document.activeElement===b&&b.matches(':focus-visible')||b.matches(':hover'))return;h.over=false;h.to=0;wide(false);kick()};
  h.on=on;h.off=()=>{h.pin=0;h.over=false;wide(false);if(!lv){h.to=0;kick()}};
  b.addEventListener('pointerenter',on);b.addEventListener('focus',()=>b.matches(':focus-visible')&&on());b.addEventListener('pointerleave',()=>setTimeout(off));b.addEventListener('blur',()=>setTimeout(off))}
 {let finger=false;title.addEventListener('pointerdown',e=>{finger=e.pointerType==='touch'},true);
  title.addEventListener('click',e=>{if(!finger||lv||title.dataset.transitioning||scr.on)return;const b=e.target.closest('.object-hit'),h=Object.values(S.h).find(q=>q.b===b);
   for(const q of Object.values(S.h))if(q!==h&&(q.pin||q.over))q.off();if(!h)return;if(h.pin){setTimeout(h.off,420);return}h.pin=1;h.on();e.stopPropagation();e.preventDefault()},true)}
 const snd=(n,v)=>{try{window.GameAudio&&GameAudio.sfx(n,v)}catch(e){}};
 let raf=0,last=0,busyT=0,ready=false,man=0,lo=1,slow=0,lv=null;const kick=()=>{busyT=performance.now()+700;if(!raf&&live&&ready)raf=requestAnimationFrame(loop)};
 function fit(){if(!live)return;const r=stage.getBoundingClientRect(),z=man||clamp((r.width/1600||1)*Math.min(2,devicePixelRatio||1),.6,1.6)*lo,w=Math.round(1600*z),h=Math.round(900*z);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}}
 let quiet=0;for(const e of ['pointermove','pointerdown','keydown'])addEventListener(e,()=>{quiet=performance.now()},true);
 addEventListener('pointermove',e=>{if(e.pointerType==='touch'||calm.matches||!shown())return;const r=stage.getBoundingClientRect();S.mt=[clamp((e.clientX-r.left)/r.width*2-1,-1,1),clamp((e.clientY-r.top)/r.height*2-1,-1,1)*.6];kick()},{passive:true});
 function hint(T){const h=S.h.start;if(!h||lv||Object.values(S.h).some(q=>q.over)||T-S.t0<2300)return;const t=T-S.t0,first=t<4300,q=T-Math.max(quiet,S.t0+4300),on=first||(q>4500&&(calm.matches||(q-4500)%6500<1900));if(h.to!==+on){h.to=+on;h.peek=true;kick()}}
 function loop(T){raf=0;if(!shown()||document.hidden){last=0;return}if(lv&&lv.held){last=0;return}const busy=lv||T-S.t0<2300||T<busyT;if(!calm.matches||busy)raf=requestAnimationFrame(loop);if(!busy&&T-last<31)return;if(busy&&last&&T-S.t0>2600&&!lv){const d=T-last;slow=d>45&&d<400?slow+1:Math.max(0,slow-.5);if(slow>24&&lo>.5){slow=0;lo*=.75;fit()}}const dt=Math.min(50,last?T-last:16)/1000;last=T;
  hint(T);{const f=Math.min(1,dt*5);S.mk+=((lv||calm.matches?0:16)-S.mk)*(lv?1:Math.min(1,dt*2.5));for(const i of [0,1])S.m[i]+=(S.mt[i]-S.m[i])*f}
  for(const k in S.h){const h=S.h[k],wt=h.peek?0:h.to,mine=lv&&MINE[lv.k]===k;if(calm.matches){h.w=mine?1:wt;h.v=h.b.disabled?0:h.to;continue}h.w+=((mine?1:wt)-h.w)*Math.min(1,dt*(mine?26:wt?11:8));const to=h.b.disabled?h.to*(k==='continue'?.22:0):h.to;if(lv&&!(mine&&k!=='notebook'))h.v*=1-ease((T-lv.t0)/HOLD);h.s+=((to-h.v)*230-h.s*19)*dt;h.v+=h.s*dt;if(Math.abs(h.s)>.02||Math.abs(to-h.v)>.004||Math.abs(wt-h.w)>.004)busyT=Math.max(busyT,T+80)}
  draw(T)}
 const wait=ms=>new Promise(r=>setTimeout(r,ms)),V={},pic=new Image(),ld=new Image(),name=k=>`assets/ink/${k}_${S.sky}`;
 for(const k of ['pc','pc_x','in','nb','nb_x','bk']){const v=V[k]=document.createElement('video');Object.assign(v,{muted:true,playsInline:true,preload:'auto',className:'c3d-out'});v.setAttribute('aria-hidden','true');el.before(v)}
 pic.className='c3d-pic';ld.className='c3d-land';for(const e of [pic,ld]){e.alt='';e.setAttribute('aria-hidden','true');el.after(e)}
 const wake=v=>{if(v.readyState>2||v._w||v._r)return;v._w=1;const p=v.play();p&&p.then(()=>{v._w=0;if(!v._r){v.pause();try{v.currentTime=0}catch(e){}}},()=>{v._w=0})},phone=!!(window.ZS&&ZS.touch);
 if(phone)addEventListener('touchend',()=>{for(const k in V)if(V[k].getAttribute('src'))wake(V[k])},true);
 const want=(...ks)=>{for(const k of ks){const s=KAI.mv(name(k)+'.mp4'),v=V[k];if(v._s!==s){v._s=s;v.classList.remove('on');v.removeAttribute('src');KAI.film(s).then(u=>{if(v._s===s){v.src=u;if(phone)wake(v)}})}}},film=()=>{if(!calm.matches){want('pc');late()}ld.src=name('land')+'.png'};

 let lated=false;const late=()=>{if(lated){if(lated===2)rest();return}lated=1;KAI.after({pc:V.pc,soon:()=>[name('land')+'.png',name('act')+'.png'],more:async()=>{want('in');await KAI.has(V.in,20000);lated=2;rest();await KAI.has(V.nb,20000)},big:async()=>{for(const k of ['obj','obj_d','bg','bg_d','paper']){for(;live&&(lv||!shown()||performance.now()-S.t0<2600);)await wait(400);if(!live)return;try{await load(k);kick()}catch(e){return}await wait(120)}G.cover.sharp=true}})},rest=()=>{want('nb');const c=$('#btn-continue');if(c&&!c.disabled)want('bk')};
 const can=k=>!calm.matches&&V[k].readyState>2&&!V[k].error,canW=async k=>{if(calm.matches||V[k].error)return false;want(k);let bar=false,t0=performance.now();for(;!KAI.full(V[k])&&!V[k].error;){wake(V[k]);const t=performance.now()-t0;if(!bar&&t>260){bar=true;KAI.show(k.slice(0,2),()=>KAI.part(V[k]))}if(t>20000||k.length>2&&t>1200)break;await wait(40)}if(bar)KAI.hide();return can(k)};
 async function held(k,me){const s=name(k)+'.webp';if(pic.getAttribute('src')!==s)pic.src=s;const d=pic.decode().catch(()=>0),swap=()=>{pic.classList.add('on');for(const q in V)V[q].classList.remove('on')};if(V[k].classList.contains('on')&&!(pic.complete&&pic.naturalWidth))d.then(()=>{if(lv===me&&me.held===k)swap()});else{await d;if(lv!==me)return;swap()}title.classList.add('c3d-held');me.held=k;me.arm=performance.now()+260}
 const roll=(k,me)=>new Promise(ok=>{const v=V[k];v._r=1;let fin=0;const end=()=>{if(fin)return;fin=1;v._r=0;clearTimeout(tm);v.onended=null;me.end=null;try{v.pause()}catch(e){}ok()},tm=setTimeout(end,3600);me.end=end;me.t1=performance.now();
  const seen=()=>{if(lv!==me||fin)return;for(const q in V)V[q].classList.toggle('on',q===k);pic.classList.remove('on');if(!me.on){me.on=performance.now();kick()}};v.onended=end;try{v.currentTime=0}catch(e){}
  v.requestVideoFrameCallback?v.requestVideoFrameCallback(seen):v.addEventListener('playing',seen,{once:true});v.play().catch(end)});
 const begin=k=>{const me=lv={k,t0:performance.now(),h:(S.h.start||{v:0}).v};title.dataset.transitioning='true';title.classList.add('c3d-go');for(const q in S.h)S.h[q].to=+(k!=='nb'&&MINE[k]===q);kick();return me},free=()=>{delete title.dataset.transitioning};
 const skip=e=>{const me=lv;if(!me||!me.end||e.repeat||/^(Shift|Control|Alt|Meta|Tab|F\d+)/.test(e.key||''))return;e.preventDefault();e.stopImmediatePropagation();if(performance.now()-me.t1<350)return;me.cut=1;me.end()};addEventListener('pointerdown',skip,true);addEventListener('keydown',skip,true);
 async function lift(k,back,near){const me=begin(k);want(k);KAI.has(V[k],20000).then(()=>want(...back));if(near)(function f(){if(lv!==me||me.held)return;V[k].classList.contains('on')&&V[k].currentTime>.9?near():requestAnimationFrame(f)})();if(live&&ready&&await canW(k)){await wait(HOLD);if(lv!==me)return null;await roll(k,me)}if(lv!==me)return null;await held(k,me);if(lv!==me)return null;free();return me}
 async function lower(k){const me=lv;if(!me||!me.held)return;me.held=0;title.classList.remove('c3d-held');title.dataset.transitioning='true';if(live&&ready&&await canW(k))await roll(k,me);if(lv===me){still();free()}}
 function still(){if(lv){for(const k in S.h)Object.assign(S.h[k],{to:0,v:0,s:0,w:+(MINE[lv.k]===k),over:false});S.back=performance.now();lv.end&&lv.end()}lv=null;scr.hide();title.classList.remove('c3d-go','c3d-held','c3d-landed');pic.classList.remove('on');for(const k in V){V[k].classList.remove('on');try{V[k].pause()}catch(e){}}kick()}
 const scr=(()=>{
  const e=document.createElement('button'),bk=document.createElement('button'),c=document.createElement('canvas'),A=D.scr,W=852,H=Math.round(W*A.h/A.w),g=c.getContext('2d'),im={};let on=0,raf=0,was='';
  e.type=bk.type='button';e.className='pc-scr';bk.className='pc-back';bk.textContent='‹ 合上电脑';e.setAttribute('aria-label','点击屏幕开始');c.width=W;c.height=H;e.innerHTML='<span>点击屏幕开始</span>';e.prepend(c);e.style.width=W+'px';e.style.height=H+'px';title.append(e,bk);
  const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=A.q,a=x1-x2,b=x3-x2,d=x0-x1+x2-x3,p=y1-y2,r=y3-y2,s_=y0-y1+y2-y3,k=a*r-b*p,m=(d*r-b*s_)/k,n=(a*s_-d*p)/k;
  e.style.transform=`matrix3d(${[(x1-x0+m*x1)/W,(y1-y0+m*y1)/W,0,m/W,(x3-x0+n*x3)/H,(y3-y0+n*y3)/H,0,n/H,0,0,1,0,x0,y0,0,1].join()})`;
  const get=u=>{if(!im[u]){im[u]=new Image();im[u].src=u}return im[u].complete&&im[u].naturalWidth?im[u]:null},z=W/A.w*A.z;      // 地图一格在画布上占几格
  function paint(){raf=0;if(!on)return;raf=requestAnimationFrame(paint);const i=calm.matches?0:(performance.now()/50|0)%30,k=A.ord[S.sky][i],M=get(name('land')+'.png'),L=get(name('act')+'.png'),key=S.sky+k;if(!M||!L||key===was)return;was=key;
   const [ax,ay,aw,ah]=A.at,q=(v,o)=>Math.round((v-o)*z);g.imageSmoothingEnabled=false;g.fillStyle='#1a2140';g.fillRect(0,0,W,H);g.drawImage(M,q(0,A.o[0]),q(0,A.o[1]),Math.round(M.naturalWidth*z),Math.round(M.naturalHeight*z));
   g.drawImage(L,k%4*aw,(k>>2)*ah,aw,ah,q(ax,A.o[0]),q(ay,A.o[1]),q(ax+aw,A.o[0])-q(ax,A.o[0]),q(ay+ah,A.o[1])-q(ay,A.o[1]));
   const b_=H*.055;g.fillStyle='#222b52';g.fillRect(0,0,W,b_);['#f27a73','#ffd16b','#80d4a8'].forEach((c_,j)=>{g.fillStyle=c_;g.beginPath();g.arc(b_*(.75+j*.72),b_*.5,b_*.2,0,7);g.fill()})}
  e.onclick=()=>{if(lv&&performance.now()>lv.arm)enter()};bk.onclick=()=>lower('pc_x');
  return{e,show(){on=1;was='';title.classList.add('c3d-pc');if(!raf)paint();e.focus({preventScroll:true})},hide(){on=0;title.classList.remove('c3d-pc')},warm(){get(name('land')+'.png');get(name('act')+'.png')},get on(){return!!on}}})();
 title.addEventListener('click',e=>{if(scr.on&&lv&&performance.now()>lv.arm&&!e.target.closest('.pc-scr,.pc-back')){scr.hide();lower('pc_x')}});
 const nope=e=>{if(!scr.on||e.type==='keydown'&&e.key!=='Escape')return;e.preventDefault();e.stopImmediatePropagation();scr.hide();lower('pc_x')};addEventListener('keydown',nope,true);addEventListener('contextmenu',nope,true);
 let start=null;const tail=(me,ms,ok)=>setTimeout(()=>{if(lv!==me)return;if(shown()&&G.zs&&G.zs.going)return tail(me,120,ok);if(ok())still()},ms);
 async function open_(){want('pc');KAI.has(V.pc,20000).then(()=>{scr.warm();G.zs&&G.zs.warm(S.sky)});const me=await lift('pc',calm.matches?[]:['in','pc_x']);if(me)scr.show()}
 async function enter(){const me=lv;if(!me||me.held!=='pc')return;me.held=0;me.cut=0;title.dataset.transitioning='true';
  if(live&&ready&&await canW('in')){const r=roll('in',me);for(let i=0;i<40&&!V.in.classList.contains('on')&&me.end;i++)await wait(16);scr.hide();await r;if(lv!==me)return;title.classList.add('c3d-landed');await wait(me.cut?30:200);if(lv!==me)return}
  free();start();tail(me,1600,shown)}
 const take=async near=>!lv&&!title.dataset.transitioning&&!!await lift('nb',calm.matches?[]:['nb_x'],near),put=()=>lower('nb_x');
 {const b=$('#btn-new'),old=b&&b.onclick;if(b&&old){start=e=>old.call(b,e);b.onclick=()=>{if(!lv&&!title.dataset.transitioning&&shown())open_()}}}
 const boom=document.createElement('div');boom.className='tt-boom';boom.setAttribute('aria-hidden','true');stage.append(boom);let run=null;const Bm=dots&&dots.add(boom,{size:[1600,900],cell:54,g:[-.0009,0,-.4,1],w:[720,370,1,2],deep:0,on:()=>!!run,hot:true,c:'rgb(143,220,194)'});
 function burst(full){if(calm.matches||!dots||!dots.web)return;const me=run={t:performance.now(),open:0},o=Bm.dotq.o;o.c=D.page&&D.page[S.sky]||'#fff9e2';boom.style.background=full?o.c:'';boom.classList.add('on');
  (function f(n){if(run!==me)return;const a=full?1:(n-me.t)/260;if(!me.open){o.g=[-.0011,0,-.25+clamp(a)*2.6,1];if(!shown()&&n-me.t>(full?90:300)||n-me.t>1500&&!(G.zs&&G.zs.going)){me.open=n;boom.style.background=''}}else{const b=(n-me.open)/520;o.g=[.0012,0,1.1-b*b*3.2,1];if(b>=1){run=null;boom.classList.remove('on');return}}Bm.dotq.dirty=true;dots.wake();requestAnimationFrame(f)})(me.t)}
 {const b=$('#btn-continue'),old=b&&b.onclick;if(b&&old)b.onclick=async e=>{if(lv||title.dataset.transitioning||!shown())return;
  title.dataset.transitioning='true';if(!(live&&ready&&await canW('bk'))){burst();free();return old.call(b,e)}
  const me=begin('bk');snd('page',.7);await wait(Math.max(HOLD,S.h.continue.v>.9?0:280));if(lv!==me)return;await roll('bk',me);if(lv!==me)return;burst(true);free();old.call(b,e);tail(me,shown()?700:0,()=>true)}}
 const lost=()=>{title.classList.add('c3d-lost');labs()};
 function labs(){if(title.querySelector('.c3d-lab'))return;const i=new Image();i.onload=()=>{for(const [n,id] of [['st0','btn-new'],['t_cont0','btn-continue'],['t_load','btn-load'],['t_gal','btn-gal'],['t_set','btn-set']]){const L=D.l[n],b=$('#'+id),o=b&&b.closest('.title-object');if(!o)continue;const c=document.createElement('canvas');c.className='c3d-lab';c.width=L.t[2];c.height=L.t[3];c.getContext('2d').drawImage(i,...L.t,0,0,L.t[2],L.t[3]);Object.assign(c.style,{left:L.b[0]-parseFloat(o.style.left)+'px',top:L.b[1]-parseFloat(o.style.top)+'px',width:L.b[2]+'px',height:L.b[3]+'px'});o.append(c)}};i.src=G.coverTex.obj}
 function build(){const k=title.dataset.sky;S.sky=SKY[k]?k:k==='am'||k==='pm'?'day':now();if(!live)el.src=name('cover')+'.webp';film();fit();kick();return Promise.resolve()}
 function rise(){if(live&&ready){S.t0=performance.now();if(S.rv===1e9){S.rv=calm.matches?0:S.t0;S.t0+=calm.matches?0:260}kick()}}
 const go=()=>{if(shown()){still();build();rise()}};let was=false;const chk=()=>{const n=shown();if(n&&!was)go();if(!n&&was)still();was=n};
 if(live)cv.addEventListener('webglcontextlost',e=>{e.preventDefault();live=false;lost()});
 (live?KAI.tex(['bg','bg_d','bg_z','obj','obj_d','obj_z','wide','paper'],load):Promise.resolve().then(()=>{KAI.hide();KAI.up();KAI.after({pc:{},more:async()=>{},big:async()=>{}})})).then(()=>{ready=true;if(!live)labs();title.classList.remove('c3d-wait');new MutationObserver(chk).observe(title,{attributes:true,attributeFilter:['class']});chk()},()=>{live=false;title.classList.remove('c3d-wait');lost()});
 addEventListener('resize',()=>{fit();kick()});document.addEventListener('visibilitychange',()=>kick());calm.addEventListener('change',()=>kick());
 G.cover={build,rise,burst,still,take,put,open:open_,enter,shut(){if(scr.on){scr.hide();lower('pc_x')}},reveal(){S.rv=1e9},sky(k){title.dataset.sky=k;return build()},get q(){return{sky:S.sky,live,ready,w:cv.width,film:Math.min(V.pc.readyState,V.nb.readyState),held:lv?lv.held||'':null,pc:scr.on,pull:+pulled().toFixed(3),lab:Object.fromEntries(Object.entries(S.h).map(([k,h])=>[k,+h.w.toFixed(3)])),m:S.m.map(v=>+(v*S.mk).toFixed(2)),lv:lv&&{on:!!lv.on,k:lv.k}}},set ss(v){man=v;fit();kick()}};
})();
