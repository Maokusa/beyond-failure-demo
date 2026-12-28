(()=>{
 const stage=document.querySelector('#stage');if(!stage||!window.G)return;
 const calm=matchMedia('(prefers-reduced-motion:reduce)'),C=document.createElement('canvas'),gl=C.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});
 const FS=`#version 300 es
precision highp float;uniform vec4 g,w,k;uniform vec3 c;uniform float H;out vec4 o;
float v(vec2 p){float d=length(p-w.xy),a=w.w>1.5?g.x*d+g.z:g.x*p.x+g.y*p.y+g.z,s=k.w-(w.w>.5?d/w.z:dot(p,w.xy))*6.2832;return clamp(a+k.z*sin(s-.45*sin(s)),0.,g.w);}
void main(){const mat2 R=mat2(.70711,-.70711,.70711,.70711);vec2 u=R*vec2(gl_FragCoord.x,H-gl_FragCoord.y)/k.y/k.x,i=floor(u),f=u-i-.5,q=vec2(f.x<0.?-1.:1.,f.y<0.?-1.:1.);float m=-9.;
 for(int j=0;j<4;j++){vec2 e=i+.5+vec2(j&1,j>>1)*q;float r=.75*sqrt(v((e*R)*k.x));if(r>.05)m=max(m,r-length(u-e));}
 float a=clamp(m*k.x*k.y+.5,0.,1.);o=vec4(c*a,a);}`;
 let web=false,U={};const L=new Set(),T0=1.9;let raf=0,last=0,t=T0,lt=0,slow=0,rough=0,odd=false;
 const adv=()=>{const n=performance.now(),d=n-lt;lt=n;if(!calm.matches&&!G.isFast()&&rough<2)t+=Math.min(90,Math.max(0,d))/1000;return calm.matches?T0:t};
 function boot(){const sh=(t,q)=>{const x=gl.createShader(t);gl.shaderSource(x,q);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x},P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,'#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P));gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);for(const k of ['g','w','k','c','H'])U[k]=gl.getUniformLocation(P,k);web=true}
 const giveUp=e=>{web=false;stage.classList.remove('dots');for(const q of L)q.el.hidden=true;console.warn('网点：用静态图',e&&e.message||'')};
 try{if(gl)boot()}catch(e){giveUp(e)}if(web)stage.classList.add('dots');C.addEventListener('webglcontextlost',e=>{e.preventDefault();giveUp()});
 const zoom=()=>Math.max(.5,Math.min(2,(stage.getBoundingClientRect().width/1600||1)*Math.min(2,devicePixelRatio||1)));let Z=zoom();addEventListener('resize',()=>{Z=zoom();for(const q of L)q.dirty=true;wake()});
 const rgb=s=>{if(s[0]==='#')return[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);const m=s.match(/[\d.]+/g)||[0,0,0],n=/^color\(/.test(s)?1:255;return m.slice(0,3).map(x=>x/n)};
 function calc(w,h,z,o,c,s){if(C.width<w||C.height<h){C.width=Math.max(C.width,w);C.height=Math.max(C.height,h)}gl.viewport(0,0,w,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform4fv(U.g,o.g);gl.uniform4fv(U.w,o.w);gl.uniform4f(U.k,o.cell||15,z,o.deep??.3,s/(o.T||4.4)*6.2832);gl.uniform3fv(U.c,c);gl.uniform1f(U.H,h);gl.drawArrays(gl.TRIANGLES,0,3)}
 const put=(g,w,h)=>g.drawImage(C,0,C.height-h,w,h,0,0,w,h);
 function draw(q,s){const o=q.o,z=o.z?o.z():Z,w=Math.round(o.size[0]*z),h=Math.round(o.size[1]*z),col=o.c||getComputedStyle(q.el).color;if(!o.g||!(w>1))return;
  if(q.s===s&&!q.dirty&&q.col===col)return;q.s=s;q.col=col;q.dirty=false;if(q.el.width!==w||q.el.height!==h){q.el.width=w;q.el.height=h}calc(w,h,z,o,rgb(col),s+(o.t0||0));
  const g=q.g;if(o.paint){o.paint(g,()=>put(g,w,h),w,h);return}g.globalCompositeOperation='copy';put(g,w,h);g.globalCompositeOperation='source-over'}
 const seen=q=>q.vis&&q.el.isConnected&&(!q.o.on||q.o.on());
 function tick(now){raf=0;if(!web||document.hidden)return;let any=false;for(const q of L)if(seen(q)){any=true;break}if(!any){last=0;return}raf=requestAnimationFrame(tick);
  for(const q of L)if(q.o.hot&&seen(q))draw(q,0);
  const d=last?now-last:33;if(d<30)return;last=now;
  slow=d>75&&d<400?slow+1:Math.max(0,slow-.5);if(slow>24){slow=0;rough++}if(rough===1&&(odd=!odd))return;const s=adv();for(const q of L)if(!q.o.hot&&seen(q))draw(q,s)}
 function wake(){if(web&&!raf)raf=requestAnimationFrame(tick)}
 const io=new IntersectionObserver(es=>{for(const e of es)if(e.target.dotq){e.target.dotq.vis=e.isIntersecting;if(e.isIntersecting)e.target.dotq.dirty=true}wake()});
 function add(host,o,first){const el=document.createElement('canvas');el.className='bdot '+(o.cls||'');el.setAttribute('aria-hidden','true');el.style.width=o.size[0]+'px';el.style.height=o.size[1]+'px';if(!web)el.hidden=true;own(el,o);first?host.prepend(el):host.append(el);return el}
 function own(el,o){const q=el.dotq={el,o,g:el.getContext('2d'),vis:false,dirty:true};L.add(q);io.observe(el);wake();return q}
 function drop(el){const q=el&&el.dotq;if(q){L.delete(q);io.unobserve(el);el.dotq=null}}
 G.dots={add,own,drop,wake,draw:el=>el.dotq&&web&&draw(el.dotq,calm.matches?T0:t),get web(){return web},get t(){return adv()},get rough(){return rough}};
 document.addEventListener('visibilitychange',wake);
})();
