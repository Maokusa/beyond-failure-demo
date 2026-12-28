(()=>{
 const $=s=>document.querySelector(s),stage=$('#stage'),vn=$('#scr-vn'),dp=$('#dice-panel'),map=$('#scr-map');if(!stage||!window.G||!vn)return;
 const calm=matchMedia('(prefers-reduced-motion:reduce)'),off=()=>calm.matches||G.isFast();
 const BACK='cubic-bezier(.2,1.6,.4,1)',OUT='cubic-bezier(.1,.9,.2,1)',IN='cubic-bezier(.6,0,.9,.4)';
 const go=(e,k,ms,o)=>e&&!off()?e.animate(k,{duration:ms,easing:OUT,fill:'backwards',...o}):null,sfx=(n,v)=>{if(!off()&&G.peek('CFG').sound)window.GameAudio?.sfx(n,v)};
 const mk=(id,html='',p=stage)=>{const e=document.createElement('div');e.id=id;e.innerHTML=html;e.setAttribute('aria-hidden','true');p.append(e);return e},cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 const who=n=>getComputedStyle(stage).getPropertyValue(n).trim();
 function dots(g,x0,y0,w,h,cell,f){const d=cell*1.41421;g.beginPath();for(let j=Math.floor(y0/d*2);j<=(y0+h)/d*2+1;j++)for(let i=Math.floor(x0/d);i<=(x0+w)/d+1;i++){const x=(i+(j&1?.5:0))*d,y=j*d/2,r=Math.sqrt(Math.max(0,Math.min(1,f(x,y))))*cell*.62;if(r>.8){g.moveTo(x+r,y);g.arc(x,y,r,0,7)}}g.fill()}

 const ray=mk('ink-rays','',vn),fr=[cv(1600,1000),cv(1600,1000)];ray.append(...fr);dp.before(ray);
 let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};                  // 自己的随机：绝不能用 Math.random，那一串是判定要用的
 function rays(x,y,{c=['#fffffb'],z=2,ms=560,r=155,n=120,w=1}={}){if(off())return;for(const f of fr){const g=f.getContext('2d');g.clearRect(0,0,1600,1000);for(let i=0;i<n;i++){const a=(i+rnd()*.9)/n*6.2832,p=r*(.86+rnd()*.75),b=(.0035+rnd()*.014)*w;g.fillStyle=c[i%c.length];g.beginPath();g.moveTo(800+Math.cos(a)*p*1.16,500+Math.sin(a)*p*.92);g.lineTo(800+Math.cos(a-b)*1100,500+Math.sin(a-b)*1100);g.lineTo(800+Math.cos(a+b)*1100,500+Math.sin(a+b)*1100);g.fill()}}
  ray.style.cssText=`left:${x-1600}px;top:${y-1000}px;z-index:${z}`;for(const e of [ray,...fr])e.getAnimations().forEach(a=>a.cancel());
  go(ray,[{opacity:0,scale:1.5},{opacity:1,scale:1,offset:.2},{opacity:1,scale:1,offset:.7},{opacity:0,scale:1.12}],ms,{easing:'linear'});fr.forEach((f,i)=>go(f,[{opacity:i?0:1},{opacity:i?1:0}],110,{easing:'steps(2,jump-none)',iterations:Math.ceil(ms/110)}))}

 function cam(k,lv=1){const a=[{translate:`${-k*30*lv}px ${8*lv}px`,rotate:`${k*.75*lv}deg`,scale:1+.05*lv},{translate:'0 0',rotate:'0deg',scale:1}];for(const e of [$('#vn-bg'),vn.classList.contains('on-map')?$('#map-viewport'):null,$('.scene-background-veil')])go(e,a,300+lv*90)}
 const shake=(e,a=8,ms=260,z=1)=>{const s=1+a*.0018*z;return go(e,[{translate:'0 0',scale:1},{translate:`${a}px ${-a*.6}px`,scale:s},{translate:`${-a*.8}px ${a*.5}px`,scale:s},{translate:`${a*.5}px ${a*.3}px`,scale:s},{translate:`${-a*.2}px 0`,scale:s},{translate:'0 0',scale:1}],ms,{easing:'linear'})};

 const wp=mk('ink-wipe','<b></b><b></b><b></b>'),D=G.dots;if(D)D.add(wp.children[1],{size:[2350,460],cell:30,g:[.00022,.0005,.04,.9],w:[-.0011,.0004,0,0],deep:.42,T:.9});let wt=-1e4;
 function wipe(a,b){if(off()||performance.now()-wt<500||$('#fx-iris')?.style.display==='block')return;wt=performance.now();wp.style.setProperty('--a',a||who('--fd2'));wp.style.setProperty('--b',b||who('--fd'));wp.className='on';
  const A=[...wp.children].map((e,i)=>{e.getAnimations().forEach(x=>x.cancel());return go(e,[{translate:'0 0'},{translate:`${i===1?-2450:2450}px 0`}],430,{delay:[0,55,25][i],easing:'cubic-bezier(.45,.05,.3,1)',fill:'both'})}),t=wt;Promise.allSettled(A.map(x=>x.finished)).then(()=>{if(t===wt)wp.className=''})}
 const lag=()=>Math.max(0,wt+190-performance.now());

 const air=mk('ink-air');
 function gulp(Q,b,m,wrap){if(off())return;G.mind&&G.mind.out&&G.mind.out(air);const s=stage.getBoundingClientRect(),k=1600/s.width;Q.forEach((q,i)=>{const r=q.getBoundingClientRect(),c=q.cloneNode(true);if(!r.width)return;{const A=[...q.querySelectorAll('canvas')];c.querySelectorAll('canvas').forEach((v,n)=>{try{v.width=A[n].width;v.height=A[n].height;v.getContext('2d').drawImage(A[n],0,0)}catch(x){}})}const w=q.offsetWidth,h=q.offsetHeight,X=(r.left-s.left+r.width/2)*k,Y=(r.top-s.top+r.height/2)*k,d=wrap(c,i);d.style.cssText+=`;position:absolute;left:${X-w/2}px;top:${Y-h/2}px;width:${w+1}px;height:${h}px`;c.classList.toggle('sel',q===b);c.style.cssText+=';--in:0px;left:0;top:0;width:100%;max-width:none';c.tabIndex=-1;air.append(d);
   const dx=m?m[0]-X:-300,dy=m?m[1]-Y:200,a=q===b?go(d,[{translate:'0 0',scale:1},{translate:`${-dx*.03}px ${-dy*.03}px`,scale:1.09,offset:.3,easing:IN},{translate:`${dx}px ${dy}px`,scale:.07,opacity:1,offset:.97},{translate:`${dx}px ${dy}px`,scale:.07,opacity:0}],400,{easing:'ease-out'}):go(d,[{scale:'1 1',opacity:1},{scale:'1.08 1.02',opacity:1,offset:.25},{scale:'.03 1.02',opacity:1,offset:.92},{scale:'.03 1',opacity:0}],210,{easing:'ease-in',delay:i*24});a?a.finished.finally(()=>d.remove()):d.remove()})}
 $('#vn-choices').addEventListener('click',e=>{const b=e.target.closest('.choice:not(:disabled)');if(b)gulp([...b.parentNode.children],b,G.mind&&G.mind.at(),(c,i)=>{const d=document.createElement('div');d.className='choice-page'+($('#vn-choices').classList.contains('sm')?' sm':'');d.style.counterReset='ch '+i;d.append(c);return d})},true);

 const veil=$('.clock-veil');if(D&&veil)D.add(veil,{size:[1600,900],cell:24,g:[.00078,0,-.1,.8],w:[806,425,360,2],deep:.34,T:2.6});
 const eye=mk('ink-eye','',vn),ec=cv(1900,290);eye.append(ec);if(D)eye.prepend(D.add(eye,{size:[1900,290],cell:20,c:'rgb(92,196,162)',g:[.0011,0,-.5,.9],w:[950,145,460,2],deep:.32,T:.75}));let ei=null;const EY='assets/nan/';const face=()=>{const s=($('#spr-nan').getAttribute('src')||'').match(/assets\/nan\/(default|deadpan|surprised|uneasy|smile)\.webp/);return EY+(s?s[1]:'default')+'.webp'};
 const pic=u=>{if(!ei||ei.u!==u){ei=new Image();ei.u=u;ei.src=u;ei.decode().then(()=>ei.ok=1,()=>{})}return ei};
 function cutin(){const im=pic(face());if(off()||!im.ok)return;const g=ec.getContext('2d'),a='#5cc4a2',b='#8fdcc2';if(D&&D.web)g.clearRect(0,0,1900,290);else{g.fillStyle=b;g.fillRect(0,0,1900,290)}g.fillStyle=a;if(!D||!D.web)dots(g,0,0,1900,290,18,(x,y)=>Math.abs(x-960)/1500-.08);
  for(let i=0;i<46;i++){const y=rnd()*290,h=1+rnd()*5,x=rnd()*1900,w=300+rnd()*700;g.fillStyle=i%3?'#fffffb':'#1f2f2c';g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y+h/2);g.lineTo(x,y+h);g.fill()}
  g.imageSmoothingQuality='high';const k=6.9;g.drawImage(im,960-272*k,-266*k,582*k,1080*k);
  eye.style.display='block';const t=eye.t=performance.now();go(ec,[{translate:'-70px 0'},{translate:'60px 0'}],620,{easing:'linear'});go(eye,[{scale:'1 0',translate:'-260px 0'},{scale:'1 1.12',translate:'0 0',offset:.17},{scale:'1 1',translate:'0 0',offset:.26},{scale:'1 1',translate:'20px 0',offset:.76,easing:IN},{scale:'1 0',translate:'380px 0'}],600,{easing:'ease-out'}).finished.finally(()=>{if(eye.t===t)eye.style.display='none'})}
 dp.addEventListener('judgment-start',()=>{cutin()});
 dp.addEventListener('judgment-result',e=>{const ok=e.detail&&e.detail.ok;rays(806,425,{c:ok?['#fffffb','#fffffb','#8fdcc2']:['#1f2f2c','#f0607a','#1f2f2c'],z:29,ms:ok?620:480,r:165,w:ok?1:1.3});go($('#dice-panel .dp-body'),ok?[{scale:1.1,rotate:'-1.8deg'},{scale:1.03,rotate:'.4deg',offset:.5},{scale:1,rotate:'0deg'}]:[{scale:1.12,rotate:'2.6deg'},{scale:1.04,rotate:'-.7deg',offset:.45},{scale:1,rotate:'0deg'}],380,{easing:'ease-out'});if(!ok)shake(vn,12,300)});
 new MutationObserver(()=>{if(dp.classList.contains('on')&&!dp.was){dp.was=1;pic(face());go($('#dice-panel .dp-body'),[{translate:'0 -940px',rotate:'9deg'},{translate:'0 26px',rotate:'-1.8deg',offset:.6},{translate:'0 -8px',rotate:'.6deg',offset:.82},{translate:'0 0',rotate:'0deg'}],470)}else if(!dp.classList.contains('on'))dp.was=0}).observe(dp,{attributes:true,attributeFilter:['class']});

 function hud(d=0){const q=s=>$('#day-ui '+s),B=[...document.querySelectorAll('#day-ui .dy-foot .dy-b[data-d]')];go(q('.dy-l'),[{translate:'-120px -230px',rotate:'-9deg'},{translate:'0 0',rotate:'0deg'}],420,{delay:d,easing:BACK});go(q('.dy-me .st'),[{translate:'90px -120px',rotate:'6deg'},{translate:'0 0',rotate:'0deg'}],380,{delay:d+60,easing:BACK});
  go(q('.dy-todo'),[{translate:'-440px 0',rotate:'-5deg'},{translate:'0 0',rotate:'0deg'}],400,{delay:d+110,easing:BACK});B.forEach((e,i)=>go(e,[{translate:'0 240px',rotate:`${i%2?16:-16}deg`},{translate:'0 0',rotate:'0deg'}],380,{delay:d+90+i*50,easing:BACK}))}
 let un=map&&map.classList.contains('under'),vis=vn.classList.contains('on');
 if(map)new MutationObserver(()=>{const u=map.classList.contains('under')||!map.classList.contains('on');if(un&&!u)hud(lag()*.6);un=u}).observe(map,{attributes:true,attributeFilter:['class']});
 new MutationObserver(()=>{const v=vn.classList.contains('on');if(v===vis)return;vis=v;if(v)requestAnimationFrame(()=>{if(vn.classList.contains('on')&&!stage.classList.contains('act')&&!stage.classList.contains('op-cut'))wipe(who('--who2'),who('--who'))});else if(map&&map.classList.contains('on')&&!stage.classList.contains('act')&&!stage.classList.contains('op-cut'))wipe()}).observe(vn,{attributes:true,attributeFilter:['class']});
 G.mv={off,go,gulp,dots,rays,cam,shake,wipe,lag,hud,sfx,cv,BACK,OUT,IN};
})();
