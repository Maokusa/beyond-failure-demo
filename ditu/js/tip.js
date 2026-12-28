(()=>{
 const $=s=>document.querySelector(s),P=G.peek,S=()=>G.state(),stage=$('#stage'),map=$('#scr-map'),vn=$('#scr-vn'),ear=$('#toast'),live=$('#day-live'),flow=$('#vn-flow'),B=G.bigMap,H=G.hud;if(!ear||!live||!flow||!B||!H)return;
 const calm=matchMedia('(prefers-reduced-motion:reduce)'),off=()=>calm.matches||G.isFast(),on=s=>!!$(s)?.classList.contains('on'),now=()=>performance.now();
 const el=(c,x,t='div')=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},go=(e,k,o)=>off()||!e?null:e.animate(k,{easing:'cubic-bezier(.2,.9,.3,1)',...o});
 const layer=el();layer.id='tips';stage.append(layer);
 const seat=e=>{const r=e.getBoundingClientRect(),z=stage.getBoundingClientRect(),k=1600/z.width;return{x:(r.x-z.x)*k,y:(r.y-z.y)*k,w:r.width*k,h:r.height*k}};
 const out=()=>map.classList.contains('on')&&!map.classList.contains('under')&&!P('overlayOpen')()&&!$('#card.on,#dice-panel.on,#cg.on'),told=()=>vn.classList.contains('on');

 const NUM=/^(学识|交涉|创意|财商|体质|幸运|毕设进度|金钱|意志|健康|行动点|自由点数)([+-])(¥?)([\d.?]+)$/;
 function read(t){let m;const L=t.split(' ').map(q=>q.match(NUM));
  if(L.length&&L.every(Boolean))return{k:'num',L:L.map(q=>({n:q[1]==='毕设进度'?'毕设':q[1],y:q[3],v:q[4]==='?'||isNaN(q[4])?null:+(q[2]+q[4]),s:q[2],raw:q[4]}))};
  if(m=t.match(/^成就解锁：「(.+)」$/))return{k:'ach',t:m[1]};if(m=t.match(/^获得礼物【(.+)】$/))return{k:'gift',t:m[1]};if(m=t.match(/^共同经历：【(.+)】$/))return{k:'tag',t:m[1]};
  if(/^负面状态：|^「.+」消退了$/.test(t))return{k:'ill',t,ok:/消退/.test(t)};if(/ → 原来叫「/.test(t))return{k:'name',t};if(/♥/.test(t))return{k:'love',t};return{k:'say',t}}
 const num=q=>{const e=el(q.s==='+'?'up':'dn',q.n+' ','span');e.append(el('',(q.s==='+'?'＋':'−')+q.y+(q.v==null?q.raw:Math.abs(q.v)),'b'));return e};
 function sum(L){const o=[];for(const q of L){const p=q.v!=null&&o.find(x=>x.n===q.n&&x.v!=null);if(p){p.v+=q.v;p.s=p.v<0?'-':'+'}else o.push({...q})}return o.filter(q=>q.v!==0)}
 const item=n=>Object.values(P('ITEM')).find(i=>i.n===n),pic=(n,z)=>{const i=item(n),e=el('ic','','i');if(i)e.innerHTML=P('pixIcon')(i.icon,i.pal,z);return e};
 function words(x){if(x.k==='num')return x.L.map(num);const e=el(x.k,null,'span');
  if(x.k==='ach')e.append(el('md','','i'),'成就 ',el('',x.t,'b'));else if(x.k==='gift')e.append('＋',pic(x.t,24),el('',x.t,'b'));else if(x.k==='tag')e.append('共同经历 ',el('',x.t,'b'));else e.textContent=x.t;return[e]}
 const pack=L=>{const n=sum(L.filter(x=>x.k==='num').flatMap(x=>x.L));return[...L.filter(x=>x.k!=='num').map(x=>{const m=n.length&&x.k==='say'&&x.t.match(/^(使用了【.+】)：(.+)$/);return m&&m[2].split(' ').every(q=>NUM.test(q))?{...x,t:m[1]}:x}),...(n.length?[{k:'num',L:n}]:[])]};

 const lane=flow.firstElementChild;let bag=[],timer=0,since=0;
 const lie=x=>{bag.push(x);if(!timer){since=now();timer=setInterval(tick,140)}};
 const cover=()=>P('overlayOpen')()||!!$('#card.on,#dice-panel.on,#cg.on,#vn-choices.on')||!!P('TYPE');
 function drop(){const L=pack(bag);bag=[];if(!L.length)return;const e=el('bb nt');e.dataset.side='n';e.append(...L.flatMap(words));for(const q of [...lane.querySelectorAll('.nt')])q.remove();lane.append(e);
  go(e,[{opacity:0,translate:'-18px 0'},{opacity:1,translate:'0 0'}],{duration:240,easing:'cubic-bezier(.2,1.2,.4,1)'});[...e.children].forEach((c,i)=>go(c,[{scale:.6},{scale:1.12,offset:.6},{scale:1}],{duration:260,delay:90+i*70,fill:'backwards'}))}
 G.hook('typeOut',o=>function(e){const r=o.apply(this,arguments);if(e.id==='vn-text'&&bag.length&&getComputedStyle(flow).display!=='none')drop();return r});
 function tick(){if(!bag.length&&!mail){clearInterval(timer);timer=0;return}if(mail&&handy())post();if(!bag.length)return;
  if(told()&&getComputedStyle(flow).display!=='none'){if(!cover()&&now()-since>520)drop()}else if(out()||told()&&stage.classList.contains('act')){const L=pack(bag);bag=[];L.forEach(outside)}
  else if(!P('overlayOpen')()&&!$('#card.on,#dice-panel.on')&&now()-since>600){const L=pack(bag);bag=[];L.forEach(x=>corner(x))}}

 const flo=el('flo tp'),say=el('tp-say');live.append(flo,say);let head=[800,450],st=0,fw=0,sw=0;       // fw／sw：数字和嘀咕碰到一起时，后来的那个换到主角左边
 const left=()=>head[0]>1330||!!fw&&head[0]>270;                    // 数字在不在主角左边（当场算，不看上一帧）
 {const a0=B.after;B.after=(cam,f)=>{a0(cam,f);const l=B.my.lie,m=l?.at||B.my.sit||B.my.at;head=[(m[0]-cam[0])*f,(m[1]-(l?50:B.my.sit?78:84)-cam[1])*f];const L=left();flo.classList.toggle('l',L);flo.style.transform=`translate(${head[0]+(L?-46:46)}px,${head[1]+58}px)`;hold()}}
 const hold=()=>{if(!say.firstChild)return;const w=say.offsetWidth,h=say.offsetHeight,L=head[0]+48+w>1580||sw&&head[0]-48-w>10;say.classList.toggle('l',L);say.style.transform=`translate(${Math.round(L?head[0]-48-w:head[0]+48)}px,${Math.round(Math.max(110,Math.min(740-h,head[1]+38-h/2)))}px)`};
 function rise(L){const n=flo.querySelectorAll('span').length;if(!n)fw=say.firstChild&&!say.classList.contains('l')?1:0;L.forEach((q,i)=>{const e=q.k?el('up soft',line(q),'span'):num(q);if(!q.k)e.className=q.s==='+'?'up':'down';e.style.animationDelay=(n+i)*130+'ms';e.style.bottom=-(n+i)*32+'px';flo.append(e);setTimeout(()=>e.remove(),1700+(n+i)*130)});B.wake()}
 function mutter(t){clearTimeout(st);sw=flo.firstChild&&!left()?1:0;say.textContent=t;B.wake();hold();go(say,[{opacity:0,scale:.8},{opacity:1,scale:1}],{duration:170});st=setTimeout(()=>say.replaceChildren(),1300+t.length*70)}
 function catchIt(n){const b=$('.dy-b[data-d=bag]');if(!b)return corner({k:'gift',t:n});const r=seat(b),x1=r.x+r.w/2,y1=r.y+r.h*.36,note=()=>{go(b,[{translate:'0 0',scale:1},{translate:'0 -9px',scale:1.07},{translate:'0 0',scale:.97},{translate:'0 0',scale:1}],{duration:360});tack(r,[{k:'say',t:'＋ '+n}],'bag')};
  if(off())return note();const e=pic(n,52);e.classList.add('tp-fly');layer.append(e);const x0=head[0],y0=Math.max(120,head[1]+10),at=(x,y,s)=>`translate(${x-26}px,${y-26}px) scale(${s})`,K=[];
  for(let i=0;i<=12;i++){const p=i/12;K.push({transform:at(x0+(x1-x0)*p,y0+(y1-y0)*p-Math.sin(p*Math.PI)*150,1.15-.5*p),offset:p*.72+.28})}
  e.animate([{transform:at(x0,y0+26,.3),opacity:0,offset:0},{transform:at(x0,y0-16,1.3),opacity:1,offset:.14},{transform:at(x0,y0,1.15),offset:.28},...K.slice(1)],{duration:1050,easing:'linear',fill:'forwards'}).finished.then(()=>{e.remove();note()},()=>e.remove())}
 function outside(x){if(x.k==='num'){const L=off()?x.L:x.L.filter(q=>!/金钱|意志|健康/.test(q.n)||told());return L.length?rise(L):0}   // 余额、意志、健康已经从校园卡下面飘出来了，不再说第二遍
  if(x.k==='tag'||x.k==='love'||told()&&x.k!=='say')return rise([x]);if(told())return mutter(line(x));if(x.k==='gift')return catchIt(x.t);if(x.k==='ach'||x.k==='ill')return hang(x);mutter(line(x))}
 const line=x=>x.k==='tag'?'共同经历：'+x.t:x.k==='gift'?'得到了 '+x.t:x.k==='ach'?'成就：'+x.t:x.t;

 let hung=0;
 function hang(x){const c=$('.dy-me .st');if(!c)return corner(x);const r=seat(c),old=layer.querySelector('.tp-hang'),e=el('tp-hang '+x.k+(x.ok?' ok':''));clearTimeout(hung);old?.remove();if(x.k==='ach')e.append(el('md','','i'),el('','成就','small'),el('',x.t,'b'));else e.append(el('',x.t.replace(/^负面状态：/,''),'b'));
  e.style.right=Math.round(1600-r.x-r.w)+'px';e.style.top=Math.round(r.y+r.h+22)+'px';layer.append(e);go(e,[{opacity:0,translate:'0 -22px'},{opacity:1,translate:'0 0'}],{duration:260,easing:'cubic-bezier(.2,1.2,.4,1)'});hung=setTimeout(()=>leave(e),x.k==='ach'?3200:2400)}
 const leave=e=>{const a=go(e,[{opacity:1},{opacity:0,translate:'0 6px'}],{duration:160,fill:'forwards'});if(a)a.onfinish=()=>e.remove();else e.remove()};

 const HOT='button,[role="button"],a,input,select,label,[data-i],[data-id],[data-k],[data-c]',SKIP='#vn-box,#vn-choices,#map-hot,#day-live,#day-ride,#cg,#tips,#card';let hit=null,downAt=null;
 const mark=(e,drag)=>{const b=e.target.closest?.(HOT);if(!drag&&(!b||b.closest(SKIP))){hit=null;return}let r;if(drag||b.offsetWidth>560||b.offsetHeight>240){const z=stage.getBoundingClientRect(),k=1600/z.width,x=(e.clientX-z.x)*k,y=(e.clientY-z.y)*k;r={x:x-10,y:y-10,w:20,h:20}}else r=seat(b);hit={t:now(),r,b}};
 addEventListener('pointerdown',e=>{downAt=[e.clientX,e.clientY];mark(e)},true);addEventListener('click',e=>{if(e.detail===0||e.target.closest?.(HOT))mark(e)},true);
 addEventListener('pointerup',e=>{if(downAt&&Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1])>16)mark(e,true);downAt=null},true);
 const fresh=()=>hit&&now()-hit.t<900&&(!out()||!!hit.b?.isConnected&&hit.b.getClientRects().length>0);   // 地图上：刚点的按钮已经收走了，就由主角自己说
 const tabs={};
 function tack(r,L,key,cls='',stay=0,act=null){let t=tabs[key];if(t&&t.e.isConnected&&now()-t.t<160&&!act)t.L.push(...L);else{t?.e.remove();t=tabs[key]={e:el('',null,act?'button':'div'),L:[...L],t:now()};layer.append(t.e)}
  const e=t.e,say_=pack(t.L);clearTimeout(t.o);e.className='tp-tag '+key+(cls?' '+cls:'');e.replaceChildren(...say_.map(x=>{const p=el('ln');p.append(...words(x));return p}));if(act){e.type='button';e.onclick=v=>{v.preventDefault();v.stopPropagation();e.remove();act()}}
  if(r){const w=e.offsetWidth,h=e.offsetHeight,c=r.x+r.w/2,x=Math.round(Math.max(14,Math.min(1586-w,c-w/2))),dn=r.y-h-12<10;e.classList.toggle('dn',dn);e.style.left=x+'px';e.style.top=Math.round(Math.min(886-h,dn?r.y+r.h+12:r.y-h-12))+'px';e.style.setProperty('--tail',Math.round(Math.max(18,Math.min(w-18,c-x)))+'px')}
  if(t.L.length===L.length)go(e,[{opacity:0,scale:.7},{opacity:1,scale:1}],{duration:170,easing:'cubic-bezier(.2,1.5,.4,1)'});t.o=setTimeout(()=>leave(e),stay||1100+e.textContent.length*55);return e}
 function near(x){const no=x.k==='say'&&x.no;if(no&&hit.b?.isConnected)go(hit.b,[{translate:'0 0'},{translate:'-6px 0'},{translate:'6px 0'},{translate:'-4px 0'},{translate:'3px 0'},{translate:'0 0'}],{duration:260,easing:'linear'});return tack(hit.r,[x],'near',no?'no':'')}
 const corner=x=>tack(null,[x],'low');
 function pill(x,act){const s=$('#phone-screen');if(!s)return corner(x);const r={x:0,y:0,w:s.offsetWidth,h:s.offsetHeight};for(let q=s;q&&q!==stage;q=q.offsetParent){r.x+=q.offsetLeft;r.y+=q.offsetTop}   // 手机还在往上滑的时候，也按它停下来的位置放
  const e=tack(null,[x],'pill','',act?5200:0,act);e.style.maxWidth=Math.round(r.w-40)+'px';e.style.left=Math.round(r.x+(r.w-e.offsetWidth)/2)+'px';e.style.top=Math.round(r.y+r.h-e.offsetHeight-26)+'px'}
 const side=x=>{const e=tack(null,[x],'side');e.style.left='189px';e.style.top='600px'};

 let mail=null,gone=0;const handy=()=>out()&&!$('#day-panel,#day-over,#day-menu,#day-keep')&&!G.day.state().acting;
 function post(){const m=mail;mail=null;if(!m||!m.live())return;const old=layer.querySelector('.ping');clearInterval(gone);old?.remove();const b=el('ping',null,'button'),g=el('pg',null,'span'),a=el('pg-a',null,'span');b.type='button';b.n=m.n;b.setAttribute('aria-label',m.t+'，点击查看');a.innerHTML=m.pic||'<img class="ap" src="assets/ui3d/a_sms.png" alt="">';g.append(a,el('',m.who,'b'),el('',m.n>1?m.n+' 条新短信':'新短信','em'),el('',m.t,'q'));b.append(g);b.onclick=e=>{e.preventDefault();e.stopPropagation();b.remove();m.act()};layer.append(b);go(b,[{opacity:0,scale:.3},{opacity:1,scale:1}],{duration:300,easing:'cubic-bezier(.2,1.4,.4,1)'});const till=now()+5200;gone=setInterval(()=>{if(now()>till){clearInterval(gone);leave(b)}else if(!handy()){clearInterval(gone);b.remove()}},120)}
 function sms(t,act){const m=t.match(/^\[短信\] ([^：]+)：([\s\S]*?)(?: · 点击查看)?$/),who=m?m[1]:'短信',txt=m?m[2]:t,s=S(),q=[...s.msgs].reverse().find(v=>!v.me&&P('cname')(v.c)===who),g=P('GEN');
  if(on('#phone')){const ph=P('PH');if(ph.app==='sms'&&(!ph.sub||ph.sub===q?.c))return;return pill({k:'say',t:who+'：'+txt},act)}
  const n=(mail?.n||layer.querySelector('.ping')?.n||0)+1;mail={who,t:txt,pic:q&&P('avatar')(q.c),act,n,live:()=>g===P('GEN')&&S()===s&&P('phoneBadge')('sms')>0};if(handy())post();else if(!timer){since=now();timer=setInterval(tick,140)}
  if(told()){const b=$('#vn-hud [data-act=phone]');go(b,[{rotate:'0deg'},{rotate:'-5deg'},{rotate:'5deg'},{rotate:'-5deg'},{rotate:'4deg'},{rotate:'0deg'}],{duration:300,iterations:2,easing:'linear'})}}
 const seenNote=s=>s.flags.noteRead??s.notes.length;
 G.hook('pushNote',o=>function(){const s=S();if(s&&s.flags.noteRead==null)s.flags.noteRead=s.notes.length;return o.apply(this,arguments)});G.note=P('pushNote');
 G.hook('phoneBadge',o=>function(k){const n=o.apply(this,arguments),s=S();return k==='memo'&&s?n+Math.max(0,s.notes.length-seenNote(s)):n});
 G.hook('appMemo',o=>function(){const r=o.apply(this,arguments),s=S();if(s&&P('PH').tab===1&&s.flags.noteRead!=null)s.flags.noteRead=s.notes.length;return r});

 const known=new Set();
 function tell(t,c='',act=null){t=String(t);const q=el('tst '+c,t.replace(/ · 点击查看$/,''));ear.append(q);while(ear.children.length>6)ear.firstChild.remove();setTimeout(()=>q.remove(),2000);
  if(/^\[短信\]/.test(t))return sms(t,act);if(/^\[备忘录\]/.test(t)){if(handy())H.buzz();return}
  if(t==='请选择一项后继续'&&on('#modal'))return void go($('#modal-inner'),[{translate:'0 0'},{translate:'-9px 0'},{translate:'9px 0'},{translate:'-5px 0'},{translate:'4px 0'},{translate:'0 0'}],{duration:300,easing:'linear'});
  const i=t.indexOf('——');if(i>0&&/^【/.test(t)){const k=t.slice(i);if(known.has(k))t=t.slice(0,i);known.add(k)}
  const x=read(t);x.no=c===''&&x.k==='say'&&!/^已|^（/.test(t);if(x.k==='num'&&!(x.L=sum(x.L)).length)return;
  if(on('#phone'))return pill(x,act);if(on('#dice-panel'))return side(x);
  if(x.k==='name'&&$('#card.intro-on'))return;                              // 人物卡上正写着名字
  const story=told()||on('#card'),over=P('overlayOpen')();
  if(fresh()&&!(c==='g'&&out())&&(over||x.k==='say'||!story&&!out()))return near(x);   // 'g' 是公告（体质满 40、打工记上了），不是回话
  if(story)return lie(x);if(out())return outside(x);if(over)return lie(x);corner(x)}
 G.hook('toast',()=>tell);G.toast=P('toast');
 const ban=$('#day-banner');new MutationObserver(()=>{const t=ban.textContent;if(t&&!/^(平时|周末)·/.test(t)&&!(/^夜深了/.test(t)&&S().turn>1)&&out())mutter(t)}).observe(ban,{childList:true});
 const clean=()=>{bag=[];layer.replaceChildren();say.replaceChildren();flo.replaceChildren()};
 G.hook('resetUi',o=>function(){clean();mail=null;return o.apply(this,arguments)});G.hook('attrScreen',o=>function(){clean();return o.apply(this,arguments)});G.attrScreen=P('attrScreen');
 G.hook('show',o=>function(){for(const k in tabs)if(now()-tabs[k].t>350)tabs[k].e.remove();return o.apply(this,arguments)});
 G.tips={read,sum,tell,get bag(){return bag},get mail(){return mail},layer};
})();
