(()=>{
 const $=s=>document.querySelector(s),stage=$('#stage'),vn=$('#scr-vn'),bg=$('#vn-bg'),box=$('#vn-box'),flow=$('#vn-flow'),pick=$('#vn-choices'),npc=$('#spr-npc'),nan=$('#spr-nan'),dice=$('#dice-panel'),M=window.G&&G.mv;if(!M||!vn||!box)return;
 const off=M.off,go=M.go,cv=M.cv;
 const BIG={nan:[2.08,203,272,152,258],jiang:[1.66,22,315,86,1318],li:[1.72,154,285,150,1300],xu_ci:[1.75,93,260,122,1305],ye_famo:[1.88,185,265,150,1285],ye_yunan:[1.66,11,282,90,1300],song_duan:[1.72,45,315,104,1300],song_jin:[1.88,112,290,130,1300]};
 const who=src=>(src.match(/assets\/([a-z_]+)\//)||[])[1]||'';
 const spot=src=>{const t=BIG[who(src)]||BIG.li,ht=/_child/.test(src)?405:/_teen/.test(src)?225:t[1],T=/_child/.test(src)?t[3]+90:t[3];return[t[4]-t[2]*t[0],T-ht*t[0],582*t[0],1080*t[0],t[4],T]};

 const top=document.createElement('canvas');top.id='ink-talk';top.setAttribute('aria-hidden','true');bg.after(top);
 const dt=document.createElement('i');dt.className='dt';dt.setAttribute('aria-hidden','true');box.prepend(dt);
 const D=G.dots;if(D)D.add(dt,{size:[640,230],cell:15,g:[.00125,.0031,-1.04,.55],w:[-.00105,-.0012,0,0],deep:.3,T:4.4});
 const gl=top.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});let web=false,U={};
 const HUE={xu:['#8fd9f3','#58c0e6'],jiang:['#a9c4f8','#7ca4f0'],li:['#ffbd8a','#ff9a5c'],duan:['#ff9cab','#ff7286'],jin:['#c0b9f6','#a096ea'],fa:['#c9e588','#a6cf58'],yun:['#ffdb78','#ffc23d'],nan:['#8fdcc2','#5cc4a2']};
 const DIR={jiang:'jiang',li:'li',xu_ci:'xu',ye_famo:'fa',ye_yunan:'yun',song_duan:'duan',song_jin:'jin',nan:'nan'};
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
 const FS=`#version 300 es
precision highp float;uniform vec3 fa,fb,ga,gb;uniform float s,H,fl,cov,fk,side,on,t,ed,sd;out vec4 o;
float web(float v,float T){return v>=.999?1.:v<=.01?0.:clamp((v-(1.-T)*.98)*7.+.1,0.,1.);}
float dot_(vec2 v,float z){vec2 g=mat2(.7071,-.7071,.7071,.7071)*v/z*3.14159265;return(cos(g.x)*cos(g.y)+1.)/2.;}
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float br(vec2 p){float x=t*1.428-(p.x*.00085-p.y*.0011)*6.2832;return sin(x-.45*sin(x));}
float big(vec2 p,float z){const mat2 R=mat2(.70711,-.70711,.70711,.70711);vec2 u=R*p/z,i=floor(u),f=u-i-.5,q=vec2(f.x<0.?-1.:1.,f.y<0.?-1.:1.);float m=-9.;for(int j=0;j<4;j++){vec2 e=i+.5+vec2(j&1,j>>1)*q,c=(e*R)*z;float b=clamp((c.y-c.x*.3-300.)/900.+.26*br(c),0.,.62),r=.75*sqrt(b);if(r>.05)m=max(m,r-length(u-e));}return clamp(m*z*s+.5,0.,1.);}
void main(){vec2 p=vec2(gl_FragCoord.x,H-gl_FragCoord.y)/s;float T=dot_(p,13.),q=p.x/1200.;if(side>0.)q=1.-q;
 float w=web(clamp((fk*1.7-q)/.7,0.,1.),dot_(p,11.));vec3 A=mix(ga,fa,w),D=mix(gb,fb,w);
 vec3 c=mix(A,D,big(p,24.));
 float n=(ns(p/150.+3.)*.7+ns(p/60.)*.3-.5)*70.;
 float m=max(smoothstep(330.,20.,p.x)*clamp(-sd,0.,1.),smoothstep(1270.,1590.,p.x)*clamp(sd,0.,1.)),y0=ed-62.-190.*m;
 float lo=web(clamp((p.y-y0)/(130.+230.*m)+.1*br(p),0.,.6)*step(y0,p.y)*step(.5,on+cov),T),a=max(lo*on,web(clamp((cov*2200.-p.x+n)/140.,0.,1.),T)*step(.001,cov));
 float z=fl*3.1-.3-length((p-vec2(806.,425.))/vec2(560.,470.))+n/140.;z-=clamp((600.-p.x)/170.,0.,3.);a*=1.-web(clamp(z/.42,0.,1.),T)*step(.001,fl);
 o=vec4(mix(A,mix(c,vec3(1.),.45),cov)*a,a);}`;
 function boot(){if(!gl)return false;const sh=(t,q)=>{const x=gl.createShader(t);gl.shaderSource(x,q);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x},P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,'#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P));gl.useProgram(P);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);for(const k of ['fa','fb','ga','gb','s','H','fl','cov','fk','side','on','t','ed','sd'])U[k]=gl.getUniformLocation(P,k);return true}
 const giveUp=e=>{console.warn('对话画面：不画网点',e&&e.message||'');web=false;top.hidden=true};
 try{web=boot();if(!web)giveUp()}catch(e){giveUp(e)}
 top.addEventListener('webglcontextlost',e=>{e.preventDefault();giveUp()});

 const zoom=()=>Math.max(.5,Math.min(2,(stage.getBoundingClientRect().width/1600||1)*Math.min(2,devicePixelRatio||1))),CUT=new Map();
 function cutout(src){const z=zoom(),key=src+'|'+z.toFixed(3);let q=CUT.get(key);if(q)return q;q={ok:false,bad:false};CUT.set(key,q);while(CUT.size>9){const k=CUT.keys().next().value,o=CUT.get(k);if(D&&o.L)D.drop(o.L[0][0]);CUT.delete(k)}const im=new Image();im.src=src;
  im.decode().then(()=>{const r=spot(src);let u0=0,u1=1;try{const c=cv(97,60),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,97,180);const d=g.getImageData(0,0,97,60).data;let a=97,b=0;for(let i=3;i<d.length;i+=4)if(d[i]>40){const x=(i>>2)%97;a=Math.min(a,x);b=Math.max(b,x)}if(b>a){u0=(a-3)/97;u1=(b+4)/97}}catch(e){}
   const nan_=who(src)==='nan',X=Math.floor(r[0]+u0*r[2]-24),Y=Math.floor(r[5]-34),W=Math.ceil((u1-u0)*r[2]+(nan_?96:48)),H=Math.ceil(Math.min(1010,r[1]+r[3]+20)-Y),w=Math.round(W*z),h=Math.round(H*z),C=HUE[DIR[who(src)]]||HUE.nan;
   const one=()=>{const c=cv(w,h),g=c.getContext('2d');g.imageSmoothingQuality='high';return[c,g]},[a,ga]=one(),[ring,gr]=one(),[pp,gp]=one(),[dk,gd]=one(),[sh,gs]=one();
   ga.drawImage(im,(r[0]-X)*z,(r[1]-Y)*z,r[2]*z,r[3]*z);for(let i=0;i<20;i++)gr.drawImage(a,Math.cos(i*.314159)*6.5*z,Math.sin(i*.314159)*6.5*z);
   const tint=(g,c)=>{g.drawImage(ring,0,0);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,w,h);g.globalCompositeOperation='source-atop'};
   tint(gd,'#1f2f2c');tint(gs,C[0]);gs.setTransform(z,0,0,z,-X*z,-Y*z);gs.fillStyle=C[1];const sh0=D&&D.web?cv(w,h):null;if(sh0)sh0.getContext('2d').drawImage(sh,0,0);else M.dots(gs,X,Y,W,H,17,(x,y)=>Math.max(0,Math.min(.72,(y-r[5]-60)/900)));gs.setTransform(1,0,0,1,0,0);
   if(sh0){D.own(sh,{size:[w/z,h/z],z:()=>z,c:C[1],cell:17,g:[0,1/820,-.16,.85],w:[.0002,.0014,0,0],deep:.3,on:shown,paint(g,put){g.globalCompositeOperation='copy';g.drawImage(sh0,0,0);g.globalCompositeOperation='source-atop';put();g.globalCompositeOperation='source-over'}});D.draw(sh)}
   tint(gr,'#fffffb');if(nan_){gp.shadowColor='rgba(31,47,44,.4)';gp.shadowBlur=20*z;gp.shadowOffsetX=7*z;gp.shadowOffsetY=6*z}gp.drawImage(ring,0,0);gp.shadowColor='transparent';gp.drawImage(a,0,0);
   q.L=[[sh,'sh'],[pp,'pp'],[dk,'dk']];for(const [c,n] of q.L){c.className=n;c.style.cssText=`left:${X}px;top:${Y}px;width:${W}px;height:${H}px`}q.ok=true;sync()},()=>{q.bad=true;sync()});return q}

 const slot=(img,side,id,before)=>{const el=document.createElement('div');el.id=id;el.className='tk';el.setAttribute('aria-hidden','true');el.innerHTML='<div class="a"><div class="b"><div class="c"></div></div></div>';before.before(el);const [a,b,c]=['.a','.b','.c'].map(s=>el.querySelector(s));return{img,side,el,a,b,c,src:'',cut:null,on:0,to:0,in:0,vis:false}};
 const R=slot(npc,1,'tk-npc',flow),L=slot(nan,-1,'tk-nan',pick);let bare=false,told=false,edge=694,sway=0,aim=0,flood=0,paper=0,cov=0,raf=0,t0=0,tone='',old=HUE.nan,fk=1,side=1;
 const act=()=>stage.classList.contains('act'),pt=()=>stage.classList.contains('pt'),shown=()=>vn.classList.contains('on'),judge=()=>dice.classList.contains('on');
 function enter(q){q.vis=true;q.el.classList.add('on');for(const e of [q.a,q.c])e.getAnimations().forEach(x=>x.cancel());if(off()||!shown()){q.in=1;return}q.in=0;const k=q.side,d=M.lag()+(q===L?70:0),me=q.t=performance.now();
  const a=go(q.a,[{translate:`${k*760}px 60px`,rotate:`${k*17}deg`,scale:1.14},{translate:`${-k*34}px 0`,rotate:`${-k*3.4}deg`,scale:1.02,offset:.56},{translate:`${k*10}px 0`,rotate:`${k*1.1}deg`,scale:1,offset:.78},{translate:'0 0',rotate:'0deg',scale:1}],480,{delay:d,easing:'ease-out'});
  for(const c of q.c.children){if(c.className==='dk')go(c,[{opacity:1},{opacity:1,offset:.6},{opacity:.0}],430,{delay:d,easing:'linear'});if(c.className==='sh')go(c,[{translate:'0 0'},{translate:'0 0',offset:.5},{translate:`${k*74}px 6px`,offset:.7},{translate:`${k*(q.to?30:14)}px 5px`}],560,{delay:d})}
  if(a)a.finished.then(()=>{if(q.t===me)q.in=1},()=>{});else q.in=1}
 function leave(q){q.vis=false;q.in=0;q.t=0;const end=()=>{if(!q.vis)q.el.classList.remove('on')};if(off()||!shown()||judge())return end();const a=go(q.a,[{translate:'0 0',rotate:'0deg'},{translate:`${q.side*720}px 40px`,rotate:`${q.side*12}deg`}],210,{easing:M.IN,fill:'both'});a?a.finished.then(()=>{end();a.cancel()},()=>{}):end()}
 function hit(q,lv){if(!q.vis||q.in<1)return;const k=q.side;q.c.getAnimations().forEach(x=>x.cancel());
  if(lv>1)go(q.c,[{translate:`${-k*46}px 0`,rotate:`${-k*3}deg`,scale:1.13},{translate:`${k*14}px -4px`,rotate:`${k*1.6}deg`,scale:1.08,offset:.2},{translate:`${-k*10}px 2px`,rotate:'0deg',scale:1.08,offset:.34},{translate:`${k*6}px 0`,scale:1.07,offset:.48},{translate:'0 0',rotate:'0deg',scale:1.05,offset:.7},{translate:'0 0',rotate:'0deg',scale:1}],620,{easing:'ease-out'});
  else if(lv===1)go(q.c,[{translate:`${k*40}px 30px`,rotate:`${k*3.6}deg`,scale:.95},{translate:`${-k*12}px -10px`,rotate:`${-k*1.2}deg`,scale:1.025,offset:.5},{translate:'0 0',rotate:'0deg',scale:1}],320,{easing:'ease-out'});
  else go(q.c,[{translate:'0 0',scale:'1 1'},{translate:'0 -9px',scale:'.994 1.012',offset:.38},{translate:'0 0',scale:'1 1'}],190,{easing:'ease-out'})}
 function sync(){for(const q of [R,L]){const a=act(),src=q.img.getAttribute('src')||'',hide=!src||judge()||q.img.classList.contains('hide')||a&&(q===L||!pt());q.on=hide?0:1;
   if(src){const c=cutout(src);if(c.ok&&c!==q.cut){const same=who(q.src)===who(src),was=q.src;q.src=src;q.cut=c;q.c.replaceChildren(...c.L.map(x=>x[0]));const x=spot(src)[4];q.b.style.transformOrigin=q.c.style.transformOrigin=q.a.style.transformOrigin=`${x}px 960px`;if(!same&&q.vis)q.vis=false;else if(was!==src&&q.vis)hit(q,/surpris|shock|angry|panic/.test(src)?1:0)}}
   const r=src&&spot(src),w=q.img.style;if(r&&(w.width!==r[2]+'px'||w.left!==r[0]+'px'))w.cssText=`left:${r[0]}px;top:${r[1]}px;width:${r[2]}px;height:${r[3]}px`;
   if(q.on&&q.cut&&q.src===src){if(!q.vis)enter(q)}else if(!q.on&&q.vis)leave(q);q.el.classList.toggle('say',q.to===1)}L.el.classList.toggle('lit',told);
  vn.classList.toggle('front',!!L.on);wake()}
 const face=q=>{const r=spot(q.src||'assets/li/');return[r[4]+(q===L?6:0),r[5]+(q===L?205:190)]};

 function wake(){if(!raf&&web)raf=requestAnimationFrame(frame)}
 let busy=true;
 function frame(now){raf=0;if(!web||!shown()){t0=0;return}if(!busy&&t0&&now-t0<30){raf=requestAnimationFrame(frame);return}const dt=Math.min(60,t0?now-t0:16);t0=now;const F=off(),a=act();let more=false;
  const near=(v,to,ms)=>{const d=to-v;if(F||Math.abs(d)<.004)return to;more=true;return v+Math.sign(d)*Math.min(Math.abs(d),dt/ms)};
  const J=judge(),ok=J&&dice.classList.contains('res-ok')&&!dice.classList.contains('clock-moving');paper=near(paper,(a||bare)&&!J?0:1,320);cov=near(cov,J?1:0,360);fk=near(fk,1,380);sway=near(sway,aim,260);{const to=box.classList.contains('tall')?640:694;edge=F||Math.abs(to-edge)<1?to:edge+(to-edge)*Math.min(1,dt/70);if(edge!==to)more=true}flood=ok?near(flood,1,1500):near(flood,0,320);
  const z=stage.getBoundingClientRect().width/1600*Math.min(2,devicePixelRatio||1),W=Math.round(1600*z),H=Math.round(900*z);if(top.width!==W||top.height!==H){top.width=W;top.height=H}
  const E=t=>1-(1-t)**3,N=HUE[tone]||HUE.nan;
  gl.uniform3f(U.fa,...rgb(N[0]));gl.uniform3f(U.fb,...rgb(N[1]));gl.uniform3f(U.ga,...rgb(old[0]));gl.uniform3f(U.gb,...rgb(old[1]));gl.uniform1f(U.fk,E(fk));gl.uniform1f(U.side,side);gl.uniform1f(U.cov,E(cov));gl.uniform1f(U.on,paper);
  gl.uniform1f(U.ed,edge);gl.uniform1f(U.sd,sway);gl.uniform1f(U.t,D?D.t:1.9);gl.uniform1f(U.fl,1-(1-flood)**2);gl.uniform1f(U.s,z);gl.uniform1f(U.H,H);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);
  busy=more;if(more||D&&D.web&&!F&&D.rough<2)wake();else t0=0}
 for(const i of [npc,nan])new MutationObserver(sync).observe(i,{attributes:true,attributeFilter:['src','class']});
 for(const e of [stage,dice])new MutationObserver(sync).observe(e,{attributes:true,attributeFilter:['class']});let was=shown();
 new MutationObserver(()=>{const n=shown();if(n&&!was)for(const q of [R,L])if(q.vis){q.vis=false}was=n;sync()}).observe(vn,{attributes:true,attributeFilter:['class']});addEventListener('resize',()=>sync());
 let px=0;addEventListener('pointermove',e=>{if(!shown()||calmed()||act())return;const b=stage.getBoundingClientRect(),k=Math.max(-1,Math.min(1,((e.clientX-b.left)/b.width-.5)*2));if(Math.abs(k-px)<.02)return;px=k;L.el.style.translate=`${(-k*11).toFixed(1)}px 0`;R.el.style.translate=`${(-k*5).toFixed(1)}px 0`},{passive:true});const calmed=()=>off();

 function hue(c,from){if(!HUE[c]||c===tone)return;const jump=!shown()||!tone;old=HUE[tone]||HUE[c];tone=c;side=from;fk=jump||off()?1:0;stage.style.setProperty('--who',HUE[c][0]);stage.style.setProperty('--who2',HUE[c][1]);stage.style.setProperty('--who3','#'+rgb(HUE[c][0]).map(v=>Math.round(255*(v+(1-v)*.5)).toString(16).padStart(2,'0')).join(''));wake()}
 const NIGHT={dorm:'night',nightdorm:'night',night:'night',market:'night',track:'eve'},SK=G.bigMap&&G.bigMap.paper&&G.bigMap.paper.SKY||{};Object.assign(HUE,SK);const sky=b=>!vn.classList.contains('on-map')&&NIGHT[b]||(G.bigMap&&G.bigMap.clock&&G.state()?G.bigMap.clock():'am');
 let at='',last='';G.hook('setBg',o=>function(b,p){const k=b+'|'+(p||''),r=o.apply(this,arguments);if(k!==at){at=k;fk=1;tone='';last='';const c=DIR[who(npc.classList.contains('hide')?'':npc.getAttribute('src')||'')];hue(c||sky(b),1);if(shown()&&!act())M.wipe(HUE[tone][1],HUE[tone][0])}wake();return r});
 G.hue=src=>HUE[DIR[who(src)]];G.huek=k=>HUE[k];

 G.hook('say',o=>function(st){const w=st.who,c=w&&w!=='nan'&&w!=='sys'&&CHARS[w];
  if(w==='nan'){L.to=1;R.to=0;hue('nan',-1)}else if(c||w==='yun'){R.to=1;L.to=0;hue(w,1)}else if(w&&w!=='sys'){L.to=0;R.to=.4}told=!w;aim=w==='nan'?-1:c||w==='yun'?1:0;                                     // 旁白说的是主角自己的事，主角不压暗
  const r=o.apply(this,arguments),txt=typeof st.text==='string'?st.text:'',q=w==='nan'?L:c?R:null,yell=!!q&&/[！!]/.test(txt),tx=$('#vn-text'),n=txt.length;box.classList.toggle('long',n>88);tx.classList.toggle('yell',yell&&n<=30);tx.classList.toggle('loud',yell&&n<=11);sync();
  if(!off()&&!act()&&shown()){const k=q?q.side:0,ch=!!q&&w!==last;box.style.setProperty('--tl',q===L?'1.15deg':q?'-1.15deg':'0deg');
   if(yell){M.cam(k,1.7);hit(q,2);const [x,y]=face(q);M.rays(x,y,{c:['#fffffb','#fffffb',HUE[tone][1],'#fffffb']});M.shake(box,7,240)}
   else if(ch){M.cam(k,1);hit(q,1)}else if(q)hit(q,0);
   if(ch){go(box,[{translate:'0 34px'},{translate:'0 0'}],300,{easing:M.BACK});box.animate([{translate:`${k*820}px 0`},{translate:'0 0'}],{duration:340,easing:M.OUT,pseudoElement:'::before'});}
   if(q||w)last=w}else last=w;
  return r});
 const past=$('#vn-flow'),tx=$('#vn-text'),nm=$('#vn-name');if(past)box.append(past);
 const seat=()=>{if(!act())box.style.setProperty('--qx',(nm.textContent?nm.offsetLeft+nm.offsetWidth+20:tx.offsetLeft)+'px')};new MutationObserver(seat).observe(nm,{childList:true,subtree:true,characterData:true});
 const fit=s=>{box.classList.toggle('long',s.length>88);box.style.minHeight='';tx.textContent=s;box.classList.toggle('tall',tx.offsetHeight>128||!tx.classList.contains('yell')&&tx.offsetHeight>104)};
 G.hook('typeOut',o=>function(el,t){if(el.id!=='vn-text'||act())return o.apply(this,arguments);const s=String(t),was=box.classList.contains('tall'),shut=box.classList.contains('idle');fit(s);const now=box.classList.contains('tall');if(now!==was)wake();
  const r=o.apply(this,arguments),q=past&&past.querySelector('.bb:not(.nt)');seat();
  if(!off()&&shown()){if(now!==was&&!shut)go(box,[{transform:`translateY(${now?54:-54}px)`},{transform:'none'}],240,{easing:M.OUT});
   if(q){const c=HUE[q.dataset.who];q.style.setProperty('--qc',c?c[1]:'#c9d2cd');go(q,[{transform:`translate(${tx.offsetLeft-q.offsetLeft}px,${tx.offsetTop-q.offsetTop+8}px) scale(1.62)`,opacity:.9},{transform:'none',opacity:1}],230,{easing:M.OUT})}}
  else if(q){const c=HUE[q.dataset.who];q.style.setProperty('--qc',c?c[1]:'#c9d2cd')}
  return r});

 addEventListener('keydown',e=>{if(!pick.classList.contains('on')||!shown()||G.peek('overlayOpen')()||e.ctrlKey||e.altKey||e.metaKey)return;const Q=[...pick.querySelectorAll('.choice:not(:disabled)')];if(!Q.length)return;const i=Q.findIndex(b=>b.classList.contains('sel')),i0=i<0?Q.findIndex(b=>b.classList.contains('at')):i,dn=['ArrowDown','KeyS','ArrowRight','KeyD'].includes(e.code),u=['ArrowUp','KeyW','ArrowLeft','KeyA'].includes(e.code);   // 分镜是横着排的：左右键、上下键都能换
  if(dn||u){e.preventDefault();e.stopImmediatePropagation();const j=i0<0?(dn?0:Q.length-1):(i0+(dn?1:-1)+Q.length)%Q.length;Q.forEach((b,k)=>b.classList.toggle('sel',k===j));if(!off()&&G.peek('CFG').sound)window.GameAudio?.sfx('tick',.35)}
  else if(['Enter','Space'].includes(e.code)&&!e.repeat&&i>=0&&!document.activeElement?.closest?.('#vn-choices,#vn-hud')){e.preventDefault();e.stopImmediatePropagation();Q[i].click()}},true);
 pick.addEventListener('pointermove',v=>{const s=pick.querySelector('.sel');if(!s)return;s.classList.remove('sel');const c=v.target.closest('.choice');c&&c!==s&&c.dispatchEvent(new PointerEvent('pointerover',{bubbles:true}))});
 if(D&&D.web){const e=D.add(document.createElement('i'),{size:[420,96],cell:12,g:[.0022,.0018,-.55,.85],w:[-.0024,-.002,0,0],deep:.34,T:3.2}),put=b=>{if(b&&b.querySelector('.cd')&&G.mind)G.mind.glow(b,e)};
  pick.addEventListener('pointerover',v=>pick.querySelector('.sel')||put(v.target.closest('.choice')));pick.addEventListener('focusin',v=>put(v.target.closest('.choice')));new MutationObserver(()=>{const b=pick.querySelector('.choice.sel');b&&put(b)}).observe(pick,{subtree:true,attributes:true,attributeFilter:['class']})}
 sync();
 G.talk={fit,head:()=>{if(act()||!L.on||!L.src)return null;const r=spot(L.src);return[r[4]+176,r[5]+34]},think(){if(L.on&&!act()){L.to=1;R.to=0;sync()}},bare:v=>{bare=!!v;wake()},state:()=>({web,R:{src:R.src,grow:R.to,to:R.to,in:R.in},L:{src:L.src,grow:L.to,to:L.to,in:L.in},tone,paper}),busy:()=>!!raf};
})();
