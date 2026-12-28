(()=>{
 const G=window.G,B=G.bigMap,D=G.day,P=G.peek,call=(n,...a)=>P(n)(...a),$=s=>document.querySelector(s),stage=$('#stage'),title=$('#scr-title'),map=$('#scr-map'),wait=ms=>new Promise(r=>setTimeout(r,ms)),calm=matchMedia('(prefers-reduced-motion:reduce)');
 const R=B.rooms.dorm,dt=(u,v,h=0)=>[R.ox+u-v,R.oy+(u+v)/2-h],DESK=dt(57,166),BY=dt(86,166),MATE=dt(114,136),sj=()=>document.documentElement.classList.contains('sj');
 const SEASON=[['初秋',7],['深秋',11],['冬天',14]],TIME=[['上午',0],['下午',1],['傍晚',2],['夜里',2]],SEEN=['course','jobfair','midterm','double11','newyear','final','first_defense'];
 let now={turn:7,time:1},cam=[0,0],zoom=3,going=false,party=false;
 {const old=B.after;B.after=(c,n)=>{old&&old(c,n);cam=[...c];zoom=n}}
 const top=()=>{const s=G.state();if(!s)return;s.money=Math.max(s.money,300);s.will=Math.max(s.will,60);s.health=Math.max(s.health,60);s.overwork=0;s.ending=null};
 G.hook('firstLoopCollapse',()=>top);G.hook('deathCheck',()=>()=>{top();return false});
 G.hook('nextTurn',o=>function(){const t=o.apply(this,arguments);return t>15?7:t});
 G.hook('drawMap',o=>function(){top();return o.apply(this,arguments)});
 G.hook('endLoop',()=>()=>begin(7,1));G.hook('save',()=>()=>true);
 function fresh(turn){const s=G.newState();s.phase='main';s.pname='\u5357\u5366\u67ef';s.turn=turn;s.loop=1;s.money=520;s.will=82;s.health=88;s.thesis=38;Object.assign(s,{xue:48,jiao:55,chuang:62,cai:41,ti:36,yun:50});for(const k of SEEN)s.seen[k+'@1']=1;s.flags.nameRevealed=true;s.flags.canteenT=1;s.flags.walks=3;
  s.flags.finds={0:1,2:1,4:1,7:1};s.inv={onigiri:2,energy:1,latte:1,notes:1,vitc:1,eyemask:1,dogstamp:1,hazepastel:1,catcover:1,cookies:1,bookmark:1};s.tools={planner:1,umbrella:1};s.feed=[{id:'demo0',turn,loop:1},{id:'demo1',turn,loop:1},{id:'demo2',turn,loop:1}];for(const c of ['jiang','li','xu','duan','jin','fa'])if(s.rel&&s.rel[c]){s.rel[c].met=true;s.rel[c].stage=2}s.flags.introShown={jiang:1,li:1,xu:1,duan:1,jin:1,fa:1};return s}
 const cut=on=>{if(on)stage.classList.add('op-cut');else requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>stage.classList.remove('op-cut'))))};
 let first=false;G.hook('schedule',o=>function(){const w=G.state().wk;if(first&&w&&w.day){first=false;w.used=now.time>2?2:now.time;w.up=1}return o.apply(this,arguments)});
 function begin(turn,time,room=null,pos){now={turn,time};party=false;const old=G.state(),s=fresh(turn);if(old&&old.bag)s.bag=old.bag;P('GEN++');call('resetUi');G.setState(s);s.resume={at:'mapday',items:[],pos:null};first=true;cut(true);call('playTurn',true);
  if(room)B.swap(room,pos);else if(pos)B.stand(...pos);D.fill();night();call('drawMap');cut(false);B.wake();bar()}
 const night=()=>{B.sky=now.time===3?'night':null;B.wake();if(G.top)G.top.sync()};
 if(G.hud&&G.hud.aim){const a=G.hud.aim;G.hud.aim=()=>{const t=a();return t&&now.time===3&&!t.night&&!t.we?{...t,night:true,big:'夜里',u:3}:t}}
 async function jin(){if(going)return;going=true;try{const filmed=title.classList.contains('c3d-landed'),q=G.cover&&G.cover.q,k={eve:2,night:3}[q&&q.sky]??1,sky=['am','pm','eve','night'][k];
  await Promise.race([B.ready('dorm',sky),wait(6000)]).catch(()=>0);begin(7,k,'dorm',BY);B.sit(DESK,{back:true});B.folk=[...B.folk.filter(f=>f.img!=='p_mate'),{img:'p_mate',anim:1,at:MATE,flip:false,mate:1,mute:1,emo:null}];
  for(let i=0;i<80;i++){B.paint();if(B.info().when===sky)break;await wait(25)}
  const big=$('#map-big'),n=3/zoom;if(filmed&&!calm.matches&&Math.abs(n-1)>.01)big.animate([{transform:`translate(${(cam[0]-96)*3}px,${(cam[1]-136)*3}px) scale(${n})`},{transform:'none'}],{duration:620,easing:'cubic-bezier(.3,0,.15,1)'});
  for(const t of ['am','pm','eve','night'])B.ready('dorm',t).catch(()=>0);hello()}finally{going=false}}
 G.hook('newGame',()=>jin);
 const warm=q=>B.ready('dorm',{eve:'eve',night:'night'}[q]||'pm').catch(()=>0);
 async function qu(){if(going)return;going=true;try{const k={eve:2,night:3}[G.cover&&G.cover.q.sky]??1;await Promise.race([B.ready(null,['am','pm','eve','night'][k]),wait(6000)]).catch(()=>0);begin(7,k);hello()}finally{going=false}}
 {const c=$('#btn-continue'),n=$('#continue-context'),say=()=>{c.disabled=false;if(n)n.innerHTML='<b>直接去校园</b><span>不从宿舍开始</span>'};G.hook('loadSlot',()=>()=>qu());G.hook('toTitle',o=>function(){const r=o.apply(this,arguments);say();return r});
  if(c){say();for(const t of ['pointerenter','focus'])c.addEventListener(t,say)}}
 {const b=$('#btn-gal'),l=$('#btn-load');if(b)b.onclick=async()=>{const c=G.cover;if(!c||!c.take)return show_();if(await c.take()){up=true;show_()}};if(l)l.onclick=()=>call('toast','这是逛地图的展示版，不存档，每次都从宿舍开始')}
 G.hook('homeHtml',o=>function(){const t=document.createElement('template');t.innerHTML=o.apply(this,arguments);for(const k of ['save','load','dex'])t.content.querySelector(`[data-k=${k}]`)?.remove();return t.innerHTML});
 const el=document.createElement('div');el.id='zs';el.innerHTML='<button type="button" class="zs-tab" aria-expanded="false"><b>展示台</b></button><div class="zs-in"></div><p class="zs-tip" role="status"></p>';map.append(el);const box=el.querySelector('.zs-in'),tab=el.querySelector('.zs-tab'),tip=el.querySelector('.zs-tip');
 const free=()=>!going&&D.state().live&&!D.state().acting&&!call('overlayOpen');
 const PLACES=[['校园',null],['宿舍','dorm'],['食堂','canteen'],['图书馆','library']];
 async function to(id){if(!free()||(D.inside()||null)===id)return;const g=P('GEN');if(D.inside())await D.goOut();if(g===P('GEN')&&id)await D.goIn(id);if(now.time===3)night();bar()}
 async function time(i){if(!free())return;const w=G.state().wk;now.time=i;if(party||w.we||w.used>2)return begin(now.turn,i,D.inside(),[...B.my.at]);const u=Math.min(2,i);if(w.used!==u){w.used=u;w.up=1;call('drawMap');await wait(60)}night();D.fill();bar()}
 function season(t){if(!free())return;begin(t,now.time,D.inside(),[...B.my.at])}
 async function year(){if(!free())return;const p=[1094,392];begin(14,3);const w=G.state().wk;party=true;w.we=1;w.used=6;w.up=2;call('drawMap');await wait(80);B.stand(...B.snap(...p));D.fill();B.sky='night';B.wake();bar()}
 async function talk(){if(!free())return;const g=P('GEN'),who='duan',say=(f,t)=>L(who,f,t);
  await call('playEvent',{id:'demo_talk',once:false,steps:[BG(...({dorm:['dorm','宿舍 · 下午'],canteen:['campus','食堂 · 下午'],library:['library','图书馆 · 下午']}[D.inside()]||['campus','银杏路 · 下午']),who,'default'),say('default','（示范）正经对话长这样：大立绘加对话框。'),say('smile','（示范）点一下就到下一句，上一句收在纸条里。'),Y('smile','（示范）主角说话的时候，换到这一边。'),
   CH({text:'看看判定的样子',steps:[CHK({attr:'jiao',dc:40,domain:'校园',label:'示范判定'},[say('grin','（示范）成功了。数字和表带就是结果。')],[say('surprised','（示范）没成功。再来一次也行。')])]},{text:'先逛地图',steps:[]})]});
  if(g!==P('GEN'))return;D.endStage();call('show','scr-map');D.fill();call('drawMap');night()}
 const UI=[['手机',()=>free()&&call('openPhone')],['背包',()=>free()&&call('openBag')],['对话和判定',talk],['跨年夜',year],['小人陈列柜',()=>show_()],['回封面',()=>{if(!going){fold(false);call('toTitle')}}]];
 function row(name,L,on,fn){const r=document.createElement('div');r.className='zs-r';r.innerHTML='<i></i><div></div>';r.firstChild.textContent=name;for(const [n,v] of L){const b=document.createElement('button');b.type='button';b.textContent=n;b.className=on(v,n)?'on':'';b.onclick=e=>{e.stopPropagation();fn(v,n);if(document.activeElement)document.activeElement.blur()};r.lastChild.append(b)}box.append(r)}
 function bar(){box.replaceChildren();const at=D.inside()||null;row('时段',TIME.map(([n],i)=>[n,i]),v=>v===now.time,time);row('季节',SEASON,v=>v===now.turn,season);row('地方',PLACES,v=>v===at,to);row('看看',UI,()=>false,f=>f())}
 const fold=on=>{el.classList.toggle('open',on);tab.setAttribute('aria-expanded',on);if(on)bar()};tab.onclick=e=>{e.stopPropagation();fold(!el.classList.contains('open'));tab.blur()};
 for(const t of ['pointerdown','click'])el.addEventListener(t,e=>e.stopPropagation());
 addEventListener('pointerdown',e=>{if(sj()&&!el.contains(e.target))fold(false)},true);        // 手机上点别处就收起来
 if(window.ZS.touch){let at=null,iv=0;const cv=$('#map-big'),go=()=>{if(!at||!B.on||!B.open()||B.busy)return;const r=cv.getBoundingClientRect();B.walkTo(cam[0]+(at[0]-r.left)*cv.width/r.width,cam[1]+(at[1]-r.top)*cv.height/r.height)},off=()=>{at=null;clearInterval(iv);iv=0};
  addEventListener('pointerdown',e=>{if(e.target!==cv&&!e.target.closest?.('#map-viewport'))return;at=[e.clientX,e.clientY];clearInterval(iv);iv=setInterval(()=>{if(at&&at.t)go()},160);setTimeout(()=>{if(at)at.t=1},260)},true);
  addEventListener('pointermove',e=>{if(at){const t=at.t;at=[e.clientX,e.clientY];at.t=t}},true);for(const n of ['pointerup','pointercancel','blur'])addEventListener(n,off,true)}
 {const s=B.swap;B.swap=function(){const r=s.apply(this,arguments);if(el.classList.contains('open'))setTimeout(bar);return r}}
 let tt=0;function hello(){tip.textContent=window.ZS.touch?'点哪儿走到哪儿，走到牌子跟前再点一下就能进去':'WASD 或点地面走路，走到牌子跟前按空格';tip.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>tip.classList.remove('on'),7000);bar()}
 let gal=null,ras=0,up=false;const hide=()=>{gal.classList.remove('on');if(up){up=false;G.cover.put()}};function show_(){if(!gal)make();gal.classList.add('on');fold(false);tick()}
 function make(){gal=document.createElement('div');gal.id='zs-gal';gal.className='overlay';gal.innerHTML='<div class="g-box"><header><b>小人陈列柜</b><span></span><button type="button" class="g-x" aria-label="关上">×</button></header><div class="g-list"></div><div class="g-big"><canvas width="96" height="96"></canvas><p></p></div></div>';stage.append(gal);
  const L=gal.querySelector('.g-list'),big=gal.querySelector('.g-big');gal.L=[];
  const put=(name,src,seq,n)=>{const m=new Image(),b=document.createElement('button'),c=document.createElement('canvas'),q={name,m,c,seq,i:-1};b.type='button';b.title=name;b.append(c);L.append(b);m.onload=()=>{q.w=n?m.width/n:64;q.h=n?m.height:82;q.n=n||10;c.width=q.w;c.height=q.h;q.ok=1};m.src=src;q.t=seq.reduce((a,v,i)=>i%2?a+v:a,0);b.onclick=()=>{gal.pick=q;q.j=-1;big.lastChild.textContent=name;for(const e of L.children)e.classList.toggle('on',e===b)};gal.L.push(q)};
  const go=(row,ms)=>[0,1,2,3,4,5,6,7].flatMap(k=>[row*10+k,ms]),IDLE=[320,180,90,90,90,260,180,90,90,90],still=(row,blink)=>[0,1,2].flatMap(r=>IDLE.flatMap((ms,k)=>[(blink&&r===1&&(k===4||k===7)?3+row-2:blink&&r===1&&(k===5||k===6)&&ms<200?4+row-2:row)*10+k,ms]));
  const N='assets/walk/nan.png?v=72fbe2493ee7f752',U='assets/walk/blue.png?v=0534cb505f22dd10';put('主角　走路',N,go(0,62));put('主角　背着走',N,go(1,62));put('主角　站着',N,still(2,true));put('舍友　走路',U,go(0,78));put('舍友　背着走',U,go(1,78));put('舍友　站着',U,still(2,false));
  let no=0;for(const k of Object.keys(G.LU))if(!/^p_o\dw$/.test(k))put('路人 '+(++no),'assets/walk/'+k+'.png?v='+G.LUV,G.LU[k].slice(1),G.LU[k][0]);
  gal.querySelector('header span').textContent='主角、舍友和 '+no+' 个路人，点一个放大看';gal.querySelector('.g-x').onclick=hide;gal.addEventListener('click',e=>{if(e.target===gal)hide()});L.firstChild.click()}
 function tick(){cancelAnimationFrame(ras);if(!gal||!gal.classList.contains('on'))return;const T=performance.now(),bc=gal.querySelector('.g-big canvas');for(const q of gal.L){if(!q.ok)continue;let t=calm.matches?0:T%q.t,f=q.seq[0];for(let i=0;i<q.seq.length;i+=2){if(t<q.seq[i+1]){f=q.seq[i];break}t-=q.seq[i+1]}
   if(f!==q.i){q.i=f;const g=q.c.getContext('2d');g.clearRect(0,0,q.w,q.h);g.drawImage(q.m,f%q.n*q.w,(f/q.n|0)*q.h,q.w,q.h,0,0,q.w,q.h)}if(gal.pick===q&&f!==q.j){q.j=f;if(bc.width!==q.w||bc.height!==q.h){bc.width=q.w;bc.height=q.h}const g=bc.getContext('2d');g.clearRect(0,0,q.w,q.h);g.drawImage(q.m,f%q.n*q.w,(f/q.n|0)*q.h,q.w,q.h,0,0,q.w,q.h)}}ras=requestAnimationFrame(tick)}
 addEventListener('keydown',e=>{if(gal&&gal.classList.contains('on')&&e.code==='Escape'){e.stopImmediatePropagation();hide()}},true);
 G.zs={begin,time,season,to,year,talk,show:show_,hide,fold,warm,get going(){return going},get now(){return{...now,party}}};
})();
