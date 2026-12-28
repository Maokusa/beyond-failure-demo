(()=>{
 const $=s=>document.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],P=G.peek,S=()=>G.state(),stage=$('#stage');
 const calm=matchMedia('(prefers-reduced-motion:reduce)'),off=()=>calm.matches||G.isFast();
 const OUT='cubic-bezier(.2,.9,.3,1)',POP='cubic-bezier(.2,1.5,.4,1)';
 const fx=(e,frames,ms,o)=>e&&!off()?e.animate(frames,{duration:ms,easing:OUT,fill:'backwards',...o}):null;
 const flow=(list,frames,{step=35,ms=280,delay=0,max=12,easing=OUT}={})=>{if(off())return;list.forEach((e,i)=>fx(e,frames,ms,{delay:delay+Math.min(i,max)*step,easing}))};
 const UP=[{opacity:0,translate:'0 26px'},{opacity:1,translate:'0 0'}],LEFT=[{opacity:0,translate:'-40px 0'},{opacity:1,translate:'0 0'}],RIGHT=[{opacity:0,translate:'50px 0'},{opacity:1,translate:'0 0'}],SCALE=[{opacity:0,scale:.5},{opacity:1,scale:1}];
 const grow=(list,delay=120)=>list.forEach((e,i)=>{if(e.style.width!=='0%')fx(e,[{scale:'0 1',transformOrigin:'0 50%'},{scale:'1 1',transformOrigin:'0 50%'}],620,{delay:delay+i*45})});
 const keep=[...'stage cursor dot_cy br_cy br_w band_cy band_w rays rays_y'.split(' ')].map(n=>{const i=new Image();i.src=`assets/fx/${n}.png`;i.decode().catch(()=>0);return i});   // 图先备好，第一次打开不顿
 const on=(id,f)=>{const e=document.getElementById(id);if(!e)return;let was=e.classList.contains('on');new MutationObserver(()=>{const now=e.classList.contains('on');if(now&&!was)f(e);was=now}).observe(e,{attributes:true,attributeFilter:['class']})};

 on('scr-attr',e=>{fx($('.ua-me'),[{translate:'-480px 0'},{translate:'0 0'}],420);fx($('.ua-bg'),[{translate:'1200px 0'},{translate:'0 0'}],420);
  flow([$('.ua-hd'),...$$('.ua-row',e)],RIGHT,{delay:170,step:40});for(const c of '.o .p .g'.split(' '))grow($$('.ua-row .ua-bar '+c,e),300);fx($('#ua-radar'),SCALE,420,{delay:330,easing:POP});flow($$('.ua-q',e),RIGHT,{delay:380,step:60});fx($('.ua-ft'),UP,300,{delay:420})});
 on('scr-end',e=>{fx($('.se-pt'),[{opacity:0,translate:'220px 0'},{opacity:1,translate:'0 0'}],560);flow($$('.se-kind,.se-card h2,.se-card p,.se-route',e),LEFT,{delay:200,step:90});
  fx($('.se-grade'),[{opacity:0,scale:3.2},{opacity:1,scale:.92,offset:.7},{opacity:1,scale:1}],420,{delay:620,easing:'ease-in'});fx($('#end-wrap'),[{translate:'0 0'},{translate:'0 9px'},{translate:'0 -5px'},{translate:'0 0'}],190,{delay:930});
  $$('.se-col',e).forEach((c,i)=>fx(c,[{opacity:0,translate:'0 120px'},{opacity:1,translate:'0 0'}],460,{delay:220+i*110}));flow($$('.se-st',e),RIGHT,{delay:480,step:50});grow($$('.se-st>i>b',e),560);flow($$('.se-rel',e),RIGHT,{delay:560,step:55});fx($('.se-foot'),UP,320,{delay:760});
  const g=$('.se-grade b')?.textContent||'';if(/[SAB]/.test(g))setTimeout(confetti,off()?0:940)});
 on('scr-shop',e=>{fx($('#shop-panel'),[{translate:'0 -940px'},{translate:'0 14px',offset:.75},{translate:'0 0'}],460);flow($$('.sp-item .ico',e),[{opacity:0,translate:'0 -60px'},{opacity:1,translate:'0 0'}],{delay:300,step:45,easing:POP})});
 on('scr-sched',e=>{fx($('.nb',e),UP,360);flow($$('#side-hud .hud-btn',e),[{translate:'0 60px'},{translate:'0 0'}],{delay:160,step:40});flow($$('.wd,.cell',e),[{opacity:0,scale:.8},{opacity:1,scale:1}],{delay:140,step:12,max:40})});
 on('phone',e=>{fx($('#phone-dev'),[{translate:'0 760px',rotate:'7deg'},{translate:'0 -12px',rotate:'-1deg',offset:.72},{translate:'0 0',rotate:'0deg'}],460);fx($('#phone-nan'),[{translate:'-420px 0'},{translate:'0 0'}],420);fx($('#ink-home'),[{filter:'brightness(.15)'},{filter:'brightness(1.5)',offset:.6},{filter:'brightness(1)'}],340,{delay:260});if($('#phone-screen').classList.contains('home'))icons(260)});
 const icons=(delay=0)=>flow($$('#ph-body .app-ico'),[{opacity:0,scale:.4,translate:'0 26px'},{opacity:1,scale:1,translate:'0 0'}],{delay,step:18,ms:300,max:20,easing:POP});
 on('modal',()=>{fx($('#modal-inner'),[{opacity:0,translate:'0 70px',scale:.94},{opacity:1,translate:'0 0',scale:1}],270,{easing:'cubic-bezier(.2,1.3,.4,1)'});flow([...$$('#modal-inner .slot'),...$$('#modal-inner .gp'),...$$('#modal-inner .m-btns .btn')],[{opacity:0,scale:.92},{opacity:1,scale:1}],{delay:90,step:35})});
 on('bag',()=>flow($$('#bag .bg-cell:not(.empty)'),[{opacity:0,scale:.3},{opacity:1,scale:1}],{delay:60,step:24,easing:POP}));
 on('profile',()=>{fx($('.pf-spr'),[{opacity:0,translate:'-70px 0'},{opacity:1,translate:'0 0'}],340);flow([$('.pf-heading'),...($('.pf-main')?.children||[])],RIGHT,{delay:80,step:55})});
 on('gal',()=>flow($$('#gal .gal-cg figure,#gal .gal-faces>*'),SCALE,{step:28,easing:POP}));

 const APP={sms:'#23809c',feed:'#d9542b',contacts:'#2c8a4d',memo:'#a86d00',cal:'#c93f4a',status:'#6a4fc0',bag:'#8a5a2c',dex:'#3d7f7a',save:'#1c8577',load:'#5c7f3f',set:'#6b625c',log:'#a0478a',shop:'#cf5230',work:'#85562b',loan:'#a07008'};
 const top_=$('#ph-top span:last-child');if(top_)top_.innerHTML='<span class="fx-net">恒永校园网<span class="fx-sig"><i style="height:4px"></i><i style="height:7px"></i><i style="height:10px"></i><i style="height:13px"></i></span><span class="fx-bat"></span></span>';
 G.hook('phoneGo',o=>function(){const a=P('PH').app,open=$('#phone').classList.contains('on'),r=o.apply(this,arguments),n=P('PH').app,sc=$('#phone-screen');sc.style.setProperty('--ap',APP[n]||'#2b8068');
  if(open&&a!==n){if(n==='home')icons();else{fx($('#ph-head'),[{translate:'60px 0',opacity:0},{translate:'0 0',opacity:1}],240);flow([...$('#ph-body').children].slice(0,14),RIGHT,{step:28,ms:230})}}return r});G.phoneGo=P('phoneGo');

 G.hook('settlement',o=>function(kind){const r=o.apply(this,arguments),c=$('.se-card');if(c&&!$('.se-pt')){const i=document.createElement('img');i.className='se-pt';i.alt='';i.src='assets/nan/'+(/bad|fail|drop|hosp|broke/i.test(kind)?'deadpan':'smile')+'.webp';c.prepend(i)}return r});G.settlement=P('settlement');
 function confetti(){if(off()||!$('#scr-end.on'))return;$('#fx-conf')?.remove();const c=document.createElement('canvas');c.id='fx-conf';c.width=640;c.height=360;$('#scr-end').append(c);const x=c.getContext('2d'),C=['#ffd43b','#2f9c7c','#ff7f95','#ffffff','#7fe0c1'],p=Array.from({length:110},(_,i)=>({x:(i%2?600:40)+Math.random()*30,y:380+Math.random()*30,u:(i%2?-1:1)*(1.2+Math.random()*3.4),v:-(5+Math.random()*4.2),c:C[i%5],w:2+i%3,k:Math.random()*6}));let t0=0,last=0;
  const step=t=>{if(!t0)t0=last=t;const d=Math.min(3,(t-last)/16.7);last=t;x.clearRect(0,0,640,360);for(const q of p){q.v+=.115*d;q.u*=1-.012*d;q.x+=q.u*d;q.y+=q.v*d;q.k+=.2*d;x.fillStyle=q.c;x.fillRect(q.x|0,q.y|0,q.w,1+Math.abs(Math.sin(q.k))*4|0)}if(t-t0<4200&&c.isConnected&&$('#scr-end.on'))requestAnimationFrame(step);else c.remove()};requestAnimationFrame(step)}

 let who=null;G.hook('say',o=>function(st){const r=o.apply(this,arguments);if(st&&st.who!==who){who=st.who;const n=$('#vn-name');n.classList.remove('fx');if(!off()){void n.offsetWidth;n.classList.add('fx')}}return r});
 addEventListener('click',e=>{const b=e.target.closest?.('#day-panel .list button:not(:disabled)');if(!b||off())return;const a=b.getBoundingClientRect(),s=stage.getBoundingClientRect(),k=1600/s.width;if(!a.width)return;const g=document.createElement('div');g.className='fx-pick';g.style.cssText=`left:${(a.left-s.left)*k}px;top:${(a.top-s.top)*k}px;width:${a.width*k}px;height:${a.height*k}px`;stage.append(g);g.animate([{opacity:.9,scale:'1 1'},{opacity:0,scale:'1.05 1.5'}],{duration:240,easing:'ease-out'}).finished.finally(()=>g.remove())},true);

 G.hook('fmtFx',o=>function(){return o.apply(this,arguments).replace(/¥-(\d)/g,'-¥$1')});
 const map=$('#scr-map'),ui=$('#day-ui');if(!map||!ui||!G.day)return;
 let old=null;
 function stats(){const s=S(),st=ui.querySelector('.dy-me .st'),hush=ui.dataset.hush;delete ui.dataset.hush;if(!s||!st)return;const now={money:s.money,will:s.will,health:s.health,id:s.loop+'|'+s.pname};const was=old;old=now;if(!was||was.id!==now.id||off()||!map.classList.contains('on'))return;
  const u=ui.getBoundingClientRect(),k=1600/u.width;[['money','m'],['will','w'],['health','h']].forEach(([a,c])=>{const d=now[a]-was[a];if(!d)return;const e=st.querySelector('.'+c),b=e.querySelector('b'),i=e.querySelector('s i'),r=e.getBoundingClientRect();
   if(i&&now[a]>0)fx(i,[{scale:was[a]/now[a]+' 1',transformOrigin:'0 50%'},{scale:'1 1',transformOrigin:'0 50%'}],700);fx(b,[{scale:1},{scale:1.5,color:d>0?'#1f9a68':'#d8344f'},{scale:1}],460);
   if(hush)return;const f=document.createElement('div');f.className=`fx-up ${c}${d<0?' dn':''}`;f.textContent=(d>0?'＋':'−')+(a==='money'?'¥':'')+Math.abs(d);f.style.cssText=`left:${(r.left-u.left+r.width/2)*k}px;top:72px`;ui.append(f);f.animate([{opacity:0,translate:'0 24px',scale:.6},{opacity:1,translate:'0 0',scale:1,offset:.16},{opacity:1,translate:'0 0',offset:.72},{opacity:0,translate:'0 -26px'}],{duration:1500,easing:'ease-out'}).finished.finally(()=>f.remove())})}
 new MutationObserver(stats).observe(ui.querySelector('.dy-me'),{childList:true});
 new MutationObserver(rs=>{for(const r of rs)for(const p of r.addedNodes){if(p.id==='day-panel')panel(p);else if(p.id==='day-over'){fx(p,[{opacity:0,translate:'0 60px',scale:.96},{opacity:1,translate:'0 0',scale:1}],260);flow($$('.pic button',p),[{opacity:0,translate:'0 -46px'},{opacity:1,translate:'0 0'}],{delay:160,step:26,ms:320,max:16,easing:POP})}else if(p.id==='day-menu'&&!G.bigMap.paper)fx(p,[{opacity:0,scale:.9},{opacity:1,scale:1}],160)}}).observe(map,{childList:true});
 function panel(p){const h=p.querySelector('h2');if(!h)return;const name=h.firstChild.textContent,id=Object.keys(LOCS).find(k=>LOCS[k].n===name),d=!G.bigMap.paper&&id&&G.bigMap.camp.door[id];if(G.bigMap.paper)return;
  if(d){const b=document.createElement('div'),i=document.createElement('i');b.className='fx-hero';const u=S().wk.used,k=1.7,W=2560*k/2,H=1440*k/2,x=d[0]*k/2,y=d[1]*k/2;i.style.cssText=`background-image:url(assets/map/${G.bigMap.season()}over_${u%3===2?'eve':'am'}.webp);background-size:${W}px ${H}px;background-position:${Math.round(Math.min(0,Math.max(480-W,350-x)))}px ${Math.round(Math.min(0,Math.max(128-H,98-y)))}px`;b.append(i);h.before(b);const t=h.querySelector('small');if(t)h.prepend(t);b.append(h)}
  fx(p,[{translate:'640px 0'},{translate:'-10px 0',offset:.75},{translate:'0 0'}],320);const im=p.querySelector('.fx-hero i');fx(im,[{scale:1.35},{scale:1}],620);flow([...$$('.who span,.list button,.ft>*',p)],RIGHT,{delay:140,step:45})}

 const W=320,H=180,cv=document.createElement('canvas');cv.id='fx-iris';cv.width=W;cv.height=H;cv.style.zIndex=40;stage.append(cv);const x=cv.getContext('2d'),im=x.createImageData(W,H),px=new Uint32Array(im.data.buffer),D=new Float32Array(W*H),R_=new Uint8Array(W*H);let phase='',raf=0;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const g=16,r=Math.floor(j/g),ox=r%2?g/2:0,cx=(Math.floor((i-ox)/g)+.5)*g+ox,cy=(r+.5)*g,q=Math.hypot(i-cx,j-cy);R_[j*W+i]=q<7.4?1:0;D[j*W+i]=q/g*.62+(i/W+j/H)*.5}   // 每个点什么时候被盖住：左上角先，右下角后
 const MAX=1.46,NAVY=0xfff1f7f8,EDGE=0xffcde3a9;
 function paint(p){for(let k=0;k<px.length;k++){const d=p-D[k];px[k]=d>.07?NAVY:d>0?R_[k]?EDGE:NAVY:0}x.putImageData(im,0,0)}
 function open_(p){for(let k=0;k<px.length;k++){const d=p-D[k];px[k]=d>.07?0:d>0?R_[k]?EDGE:0:NAVY}x.putImageData(im,0,0)}
 function play(f,ms,end){cancelAnimationFrame(raf);const t0=performance.now();const s=()=>{const t=Math.min(1,(performance.now()-t0)/ms);f(t*MAX);if(t<1)raf=requestAnimationFrame(s);else end&&end()};s()}
 const hide=()=>{phase='';cv.style.display='none'};
 function shut(){phase='shut';cv.style.display='block';play(paint,140)}
 function reveal(){phase='open';cv.style.display='block';play(open_,300,hide)}
 const flag=()=>stage.classList.toggle('fx-on',!off());flag();calm.addEventListener('change',flag);G.hook('syncFastBtn',o=>function(){const r=o.apply(this,arguments);flag();return r});
 let dim=false;new MutationObserver(()=>{const d=stage.classList.contains('dim')&&stage.classList.contains('daymode');if(d===dim)return;dim=d;if(off()){cancelAnimationFrame(raf);hide();return}if(d)shut();else reveal()}).observe(stage,{attributes:true,attributeFilter:['class']});
 const cut=$('#day-cut');if(cut)new MutationObserver(()=>{if(cut.classList.contains('go')&&phase!=='open'&&phase!=='shut'&&!off())reveal()}).observe(cut,{attributes:true,attributeFilter:['class']});
})();
