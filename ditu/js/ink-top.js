(()=>{
 const G=window.G,$=s=>document.querySelector(s),ui=$('#day-ui'),L=ui&&ui.querySelector('.dy-l'),td=ui&&ui.querySelector('.dy-todo'),map=$('#scr-map');if(!L||!td||!G.hud||!G.hud.aim)return;
 const calm=matchMedia('(prefers-reduced-motion:reduce)'),off=()=>calm.matches||G.isFast(),seen=()=>map.classList.contains('on')&&!map.classList.contains('under'),el=(c,t='div')=>{const e=document.createElement(t);e.className=c;return e};

 const Z=1,net=G.dots&&G.dots.add(L,{size:[520,226],cell:13,g:[-1/330,-1/140,Z,.6],w:[0,0,230,1],deep:.13,T:4.2,on:seen},true);let bt=0;
 function burst(){if(!net||off())return;cancelAnimationFrame(bt);const o=net.dotq.o,t0=performance.now(),f=()=>{const p=Math.min(1,(performance.now()-t0)/900);o.g[2]=Z+.5*Math.sin(Math.PI*Math.min(1,p*2.4+.16))*(p<.35?1:0)+(p>=.35?.5*(1-(p-.35)/.65)**2*.4:0);if(p<1)bt=requestAnimationFrame(f);else o.g[2]=Z};f()}

 const box=el('tl'),word=el('tl-w'),row=el('tl-r'),now=el('tl-p on');now.innerHTML='<b></b><u></u>';row.append(now);box.append(word,row);L.append(box);const pts=[],SZ=[8,7,6.2,5.5,4.9,4.4];let was=null;
 const dot=(e,x,r,q)=>{e.style.translate=`${x}px`;e.children[0].style.transform=`scale(${r?(r+3.4)/14.4:0})`;e.children[1].style.transform=`scale(${r/11})`;e.children[1].textContent=q?'?':''};
 function place(t){const K=[],who=G.day.later(),here=G.day.todo().some(q=>q.k==='who'&&!q.soon&&/^(去|就在)/.test(q.t)),mid=t.night&&!t.end;let x=0,at=0;
  for(let i=0;i<t.n;i++){const on=!t.night&&i===t.u,past=i<t.u,q=!!who&&who[1]===i,r=on?11:past?4:q?9.5:SZ[Math.min(5,i-t.u-(t.night?0:1))];x+=r;if(on)at=x;K.push({x,r:on?0:r,k:past?'x':q?'q':'',q});x+=r+(on||q?13:11)+(i===2?12:0);if(i===2&&mid){at=x-1;x=at+28}}
  if(t.end)at=x+11;return{K,at,here}}
 function sync(){const t=G.hud.aim();if(!t||!seen())return;const {K,at,here}=place(t),turn=was&&(was.big!==t.big||was.u!==t.u||was.id!==t.id),slow=!was||off();box.classList.toggle('still',slow);
  while(pts.length<K.length){const e=el('tl-p');e.innerHTML='<b></b><u></u>';now.before(e);pts.push(e)}while(pts.length>K.length)pts.pop().remove();
  K.forEach((k,i)=>{pts[i].className='tl-p '+k.k;dot(pts[i],k.x,k.r,k.q)});now.classList.toggle('moon',t.night);dot(now,at,11,here&&!t.night);
  L.dataset.p=t.night||t.u>5?'night':['am','pm','eve'][t.u%3];L.classList.toggle('we',t.we);
  if(!was||was.big!==t.big){
   for(const e of box.querySelectorAll(':scope>.off'))e.remove();
   if(!slow)[...word.children].forEach((e,i)=>{const a=e.animate([{translate:'0 0',opacity:1},{translate:`${i?26:-14}px -112px`,rotate:i?'22deg':'-20deg',opacity:1}],{duration:190,delay:i*40,easing:'cubic-bezier(.5,0,.9,.5)',fill:'both'});box.append(e);e.classList.add('off');a.finished.catch(()=>0).then(()=>e.remove())});
   word.replaceChildren(...[...t.big].map((c,i)=>{const e=el(slow?'':'hit','i');e.textContent=c;e.style.setProperty('--i',i);return e}))}
  if(turn&&!slow)burst();was=t;if(slow)requestAnimationFrame(()=>requestAnimationFrame(()=>box.classList.remove('still')))}

 const say=(k,d)=>{let m;if(k==='main')return(m=d.match(/^离“(.+?)”还有 (\d+) 回合。?(.*)$/))?[`离${m[1]} ${m[2]} 回合`,m[3]]:['',d];if(k==='big')return[d.split('，')[0],d.split('，').slice(1).join('，')];if(k==='ap')return[d.split('·').pop().trim(),d.split('·')[0].trim()];return['',d]};
 const rows=()=>[...td.querySelectorAll('button')],h=()=>td.querySelector('h4');let sel=-1;
 function lead(){const B=rows(),by=k=>B.find(b=>b.classList.contains(k)),t=G.hud.aim(),a=by('on')||by('eat')||by('bed')||by('big')||t&&t.we&&by('ap')||by('main')||B[0],c=h();if(!a||!c)return;
  B.forEach((b,i)=>{b.classList.toggle('lead',b===a);b.style.setProperty('--i',i);[b.dataset.s,b.dataset.m]=say(b.className.split(' ')[0],b.children[2].textContent)});
  c.innerHTML='<kbd>5</kbd><span></span>';c.lastChild.textContent='＋'+(B.length-1);c.classList.toggle('none',B.length<2);c.classList.toggle('pt2',B.some(b=>b!==a&&b.classList.contains('attr')));c.title='';c.setAttribute('aria-label','手头的事，共 '+B.length+' 件');
  if(sel>=0)pick(Math.min(sel,B.length-1));requestAnimationFrame(size)}
 const size=()=>{const c=h(),a=td.querySelector('.lead');if(!c||!a||td.classList.contains('open')||!a.offsetWidth)return;c.style.left=a.offsetWidth+10+'px';td.style.minWidth=a.offsetWidth+16+c.offsetWidth+'px'};
 const order=()=>{const B=rows();return[...B.filter(b=>b.classList.contains('lead')),...B.filter(b=>!b.classList.contains('lead'))]},pick=i=>{sel=i;order().forEach((b,j)=>b.classList.toggle('sel',j===i))};
 const pin=v=>{if(!v)pick(-1);G.hud.pin(v)};
 new MutationObserver(lead).observe(td,{childList:true});new MutationObserver(()=>{const o=td.classList.contains('open');if(L.classList.contains('open')!==o){L.classList.toggle('open',o);if(!o)size()}}).observe(td,{attributes:true,attributeFilter:['class']});document.fonts?.ready.then(size);
 for(const n of ['pointerenter','pointerleave'])box.addEventListener(n,e=>td.dispatchEvent(new PointerEvent(n,{pointerType:e.pointerType})));box.addEventListener('click',e=>{e.stopPropagation();pin(!G.hud.pin())});
 addEventListener('pointerdown',e=>{if(G.hud.pin()&&!(e.target.closest&&e.target.closest('.dy-todo,.tl')))pin(false)},true);
 const free=()=>{const s=G.day.state();return s.live&&!s.acting&&!s.panel&&seen()&&!G.peek('overlayOpen')()&&!$('#day-panel,#day-menu')};
 const key=e=>{if(e.ctrlKey||e.altKey||e.metaKey||!free())return false;const eat=()=>{e.preventDefault();e.stopImmediatePropagation()};
  if(e.key==='5'){eat();if(!e.repeat){const v=!G.hud.pin();pin(v);if(v)pick(0)}return true}
  if(sel<0||!G.hud.pin())return false;const n=rows().length;
  if(e.code==='ArrowDown'||e.code==='KeyS'){eat();pick((sel+1)%n)}else if(e.code==='ArrowUp'||e.code==='KeyW'){eat();pick((sel+n-1)%n)}
  else if(e.code==='Escape'){eat();pin(false)}else if(e.code==='Space'||e.code==='Enter'){eat();if(!e.repeat){const b=order()[sel];pin(false);b&&b.click()}}
  else{if(/^(Arrow|Key[AD]$)/.test(e.code))pin(false);return false}return true};

 let shown=false;const peek=()=>{const s=G.state();if(shown||!s||!ui.classList.contains('new')||!free()||rows().length<2)return;shown=true;G.hud.pin(true);setTimeout(()=>{if(sel<0&&!td.matches(':hover'))G.hud.pin(false)},G.isFast()?60:3600)};
 const go=()=>{sync();setTimeout(peek,700)};new MutationObserver(go).observe(ui.querySelector('.dy-top'),{childList:true});new MutationObserver(go).observe(map,{attributes:true,attributeFilter:['class']});
 G.top={key,sync,burst,lead,state:()=>({t:was,open:td.classList.contains('open'),pin:G.hud.pin(),sel})};lead();sync();
})();
