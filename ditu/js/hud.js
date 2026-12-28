(()=>{
 const $=s=>document.querySelector(s),P=G.peek,S=()=>G.state(),stage=$('#stage'),map=$('#scr-map'),ui=$('#day-ui'),toast=$('#toast');if(!map||!ui||!G.day||!toast)return;
 const calm=matchMedia('(prefers-reduced-motion:reduce)'),off=()=>calm.matches||G.isFast(),seen=()=>map.classList.contains('on')&&!map.classList.contains('under');
 const snd=(n,v)=>{if(!off()&&P('CFG').sound)GameAudio.sfx(n,v)},go=(e,f,ms,o)=>off()?null:e.animate(f,{duration:ms,easing:'cubic-bezier(.2,.9,.3,1)',fill:'backwards',...o});
 const keep=['ink/dial','ink/stat','fx/bike','ui3d/i_phone_on','ui3d/medal','fx/buzz'].map(n=>{const i=new Image();i.src=`assets/${n}.png`;i.decode().catch(()=>0);return i});   // 图先备好

 const X0=42,CW=70,LOOP=259,X1=266,CELL=1;                           // 和 strap.py 里的尺寸一致，单位是格
 const hw=document.createElement('div');hw.className='hw';hw.innerHTML='<div class="hw-s"></div><div class="hw-on"><div class="hw-s"></div></div><div class="hw-c"></div><div class="hw-d"><i class="hw-r"></i><i class="hw-f"></i></div><div class="hw-t"><small></small><b></b></div>';ui.querySelector('.dy-l').append(hw);
 const [base,wrap,names,knob]=hw.children,lit=wrap.firstChild,face=hw.querySelector('.hw-f'),halo=hw.querySelector('.hw-r'),tag=hw.querySelector('.hw-t'),[sm,big]=tag.children;let at=null,was='',turn=0,raf=0,flip=0,seven=null;
 const put=(x,f)=>{at={x,f};const p=Math.round(x)*CELL;knob.style.transform=`translateX(${p}px)`;wrap.style.transform=`translateX(${p-660}px)`;lit.style.transform=`translateX(${660-p}px)`;face.style.backgroundPosition=`${-(Math.round(f)%48)*92}px 0`};
 function aim(){const s=S(),w=s&&s.wk;if(!w||!w.day)return null;const n=w.slots,u=w.used,end=u>=n,night=end||u===3&&!w.we,we=end||u>3||u===3&&!night;
  return{x:end?X1+CW*(n-3)+7:night?LOOP:u<3?X0+CW*(u+.5):X1+CW*(u-2.5),f:night?48:[18,30,40,18,30,40,46][u],n,u,end,night,we,sm:we?'周末':'平时',big:night?'夜里':['上午','下午','晚上','上午','下午','晚上','深夜'][u],id:s.loop+'|'+s.pname,turn:s.turn}}
 const word=t=>{sm.textContent=t.sm;big.textContent=t.big;tag.className='hw-t'+(t.we?' we':'')+(t.night?' n':'')};
 const cells=t=>{if(seven!==t.n){seven=t.n;hw.classList.toggle('seven',t.n>6);names.replaceChildren(...['上午','下午','晚上','上午','下午','晚上','深夜'].slice(0,t.n).map((q,i)=>{const e=document.createElement('span');e.textContent=q;e.style.left=(i<3?X0+CW*i:X1+CW*(i-3))*CELL+'px';return e}))}
  [...names.children].forEach((e,i)=>{e.className=(i>2?'we ':'')+(i<t.u?'x':'')+(i===t.u&&!t.night||t.night&&(i===t.u-1||!t.end&&i===t.u)?' on':'')})};
 function draw(){const t=aim();if(!t||!seen())return;map.style.setProperty('--dx',42+t.x*CELL+'px');if(flip&&was===t.id&&turn===t.turn&&t.x===flip.x)return;   // 正滑着呢，同一个时段又刷新一次，不打断
  const next=at&&was===t.id&&(turn===t.turn?t.x>at.x:t.turn===turn+1&&t.x<at.x);was=t.id;turn=t.turn;cancelAnimationFrame(raf);if(flip)clearTimeout(flip.t);flip=0;for(const e of [sm,big])e.getAnimations().forEach(v=>v.cancel());
  cells(t);if(!next||off()){put(t.x,t.f);word(t);return}
  const a=at,k=(t.f-a.f%48+48)%48||48,ms=Math.min(1050,560+Math.abs(t.x-a.x)*3),t0=performance.now(),ease=p=>p<.5?2*p*p:1-(2-2*p)**2/2;
  const step=()=>{const p=Math.min(1,(performance.now()-t0)/ms),q=ease(p);put(a.x+(t.x-a.x)*q,a.f%48+k*q);if(p<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step);snd('tick',.7);
  go(face,[{scale:1,rotate:'0deg'},{scale:1.1,rotate:t.x>a.x?'7deg':'-7deg',offset:.3},{scale:1.1,rotate:t.x>a.x?'5deg':'-5deg',offset:.62},{scale:1,rotate:t.x>a.x?'-3deg':'3deg',offset:.86},{scale:1,rotate:'0deg'}],ms*1.25,{easing:'ease-in-out'});
  go(halo,[{opacity:0,scale:.72},{opacity:1,scale:.95,offset:.25},{opacity:0,scale:1.34}],700,{delay:ms*.86});
  for(const e of [sm,big])go(e,[{translate:'0 0',opacity:1},{translate:'0 -115%',opacity:0}],140,{delay:ms*.8-150,fill:'both'});
  flip={x:t.x,t:setTimeout(()=>{flip=0;const n=aim()||t;word(n);for(const e of [sm,big]){e.getAnimations().forEach(v=>v.cancel());go(e,[{translate:'0 115%',opacity:0},{translate:'0 0',opacity:1}],300,{easing:'cubic-bezier(.2,1.5,.4,1)'})}go(tag,[{scale:1},{scale:1.12},{scale:1}],320)},ms*.8)}}

 const ban=$('#day-banner'),tell=()=>ban.classList.toggle('t',/^(平时|周末)·/.test(ban.textContent));new MutationObserver(tell).observe(ban,{childList:true});

 const td=ui.querySelector('.dy-todo');let pin=false,over=false,tm=0;
 const lay=()=>{const open=pin||over;td.classList.toggle('open',open);const h=td.querySelector('h4'),n=td.querySelectorAll('button').length-1;if(h){h.dataset.n=n>0?'＋'+n:'';h.title=open?'收起来':'都看看'}};
 td.addEventListener('pointerenter',e=>{if(e.pointerType==='touch')return;clearTimeout(tm);tm=setTimeout(()=>{over=true;lay()},90)});td.addEventListener('pointerleave',()=>{clearTimeout(tm);tm=setTimeout(()=>{over=false;lay()},200)});
 td.addEventListener('click',e=>{if(!e.target.closest('h4'))return;e.stopPropagation();pin=!pin;over=false;lay()});new MutationObserver(lay).observe(td,{childList:true});new MutationObserver(lay).observe(ui,{attributes:true,attributeFilter:['class']});

 const me=ui.querySelector('.dy-me');let owe=false,last=0,rt=0;
 const unread=()=>P('phoneBadgeAll')();
 const lamp=()=>{const n=S()?unread():0,b=me.querySelector('[data-d=phone]');let d=b&&b.querySelector('.dot');ui.classList.toggle('mail',n>0);if(b&&n&&!d){d=document.createElement('i');d.className='dot';b.append(d)}if(d){if(n)d.textContent=n>9?'9+':n;else d.remove()}};
 function buzz(){if(off()||!seen())return false;clearTimeout(rt);ui.classList.remove('ring');void ui.offsetWidth;ui.classList.add('ring');rt=setTimeout(()=>ui.classList.remove('ring'),1000);return true}
 function ring(v=1){const t=performance.now();if(t-last<1100)return;last=t;snd('ring',v)}
 G.hook('pushMsg',o=>function(c,t,me_,x){const r=o.apply(this,arguments);if(!me_&&!(x&&x.silent)&&!$('#phone').classList.contains('on')){ring();lamp();if(!buzz())owe=true}return r});G.msg=P('pushMsg');
 const back=()=>{if(!seen())return;draw();lamp();if(owe&&!P('overlayOpen')()){owe=false;if(unread())setTimeout(()=>{if(buzz())ring(.5)},650)}};   // 在别处收到的，回到地图手机再抖一次
 new MutationObserver(()=>{draw()}).observe(ui.querySelector('.dy-top'),{childList:true});new MutationObserver(lamp).observe(me,{childList:true});new MutationObserver(back).observe(map,{attributes:true,attributeFilter:['class']});

 G.hud={buzz,aim,pin:v=>{if(v!=null&&v!==pin){pin=v;over=false;lay()}return pin}};
 lay();lamp();draw();

 const B=G.bigMap,foot=ui.querySelector('.dy-foot p'),st_=B.step;let from=null;
 B.step=function(dt){const s=S(),on=ui.classList.contains('new')&&!ui.classList.contains('knows')&&!B.scene()&&!G.day.state().acting,a=[...B.my.at],r=st_.apply(B,arguments);
  if(!on){from=null;return r}if(r&&!from)from=a;
  if(!r&&from){const d=Math.hypot(B.my.at[0]-from[0],B.my.at[1]-from[1]);from=null;if(d>=50){s.flags.walks=(s.flags.walks||0)+1;if(s.flags.walks>=2){go(foot,[{opacity:1,translate:'0 0'},{opacity:0,translate:'0 14px'}],420,{easing:'ease-in',fill:'none'});setTimeout(()=>ui.classList.add('knows'),off()?0:400)}}}
  return r};
 G.hook('attrScreen',o=>function(mode){return o.apply(this,arguments).then(r=>{const s=S();if(s&&mode==='alloc')s.flags.kept=s.free;return r})});G.attrScreen=P('attrScreen');
})();
