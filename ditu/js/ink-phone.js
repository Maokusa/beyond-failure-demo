(()=>{
 const $=s=>document.querySelector(s),P=G.peek,B=G.bigMap,ph=$('#phone'),dev=$('#phone-dev'),scr=$('#phone-screen'),body=$('#ph-body'),calm=matchMedia('(prefers-reduced-motion:reduce)');if(!ph||!B)return;
 const off=()=>calm.matches||G.isFast(),on=()=>ph.classList.contains('on');
 const el=(t,id,html='')=>{const e=document.createElement(t);e.id=id;e.innerHTML=html;return e};
 const back=el('div','ph-back2','<i></i><b></b>'),home=el('div','ink-home'),side=el('div','ink-side');back.setAttribute('aria-hidden','true');
 if(G.dots)G.dots.add(back.firstChild,{size:[880,900],cell:27,g:[-.00022,.00125,-.36,.86],w:[.00025,.0013,0,0],deep:.3});
 dev.prepend(home);ph.prepend(back);ph.insertBefore(side,dev);ph.insertBefore(scr,$('#phone-close'));
 const MAIN=['sms','feed','contacts','bag','status','cal','memo','work','shop'],WIDE='loan';
 let key='';const all=()=>[...side.children,...home.querySelectorAll('.app-ico')];
 function grid(){const s=G.state(),t=document.createElement('template');t.innerHTML=P('homeHtml')();const w=t.content,q=k=>w.querySelector(k)?.textContent.trim()||'',I=[...w.querySelectorAll('.app-ico')],of=k=>I.find(b=>b.dataset.k===k)?.outerHTML||'';
  const rest=I.filter(b=>!MAIN.includes(b.dataset.k)&&b.dataset.k!==WIDE);for(const b of rest){b.classList.add('tx');b.querySelector('.ai')?.remove()}
  const h=`<div class="ih-d"><b>${q('.pw-date')}</b><span>${q('.pw-y').split('·').pop().trim()}</span></div><div class="ih-g">${MAIN.map(of).join('')}</div><div class="ih-w">${of(WIDE)}</div>`,h2=rest.map(b=>b.outerHTML).join('');
  if(h+h2===key&&home.firstChild)return;const a=document.activeElement,f=(home.contains(a)||side.contains(a))&&a.dataset.k;key=h+h2;home.innerHTML=h;side.innerHTML=h2;
  for(const b of all()){b.onclick=()=>P('phoneGo')(b.dataset.k);if(s.phase==='prologue'&&b.dataset.k!=='sms'&&!(s.flags.nameRevealed&&b.dataset.k==='feed'))b.disabled=true}
  if(f)ph.querySelector(`.app-ico[data-k=${f}]`)?.focus({preventScroll:true})}
 const tone=c=>{const h=c&&G.huek&&G.huek(c);ph.style.setProperty('--pf',h?h[0]:'');ph.style.setProperty('--pf2',h?h[1]:'')};
 function contacts(){const L=[...body.querySelectorAll('.ct-card')];if(!L.length||L[0].querySelector('.ct-more'))return;
  const pick=c=>{L.forEach(e=>e.classList.toggle('sel',e===c));tone(c.dataset.c)};
  for(const c of L){const m=c.querySelector('.ct-m'),n=m.querySelector('.ct-n'),d=document.createElement('div');d.className='ct-more';d.append(...[...m.children].filter(e=>e!==n));m.append(d);c.addEventListener('mouseenter',()=>pick(c));c.addEventListener('focus',()=>pick(c))}
  pick(L.find(c=>c.dataset.c)||L[0])}
 function sync(){if(!on()||!G.state())return;const {app,sub}=P('PH');grid();ph.dataset.app=app;ph.classList.toggle('deep',!!sub);tone(app==='sms'?sub:'');
  for(const b of all()){const y=b.dataset.k===app;b.classList.toggle('sel',y);b.setAttribute('aria-current',y)}
  const T=scr.querySelector('.ph-title'),i=home.querySelector(`.app-ico[data-k=${app}] img`);if(T&&i&&!sub&&!T.previousElementSibling?.matches('.ph-ic')){const c=i.cloneNode();c.className='ph-ic';c.alt='';T.before(c)}
  if(G.cut)setTimeout(()=>G.cut(scr.querySelector('.ph-title')),0);
  if(app==='home'&&G.cut)G.cut(body.querySelector('.pw-r>div:first-child'));
  if(app==='contacts'){contacts();tone(body.querySelector('.ct-card.sel')?.dataset.c)}}
 function start(){sync();setTimeout(()=>{const a=document.activeElement,b=ph.querySelector('.app-ico.sel');if(b&&on()&&(home.contains(a)||side.contains(a)))b.focus({preventScroll:true})},0);if(off())return;
  const M=G.mv,go=(e,k,o)=>M.go(e,k,300,{easing:M.BACK,...o});
  go(dev,[{translate:'-160px 940px',rotate:'-19deg'},{translate:'8px -26px',rotate:'2.6deg',offset:.6},{translate:'-2px 6px',rotate:'-.9deg',offset:.8},{translate:'0 0',rotate:'0deg'}],{duration:500,easing:'ease-out'});back.querySelector('b').animate([{translate:'860px 0',rotate:'5deg'},{translate:'-18px 0',rotate:'-.8deg',offset:.62},{translate:'0 0',rotate:'0deg'}],{duration:400,easing:'ease-out',fill:'backwards'});back.animate([{translate:'900px 0'},{translate:'0 0'}],{duration:330,easing:M.OUT,pseudoElement:'::after'});go(scr,[{opacity:0,translate:'190px 0'},{opacity:1,translate:'0 0'}],{delay:210});go($('#phone-nan'),[{translate:'620px 90px',rotate:'16deg'},{translate:'-22px 0',rotate:'-2deg',offset:.62},{translate:'0 0',rotate:'0deg'}],{duration:460,delay:170,easing:'ease-out'});[...home.querySelectorAll('.app-ico')].forEach((e,i)=>go(e,[{opacity:0,scale:.3,rotate:'-18deg'},{opacity:1,scale:1,rotate:'0deg'}],{delay:270+i*30}));[...side.children].forEach((e,i)=>go(e,[{translate:'-240px 0',rotate:'-6deg'},{translate:'0 0',rotate:'0deg'}],{delay:150+i*32}))}
 let was=false;new MutationObserver(()=>{const n=on();if(n===was)return;was=n;if(n)start()}).observe(ph,{attributes:true,attributeFilter:['class']});
 new MutationObserver(sync).observe(body,{childList:true});

 const seen=e=>e.getClientRects().length&&!e.disabled,box=e=>{const r=e.getBoundingClientRect();return[(r.left+r.right)/2,(r.top+r.bottom)/2,r.height]};
 addEventListener('keydown',e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d||!on()||ph.inert||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))return;
  const Q=[[...side.children],[...home.querySelectorAll('.app-ico')],[...body.querySelectorAll('button,.th-row,.ct-card[data-c],select,input')]].map(L=>L.filter(seen)),a=document.activeElement,g=Q.findIndex(L=>L.includes(a));let to=null;
  if(g<0)to=ph.querySelector('.app-ico.sel:not(.tx)')||Q[1][0];
  else{const [x,y,h]=box(a),near=(L,f)=>L.filter(b=>b!==a).map(b=>[b,...box(b)]).filter(b=>f(b)).sort((p,q)=>d[1]?Math.abs(p[2]-y)-Math.abs(q[2]-y)||Math.abs(p[1]-x)-Math.abs(q[1]-x):Math.abs(p[1]-x)-Math.abs(q[1]-x))[0]?.[0];
   if(d[1])to=near(Q[g],b=>(b[2]-y)*d[1]>4&&(b[2]-y)*d[1]>=Math.min(h,b[3])*.4);
   else{to=near(Q[g],b=>(b[1]-x)*d[0]>4&&Math.abs(b[2]-y)<Math.min(h,b[3])*.5);for(let k=g+d[0];!to&&Q[k];k+=d[0])to=k===2?Q[k][0]:[...Q[k]].sort((p,q)=>Math.abs(box(p)[1]-y)-Math.abs(box(q)[1]-y)||(box(p)[0]-box(q)[0])*d[0])[0]}}
  e.preventDefault();e.stopImmediatePropagation();if(to){to.focus({preventScroll:true});if(body.contains(to))to.scrollIntoView({block:'nearest'})}},true);
 G.inkPhone={sync};
})();
