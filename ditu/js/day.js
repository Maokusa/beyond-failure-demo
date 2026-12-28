(()=>{
 const B=G.bigMap,P=G.peek;if(!B||!B.stageOn)return;
 const TURNS=[1,2,3,7,8,9,10,11,12,13,14,15];                       // 一周目的十二个回合（暑假跳过三个）
 const $=q=>document.querySelector(q),map=$('#scr-map'),vn=$('#scr-vn'),stage=$('#stage'),hot=$('#map-hot');
 const NAMES=['平时·上午','平时·下午','平时·晚上','周末·上午','周末·下午','周末·晚上','周末·深夜'],SKY=['am','pm','eve','am','pm','eve','night'],OLD=[...WK_SLOTS];
 let evGen=null,evN=0,meetKey=null;const S=()=>G.state(),W=()=>{const s=S();return s&&s.wk},live=()=>!!(W()&&W().day),gen=()=>P('GEN'),playing=()=>!!P('currentEventId')&&evGen===gen(),call=(f,...a)=>P(f)(...a),row=u=>[0,1,2,0,1,2,2][u];
 const inSample=s=>!!s&&s.loop===1&&TURNS.includes(s.turn)&&!window.STORY_PREVIEW;
 let acting=false,bigOn=false,done=null,cur=null,shown=-1,wasDay=false,panel=null;

 const NEW={
  edu:{n:'学院楼',x:0,y:0,art:null,bg:'office',attrs:'学识 · 交涉',color:'#f2dfae',desc:'教室、教务服务窗口、学院办公室。'},
  gallery:{n:'美术馆',x:0,y:0,art:null,bg:'gallery',attrs:'创意 · 意志',color:'#f2dfae',desc:'学校的美术馆，晚上闭馆。'},
  lake:{n:'湖边',x:0,y:0,art:null,bg:'campus',attrs:'创意 · 幸运',color:'#bfe6ea',desc:'宿舍楼下的湖，长椅随便坐。'},
  market:{n:'夜市',x:0,y:0,art:null,bg:'market',attrs:'金钱 · 财商',color:'#ffd43b',desc:'广场上的夜市，晚上才有。'}};
 const HERE={library:['lib','thesis','cram','xu_study'],edu:['jiang_office','open','group','assist','finance'],dorm:['sleep','game','drama','stretch','chat','forum','demo','poster'],canteen:['dinner','club','gym','badminton'],track:['jin_run','run'],lab:['fa_lab'],hospital:['clinic'],cafe:['tutor'],store:['tea'],lake:['li_sketch','sketch','photo'],gallery:['exhibit','sketch'],market:['duan_stall','stall'],flower:[],station:[]};
 const SAME=['自习','查资料推毕设','健身房','打羽毛球','跑五圈','做个体检'];                 // 和上面重复的周末行动，平时不再列
 const NIGHT={chat:1,jin_run:1},DAY={jiang_office:'办公室晚上不开门',assist:'办公室晚上不开门',finance:'晚上没有课',open:'晚上没有课',exhibit:'晚上闭馆'};
 const ROUTINE={jiang:['edu','edu','canteen'],li:['gallery','lake','cafe'],duan:['store','canteen','market'],jin:[null,'track','track'],fa:['hospital','lab','lab'],yun:['edu','edu',null]};
 const AP={};for(const k in SUB)AP[k]=SUB[k].ap;

 function place(bg,at=''){
  if(/湖/.test(at))return'lake';if(/食堂/.test(at))return'canteen';if(/图书馆/.test(at))return'library';if(bg==='market'||/夜市/.test(at))return'market';if(/便利店|小卖部|奶茶/.test(at))return'store';
  if(/行政楼|学院楼|教学楼|学院办公室|教室|机房/.test(at)||['office','hall','classroom','computer'].includes(bg))return'edu';
  if(bg==='gallery')return'gallery';if(bg==='track')return'track';const b=String(bg||'').replace(/^m-/,'');
  if(['bedroom','bath','kitchen','dorm','dormday','nightdorm'].includes(b))return'dorm';return LOCS[b]?b:null}
 const outside=(bg,at='')=>['campus','track','market','night'].includes(bg)||/门口|门外|楼前|湖边|看台|操场/.test(at);
 const where=(bg,at='')=>/操场|跑道|看台/.test(at)?'track':/体育馆/.test(at)?'canteen':/广场/.test(at)?'market':/实验楼/.test(at)?'lab':/宿舍楼下/.test(at)?'dorm':place(bg,at);
 function firstBg(e){let st=e.steps;if(typeof st==='function'){try{st=st(structuredClone(S()))}catch(x){return null}}return Array.isArray(st)?st.find(q=>q&&q.t==='bg')||null:null}
 const home=e=>{const b=firstBg(e);return b?place(b.bg,b.place):null};
 const when=t=>/七点整|清晨|早/.test(t)?[0]:/下午|傍晚/.test(t)?[1]:/夜|晚|23:/.test(t)?[2]:[0,1,2];
 const timely=(e,u)=>{const b=firstBg(e);return!b||when(b.place||'').includes(row(u))};
 const fits=(e,id,u)=>{const h=home(e);return(!h||h===id)&&timely(e,u)};

 function enter(){Object.assign(LOCS,NEW);WK_SLOTS.splice(0,WK_SLOTS.length,...NAMES);B.extra(true);B.wide(true);map.classList.add('day');stage.classList.add('daymode');if(!B.on)B.mode(true);wasDay=true}
 function leave(){B.fire=false;if(B.room())B.swap(null);B.lie(null);B.folk=[];B.spots=[];B.bits=[];tags();for(const k in NEW)delete LOCS[k];WK_SLOTS.splice(0,WK_SLOTS.length,...OLD);B.extra(false);B.wide(false);B.market=false;B.sky=null;map.classList.remove('day');stage.classList.remove('daymode');tidy()}
 function tidy(){$('#day-ride')?.remove();close();endStage();B.sky=null;B.busy=B.still=false;B.rise();B.me.emo=null;clk.classList.remove('go');if(next){bubble_.el.remove();bubble_=null;next=null}pop=false;soft=null;want=null;back=null;follow=null;stage.classList.remove('dim','lights');nap=atHome=false;tray=ate=null;B.my.carry=null;B.my.gone=false}
 let mode=false,force=null;                                         // mode＝这一段用头顶气泡演；force 只给测试用
 const brief=e=>{let st=e.steps;if(typeof st==='function'){try{st=st(structuredClone(S()))}catch(x){return false}}if(!Array.isArray(st))return false;const L=st.filter(Boolean),say=L.filter(q=>q.t==='say');
  return say.length>0&&say.length<=3&&L.every(q=>['say','bg','fx','note','msg','flag','nan'].includes(q.t)&&!(q.t==='bg'&&q.npc))&&!say.some(q=>q.who&&q.who!=='nan'&&CHARS[q.who])};
 const KEEP=['money','will','health','thesis','xue','jiao','chuang','cai','ti','yun'];
 function freshDay(){had=null;nap=false;const s=S(),b=s.flags._buyT,owe=s.apDebt>0?1:0;atHome=!!owe;s.wk={day:1,slots:s.ti>=40?7:6,used:owe,owe,where:{},stall:null,log:[],buy:b&&b.t===s.turn?{...b.b}:{},use:0,from:Object.fromEntries(KEEP.map(k=>[k,s[k]]))};cur=null;back=null;if(B.room())B.swap(null);people();call('drawMap');for(const k of ['am','pm','eve'])for(const id in B.rooms)B.need(k,B.rooms[id])}
 function people(){const s=S(),w=s.wk,u=w.used;if(late()){w.where={};B.market=false;return}if(u<3){w.where={};for(const c in ROUTINE)if(G.known(c)){const e=call('pool','enc').find(q=>q.who===c&&home(q)&&timely(q,u));const at=e?home(e):ROUTINE[c][u];if(at)w.where[c]=at}}
  else if(u>=5&&G.known('duan')&&!call('activeAppts').some(a=>a.c==='duan'))w.where.duan='market';B.market=row(u)===2}

 const w_up=()=>{const w=W();if(!w.up)w.up=w.we?2:1};
 const run=()=>new Promise(res=>{const s=S();done=res;endStage();if(s.resume?.at!=='mapday')s.resume={at:'mapday',items:[],pos:null};else if(s.resume.pos){w_up();const pos=[...s.resume.pos],room=B.rooms[s.resume.room]?s.resume.room:null;call('drawMap');if(room||B.room())B.swap(room,pos);else B.stand(...pos)}shown=-1;acting=false;step()});
 async function step(){const g=gen(),w=W();if(!done||!w||!w.day)return;if(S().ending)return finish();
  if(late()){if(nap){nap=false;return sleep(true)}}else if(w.up!==(w.we?2:1)){await wake();if(g!==gen())return}
  nap=false;idle()}
 function idle(){const w=W(),fresh=shown!==w.used;if(G.isFast())call('setFastMode',false,false);cur=null;const dark=late();B.melt=fresh&&shown>=0;B.sky=dark?'night':null;if(B.my.lie)B.rise();shown=w.used;B.busy=B.still=false;pop=false;soft=null;want=null;if(fresh){close();people()}call('drawMap');fill();call('show','scr-map');call('checkpointSave');const d_=due();if(d_)drop();if(d_?!follow||follow.k!=='big':dark&&!follow){follow=todo()[0];list()}if(fresh)banner(d_?d_.b:dark?'夜深了，回去睡吧':NAMES[w.used]);grown()}
 async function toWeekend(){const s=S(),w=s.wk,fx={health:-3,will:UPKEEP},line=[`平日的日常消耗：健康 −3　意志 ${UPKEEP}`.replace('-','−')];
  if(s.tools?.planner){fx.will+=1;line.push('手帐本：意志 +1')}if(s.tools?.thermos){fx.health+=1;line.push('保温杯：健康 +1')}
  call('addFx',fx,true);w.log.push(...line);P('firstLoopCollapse')();
  call('beginWeekend',3);const n=s.wk;Object.assign(w,{where:n.where,stall:n.stall,we:1});s.wk=w;
  const ap=call('activeAppts');endStage();B.swap('dorm',BEDSIDE);fill();B.sky='night';B.lie({at:PILLOW});
  await call('card',`<div class="small">${call('dateStr')}</div><div class="big">周末</div><div class="mid">${line.join('<br>')}</div><div class="small">${ap.length?'别忘了约定：'+ap.map(a=>call('displayName',a.c)+' · '+LOCS[a.loc].n).join('、'):'去哪儿都行。'}</div>`,1700)}
 async function finish(){const g=gen(),s=S(),w=s.wk,res=done;done=null;acting=true;close();endStage();B.sky='night';
  if(!s.ending){const d=KEEP.filter(k=>s[k]!==w.from[k]).map(k=>{const v=s[k]-w.from[k],y=k==='money'?'¥':'';return`<div>${ATTR_N[k]||k}：${y}${w.from[k]} → <span class="${v>0?'up':'down'}">${y}${s[k]}（${v>0?'+':''}${v}）</span></div>`}).join('');
   await call('modal',`<h3>本回合小结 · ${call('dateStr')}</h3><div class="res-list">${w.log.map(l=>`<div>${l}</div>`).join('')}${d}</div>`,[{t:'下个回合',c:'orange'}]);if(g!==gen())return}
  call('expireAppts');s.apDebt=Math.max(0,s.apDebt-(w.owe||0));const items=s.resume?.items||[];s.wk=null;acting=false;B.sky=null;stage.classList.remove('lights');res({items,ap:6,cost:6,over:0,wk:0,mapday:1})}

 const EXAM={期中考试:40,期末考试:55},UPKEEP=-5,TUNE={drama:{will:7},game:{will:8,xue:-2},chat:{jiao:2,will:6}},RATE=[1,.7,.5],TIMES=['','第2次，七折','第3次，对半'];
 const keyOf=x=>x.id||x.a?.job||x.a?.n,side=()=>W().used<3?'d:':'w:',times=k=>Math.min(2,(W().did||{})[side()+k]||0),bump=(k,s=side())=>{const w=W();if(w)(w.did=w.did||{})[s+k]=(w.did[s+k]||0)+1};
 const less=(fx,r)=>r===1?fx:Object.fromEntries(Object.entries(fx||{}).map(([a,v])=>[a,typeof v==='number'&&v>0?Math.max(1,Math.round(v*r)):v]));let thin=1,wage=1,raw=0;       // 只减赚到的，花掉的照旧
 const full=q=>{raw=1;try{return call('weekendFx',q,false)}finally{raw=0}};
 G.hook('check',o=>function(q){const dc=S()?.loop===1&&EXAM[q?.label];return o.call(this,dc?{...q,dc}:q)});
 const scale=(fx,k)=>Object.fromEntries(Object.entries(fx||{}).map(([a,v])=>[a,typeof v==='number'?v*k:v]));
 const word=(fx,k=1)=>{const o={...fx},st=o.money==='stall';if(st)delete o.money;return(st?`金钱 约¥${Math.max(0,(40+S().cai*3)*k)} 起 `:'')+call('fmtFx',o)};
 const title=(s,u)=>s.id==='run'&&row(u)<2?'跑步':s.n;
 function acts(id,room){const s=S(),w=s.wk,u=w.used,wd=u<3,late_=row(u)===2,out=[],D_=due();if(D_&&D_.to===id)out.push({n:D_.go,big:D_,k:1,small:D_.t+' · 不占时间',lock:''});if(late())return out;
  const sub=k=>{const q=SUB[k];if(!P('subAvail')(q))return;const work=q.cat==='work',n=wd?2/AP[k]:1;let fx=wd?TUNE[k]?{...TUNE[k]}:scale(q.fx,n):work?full(q):{...q.fx};if(wd&&late_&&q.cat==='study')fx.health=(fx.health||0)-n;
   const lock=(NIGHT[k]&&!late_&&'晚上才行')||(DAY[k]&&late_&&DAY[k])||(k==='sketch'&&id==='gallery'&&late_&&'晚上闭馆')||call('subLocked',q)||(!wd&&work&&(w.work||0)>=2&&'每个周末最多打工两班')||'';out.push({n:title(q,u),id:k,fx,k:n,small:word(fx,n),lock,wd})};
  const loc=a=>{const need=a.job&&!wd?AP[a.job]:1,n=wd&&!a.counsel&&!a.pickup&&!a.give&&!a.meet?2:1,fx=scale(a.fx,n),lock=a.pickup&&!call('readyParcels').length?'还没有到件':a.counsel&&(s.money<150||!call('curableDebuffs').length)?'要 ¥150，而且身上有负面状态':a.job&&call('subLocked',SUB[a.job])||(a.job&&(w.work||0)>=2?'每个周末最多打工两班':'')||(w.slots-u<need?`要 ${need} 段时间`:'');
   out.push({n:a.n,a,fx,k:n,small:a.sub||word(fx)||'可能会遇到谁',lock,meet:!!a.meet,need,wd})};
  if(wd&&id==='dorm'){const a=LOC_ACTS.bedroom.find(q=>q.fx.thesis);out.push({n:a.n,a,fx:a.fx,k:1,small:word(a.fx),lock:'',wd})}
  if(wd||NEW[id]){HERE[id].forEach(sub);if(wd)(LOC_ACTS[id]||[]).filter(a=>!a.job&&!SAME.includes(a.n)).forEach(loc)}else(LOC_ACTS[room||id]||[]).forEach(loc);for(const x of out){const c=x.big||x.meet?0:times(keyOf(x));if(!c)continue;const f=less(x.fx,RATE[c]);if(!x.a?.job&&Object.keys(f).every(k=>f[k]===x.fx[k]))continue;x.r=RATE[c];x.small=(x.a?.sub||word(f,x.k*x.r))+' · '+TIMES[c]}
  if(D_)for(const x of out)if(!x.big)x.lock='先去：'+D_.t;return out}

 function pick(id,room,x,u){const s=S(),w=s.wk,X=window.XuSchedule,XP=window.XuProgression,q=x.id&&SUB[x.id],c=[];
  if(u<3&&X&&XP){for(const col of [0,2,4,1,3]){X.day({weekend:false,col,row:u,loc:id==='library'?'library':'elsewhere',sub:x.id||null,cat:q?q.cat:null});const e=XP.weekdayCandidate(s);if(e)return e;const d=EVENTS.find(v=>v.id==='xu_daily_timer');if(d&&P('eligible')(d))return d}X.day(null)}
  const luck=e=>Math.random()<(e.chance||.45);
  if(q){for(const e of call('pool','sub:'+x.id)){const only=[].concat(e.on).length===1;if((only||timely(e,u))&&(e.once!==false||luck(e)))c.push([(e.prio||1)*10,e])}
   for(const e of call('pool','cat:'+q.cat))if(fits(e,id,u)&&luck(e))c.push([e.prio||1,e])}
  {const k=keyAt(id,u);if(k)c.push([(k.prio||5)*10,k])}
  for(const e of EVENTS){const on=[].concat(e.on||[]);if(on.length&&on.every(t=>/^cat:/.test(t))&&(!q||!on.includes('cat:'+q.cat))&&P('eligible')(e)&&home(e)===id&&timely(e,u)&&!HERE[id].some(k=>on.includes('cat:'+SUB[k].cat))&&luck(e))c.push([e.prio||1,e])}
  if(!x.meet)for(const e of call('pool','rand'))if(fits(e,id,u)&&luck(e))c.push([.5,e]);
  for(const e of call('pool','enc')){if(e.who==='xu'||e.who&&!G.known(e.who)||!fits(e,id,u))continue;if(e.who&&w.where[e.who]===id)c.push([(e.prio||1)*10,e]);else if(home(e)===id&&Math.random()<.5)c.push([(e.prio||1)*.8,e])}
  const near=call('locEvents',room||id,id).filter(e=>timely(e,u)&&(u<3?e.who!=='xu':true));
  if(x.meet)near.forEach(e=>c.push([(e.who?10:0)+(e.prio||1),e]));else if(x.a&&Math.random()<(x.a.ev||.3)){const a=near.filter(e=>!e.who);if(a.length)c.push([.6,a[Math.floor(Math.random()*a.length)]])}
  c.sort((a,b)=>b[0]-a[0]+(Math.random()-.5)*.1);for(const [,e] of c)if(P('eligible')(e))return e;return null}

 async function act(id,room,x,spot){if(acting||!live()||x.lock)return;if(x.big)return bigGo(x.big);const g=gen(),s=S(),w=s.wk,u=w.used;acting=true;cur=id;close();B.sky=SKY[u];
  if(spot&&inside()===id){await perform(spot);if(g!==gen())return;want={water:'w_lib_fountain',shelf:'w_lib_card'}[spot.kind]||null}
  if(x.a&&!x.wd){P('WK={res:null}');const k=P('WK');k.loc=id;k.room=room||null;const n_=evN;meetKey=x.meet&&keyAt(id,u)||null;if(!x.meet&&!x.a.job){thin=x.r||1;bump(keyOf(x))}try{await call('doLocAct',id,room||id,x.a)}finally{meetKey=null;thin=1}if(g===gen()&&!s.ending&&evN===n_){const e=keyAt(id,u);if(e)await call('playEvent',e)}}
  else await mine(id,room,x,u);
  if(g!==gen())return;if(soft){await soft;soft=null;if(g!==gen())return}window.XuSchedule?.day(null);if(spot?.kind==='bed'&&late())nap=true;acting=false;endStage();step()}
 async function mine(id,room,x,u){const s=S(),w=s.wk,q=x.id&&SUB[x.id];if(!x.meet)bump(keyOf(x));w.used++;let fx={...x.fx};
  if(q&&q.cat==='work'&&u>=3){w.work=(w.work||0)+1;fx=call('weekendFx',q)}
  if(fx.money==='stall'){fx.money=0;for(let i=0;i<x.k;i++)fx.money+=call('stallMoney')}
  fx=less(fx,x.r||1);if(x.a?.counsel)call('cureDebuff');call('addFx',fx);if(x.a?.give)call('addItem',x.a.give);if(x.a?.pickup)call('pickupParcels');
  if(q&&u<3)for(let i=0;i<(AP[x.id]>1?1:2);i++)s.resume.items.push({id:x.id,row:u,col:i*2});
  w.log.push(`${NAMES[u]}：${LOCS[id].n} · ${x.n}`);call('logLine',`${NAMES[u]}：${LOCS[id].n} · ${x.n}（${call('fmtFx',fx)||'—'}）`);
  const e=pick(id,room,x,u);if(e)await call('playEvent',e);
  else if(x.meet){if(soft){await soft;soft=null}if(!G.isFast())await call('modal',`<h3>${LOCS[id].n}</h3><p>你四处看了看。今天好像没什么特别的事。<br>不过，空气很好。</p>`,[{t:'好吧',c:'grey'}]);call('addFx',{will:1})}}
 async function skip(){if(acting||!live())return;if(late())return goBed();{const d=due();if(d)return banner('先去：'+d.t)}close();const w=W(),u=w.used,fx=u<3?{will:4}:{will:2,health:3};acting=true;const g=gen(),i=await call('modal',`<h3>这一段歇着？</h3><p>「${NAMES[u]}」就这么过去，${call('fmtFx',fx)}。</p>`,[{t:'歇着',c:'orange'},{t:'再想想',c:'grey'}]);if(g!==gen())return;acting=false;if(i!==0)return;w.used++;call('addFx',fx);w.log.push(NAMES[u]+'：歇着');step()}

 let solo=null;const staged=()=>live()||!!solo,soloAt=(bg,at='')=>/浴室|厨房|楼梯|走廊/.test(at)?0:bg==='nightdorm'||/^宿舍( ·|$)/.test(at)?'dorm':/^宿舍楼下/.test(at)?'door':0;
 const SITTING=()=>({a:dt(86,166),b:dt(112,158),pose:DESK_});
 function soloOn(bg,at,k){const t=at||'',rm=k==='dorm'?'dorm':null,key=bg+'|'+t,sky=bg==='nightdorm'||/深夜|凌晨|零点|23:/.test(t)?'night':/七点|早|清晨/.test(t)?'am':/下午|傍晚/.test(t)?'pm':/夜|晚/.test(t)||bg==='dorm'?'eve':'am';
  if(solo&&solo.key===key)return;
  if(!solo){solo={on:B.on,sky:B.sky,room:B.room(),at:[...B.my.at],folk:B.folk,spots:B.spots,bits:B.bits,vw:B.info().VW>1100,day:map.classList.contains('day')};map.classList.add('day');stage.classList.add('solo');B.wide(true);if(!B.on)B.mode(true);B.folk=[];B.spots=[];tags()}
  const q=solo;q.key=key;q.ok=false;B.stageOff();if(B.room()!==rm)B.swap(rm);if(rm)trinkets([]);else B.bits=[];B.sky=sky;stage.classList.toggle('lights',/停电/.test(t));
  B.stageOn('dorm',{cut:1,alone:true,rain:/暴雨|下雨|雷雨|台风/.test(t),...(rm&&(bg==='nightdorm'||/选课之夜|23:/.test(t))?SITTING():{})});
  B.ready(rm,sky).then(()=>{if(solo===q&&q.key===key){q.ok=true;soloLay()}},()=>{})}                          // 图没到之前先用同一间宿舍的截图垫着
 function soloLay(){const on=!!solo&&solo.ok&&vn.classList.contains('on')&&!!B.scene();map.classList.toggle('under',on);vn.classList.toggle('on-map',on);if(on)B.wake()}
 function soloOff(){const q=solo;if(!q)return;solo=null;B.stageOff();stage.classList.remove('solo','lights');map.classList.remove('under');vn.classList.remove('on-map');if(B.room()!==q.room)B.swap(q.room,q.at);else{B.rise();B.my.at=[...q.at]}B.folk=q.folk;B.spots=q.spots;B.bits=q.bits;B.sky=q.sky;if(!q.on)B.mode(false);B.wide(q.vw);if(!q.day)map.classList.remove('day');tags();if(map.classList.contains('on'))call('drawMap');B.wake()}
 const cut=document.createElement('div');cut.id='day-cut';stage.append(cut);{const e=document.createElement('div');e.id='day-dark';map.append(e)}
 function endStage(){soloOff();mode=force??false;B.stageOff();stage.classList.remove('lights');map.classList.remove('under');vn.classList.remove('on-map');if(back){const b=back;back=null;B.swap(b.room,b.at);fill()}}
 const roomOf=(bg,at='')=>{if(bg==='night'&&/^宿舍 ·/.test(at))return'dorm';if(/食堂/.test(at)&&!/门口|门外|楼前/.test(at))return'canteen';if(outside(bg,at))return null;const p=place(bg,at);return p==='library'?p:p==='dorm'&&/^(m-)?(dorm|dormday|nightdorm|bedroom)$/.test(bg||'')&&/宿舍/.test(at)&&!/楼|走廊|浴室|厨房/.test(at)?'dorm':null},indoor=(bg,at)=>!!roomOf(bg,at),onMap=(bg,at)=>outside(bg,at)||indoor(bg,at);
 function onStage(bg,at){const id=where(bg,at)||cur||'dorm',desk=lead_==='xu'&&mode,rm=bg==null&&!at?inside():roomOf(bg,at),inn=!!rm;shift(rm);if(rm==='dorm')atHome=true;if(rm==='canteen'){drop();ate=null;if(lead_)B.bits=[...plates(talkSeat()),{meal:1,late:1,...dishAt(talkSeat())},{meal:1,late:1,...dishAt(talkSeat(),true)}]}const t=at||'',sky=/深夜|凌晨|零点|23:/.test(t)?'night':/夜|晚/.test(t)?'eve':/下午|傍晚/.test(t)?'pm':/七点|早|清晨/.test(t)?'am':null;
  stage.classList.toggle('lights',/停电/.test(t));if(sky)B.sky=bigOn&&late()?'night':sky;else if(live())B.sky=SKY[Math.max(0,W().used-(acting&&!bigOn?1:0))];
  if(B.stageOn(inn?rm:B.data.door[id]?id:'dorm',{rain:/暴雨|下雨|雷雨|台风/.test(t),alone:/深夜|凌晨|零点|23:/.test(at||''),...(rm==='library'&&desk?DESK():rm==='canteen'&&lead_?TABLE():bigOn&&rm==='dorm'?SITTING():bigOn&&id==='track'?{a:[1070,368],b:[1150,376],cut:1}:{})})){cut.classList.remove('go');void cut.offsetWidth;cut.classList.add('go')}}
 G.hook('setBg',o=>function(bg,at){o.apply(this,arguments);if(live()){soloOff();onMap(bg,at)?onStage(bg,at):B.stageOff()}else{const k=soloAt(bg,at);k?soloOn(bg,at,k):soloOff()}});
 G.hook('show',o=>function(id){if(solo&&id!=='scr-vn')soloOff();o.apply(this,arguments);if(solo)return soloLay();const on=id==='scr-vn'&&live()&&!!B.scene();map.classList.toggle('under',on);vn.classList.toggle('on-map',on);if(id!=='scr-map')close();if(on)B.wake()});
 G.hook('playEvent',o=>async function(e){const top_=playing();evN++;evGen=gen();if(live()&&!top_){mode=force??brief(e);const b=firstBg(e),g=gen();lead_=opening(e)?.who||null;if(!b)onStage(null,'');else if(onMap(b.bg,b.place))onStage(b.bg,b.place);lead_=null;if(mode&&B.scene()&&(!b||onMap(b.bg,b.place))){B.act=true;await enter_(e,g);if(g!==gen())return}}return o.apply(this,arguments)});
 G.hook('card',o=>function(h){const strip=live()&&!!B.scene();$('#card').classList.toggle('strip',strip);if(strip&&!map.classList.contains('on'))call('show','scr-vn');return o.apply(this,arguments)});
 G.hook('setNpc',o=>function(c){o.apply(this,arguments);if(c&&staged()&&B.scene())B.actor(c,true)});let lead_=null;
 const box=$('#vn-box'),flow=document.createElement('div'),lane=document.createElement('div');flow.id='vn-flow';flow.append(lane);box.before(flow);let last=null;
 const calm=matchMedia('(prefers-reduced-motion:reduce)'),glide=(e,k,t)=>{if(!calm.matches&&!G.isFast())e.animate(k,{duration:t,easing:'cubic-bezier(.2,.8,.3,1)'})};
 function hush(){last=null;wipe();lane.replaceChildren();box.classList.add('idle');box.classList.remove('same');box.style.minWidth=box.style.minHeight=''}
 function bubble(d){const e=document.createElement('div'),n=document.createElement('div'),t=document.createElement('div');e.className='bb'+(d.same?' same':'');e.dataset.side=d.side;e.dataset.who=d.who||'';if(d.hue)e.style.setProperty('--who',d.hue);n.className='bn '+d.ncls;n.textContent=d.name;t.className='bt '+d.tcls;t.textContent=d.text;e.append(n,t);return e}
 const soft_=c=>{const n=parseInt(c.slice(1),16);return`rgb(${[n>>16,n>>8&255,n&255].map(v=>Math.round(v*.5+255*.5)).join()})`},hue=w=>w==='nan'?'#ffdf6b':w&&CHARS[w]?soft_(CHARS[w].color||'#cfc4b3'):w==='sys'?'#cfe3f7':'#e9dfce';
 G.hook('say',o=>function(st){const w=st.who;box.style.setProperty('--who',hue(w));box.dataset.side=w==='nan'?'l':w&&CHARS[w]?'r':w&&w!=='sys'?'o':'n';if(staged()&&B.scene()&&w&&CHARS[w]||w==='nan')B.hop(w);return o.apply(this,arguments)});
 G.hook('typeOut',o=>function(el,text){if(el.id!=='vn-text')return o.apply(this,arguments);if(acted())return actLine(o,this,arguments,el,text);
  const nm=$('#vn-name'),d={side:box.dataset.side,name:nm.textContent,ncls:nm.className,tcls:el.className,text};d.same=!!last&&last.name===d.name&&last.side===d.side;
  lane.replaceChildren(...(last?[bubble(last)]:[]));
  d.who=line?.who;d.kind=kind(d.who);d.hue=hue(d.who);const first=!last||box.classList.contains('idle');last=d;box.dataset.k=d.kind;box.classList.remove('idle');box.classList.toggle('same',d.same);box.style.minWidth=box.style.minHeight=box.style.maxWidth='';el.textContent=text;el.scrollTop=0;box.style.minHeight=box.offsetHeight+'px';   // 先按整句定好高矮，再逐字显示，框不会一跳一跳
    if(first)glide(box,[{transform:'translateY(46px)',opacity:0},{transform:'none',opacity:1}],280);
  return o.apply(this,arguments)});
 let spot='';G.hook('setBg',o=>function(bg,at){const k=bg+'|'+(at||'');if(k!==spot){spot=k;hush()}return o.apply(this,arguments)});
 G.hook('resetUi',o=>function(){hush();spot='';return o.apply(this,arguments)});
 G.hook('playEvent',o=>function(){if(!playing())P('currentEventId=null');if(live()&&!playing()){hush();spot=''}return o.apply(this,arguments)});
 vn.addEventListener('click',e=>{if(live()&&!e.target.closest('button,a,input,[role="button"],#vn-box,#vn-choices,#dice-panel,#cg,#narr,#card'))call('vnAdvance')});          // 点画面哪儿都能继续

 const ui=document.createElement('div');ui.id='day-ui';ui.innerHTML='<div class="dy-l"><div class="dy-date"></div><div class="dy-top"></div></div><div class="dy-todo"></div><div class="dy-me"></div><div class="dy-foot"><button type="button" class="dy-b" data-d="over"><span class="tg"><kbd>3</kbd>校园地图</span></button><button type="button" class="dy-b w" data-d="rest"><span class="tg"><kbd>4</kbd><u>这一段歇着</u></span></button><p>点哪儿走到哪儿；走到跟前按空格（或点一下）就能进门、坐下、搭话。远的地方点左下角校园地图，骑车就到</p></div>';map.append(ui);
 const ban=document.createElement('div');ban.id='day-banner';map.append(ban);
 function banner(t){ban.textContent=t;ban.classList.remove('go');void ban.offsetWidth;ban.classList.add('go')}
 ui.addEventListener('click',e=>{const d=e.target.closest('[data-d]')?.dataset.d;if(!d||acting||call('overlayOpen'))return;e.target.closest('button').blur();if(d==='phone')call('openPhone');if(d==='bag')call('openBag');if(d==='rest')skip();if(d==='over')over()});
 const book=()=>(S().appt||[]).filter(a=>!a.done&&a.loop===S().loop&&a.wk===(S().wkCount||0)+(W().we?0:1));
 const MAINLINE=/_(intro|meet|stream|k\d)$/,keys=()=>EVENTS.filter(e=>MAINLINE.test(e.id)&&!/^xu_/.test(e.id)&&(e.prio||0)>=5&&P('eligible')(e));
 const keyAt=(id,u,K=keys())=>K.find(e=>home(e)===id&&timely(e,u)),opens=id=>acts(id).some(x=>!x.lock||x.big);
 const marks=(id,u,K=keys())=>{if(late())return false;if(keyAt(id,u,K)&&opens(id))return true;return K.some(e=>{const h=home(e);return timely(e,u)&&(!h||h!==id&&!opens(h))&&acts(id).some(x=>x.id&&!x.lock&&SUB[x.id].char&&[].concat(e.on).includes('sub:'+x.id))})};
 const later=()=>{const u=W().used,K=keys();for(let v=u+1;v<(u<3?3:6);v++)for(const e of K){const h=home(e);if(h&&LOCS[h]&&timely(e,v)&&!(h==='gallery'&&row(v)===2))return[h,v]}return null};
 function hud(){const s=S(),w=s.wk,c=CAL[s.turn-1];
  const seg=(n,i)=>{const [g,t]=n.split('·');return(i===0||i===3?`<em>${g}</em>`:'')+`<span class="${i<w.used?'x':i===w.used&&!late()?'c':''}"><u>${g}·</u>${t}${i<w.used?' ✓':''}</span>`};
  ui.querySelector('.dy-top').innerHTML=NAMES.slice(0,w.slots).map(seg).join('')+(late()?'<span class="n">夜里</span>':'');ui.querySelector('[data-d="rest"] u').textContent=late()?'回宿舍睡觉':'这一段歇着';
  ui.classList.toggle('new',s.loop===1&&s.turn===1);ui.classList.toggle('knows',(s.flags.walks||0)>=2);ui.querySelector('.dy-date').innerHTML=`<strong>${c[1]}${c[2]}</strong><small>第 ${call('roundNumber')}/${call('roundLimit')} 回合</small>`;
  me_()}
 function me_(){const s=S(),ic=(c,k,n,b)=>`<span class="${c}"><i class="ic" style="background-position:${-k*36}px 0"></i><b>${b}</b>${typeof b==='number'?`<s data-l="${b<(c[0]==='w'?25:30)?'bad':b<=35?'low':b<=60?'mid':'ok'}"><i style="width:${b}%"></i></s>`:''}<small>${n}</small></span>`,lv=x=>Math.max(0,Math.min(5,Math.ceil(x/20)));
  ui.querySelector('.dy-me').innerHTML=`<div class="st">${ic('m',0,'余额','¥'+s.money)}${ic('w'+(s.will<=35?' low':''),1+lv(s.will),'意志',s.will)}${ic('h'+(s.health<=35?' low':''),7+lv(s.health),'健康',s.health)}</div><button type="button" class="dy-b" data-d="phone"><span class="tg"><kbd>1</kbd>手机</span>${call('phoneBadgeAll')?'<i class="dot"></i>':''}</button><button type="button" class="dy-b" data-d="bag"><span class="tg"><kbd>2</kbd>背包</span></button>`;list()}
 G.hook('drawMap',o=>function(){const r=o.apply(this,arguments);if(!live())return r;const u=Math.min(W().used,W().slots-1),old=acting;
  for(const e of [...hot.children]){const id=e.classList.contains('stall')?'stall':e.dataset.loc;if(id==='market'&&!B.market||id==='stall'&&B.market){e.remove();continue}if(id==='stall')continue;
   e.onclick=()=>B.rooms[id]?goIn(id):open(id);e.setAttribute('role','button');const big_=due()?.to===id;if((big_||marks(id,u))&&!e.querySelector('.pa.q')){let p=e.querySelector('.ppl');if(!p){p=document.createElement('div');p.className='ppl';e.append(p)}p.insertAdjacentHTML('beforeend',`<span class="pa q">${big_?'！':'？'}</span>`)}}
  hud();if(!old&&done&&shown>=0&&W().used!==shown){acting=true;setTimeout(()=>{acting=false;step()})}return r});

 function close(){if(panel){panel.remove();panel=null}B.busy=B.still=false;B.wake()}
 function open(id,room){if(acting||!live()||call('overlayOpen'))return;if(late()&&due()?.to!==id)return shut();const L=LOCS[id],s=S(),w=s.wk;if(L.rooms&&w.used>=3)room=room||Object.keys(L.rooms)[0];else room=null;close();B.busy=true;
  const ppl=call('locPeople',id),A=acts(id,room),ap=w.we?book().filter(a=>a.loc===id):[];panel=document.createElement('div');panel.id='day-panel';
  panel.innerHTML=`<button type="button" class="x" aria-label="走开">×</button><h2>${L.n}<small>${late()?'深夜':NAMES[w.used]}</small></h2><p>${w.used<3?(L.desc.match(/[^。]*。|[^。]+$/g)||[]).filter(t=>!/周末/.test(t)).join(''):L.desc}</p>${ap.length?`<div class="ap">和${ap.map(a=>call('displayName',a.c)).join('、')}约好在这儿见。做哪件事都会先见到人。</div>`:''}
   ${ppl.length?`<div class="who">${ppl.map(c=>`<span><img src="${P('avSrc')(c)}" alt="">${call('displayName',c)}在这里${c!=='yun'&&G.known(c)?`<button type="button" data-g="${c}" ${call('canGift',c)?'':'disabled'}>${call('canGift',c)?'送礼':'已送'}</button>`:''}</span>`).join('')}</div>`:''}
   ${room?`<div class="tabs">${Object.entries(L.rooms).map(([k,n])=>`<button type="button" data-r="${k}" class="${k===room?'on':''}">${n}</button>`).join('')}</div>`:''}
   <div class="list">${A.map((x,i)=>{const m=x.meet&&ppl.find(c=>c!=='yun');return`<button type="button" data-i="${i}" class="${x.big?'big':''}" ${x.lock?'disabled':''}><em>${i+1}</em><b>${m?'去找'+call('displayName',m):x.n}</b><small>${x.lock?'✕ '+x.lock:x.small}</small></button>`}).join('')||'<div class="none">现在这里没什么可做的。</div>'}</div>
   <div class="ft">${L.shop||id==='market'&&w.stall?`<button type="button" class="dy-b" data-s="${L.shop||'stall'}">逛店（不花时间）</button>`:''}<span>做一件事，过一段时间</span></div>`;
  map.append(panel);
  panel.onclick=e=>{const t=e.target.closest('button');if(!t)return;if(t.classList.contains('x'))return close();if(t.dataset.i)return act(id,room,A[+t.dataset.i]);if(t.dataset.r)return open(id,t.dataset.r);if(t.dataset.s){close();return call('openShop',t.dataset.s)}
   if(t.dataset.g){close();acting=true;cur=id;const g=gen();call('giftAt',t.dataset.g).then(()=>{if(g!==gen())return;acting=false;endStage();idle()})}};
  B.wake()}
 function over(){if(acting||!live())return;close();B.busy=true;const w=W(),D=B.camp.door,pos=([x,y])=>`left:${x/25.6}%;top:${y/14.4}%`;panel=document.createElement('div');panel.id='day-over';const at=B.room()?D[B.room()]:B.my.at;
  panel.innerHTML=`<button type="button" class="x" aria-label="关上">×</button><h2>校园地图<small>点地名，骑共享单车过去，不花时间</small></h2><div class="pic"><img src="assets/map/${B.season()}over_${row(w.used)===2?'eve':'am'}.webp" alt=""><i style="${pos(at)}">你</i>${Object.keys(D).filter(id=>id!=='stall'&&B.pin(id)).map(id=>{const p=call('locPeople',id),q=B.pin(id).querySelector('.pa.q'),a=w.we&&book().some(v=>v.loc===id);return`<button type="button" data-t="${id}" class="${p.length||q||a?'hi':''}" style="${pos(D[id])}">${LOCS[id].n}${p.map(c=>`<img src="${P('avSrc')(c)}" alt="${call('displayName',c)}">`).join('')}${q?`<b>${q.textContent}</b>`:''}${a?'<b>约</b>':''}</button>`}).join('')}</div>`;
  map.append(panel);panel.onclick=e=>{const t=e.target.closest('button');if(!t)return;const id=t.dataset.t;close();if(id&&id!==inside())go_(id)}}
 addEventListener('keydown',e=>{if(!live()||call('overlayOpen')||!map.classList.contains('on'))return;if(next){if(['Space','Enter','KeyE','Escape'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)next()}return}if(panel){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close()}else if(/^[1-9]$/.test(e.key)&&panel.id!=='day-over'){const b=panel.querySelector(`.list button[data-i="${e.key-1}"]:not(:disabled)`);if(b){e.preventDefault();e.stopImmediatePropagation();b.click()}}}
  else if(e.key==='Tab'&&!acting){e.preventDefault();over()}else if(/^[1-4]$/.test(e.key)&&!acting&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();ui.querySelector(`[data-d=${['phone','bag','over','rest'][e.key-1]}]`).click()}},true);
 addEventListener('contextmenu',e=>{if(panel&&!call('overlayOpen')){e.preventDefault();e.stopImmediatePropagation();close()}},true);

 const HALL=B.rooms.library,at=(u,v,h=0)=>[HALL.ox+u-v,HALL.oy+(u+v)/2-h],inside=()=>B.room();
 HALL.stage=[at(262,66),at(304,30)];HALL.start=at(430,26);HALL.sun=[-.6,.5,.22,.42];HALL.bg={am:'#4a4560',pm:'#4d4058',eve:'#1d1a30',night:'#141226'};
 const SITS=HALL.seats;                                              // 九把朝着我们的椅子：从里到外三排，每排左中右
 const SPOTS=[
  ...[5,3,6].map(i=>({id:'@seat'+i,n:'空位',kind:'seat',seat:i,at:[SITS[i][0]+34,SITS[i][1]+13],tag:[SITS[i][0],SITS[i][1]-52],box:[SITS[i][0]-20,SITS[i][1]-46,SITS[i][0]+20,SITS[i][1]+16]})),
  {id:'@shelf',get n(){return PROP.name('prop_shelf')},kind:'shelf',at:at(44,196),tag:at(24,196,78),box:[at(24,300)[0],at(24,250,96)[1],at(24,120)[0],at(24,180,14)[1]],look:'lu',r:44},
  {id:'@water',get n(){return PROP.name('prop_water')},kind:'water',at:at(478,42),tag:at(481,10,74),box:[at(481,10)[0]-13,at(481,10,66)[1],at(481,10)[0]+13,at(481,10)[1]+8],look:'ru'},
  {id:'@board',get n(){return PROP.name('prop_board')},kind:'board',at:at(28,356),tag:at(3,372,102),box:[at(3,402)[0],at(3,372,100)[1],at(3,342)[0],at(3,372,44)[1]],look:'lu'},
  {id:'@out',get n(){return PROP.name('prop_out')},kind:'out',at:at(430,26),tag:at(430,0,118),box:[at(404,0)[0],at(430,0,92)[1],at(456,0)[0],at(430,0)[1]+10],look:'ru'}];
 const IN=[
  {img:'p_i0',seat:0,emo:'book',w:[1,1,1,1,1,0],say:['图书馆三楼靠窗的位置，离开很久的话请把东西带走。','今天找了两圈，空椅子上全是书。']},
  {img:'p_i1',seat:1,emo:'pen',w:[0,1,1,1,1,1],say:['开题季提醒：提交前记得检查题目、页眉年份和图注编号。','文件最好另存一份，别把唯一的版本覆盖了。']},
  {img:'p_i2',seat:4,emo:'zz',w:[1,1,0,0,1,1],say:['……Zzz。'],draft:1},
  {img:'p_i3',seat:8,emo:'sweat',w:[1,0,1,1,1,1],say:['又听人讲那个毕业答辩当天许愿重来的传说。','每到答辩季就有人提，有没有人知道最早是谁传的？']},
  {img:'p_i4',at:at(352,286),emo:'note',w:[0,1,1,1,0,1],say:['钟楼底下的老图书馆。周末人少，靠窗的位子终于不用抢了。']},
  {img:'p_i5',at:at(446,124),name:'图书管理员',emo:'',w:[1,1,1,1,1,1],desk:1,say:['借书还是还书？','找位子的话，牌子上写着“空位”的都能坐。'],draft:1}];
 const OUT=[
  {img:'p_o0',at:[1054,316],emo:'sweat',w:[1,1,1,1,1,1],say:['四百米跑道。看台的第三排，晚上能看到整个校园的灯。']},
  {img:'p_o1',at:[1262,706],emo:'note',w:[1,1,0,1,1,1],flip:true,say:['也许在美术馆，或者写生的时候。','……你问总在画画的那个学妹？我只见过她几次。'],draft:1},
  {img:'p_o2',at:[700,1158],emo:'heart',w:[1,1,1,1,1,1],say:['一楼是二食堂，二楼是体育馆。','打完球下楼吃饭，是\u6052\u6c38\u5927\u5b66最短的幸福路线。']},
  {img:'p_o3',at:[1578,1068],emo:'dots',w:[1,1,1,1,1,0],flip:true,say:['货架上堆满了纸箱，门口的小黑板写着今天的取件码。']},
  {img:'p_o4',at:[1846,1236],emo:'book',w:[1,1,0,1,1,0],say:['在学院办公室里，有人每天要盖一百个章。']},
  {img:'p_o5',at:[644,787],emo:'cup',w:[1,1,1,1,1,1],say:['收银台的阿姨记得每个人买过什么。']},
  {img:'p_o6',at:[1218,1172],emo:'q',w:[0,1,1,1,1,1],flip:true,say:['昨晚夜市收摊时捡到一本笔记本，封面没有名字。','失主可以说一下封面颜色，私信认领。']},
  {img:'p_o7',at:[556,1385],emo:'cup',w:[1,1,1,1,1,1],say:['“慢半拍”咖啡，学府路上的小店。','店主说：喝咖啡的时候，时间会慢半拍。']},
  {img:'p_o8',at:[2018,664],emo:'sweat',w:[0,0,1,0,0,1],say:['生物实验楼的走廊里永远有一股消毒水和豆芽的味道。']}];
 const TALK={xu:[1,3],jiang:[1,2,3],li:[1,2,4],duan:[0,1,3,4],jin:[1,4],fa:[0,1,2,3],yun:[1,3]};
 let back=null,pop=false,soft=null,said={},bubble_=null,follow=null;
 function fill(){const w=W();if(!w||!w.day){B.folk=[];B.spots=[];return tags()}const u=late()?6:Math.min(5,w.used),room=inside(),folk=[],spots=[];
  const add=(f,i,id)=>{const sit=f.seat!=null,p=sit?(room==='canteen'?CS:SITS)[f.seat]:f.at,q={...f,at:p,sit,emo:f.emo||null,carry:sit?null:f.dish};folk.push(q);if(f.mute)return;
   spots.push({id,n:f.name||(f.who?call('displayName',f.who):f.mate?'舍友':'同学'),kind:'man',man:q,body:[p[0],p[1]+(sit?7:0)],at:B.snap(...(f.low?[p[0]+40,p[1]+6]:sit&&room==='canteen'?front(f.seat):sit?[p[0]+34,p[1]+13]:f.desk?at(440,196):room==='canteen'&&!sit?[p[0]+(f.flip?-34:34),p[1]+8]:[p[0]+(f.flip?36:-36),p[1]+10])),tag:[p[0],p[1]-(sit?72:f.low?73:82)],r:sit?26:f.desk?34:30})};   // mute＝只站在那儿，话由窗口的菜单来说
  const cold=!room&&B.season()==='winter/';(room==='dorm'?MATES:room==='canteen'?EAT:room?IN:OUT).forEach((f,i)=>{if(cold&&G.LU[f.img+'w'])f={...f,img:f.img+'w'};if(f.w[u]&&!(f.out&&left_===now_()))add(newSay(f,i,room),i,'@f'+i)});if(!room&&party())PARTY.forEach(([x,y,img,flip,stick],i)=>add({img,at:B.snap(x,y),flip:!!flip,stick,mute:1,emo:i%4===1?'note':null},i));B.fire=party();
  if(!room&&!B.mateIn())spots.push({id:'@mate',n:'舍友',kind:'man',man:{mate:1,street:1,say:u%3===1&&words('s')||STREET[u]},get body(){return B.mate.at},get at(){return B.mate.at},get tag(){return[B.mate.at[0],B.mate.at[1]-86]},r:40});
  if(room==='dorm'){const taken=MATES.some(f=>f.low&&f.w[u]);spots.push(...HOME.map(q=>q.id==='@sofa'&&taken?{...q,tag:[q.tag[0],q.tag[1]+74]}:q));call('locPeople','dorm').forEach((c,k)=>add({who:c,at:dt(...[[108,92],[118,150],[104,224]][k%3]),flip:k%2===1},k,'@p'+c))}
  else if(room==='canteen'){spots.push(...MSPOT());const T_=new Set();for(const c of call('locPeople','canteen').filter(c=>(P('CHIBI')||{})[c])){const i=[REG[c],3,6,16,12,4].find(i=>i!=null&&!T_.has(i));if(i!=null){T_.add(i);add({who:c,seat:i,dish:1},9,'@p'+c)}}}
  else if(room){spots.push(...SPOTS);const here=call('locPeople','library'),day=w.used<3;let k=0;
   for(const c of here){if(c==='xu')continue;add({who:c,at:at(...[[196,60],[340,60],[330,120]][k%3]),flip:k%2===1},k,'@p'+c);k++}
   if(here.includes('xu')||day&&acts('library').some(x=>x.id==='xu_study'&&!x.lock))add({who:'xu',seat:2,emo:'book'},9,'@pxu');}
  B.mood={};if(!room)for(const id in B.camp.door)if(id!=='stall'&&!B.rooms[id])call('locPeople',id).filter(c=>(P('CHIBI')||{})[c]).forEach((c,i)=>{const [a,b]=B.camp.door[id],p=[a+(i%2?-1:1)*(46+26*(i>>1)),b+(i%2?-10:30)+4*i];if(call('pool','enc').some(e=>e.who===c&&fits(e,id,w.used)))B.mood[c]='!bang';spots.push({id:'@p'+c,n:call('displayName',c),kind:'man',loc:id,man:{who:c,at:p},body:p,at:B.snap(p[0]+(i%2?-34:34),p[1]+10),tag:[p[0],p[1]-82],r:24})});
  for(const q of spots)if(room&&q.id.startsWith('@p')&&q.man)q.man.emo=story(q.man.who)?'!bang':q.man.emo;
  B.folk=folk;if(room==='canteen'&&tray&&tray.pal)PALS();trinkets(spots);B.spots=spots;tags()}
 const story=c=>{const w=W();if(!w)return false;const id=inside()||null;if(id==='canteen')return w.we?call('locEvents',id,id).some(e=>e.who===c&&P('eligible')(e)):call('pool','enc').some(e=>e.who===c&&fits(e,id,w.used)&&P('eligible')(e));return w.we?inside()==='library'&&call('locEvents','library','library').some(e=>e.who===c&&P('eligible')(e)):call('pool','sub:xu_study').some(e=>e.who===c&&P('eligible')(e))};

 const over_=document.createElement('div');over_.id='day-live';over_.innerHTML='<div class="tags"></div><div class="arrow" aria-hidden="true"><b></b></div><div class="clk" aria-hidden="true"><i></i><i></i></div><div class="flo"></div>';map.append(over_);
 const tagBox=over_.querySelector('.tags'),arrow=over_.querySelector('.arrow'),clk=over_.querySelector('.clk'),flo=over_.querySelector('.flo');let tagged=[];
 function tags(){tagBox.replaceChildren();tagged=B.spots.map(q=>{const e=document.createElement('button');e.type='button';e.tabIndex=-1;e.className='tg '+q.kind;e.textContent=q.n;e.onclick=ev=>{ev.stopPropagation();if(!acting&&!B.covered())B.walkTo(...q.at,q.id)};tagBox.append(e);return[q,e]})}
 const px=(q,cam,f)=>[(q[0]-cam[0])*f,(q[1]-cam[1])*f];
 B.after=(cam,f)=>{if(ate&&!B.my.sit&&inside()==='canteen'&&!B.scene()){ate=null;B.bits=plates()}const near=B.info().near,sc=B.scene();over_.classList.toggle('mute',!!sc||acting||!!panel||!!bubble_);
  const m0=B.my.lie?.at||B.my.sit||B.my.at;for(const [q,e] of tagged){const sat=B.my.sit&&near===q.id,[x,y]=px(sat?[m0[0],m0[1]-80]:q.tag,cam,f),far=x<0||x>1600||y>900||y<102||x<(document.documentElement.classList.contains('sj')?530:400)&&y<low,on=near===q.id;e.classList.toggle('near',on);e.classList.toggle('far',far);if(far||(q.kind==='man'||q.kind==='bike')&&!on)continue;const tr=`translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-100%)`;if(e.tr!==tr)e.style.transform=e.tr=tr;const w=sat?'再做点什么':q.n;if(e.textContent!==w)e.textContent=w}
  const m=B.my.lie?.at||B.my.sit||B.my.at,head=px([m[0],m[1]-(B.my.lie?50:B.my.sit?78:84)],cam,f);clk.style.transform=`translate(${head[0]}px,${head[1]-30}px)`;flo.style.transform=`translate(${head[0]}px,${head[1]}px)`;
  if(bubble_){const [x,y]=px(bubble_.tag,cam,f),w=bubble_.el.offsetWidth/2,X=Math.max(w+20,Math.min(1580-w,x));bubble_.el.style.transform=`translate(${Math.round(X)}px,${Math.round(Math.max(150,y-14))}px) translate(-50%,-100%)`;bubble_.el.style.setProperty('--tail',Math.round(x-X)+'px')}
  if(panel&&panel.id==='day-menu'){const h=panel.offsetHeight,l=head[0]<900?head[0]+74:head[0]-74-panel.offsetWidth;panel.style.left=Math.round(Math.max(24,Math.min(1576-panel.offsetWidth,l)))+'px';panel.style.top=Math.round(Math.max(120,Math.min(876-h,head[1]-20)))+'px'}
  point(cam,f)};
 function point(cam,f){const go=follow&&live()&&!acting&&!panel&&!bubble_&&!B.scene()&&!B.my.sit?goal(follow):null;if(!go||inside()&&follow.to===inside()&&B.info().near===(follow.spot||(follow.to==='library'?'@seat5':''))){arrow.classList.remove('on');return}
  const [x,y]=px(go,cam,f),X=Math.max(70,Math.min(1530,x)),Y=Math.max(170,Math.min(790,y)),off=X!==x||Y!==y;arrow.classList.add('on');arrow.classList.toggle('drop',!off);const a=off?Math.atan2(y-450,x-800):Math.PI/2,b=off?6*Math.sin(performance.now()/180):0;arrow.style.transform=off?`translate(${X+Math.cos(a)*b}px,${Y+Math.sin(a)*b}px)`:`translate(${x}px,${y-8+5*Math.sin(performance.now()/220)}px)`;arrow.firstChild.style.transform=`rotate(${a}rad)`}
 function goal(t){const id=t.to;if(!id)return null;if(inside()){if(id!==inside()){const o=B.spots.find(v=>v.id==='@out');return o?[o.tag[0],o.tag[1]-24]:null}const q=B.spots.find(v=>v.id===(t.spot||'@seat5'));return q?[q.tag[0],q.tag[1]-22]:null}const d=B.camp.door[id];return d?[d[0],d[1]-128]:null}
 const wait=ms=>new Promise(r=>setTimeout(r,G.isFast()?60:ms));
 function floats(L){flo.replaceChildren(...L.map(([k,v],i)=>{const e=document.createElement('span');e.className=v>0?'up':'down';e.style.animationDelay=i*130+'ms';e.style.bottom=-i*32+'px';e.textContent=`${ATTR_N[k]||{money:'金钱',will:'意志',health:'健康',thesis:'毕设'}[k]||k} ${v>0?'+':'−'}${Math.abs(v)}`;return e}));if(L.length)soft=wait(750+L.length*130)}
 G.hook('addFx',o=>function(fx,...a){if(thin<1){fx=less(fx,thin);thin=1}return o.call(this,fx,...a)});
 G.hook('addFx',o=>function(fx){if(!pop)return o.apply(this,arguments);pop=false;const s=S(),a=KEEP.map(k=>s[k]),r=o.call(this,fx,true);floats(KEEP.map((k,i)=>[k,s[k]-a[i]]).filter(v=>v[1]));if(live()){ui.dataset.hush=1;me_()}return r});
 G.hook('playEvent',o=>async function(){if(soft){const g=gen();await soft;soft=null;if(g!==gen())return}return o.apply(this,arguments)});
 let want=null;G.hook('locEvents',o=>function(){const L=o.apply(this,arguments);if(!want)return L;const e=L.find(q=>q.id===want);return e&&!L.some(q=>q.who)?[e]:L});

 let next=null;
 function speak(tag,name,L){return new Promise(res=>{let i=0;const el=document.createElement('div');el.id='day-say';over_.append(el);bubble_={el,get tag(){return B.mate.rest===1e9&&name==='舍友'&&!inside()?[B.mate.at[0],B.mate.at[1]-86]:tag}};B.busy=B.still=true;const g=gen();
  next=()=>{if(g!==gen()||i>=L.length){el.remove();bubble_=null;next=null;B.busy=B.still=false;B.wake();res(g===gen());return}el.innerHTML='<b></b><p></p><em>▼</em>';const c_=L[i++],o_=c_&&c_.t!=null;el.firstChild.textContent=o_?c_.n:name;el.children[1].textContent=o_?c_.t:c_;el.animate([{opacity:0,scale:.92},{opacity:1,scale:1}],{duration:130});B.wake()};next()})}
 over_.addEventListener('click',e=>{if(next&&e.target.closest('#day-say'))next()});
 map.addEventListener('click',e=>{if(next&&!e.target.closest('#day-say')){e.stopPropagation();e.preventDefault();next()}},true);

 function menu(title,sub,opts){close();B.busy=B.still=true;panel=document.createElement('div');panel.id='day-menu';panel.innerHTML='<h3></h3><div class="list"></div>';panel.firstChild.textContent=title;if(sub){const q=document.createElement('small');q.textContent=sub;panel.firstChild.append(q)}
  opts.push({t:'算了',c:'no',fn:()=>0});opts.forEach((o,i)=>{const b=document.createElement('button');b.type='button';b.dataset.i=i;b.className=o.c||'';b.disabled=!!o.lock;b.innerHTML='<em></em><b></b><small></small>';b.children[0].textContent=i+1;b.children[1].textContent=o.t;b.children[2].textContent=o.lock?'✕ '+o.lock:o.small||'';if(!b.children[2].textContent)b.children[2].remove();b.onclick=e=>{e.stopPropagation();close();o.fn()};panel.lastChild.append(b)});map.append(panel);B.wake()}

 const face=q=>{const me=B.me;if(!q.look){if(q.body)me.right=q.body[0]>B.my.at[0];return}me.look='back';me.right=q.look==='ru'};
 const opt=(x,q,t)=>({t:t||x.n,small:x.small,lock:x.lock,fn:()=>act(inside()||'library',x.room||null,x,q)});
 B.onSpot=id=>{const q=B.spots.find(v=>v.id===id),L=q&&!acting&&!tray&&live()&&!call('overlayOpen')&&/^(bed|desk|keep|ward|bath|sofa|out|seat|shelf|eat|up)$/.test(q.kind)&&(q.kind!=='out'||inside()==='dorm')?PROP.say('pre_'+q.kind,'我'):[];if(!L.length)return openSpot(id);face(q);speak(q.tag,'我',L).then(ok=>{if(ok&&!acting)openSpot(id)})};
 const openSpot=id=>{const q=B.spots.find(v=>v.id===id);if(!q||acting||!live()||call('overlayOpen'))return;face(q);B.wake();if(q.kind==='bike')return over();const A=q.kind==='man'&&!q.man.who&&!q.man.mate||q.kind==='out'&&inside()!=='dorm'||q.kind==='pick'?[]:inside()==='dorm'?homeActs():inside()?acts(inside()):[],by=f=>A.filter(f);
  if(q.kind==='pick')return grab(q);if(inside()==='dorm'&&q.kind==='out')return leaveHome(A);if(inside()==='dorm'&&q.kind!=='man')return homeSpot(q,A);if(inside()==='canteen'&&q.kind!=='man'&&q.kind!=='out')return mealSpot(q,A);
  if(q.kind==='out')return goOut();
  if(q.kind==='seat')return menu('坐下来',`${NAMES[W().used]} · 过一段时间`,[...BO(A,q),...by(x=>x.id&&x.id!=='xu_study'||['自习','查资料推毕设'].includes(x.n)).map(x=>opt(x,q))]);
  if(q.kind==='shelf'){const L=by(x=>x.n==='在书架间闲逛');return menu(q.n,L.length?`${NAMES[W().used]} · 过一段时间`:PROP.text('lib_shelf'),L.map(x=>opt(x,q)))}
  if(q.kind==='water'){const L=by(x=>x.meet);return menu('三楼的饮水机',L.length?`${NAMES[W().used]} · 过一段时间`:'',[{t:'接一杯水喝',small:'不花时间',fn:()=>drink(q)},...L.map(x=>opt(x,q,'在旁边站一会儿'))])}
  if(q.kind==='board')return board(q);
  if(q.kind==='man')return chat(q,A)};
 function drink(q){const me=call('displayName','me')==='你'?S().pname||'我':'我';speak([B.my.at[0],B.my.at[1]-84],me,PROP.say('lib_water',me,me))}
 function board(q){const s=S(),ap=book().map(a=>`${call('displayName',a.c)}　${LOCS[a.loc].n}（周末）`),nm=Object.entries(MILESTONES).find(([t])=>+t>s.turn&&+t<=15),big_=BIGS.filter(left2);speak([q.tag[0]+30,q.tag[1]+10],q.n,[...(s.turn<=3?PROP.say('lib_board0',q.n):big_.length?big_.map(b=>b.t+'：'+b.w.replace('·','')+'，'+b.d+'。'):PROP.say('lib_board1',q.n)),...(nm?[`下一件大事：${CAL[nm[0]-1][1]}${CAL[nm[0]-1][2]}，${nm[1]}。`]:[]),...(ap.length?['我自己的约定：'+ap.join('；')]:[])])}
 function chat(q,A){const f=q.man,c=f.who,nm=q.n;if(f.street){const m=B.mate;m.moving=m.back=false;m.trail=[];m.rest=1e9;m.right=B.my.at[0]>m.at[0];const n=said[q.id]=(said[q.id]||0)+1;return speak(q.tag,nm,[f.say[(n-1)%f.say.length]]).then(()=>{m.rest=1600})}
  f.flip=B.my.at[0]>f.at[0];if(f.mate){const hi=()=>{const n=said[q.id]=(said[q.id]||0)+1;return speak(q.tag,nm,[f.say[(n-1)%f.say.length]])},x=A.find(v=>v.id==='chat'&&!v.lock);if(!x)return hi();return menu(nm,NAMES[W().used],[opt(x,{...q,seat:null}),{t:'打个招呼',small:'不花时间',fn:hi}])}
  if(!c)return speak(q.tag,nm,f.say);
  const x=A.find(v=>v.id==='xu_study')||A.find(v=>v.meet),L=[];if(q.loc)L.push({t:'看看这里能做什么',small:LOCS[q.loc].n,fn:()=>open(q.loc)});if(c==='xu'&&x&&x.id)L.push(opt(x,{...q,seat:null,near:1}));else if(x&&x.meet)L.push(opt(x,q,'坐下聊聊'));
  const T=TALK[c]||[];if(T.length)L.push({t:'打个招呼',small:'不花时间',fn:()=>{said[c]=(said[c]||0)+1;speak(q.tag,nm,[CHATTER[c][T[(said[c]-1)%T.length]].replace(/（指本周的查寝。）/,'')])}});
  if(c!=='yun'&&G.known(c))L.push({t:'送礼',lock:call('canGift',c)?'':'这回合送过了',fn:()=>{acting=true;cur=q.loc||inside()||'library';const g=gen();call('giftAt',c).then(()=>{if(g!==gen())return;acting=false;endStage();idle()})}});menu(nm,'',L)}
 async function perform(q){B.busy=B.still=true;if(inside()==='canteen'){if(q&&q.kind==='eat'){B.sit(CS[q.seat]);if(q.meal){ate={seat:q.seat,k:q.meal.k,pal:q.meal.pal};drop();if(ate.pal)PALS();B.bits=plates()}}else if(q&&q.kind==='up'){drop();black();B.my.gone=true}else drop()}else if(q&&q.seat!=null)B.sit(SITS[q.seat]);else if(q&&q.sit)B.sit(...q.sit);else if(q&&q.lie){B.lie({at:PILLOW});B.me.emo='!zz'}clk.classList.remove('go');void clk.offsetWidth;clk.classList.add('go');B.wake();await wait(1500);clk.classList.remove('go');B.me.emo=null;if(B.my.gone){B.my.gone=false;black()}if(ate&&B.my.sit){ate.k=3;B.bits=plates()}pop=true}

 function black(){cut.classList.remove('go');void cut.offsetWidth;cut.classList.add('go')}
 async function goIn(id){if(acting||!live()||call('overlayOpen')||inside())return;if(late()&&id!=='dorm')return shut();close();acting=true;const g=gen();stage.classList.add('dim');try{await B.ready(id)}catch(e){}await wait(170);if(g!==gen()){stage.classList.remove('dim');return}B.swap(id);acting=false;stage.classList.remove('dim');black();fill();hud();call('checkpointSave');onward()}
 async function goOut(){if(acting||!inside())return;const id=inside();if(id==='dorm')left_=now_();if(tray)drop();close();acting=true;const g=gen();stage.classList.add('dim');try{await B.ready(null)}catch(e){}await wait(170);stage.classList.remove('dim');if(g!==gen())return;B.swap(null,B.camp.door[id]);acting=false;black();fill();call('drawMap');call('checkpointSave');onward()}
 function shift(room){if((inside()||null)===(room||null))return;if(!back)back={room:inside(),at:[...B.my.at]};B.swap(room||null,room?null:B.camp.start);fill();black()}

 const RACKS=[[1386,638],[1322,1193],[604,1148],[1914,1255],[986,210],[447,809],[2066,663],[2360,743],[2246,1098],[1628,1070]],RK=1.25,BIKES=RACKS.flatMap(([x,y])=>[{bk:0,at:[x,y]},{bk:1,at:[x+21,y+11]}]);
 const far_=id=>{const d=B.camp.door[id];return!!inside()||!!d&&Math.hypot(d[0]-B.my.at[0],d[1]-B.my.at[1])>=240},go_=id=>far_(id)?ride(id):B.goTo(id);
 async function trip_(from,to,id){const el=document.createElement('div'),pin=B.pin(id),skip=()=>{quick=true;B.arrive()},key=e=>{if(!e.repeat){e.preventDefault();e.stopImmediatePropagation();skip()}};let quick=false;el.id='day-ride';map.append(el);el.onclick=e=>{e.stopPropagation();skip()};addEventListener('keydown',key,true);const g=gen();
  try{if(inside()){stage.classList.add('dim');try{await B.ready(null)}catch(e){}await wait(170);stage.classList.remove('dim');if(g!==gen())return el;B.swap(null,from);call('drawMap');fill();black()}
   pin?.classList.add('going');if(P('CFG').sound)GameAudio.sfx('bell',.55);if(!quick)await B.cycle(to)}catch(e){}finally{stage.classList.remove('dim');pin?.classList.remove('going');removeEventListener('keydown',key,true)}return el}
 async function ride(id){if(acting||!live()||call('overlayOpen'))return;const D=B.camp.door,to=D[id];if(!to||id===inside())return;if(late()&&id!=='dorm'&&due()?.to!==id)return shut();
  const from=inside()?[...D[inside()]]:[...B.my.at];if(inside()==='dorm')left_=now_();if(tray)drop();close();acting=true;B.busy=B.still=true;const g=gen(),rd=B.ready(null).catch(()=>0),el=calm.matches||G.isFast()?null:await trip_(from,to,id);await rd;
  if(g!==gen()){el?.remove();return}B.swap(null,to);acting=false;B.busy=B.still=false;fill();call('drawMap');call('checkpointSave');el?.remove();B.goTo(id)}

 function todo(){const s=S(),w=W(),u=w.used,L=[],nm=Object.entries(MILESTONES).find(([t])=>+t>s.turn&&+t<=15),lim=P('FIRST_YEAR'),B_=bigs().map(bigT),left=nm?lim.filter(t=>t>s.turn&&t<=+nm[0]).length:0;
  if(tray&&inside()==='canteen')L.push(EATING(follow&&follow.k==='eat'?follow.spot:'@eat'+OURS));
  if(late())return[...(due()?[bigT(due())]:[]),{k:'bed',t:'回宿舍睡觉',d:`夜深了。睡下就到${w.we?'下个回合':'周末'}`,to:'dorm',spot:'@bed'}];
  L.push(...B_);const pts=s.free>0&&{k:'attr',t:`${s.free} 个属性点没分配`,d:'点这里就能加'},kept=pts&&s.flags.kept===s.free;if(pts&&!kept)L.push(pts);L.push({k:'main',t:`毕业设计 ${s.thesis}%`,d:nm?`离“${nm[1]}”还有 ${left} 回合。去图书馆或自己书桌前推进`:'去图书馆或自己书桌前推进',to:'library',spot:'@seat5'});
  for(const e of [...hot.children]){const id=e.dataset.loc;if(id&&LOCS[id]&&marks(id,u)){L.push(id===inside()?{k:'who',t:`就在${LOCS[id].n}待一会儿`,d:'做什么都行，好像会遇到谁',to:id}:{k:'who',t:`去${LOCS[id].n}看看`,d:'好像会遇到谁',to:id});break}}
  if(!L.some(x=>x.k==='who')&&s.turn>=2&&!G.known('xu'))L.push({k:'who',t:'图书馆三楼，靠窗的位子',d:'也许会遇到谁',to:'library'});
  for(const a of book())L.push({k:'ap',t:`和${call('displayName',a.c)}有约`,d:`周末 · ${LOCS[a.loc].n}`,to:a.loc});
  if(call('readyParcels').length)L.push({k:'box',t:'去菜鸡驿站取快递',d:`${call('readyParcels').length} 个包裹到了`,to:'station'});
  if(!L.some(x=>x.k==='who'&&!x.t.startsWith('图书馆'))){const q=later();if(q)L.push({k:'who',t:`${row(q[1])===2?'晚上':'下午'}去${LOCS[q[0]].n}看看`,d:'好像会遇到谁',to:q[0],soon:1})}
  if(kept)L.splice(3,0,pts);return L.slice(0,4)}
 let low=240;
 function list(){const el=ui.querySelector('.dy-todo');if(!el||!W())return;requestAnimationFrame(()=>{const a=el.getBoundingClientRect(),b=map.getBoundingClientRect();if(a.height)low=(a.bottom-b.top)*900/b.height+30});const L=todo();news(L);if(follow&&!(follow=L.find(t=>t.t===follow.t||t.k===follow.k&&t.to===follow.to)))follow=null;
  el.innerHTML='<h4>手头的事</h4>';L.forEach(t=>{const b=document.createElement('button');b.type='button';b.className=t.k+(follow===t?' on':'');b.innerHTML='<i></i><b></b><small></small>';b.children[0].textContent={big:'！',main:'毕',who:'？',ap:'约',box:'件',bed:'睡',eat:'饭',attr:'点'}[t.k];b.children[1].textContent=t.t;b.children[2].textContent=t.d;b.onclick=e=>{e.stopPropagation();b.blur();if(acting||B.covered())return;if(t.soon)return banner('还没到时候：'+t.t);if(t.k==='attr'){close();return call('phoneGo','attr')}follow=t;list();lead(t)};el.append(b)})}
 let trip=null;const onward=()=>{const t=trip;if(!t||!live()||acting)return;if(inside()===t.to){trip=null;if(t.spot)lead(t)}else if(!inside())B.goTo(t.to)};
 addEventListener('pointerdown',e=>{if(!e.target.closest?.('.dy-todo,#day-ride'))trip=null},true);addEventListener('keydown',()=>{if(!$('#day-ride'))trip=null},true);
 function lead(t){trip=inside()===t.to?null:t;if(inside()){if(t.to===inside()){const q=B.spots.find(v=>v.id===(t.spot||'@seat5'));if(q)B.walkTo(...q.at,q.id)}else ride(t.to)}else go_(t.to);B.wake()}

 let line=null,past=null,idleN=0;
 const bars=document.createElement('div'),old=document.createElement('div');bars.id='act-bars';bars.innerHTML='<i></i><i></i>';old.id='act-old';$('#vn-bg').after(bars);box.before(old);
 const chibi=w=>w==='nan'||!!(w&&CHARS[w]&&(P('CHIBI')||{})[w]),acted=()=>mode&&live()&&vn.classList.contains('on')&&!!B.scene()&&vn.classList.contains('on-map');
 const KEY=new Set(['blush','flustered','hurt','sad','shy','nervous','surprised','annoyed','tense','lecture','smug','wink','exasperated']);
 const FEEL={blush:'heart',shy:'heart',flustered:'sweat',uneasy:'sweat',nervous:'sweat',awkward:'sweat',sheepish:'sweat',tense:'sweat',helpless:'dots',deadpan:'dots',hurt:'dots',sad:'dots',exasperated:'dots',surprised:'bang',lecture:'bang',annoyed:'mad',happy:'note',grin:'note',wink:'note'};
 function setMode(m){force=m==null?null:!!m;mode=!!m;dress();box.style.minWidth=box.style.minHeight='';lane.replaceChildren();old.replaceChildren();past=null;B.wake()}
 function dress(){const on=acted();B.act=mode&&live();stage.classList.toggle('act',on);if(!on)stage.classList.remove('pt')}
 G.hook('show',o=>function(){o.apply(this,arguments);dress()});
 G.hook('resetUi',o=>function(){const r=o.apply(this,arguments);wipe();dress();return r});
 function wipe(){old.replaceChildren();past=null;idleN=0;stage.classList.remove('pt')}
 G.hook('say',o=>function(st){line=st;return o.apply(this,arguments)});
 G.hook('choose',o=>function(){if(acted())stage.classList.remove('pt');return o.apply(this,arguments)});
 const kind=w=>chibi(w)?'head':!w||w==='sys'?'low':'mid';
 function actLine(o,self,a,el,text){const st=line||{},w=st.who,k=kind(w),nm=$('#vn-name'),face=st.face||'';
  if(k==='head'){idleN=0;if(last&&last.kind==='head'&&last.who!==w){old.replaceChildren(bubble(last));past={who:last.who,same:false}}else if(last&&last.kind==='head'||past&&past.who===w){old.replaceChildren();past=null}}
  else{idleN++;if(last&&last.kind==='head'){old.replaceChildren(bubble(last));past={who:last.who,same:false}}if(idleN>2)wipe()}
  const big=k==='head'&&w!=='nan'&&(KEY.has(face)||!!st.introduces);if(k==='head')stage.classList.toggle('pt',big);if(big)old.replaceChildren(),past=null;
  last={kind:k,who:w,side:'',name:nm.textContent,ncls:nm.className,tcls:el.className,text,same:false};box.dataset.k=k;box.classList.remove('idle','same');
  box.style.minWidth=box.style.minHeight=box.style.maxWidth='';el.textContent=text;if(k==='head'&&box.offsetHeight>190)box.style.maxWidth='620px';const bw=box.offsetWidth,bh=box.offsetHeight;box.style.minWidth=bw+'px';box.style.minHeight=bh+'px';stage.style.setProperty('--low',Math.max(140,k==='low'?bh+30:0)+'px');
  if(k==='head')B.feel(w,/^[…。]+$/.test(text)?'dots':FEEL[face]);else if(k==='low')react(text);
  put();if(!calm.matches&&!G.isFast())box.animate(k==='low'?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'scale(.62)'},{opacity:1,transform:'scale(1.05)',offset:.62},{opacity:1,transform:'none'}],{duration:190,easing:'ease-out'});
  B.wake();return o.apply(self,a)}
 function react(t){const c=B.scene()?.cast||[];if(!c.length||!/^(她|他)|^.{0,3}(徐辞|江彦回|李伊绵|宋缎|宋锦|叶乏莫|叶云安)/.test(t))return;const w=c[0][0];
  if(/低头|翻.{0,5}(书|页)|看书/.test(t)){B.turn(w,false);B.feel(w,'book')}else if(/转身|扭头|别过/.test(t))B.turn(w,false);
  if(/脸红|耳朵.{0,4}红/.test(t))B.feel(w,'heart');else if(/笑|嘴角/.test(t))B.feel(w,'note');else if(/沉默|没说话|没有说话|不说话/.test(t))B.feel(w,'dots');else if(/推.{0,5}眼镜|点.{0,2}头/.test(t)){const q=B.scene();if(q)B.hop(w)}}
 let cam_=[0,0],f_=3;
 function put(){if(!acted())return;const H=B.heads(),xs=Object.values(H).map(v=>v[0]),mid=(Math.min(...xs)+Math.max(...xs))/2,pt=stage.classList.contains('pt');
  const set=(el,w,up)=>{const h=H[w];if(!h||!el.offsetWidth)return;const [x,y]=px(h,cam_,f_),W_=el.offsetWidth,H_=el.offsetHeight,L=pt||h[0]<mid||xs.length<2,lay=L=>Math.round(Math.max(36,Math.min((pt?1050:1564)-W_,L?x+44-W_:x-44))),face=Object.keys(H).filter(q=>q!==w).map(q=>px(H[q],cam_,f_)),
    on=(l,t)=>face.filter(p=>p[0]+42>l&&p[0]-42<l+W_&&p[1]+92>t&&p[1]+4<t+H_);
   let l=lay(L),t=y-20-H_-up;if(on(l,t).length){const m=lay(!L);if(!on(m,t).length&&x-m>20&&m+W_-x>20)l=m;else t=Math.min(...on(l,t).map(p=>p[1]))-12-H_}t=Math.round(Math.max(up?-90:92,t));   // 不挡别人的脸：先换一边，不行就抬高
   for(const [k,v] of [['--bx',l+'px'],['--by',t+'px'],['--tail',Math.max(26,Math.min(W_-26,Math.round(x-l)))+'px']])if(el.style.getPropertyValue(k)!==v)el.style.setProperty(k,v)};
  if(last&&last.kind==='head')set(box,last.who,0);if(past)set(old,past.who,past.same&&last&&last.kind==='head'?box.offsetHeight+10:0);old.classList.toggle('same',!!(past&&past.same));{const n=box.dataset.k==='head'&&last?parseFloat(box.style.getPropertyValue('--by'))+box.offsetHeight+16:0,r=parseFloat(box.style.getPropertyValue('--bx'))+box.offsetWidth;stage.style.setProperty('--ct',Math.round(Math.max(332,r>1000?n:0))+'px')}
  const v=(e,k)=>parseFloat(e.style.getPropertyValue(k)),x0=v(box,'--bx'),y0=v(box,'--by'),x1=v(old,'--bx'),y1=v(old,'--by');old.classList.toggle('gone',!!past&&!past.same&&!!last&&last.kind==='head'&&x0<x1+old.offsetWidth&&x1<x0+box.offsetWidth&&y0<y1+old.offsetHeight&&y1<y0+box.offsetHeight)}
 {const a0=B.after;B.after=(cam,f)=>{a0(cam,f);cam_=cam;f_=f;put()}}
 function opening(e){let st=e.steps;if(typeof st==='function'){try{st=st(structuredClone(S()))}catch(x){return null}}const L=Array.isArray(st)?st.filter(Boolean):[],i=L.findIndex(q=>q.t==='say'&&q.who!=='nan'&&chibi(q.who));if(i>=0&&i<6)return{who:L[i].who,soon:true};
  const deep=i>=0?L[i].who:(JSON.stringify(L).match(/"t":"say","who":"(\w+)"/g)||[]).map(x=>x.match(/"(\w+)"$/)[1]).find(w=>w!=='nan'&&chibi(w));if(!deep)return null;
  return{who:deep,soon:L.filter(q=>q.t==='say').slice(0,2).some(q=>!q.who&&(q.text||'').includes(CHARS[deep].name))}}
 async function enter_(e,g){const c=opening(e);$('#vn-place').textContent='';call('show','scr-vn');if(c&&c.soon){const q=B.actor(c.who,true);if(q&&q.sit)B.feel(c.who,'book')}
  if(calm.matches||G.isFast())return;const t=performance.now();while(g===gen()&&!B.arrived()&&!G.isFast()&&performance.now()-t<2600)await new Promise(r=>setTimeout(r,40));if(g===gen())await new Promise(r=>setTimeout(r,120))}
 const DESK=()=>({a:[SITS[2][0]+42,SITS[2][1]+17],b:[...SITS[2]],seat:1});                      // 徐辞在老位子上：坐着说，主角站到桌边

 const fresh_=document.createElement('div');fresh_.id='day-new';stage.append(fresh_);let had=null;
 function news(L){const k=L.filter(t=>t.k==='ap'||t.k==='box'||t.k==='attr'||t.k==='who'&&t.t.startsWith('图书馆')),nm_=t=>t.k==='attr'?'attr':t.t,ids=k.map(nm_),add=had&&k.find(t=>!had.includes(nm_(t)));had=ids;if(!add)return;fresh_.innerHTML='<b>新的事</b><span></span>';fresh_.lastChild.textContent=add.t+'　'+add.d;fresh_.classList.remove('go');void fresh_.offsetWidth;fresh_.classList.add('go')}

 const DORM=B.rooms.dorm,dt=(u,v,h=0)=>[DORM.ox+u-v,DORM.oy+(u+v)/2-h],BEDSIDE=dt(66,130),PILLOW=dt(27,148,100),DESK_=dt(57,166),SOFA=dt(168,214);
 Object.assign(DORM,{stage:[dt(88,150),dt(126,114)],start:dt(24,278),hole:[dt(0,0,172),dt(200,0,172),dt(200,0),dt(200,304),dt(0,304),dt(0,304,172)],sun:[-.6,.5,.2,.4],up:34,ladder:[dt(57,131),dt(53,132,60)],bg:{am:'#a3d9c3',pm:'#bdd6b4',eve:'#4d5b52',night:'#25332e'}});
 const box2=(a,b,h0,h1)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1])-h1,Math.max(a[0],b[0]),Math.max(a[1],b[1])-h0];
 const onU=(u,v0,v1,h0,h1)=>(x,y)=>{const v=u-(x-DORM.ox),h=(u+v)/2-(y-DORM.oy);return v>=v0&&v<=v1&&h>=h0&&h<=h1},onV=(v,u0,u1,h0,h1)=>(x,y)=>{const u=v+(x-DORM.ox),h=(u+v)/2-(y-DORM.oy);return u>=u0&&u<=u1&&h>=h0&&h<=h1},or=(f,g)=>(x,y)=>f(x,y)||g(x,y);
 const HOME=[
  {id:'@bed',get n(){return PROP.name('prop_bed')},kind:'bed',at:BEDSIDE,tag:dt(50,184,120),box:[dt(50,236)[0],dt(50,180,160)[1],dt(50,124)[0],dt(50,180,92)[1]],hit:or(onU(50,122,238,89,172),onV(238,0,50,89,172)),look:'lu',r:30,lie:1},
  {id:'@desk',get n(){return PROP.name('prop_desk')},kind:'desk',at:dt(86,166),tag:dt(50,160,80),box:box2(dt(50,198),dt(50,126),0,84),hit:onU(50,140,200,0,88),look:'lu',r:30,sit:[DESK_,{back:true}]},
  {id:'@keep',get n(){return PROP.name('prop_keep')},kind:'keep',at:dt(92,40),tag:dt(89,10,56),box:box2(dt(57,16),dt(121,16),0,56),hit:onV(16,57,121,0,56),look:'ru',r:26},
  {id:'@ward',get n(){return PROP.name('prop_ward')},kind:'ward',at:dt(66,219),tag:dt(50,219,88),box:box2(dt(50,238),dt(50,200),0,88),hit:or(onU(50,200,238,0,88),onV(238,0,50,0,88)),look:'lu',r:26},
  {id:'@bath',get n(){return PROP.name('prop_bath')},kind:'bath',at:dt(157,32),tag:dt(158,0,100),box:[dt(134,0)[0],dt(158,0,92)[1],dt(182,0)[0],dt(158,0)[1]+12],hit:onV(0,134,182,-10,92),look:'ru',r:28},
  {id:'@chips',get n(){return PROP.name('prop_chips')},kind:'chips',at:dt(66,90),tag:dt(28,66,50),box:box2(dt(24,72),dt(33,60),26,42),look:'lu',r:22},
  {id:'@sofa',get n(){return PROP.name('prop_sofa')},kind:'sofa',at:dt(156,246),tag:dt(162,202,38),box:[dt(162,208)[0]-32,dt(162,208)[1]-34,dt(162,208)[0]+32,dt(162,208)[1]+12],r:26,sit:[SOFA,{low:true}]},
  {id:'@out',get n(){return PROP.name('prop_out')},kind:'out',at:dt(22,278),tag:dt(0,278,112),box:[dt(0,300)[0],dt(0,278,110)[1],dt(0,256)[0],dt(0,278)[1]+12],hit:onU(0,256,300,-10,109),look:'lu',r:28}];
 const MATES=[
  {img:'p_mate',anim:1,at:SOFA,low:true,emo:'note',w:[0,0,1,0,0,1,0],mate:1,draft:1,say:['半包薯片我放桌上了，你随便吃。','这一集看完就睡。……上一集我也是这么说的。','你那块板子上的便条，好像又多了几张。']},
  {img:'p_mate',anim:1,at:dt(112,84),flip:true,emo:'cup',w:[1,0,0,1,0,0,0],mate:1,out:1,draft:1,say:['早。热水还有，快去。','等我喝完这口，一块儿下楼。']},
  {img:'p_mate',anim:1,at:dt(66,60),emo:'pen',w:[0,0,0,0,0,0,1],mate:1,draft:1,say:['外卖满三十减十二，要不要一起凑？','我在改简历。改到第四版，觉得第一版最好。','晚上别熬太晚，灯我给你留着。']}];
 const STREET=[['我去东边那栋楼，你呢？'],['下午没课，我随便走走。','要不要给你带点吃的回去？'],[],['周末还起这么早？','我出来晒晒太阳，等会儿就回去躺着。'],['刚从湖边绕回来，风挺舒服的。'],[],[]];
 let left_='';const now_=()=>{const w=W();return[S().loop,S().turn,w&&w.used].join('|')};
 B.mateIn=()=>{const w=W();return!!w&&!!w.day&&(late()||w.used%3===2)};
 const STG=[[0,'还没动工','电脑合着，旁边放着一张开题报告。','再推一点，就能开始画草图了。'],[10,'草图','桌上摊着几张手绘草图，板上钉了两张。','接下来该把流程理清楚。'],[25,'流程图','方块和箭头连成了一张图，板上的便条越来越多。','再往后，就该让它真的跑起来了。'],[50,'系统能跑了','屏幕上是能点的页面，打印稿摞了一小叠。','最后剩下布展用的展板。'],[80,'展板做好了','展板立在书桌边上，右下角印着二维码。','只等答辩那天了。']];
 const stg=()=>STG.reduce((k,q,i)=>S().thesis>=q[0]?i:k,0);
 B.hide=n=>{const s=S();if(!s||B.room()!=='dorm')return false;if(/^(th|bd)\d$/.test(n))return+n[2]!==stg();if(n==='ex4')return stg()!==4;if(/^nt\d+$/.test(n))return+n.slice(2)>=Math.floor(s.thesis/4);if(n==='quilt_on')return!B.abed();if(n==='quilt_off')return B.abed();return false};
 function grown(){const f=S().flags,k=stg();if(f.thLook==null){f.thLook=k;return}if(k>f.thLook)flash('毕业设计',STG[k][1]+(inside()==='dorm'?'　看看书桌和板子':'　回宿舍书桌上看看'));f.thLook=k}

 const late=()=>{const w=W();return!!w&&(w.used===3&&!w.we||w.used>=w.slots)};let nap=false,atHome=false;
 const shut=()=>banner('太晚了，都关门了');
 async function wake(){const g=gen(),w=W();w.up=w.we?2:1;acting=true;close();const here=atHome;atHome=false;stage.classList.add('dim');try{await B.ready('dorm',SKY[w.used])}catch(e){}if(g!==gen())return;
  B.sky=null;call('drawMap');B.swap('dorm',BEDSIDE);fill();const play=!here&&!calm.matches&&!G.isFast();if(play)B.lie({at:PILLOW});B.busy=B.still=true;call('show','scr-map');stage.classList.remove('dim','lights');black();
  if(play){B.me.emo='!zz';await wait(1100);if(g!==gen())return;B.me.emo=null;B.lie({at:PILLOW,open:1});await wait(800);if(g!==gen())return}
  B.lie(null);B.stand(...BEDSIDE);B.busy=B.still=false;acting=false;first()}
 function first(){const s=S(),w=W();if(w.we||w.told)return;w.told=1;if(w.owe){w.log.push('上午：还了江彦回的人情');call('toast','上午帮江彦回跑腿，人情还上了')}if(w.slots>6&&!s.flags.ti40){s.flags.ti40=1;call('toast','体质满 40：从这回合起，周末多一段深夜','g')}}
 async function sleep(auto){if(acting&&!auto||!live()||!late())return;close();acting=true;atHome=false;const g=gen(),w=W();for(let b;b=due();){cur=b.to;if(!await playBig(b))return;acting=true;endStage();call('show','scr-map')}B.sky='night';if(inside()!=='dorm'){try{await B.ready('dorm','night')}catch(e){}if(g!==gen())return;B.swap('dorm',BEDSIDE);black()}fill();B.busy=B.still=true;
  B.lie({at:PILLOW,open:1});await wait(500);if(g!==gen())return;B.lie({at:PILLOW});B.me.emo='!zz';stage.classList.add('lights');await wait(1500);if(g!==gen())return;B.me.emo=null;
  if(w.used>=w.slots)return finish();await toWeekend();if(g!==gen())return;acting=false;step()}
 async function goBed(){if(acting||!live())return;close();if(inside()!=='dorm'){acting=true;const g=gen();stage.classList.add('dim');try{await B.ready('dorm')}catch(e){}await wait(170);stage.classList.remove('dim');if(g!==gen())return;B.swap('dorm',BEDSIDE);acting=false;black();fill();hud();call('checkpointSave')}const q=B.spots.find(v=>v.id==='@bed');B.walkTo(...q.at,q.id)}

 const homeActs=()=>W().used<3||late()?acts('dorm'):['bedroom','bath','kitchen'].flatMap(r=>acts('dorm',r).map(x=>({...x,room:r})));
 function homeSpot(q,A){const O=L=>A.filter(x=>L.includes(x.id)||L.includes(x.n)).map(x=>opt(x,q)),when=late()?'夜深了':`${NAMES[W().used]} · 过一段时间`;
  if(q.kind==='bed')return late()?menu(q.n,'夜深了',[{t:'睡下',small:W().we?'到下个回合':'到周末',fn:()=>sleep()}]):menu(q.n,when,O(['sleep','睡个午觉']).map(o=>row(W().used)===2?{...o,t:'早点睡'}:o));
  if(q.kind==='desk')return menu(q.n,late()?'夜深了':when,[...BO(A,q),...O(['在书桌前推毕设','demo','poster','forum','game','打游戏 / 看直播']),{t:'看看毕业设计',small:`${S().thesis}%　${STG[stg()][1]}`,fn:()=>speak([q.tag[0],q.tag[1]-6],'毕业设计 '+S().thesis+'%',PROP.say('dorm_desk'+stg(),'毕业设计 '+S().thesis+'%'))}]);
  if(q.kind==='sofa')return menu(q.n,late()?'夜深了':when,[...O(['drama','stretch']),{t:'坐一会儿',small:'不花时间',fn:()=>{if(MATES.some((f,i)=>f.low&&B.spots.some(v=>v.id==='@f'+i)))return speak(q.tag,'舍友',PROP.say('dorm_sofa','舍友'));B.sit(...q.sit)}}]);
  if(q.kind==='ward'){const L=O(['整理房间']);return menu(q.n,L.length?when:PROP.text('dorm_ward'),L)}
  if(q.kind==='bath'){const L=A.filter(x=>x.room==='bath').map(x=>opt(x,q));return menu('浴室',L.length?when:PROP.text('dorm_bath'),L)}
  if(q.kind==='chips')return speak(q.tag,'我',PROP.say('dorm_chips',q.n));
  if(q.kind==='keep')return shelf()}
 function leaveHome(A){const L=A.filter(x=>x.room==='kitchen');if(!L.length||late())return goOut();menu('出门',NAMES[W().used],[{t:'出宿舍楼',small:'去校园里走走',fn:goOut},...L.map(x=>opt(x,{kind:'cook'},'去公共厨房：'+x.n))])}
 const MESS=B.rooms.canteen,ct=(u,v,h=0)=>[MESS.ox+u-v,MESS.oy+(u+v)/2-h],CS=MESS.seats,MID=[101,191,281],SV=[118,226,334],SU=[150,276,402];
 Object.assign(MESS,{stage:[ct(62,191),ct(66,236)],start:ct(490,34),sun:[-.6,.5,.22,.42],bg:{am:'#4a4560',pm:'#4d4058',eve:'#1d1a30',night:'#141226'}});
 const seatU=i=>SU[(i%6)>>1]+20+(i%2)*44,seatV=i=>SV[i/6|0],OURS=8,PAL=9;                          // 每桌两把朝着我们的椅子；中间那桌留给主角和剧情
 const DISH=['豆浆配包子','糖醋里脊套餐','一碗汤面'],WINN=['早点窗口','家常菜窗口','面食窗口'],SAY=['包子刚出笼，拿的时候小心烫。','同学，吃点什么？','面要宽的还是细的？辣子自己加。'];
 const HOURS={am:[1,1,0],pm:[0,1,0],eve:[0,1,1],night:[0,0,0]},opened=()=>HOURS[B.sky||(W()&&!late()?SKY[Math.min(5,W().used)]:'night')];
 {const h=B.hide;B.hide=n=>{if(B.room()!=='canteen')return h(n);const m=/^(food|lid|shut)(\d)$/.exec(n);return m?!opened()[+m[2]]===(m[1]==='food'):false}}
 const EAT=[
  {img:'p_e0',win:0,at:ct(-16,86),flip:true,mute:1,w:[1,0,0,1,0,0]},{img:'p_e1',win:1,at:ct(-16,176),flip:true,mute:1,w:[1,1,1,1,1,1]},{img:'p_e2',win:2,at:ct(-16,266),flip:true,mute:1,w:[0,0,1,0,0,1]},
  {img:'p_e3',seat:0,dish:0,emo:'note',w:[1,0,0,1,0,0],draft:1,say:['我就是来喝豆浆的。','包子是顺便。……三个都是顺便。']},
  {img:'p_e4',seat:1,dish:0,emo:'dots',w:[1,0,1,0,0,1],draft:1,say:['这儿有人吗？','……哦，那是我自己的书包。']},
  {img:'p_e5',seat:5,dish:1,emo:'heart',w:[1,0,1,1,1,1],say:['二食堂糖醋里脊周末只有下午一点那一锅，有个学长每次排第一个。']},
  {img:'p_e6',seat:7,dish:1,emo:'sweat',w:[0,0,1,1,0,1],draft:1,say:['吃完上二楼打球。','……上次也是这么说的，吃完就回去睡了。']},
  {img:'p_e7',seat:10,dish:1,emo:'q',w:[1,1,1,0,1,1],draft:1,say:['番茄炒蛋，到底算番茄的菜，还是算蛋的菜？']},
  {img:'p_e8',seat:11,dish:1,emo:'cup',w:[0,0,1,1,0,0],draft:1,say:['今天的免费汤里捞到两片蛋花。','我拍照了。']},
  {img:'p_e9',seat:14,emo:'zz',w:[0,1,0,0,1,0],draft:1,say:['……就眯五分钟。']},
  {img:'p_e10',seat:15,dish:2,emo:'note',w:[0,0,1,0,0,1],draft:1,say:['这碗面我拌了四分钟。','现在吃，正好。']},
  {img:'p_e11',seat:13,dish:1,emo:'book',w:[1,0,0,1,1,0],draft:1,say:['边吃边背，记得牢。','……刚才那页背到哪儿了？']},
  {img:'p_e12',at:ct(92,180),emo:'dots',flip:true,w:[1,0,1,1,0,1],draft:1,say:['排这队的都是冲着肉来的。','不是快，是勺子大。']},
  {img:'p_e13',at:ct(130,186),emo:'q',w:[0,0,1,0,0,1],draft:1,say:['阿姨今天手稳，赶紧排。']},
  {img:'p_e14',at:ct(258,292),emo:'dots',dish:1,flip:true,w:[1,0,1,1,0,1],draft:1,say:['靠窗的位子又没了。','坐哪儿都一样香。……我安慰自己的。']}];
 const REG={jiang:12,duan:4,yun:16},FREE=[OURS,2,17];
 const front=i=>ct(seatU(i),seatV(i)-36),dishAt=(i,near)=>{const u=seatU(i),v=seatV(i)+(near?25:9),p=ct(u,v,28).map(Math.round),t=B.rooms.canteen.things.find(o=>o.name===`table${i/6|0}${(i%6)>>1}`);return{at:p,b:[[p[0],B.foot(t,p[0])+(near?2:1)]]}};
 const MSPOT=()=>{const o=opened(),L=[];for(const i of [0,1,2])if(o[i])L.push({id:'@win'+i,n:PROP.name('prop_win'+i),kind:'win',i,at:ct(60,MID[i]),tag:ct(4,MID[i],140),box:[ct(0,MID[i]+38)[0],ct(0,MID[i]-37,104)[1],ct(40,MID[i]-37)[0],ct(40,MID[i]+20)[1]],look:'lu',r:30});
  for(const i of tray&&tray.pal?[OURS]:FREE)L.push({id:'@eat'+i,n:tray?'坐这儿吃':'空位',kind:'eat',seat:i,at:B.snap(...front(i)),tag:(q=>[q[0]-6,q[1]+16])(dishAt(i).at),box:[CS[i][0]-20,CS[i][1]-46,CS[i][0]+20,CS[i][1]+12],r:26});
  L.push({id:'@up',get n(){return PROP.name('prop_up')},kind:'up',at:ct(56,20),tag:ct(56,0,132),talk:ct(56,0,70),box:[ct(24,0)[0],ct(24,0,96)[1],ct(88,0)[0],ct(88,0)[1]+6],look:'ru',r:30},
   {id:'@soup',get n(){return PROP.name('prop_soup')},kind:'soup',at:ct(142,50),tag:ct(134,18,72),box:box2(ct(108,32),ct(186,6),0,52),look:'ru',r:26},
   {id:'@menu',get n(){return PROP.name('prop_menu')},kind:'menu',at:ct(127,86),tag:ct(127,64,54),box:box2(ct(112,66),ct(142,62),0,48),look:'ru',r:20},
   {id:'@tv',get n(){return PROP.name('prop_tv')},kind:'tv',at:ct(206,34),tag:ct(133,4,122),talk:ct(140,4,64),box:box2(ct(108,5),ct(158,5),78,108),look:'ru',r:22},
   {id:'@out',get n(){return PROP.name('prop_out')},kind:'out',at:ct(490,30),tag:ct(490,0,118),box:[ct(462,0)[0],ct(490,0,92)[1],ct(518,0)[0],ct(490,0)[1]+12],look:'ru',r:30});return L};
 let tray=null,ate=null;                                              // 手里端着的：第几个窗口、算哪件事、是不是约了舍友
 const drop=()=>{if(!tray&&B.my.carry==null)return;tray=null;B.my.carry=null;if(follow&&follow.k==='eat')follow=null;if(W())hud()};
 function plates(away){const L=B.folk.filter(f=>f.sit&&f.seat!=null&&f.dish!=null&&!(away!=null&&(f.who===lead_||f.seat>>1===away>>1))).map(f=>({meal:f.dish,...dishAt(f.seat)}));if(ate&&B.my.sit)L.push({meal:ate.k,...dishAt(ate.seat)});if(ate&&B.my.sit&&ate.pal)L.push({meal:ate.k===3?3:1,...dishAt(PAL)});return L}
 function mealSpot(q,A){const when=`${NAMES[Math.min(5,W().used)]} · 过一段时间`,O=L=>A.filter(x=>L.includes(x.id)||L.includes(x.n)).map(x=>opt(x,q));
  const tk=q.talk||[q.tag[0],q.tag[1]+8];if(late())return speak(tk,q.n,PROP.say('mess_late',q.n));
  if(q.kind==='win'){const x=A.find(v=>v.n==='吃顿好的'),d=A.find(v=>v.id==='dinner'),aunt=q.i===2?'面食师傅':'打菜阿姨',say=()=>speak([q.tag[0]-14,q.tag[1]+44],aunt,PROP.say('mess_win'+q.i,aunt));if(tray)return speak([q.tag[0]-14,q.tag[1]+44],aunt,PROP.say('mess_full',aunt));
   return menu(q.n,'端到座位上吃，吃完才过一段时间',[x&&{t:DISH[q.i],small:x.small,lock:x.lock,fn:()=>take(q.i,x)},d&&{t:'约舍友一起吃',small:d.small,lock:d.lock,fn:()=>take(q.i,d,1)},{t:'跟'+(q.i===2?'师傅':'阿姨')+'说句话',small:'不花时间',fn:say}].filter(Boolean))}
  if(q.kind==='eat'){if(tray){const t=tray;return act('canteen',null,t.x,{...q,meal:t})}const m=A.find(v=>v.meet);return menu('空位','想吃饭先去左边窗口打',[m&&{...opt(m,q),t:'坐着看看今天有谁',small:'可能会遇到谁 · 过一段时间'},{t:'坐一会儿',small:'不花时间',fn:()=>B.sit(CS[q.seat])}].filter(Boolean))}
  if(q.kind==='up'){if(tray)return speak(tk,'我',PROP.say('mess_up',q.n));return menu('二楼·体育馆',when,[...BO(A,q),...O(['gym','badminton','club','健身房','打羽毛球'])])}
  if(q.kind==='soup')return speak(tk,'我',PROP.say('mess_soup',q.n));
  if(q.kind==='tv')return speak(tk,q.n,PROP.say('mess_tv',q.n));
  if(q.kind==='menu'){const o=opened();return speak(tk,q.n,['现在有：'+DISH.filter((d,i)=>o[i]).join('、')+'。',...PROP.say(row(W().used)===1?'mess_menu0':'mess_menu1',q.n)])}}
 const PALS=()=>{if(!B.folk.some(f=>f.mate))B.folk=[...B.folk,{img:'p_mate',anim:1,at:[...CS[PAL]],sit:true,emo:'note',mate:1}]};
 function take(i,x,pal){tray={k:i,x,pal:!!pal};B.my.carry=i;fill();const p=B.spots.find(q=>q.id==='@eat'+(pal?OURS:FREE.map(k=>[Math.hypot(CS[k][0]-B.my.at[0],CS[k][1]-B.my.at[1]),k]).sort((a,b)=>a[0]-b[0])[0][1]));follow=EATING(p.id);hud();flash('打好了',pal?'舍友先去占好座了，在中间那桌':'找个空位坐下来吃')}
 const EATING=spot=>({k:'eat',t:tray.pal?'端着饭，去舍友占好的座':'端着饭，找个空位坐下',d:tray.pal?'中间那桌，两份都在你手上':'哪张空椅子都行',to:'canteen',spot})
 const talkSeat=()=>lead_==='jiang'?REG.jiang:OURS,TABLE=()=>{const i=talkSeat();return{a:B.snap(...ct(seatU(i),seatV(i)+66)),b:[...CS[i]],seat:1,pose:ct(seatU(i),seatV(i)+43),table:CS.slice(i-i%2,i-i%2+2)}};

 const BIGS=[
  {e:'course',turn:7,u:-1,to:'dorm',spot:'@desk',w:'平时·深夜',t:'选课之夜',d:'零点，在自己书桌前抢课',go:'打开教务系统',b:'快到零点了，先去抢课'},
  {e:'jobfair',turn:8,u:1,to:'canteen',spot:'@up',w:'平时·下午',t:'秋招双选会',d:'食堂二楼，体育馆',go:'进双选会',b:'下午有秋招双选会'},
  {e:'midterm',turn:11,u:0,to:'edu',w:'平时·上午',t:'期中考试',d:'学院楼，A204',go:'进考场',b:'上午有期中考试'},
  {e:'double11',turn:12,u:-1,to:'dorm',spot:'@desk',w:'平时·深夜',t:'双十一',d:'零点前，在自己书桌前',go:'打开购物车',b:'快到零点了，购物车还开着'},
  {e:'newyear',turn:14,u:-2,to:'track',w:'周末·深夜',t:'跨年夜',d:'操场上，等着倒数',go:'去人群里一起倒数',b:'跨年夜，操场上全是人'},
  {e:'final',turn:15,u:0,to:'library',spot:'@seat5',w:'平时·上午',t:'期末考试',d:'图书馆，考前再过一遍',go:'再过一遍，然后去考试',b:'上午有期末考试'},
  {e:'first_defense',turn:15,u:1,to:'edu',w:'平时·下午',t:'课程设计答辩',d:'学院楼',go:'进去答辩',b:'下午要课程设计答辩'}];
 const evOf=b=>EVENTS.find(v=>v.id===b.e),left2=b=>S().turn===b.turn&&!!evOf(b)&&P('eligible')(evOf(b)),bigs=()=>live()?BIGS.filter(left2):[];
 const clockNo=()=>{const w=W();return late()?w.we?9:3:w.we?4:w.used},due=()=>live()?bigs().find(b=>clockNo()>=(b.u>=0?b.u:b.u===-1?3:9))||null:null;     // 现在轮到哪件；没去就一直等着，不会错过
 const bigT=b=>({k:'big',t:b.t,d:(due()===b?'':b.w.replace('·','')+'，')+b.d,to:b.to,spot:b.spot});
 async function playBig(b){const g=gen();bigOn=true;try{await call('playEvent',evOf(b))}finally{if(g===gen())bigOn=false}if(g!==gen())return false;W().log.push(b.w+'：'+b.t);return true}
 async function bigGo(b){if(acting||!live())return;acting=true;cur=b.to;close();drop();if(!await playBig(b))return;acting=false;endStage();step()}
 G.hook('pool',o=>function(t){const L=o.apply(this,arguments);return t==='start'&&live()&&!S()._hospitalTurn?L.filter(e=>!BIGS.some(b=>b.e===e.id&&b.turn===S().turn)):L});
 const BO=(A,q)=>A.filter(x=>x.big).map(x=>({...opt(x,q),c:'big'}));
 const PARTY=[[1062,306,'p_y0',0,'#8fe3ff'],[998,314,'p_y1',1],[1152,308,'p_y2',0,'#ffd86b'],[964,296,'p_y3'],[1190,284,'p_y4',1,'#ff9db0'],[1110,322,'p_y5',1],[936,268,'p_y6',0,'#b5f0a8'],[1226,310,'p_y7'],[1032,350,'p_y8',0,'#ffd86b'],[1196,344,'p_y9',1],[972,344,'p_y10',1,'#8fe3ff']];
 const party=()=>{const w=W();return!!w&&!!w.day&&S().turn===14&&!!w.we&&late()};

 const TALKS={
  7:{o0:['军训的口号，比我的闹钟早半小时。'],o3:['开学头一周，驿站排的队比食堂还长。'],o6:[0,'有人在论坛整理恒永七大怪谈。','四楼回声、零点图书馆、第十三圈……还差几个，欢迎补充。'],i4:['刚才有新生问我，哪个位子能坐。'],m:['选课那晚你喊我一声。','上学期我睡过头，剩下的全是早八。'],s:['路上全是拖着箱子的新生。']},
  8:{o2:['楼上体育馆今天办双选会。','楼上挤简历，楼下挤人。'],o4:['简历打印店排到门外了。'],o6:[0,'有人在论坛整理恒永七大怪谈。','四楼回声、零点图书馆、第十三圈……还差几个，欢迎补充。'],m:['听说双选会发帆布袋。','我去就是为了那个袋子。'],s:['我这件衬衫像不像去面试的？','……借的。']},
  9:{o1:['叶子一黄，来写生的人就把长椅占满了。'],o7:['国庆人都走了。','这几天，时间真的慢了半拍。'],o0:['天凉下来，跑步的人反而多了。'],i4:['假期里的图书馆，想坐哪儿坐哪儿。'],m:['票没抢到。','那就在宿舍过节，也挺好。'],s:['踩落叶的声音挺解压的，你试试。']},
  10:{o1:['叶子一黄，来写生的人就把长椅占满了。'],o6:[0,'四楼走廊晚上有回声，慢半拍的那种。','有人遇到过吗？'],o0:['天凉下来，跑步的人反而多了。'],i4:['窗外那棵树整个黄了。','靠窗的位子又抢不到了。'],m:['被子该换厚的了。','我说我自己。……你也换。'],s:['踩落叶的声音挺解压的，你试试。']},
  11:{o4:['期中在A204。','我昨天去踩过点了，门锁着。'],o3:['双十一还没到，架子已经满了。'],i1:['期中那张卷子，听说第三大题每年都换。'],o6:[0,'四楼走廊晚上有回声，慢半拍的那种。','有人遇到过吗？'],m:['考完一起去吃顿好的。','考好了算庆祝，没考好算安慰。'],s:['风大，拉链拉上。']},
  12:{o4:[0,'答辩材料请于截止日前提交。','另：老师的伞又被吹翻了，请捡到的同学送回行政楼。'],o3:['驿站在门口又加了一排架子。','还是不够放。'],o5:['天一冷，关东煮前面就开始排队。'],i4:['窗外的叶子快掉完了。'],m:['购物车我清空了三遍。','又加回来三遍。'],s:['风大，拉链拉上。']},
  13:{o0:['这么冷，跑道上就剩两个人。','另一个是抄近路的。'],o7:['热拿铁第二杯半价。','就差一个喝第二杯的人。'],i4:[0,'图书馆拾到 U 盘一枚，标签写着“毕设·最终版·真的最终版”。'],o1:['毕业展要到明年六月。','已经有人来量墙了。'],m:['空调遥控器在我这儿。','冷了跟我说。'],s:['手揣兜里走，暖和。']},
  14:{o0:['跨年那天晚上，这儿全是人。','想占好位置得早点来。'],o7:['热拿铁第二杯半价。','就差一个喝第二杯的人。'],i4:[0,'图书馆拾到 U 盘一枚，标签写着“毕设·最终版·真的最终版”。'],o5:['天一冷，关东煮前面就开始排队。'],m:['跨年大家都说去操场。','不想挤的话，窗户这边也看得到烟花。'],s:['手揣兜里走，暖和。']},
  15:{o4:['期末这几天，学院楼的灯关得最晚。'],o2:['考完这门就放假。','第一顿吃什么我都想好了。'],o5:['阿姨给买咖啡的都多塞一包糖。'],i4:['复习资料我有三份。','一份都没看完。'],i3:['我从早上七点坐到现在。','看了两页。'],m:['这学期最认真的一次，就是今天。'],s:['考完给我发个消息。','不用说考得怎样，说考完了就行。']}};
 const words=k=>{const L=(TALKS[S().turn]||{})[k];return L&&L.filter(Boolean)},newSay=(f,i,room)=>{const L=words((room==='dorm'?i===1?'-':'m':room==='library'?'i'+i:room?'-':'o'+i));return L?{...f,say:L}:f};

 const KINDS=[['栀子花','宿舍楼下那几棵，开得最凶。',['dorm','flower']],['蝉蜕','完整的一只，爪子还抓着树皮。',['track','lake']],['小石子','湖边捡的，湿的时候更好看。',['lake']],['羽毛','不知道哪只鸽子掉的。',['library','market']],['四叶草','数了三遍，真的是四片。',['track','gallery']],['玻璃弹珠','里面有一小团火。',['canteen','dorm']],['汽水瓶盖','再来一瓶……才怪。',['store','cafe']],['羽毛球','毛掉了两根，还能打。',['canteen']],['旧校徽','别针锈了，字还看得清。',['edu','library']],['塑料戒指','夜市五块钱三个的那种。',['market','cafe']]];
 KINDS.forEach((q,k)=>{Object.defineProperty(q,0,{get:()=>PROP.name('find_'+k)});Object.defineProperty(q,1,{get:()=>PROP.text('find_'+k)})});       // 名字和说明在 props.js
 function strew(){const s=S(),w=W(),n=w.we?2:1;if(w.fd===n||B.room())return;w.fd=n;let z=0;for(const c of `${s.runId}|${s.loop}|${s.turn}|${n}`)z=(Math.imul(z,31)+c.charCodeAt(0))>>>0;const rnd=()=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return z/4294967296},D=B.camp.door,F=s.flags.finds||{},out=[],
   AV=[...OUT.flatMap(f=>[f.at,[f.at[0]+(f.flip?36:-36),f.at[1]+10]]),...Object.values(D).flatMap(([a,b])=>[0,1,2,3].flatMap(i=>{const p=[a+(i%2?-1:1)*(46+26*(i>>1)),b+(i%2?-10:30)+4*i];return[p,[p[0]+(i%2?-34:34),p[1]+10]]}))];
  for(let t=0;t<400&&out.length<3;t++){const k=Math.floor(rnd()*KINDS.length),P_=s.turn>8&&k<2?[]:KINDS[k][2],d=D[P_[Math.floor(rnd()*P_.length)]],x=d&&d[0]+(rnd()<.5?-1:1)*(62+rnd()*130),y=d&&d[1]-40+rnd()*130;if(!d||out.some(q=>q.k===k)||F[k]&&t<200)continue;const p=B.snap(x,y).map(Math.round);if(!B.ok(...p))continue;
   if(Math.hypot(p[0]-x,p[1]-y)>10||B.hid(...p)||out.some(q=>Math.hypot(q.at[0]-p[0],q.at[1]-p[1])<140)||Object.values(D).some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<54)||AV.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<32)||RACKS.some(q=>Math.hypot(q[0]+10-p[0],q[1]+5-p[1])<78)||!B.route([...B.camp.start],p))continue;out.push({k,at:p})}
  w.finds=out}
 function trinkets(spots){const s=S(),w=W();if(!B.room()){strew();const L=(w.finds||[]).map((f,i)=>({...f,i})).filter(f=>!f.got);for(const f of L)spots.push({id:'@g'+f.i,n:'捡起来',kind:'pick',i:f.i,at:f.at,tag:[f.at[0],f.at[1]-20],box:[f.at[0]-13,f.at[1]-19,f.at[0]+13,f.at[1]+5],r:22});B.bits=[...L.map(f=>({k:f.k,at:f.at})),...BIKES];RACKS.forEach(([x,y],i)=>spots.push({id:'@b'+i,n:'扫码骑车',kind:'bike',at:B.snap(x-26,y+22),tag:[x+8,y-40],box:[x-26,y-36,x+46,y+16],r:34}))}
  else B.bits=B.room()==='dorm'?KINDS.map((q,k)=>k).filter(k=>(s.flags.finds||{})[k]).map(k=>{const p=dt(67.5+k%4*14.4,11,[40,21,3.5][k>>2]);return{k,at:p.map(Math.round),shelf:1,b:[[p[0],DORM.oy+(p[0]-DORM.ox+32)/2+1+(k>>2)*.1]]}}):B.room()==='canteen'?plates():[]}
 function grab(q){const f=W().finds[q.i];if(!f||f.got)return;f.got=1;const F=S().flags.finds=S().flags.finds||{},[n,d]=KINDS[f.k],first=!F[f.k];F[f.k]=(F[f.k]||0)+1;call('addFx',{will:1},true);floats([['will',1]]);soft=null;flash(first?'新收藏':'又一个',n+'　'+d);fill();hud();call('checkpointSave')}
 function shelf(){const F=S().flags.finds||{},n=KINDS.filter((q,k)=>F[k]).length;close();B.busy=B.still=true;panel=document.createElement('div');panel.id='day-keep';panel.innerHTML=`<button type="button" class="x" aria-label="关上">×</button><h3>${PROP.name('prop_keep')}<small>捡回来的小东西 ${n}/${KINDS.length}</small></h3><div class="grid"></div><p></p>`;
  const G_=panel.querySelector('.grid'),say=panel.querySelector('p');say.textContent=PROP.text(n?'dorm_keep1':'dorm_keep0');KINDS.forEach(([a,d],k)=>{const b=document.createElement('button');b.type='button';b.disabled=!F[k];b.innerHTML='<i></i><b></b>';b.firstChild.style.backgroundPosition=-k*48+'px 0';b.lastChild.textContent=F[k]?a+(F[k]>1?' ×'+F[k]:''):'？';b.onclick=()=>{say.textContent=a+'：'+d;for(const e of G_.children)e.classList.toggle('on',e===b)};G_.append(b)});
  panel.querySelector('.x').onclick=e=>{e.stopPropagation();close()};map.append(panel);B.wake()}
 const note_=document.createElement('div');note_.id='day-note';note_.innerHTML='<b></b><span></span>';map.append(note_);
 function flash(t,d){note_.firstChild.textContent=t;note_.lastChild.textContent=d;note_.classList.remove('go');void note_.offsetWidth;note_.classList.add('go')}

 G.hook('playTurn',o=>function(resume){soloOff();const s=S();if(s){const old=resume&&s.resume?.at==='weekend'&&s.wk&&!s.wk.day,on=inSample(s)&&!old&&s.hospitalSkipTurn!==s.turn;
   if(on){enter();if(!(resume&&s.resume?.at==='mapday'&&live()))freshDay()}else{if(live())s.wk=null;leave()}}return o.apply(this,arguments)});
 G.hook('schedule',o=>function(){const a=arguments,self=this;if(live())return run();if(!wasDay)return o.apply(self,a);wasDay=false;const g=gen();
  return call('modal','<h3>第一周目过完了</h3><p>地图玩法先铺到这里。从第二周目起，还是原来填日程表的玩法。<br>可以接着玩，也可以回标题。</p>',[{t:'接着玩原来的',c:'orange'},{t:'回标题',c:'grey'}]).then(i=>{if(g!==gen())return new Promise(()=>{});if(i===1){call('toTitle');return new Promise(()=>{})}return o.apply(self,a)})});
 for(const f of ['resolvePlan','activityEvents','weekend'])G.hook(f,o=>function(p){return p&&p.mapday?Promise.resolve():o.apply(this,arguments)});
 G.hook('endWeekend',o=>function(force){if(!live())return o.apply(this,arguments);return force?Promise.resolve():skip()});
 G.hook('checkpointSave',o=>function(){if(!live())return o.apply(this,arguments);return!acting&&S().resume?.at==='mapday'&&(map.classList.contains('on')||$('#scr-shop').classList.contains('on'))?call('save','auto'):false});
 G.hook('save',o=>function(){const s=S();if(live()&&!acting&&s.resume?.at==='mapday'){s.resume.pos=B.my.at.map(Math.round);s.resume.room=inside()}return o.apply(this,arguments)});
 G.hook('migrate',o=>function(d){const w=d&&d.resume?.at==='mapday'&&d.wk&&d.wk.day?d.wk:null,r=o.apply(this,arguments);if(w)(r||d).wk=w;return r});     // 读档时把这一天过到哪儿留住
 G.hook('slotLabel',o=>function(r){const t=o.apply(this,arguments);return r&&r.d?.resume?.at==='mapday'?t.replace('回合开始',NAMES[r.d.wk?.used]||'回合开始'):t});
 G.hook('resetUi',o=>function(){acting=bigOn=false;B.fire=false;done=null;cur=null;tidy();return o.apply(this,arguments)});
 let phoneJob=false;const asDay=(id,f)=>{const w=W(),q=SUB[id];if(!live()||w.used>=3||!q)return f();const n=w.work;q.ap=1;w.work=0;phoneJob=true;try{return f()}finally{phoneJob=false;q.ap=AP[id];w.work=n}};
 G.hook('logLine',o=>function(t){return o.call(this,phoneJob?t.replace('周末打工','平时打工'):t)});
 G.hook('workWhy',o=>function(s){const d=due();if(d&&!late())return'先去：'+d.t;return asDay(s&&s.id,()=>o.apply(this,arguments))});
 G.hook('workTake',o=>function(id){if(live()&&late()){call('toast','太晚了，明天再说');return null}if(acting&&live()&&W().used<3)return null;if(!live())return o.apply(this,arguments);const k=side();wage=RATE[times(id)];let r=null;try{r=asDay(id,()=>o.apply(this,arguments))}finally{wage=1}if(r)bump(id,k);return r});
 G.hook('locEvents',o=>function(key,id){const L=o.apply(this,arguments);return live()&&meetKey&&!L.some(e=>window.XuProgression?.isMain(e.id))?[meetKey]:L});
 G.hook('weekendFx',o=>function(s,roll=true){if(!live()||W().used>=3)return o.apply(this,arguments);const n=2/AP[s.id],fx=scale(s.fx,n);if(fx.money==='stall'&&roll){fx.money=0;for(let i=0;i<n;i++)fx.money+=call('stallMoney')}return fx});
 G.hook('weekendFx',o=>function(s,roll=true){return less(o.apply(this,arguments),roll?wage:raw||!live()||late()?1:RATE[times(s.id)])});   // 手机上看到的数也跟着打折
 G.hook('workPay',o=>function(s){if(!live()||W().used>=3)return o.apply(this,arguments);const n=2/AP[s.id];return s.fx.money==='stall'?`约¥${(40+S().cai*3)*n} 起`:s.fx.money?`¥${s.fx.money*n}`:'—'});
 G.hook('workPay',o=>function(s){const t=o.apply(this,arguments),c=live()&&!late()?times(s.id):0;return c?t.replace(/¥(\d+)/,(m,v)=>'¥'+Math.round(v*RATE[c]))+(t.includes('约')?'':' '+TIMES[c].slice(4)):t});
 G.hook('renderPhone',o=>function(){const r=o.apply(this,arguments),b=live()&&stage.querySelector('#phone .wk-card .wk-r b');if(b){b.textContent=b.textContent.replace('周末时段','剩下的时段');if(W().used<3)for(const e of stage.querySelectorAll('#phone .wk-g3>div:first-child b'))e.textContent='1'}return r});   // 平时不管哪份工都只占一段
 G.day={less,times,EXAM,UPKEEP,TUNE,RATE,ride,RACKS,BIGS,TALKS,due,bigs,bigGo,TURNS,where,endStage,EAT,FREE,DISH,opened,tray:()=>tray,plates,HOME,MATES,KINDS,STG,stg,late,sleep,wake,goBed,grab,setMode,mode:()=>mode,goIn,goOut,fill,todo,inside,SPOTS,IN,OUT,talk:()=>next&&next(),perform:0,open,over,acts,act:(id,i,room)=>act(id,room,acts(id,room)[i]),at:(id,i,spot)=>act(id,null,acts(id)[i],B.spots.find(q=>q.id===spot)),skip,state:()=>({live:live(),acting,used:W()?.used,panel:panel&&panel.id,cur,busy:!!B.busy,room:inside(),say:bubble_?bubble_.el.textContent:null,waiting:!!done,late:live()&&late(),lie:!!B.my.lie}),solo:()=>solo&&{key:solo.key,ok:solo.ok},soloAt,home,place,outside,timely,pick,marks,keys,keyAt,later,NAMES,HERE};
})();
