(function(){
const $ = s=>document.querySelector(s);
const $$ = s=>[...document.querySelectorAll(s)];
const sleep = ms=>new Promise(r=>setTimeout(r,ms));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=n=>Math.floor(Math.random()*n);
let S=null;            // 当前状态
let FAST=false;        // 快进（玩家开关；遇到选项/手机/弹窗会自动暂停，不会替你选择）
let AUTO=false;        // 自动播放
let GEN=0;             // 流程代数：读档/回标题时，旧流程全部作废
const HANG=()=>new Promise(()=>{});
const CFG=Object.assign({speed:2,auto:2,sound:1,skipSum:1,full:0},(()=>{try{return JSON.parse(localStorage.getItem('bzgk_cfg')||'{}')}catch(e){return {}}})());
function saveCfg(){try{localStorage.setItem('bzgk_cfg',JSON.stringify(CFG))}catch(e){}}
function syncFull(){document.querySelectorAll('.set-seg[data-k=full] button').forEach(x=>x.classList.toggle('on',+x.dataset.v===CFG.full))}
async function applyFull(v){try{if(v){if(!document.fullscreenElement)await document.documentElement.requestFullscreen();try{await navigator.keyboard?.lock?.(['Escape'])}catch(e){}}else{navigator.keyboard?.unlock?.();if(document.fullscreenElement)await document.exitFullscreen()}return true}catch(e){return false}}
function setFull(v){CFG.full=v?1:0;saveCfg();applyFull(CFG.full);syncFull()}
addEventListener('keydown',e=>{if(e.key==='F11'){e.preventDefault();if(!e.repeat)setFull(!CFG.full)}});
document.addEventListener('fullscreenchange',()=>setTimeout(()=>{const v=document.fullscreenElement?1:0;if(v!==CFG.full){CFG.full=v;saveCfg();syncFull()}},800));
if(CFG.full)applyFull(1).then(ok=>{if(ok)return;const go=e=>{if(e.key==='F11')return;removeEventListener('pointerup',go,true);removeEventListener('keydown',go,true);if(CFG.full)applyFull(1)};addEventListener('pointerup',go,true);addEventListener('keydown',go,true)});
function overlayOpen(){return ['#bag','#phone','#modal','#profile','#gal','#story-reader'].some(q=>{const e=document.querySelector(q);return e&&e.classList.contains('on')})}
const G = window.G = {}; // 对外接口（事件脚本/调试使用）

let readingView=false;
function fit(){const bounds=$('#wrap').getBoundingClientRect(),w=bounds.width,h=bounds.height,sc=readingView?Math.max(.85,Math.min(w/1600,h/900)):Math.min(w/1600,h/900);const st=$('#stage');st.style.transform=`scale(${sc})`;st.style.left=Math.max(0,(w-1600*sc)/2)+'px';st.style.top=Math.max(0,(h-900*sc)/2)+'px';$('#wrap').classList.toggle('reading',readingView);st.style.setProperty('--view-scale',sc)}
$('#view-zoom').onclick=()=>{readingView=!readingView;$('#view-zoom').textContent=readingView?'适合窗口':'放大阅读';$('#view-zoom').setAttribute('aria-pressed',String(readingView));$('#view-hint').textContent=readingView?'可横向、纵向滚动查看':'小窗口可放大阅读';$('#wrap').scrollTo(0,0);fit()};
addEventListener('resize',fit);new ResizeObserver(fit).observe($('#wrap'));fit();

function newState(prev){
  const s={v:SAVE_VER,loop:1,turn:1,phase:'prologue',maxap:7,apDebt:0,overwork:0,fails:0,free:0,
    xue:BASE.xue,jiao:BASE.jiao,chuang:BASE.chuang,cai:BASE.cai,ti:BASE.ti,yun:BASE.yun,thesis:0,money:BASE.money,will:BASE.will,health:BASE.health,
    loopStart:{},rel:{},flags:{},seen:{},msgs:[],notes:[],log:[],month:{},sem:{},lastEx:0,ending:null,inheritHist:[],inv:{},tools:{},sms:{sent:{},ans:{}},giftT:{},wk:null,wkCount:0,
    feed:[],likes:{},appt:[],lastPlan:null,story:{fake:0,called:0,endless:0,endings:[]},stats:{sms:0,gifts:0,appts:0,likes:0,miss:0,used:0},achLoop:[],giftKnow:{},met:{},metEver:{}};
  REL_CHARS.forEach(c=>s.rel[c]={stage:0,pts:0,tags:[],done:false});
  return ensureRules(s);
}
function migrate(d){if(!d)return d;if(d.inv&&d.inv.inkcart){d.inv.henbelt=(d.inv.henbelt||0)+d.inv.inkcart;delete d.inv.inkcart}if(!d.v||d.v<2){d.inv=d.inv||{};d.tools=d.tools||{};d.sms=d.sms||{sent:{},ans:{}};d.giftT=d.giftT||{};d.wkCount=d.wkCount||0;d.v=2}d.inv=d.inv||{};d.tools=d.tools||{};d.sms=d.sms||{sent:{},ans:{}};d.sms.sent=d.sms.sent||{};d.sms.ans=d.sms.ans||{};d.giftT=d.giftT||{};if(d.resume?.at!=='weekend')d.wk=null;
  if(d.v<3){d.feed=d.feed||[];d.likes=d.likes||{};d.appt=d.appt||[];d.lastPlan=d.lastPlan||null;d.v=3}
  if(d.v<4){d.met=d.met||{};Object.keys(d.flags||{}).forEach(k=>{if(k.startsWith('met_'))d.met[k.slice(4)]=1});d.metEver=Object.assign({},d.met,d.metEver||{});Object.keys(d.rel||{}).forEach(c=>{const r=d.rel[c];if(r&&r.stage)d.met[c]=1;if(r&&(r.stage||r.prevStage||r.memory))d.metEver[c]=1});d.v=4}
  if(d.v<5){d.v=5} // Purchase limits apply to future purchases; preserve owned items.
  d.met=d.met||{};d.metEver=d.metEver||{};if(d.metEver.yun)d.met.yun=1; // 已认识的辅导员不会在下一周目重新变成陌生人。
  d.feed=d.feed||[];d.likes=d.likes||{};d.appt=d.appt||[];d.story=Object.assign({fake:0,called:0,endless:0,endings:[]},d.story||{});d.stats=Object.assign({sms:0,gifts:0,appts:0,likes:0,miss:0},d.stats||{});d.achLoop=d.achLoop||[];d.giftKnow=d.giftKnow||{};d.stats.used=d.stats.used||0;
  Object.values(d.rel||{}).forEach(r=>{r.tags=r.tags||[];if(r.done===undefined)r.done=false});
  if(d.v<10){if(d.loop===1){d.turn=FIRST_YEAR[Math.max(0,Math.min(11,(d.turn||1)-1))];if(d.hospitalSkipTurn)d.hospitalSkipTurn=FIRST_YEAR[Math.min(11,d.hospitalSkipTurn-1)];d.resume=null}ensureRules(d);d.v=10}if(d.v<11){d.parcels=d.parcels||[];d.v=11}if(d.v<12){// 一周目日历改为开题→期末：按“第几回合”换算到新日期，进度比例不变
 const map=t=>{let i=FIRST_YEAR_V11.indexOf(t);if(i<0)i=FIRST_YEAR_V11.filter(x=>x<t).length;return FIRST_YEAR[Math.min(11,Math.max(0,i))]};
 if(d.loop===1&&d.phase==='main'){const nt=map(d.turn);if(nt!==d.turn){d.turn=nt;d.resume=null}}if(d.loop===1&&d.hospitalSkipTurn)d.hospitalSkipTurn=map(d.hospitalSkipTurn);d.finalStrikes=d.finalStrikes||0;d.finalNamed=d.finalNamed||[];d.v=12}window.XuProgression?.init(d);return ensureRules(d)}
G.migrate=migrate;G.pushMsg=(...a)=>pushMsg(...a);
function snapshotLoopStart(){S.loopStart={};ATTRS.forEach(a=>S.loopStart[a.k]=S[a.k]);S.loopStart.thesis=S.thesis;S.loopStart.money=S.money}
G.state=()=>S;
G.enteredName=()=>(S&&S.pname)||'\u5357\u5366\u67ef';
G.pname=()=>S&&S.phase==='prologue'&&!S.flags.nameRevealed?'你':(S&&S.pname)||'\u5357\u5366\u67ef';
async function nameScreen(mode='nick'){const g=GEN;const cur=(S&&S.pname&&S.pname!=='\u5357\u5366\u67ef')?S.pname:'';const head=mode==='nick'?'<h3>注册账号</h3><p class="name-sub">恒永校园网 · 新用户注册</p><label>起一个网名</label>':'<h3>这一次，叫什么名字？</h3><label>主角名</label>';const p=modal(head+`<input id="pn-in" maxlength="12" aria-label="${mode==='nick'?'网名':'主角名'}" placeholder="\u5357\u5366\u67ef" value="${cur}" autocomplete="off"><p class="name-sub">留空则使用“\u5357\u5366\u67ef”。这个名字会出现在别人叫你的时候。</p>`,[{t:mode==='nick'?'注册':'就叫这个'}]);$('#modal').classList.add('name-entry');const input=$('#pn-in');input.focus();await p;if(g===GEN){S.pname=input.value.trim().replace(/[<>&"']/g,'').slice(0,12)||'\u5357\u5366\u67ef';S.nickname=S.pname}}
G.nameScreen=nameScreen;

const KEY='bzgk_';
function writeSlot(slot,record){localStorage.setItem(KEY+slot,JSON.stringify(record))}
function save(slot){try{const d=JSON.parse(JSON.stringify(S));if(d.resume?.at==='schedule'&&SCH){d.resume.grid=SCH.grid.slice();d.resume.cat=SCH.cat;}writeSlot(slot,{t:Date.now(),d});return true}catch(e){console.warn(e);return false}}
function loadRaw(slot){try{const r=localStorage.getItem(KEY+slot);return r?JSON.parse(r):null}catch(e){return null}}
function slotLabel(r){if(!r)return '（空）';const d=r.d;const c=CAL[(d.turn||1)-1];return `LOOP:${String(d.loop).padStart(2,'0')} · ${c[0]}年${c[1]}${c[2]} · 第${roundNumber(d)}/${roundLimit(d)}回合 · ${d.resume?.at==='schedule'?'日程安排':d.resume?.at==='weekend'?'周末地图':'回合开始'} · ${new Date(r.t).toLocaleString('zh-CN',{hour12:false})}`}
G.save=save;
function checkpointSave(){if(!S)return false;const ready=(S.resume?.at==='schedule'&&$('#scr-sched').classList.contains('on')&&SCH)||(S.resume?.at==='weekend'&&['scr-map','scr-loc','scr-shop'].some(id=>$('#'+id).classList.contains('on'))&&S.wk);return ready?save('auto'):false}
function manualSave(slot){checkpointSave();const snap=loadRaw('auto');if(!snap)return false;try{writeSlot(slot,{t:Date.now(),d:snap.d});return true}catch(e){toast('保存失败：浏览器存储不可用');return false}}


function persistItemUse(before){
 if(checkpointSave())return;
 const snap=loadRaw('auto');if(!snap||snap.d.loop!==S.loop||snap.d.turn!==S.turn)return;
 const d=JSON.parse(JSON.stringify(snap.d));d.inv=d.inv||{};d.stats=d.stats||{};
 for(const id of new Set([...Object.keys(before.inv||{}),...Object.keys(S.inv||{})])){
  const delta=(S.inv[id]||0)-(before.inv[id]||0);if(delta)d.inv[id]=Math.max(0,(d.inv[id]||0)+delta);
 }
 for(const k of Object.keys(S)){if(typeof S[k]==='number'&&typeof before[k]==='number'&&S[k]!==before[k]){
  const value=(d[k]??before[k])+S[k]-before[k];d[k]=['will','health','thesis',...ATTRS.map(a=>a.k)].includes(k)?clamp(value,0,100):value;
 }}
 d.flags=d.flags||{};for(const k of ['_use','slotWk','familyConfessed','familyFollow1','familyFollow2','_buyT'])if(JSON.stringify(before.flags[k])!==JSON.stringify(S.flags[k]))d.flags[k]=JSON.parse(JSON.stringify(S.flags[k]));
 for(const k of ['loan','lowCount','lowTurn','chitu','debuffs','hospitalSkipTurn','family','parcels','tools'])if(JSON.stringify(before[k])!==JSON.stringify(S[k]))d[k]=JSON.parse(JSON.stringify(S[k]));
 for(const [k,v] of Object.entries(S.stats))if(typeof v==='number'&&v!==(before.stats[k]||0))d.stats[k]=(d.stats[k]||0)+v-(before.stats[k]||0);
 if(JSON.stringify(before.buff)!==JSON.stringify(S.buff))d.buff=S.buff?JSON.parse(JSON.stringify(S.buff)):null;
 for(const c of REL_CHARS){const a=before.rel?.[c],b=S.rel?.[c],out=d.rel?.[c];if(!a||!b||!out)continue;
  out.pts+=b.pts-a.pts;for(const t of b.tags)if(!a.tags.some(x=>x.n===t.n)&&!out.tags.some(x=>x.n===t.n))out.tags.push({...t});
 }
 for(const k of ['giftT','giftKnow','likes','sms'])if(JSON.stringify(before[k])!==JSON.stringify(S[k]))d[k]=JSON.parse(JSON.stringify(S[k]));
 if(S.appt.length>before.appt.length)d.appt=(d.appt||[]).concat(JSON.parse(JSON.stringify(S.appt.slice(before.appt.length))));
 for(const k of Object.keys(S.flags))if((k.startsWith('gn_')||k.startsWith('sp_'))&&before.flags[k]!==S.flags[k])d.flags[k]=S.flags[k];
 if(window.XuProgression)XuProgression.persistCredit(before,S,d);
 if(S.log.length>before.log.length)d.log=(d.log||[]).concat(S.log.slice(before.log.length));
 if(S.msgs.length>before.msgs.length)d.msgs=(d.msgs||[]).concat(JSON.parse(JSON.stringify(S.msgs.slice(before.msgs.length))));
 try{writeSlot('auto',{t:Date.now(),d})}catch(e){toast('物品已使用，但存档写入失败，请检查存储空间')}
}



const DEBUFFS={sloppy:{n:'邋邋遢遢',a:'jiao'},rigid:{n:'思维僵化',a:'chuang'},scatter:{n:'心神涣散',a:'xue'},escape:{n:'逃避现实',a:'ti'},consume:{n:'消费主义',a:null},chitu:{n:'吃土',sys:1}};
function curableDebuffs(){return (S.debuffs||[]).filter(x=>DEBUFFS[x.id]&&!DEBUFFS[x.id].sys)}
function addDebuff(id){const pool=Object.keys(DEBUFFS).filter(k=>!DEBUFFS[k].sys&&!S.debuffs.some(x=>x.id===k));if(curableDebuffs().length>=2)return null;id=id||pool[rnd(pool.length)];if(!pool.includes(id))return null;const d=DEBUFFS[id];S.debuffs.push({id});if(d.a)S[d.a]=clamp(S[d.a]-3,0,100);else{S.money=Math.max(0,S.money-Math.round(S.money*(.1+Math.random()*.2)));const cheap=ITEMS.filter(x=>x.price<=40&&x.cat!=='tool');for(let i=0;i<2&&cheap.length;i++)addItem(cheap[rnd(cheap.length)].id)}toast('负面状态：'+d.n);return id}
function cureDebuff(id){const found=curableDebuffs().find(x=>!id||x.id===id);if(!found)return null;const d=DEBUFFS[found.id];S.debuffs=S.debuffs.filter(x=>x!==found);if(d.a)S[d.a]=clamp(S[d.a]+3,0,100);toast('「'+d.n+'」消退了','b');return found.id}
function debuffPenalty(spec){const a=[].concat(spec.attr||[]);return curableDebuffs().some(x=>a.includes(DEBUFFS[x.id].a))?8:0}
function stateBadges(){return (S.debuffs||[]).map(x=>{const d=DEBUFFS[x.id];return d?'<div class="db-b"><b>'+d.n+'</b><small>'+(d.a?ATTR_N[d.a]+' −3；相关判定 −8%':d.sys?'交得起生活费时解除':'可前往校医院咨询')+'</small></div>':''}).join('')}
G.DEBUFFS=DEBUFFS;G.addDebuff=addDebuff;G.cureDebuff=cureDebuff;

function show(id){$$('.screen').forEach(e=>e.classList.remove('on'));$('#'+id).classList.add('on')}
const TQ=[];function toastPump(){const box=$('#toast');while(TQ.length&&box.children.length<2){const [t,cls,action]=TQ.shift();const d=document.createElement(action?'button':'div');d.className='tst '+cls+(action?' tst-action':'');d.textContent=t;let timer;const dismiss=()=>{clearTimeout(timer);d.remove();toastPump()};if(action){d.type='button';d.setAttribute('aria-label',t+'，点击查看消息');d.onclick=e=>{e.preventDefault();e.stopPropagation();action();dismiss()}}box.appendChild(d);timer=setTimeout(dismiss,action?6500:2000)}}
function toast(t,cls='',action=null){TQ.push([t,cls,action]);if(TQ.length>8)TQ.shift();toastPump()}
G.toast=toast;
const PHONE_APPS=['home','sms','feed','contacts','memo','cal','status','bag','dex','save','load','set','log','loan','family','shop','work'];
let activeModal=null;
function modal(html,btns=[]){closeModal();return new Promise(res=>{const m=$('#modal');const cancel=btns.findIndex(b=>/^(取消|算了|再想想|再逛逛|下次吧)$/.test(b.t));activeModal={res,gen:GEN,cancel:cancel>=0?cancel:btns.length===1?0:null,count:btns.length};$('#modal-inner').innerHTML=`<div class="modal-content">${html}</div>`+(btns.length?`<div class="m-btns">${btns.map((b,i)=>`<button class="btn ${b.c||'orange'}" data-i="${i}" ${b.dis?'disabled':''}>${b.t}</button>`).join('')}</div>`:'');m.classList.add('on');
  $$('#modal-inner .m-btns .btn').forEach(b=>b.onclick=()=>closeModal(+b.dataset.i));})}
G.modal=modal;
function closeModal(value){$('#modal').classList.remove('on','name-entry');const pending=activeModal;activeModal=null;if(pending&&pending.gen===GEN)pending.res(value===undefined?pending.count:value)}
function dismissModal(){if(!activeModal)return;if(activeModal.cancel===null)return toast('请选择一项后继续');closeModal(activeModal.cancel)}
async function card(html,ms=1800){const c=$('#card');$('#card-inner').innerHTML=html;$('#card-inner').classList.remove('fadein');void $('#card-inner').offsetWidth;$('#card-inner').classList.add('fadein');c.classList.add('on');
  await new Promise(r=>{let done=false;const f=()=>{if(done)return;done=true;c.onclick=null;r()};c.onclick=f;setTimeout(f,FAST?250:ms)});c.classList.remove('on')}
G.card=card;
function dateStr(t=S.turn){const c=CAL[t-1];return `${c[0]}年${c[1]}${c[2]}`}
function fmtFx(fx){return Object.entries(fx).filter(([k,v])=>v&&k!=='_').map(([k,v])=>{const n=ATTR_N[k]||k;if(v==='stall')return '金钱+?';return n+(v>0?'+':'')+(k==='money'?(v>0?'¥'+v:'¥'+v):v)}).join(' ')}

const LOAN={cap:2000,rate:.15,dunLine:3000,dunWill:-3,confessWill:-15,step:100};
const WKW={cap:2,pay:.4,willMul:1/3,fx:{health:-3}};
const CHITU={sys:1,health:-8,will:-5};
const MAJORS=[{id:'design',n:'视觉传达',fx:{chuang:8,jiao:5}},{id:'computer',n:'计算机',fx:{xue:8,yun:5}},{id:'business',n:'商科',fx:{cai:8,jiao:5}}];
const FIRST_YEAR=[1,2,3,7,8,9,10,11,12,13,14,15];// 附录B：一周目 12 回合，开题到期末（跳过 7 月下旬至 8 月的暑假三回合）
const FIRST_YEAR_V11=[1,2,7,8,9,11,14,15,16,19,23,24];
function roundLimit(d=S){return d?.loop===1?12:24}
function roundNumber(d=S){if(d.loop!==1)return d.turn;const i=FIRST_YEAR.findIndex(t=>t>=d.turn);return i<0?12:i+1}
function nextTurn(d=S){return d.loop===1?(FIRST_YEAR.find(t=>t>d.turn)||25):d.turn+1}

function ensureRules(d){
 d.parcels=d.parcels||[];
 d.runId=d.runId||Date.now().toString(36)+Math.random().toString(36).slice(2,7);
 d.family=Object.assign({trust:60,contactTurn:-1,follow:0,confessedRound:0,scheduled:{}},d.family||{});d.family.scheduled=d.family.scheduled||{};
 d.loan=Object.assign({debt:0,tot:0,interestTurn:0,dunTurn:0,confessed:false},d.loan||{});
 d.lowCount=d.lowCount||0;d.lowTurn=d.lowTurn??-1;d.chitu=d.chitu||0;d.hospitalSkipTurn=d.hospitalSkipTurn||0;
 if(d.money<0){d.money=0;d.chitu=Math.max(1,d.chitu)}d.pname=d.pname||'\u5357\u5366\u67ef';d.debuffs=(d.debuffs||[]).map(x=>typeof x==='string'?{id:x}:x).filter(x=>x.id!=='chitu');if(d.chitu)d.debuffs.push({id:'chitu',sys:1});return d;
}
function hospitalize(){
 curableDebuffs().slice().forEach(x=>cureDebuff(x.id));
 const paid=Math.min(300,S.money);S.money=Math.max(0,S.money-300);S.lowCount=0;S.hospitalSkipTurn=nextTurn();
 S.will=Math.max(65,S.will);S.stats.hospital=(S.stats.hospital||0)+1;
 const line=`住院：扣款 ¥${paid}${paid<300?'（余额不足，扣至零）':''}；意志恢复至至少65，下一回合休养。`;
 logLine(line);if(S.wk)S.wk.log.push(line);toast(line);return paid;
}
function willWatch(){if(S&&S.phase==='main'&&S.will<=35&&S.lowTurn!==S.turn){S.lowTurn=S.turn;S.lowCount++;if(S.lowCount>=3)hospitalize()}}
function loanRoom(){return Math.max(0,LOAN.cap-S.loan.tot)}
function borrow(n){n=Number(n);if(!S||!Number.isFinite(n)||n<=0||n%LOAN.step||n>loanRoom())return false;
 const before=JSON.parse(JSON.stringify(S));S.loan.tot+=n;S.loan.debt+=n;S.money+=n;logLine(`秒到贷：借入 ¥${n}`);persistItemUse(before);return true}
function repay(n){n=Number(n);if(!Number.isFinite(n)||n<=0)return false;n=Math.min(n,S?.loan?.debt||0);if(!S||!Number.isFinite(n)||n<=0||n>S.money)return false;
 const before=JSON.parse(JSON.stringify(S));S.money-=n;S.loan.debt=Math.max(0,S.loan.debt-n);logLine(`秒到贷：还款 ¥${n}`);persistItemUse(before);return true}
const LOAN_SMS=[d=>`【秒到贷】同学你好，你的借款今天到期，应还 ¥${d}。记得按时处理哦～`,
 d=>`【秒到贷】你已逾期。逾期每两回合会产生 15% 利息，目前应还 ¥${d}，而且还在涨。请尽快处理。`,
 d=>`【秒到贷】你的账户即将转入人工催收。转入后，我们会按你登记的资料联系你的紧急联系人。应还 ¥${d}。`,
 d=>`【秒到贷】${G.enteredName()}，你的欠款 ¥${d} 已转入人工催收。你登记的紧急联系人电话是 138****xxxx，对吧。今天晚上八点前没处理的话，我们就打这个号码。`];
function loanSms(stage){S.loan.smsStage=S.loan.smsStage||0;if(S.loan.smsStage>=stage)return false;S.loan.smsStage=stage;S.loan.smsTurn=S.turn;pushMsg('loan',LOAN_SMS[stage-1](S.loan.debt));return true}
function loanInterest(){if(!S.loan.debt||S.loan.interestTurn===S.turn)return 0;S.loan.interestTurn=S.turn;const fee=Math.round(S.loan.debt*LOAN.rate);S.loan.debt+=fee;logLine(`秒到贷：本期利息 ¥${fee}，待还 ¥${S.loan.debt}`);
 if(S.loan.debt<=LOAN.dunLine){const st=S.loan.smsStage||0;loanSms(Math.min(2,st+1))}return fee}
function loanDun(){if(S.loan.debt&&S.loan.debt<=LOAN.dunLine&&(S.loan.smsStage||0)===2&&S.loan.smsTurn!==S.turn&&S.loan.debt*(1+LOAN.rate)>LOAN.dunLine)loanSms(3);// ③ 在下一次计息会越过催收线之前发出
 if(S.loan.debt<=LOAN.dunLine||S.loan.dunTurn===S.turn)return false;S.loan.dunTurn=S.turn;S.flags.loan_dunned=1;addFx({will:LOAN.dunWill});if(loanSms(4))return true;pushMsg('loan',[`本期待还 ¥${S.loan.debt}。您暂未完成还款。页面上的“下次提醒”不会暂停计息。`,`账户提醒：待还 ¥${S.loan.debt}。这条消息不是新的借款额度。`,`还款提醒：待还 ¥${S.loan.debt}。如果暂时无法处理，请先向可信任的人说明情况。`][roundNumber()%3]);return true}
function chituSettle(cost){
 if(S.money>=cost){S.money-=cost;S.chitu=0;S.debuffs=S.debuffs.filter(x=>x.id!=='chitu');logLine(`生活费：¥${cost}，已支付。`);return false}
 S.money=0;S.chitu++;if(!S.debuffs.some(x=>x.id==='chitu'))S.debuffs.push({id:'chitu',sys:1});const fx=S.chitu===1?{health:-8,will:-5}:{health:-12,will:-8};addFx(fx,true);logLine(`生活费不足：吃土${S.chitu>1?'（连续）':''}，${fmtFx(fx)}`);return true;
}
async function settleBills(){const rn=roundNumber();if(rn<=1||rn%2!==1)return;loanInterest();const cost=rn<=6?300:450;
 if(chituSettle(cost)){const i=await modal(`<h3>生活费不够了</h3><p>余额已用尽。${S.chitu===1?'健康 −8 · 意志 −5':'连续吃土：健康 −12 · 意志 −8'}</p><p>下次交得起生活费时解除。借款需要你自行确认。</p>`,[{t:'继续',c:'grey'},{t:'打开秒到贷'}]);if(i===1){openPhone('loan');await new Promise(r=>{const t=setInterval(()=>{if(!$('#phone').classList.contains('on')){clearInterval(t);r()}},100)})}}}
let loanStoryBusy=false;
async function loanConfess(){if(loanStoryBusy||S.loan.confessed||S.loan.debt<=LOAN.dunLine)return false;const g=GEN;loanStoryBusy=true;
 try{const result=await StoryReader.play('confess','confess:'+S.runId+':'+S.loop);if(!result||g!==GEN)return false;
 const before=JSON.parse(JSON.stringify(S));S.loan.debt=0;S.loan.smsStage=0;S.loan.confessed=true;S.flags.familyConfessed=1;S.family.trust=clamp(S.family.trust-10+(result.honest?6:2),0,100);S.family.confessedRound=roundNumber();S.family.follow=0;addFx({will:LOAN.confessWill});pushMsg('mom','账单收到了。这笔先还清。明天记得吃饭，不用拍得很好看。');logLine('向家人坦白，欠款已清偿；接下来一起重建信任。');persistItemUse(before);renderPhone();return true
 }finally{loanStoryBusy=false}}
async function loanJieshe(){if(loanStoryBusy||S.loan.debt<=LOAN.dunLine)return false;const g=GEN;loanStoryBusy=true;
 try{const i=await modal('<h3>投稿诫社</h3><p>读完投稿故事后，本周目将结束。可以中途返回。</p>',[{t:'开始投稿'},{t:'再想想',c:'grey'}]);if(i!==0||g!==GEN)return false;
 const result=await StoryReader.play('jieshe','jieshe:'+S.runId+':'+S.loop);if(!result||g!==GEN)return false;
 S.flags.jiesheKeep=result.keep!==false;GEN++;resetUi();S.ending='jieshe';return endLoop()
 }finally{loanStoryBusy=false}}
function familyScheduled(){
 if(!S||S.phase!=='main'||CAL[S.turn-1]?.[2]!=='上旬')return false;
 const key=S.loop+'@'+S.turn;if(S.family.scheduled[key])return false;const before=JSON.parse(JSON.stringify(S));S.family.scheduled[key]=1;
 if(S.loan.confessed&&S.msgs.some(m=>!m.me&&m.loop===S.loop&&m.turn===S.turn&&['mom','dad'].includes(m.c)))return false;
 const lines=['吃饭了吗？家里一切都好，别只顾着赶作业。','最近忙不忙？记得按时吃饭，有空给家里回个消息。','今天家里做了你爱吃的菜。你在学校也要好好吃饭。'];
 pushMsg('mom',lines[Math.floor((S.turn-1)/2)%lines.length],false,{familySchedule:key,timeLabel:dateStr()+' · 晚饭时间'});persistItemUse(before);return true
}
function familyFollow(){if(!S.loan.confessed)return;const before=JSON.parse(JSON.stringify(S));const elapsed=roundNumber()-S.family.confessedRound;
 if(elapsed>=1&&S.family.follow<1){S.family.follow=1;S.flags.familyFollow1=1;pushMsg('mom','今天吃什么？我没查岗。你爸说他也要拍，让你监督他少放盐。')}
 if(elapsed>=2&&S.family.follow<2){S.family.follow=2;S.flags.familyFollow2=1;pushMsg('dad','下次回来吃饭吧。账可以慢慢算，西红柿这次我按菜谱来。');addFx({will:3},true)}
 if(S.family.follow!==before.family.follow)persistItemUse(before)}
function familyContact(reply=0){if(!S||S.phase!=='main'||S.family.contactTurn===S.turn||![0,1].includes(reply))return false;const before=JSON.parse(JSON.stringify(S));S.family.contactTurn=S.turn;if(S.loan.confessed)S.family.trust=clamp(S.family.trust+3,0,100);addFx({will:2});pushMsg('mom',reply===0?'（发一张今天的饭）':'我挺好的，放心吧。',true);pushMsg('mom',reply===0?(S.loan.confessed?'嗯，照片看到了。有荤有素，合格。我们这边也吃上了。':'好，知道你吃饭了。家里一切都好，别只顾着赶作业。'):'好，听你这么说我就放心了。忙完早点休息。',false,{silent:true});logLine('给家里报了平安。');persistItemUse(before);return true}
G.familyContact=familyContact;G.familyFollow=familyFollow;G.familyScheduled=familyScheduled;
function appLoan(b){const L={...S.loan,dun:S.loan.debt>LOAN.dunLine,sms:S.msgs.filter(m=>m.c==='loan'&&!m.me&&m.loop===S.loop).map(m=>({...m,t:m.text}))};const t=PH.tab||0;const room=loanRoom();
  let h=`<div class="ln-head"><span class="ln-logo">秒</span>秒到贷${t===1?' · 我的借款':t===2?' · 催收中心':''}</div><div class="ph-seg"><button class="${t===0?'on':''}" data-t="0">借款</button><button class="${t===1?'on':''}" data-t="1">我的借款</button><button class="${t===2?'on':''}" data-t="2">短信${L.sms.length?'('+L.sms.length+')':''}</button></div>`;
  if(t===0){const mx=Math.max(LOAN.step,Math.floor(room/LOAN.step)*LOAN.step);
    h+=`<div class="ln-card ln-c"><div class="ln-mut">剩余可借额度（元）</div><div class="ln-big" id="ln-amt">¥${room?mx:0}</div>
     <input type="range" id="ln-rng" min="${LOAN.step}" max="${mx}" step="${LOAN.step}" value="${mx}" ${room?'':'disabled'}><div class="ln-r ln-mut"><span>¥${LOAN.step}</span><span>¥${mx}</span></div></div>
     <div class="ln-card ln-c"><div class="ln-rate">每 2 回合计息 ${Math.round(LOAN.rate*100)}%</div><div class="ln-mut">复利 · 与生活费同一天结算</div></div>
     <div class="ln-card"><div class="ln-r"><span>累计已借</span><b>¥${L.tot} / ¥${LOAN.cap}</b></div><div class="ln-r"><span>到账</span><b>直接计入余额</b></div><div class="ln-r"><span>申请条件</span><b>累计借款不超过 ¥${LOAN.cap}</b></div></div>
     <button class="ln-btn red" id="ln-go" ${room?'':'disabled'}>${room?'立即到账':'已达借款上限'}</button>`}
  else if(t===1){const pct=Math.min(100,Math.round(L.debt/LOAN.dunLine*100));
    h+=`<div class="ln-card ln-c"><div class="ln-r"><span class="ln-mut">当前欠款（含利息）</span>${L.dun?'<em class="ln-tag">催收中</em>':''}</div><div class="ln-big red">¥${L.debt}</div><div class="ln-mut">累计借款 ¥${L.tot} · 下次计息后约 ¥${Math.round(L.debt*(1+LOAN.rate))}</div></div>
     <div class="ln-card"><div class="ln-r"><b>距离催收线</b><span class="ln-mut">¥${L.debt} / ¥${LOAN.dunLine}</span></div><div class="ln-bar"><i style="width:${pct}%"></i></div></div>
     <div class="ln-card"><div class="ln-r"><span>还款金额</span><b id="ln-pv">¥0</b></div><input type="range" id="ln-prng" min="0" max="${Math.min(L.debt,Math.max(0,S.money))}" step="1" value="${Math.min(L.debt,Math.max(0,S.money))}" ${L.debt&&S.money>0?'':'disabled'}></div>
     <button class="ln-btn navy" id="ln-pay" ${L.debt&&S.money>0?'':'disabled'}>立即还款</button>
     <button class="ln-opt" id="ln-conf" ${L.dun&&!L.confessed?'':'disabled'}><b>向父母坦白</b><span class="ln-mut">${L.confessed?'家里已经帮过这一次':L.dun?'给家里打电话，说明债务情况':'欠款超过 ¥'+LOAN.dunLine+' 后开放'}</span><em>${L.dun?'可选':'未开放'}</em></button>
     <button class="ln-opt" id="ln-js" ${L.dun?'':'disabled'}><b>投稿诫社</b><span class="ln-mut">${L.dun?'把这段经历写成稿子':'欠款超过 ¥'+LOAN.dunLine+' 后开放'}</span><em>${L.dun?'可选':'未开放'}</em></button>`}
  else{h+=L.sms.length?L.sms.slice().reverse().map(m=>`<div class="ln-sms"><div class="ln-mut">第 ${m.loop} 轮 · 第 ${m.turn} 回合</div><div class="ln-bub">${m.t}</div></div>`).join(''):'<div class="ln-mut ln-c">暂无短信</div>'}
  b.innerHTML=h;$$('#ph-body .ph-seg button').forEach(x=>x.onclick=()=>phoneGo('loan',null,+x.dataset.t));
  const r=$('#ln-rng');if(r)r.oninput=()=>$('#ln-amt').textContent='¥'+r.value;
  const go=$('#ln-go');if(go)go.onclick=async()=>{const n=Number(r.value),g=GEN;if(n<=0||n%LOAN.step||n>loanRoom())return;const i=await modal(`<h3>借入 ¥${n}？</h3><p>下次计息将按欠款总额增加 15%。</p>`,[{t:'确认借入'},{t:'取消',c:'grey'}]);if(i===0&&g===GEN&&borrow(n)){toast('秒到贷：¥'+n+' 已到账','b');phoneGo('loan',null,0)}};
  const pr=$('#ln-prng');if(pr){const u=()=>$('#ln-pv').textContent='¥'+pr.value;pr.oninput=u;u()}
  const pay=$('#ln-pay');if(pay)pay.onclick=()=>{const n=Number(pr.value);if(repay(n))toast('已还款 ¥'+n,'b');phoneGo('loan',null,1)};
  $('#ln-conf')?.addEventListener('click',loanConfess);
  $('#ln-js')?.addEventListener('click',loanJieshe);
}
async function openingRecall(){if(S.loop<2)return;const g=GEN;const before=S.pname||'\u5357\u5366\u67ef';
 await card('<div class="small">回忆</div><div class="big">高考后的那个暑假</div><div class="mid">志愿表摊在桌上，电脑开着注册页。</div>',2200);if(g!==GEN)return;
 await chooseMajor();if(g!==GEN)return;await nameScreen('hero');if(g!==GEN)return;
 if((S.pname||'\u5357\u5366\u67ef')===before)toast('这个名字，好像早就有人替你起好了。','b');else toast('从这一轮起，大家会叫你“'+S.pname+'”。','b')}
G.openingRecall=openingRecall;
async function chooseMajor(){}
const REGRETS=[];
function regretFixed(s=S){return REGRETS.filter(r=>r.ok(s)).map(r=>r.id)}
function judgeRegret(text,named,s=S){const t=String(text||'').trim();if(!t)return {kind:'empty'};const hits=REGRETS.filter(r=>r.kw.test(t));if(!hits.length)return {kind:'unknown'};
 const fresh=hits.find(r=>r.ok(s)&&!named.includes(r.id));if(fresh)return {kind:'ok',id:fresh.id};
 if(hits.every(r=>named.includes(r.id)))return {kind:'repeat',id:hits[0].id};return {kind:'unfixed',id:hits[0].id}}
function finalEligible(text,regrets,s=S){if(!String(text||'').trim())return false;const named=[];(regrets||[]).forEach(x=>{const r=judgeRegret(x,named,s);if(r.kind==='ok')named.push(r.id)});return named.length>=3}
function finalStrikeHtml(){return ''}
async function batteryDrain(){}
G.batteryDrain=batteryDrain;
async function finalDefense(){}
Object.assign(G,{LOAN,WKW,CHITU,roundLimit,roundNumber,nextTurn,loan:()=>S.loan,borrow,repay,loanInterest,loanDun,loanConfess,loanJieshe,chituSettle,hospitalize,willWatch,finalEligible,judgeRegret,regretFixed,REGRETS,FIRST_YEAR});

function addFx(fx,quiet){
  const prevWill=S.will;const out={};
  for(const [k,v0] of Object.entries(fx)){let v=v0;if(!v)continue;
    if(k==='will'&&v<0&&S._halveWill)v=Math.ceil(v/2);
    if(k==='money'){S.money=Math.max(0,S.money+v)}
    else if(k==='will'){S.will=clamp(S.will+v,0,100)}
    else if(k==='health'){S.health=clamp(S.health+v,0,100)}
    else if(k==='thesis'){S.thesis=clamp(S.thesis+v,0,100)}
    else if(k==='free'){S.free+=v}
    else if(k==='ap'){S.apDebt-=v}
    else if(ATTR_N[k]){S[k]=clamp(S[k]+v,0,100)}
    out[k]=(out[k]||0)+v;}
  if(!quiet&&Object.keys(out).length)toast(fmtFx(out),Object.values(out).some(v=>v<0)?'':'b');
  if(fx.will<0){if(prevWill>35&&S.will<=35)addDebuff();willWatch()}else if(prevWill<=55&&S.will>55)cureDebuff();return out;
}
G.addFx=addFx;
function attrVal(a){if(Array.isArray(a))return Math.round(a.reduce((x,k)=>x+S[k],0)/a.length);return S[a]}

function R(c){return S.rel[c]}
function known(c){return c==='yun'?!!(S.met?.yun||S.flags?.met_yun):R(c)&&R(c).stage>=1}
function stg(c){return R(c)?R(c).stage:0}
function addTag(c,tag,cat,source='tag'){const r=R(c);if(!r||r.tags.some(t=>t.n===tag))return;r.tags.push({n:tag,cat:cat||'日常',loop:S.loop});addRel(c,c==='xu'?3:6,source);toast(`共同经历：【${tag}】`,'o');logLine(`获得共同经历【${tag}】`)}
function addRel(c,n,source='event'){const r=R(c);if(!r)return 0;if(c==='xu'&&window.XuProgression)n=XuProgression.credit(S,n,source,currentEventId);r.pts+=n;return n}
function canStage(c,next){const r=R(c);if(!r||r.stage!==next-1||r.stage<1)return false;if(next===4)return S.loop>=2&&capReady(c); // 第四阶段：二周目起，满足深度条件后由专属事件达成
  const need=c==='xu'?({1:{tags:2,cats:2,pts:30},2:{tags:4,cats:3,pts:70}})[r.stage]:STAGE_NEED[r.stage];const cats=new Set(r.tags.map(t=>t.cat)).size;return r.tags.length>=need.tags&&cats>=need.cats&&r.pts>=need.pts}
function capReady(c){const r=R(c);return r&&r.stage===3&&r.tags.length>=7&&r.pts>=(c==='xu'?120:130)}
async function setStage(c,n){const r=R(c);if(!r)return;if(n>=4&&S.loop===1){toast('本周目无法抵达更深的关系');return}
  if(n>=1)meetChar(c);
  r.stage=Math.max(r.stage,n);const ch=CHARS[c];if(n>=4){r.done=true;S.flags['done_'+c]=S.loop}
  await card(`<div class="small">关系变化</div><div class="mid">${displayName(c)}</div><div class="big" style="font-size:72px;color:${'#E87D52'}">${ch.stages[n-1]}</div><div class="small">核心能力「${ch.ability}」：${ch.abil[n-1]}</div>`,2600);
  logLine(`${displayName(c)}：${ch.stages[n-1]}`);achCheck();}
G.known=known;G.stg=stg;G.canStage=canStage;G.capReady=capReady;

function logLine(t){S.log.push(`[${dateStr()}] ${t}`);if(S.log.length>300)S.log.shift()}

function pushMsg(c,text,me,extra){const message=Object.assign({c,text,me:!!me,turn:S.turn,loop:S.loop,unread:!me},extra||{});S.msgs.push(message);if(!me)phoneDot();if(!me&&!message.silent){beep(880,.06);const gen=GEN;toast(`[短信] ${cname(c)}：${text.slice(0,18)}${text.length>18?'…':''} · 点击查看`,'b',()=>{if(!S||gen!==GEN||message.loop!==S.loop||!S.msgs.includes(message))return;setFastMode(false,false);AUTO=false;syncFastBtn();openPhone('sms',c)})}}
G.beginFirstRebirth=()=>{S.msgs=[];S.sms={sent:{},ans:{}};TQ.length=0;$('#toast').innerHTML='';closePhone();PH={app:'home',sub:null,tab:0};S.flags.nameRevealed=1;seedForumHistory();phoneDot()};
function pushNote(t){S.notes.push({t,turn:S.turn,loop:S.loop});toast('[备忘录] 系统笔记已更新','b')}
G.msg=pushMsg;G.note=pushNote;
const PIX_AV={xu:1,jiang:1,li:1,duan:1,jin:1,fa:1,yun:1};
const HAND_AV={nan:1,xu:1,jiang:1,li:1,duan:1,jin:1,fa:1,yun:1};
function avSrc(c,locked){if(c==='me')c='nan';if(HAND_AV[c])return `assets/avatar_hand/${c}${locked?'_locked':''}_104.png`;const ch=CHARS[c];return ch?`assets/${ch.dir}/${ch.def}.webp`:''}
function avatar(c){if(c==='mom'||c==='dad')return `<div class="av family-av" aria-label="${c==='mom'?'妈妈':'爸爸'}头像" style="background:${c==='mom'?'#f7e6c9':'#dce9df'};color:#3a3530;font-size:24px">${c==='mom'?'妈':'爸'}</div>`;if(c==='roommate')return '<div class="av" aria-label="默认头像"><svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="13" r="8" fill="#999"/><path d="M5 38v-5a15 15 0 0130 0v5" fill="#999"/></svg></div>';const ch=CHARS[c];if(!ch&&c!=='nan'&&c!=='me')return '<div class="av"></div>';return `<div class="av hav"><img class="hav-i" src="${avSrc(c)}" alt=""></div>`}
const ALIAS={xu:'戴眼镜的马尾女生',jiang:'扎小辫的学长',li:'戴贝雷帽的女生',duan:'红头发的女生',jin:'戴耳机的少年',fa:'别着发卡的金发男生',yun:'穿中山装的老师'};
G.ALIAS=ALIAS;
function isMet(c){if(!S||!CHARS[c]||!ALIAS[c])return true;return !!((S.met&&S.met[c])||known(c)||(S.flags&&S.flags['met_'+c]))}
function meetChar(c){if(!S||!CHARS[c])return;const was=isMet(c);S.met=S.met||{};S.met[c]=1;S.flags['met_'+c]=1;S.metEver=S.metEver||{};S.metEver[c]=1;if(!was&&ALIAS[c])toast(`${ALIAS[c]} → 原来叫「${CHARS[c].n}」`,'b')}
function displayName(c){const ch=CHARS[c];if(!ch)return c==='me'?'你':c;if(isMet(c))return ch.n;return ALIAS[c]+(S&&S.metEver&&S.metEver[c]?'？':'')}
G.displayName=displayName;
function nameSub(t,except){if(!S||typeof t!=='string')return t;Object.keys(ALIAS).forEach(c=>{if(c===except||isMet(c)||!CHARS[c])return;const n=CHARS[c].n;t=t.split(n).join(ALIAS[c])});return t}
G.nameSub=nameSub;G.isMet=isMet;G.meet=meetChar;
let firstMeet=false;
const APPS=[
 {k:"shop",n:"网购",g:"购",c1:"#f2cba6",c2:"#a77b67"},
 {k:"work",n:"打工",g:"工",c1:"#b7cead",c2:"#65836e"},
 {k:'loan',n:'秒到贷',g:'贷',c1:'#b7cead',c2:'#65836e'},
 {k:'sms',n:'短信',g:'信',c1:'#6fd0ec',c2:'#3C9FC8'},
 {k:'feed',n:'朋友圈',g:'圈',c1:'#ffa173',c2:'#E8663A'},
 {k:'contacts',n:'通讯录',g:'人',c1:'#9ad78f',c2:'#4f9d58'},
 {k:'memo',n:'备忘录',g:'记',c1:'#ffd86b',c2:'#e0a92a'},
 {k:'cal',n:'日历',g:'历',c1:'#ff8e8e',c2:'#d4504f'},
 {k:'status',n:'状态',g:'状',c1:'#b6a3ea',c2:'#7c62c4'},
 {k:'bag',n:'背包',g:'包',c1:'#e2b58a',c2:'#b37645'},
 {k:'dex',n:'图鉴',g:'鉴',c1:'#86b6e6',c2:'#3a6fae'},
 {k:'save',n:'存档',g:'存',c1:'#8fd3c8',c2:'#3d9b8c'},
 {k:'load',n:'读档',g:'读',c1:'#a9bde6',c2:'#5b74b3'},
 {k:'set',n:'设置',g:'设',c1:'#c9c3bb',c2:'#8a847c'},
 {k:'log',n:'记录',g:'录',c1:'#e3a9cf',c2:'#a85d8f'}];
const APP_N=Object.fromEntries(APPS.map(a=>[a.k,a.n]));
let PH={app:'home',sub:null,tab:0};
let AUDIO=null;
function beep(f=880,d=.06){if(!CFG.sound)return;try{AUDIO=AUDIO||new (window.AudioContext||window.webkitAudioContext)();const o=AUDIO.createOscillator(),g=AUDIO.createGain();o.frequency.value=f;o.type='sine';g.gain.value=.04;o.connect(g);g.connect(AUDIO.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,AUDIO.currentTime+d);o.stop(AUDIO.currentTime+d+.02)}catch(e){}}
function cname(c){if(c==='anonymous')return '？？？';if(c==='roommate')return '舍友';if(c==='loan')return '秒到贷';if(c==='mom')return '妈妈';if(c==='dad')return '爸爸';return CHARS[c]?displayName(c):(c==='me'?'你':c)}
function smsPending(c){return S.msgs.filter(m=>!m.me&&m.sms&&SMS[m.sms]&&m.loop===S.loop&&(!c||m.c===c)&&S.sms.ans[m.sms+'@'+m.loop]===undefined).length}
function unreadN(c){return S.msgs.filter(m=>m.unread&&!m.me&&m.loop===S.loop&&(!c||m.c===c)).length}
function activeAppts(){return (S.appt||[]).filter(a=>!a.done&&a.loop===S.loop&&a.wk===(S.wk?S.wkCount:(S.wkCount||0)+1)&&(!S.wk||a.ev!=='xu_hb'||(window.XuSchedule?.actionIndex()??S.wk.used)===1))}
function feedUnread(){return (S.feed||[]).filter(p=>p.loop===S.loop&&!p.read).length}
function phoneBadge(k){if(!S)return 0;if(k==='sms')return S.msgs.filter(m=>!m.me&&m.loop===S.loop&&(m.unread||(m.sms&&SMS[m.sms]&&S.sms.ans[m.sms+'@'+m.loop]===undefined))).length;if(k==='feed')return feedUnread();if(k==='memo')return activeAppts().length;if(k==='status')return S.free||0;return 0}
function phoneBadgeAll(){return S?phoneBadge('sms')+phoneBadge('feed'):0}
function phoneDot(){const n=phoneBadgeAll();$$('[data-act=phone]').forEach(b=>b.dataset.n=n||'')}
function openPhone(app,sub){if(!S)return;$('#phone').classList.add('on');$('#phone').classList.remove('ph-in');void $('#phone').offsetWidth;$('#phone').classList.add('ph-in');phoneGo(app||'home',sub)}
function closePhone(){$('#phone').classList.remove('on');phoneDot();if($('#scr-sched').classList.contains('on')&&SCH)drawHud();if($('#scr-map').classList.contains('on')&&S&&S.wk)drawMap()}
$('#phone-close').onclick=()=>closePhone();
G.openPhone=openPhone;G.closePhone=closePhone;
function phoneGo(app,sub,tab){if(app==='family'){app='sms';sub='mom';tab=0}if(S&&S.phase==='prologue'&&app!=='sms'&&!(S.flags.nameRevealed&&app==='feed')){app='sms';sub=null;tab=0}if(S&&S.phase==='prologue'&&app==='feed')tab=1;if(!PHONE_APPS.includes(app)){console.warn('phoneGo: unknown app',app);app='home';sub=null}if(app==='bag'){openBag();app='home';sub=null}PH={app,sub:sub===undefined?null:sub,tab:tab||0};renderPhone();if(app!=='sms'||!sub)$('#ph-body').scrollTop=0}
G.phoneGo=phoneGo;
function renderPhone(alias){if(!S)return;
  if(alias==='family'){PH={app:'sms',sub:'mom',tab:0}}else if(alias==='chat'){if(PH.app!=='sms')PH={app:'sms',sub:null,tab:0}}else if(alias==='note')PH={app:'memo',sub:null,tab:1};else if(alias==='people')PH={app:'contacts',sub:null,tab:0};
  else if(alias&&APP_N[alias])PH={app:alias,sub:null,tab:0};
  if(S.phase==='prologue'&&PH.app!=='sms'&&!(S.flags.nameRevealed&&PH.app==='feed'))PH={app:'sms',sub:null,tab:0};
  const app=PH.app;const c=CAL[S.turn-1];
  $('#ph-time').textContent=`${c[1]}${c[2]}`;
  const head=$('#ph-head'),body=$('#ph-body');
  $('#phone-screen').className=app==='home'?'home':'app app-'+app;
  if(app==='home'){head.innerHTML='';body.innerHTML=homeHtml();
    $$('#ph-body .app-ico').forEach(b=>b.onclick=()=>phoneGo(b.dataset.k));
    const w=body.querySelector('.ph-widget');if(w)w.onclick=()=>phoneGo('cal');return}
  const title=app==='sms'&&PH.sub?cname(PH.sub):app==='feed'&&PH.tab===1?'恒永论坛':APP_N[app];
  head.innerHTML=`<button class="ph-back">‹</button><span class="ph-title">${title}</span><span class="ph-hr">${S.phase!=='prologue'&&app==='sms'&&PH.sub&&CHARS[PH.sub]&&!CHARS[PH.sub].noRel?`<button class="ph-gift-b">送礼</button>`:''}</span>`;
  head.querySelector('.ph-back').onclick=()=>{if(app==='sms'&&PH.sub)phoneGo('sms');else if(S.phase==='prologue')closePhone();else phoneGo('home')};
  if(S.flags.nameRevealed&&app==='sms'){const forum=document.createElement('button');forum.className='ph-forum-entry';forum.textContent='校园论坛';forum.onclick=()=>phoneGo('feed',null,1);head.querySelector('.ph-hr').appendChild(forum)}
  const gb=head.querySelector('.ph-gift-b');if(gb)gb.onclick=()=>giftMenu(PH.sub);
  const R_={sms:appSms,feed:appFeed,contacts:appContacts,memo:appMemo,cal:appCal,status:appStatus,bag:appBag,dex:appDex,save:appSave,load:appLoad,set:appSet,log:appLog,loan:appLoan,shop:appShop,work:appWork}[app];
  body.innerHTML='';R_(body);phoneDot()}
function homeHtml(){const c=CAL[S.turn-1];const nm=Object.entries(MILESTONES).find(([t])=>+t>S.turn);
  const ap=activeAppts();
  const pend=smsPending();const unr=unreadN();
  return `<div class="ph-widget"><div class="pw-l"><div class="pw-loop">LOOP:${String(S.loop).padStart(2,'0')}</div><div class="pw-date">${c[1]}<b>${c[2]}</b></div><div class="pw-y">${c[0]}年 · 第${roundNumber()}/${roundLimit()}回合</div></div>
   <div class="pw-r"><div>${c[3]||'日常'}</div>${nm?`<div class="pw-next">下一站：${nm[1]}<br><small>${dateStr(+nm[0])}</small></div>`:''}${ap.length?`<div class="pw-ap">约定：${ap.map(a=>cname(a.c)+'@'+LOCS[a.loc].n).join('、')}</div>`:''}</div></div>
   <div class="ph-grid">${APPS.map(a=>{const n=phoneBadge(a.k);return `<button class="app-ico" data-k="${a.k}"><span class="ai ic" style="--c1:${a.c1};--c2:${a.c2}"><img src="assets/icons/${a.k}.${['loan','shop','work'].includes(a.k)?'svg':'png'}" alt="${a.g}"></span>${n?`<i class="bd">${n>99?'99+':n}</i>`:''}<em>${a.n}</em></button>`}).join('')}</div>
   <div class="ph-dockline">${pend?`<span>${pend} 条消息等你回复</span>`:unr?`<span>${unr} 条未读</span>`:'<span>\u6052\u6c38\u5927\u5b66 · 校园网已连接</span>'}</div>`}
function appSms(b){
  if(!PH.sub){const cs=[...new Set([...REL_CHARS,'yun','loan','mom','dad',...S.msgs.map(m=>m.c)])].filter(c=>(S.phase==='main'&&c==='mom')||S.msgs.some(m=>m.c===c&&m.loop===S.loop)).sort((a,b)=>(smsPending(b)>0)-(smsPending(a)>0)||(unreadN(b)>0)-(unreadN(a)>0));
    const old=S.msgs.filter(m=>m.loop<S.loop).length;
    b.innerHTML=(cs.length?cs.map(c=>{const ms=S.msgs.filter(m=>m.c===c&&m.loop===S.loop);const last=ms[ms.length-1]||{turn:S.turn,text:'有空给家里报个平安。'};const u=unreadN(c),p=smsPending(c);
      return `<div class="th-row ${p?'needs-reply':''} ${u?'has-unread':''}" data-c="${c}">${avatar(c)}<div class="th-m"><div class="th-n">${cname(c)}<small>${last.timeLabel||dateStr(last.turn)}</small></div><div class="th-p">${last.me?'你：':''}${last.text}</div></div><div class="th-signals">${p?`<i class="th-w">${p} 条待回复</i>`:''}${u?`<i class="th-unread">${u} 条未读</i>`:''}</div></div>`}).join(''):'<div class="ph-empty">还没有消息。<br>认识的人多了，手机就会热闹起来。</div>')
      +(old?`<div class="ph-ghost">— 上一轮的 ${old} 条消息已被清除 —<br><small>（可是你好像还记得其中几句。）</small></div>`:'');
    $$('#ph-body .th-row').forEach(r=>r.onclick=()=>phoneGo('sms',r.dataset.c));return}
  const c=PH.sub;const ms=S.msgs.filter(m=>m.c===c&&m.loop===S.loop);
  const prev=S.msgs.filter(m=>m.c===c&&m.loop<S.loop).length;
  let h=prev?`<div class="ph-ghost sm">LOOP:${String(S.loop-1).padStart(2,'0')} 的 ${prev} 条记录 · 已清除</div>`:'';
  h+=ms.map(m=>{const sm=m.sms&&SMS[m.sms];const key=m.sms+'@'+m.loop;const wait=sm&&S.sms.ans[key]===undefined;
    return `<div class="msg ${m.me?'me':''} ${m.unread?'new':''} ${wait?'needs-reply':''}">${m.me?'':avatar(c)}<div class="bub"><span class="who">${m.me?'你':cname(c)} · ${m.timeLabel||dateStr(m.turn)}${wait?' · <i class="wt">等待回复</i>':''}</span>${m.text}</div></div>`+
    (wait?`<div class="chips" data-id="${m.sms}">${sm.rep.map((r,i)=>`<button class="chip ${r.meet?'meet':''}" data-i="${i}">${r.t}${repHint(r)}</button>`).join('')}</div>`:'')}).join('');
  b.innerHTML=(smsPending(c)?`<button class="reply-jump">${smsPending(c)} 条待回复 · 定位回复选项 ↓</button>`:'')+(h||'<div class="ph-empty">还没有聊过。</div>');
  if(c==='mom'&&S.phase==='main'){const contact=document.createElement('div');contact.className='family-contact';contact.innerHTML=['发一张今天的饭','我挺好的，放心吧。'].map((t,i)=>`<button class="ph-btn" id="${i?'family-reply':'family-call'}" data-family-reply="${i}" ${S.family.contactTurn===S.turn?'disabled':''}>${t}</button>`).join('');b.appendChild(contact);contact.querySelectorAll('[data-family-reply]').forEach(button=>button.onclick=()=>{if(familyContact(+button.dataset.familyReply))renderPhone()})}
  b.querySelector('.reply-jump')?.addEventListener('click',()=>b.querySelector('.chips')?.scrollIntoView({block:'center',behavior:'smooth'}));
  ms.forEach(m=>m.unread=false);phoneDot();b.scrollTop=smsPending(c)?0:1e5;
  $$('#ph-body .chip').forEach(ch=>ch.onclick=()=>answerSms(ch.parentNode.dataset.id,+ch.dataset.i))}
function seedForumHistory(){if(!S||typeof FORUM_HISTORY==='undefined'||(S.phase==='prologue'&&!S.flags.nameRevealed))return;S.feed=S.feed||[];const missing=FORUM_HISTORY.filter(f=>!S.feed.some(p=>p.id===f.id&&p.loop===S.loop)).map(f=>({id:f.id,turn:1,loop:S.loop,read:1}));S.feed=missing.concat(S.feed)}
function feedStale(f){if(!f||typeof f.cond!=='function')return false;const m=String(f.cond).match(/(^|[^!])!\s*s\.flags\.\w+/g);return !!m&&m.some(x=>S.flags[x.replace(/^.*s\.flags\./,'')])}
function appFeed(b){seedForumHistory();if(S.phase==='prologue')PH.tab=1;const tab=PH.tab||0;const posts=(S.feed||[]).filter(p=>p.loop===S.loop&&FEED[p.id]&&!feedStale(FEED[p.id])&&((FEED[p.id].c==='forum')===(tab===1))).slice().reverse();
  b.innerHTML=`<div class="ph-seg"><button class="${tab?'':'on'}" data-t="0">朋友圈</button><button class="${tab?'on':''}" data-t="1">恒永论坛</button></div>`+(tab?'':`<div class="mo-cover"><img src="assets/phone/moments_cover.webp" alt=""></div>`)+
   (posts.length?posts.map(p=>{const f=FEED[p.id];const key=p.id+'@'+p.loop;const liked=S.likes[key];const cm=S.likes['cm:'+key];const forum=f.c==='forum';
    const nm=forum?(f.who||'匿名同学'):cname(f.c);const likes=(f.likes||rnd(9)+2)+(liked?1:0);
    return `<div class="post ${forum?'forum':''}" data-k="${key}"><div class="po-h">${forum?`<div class="av anon">匿</div>`:avatar(f.c)}<div><b>${nm}</b><small>${f.published||dateStr(p.turn)}${f.history?' · 旧帖':''}${forum?' · '+(f.board||'校园杂谈'):''}</small></div></div>
     <div class="po-t">${f.text}</div>${f.img?`<div class="po-img ${f.img}"><span>${f.imgt||''}</span></div>`:''}
     <div class="po-a"><button class="like ${liked?'on':''}" data-id="${p.id}"><img class="po-ic" src="assets/phone/like.png" alt="赞">${likes}</button>${f.cm&&cm===undefined?f.cm.map((o,i)=>`<button class="cmt" data-id="${p.id}" data-i="${i}"><img class="po-ic" src="assets/phone/comment.png" alt="">${o.t}</button>`).join(''):''}</div>
     ${f.replies?`<div class="po-c">${f.replies.filter(r=>!r.minTurn||S.turn>=r.minTurn).map(r=>`<div><b>${r.who}：</b>${r.text}</div>`).join('')}</div>`:''}
     ${cm!==undefined&&f.cm?`<div class="po-c"><div><b>你：</b>${f.cm[cm].t}</div>${f.cm[cm].back?`<div><b>${nm}：</b>${f.cm[cm].back}</div>`:''}</div>`:''}</div>`}).join(''):`<div class="ph-empty">${tab?'论坛今天很安静。':'还没有动态。<br>认识的人会在这里发生活碎片。'}</div>`);
  (S.feed||[]).forEach(p=>{if(p.loop===S.loop&&FEED[p.id]&&((FEED[p.id].c==='forum')===(tab===1)))p.read=1});
  if(S.phase==='prologue'){const seg=b.querySelector('.ph-seg');if(seg)seg.remove()}
  $$('#ph-body .ph-seg button').forEach(x=>x.onclick=()=>phoneGo('feed',null,+x.dataset.t));
  $$('#ph-body .like').forEach(x=>x.onclick=()=>likePost(x.dataset.id));
  $$('#ph-body .cmt').forEach(x=>x.onclick=()=>commentPost(x.dataset.id,+x.dataset.i))}
function likePost(id){const key=id+'@'+S.loop;if(S.likes[key])return;const before=JSON.parse(JSON.stringify(S));S.likes[key]=1;S.stats.likes++;const f=FEED[id];
  if(f.c!=='forum'&&R(f.c)){addRel(f.c,1,'like');toast(`你给${cname(f.c)}点了赞 ♥`,'o')}else toast('点赞 +1','b');if(f.fx)addFx(f.fx);achCheck();persistItemUse(before);renderPhone()}
function commentPost(id,i){const key='cm:'+id+'@'+S.loop;if(S.likes[key]!==undefined)return;const before=JSON.parse(JSON.stringify(S));S.likes[key]=i;const o=FEED[id].cm[i];const f=FEED[id];
  if(o.rel&&R(f.c)){addRel(f.c,o.rel,'comment');toast(`${cname(f.c)} ${'♥'.repeat(o.rel>=4?2:1)}`,'o')}if(o.tag&&R(f.c))addTag(f.c,o.tag[0],o.tag[1],'comment-tag');if(o.fx)addFx(o.fx);persistItemUse(before);renderPhone()}
function postFeed(force){seedForumHistory();if(typeof FEED==='undefined')return;S.feed=S.feed||[];const have=new Set(S.feed.filter(p=>p.loop===S.loop).map(p=>p.id));
  const ok=Object.entries(FEED).filter(([id,f])=>!have.has(id)&&(f.c==='forum'||known(f.c)||(CHARS[f.c]&&CHARS[f.c].noRel&&ALIAS[f.c]&&isMet(f.c)))&&(!f.min||S.turn>=f.min)&&(!f.max||S.turn<=f.max)&&(()=>{try{return !f.cond||f.cond(S)}catch(e){return false}})());
  const ch=ok.filter(([id,f])=>f.c!=='forum'),fo=ok.filter(([id,f])=>f.c==='forum');
  const pick=a=>{const p=a[rnd(a.length)];S.feed.push({id:p[0],turn:S.turn,loop:S.loop});};
  if(ch.length&&(force||Math.random()<.85))pick(ch);if(ch.length>3&&Math.random()<.4)pick(ch.filter(([id])=>!S.feed.some(p=>p.id===id&&p.loop===S.loop)).length?ch.filter(([id])=>!S.feed.some(p=>p.id===id&&p.loop===S.loop)):ch);
  if(fo.length&&(force||Math.random()<.55))pick(fo)}
G.postFeed=postFeed;
function relProg(c){const r=R(c);if(!r||!r.stage)return null;if(r.stage>=4)return {done:1};
  if(r.stage===3){return {t:Math.min(1,r.tags.length/7),k:1,p:Math.min(1,r.pts/(c==='xu'?120:130)),deep:1}}
  const need=c==='xu'?({1:{tags:2,cats:2,pts:30},2:{tags:4,cats:3,pts:70}})[r.stage]:STAGE_NEED[r.stage];const cats=new Set(r.tags.map(t=>t.cat)).size;return {t:Math.min(1,r.tags.length/need.tags),k:Math.min(1,cats/need.cats),p:Math.min(1,r.pts/need.pts)}}
function lockedAv(c){const img=HAND_AV[c]?`<img class="hav-i" src="${avSrc(c,true)}" alt="">`:`<img class="hav-i sil" src="${avSrc(c)}">`;return `<div class="av-lk"><div class="av hav">${img}</div><img class="lk" src="assets/avatar/lock.png" alt=""></div>`}
function appContacts(b){b.innerHTML=[...REL_CHARS,'yun'].map(c=>{const ch=CHARS[c];const r=R(c);const met=ch.noRel||(r&&r.stage)||S.flags['met_'+c];
  if(!met||!isMet(c))return `<div class="ct-card unk">${lockedAv(c)}<div class="ct-m"><div class="ct-n">${displayName(c)}<span class="ct-s grey">还不知道名字</span></div><div class="ct-h">${(typeof MEET_HINT!=='undefined'&&MEET_HINT[c])||'还没有认识这个人。'}</div></div></div>`;
  if(ch.noRel)return `<div class="ct-card" data-c="${c}">${avatar(c)}<div class="ct-m"><div class="ct-n">${displayName(c)}<span class="ct-s grey">辅导员</span></div><div class="ct-h">不参与关系系统。今天也在某个地方倒霉，然后帮别人办妥手续。</div></div></div>`;
  const pg=relProg(c);const where=(WHERE_PREF[c]||[]).filter((x,i,a)=>a.indexOf(x)===i).map(l=>LOCS[l].n).join('/');
  const bar=(v,n)=>`<div class="ct-bar"><span>${n}</span><i><b style="width:${Math.round(v*100)}%"></b></i></div>`;
  return `<div class="ct-card" data-c="${c}" style="--cc:${ch.color||'#E87D52'}">${avatar(c)}<div class="ct-m"><div class="ct-n">${displayName(c)}<span class="ct-s">${r.stage?ch.stages[r.stage-1]:'只是见过'}</span>${r.memory?'<span class="ct-s mem">记得你</span>':''}</div>
   <div class="ct-pips">${[1,2,3,4].map(i=>`<i class="${i<=r.stage?'on':''} ${i===4&&S.loop===1?'lock':''}"></i>`).join('')}<small>${ATTR_N[ch.attr]} · 「${ch.ability}」</small></div>
   ${pg&&!pg.done?(pg.deep?(S.loop===1?'<div class="ct-lock">关系完成：本周目系统锁定</div>':bar(pg.t,'经历')+bar(pg.p,'羁绊')):bar(pg.t,'经历')+bar(pg.k,'类型')+bar(pg.p,'亲近')):pg&&pg.done?'<div class="ct-done">关系完成</div>':''}
   <div class="ct-tags">${r.tags.slice(-3).map(t=>`<span>${t.n}</span>`).join('')||'<span class="none">还没有共同经历</span>'}</div>
   <div class="ct-w">周末常去：${where}</div></div></div>`}).join('');
  $$('#ph-body .ct-card[data-c]').forEach(p=>p.onclick=()=>openProfile(p.dataset.c))}
function appMemo(b){const tab=PH.tab||0;
  let h=`<div class="ph-seg"><button class="${tab===0?'on':''}" data-t="0">见面提示</button><button class="${tab===1?'on':''}" data-t="1">系统笔记</button><button class="${tab===2?'on':''}" data-t="2">异常线索</button></div>`;
  if(tab===0){const ap=activeAppts();
    h+=ap.map(a=>`<div class="memo appt"><b>约定 · ${a.ev==='xu_hb'?'周六下午':'下个周末'}</b>${cname(a.c)} · ${LOCS[a.loc].n}<small>${a.ev==='xu_hb'?'周六下午':'周末'}去${LOCS[a.loc].n}，做任何事都会赴约。放鸽子会伤感情。</small></div>`).join('');
    h+=REL_CHARS.map(c=>{const t=memoHint(c);return t?`<div class="memo"><b>${cname(c)}</b>${t}</div>`:''}).join('');
    const nm=Object.entries(MILESTONES).filter(([t])=>+t>=S.turn).slice(0,3);
    h+=`<div class="memo ms"><b>接下来的日程</b>${nm.map(([t,n])=>`${dateStr(+t)}　${n}`).join('<br>')||'—'}</div>`}
  else if(tab===1){h+=S.notes.length?S.notes.slice().reverse().map(n=>`<div class="note"><b>LOOP:${String(n.loop).padStart(2,'0')} · ${dateStr(n.turn)}</b><br>${n.t}</div>`).join(''):'<div class="ph-empty">（空白页。）</div>'}
  else{const cl=typeof CLUES!=='undefined'?CLUES:[];const got=cl.filter(x=>S.seen[x.id]);const cats=new Set(got.map(x=>x.k));
    h+=`<div class="memo ms"><b>线索 ${got.length}/${cl.length}</b>来源：${['数据','物品','回声'].map(k=>`<span class="cl-k ${cats.has(k)?'on':''}">${k}</span>`).join('')}<small>${S.story.fake?'':'有些东西，好像没有被重置。'}</small></div>`;
    h+=cl.map(x=>S.seen[x.id]?`<div class="memo clue"><b>[${x.k}] ${x.n}</b>${x.d}</div>`:`<div class="memo clue off"><b>[？] ？？？</b>还没有发现。</div>`).join('')}
  b.innerHTML=h;if(S.phase==='prologue'){const seg=b.querySelector('.ph-seg');if(seg)seg.remove()}
  $$('#ph-body .ph-seg button').forEach(x=>x.onclick=()=>phoneGo('memo',null,+x.dataset.t))}
function memoHint(c){if(typeof HINTS==='undefined')return '';const r=R(c);
  if(!r.stage&&!S.flags['met_'+c])return (typeof MEET_HINT!=='undefined'&&MEET_HINT[c])||'';
  if(!r.stage)return HINTS[c][0];
  if(r.stage>=4)return HINTS[c][4]||'你们之间，已经不需要提示了。';
  if(r.stage===3){if(S.loop===1)return HINTS[c][3]+'<small>（这一轮，关系无法再往前了。）</small>';return HINTS[c][3]+(canStage(c,4)?'<small class="hot">——有什么事快要发生了。</small>':'')}
  return HINTS[c][r.stage]+(canStage(c,r.stage+1)?'<small class="hot">——关系快要有变化了。多和TA待在一起。</small>':'')}
function appCal(b){const tbl=(S.loop===1?FIRST_YEAR:CAL.map((_,i)=>i+1)).map((t,i)=>{const c=CAL[t-1];const m=MILESTONES[t];return `<div class="cd ${t===S.turn?'cur':''} ${t<S.turn?'past':''} ${m?'ms':''}"><b>${i+1}</b><span>${c[1]}${c[2]}</span>${m?`<em>${m}</em>`:c[3]?`<small>${c[3]}</small>`:''}</div>`}).join('');
  let plan='';const lp=S.lastPlan;
  if(lp&&lp.loop===S.loop){const days=['一','二','三','四','五'];const rows=['上午','下午','晚上'];plan=`<div class="cal-plan"><b>${lp.turn===S.turn?'本回合':'上回合'}安排 · ${dateStr(lp.turn)}</b><table><tr><th></th>${days.map(d=>`<th>${d}</th>`).join('')}</tr>${rows.map((r,ri)=>`<tr><th>${r}</th>${days.map((d,ci)=>{const it=lp.items.find(x=>x.row===ri&&x.col===ci);return `<td class="${it?'c-'+SUB[it.id].cat:''}">${it?SUB[it.id].n:''}</td>`}).join('')}</tr>`).join('')}</table></div>`}
  else plan='<div class="cal-plan"><b>工作日安排</b><small>在笔记本里排好日程后，这里会显示课表。</small></div>';
  b.innerHTML=`<div class="cal-y">2025.06 — 2026.06 · LOOP:${String(S.loop).padStart(2,'0')}</div><div class="cal24">${tbl}</div>${plan}`}
function appStatus(b){const bar=(n,v,cl)=>`<div class="st-row"><span>${n}</span><i class="${cl||''}"><b style="width:${clamp(v,0,100)}%"></b></i><em>${v}</em></div>`;
  const day=!!(S.wk&&S.wk.day),onDay=day&&G.phone_&&G.phone_.onMap(),canA=($('#scr-sched').classList.contains('on')||onDay)&&S.free>0;
  b.innerHTML=`<div class="st-top"><img src="assets/nanface/${S.will<30?'tired':S.will>70?'smile':'calm'}.png"><div><b>${G.pname()}</b><small>\u6052\u6c38\u5927\u5b66${S.major?' · '+(MAJORS.find(m=>m.id===S.major)?.n||''):''}</small><div class="st-mood">${S.will<25?'快撑不住了':S.health<30?'身体在抗议':S.will>70?'状态不错':'还行'}</div></div></div>
   ${stateBadges()}<div class="st-sec">六维属性</div>${ATTRS.map(a=>bar(a.n,S[a.k])).join('')}
   <div class="st-sec">生存${S.chitu?` · 吃土（${S.chitu} 期）`:""}</div><p class="ph-tip">低意志累计 ${S.lowCount}/3 · 意志 ≤35 每回合最多计一次，三次住院。</p>${bar('意志',S.will,'w')}${bar('健康',S.health,'h')}${bar('毕设',S.thesis,'t')}
   <div class="st-kv"><span>金钱<b>¥${S.money}</b></span>${day?`<span>这回合<b>${S.wk.slots} 段</b></span>`:`<span>行动点<b>${apLimit()}</b></span>`}<span>挂科<b>${S.fails}</b></span><span>过劳<b>${S.overwork}/3</b></span></div>
   ${S.free?`<button class="ph-btn" ${canA?'':'disabled'} id="st-alloc">分配属性点（${S.free}）${canA?'':`<small>${S.loop===1?'回到校园里就能分配':'在日程笔记本界面可分配'}</small>`}</button>`:''}`;
  const x=$('#st-alloc');if(x&&canA)x.onclick=()=>{if(onDay)return phoneGo('attr');closePhone();hudAct('attr')}}
function appBag(b){const gl=giftList();const tools=Object.keys(S.tools||{}).filter(k=>S.tools[k]&&ITEM[k]);
  const cons=Object.keys(S.inv||{}).filter(k=>S.inv[k]>0&&ITEM[k]&&ITEM[k].cat!=='gift');
  const consH=`<div class="st-sec">消耗品 · ${S.wk?'周末自由行动中，可以使用':'可随时使用（加时段类仅限周末）'}${S.buff?' · 生效中：'+S.buff.t:''}</div>${cons.length?cons.map(k=>{const it=ITEM[k];return `<div class="bag-t bag-c">${pixIcon(it.icon,it.pal,40)}<div><b>${it.n} ×${S.inv[k]}</b><small>${useInfo(it)}</small></div><button class="ph-btn bag-use" data-i="${k}" ${it.slot&&!S.wk?'disabled':''}>使用</button></div>`}).join(''):'<div class="ph-empty sm">背包里没有消耗品。便利店、咖啡店里买的东西会先放进这里。</div>'}`;
  b.innerHTML=consH+`<div class="st-sec">礼物 · ${giftCount()} 件</div>${gl.length?`<div class="bag-g">${gl.map(g=>`<div class="bag-i" title="${nameSub(g.it.desc)}">${pixIcon(g.it.icon,g.it.pal,48)}<b>${g.it.n}</b><small>×${g.n}</small></div>`).join('')}</div><button class="ph-btn" id="bag-give">送礼物</button>`:'<div class="ph-empty sm">空空的。周末去花店、咖啡店、便利店逛逛吧。</div>'}
   <div class="st-sec">道具 · 永久效果</div>${tools.length?tools.map(k=>`<div class="bag-t">${pixIcon(ITEM[k].icon,ITEM[k].pal,40)}<div><b>${ITEM[k].n}</b><small>${ITEM[k].passive||''}</small></div></div>`).join(''):'<div class="ph-empty sm">还没有道具。</div>'}
   <div class="st-sec">口袋里</div><div class="bag-t"><div class="pocket">纸</div><div><b>半张涂鸦</b><small>一扇门。门后面是什么，被撕掉了。${S.loop>1?'——这一轮，撕口的形状好像变了。':''}</small></div></div>`;
  const x=$('#bag-give');if(x)x.onclick=()=>giftMenu();$$('#ph-body .bag-use').forEach(e=>e.onclick=()=>{if(useItem(e.dataset.i))phoneGo('bag')})}
function appDex(b){const m=meta();const tab=PH.tab||0;const EL=typeof ENDING_LIST!=='undefined'?ENDING_LIST:[];const AL=typeof ACH!=='undefined'?ACH:[];
  let h=`<div class="ph-seg"><button class="${tab?'':'on'}" data-t="0">结局 ${EL.filter(e=>m.endings[e.k]).length}/${EL.length}</button><button class="${tab?'on':''}" data-t="1">成就 ${AL.filter(a=>m.ach[a.id]).length}/${AL.length}</button></div>`;
  if(!tab)h+=EL.map(e=>{const u=m.endings[e.k];return `<div class="dex ${u?'':'off'} ${e.cls||''}"><div class="dx-ic">${u?e.g:'？'}</div><div><b>${u?e.t:'？？？'}</b><small>${u?e.d:'达成条件：'+e.hint}</small>${u?`<em>首次：LOOP:${String(u.loop).padStart(2,'0')} · 达成 ${u.n} 次</em>`:''}</div></div>`}).join('');
  else h+=`<div class="ach-g">${AL.map(a=>{const u=m.ach[a.id];return `<div class="ach ${u?'':'off'}" title="${a.d}"><i>${u?a.g:'？'}</i><b>${u||!a.hide?a.n:'？？？'}</b><small>${u||!a.hide?a.d:'隐藏成就'}</small></div>`}).join('')}</div>`;
  b.innerHTML=h;if(S.phase==='prologue'){const seg=b.querySelector('.ph-seg');if(seg)seg.remove()}
  $$('#ph-body .ph-seg button').forEach(x=>x.onclick=()=>phoneGo('dex',null,+x.dataset.t))}
function appSave(b){const can=S.phase==='main';b.innerHTML=`<div class="ph-tip">存档记录的是<b>最近安全进度</b>：日程安排和周末地图保存当前状态；剧情从最近检查点恢复，已使用物品的消耗和收益会保留。</div>`+[1,2,3].map(i=>{const r=loadRaw('s'+i);return `<div class="slot-c ${r?'':'empty'}"><div><b>槽位 ${i}</b><small>${slotLabel(r)}</small></div><button class="ph-btn sm" data-i="${i}" ${can?'':'disabled'}>保存</button></div>`}).join('')+
  `<div class="slot-c auto"><div><b>自动存档</b><small>${slotLabel(loadRaw('auto'))}</small></div></div>`;
  $$('#ph-body .slot-c .ph-btn').forEach(x=>x.onclick=async()=>{const i=+x.dataset.i;const snap=loadRaw('auto');if(!snap)return toast('还没有自动存档');if(loadRaw('s'+i)){const k=await modal(`<h3>覆盖槽位${i}？</h3>`,[{t:'覆盖',c:'orange'},{t:'取消',c:'grey'}]);if(k!==0)return}if(manualSave('s'+i)){toast('已保存到槽位'+i,'b');renderPhone()}})}
function appLoad(b){const opts=['auto','s1','s2','s3'];b.innerHTML=`<div class="ph-tip">读档会放弃当前进度，回到所选存档标注的进度。</div>`+opts.map(k=>{const r=loadRaw(k);return `<div class="slot-c ${r?'':'empty'}"><div><b>${k==='auto'?'自动存档':'槽位 '+k[1]}</b><small>${slotLabel(r)}</small></div><button class="ph-btn sm blue" data-k="${k}" ${r?'':'disabled'}>读取</button></div>`}).join('');
  $$('#ph-body .slot-c .ph-btn').forEach(x=>x.onclick=async()=>{const k=await modal('<h3>读取这个存档？</h3><p>当前未保存的进度会丢失。</p>',[{t:'读取',c:'orange'},{t:'取消',c:'grey'}]);if(k===0)loadSlot(x.dataset.k)})}
function appSet(b){const seg=(k,arr)=>`<div class="set-seg" data-k="${k}">${arr.map(([v,n])=>`<button class="${CFG[k]===v?'on':''}" data-v="${v}">${n}</button>`).join('')}</div>`;
  b.innerHTML=`<div class="set-r"><b>文字速度</b>${seg('speed',[[0,'瞬间'],[1,'快'],[2,'中'],[3,'慢']])}</div>
   <div class="set-r"><b>自动播放间隔</b>${seg('auto',[[1,'短'],[2,'中'],[3,'长']])}</div>
   <div class="set-r"><b>自动播放</b>${seg('_auto',[[1,'开'],[0,'关']])}</div>
   <div class="set-r"><b>快进</b>${seg('_fast',[[1,'开'],[0,'关']])}<small>只快进已读对白，遇到未读文本自动停止。点击剧情画面即可退出快进，该次点击不会继续跳过一句。选项、判定补救和手机仍等待操作。</small></div>
   <div class="set-r"><b>快进时跳过回合结算弹窗</b>${seg('skipSum',[[1,'跳过'],[0,'显示']])}</div>
   <div class="set-r"><b>全屏</b>${seg('full',[[1,'开'],[0,'关']])}</div><div class="set-r"><b>提示音</b>${seg('sound',[[1,'开'],[0,'关']])}</div>
   <div class="set-r"><b>快捷键</b><small>空格/回车：下一句　M：打开手机　F11：全屏　Esc/右键：返回</small></div>
   <button class="ph-btn grey" id="set-title">回到标题</button>`;
  $$('#ph-body .set-seg').forEach(sg=>sg.querySelectorAll('button').forEach(x=>x.onclick=()=>{const k=sg.dataset.k,v=+x.dataset.v;
    if(k==='_auto'){AUTO=!!v;if(AUTO)FAST=false}else if(k==='_fast'){setFastMode(!!v)}else if(k==='full'){setFull(v)}else{CFG[k]=v;saveCfg()}syncFastBtn();beep(1000,.03);renderPhone()}));
  $$('#ph-body .set-seg[data-k=_auto] button').forEach(x=>x.classList.toggle('on',+x.dataset.v===(AUTO?1:0)));
  $$('#ph-body .set-seg[data-k=_fast] button').forEach(x=>x.classList.toggle('on',+x.dataset.v===(FAST?1:0)));
  $('#set-title').onclick=async()=>{const i=await modal('<h3>回到标题？</h3><p>本回合开始时已自动存档。</p>',[{t:'取消',c:'grey'},{t:'回到标题',c:'orange'}]);if(i===1){closePhone();toTitle()}}}
function appLog(b){b.innerHTML=`<div class="log-l">${S.log.slice(-90).reverse().map(l=>`<div>${l}</div>`).join('')}</div>`}
function syncFastBtn(){const f=$('[data-act=skip]');if(f){f.textContent=FAST?'停止快进':'快进';f.classList.toggle('on',FAST)}const a=$('[data-act=auto]');if(a){a.textContent=AUTO?'停止自动':'自动';a.classList.toggle('on',AUTO)}}
G.syncFastBtn=syncFastBtn;

const META_KEY='bzgk_meta';
function meta(){try{return Object.assign({endings:{},ach:{},cleared:0},JSON.parse(localStorage.getItem(META_KEY)||'{}'))}catch(e){return {endings:{},ach:{},cleared:0}}}
function saveMeta(m){try{localStorage.setItem(META_KEY,JSON.stringify(m))}catch(e){}}
function unlockEnding(k){const m=meta();const isNew=!m.endings[k];m.endings[k]=m.endings[k]||{t:Date.now(),loop:S.loop,n:0};m.endings[k].n++;m.endings[k].last=S.loop;saveMeta(m);return isNew}
function ach(id){if(typeof ACH==='undefined')return;const A=ACH.find(a=>a.id===id);if(!A)return;const m=meta();if(m.ach[id])return;m.ach[id]={t:Date.now(),loop:S?S.loop:0};saveMeta(m);if(S){S.achLoop=S.achLoop||[];S.achLoop.push(id)}toast('成就解锁：「'+A.n+'」','o');beep(1320,.08)}
function achCheck(){if(!S||typeof ACH==='undefined')return;const m=meta();ACH.forEach(a=>{if(!m.ach[a.id]&&a.chk){let ok=false;try{ok=a.chk(S,G)}catch(e){}if(ok)ach(a.id)}})}
G.meta=meta;G.ach=ach;G.achCheck=achCheck;G.resetMeta=()=>localStorage.removeItem(META_KEY);

function showCg(st){return new Promise(res=>{const c=$('#cg');c.className='on '+(st.mode||'');
  const line=readingLine('cg',JSON.stringify([st.tag||'',nameSub(st.title||''),nameSub(st.cap||'')]));currentLine=line;if(FAST&&!line.wasRead)setFastMode(false,false);
  $('#cg-bg').className='bg bg-'+(st.bg||'black');
  const fs=st.chars||[];const n=fs.length;const H=n<=1?980:n===2?900:n===3?820:740;const sp=Math.min(430,1320/Math.max(n,1));
  $('#cg-figs').innerHTML=fs.map((f,i)=>{const p=spritePath(f.c,f.face);if(!p)return '';const h=Math.round(H*(f.c==='nan'?1.2:1)*(f.s||1));const w=Math.round(h*582/1080);const cx=800+(i-(n-1)/2)*sp+(f.dx||0);
    return `<img class="cg-fig ${f.dim?'dim':''}" src="${p}" style="left:${Math.round(cx-w/2)}px;width:${w}px;height:${h}px;bottom:${-Math.round(h*(f.c==='nan'?.22:.16))}px;${f.flip?'transform:scaleX(-1);':''}animation-delay:${i*120}ms">`}).join('');
  $('#cg-tag').textContent=st.tag||'';$('#cg-title').innerHTML=nameSub(st.title||'');$('#cg-cap').innerHTML=nameSub(st.cap||'');$('#cg-cap').style.display=st.cap?'':'none';
  if(st.cap)logLine((st.tag?'['+st.tag+'] ':'')+String(st.cap).replace(/<[^>]+>/g,''));
  const g=GEN;let done=false;const t0=Date.now();
  const fin=()=>{if(done)return;done=true;c.onclick=null;clearInterval(iv);rememberLine(line);if(currentLine===line)currentLine=null;res()};
  c.onclick=()=>{if(!overlayOpen()&&Date.now()-t0>250)fin()};
  const iv=setInterval(()=>{if(done)return;if(g!==GEN){clearInterval(iv);return}if(overlayOpen())return;const el=Date.now()-t0;if((FAST&&el>400)||(AUTO&&el>2800+(st.cap||'').length*30))fin()},60)})}
function hideCg(){$('#cg').className=''}
G.showCg=showCg;


function openProfile(c){const ch=CHARS[c];if(!ch||(!ch.noRel&&!isMet(c))){console.warn('openProfile: unknown or unmet char',c);return}const r=R(c);let h=`<button class="pf-close">×</button><div class="pf-spr"><img src="assets/${ch.dir}/${ch.def}.webp" alt="${ch.n}"></div><div class="pf-main">`;
  if(ch.noRel){h+=`<h2>${displayName(c)}<span class="pf-attr">辅导员</span></h2><div class="pf-stage">“叶老师”</div><p style="font-size:21px;line-height:1.7">${ch.intro}</p><div class="pf-sec">他的答案</div><p style="font-size:21px">“${ch.answer}”</p><div class="pf-sec">备注</div><p style="font-size:19px;color:#7a6c60">不参与关系系统，不继承记忆。每一轮都会以不同方式倒霉，然后帮助别人。</p>`}
  else{h+=`<h2>${displayName(c)}<span class="pf-attr">${ATTR_N[ch.attr]}${c==='duan'?'（金钱）':''}</span><span class="pf-attr" style="background:var(--blue)">「${ch.ability}」</span></h2>`;
    h+=`<div class="pf-stage">${r.stage?'关系称呼：'+ch.stages[r.stage-1]:'关系称呼：只是见过'}</div><div class="pf-stages">${ch.stages.map((n,i)=>{if(i<r.stage)return `<span class="on">${n}</span>`;if(i===3&&S.loop===1)return `<span class="lock">本周目无法抵达</span>`;return `<span>？？？</span>`}).join('')}</div>`;
    h+=`<p style="font-size:20px;line-height:1.7">${ch.intro}</p>`;
    h+=`<div class="pf-sec">共同经历</div><div class="pf-tags">${r.tags.length?r.tags.map(t=>`<span>【${t.n}】</span>`).join(''):'<span style="border-style:dotted;color:#999">还没有一起经历过什么</span>'}</div>`;
    {const gk=(S.giftKnow||{})[c]||{};const gp=GIFT_PREF[c];const all=[...gp.love,...gp.like,...(gp.hate||[])];const T={love:['超喜欢','lv-love'],like:['喜欢','lv-like'],meh:['普通','lv-meh'],hate:['不喜欢','lv-hate']};
     const ids=[...all.filter(x=>ITEM[x]),...Object.keys(gk).filter(x=>!all.includes(x))];
     h+=`<div class="pf-sec">喜好礼物 · 已知 ${Object.keys(gk).length}</div><table class="gift-tb">${ids.map(x=>{const k=gk[x];return k?`<tr><td>${pixIcon(ITEM[x].icon,ITEM[x].pal,32)}</td><td>${ITEM[x].n}${ITEM[x].sp===c?' <em>★</em>':''}</td><td><span class="${T[k][1]}">${T[k][0]}</span></td></tr>`:`<tr class="unk"><td><span class="q">？</span></td><td>？？？</td><td>？？？</td></tr>`}).join('')}</table>`}
    h+=`<div class="pf-sec">核心能力「${ch.ability}」</div>${ch.abil.map((a,i)=>`<div class="pf-ab ${i<r.stage?'':'off'}"><b>${i<r.stage?ch.stages[i]:'？？？'}</b>　${i<r.stage?a:'关系更深之后才会知道。'}</div>`).join('')}`;
    if(r.stage>=2)h+=`<div class="pf-sec">${displayName(c)}的答案</div><p style="font-size:20px">“${ch.answer}”</p>`;}
  h+='</div>';$('#pf-inner').innerHTML=h;$('#profile').classList.add('on');$('.pf-close').onclick=()=>$('#profile').classList.remove('on')}
G.openProfile=openProfile;

let vnState={npc:null,face:null,nan:'default',nanOn:true};
function spritePath(c,f){const ch=CHARS[c];if(c==='nan')return `assets/nan/${f||'default'}.webp`;if(!ch||!ch.dir)return null;const fs=FACES[c]||[];return `assets/${ch.dir}/${fs.includes(f)?f:ch.def}.webp`}
const PRE={};function preloadChar(c){if(PRE[c]||!CHARS[c])return;PRE[c]=1;(FACES[c]||[]).forEach(f=>{const i=new Image();i.src=spritePath(c,f)})}
function setNpc(c,f){const img=$('#spr-npc'),ph=$('#spr-ph');vnState.npc=c;if(c)preloadChar(c);if(!c){img.classList.add('hide');ph.classList.remove('on');return}
  const p=spritePath(c,f);if(p){img.src=p;img.classList.remove('hide');ph.classList.remove('on')}else{img.classList.add('hide');ph.textContent=CHARS[c]?displayName(c):c;ph.classList.add('on')}vnState.face=f}
function setNan(f,on=true){vnState.nan=f||vnState.nan;vnState.nanOn=on;const i=$('#spr-nan');i.src=spritePath('nan',vnState.nan);i.classList.toggle('hide',!on)}
function setBg(bg,place){if(bg==='dormday'&&!/宿舍/.test(place||''))bg='home';if(/楼梯间/.test(place||''))bg='stairs';if(bg==='dorm'&&/夜|23:|晚|熄灯/.test(place||''))bg='nightdorm';$('#vn-bg').className='bg bg-'+bg;$('#vn-place').textContent=place||''}
let advance=null,currentLine=null;
function setFastMode(enabled,notify=true){
 if(enabled&&currentLine&&!currentLine.wasRead){FAST=false;syncFastBtn();if(notify)toast('未读剧情，已停止快进','b');return false}
 FAST=!!enabled;if(FAST)AUTO=false;syncFastBtn();dispatchEvent(new CustomEvent('game-playback-change',{detail:{fast:FAST}}));return FAST;
}
function rememberLine(line){if(!line||line.gen!==GEN)return;const m=meta();m.readLines=m.readLines||{};m.readLines[line.key]=1;saveMeta(m)}
function readingLine(who,text){const key=JSON.stringify([who||'',text]);return {key,wasRead:!!meta().readLines?.[key],gen:GEN}}
document.addEventListener('click',e=>{if(!FAST||!e.target.closest('#wrap')||e.target.closest('button,[role="button"],input,select,textarea,#dice-panel,#vn-choices'))return;setFastMode(false);e.preventDefault();e.stopImmediatePropagation()},true);

let TYPE=null;
function typeOut(el,text){return new Promise(res=>{const sp=[0,12,28,52][CFG.speed]||0;if(!sp||FAST||!text){el.textContent=text;res();return}
  let i=0;el.textContent='';const fin=()=>{if(!TYPE)return;clearTimeout(TYPE.t);el.textContent=text;TYPE=null;res()};
  const step=()=>{if(!TYPE)return;if(FAST)return fin();if(overlayOpen()){TYPE.t=setTimeout(step,80);return}i+=1;el.textContent=text.slice(0,i);if(i>=text.length){TYPE=null;res();return}TYPE.t=setTimeout(step,sp)};
  TYPE={fin,t:setTimeout(step,sp)}})}
function autoMs(len){const k=CFG.auto||2;return [0,600,1100,1800][k]+len*[0,22,40,65][k]}
function waitClick(len=20){const g=GEN;return new Promise(r=>{advance=r;const t0=Date.now();let held=t0;
  const iv=setInterval(()=>{if(advance!==r||g!==GEN){clearInterval(iv);return}
    if(overlayOpen()||TYPE){held=Date.now();return}
    const since=Date.now()-held;
    if((FAST&&since>=70)||(AUTO&&!FAST&&since>=autoMs(len))){clearInterval(iv);advance=null;r()}},35)})}
function vnAdvance(){if(FAST){setFastMode(false);return}if(overlayOpen())return;if(TYPE){TYPE.fin();return}if(advance){const a=advance;advance=null;a()}}
$('#vn-box').onclick=()=>vnAdvance();
function closeLayers(){closeBag(true);$('#phone').classList.remove('on');$('#profile').classList.remove('on')}
function closeTopLayer(){if(window.StoryReader?.active){StoryReader.close();return}if($('#modal').classList.contains('on'))return dismissModal();const gal=$('#gal');if(gal&&gal.classList.contains('on')){const view=gal.querySelector('.gal-view');if(view){if(G.uiMotion)G.uiMotion.remove(view);else view.remove();}else gal.classList.remove('on');return}if($('#profile').classList.contains('on')){$('#profile').classList.remove('on');return}if($('#bag').classList.contains('on'))return closeBag();if($('#phone').classList.contains('on')){if(PH.app==='sms'&&PH.sub)return phoneGo('sms');if(PH.app!=='home')return phoneGo('home');closePhone()}}
addEventListener('keydown',e=>{if(e.defaultPrevented)return;if(e.target.closest('input,textarea,select'))return;if(e.key===' '||e.key==='Enter'){if(e.target.closest('button,[role="button"]')||overlayOpen()||$('#vn-choices').classList.contains('on'))return;if(advance||TYPE){e.preventDefault();vnAdvance()}}
  if(e.key==='Escape'){e.preventDefault();closeTopLayer()}
  if((e.key==='m'||e.key==='M')&&S&&!overlayOpen()&&!$('#scr-title').classList.contains('on'))openPhone()});
addEventListener('contextmenu',e=>{e.preventDefault();closeTopLayer()});
async function say(st){
  hideCg();
  show('scr-vn');$('#vn-date').textContent=S&&S.phase!=='prologue'?`LOOP:${String(S.loop).padStart(2,'0')} · ${dateStr()}`:'';
  const who=st.who;const nm=$('#vn-name'),tx=$('#vn-text');nm.className='';tx.className='';
  if(st.nan!==undefined)setNan(st.nan,true);
  if(who==='nan'){nm.textContent=G.pname();nm.className='nan';if(st.face)setNan(st.face,true);$('#spr-nan').classList.remove('dim');$('#spr-npc').classList.add('dim')}
  else if(who&&CHARS[who]){firstMeet=!isMet(who);nm.textContent=displayName(who);nm.classList.toggle('alias',firstMeet);if(vnState.npc!==who||st.face)setNpc(who,st.face||(vnState.npc===who?vnState.face:CHARS[who].def));$('#spr-npc').classList.remove('dim');$('#spr-nan').classList.add('dim')}
  else if(who==='sys'){nm.textContent='系统';nm.className='sys';tx.className='sys'}
  else if(who){nm.textContent=who;$('#spr-npc').classList.add('dim');$('#spr-nan').classList.add('dim')}
  else{nm.textContent='';tx.className='narr';$('#spr-nan').classList.remove('dim');$('#spr-npc').classList.add('dim')}
  let text=nameSub(typeof st.text==='function'?st.text(S):st.text,st.introduces?who:null);if(typeof st.text!=='function'&&typeof text==='string'){if(G.pname()==='你')text=text.split('\u5357\u5366\u67ef同学').join('你');text=text.split('\u5357\u5366\u67ef').join(G.pname())}
  const line=readingLine(who,text);currentLine=line;if(FAST&&!line.wasRead)setFastMode(false,false);
  nanFace(who==='nan'?(st.face||vnState.nan):null);
  logLine((nm.textContent?nm.textContent+'：':'')+text);
  await typeOut(tx,text);
  await waitClick(text.length);
  rememberLine(line);if(currentLine===line)currentLine=null;
  if(st.introduces&&who&&CHARS[who]&&!isMet(who))meetChar(who);
  if(who&&CHARS[who]&&ALIAS[who]&&isMet(who)&&S.loop===1&&window.CharacterUI){
    S.flags.introShown=S.flags.introShown||{};
    if(!S.flags.introShown[who]){S.flags.introShown[who]=true;await CharacterUI.showIntro(who)}
  }
}
function canPreviewChoices(){return stg('jiang')>=1}
function choiceEffects(steps,initial){
 const fx={};let check=null,uncertain=false;
 const add=f=>{if(!f||typeof f!=='object'){uncertain=true;return}for(const [k,v] of Object.entries(f))if(typeof v==='number')fx[k]=(fx[k]||0)+v};
 if(initial)add(initial);
 for(const st of steps||[]){
  if(st.t==='fx'){if(typeof st.fx==='function')break;add(st.fx)}
  else if(st.t==='check'){if(!Object.values(fx).some(Boolean)&&!uncertain)check=st;break}
  else if(['choice','if','fn','stage','attr'].includes(st.t))break;
 }
 return {fx,check};
}
function choicePreview(o){
 if(!canPreviewChoices())return '';
 const {fx,check}=choiceEffects(o.steps,o.fx),parts=[];const effects=fmtFx(fx);if(effects)parts.push(effects);
 if(check){parts.push('基础成功率 '+calcP(check.spec)+'%');for(const [label,branch] of [['成功',check.ok],['失败',check.ng]]){const value=fmtFx(choiceEffects(branch).fx);if(value)parts.push(label+'：'+value)}}
 return parts.join(' · ');
}
G.canPreviewChoices=canPreviewChoices;G.choicePreview=choicePreview;
function choose(opts){hideCg();return new Promise(res=>{
  const box=$('#vn-choices');let page=0;
  const visible=opts.map((o,index)=>({o,index,ok:!o.cond||o.cond(S)})).filter(x=>!x.o.hide||x.ok);
  const pages=Math.max(1,Math.ceil(visible.length/3));
  function draw(){
    box.innerHTML='';box.dataset.page=page;box.dataset.pages=pages;
    const items=document.createElement('div');items.className='choice-page';
    visible.slice(page*3,page*3+3).forEach(({o,index,ok},slot)=>{
      const b=document.createElement('button');const text=String(typeof o.text==='function'?o.text(S):o.text);
      b.className='choice '+(/^[“"「]/.test(text)?'say':'think');b.style.setProperty('--slot',slot);
      b.textContent=text;const preview=choicePreview(o);if(preview){const detail=document.createElement('small');detail.className='choice-preview';detail.textContent=preview;b.appendChild(detail)}b.disabled=!ok;
      b.onclick=()=>{box.classList.remove('on');res(index)};items.appendChild(b);
    });box.appendChild(items);
    const footer=document.createElement('div');footer.className='choice-footer';
    if(FAST){const h=document.createElement('span');h.className='choice-pause';h.textContent='快进暂停 · 等你选择';footer.appendChild(h)}
    if(pages>1){const prev=document.createElement('button');prev.className='choice-turn';prev.textContent='上一组';prev.disabled=page===0;prev.onclick=()=>{page--;draw()};footer.appendChild(prev);
      const count=document.createElement('span');count.className='choice-count';count.setAttribute('aria-live','polite');count.textContent=`${page+1} / ${pages}`;footer.appendChild(count);
      const next=document.createElement('button');next.className='choice-turn next';next.textContent=page<pages-1?'看看其他想法 →':'回到第一组 ↺';next.onclick=()=>{page=(page+1)%pages;draw()};footer.appendChild(next);
    }box.appendChild(footer);
  }
  draw();box.classList.add('on');
})}

const DIE_NAMES={xu:['走神','划重点','互相提问','共同计划'],jiang:['在开会','帮你问问','内部消息','流程老手'],li:['发呆','换个角度','配色建议','灵感速写'],duan:['在算别的账','算笔账','压价','砍单'],jin:['掉线','一起休息','并肩跑','互相监督'],fa:['实验中','再试一次','对照组','意外发现']};
function charFaces(c){const st=stg(c),n=DIE_NAMES[c];
  if(st<=1)return [{l:n[0],b:0},{l:n[0],b:0},{l:n[1],b:c==='jin'?0:5,sp:c==='jin'?'rest':''},{l:n[2],b:10}];
  if(st===2)return [{l:n[0],b:0},{l:n[1],b:10,sp:c==='jin'?'rest':''},{l:n[2],b:10},{l:n[3],b:15}];
  return [{l:n[1],b:10},{l:n[2],b:15},{l:n[3],b:15},{l:n[3],b:20}];}
function riskOf(p){return p>=75?[0,'低风险']:p>=50?[1,'中风险']:p>=25?[2,'高风险']:[3,'极高风险']}
function toolBonus(spec){const a=[].concat(spec.attr);const t=S.tools||{};let b=0;if(buffHits(spec))b+=S.buff.n;if(t.sketchbook&&(a.includes('chuang')||spec.domain==='创意'))b+=5;if(t.kneepad&&(a.includes('ti')||spec.domain==='体质'))b+=5;if(t.clover&&(a.includes('yun')||spec.domain==='幸运'))b+=5;return b}
function calcP(spec){const v=attrVal(spec.attr);let p=Math.round(50+(v-spec.dc)*2.5+(S.yun-15)*0.2+(spec.bonus||0)+toolBonus(spec)-debuffPenalty(spec));return clamp(p,5,95)}
G.calcP=calcP;
function attrLabel(a){return Array.isArray(a)?a.map(k=>ATTR_N[k]).join('+'):ATTR_N[a]}
async function check(spec){hideCg();
  const dp=$('#dice-panel');dp.classList.remove('res-ok','res-ng');show('scr-vn');
  let p=calcP(spec);const [rc,rn]=riskOf(p);const bf=buffHits(spec)?S.buff:null;if(bf){S.buff=null;toast('背包道具加成生效：'+bf.t,'o')}
  const dc=DOMAIN[spec.domain];const helper=dc&&stg(dc)>=1?dc:null;dp.dataset.helper=helper||'';
  const infoChar={学业:'xu',校园:'jiang',金钱:'duan'}[spec.domain];
  const reveal=(infoChar&&stg(infoChar)>=1)||S.flags.reveal;
  const v=attrVal(spec.attr);
  let info=`主判定：<b>${attrLabel(spec.attr)}</b>（${v}）　领域：${spec.domain||'—'}<br>风险等级：<span class="risk r${rc}">${rn}</span>`;
  if(reveal&&infoChar){const ch=CHARS[infoChar];info+=`<br><span class="dp-info">「${ch.ability}」${displayName(infoChar)}：成功率 <b>${p}%</b>　主要风险：${spec.risk||'判定属性不足'}${spec.domain==='金钱'&&spec.net?'　净收益 '+spec.net:''}</span>`}
  else if(reveal)info+=`<br><span class="dp-info">成功率 ${p}%</span>`;
  if(helper)info+=`<br><span class="dp-info">人物介入：${displayName(helper)}（${CHARS[helper].stages[stg(helper)-1]}）会投一枚介入骰</span>`;
  const head=`<div class="dp-head"><span>判定 · ${spec.label||'事件'}</span><span>${S.flags.reveal||reveal?p+'%':'d100'}</span></div>`;
  dp.innerHTML=`${head}<div class="dp-body">${info}<div class="dice-row">${helper?`<div class="die char" id="d-char">?<small>${displayName(helper)}</small></div>`:''}<div class="die" id="d-main">?<small>d100</small></div></div><div class="dp-btns"><button class="btn orange" id="d-go">掷骰</button></div></div>`;
  dp.classList.add('on');
  await new Promise(resolve=>{const go=$('#d-go');let started=false;const start=()=>{if(started)return;started=true;go.disabled=true;go.setAttribute('aria-busy','true');dp.dispatchEvent(new CustomEvent('judgment-start'));resolve()};go.onclick=start;if(FAST)setTimeout(start,50)});
  let face=null;
  if(helper){const fs=charFaces(helper);face=fs[rnd(fs.length)];const d=$('#d-char');d.classList.add('roll');await sleep(FAST?30:600);d.classList.remove('roll');d.innerHTML=`${face.l}<small>${face.b?'+'+face.b+'%':'—'}</small>`;p=clamp(p+face.b,5,97)}
  const roll=async()=>{const d=$('#d-main');d.classList.add('roll');for(let i=0;i<(FAST?2:12);i++){d.innerHTML=(1+rnd(100))+'<small>d100</small>';await sleep(45)}d.classList.remove('roll');const r=1+rnd(100);d.innerHTML=r+'<small>需要 ≤ '+p+'</small>';return r};
  let r=await roll();let ok=r<=p;
  const body=dp.querySelector('.dp-body');
  const resLine=async()=>{let el=body.querySelector('.dp-res');if(!el){el=document.createElement('div');body.insertBefore(el,body.querySelector('.dp-btns'))}el.className='dp-res '+(ok?'ok':'ng');el.textContent=ok?(r<=Math.max(5,p/5)?'大成功！':'成功'):(r>=96?'大失败……':'失败');popBurst(dp,ok,ok?r<=Math.max(5,p/5):r>=96);dp.dispatchEvent(new CustomEvent('judgment-result',{detail:{ok,value:r,threshold:p}}));await G.judgmentUI?.whenReady()};
  await resLine();
  let result=ok?'ok':'ng';
  const month=monthOf(S.turn),sem=semesterOf(S.turn);
  while(!ok){
    const opts=[{t:'接受结果',c:'grey',k:'accept'}];
    if(stg('fa')>=1){const used=S.month['fa'+month]||0;const cost=used?10:5;if(used<2&&(used===0||stg('fa')>=2))opts.push({t:`再找叶乏莫试一次`,c:'blue',k:'fa',cost})}
    if(spec.domain==='学业'&&stg('xu')>=3&&!S.sem['xu'+sem])opts.push({t:'和徐辞分担失误',c:'blue',k:'xu'});
    if(spec.domain==='校园'&&stg('jiang')>=3&&!S.sem['jiang'+sem])opts.push({t:'找江彦回问问',c:'blue',k:'jiang'});
    if(spec.domain==='创意'&&stg('li')>=1)opts.push({t:'换个视角（李伊绵）',c:'orange',k:'li'});
    if(face&&face.sp==='rest')opts.push({t:'和宋锦一起歇会儿',c:'orange',k:'jin'});
    if(opts.length===1)break;
    const bt=dp.querySelector('.dp-btns');bt.innerHTML=opts.map((o,i)=>`<button class="btn ${o.c}" data-i="${i}">${o.t}</button>`).join('');
    if(FAST)toast('快进暂停：判定失败，选择补救方式','b');
    const k=await new Promise(res=>{bt.querySelectorAll('.btn').forEach(b=>b.onclick=()=>res(opts[+b.dataset.i]))});
    if(k.k==='accept')break;
    if(k.k==='fa'){addFx({will:-k.cost});S.month['fa'+month]=(S.month['fa'+month]||0)+1;const old=r;r=await roll();if(stg('fa')>=2&&old<r){r=old;$('#d-main').innerHTML=r+'<small>保留较优落点 · 需要 ≤ '+p+'</small>'}if(stg('fa')>=2&&S.month['fa'+month]>=1)addTag('fa','样本污染','实验');ok=r<=p;await resLine();continue}
    if(k.k==='xu'){S.sem['xu'+sem]=1;addFx({will:-8});p=clamp(p+15,5,97);r=await roll();ok=r<=p;await resLine();if(ok)toast('徐辞：“这次的错，我也有份。”','b');break}
    if(k.k==='jiang'){S.sem['jiang'+sem]=1;S.apDebt+=1;toast(S.wk&&S.wk.day?'欠了江彦回一个人情：下回合少一个上午':'下回合行动点-1');p=clamp(p+20,5,97);r=await roll();ok=r<=p;await resLine();break}
    if(k.k==='li'){result='alt';break}
    if(k.k==='jin'){result='rest';break}
  }
  if(ok)result='ok';
  G.lastCrit=ok?(r<=Math.max(5,p/5)?'great':null):(r>=96?'fumble':null);
  if(G.lastCrit==='fumble'&&result!=='ok'&&typeof fumbleSave==='function'){const fs=fumbleSave(spec,S,stg,sem);if(fs){G.lastCrit=null;G.fumbleSaved=fs;if(fs.to==='alt')result='alt';const el=body.querySelector('.dp-res');if(el)el.textContent='大失败 → 已转为普通失败（'+displayName(fs.who)+'）'}}
  if(!ok&&stg('fa')>=3&&Math.random()<.3){addTag('fa','意外发现','实验');addFx({yun:2})}
  if(ok&&spec.domain==='创意'&&stg('li')>=2&&Math.random()<.5){addFx({will:4});toast('李伊绵：“包装一下会更好看哦。”','b')}
  const bt=dp.querySelector('.dp-btns');bt.innerHTML=`<button class="btn orange" id="d-close">继续</button>`;
  await new Promise(res=>{$('#d-close').onclick=res;if(FAST)setTimeout(res,40)});
  dp.classList.remove('on');
  logLine(`判定「${spec.label}」${result==='ok'?'成功':'失败'}（${r}/${p}）`);
  return result;
}
G.check=check;
G.mobileBack=()=>{if(overlayOpen()){closeTopLayer();return true}if($('#dice-panel').classList.contains('on')){toast('请先完成这次判定');return true}return false};

async function run(steps){
  if(!steps)return;
  if(typeof steps==='function')steps=steps(S);
  const g=GEN;
  for(const st of steps){
    if(g!==GEN)return HANG();
    if(!st)continue;
    if(S&&S.ending&&!st.force)return;
    switch(st.t){
      case 'narr':await narrMode(st);break;
      case 'say':if(NARR.on){await narrSay(st);break}if($('#cg').classList.contains('on'))hideCg();await say(st);break;
      case 'bg':hideCg();setBg(st.bg,st.place);if(st.npc!==undefined)setNpc(st.npc,st.face);if(st.nan!==undefined)setNan(st.nan||'default',!!st.nan);show('scr-vn');break;
      case 'show':setNpc(st.who,st.face);break;
      case 'nan':setNan(st.face,st.on!==false);break;
      case 'fx':addFx(typeof st.fx==='function'?st.fx(S):st.fx,st.quiet);break;
      case 'tag':addTag(st.c,st.tag,st.cat);break;
      case 'rel':addRel(st.c,st.n);break;
      case 'stage':await setStage(st.c,st.n);break;
      case 'msg':pushMsg(st.c,st.text,st.me);break;
      case 'note':pushNote(typeof st.text==='function'?st.text(S):st.text);break;
      case 'flag':S.flags[st.k]=st.v===undefined?1:st.v;break;
      case 'card':if(NARR.on&&NARR.skip)break;await card(st.html,st.ms);break;
      case 'wait':await sleep(FAST?20:st.ms);break;
      case 'if':await run((typeof st.c==='function'?st.c(S):st.c)?st.then:st.else);break;
      case 'fn':{const r=await st.fn(S,G);if(Array.isArray(r))await run(r);break}
      case 'choice':{const i=await choose(st.opts);const o=st.opts[i];if(o.fx)addFx(o.fx);await run(o.steps);break}
      case 'check':{G.lastCrit=null;G.fumbleSaved=null;const r=await check(st.spec);const crit=G.lastCrit,saved=G.fumbleSaved;
        if(saved){await say({who:saved.who,face:saved.face,text:'“'+saved.text+'”'});if(saved.fx)addFx(saved.fx)}
        if(r==='ok')await run(st.ok);
        else if(r==='alt'){if(st.alt)await run(st.alt);else{await say({who:'li',face:'gentle',text:'“要不要换个角度？这张不当作品，当成周边的草图……我觉得也很可爱。”'});addFx({money:80,chuang:1,will:2});addTag('li','换过一个视角','创作')}}
        else if(r==='rest'){await say({who:'jin',face:'nervous',text:'“……算了，歇会儿吧。便利店，我请。”'});addFx({will:5});addRel('jin',4);if(st.ng)S._halveWill=true;await run(st.ng);S._halveWill=false}
        else{if(st.spec.domain==='体质'&&stg('jin')>=2)S._halveWill=true;await run(st.ng);S._halveWill=false}
        if(crit&&typeof critSteps==='function'){const cs=critSteps(st.spec,crit,r);if(cs.length)await run(cs)}
        if(st.after)await run(st.after);break}
      case 'attr':await attrScreen('alloc');show('scr-vn');break;
      case 'phone':openPhone(st.app);await new Promise(r=>{const iv=setInterval(()=>{if(!$('#phone').classList.contains('on')){clearInterval(iv);r()}},150)});break;
      case 'cg':await showCg(st);break;
      case 'ach':ach(st.id);break;
      case 'end':S.ending=st.kind;return;
    }
    if(S&&!S.ending&&S.phase==='main'&&S.loop>1&&(S.will<=0||S.health<=0||S.overwork>=3)){S.ending=S.will<=0?'collapse':'overwork';return}if(S&&S.phase==='main')firstLoopCollapse();
  }
}
G.run=run;

const NARR={on:false,skip:false};
function narrEl(){let o=$('#narr');if(o)return o;o=document.createElement('div');o.id='narr';o.className='narr-layer';
  o.innerHTML='<div class="narr-photo"><img alt=""></div><div class="narr-lines"></div><div class="narr-ctrl"><button type="button" class="narr-btn" data-n="fast">快进</button><button type="button" class="narr-btn" data-n="skip">跳过 ›</button></div>';
  o.addEventListener('click',e=>{const b=e.target.closest('.narr-btn');if(b){e.stopPropagation();
    if(b.dataset.n==='skip'){NARR.skip=true;if(TYPE)TYPE.fin();if(advance){const a=advance;advance=null;a()}}
    else{setFastMode(!FAST,false);b.classList.toggle('on',FAST)}return}vnAdvance()});
  ($('#scr-vn')||document.body).appendChild(o);return o}
function narrSleep(ms){return NARR.skip?Promise.resolve():sleep(FAST?Math.min(ms,60):ms)}
async function narrImg(src){const o=narrEl(),ph=o.querySelector('.narr-photo'),im=ph.querySelector('img');
  if(ph.classList.contains('on')){ph.classList.remove('on');await narrSleep(600)}
  o.querySelector('.narr-lines').innerHTML='';
  if(!src){ph.dataset.src='';return}
  const ok=await new Promise(r=>{const t=new Image();t.onload=()=>r(true);t.onerror=()=>r(false);t.src=src});
  if(!ok){ph.dataset.src='';return} // 图未就绪：优雅地不显示，不出破图
  im.src=src;ph.dataset.src=src;void ph.offsetWidth;ph.classList.add('on');await narrSleep(900)}
async function narrMode(st){
  if(st.on===true){NARR.on=true;NARR.skip=false;show('scr-vn');const o=narrEl();o.querySelector('.narr-lines').innerHTML='';o.querySelector('.narr-photo').classList.remove('on');
    const fb=o.querySelector('[data-n=fast]');if(fb)fb.classList.toggle('on',FAST);o.classList.add('on');document.body.classList.add('narr-active');return}
  if(st.on===false){const o=narrEl();if(!NARR.skip)await narrImg(null);o.classList.remove('on');o.querySelector('.narr-photo').classList.remove('on');o.querySelector('.narr-lines').innerHTML='';NARR.on=false;NARR.skip=false;document.body.classList.remove('narr-active');return}
  if(!NARR.on)return;
  if('img' in st){if(!NARR.skip)await narrImg(st.img);return}
  if(st.clear)narrEl().querySelector('.narr-lines').innerHTML=''}
async function narrSay(st){
  let text=nameSub(typeof st.text==='function'?st.text(S):st.text,null);if(typeof st.text!=='function'&&typeof text==='string')text=text.split('\u5357\u5366\u67ef').join(G.pname());
  if(NARR.skip)return;const line=readingLine(null,text);currentLine=line;if(FAST&&!line.wasRead)setFastMode(false,false);logLine(text);
  const box=narrEl().querySelector('.narr-lines');
  const hasImg=!!narrEl().querySelector('.narr-photo.on');
  if(hasImg)box.innerHTML='';else while(box.children.length>=4)box.firstChild.remove();
  const ln=document.createElement('div');ln.className='narr-line pro-line';ln.textContent=text;box.appendChild(ln);
  void ln.offsetWidth;ln.classList.add('on');
  await waitClick(text.length+10);rememberLine(line);if(currentLine===line)currentLine=null;}
G.narr=narrMode;


function eligible(ev){if(window.XuProgression&&!XuProgression.allowed(ev,S))return false;if(ev.once!==false&&S.seen[ev.id+'@'+S.loop])return false;if(ev.loop&&!ev.loop.includes(S.loop))return false;try{return !ev.cond||ev.cond(S)}catch(e){console.error(ev.id,e);return false}}
let currentEventId=null;
async function playEvent(ev){if(window.XuProgression&&!XuProgression.enter(ev,S,currentEventId))return false;const parentEvent=currentEventId;currentEventId=ev.id;try{S.seen[ev.id+'@'+S.loop]=1;S.seen[ev.id]=(S.seen[ev.id]||0)+1;logLine('— 事件：'+(ev.title||ev.id));
  setNpc(null);setNan('default',true);
  if(ev.title&&!ev.noTitle)await card(`<div class="small">${dateStr()}</div><div class="mid">${ev.title}</div>`,1100);
  await run(ev.steps);}finally{currentEventId=parentEvent}}
G.playEvent=playEvent;
function pool(trig){return EVENTS.filter(e=>[].concat(e.on||[]).includes(trig)&&eligible(e))}

async function newGame(){GEN++;resetUi();S=newState();FAST=false;AUTO=false;syncFastBtn();snapshotLoopStart();S.phase='prologue';await run(PROLOGUE);S.phase='main';await startLoop()}
function prepLoop(){S.phase='main';S.turn=1;S.ending=null;S.overwork=0;S.fails=0;S.month={};S.sem={};S.apDebt=0;
  ['kaiti','midterm','final','midcheck','defense','exhibit'].forEach(k=>delete S.flags[k]);
  snapshotLoopStart()}
async function startLoop(){prepLoop();await playTurn()}
G.newGame=newGame;
function firstLoopCollapse(){if(!S||S.loop!==1||S.ending||!(S.will<=0||S.health<=0||S.overwork>=3))return false;const why=S.will<=0?'意志':S.health<=0?'健康':'连续透支';hospitalize();S.health=Math.max(S.health,50);S.will=Math.max(S.will,65);S.overwork=0;S.stats.collapse=(S.stats.collapse||0)+1;toast(`${why}撑不住了：你被送进校医院，强制休养一回合`,'r');logLine(`一周目：${why}归零，住院休养。`);return true}
G.firstLoopCollapse=firstLoopCollapse;
function deathCheck(){firstLoopCollapse();if(S&&S.loop>1&&!S.ending&&(S.will<=0||S.health<=0||S.overwork>=3))S.ending=S.will<=0?'collapse':'overwork';return !!S.ending}
async function playTurn(resume=false){
  const g=GEN;
  if(resume&&S.resume?.at==='finalDefense'){S.ending='final';S._finalResume=true;return endLoop()}
  if(resume&&S.resume?.at==='recall'){S.resume=null;await openingRecall();if(g!==GEN)return;snapshotLoopStart();resume=false}
  if(S.turn>24){S.turn=24;S.ending=S.loop===1?'fail':null;return endLoop()}
  if(S.hospitalSkipTurn===S.turn){S.resume=null;save('auto');await card('<div class=big>住院休养</div><p>本回合暂停日程，下一回合返回校园。</p>',1800);if(g!==GEN)return;S.hospitalSkipTurn=0;if(S.loop===1&&S.turn>=FIRST_YEAR[FIRST_YEAR.length-1]){S._hospitalTurn=true}else{S.turn=nextTurn();return playTurn()}}

  if(deathCheck())return endLoop();
  S.phase='main';
  const at=resume&&S.resume?.at;
  if(!at){
    S.resume=null;save('auto');
    const c=CAL[S.turn-1];
    await card(`<div class="small">LOOP:${String(S.loop).padStart(2,'0')}　第 ${roundNumber()} / ${roundLimit()} 回合</div><div class="big">${c[0]}年${c[1]}${c[2]}</div><div class="mid">${c[3]||'日常'}</div>`,1400);
    if(g!==GEN)return;
    await settleBills();if(g!==GEN)return;loanDun();willWatch();familyFollow();familyScheduled();
    if(S.loop>=2&&S.turn>=20)await card(`<div class="countdown-num">${25-S.turn}</div>`,1200);
    const starts=pool('start').sort((a,b)=>(b.prio||0)-(a.prio||0));
    for(const ev of starts){if(!eligible(ev))continue;await playEvent(ev);if(g!==GEN)return;if(S.ending)return endLoop()}
  }
  if(deathCheck())return endLoop();
  if(S.turn===24)return endLoop();
  if(S._hospitalTurn){delete S._hospitalTurn;S.turn=nextTurn();return playTurn()}
  let plan;
  if(at==='weekend')plan=S.resume.plan;
  else{
    const draft=at==='schedule'?S.resume:null;
    plan=await schedule(draft);if(g!==GEN)return;
    S.resume=null;
    S.lastPlan={turn:S.turn,loop:S.loop,items:plan.items.map(p=>({id:p.id,row:p.row,col:p.col}))};
    await resolvePlan(plan);if(g!==GEN)return;if(S.ending)return endLoop();
    await activityEvents(plan);if(g!==GEN)return;if(S.ending)return endLoop();
  }
  await weekend(plan,at==='weekend');if(g!==GEN)return;if(S.ending)return endLoop();
  S.resume=null;
  await turnEnd(plan);if(g!==GEN)return;if(S.ending)return endLoop();
  S.turn=nextTurn();
  return playTurn();
}
G.playTurn=playTurn;

async function resolvePlan(plan){
  const tot={};const add=(fx)=>{for(const [k,v] of Object.entries(fx)){tot[k]=(tot[k]||0)+v}};
  const lines=[];const month=monthOf(S.turn);
  let duanMode=null;
  for(const p of plan.items){const sub=SUB[p.id];const fx={...sub.fx};
    if(fx.money==='stall'){fx.money=40+S.cai*3+rnd(120)-(Math.random()<.2?120:0)}
    if(sub.cat==='work'&&stg('duan')>=2&&!S.month['duan'+month]&&fx.money>0){S.month['duan'+month]=1;
      const i=await modal(`<h3>宋缎 ·「算笔账」</h3><p>这个月第一次兼职（${sub.n}），宋缎发来一条语音：“压成本还是提收益？只能选一个。”</p>`,[{t:'提收益',c:'orange'},{t:'压成本',c:'blue'}]);
      duanMode=i===0?'up':'down';toast(duanMode==='up'?'本次兼职收入+40%':'本回合支出减半','b');if(duanMode==='up')fx.money=Math.round(fx.money*1.4)}
    if(p.row===2&&sub.cat==='study')fx.health=(fx.health||0)-1;
    add(fx)}
  if(duanMode==='down'&&tot.money){/*负支出减半*/}
  const spent=plan.items.filter(p=>SUB[p.id].fx.money<0).reduce((a,p)=>a+SUB[p.id].fx.money,0);
  if(duanMode==='down'&&spent<0)tot.money=(tot.money||0)-Math.round(spent/2);
  const unused=Math.max(0,plan.ap-plan.cost);const conv=Math.min(2,unused);plan.wk=2+conv;const restAp=unused-conv;if(restAp)add({will:restAp*2});
  if(S.tools&&S.tools.planner){add({will:1});lines.push('<div>手帐本：意志 +1</div>')}if(S.tools&&S.tools.thermos){add({health:1});lines.push('<div>保温杯：健康 +1</div>')}
  add({health:-3,will:-1});
  if(plan.over>0){add({health:-6*plan.over});S.overwork++;lines.push(`<div class="down">透支行动点 ${plan.over}：健康 -${6*plan.over}，过劳累计 ${S.overwork}/3</div>`)}
  if(S.money<0)add({will:-6});
  S.apDebt=0;
  const before={};Object.keys(tot).forEach(k=>before[k]=k==='money'?S.money:S[k]);
  addFx(tot,true);
  const cnt={};plan.items.forEach(p=>cnt[p.id]=(cnt[p.id]||0)+1);
  const html=`<h3>本回合结算 · ${dateStr()}</h3><div class="res-list">
   <div>安排：${Object.entries(cnt).map(([k,v])=>SUB[k].n+'×'+v).join('、')||'（全天休息）'}</div>
   <div>周末自由行动：<b>${plan.wk}</b> 个时段${conv?`（基础2 + 剩余行动点转换${conv}）`:'（基础2）'}${restAp?`　其余 ${restAp} 点：自由时间，意志 +${restAp*2}`:''}</div>
   <div>日常消耗：健康 -3　意志 -1${S.money<0?'　（负债焦虑：意志 -6）':''}</div>${lines.join('')}
   ${Object.entries(tot).filter(([k,v])=>v).map(([k,v])=>`<div>${ATTR_N[k]||k}：${k==='money'?'¥'+before[k]:before[k]} → <span class="${v>0?'up':'down'}">${k==='money'?'¥'+(k==='money'?S.money:S[k]):S[k]}（${v>0?'+':''}${v}）</span></div>`).join('')}
  </div>`;
  if(!(FAST&&CFG.skipSum))await modal(html,[{t:'继续',c:'orange'}]);else toast('本回合结算已记入手机「记录」','b');
  logLine('回合结算：'+fmtFx(tot));
  if(S.loop>1){if(S.will<=0)S.ending='collapse';else if(S.health<=0||S.overwork>=3)S.ending='overwork';}else firstLoopCollapse();
}
async function activityEvents(plan){
  const used=new Set(plan.items.map(p=>p.id)),cats=new Set(plan.items.map(p=>SUB[p.id].cat));
  let cand=[];
  used.forEach(id=>pool('sub:'+id).forEach(e=>cand.push({e,w:(e.prio||1)*10})));
  cats.forEach(k=>pool('cat:'+k).forEach(e=>{if(Math.random()<(e.chance||.45))cand.push({e,w:e.prio||1})}));
  if(Math.random()<.35)pool('rand').forEach(e=>{if(Math.random()<(e.chance||.5))cand.push({e,w:.5})});
  const contextual={jiang_c1:'jiang_office',fa_c1:'fa_lab'};
  pool('enc').forEach(e=>{
    const matches=!e.cat||[].concat(e.cat).some(k=>cats.has(k));
    const targeted=plan.items.some(p=>SUB[p.id].char===e.who);
    if(e.who&&e.who!=='xu'&&((matches&&(targeted||e.id===e.who+'_c1'))||used.has(contextual[e.id])))cand.push({e,w:(e.prio||1)*10});
  });
  if(Math.random()<.5){const enc=pool('enc').filter(e=>!e.cat||[].concat(e.cat).some(k=>cats.has(k)));if(enc.length){const e=enc[rnd(enc.length)];cand.push({e,w:(e.prio||1)*.8})}}
  cand.sort((a,b)=>b.w-a.w+(Math.random()-.5)*.1);
  const seen=new Set();let n=0;
  for(const {e} of cand){if(n>=2)break;if(seen.has(e.id)||!eligible(e)||(window.XuSchedule&&!XuSchedule.weekdayEventAllowed(e,plan)))continue;seen.add(e.id);await playEvent(e);n++;if(S.ending)return}
}
async function turnEnd(plan){
  const ex=plan.items.some(p=>SUB[p.id].cat==='exercise');
  if(ex&&S.lastEx>0&&nextTurn({...S,turn:S.lastEx})===S.turn&&stg('jin')>=2)addTag('jin','互相监督','运动');
  if(ex)S.lastEx=S.turn;
  for(const ev of pool('end')){if(!eligible(ev))continue;await playEvent(ev);if(S.ending)return;break}
  const k=REL_CHARS.filter(c=>known(c));if(k.length&&Math.random()<.6){const c=k[rnd(k.length)];const arr=CHATTER[c]||[];if(arr.length)pushMsg(c,arr[rnd(arr.length)])}
  if(Math.random()<.7)sendSms();
  postFeed();achCheck();
}

let SCH=null;
function apLimit(){return S.maxap+(S.ti>=40?1:0)-S.apDebt}
function fixedCells(){const f={};const m=MILESTONES[S.turn];if(m&&S.turn!==1&&S.turn!==24)f[2*7+0]=m;for(let r=0;r<3;r++){f[r*7+5]=f[r*7+6]='WK'}return f} // 期中/期末等占用
function schedule(draft){return new Promise(res=>{SCH={grid:draft?.grid?.length===21?draft.grid.slice():Array(21).fill(null),cat:draft?.cat||0,sel:null,res,fixed:fixedCells()};S.resume={at:'schedule'};drawSchedule();show('scr-sched');checkpointSave()})}
function planCost(){const items=[];const month=monthOf(S.turn);let xuDisc=stg('xu')>=2&&!S.month['xu'+month];
  for(let col=0;col<7;col++)for(let row=0;row<3;row++){const i=row*7+col;const id=SCH.grid[i];if(!id)continue;let ap=SUB[id].ap;
    if(xuDisc&&SUB[id].cat==='study'&&ap>=2){ap-=1;xuDisc=false;items.push({id,row,col,i,ap,disc:1});continue}items.push({id,row,col,i,ap})}
  let cost=0;const lim=apLimit();items.forEach(it=>{cost+=it.ap;it.over=cost>lim});return {items,cost,ap:lim,over:Math.max(0,cost-lim)}}
function examNear(){const L=S.loop===1?FIRST_YEAR:CAL.map((_,i)=>i+1),n=L.indexOf(S.turn);return[[11,'midterm'],[15,'final']].some(([t,k])=>{const d=L.indexOf(t)-n;return(d===1||d===2)&&!S.flags[k]})}
function subAvail(s){if(s.char&&!known(s.char))return false;if(s.id==='cram'&&!examNear())return false;return true}
function subLocked(s){if(s.req)for(const [k,v] of Object.entries(s.req))if(S[k]<v)return `需要${ATTR_N[k]}≥${v}`;if(s.id==='demo'&&S.loop===1&&!S.flags.demoOk)return '';return ''}
function drawSchedule(){
  const tabs=$('#tabs');tabs.innerHTML='';const n=ACTS.length;const top=150,gap=104;
  ACTS.forEach((a,i)=>{const b=document.createElement('button');b.className='tab '+(i===SCH.cat?'orange':'blue');b.style.top=(top+i*gap)+'px';b.textContent=a.n;b.onclick=()=>{SCH.cat=i;SCH.sel=null;drawSchedule()};tabs.appendChild(b)});
  const list=$('#sub-list');const subs=ACTS[SCH.cat].subs.filter(subAvail);
  list.innerHTML=subs.map(s=>{const lk=subLocked(s);return `<div class="sub ${s.char?'char':''} ${SCH.sel===s.id?'sel':''} ${lk?'lock':''}" data-id="${s.id}" role="button" tabindex="0" aria-pressed="${SCH.sel===s.id}" aria-disabled="${!!lk}"><span class="sub-name">${s.n}</span><span class="ap">${s.ap}点</span><span class="eff">${lk||fmtFx(s.fx)}</span></div>`}).join('');
  $$('#sub-list .sub').forEach(d=>d.onclick=()=>{if(Date.now()-(SCH.noClick||0)<350)return;const s=SUB[d.dataset.id];if(subLocked(s)){toast(subLocked(s));return}SCH.sel=s.id;drawSchedule()});
  list.onscroll=syncThumb;syncThumb();
  $('#cal-head').innerHTML=WEEK.map((w,i)=>`<div class="wd ${i%2?'b':'o'}">${w}</div>`).join('');
  $('#cal-rows').innerHTML=ROWS.map(r=>`<div>${r}</div>`).join('');
  const pc=planCost();const overSet=new Set(pc.items.filter(i=>i.over).map(i=>i.i));
  const g=$('#cal-grid');g.innerHTML='';
  for(let row=0;row<3;row++)for(let col=0;col<7;col++){const i=row*7+col;const d=document.createElement('div');const id=SCH.grid[i];
    d.dataset.i=i;
    if(SCH.fixed[i]==='WK'){d.className='cell fixed wk';d.innerHTML=row===1?'<span class="wk-pin">📍</span>校园地图<br><small>周末自由行动</small>':'<small class="wk-mute">周末</small>'}
    else if(SCH.fixed[i]){d.className='cell fixed';d.textContent=SCH.fixed[i]}
    else if(id){d.className='cell c-'+SUB[id].cat+(overSet.has(i)?' over':'');d.textContent=SUB[id].n;d.title='点击移除'}
    else{d.className='cell empty'+(col>=5?' f':'');d.innerHTML='<span aria-hidden="true">＋</span><small>安排</small>'}
    d.setAttribute('role','button');d.tabIndex=0;d.setAttribute('aria-label',`周${WEEK[col]}${ROWS[row]}：${id?SUB[id].n+'，点击移除':SCH.fixed[i]==='WK'?'周末自由行动':SCH.fixed[i]||'空闲，点击安排'}`);
    d.onclick=()=>{if(Date.now()-(SCH.noClick||0)<350)return;if(SCH.fixed[i]==='WK')return toast('周末不排日程——工作日结束后，在校园地图上自由行动','b');if(SCH.fixed[i])return toast(SCH.fixed[i]+'：本回合固定日程');if(SCH.grid[i]){SCH.grid[i]=null}else if(SCH.sel){const t=planCost();if(t.cost+SUB[SCH.sel].ap>t.ap+3)return toast('再排就要通宵了——最多透支3点行动点');SCH.grid[i]=SCH.sel}else return toast('先在左侧选择一项安排');drawSchedule()};
    d.oncontextmenu=e=>{e.preventDefault();e.stopPropagation();SCH.grid[i]=null;drawSchedule()};
    if(id&&!SCH.fixed[i])d.onpointerdown=e=>startDrag(e,{id,from:i});
    g.appendChild(d)}
  $$('#sub-list .sub').forEach(d=>d.onpointerdown=e=>startDrag(e,{id:d.dataset.id,from:null}));
  const tot={};pc.items.forEach(it=>{for(const [k,v] of Object.entries(SUB[it.id].fx)){if(v==='stall'){tot.money=(tot.money||0)+(60+S.cai*3);continue}tot[k]=(tot[k]||0)+v}});
  let fx=`<b>行动点 ${pc.cost}/${pc.ap}</b><span class="plan-count">已安排 ${pc.items.length} 项</span>${pc.over?` <span class="down">（透支${pc.over}：健康-${pc.over*6}，过劳+1）</span>`:''}　`;
  if(SCH.sel){fx+=`选中：${SUB[SCH.sel].n}（${fmtFx(SUB[SCH.sel].fx)}）`}
  fx+=`<br>预计变化：${fmtFx(tot)||'尚未安排'}<div class="hint">${SCH.sel?'点击空格安排，点击已排项目移除；也可拖拽换位。':'先选左侧活动，再点空格安排；也可使用「系统推荐」。'}</div>`;
  if(pc.items.some(i=>i.disc))fx+=`　<span style="color:var(--blueD)">徐辞·共同计划：首次学习行动点-1</span>`;
  if(stg('duan')>=1){const end=S.money+(tot.money||0)-(S.turn%2===0?100:0)-(S.turn%2===0?100:0);fx+=`　<span style="color:${end<300?'#c0392b':'var(--blueD)'}">宋缎·算笔账：预计月底余额 ¥${end-100}${end<300?' ⚠':''}</span>`}
  $('#fx-bar').innerHTML=fx;
  drawHud();
}
function syncThumb(){const l=$('#sub-list');const t=$('#sub-thumb');const tr=$('#sub-track').clientHeight;const ratio=l.clientHeight/Math.max(l.scrollHeight,1);const h=Math.max(60,Math.min(tr,tr*ratio));t.style.height=h+'px';const maxS=l.scrollHeight-l.clientHeight;t.style.top=(maxS>0?(tr-h)*l.scrollTop/maxS:0)+'px'}
function drawHud(){const c=CAL[S.turn-1];const ms=Object.entries(MILESTONES).filter(([t])=>+t>=S.turn).slice(0,2).map(([t,n])=>`${n}：${dateStr(+t)}`).join('<br>');
  $('#side-hud').innerHTML=(S.loop>=2&&S.turn>=20?`<div class="hud-countdown" aria-label="倒计时">${25-S.turn}</div>`:'')+`<div class="hud-date"><span class="loop">LOOP:${String(S.loop).padStart(2,'0')}</span>${c[0]}年${c[1]}<br>${c[2]}<br><span style="font-size:15px;color:#888">第${roundNumber()}/${roundLimit()}回合</span></div>
  <div class="hud-row">剩余行动<b>${Math.max(0,apLimit()-planCost().cost)}<small> / ${apLimit()}</small></b></div><div class="hud-row">金钱<b>¥${S.money}</b></div>
  <div class="hud-row">意志<b>${S.will}</b></div><div class="hud-bar w"><i style="width:${S.will}%"></i></div>
  <div class="hud-row">健康<b>${S.health}</b></div><div class="hud-bar"><i style="width:${S.health}%"></i></div>
  ${S.overwork?`<div class="hud-row">过劳<b>${S.overwork}/3</b></div>`:''}
  <button class="hud-btn phone-btn" data-h="phone">手机 · 菜单${phoneBadgeAll()?`<i class="dot">${phoneBadgeAll()}</i>`:''}</button><button class="hud-btn" data-h="attr">属性${S.free?`（${S.free}点）`:''}</button><button class="hud-btn" data-h="people">通讯录</button><button class="hud-btn" data-h="save">存档</button><button class="hud-btn" data-h="title">标题</button>
  <div class="hud-ms">即将到来：<br>${ms||'—'}</div>`;
  $$('#side-hud .hud-btn').forEach(b=>b.onclick=()=>hudAct(b.dataset.h))}
async function hudAct(h){if(h==='attr'){await attrScreen('alloc');show('scr-sched');drawSchedule()}
  else if(h==='people'){openPhone('contacts')}
  else if(h==='phone')openPhone();
  else if(h==='save')saveMenu();
  else if(h==='title'){const i=await modal('<h3>回到标题？</h3><p>本回合开始时已自动存档。</p>',[{t:'取消',c:'grey'},{t:'回到标题',c:'orange'}]);if(i===1)toTitle()}}
$('#sb-clear').onclick=()=>{SCH.grid=SCH.grid.map(()=>null);drawSchedule()};
$('#sb-auto').onclick=()=>{autoPlan();drawSchedule();toast(S.loop>=2?'系统：“再按我说的来一次。……这次一定可以。”':Math.random()<.15?'系统：“按我说的来，准没错。”':'【系统辅助系统】已按最优方案排程。','b')};
$('#sb-ok').onclick=async()=>{const pc=planCost();if(!pc.items.length){const i=await modal('<h3>什么都不安排？</h3><p>整整半个月，躺平。</p>',[{t:'再想想',c:'grey'},{t:'就躺平',c:'orange'}]);if(i!==1)return}
  else if(pc.over){const i=await modal(`<h3>确定透支？</h3><p>安排超出行动点 ${pc.over} 点。健康 -${pc.over*6}，过劳累计 +1（达到3次会直接倒下）。</p>`,[{t:'再想想',c:'grey'},{t:'熬就熬',c:'orange'}]);if(i!==1)return}
  if(pc.items.some(i=>i.disc))S.month['xu'+monthOf(S.turn)]=1;
  const r=SCH.res;SCH.res=null;r(pc)};
function autoPlan(){SCH.grid=SCH.grid.map(()=>null);const lim=apLimit();let cost=0;const picks=[];
  const need=[];if(S.will<35)need.push('drama','sleep');if(S.health<40)need.push('sleep','stretch');
  const nextM=+Object.keys(MILESTONES).find(t=>+t>=S.turn)||24;if(nextM>=19)need.push('thesis');if(S.flags.jin_met&&!known('jin'))need.push('game');need.push('lib','run');if(S.money<500)need.push('tea');
  const active=REL_CHARS.filter(c=>known(c)&&(!R(c).done||EVENTS.some(e=>e.id.startsWith(c+'_')&&eligible(e)&&[].concat(e.on||[]).some(on=>on==='enc'||(on.startsWith('sub:')&&SUB[on.slice(4)]?.char===c))))),offset=active.length?(roundNumber()-1)%active.length:0;
  [...active.slice(offset),...active.slice(0,offset)].forEach(c=>{
    const live=c==='jin'&&EVENTS.find(e=>e.id==='jin_c1'&&eligible(e));
    const sub=live?SUB.game:Object.values(SUB).find(x=>x.char===c);if(sub)need.push(sub.id);
  });need.push('sketch','chat','sleep','lib');
  let idx=0;const order=[];for(let col=0;col<5;col++)for(let row=0;row<3;row++)order.push(row*7+col);
  for(const id of need){const s=SUB[id];if(subLocked(s)||(s.char&&!known(s.char)))continue;if(cost+s.ap>lim)continue;while(idx<order.length&&SCH.fixed[order[idx]])idx++;if(idx>=order.length)break;SCH.grid[order[idx]]=id;idx+=2;cost+=s.ap;if(idx>=order.length)idx=1}}

let radarVals=null;
function drawRadar(vals,ghost){const cv=$('#radar'),x=cv.getContext('2d');const W=612,c=W/2,R=220;x.clearRect(0,0,W,W);const n=6;
  const pt=(i,r)=>[c+r*Math.sin(Math.PI*2*i/n),c-r*Math.cos(Math.PI*2*i/n)];
  for(let k=1;k<=4;k++){x.beginPath();for(let i=0;i<n;i++){const [a,b]=pt(i,R*k/4);i?x.lineTo(a,b):x.moveTo(a,b)}x.closePath();x.strokeStyle='#d8cbbb';x.lineWidth=2;x.stroke()}
  for(let i=0;i<n;i++){const [a,b]=pt(i,R);x.beginPath();x.moveTo(c,c);x.lineTo(a,b);x.stroke()}
  const poly=(v,fill,stroke)=>{x.beginPath();v.forEach((val,i)=>{const [a,b]=pt(i,R*Math.max(.04,val/100));i?x.lineTo(a,b):x.moveTo(a,b)});x.closePath();x.fillStyle=fill;x.fill();x.strokeStyle=stroke;x.lineWidth=4;x.stroke()};
  if(ghost)poly(ghost,'rgba(200,200,200,.35)','#bbb');poly(vals,'rgba(85,187,218,.45)','#3C7FB3');
  x.fillStyle='#3A3A3A';x.font='bold 30px sans-serif';x.textAlign='center';x.textBaseline='middle';ATTRS.forEach((a,i)=>{const [p,q]=pt(i,R+48);x.fillText(a.n,p,q)})}
function attrScreen(mode){TQ.length=0;$('#toast').innerHTML='';return new Promise(res=>{
  const isInh=mode==='inherit';const slots=isInh?(S.loop===1?3:4)+(S.endKind==='endless'||S.endKind==='eternal'?1:0):0;
  const tmp={};ATTRS.forEach(a=>tmp[a.k]=0);let free=S.free;const sel=new Set();
  $('#at-portrait').innerHTML=`<img src="assets/nan/${isInh?'deadpan':'smile'}.webp">`;
  $('#at-title').textContent=isInh?'周目结算 · 选择继承':'属 性';
  const draw=()=>{
    if(isInh){$('#at-head').innerHTML=`<div class="col1">项目</div><div class="col2">本周目最终</div><div class="col3">当前</div><div class="col4">继承后</div><div class="col5">继承</div>`;
      $('#at-rows').innerHTML=INHERIT_OPTS.map(o=>{const cur=S[o.k];const inh=inhVal(o.k);return `<div class="arow"><div class="col1">${o.n}</div><div class="col2">${o.k==='money'?'':`<div class="abar"><i class="o" style="width:${cur}%"></i></div>`}</div><div class="col3">${o.k==='money'?'¥'+cur:cur}</div><div class="col4">${sel.has(o.k)?(o.k==='money'?'¥'+inh:inh):'<span style="color:#aaa">'+(o.k==='money'?'¥'+BASE.money:BASE[o.k])+'</span>'}</div><div class="col5"><button class="chk ${sel.has(o.k)?'on':''}" data-k="${o.k}">${sel.has(o.k)?'✔ 继承':'不继承'}</button></div></div>`}).join('');
      $$('#at-rows .chk').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(sel.has(k))sel.delete(k);else if(sel.size<slots)sel.add(k);else toast('继承槽位已满');draw()});
      $('#at-remain').innerHTML=`继承槽位<b>${slots-sel.size}</b>`;
      drawRadar(ATTRS.map(a=>sel.has(a.k)?inhVal(a.k):BASE[a.k]),ATTRS.map(a=>S[a.k]));
      $('#at-cards').innerHTML=[['学业优先','学识、交涉、创意——少挂科，多答辩。',['xue','jiao','chuang']],['生存优先','体质、金钱、幸运——活下来再说。',['ti','money','yun']],['系统推荐',S.loop>=2?'继承涨得最多的几项。……再多带一点走吧。':'【系统】继承本周目涨得最多的几项。','top']].map((q,i)=>`<div class="qcard" data-i="${i}"><h4>${q[0]}</h4><p>${q[1]}</p></div>`).join('');
      const qs=[['xue','jiao','chuang'],['ti','money','yun'],'top'];
      $$('#at-cards .qcard').forEach(c=>c.onclick=()=>{sel.clear();let ks=qs[+c.dataset.i];if(ks==='top')ks=ATTRS.map(a=>a.k).sort((a,b)=>(S[b]-S.loopStart[b])-(S[a]-S.loopStart[a]));ks.slice(0,slots).forEach(k=>sel.add(k));draw()});
      $('#ab-1').textContent='清空';$('#ab-2').textContent='全部放弃';$('#ab-3').textContent='确认继承';
    } else {
      $('#at-head').innerHTML=`<div class="col1">属性</div><div class="col2">数值</div><div class="col3">当前</div><div class="col4">本周目</div><div class="col5">分配</div>`;
      const rows=[...ATTRS,{k:'thesis',n:'毕设进度'}];
      $('#at-rows').innerHTML=rows.map(a=>{const v=S[a.k]+(tmp[a.k]||0);const d=v-(S.loopStart[a.k]??v);return `<div class="arow"><div class="col1">${a.n}</div><div class="col2"><div class="abar"><i class="${a.k==='thesis'?'o':''}" style="width:${v}%"></i></div></div><div class="col3">${v}</div><div class="col4">${d>=0?'+'+d:d}</div><div class="col5">${a.k==='thesis'?'<span style="font-size:16px;color:#999">靠“推进毕设”</span>':`<button class="pm m" data-k="${a.k}" data-d="-1" ${tmp[a.k]?'':'disabled'}>−</button><button class="pm p" data-k="${a.k}" data-d="1" ${free&&v<100?'':'disabled'}>+</button>`}</div></div>`}).join('');
      $$('#at-rows .pm').forEach(b=>b.onclick=()=>{const k=b.dataset.k,d=+b.dataset.d;if(d>0&&free>0&&S[k]+tmp[k]<100){tmp[k]++;free--}if(d<0&&tmp[k]>0){tmp[k]--;free++}draw()});
      $('#at-remain').innerHTML=`剩余点数<b>${free}</b>`;
      drawRadar(ATTRS.map(a=>S[a.k]+tmp[a.k]),ATTRS.map(a=>S.loopStart[a.k]??S[a.k]));
      const qs=[['学霸路线','全部点数投入学识。期末和答辩会感谢你。',{xue:1}],['均衡发展','平均分配到六项属性。',{xue:1,jiao:1,chuang:1,cai:1,ti:1,yun:1}],['系统推荐',recoText(),reco()]];
      $('#at-cards').innerHTML=qs.map((q,i)=>`<div class="qcard" data-i="${i}"><h4>${q[0]}</h4><p>${q[1]}</p></div>`).join('');
      $$('#at-cards .qcard').forEach(c=>c.onclick=()=>{const w=qs[+c.dataset.i][2];ATTRS.forEach(a=>{free+=tmp[a.k];tmp[a.k]=0});const ks=Object.keys(w);let i=0;while(free>0){const k=ks[i%ks.length];if(S[k]+tmp[k]<100){tmp[k]++;free--}i++;if(i>500)break}draw()});
      $('#ab-1').textContent='重置';$('#ab-2').textContent='返回';$('#ab-3').textContent='确认';
    }};
  function inhVal(k){if(k==='money')return Math.max(BASE.money,Math.round(BASE.money+(S.money-BASE.money)*.5));return Math.max(BASE[k],Math.round(BASE[k]+(S[k]-BASE[k])*.6))}
  draw();show('scr-attr');
  $('#ab-1').onclick=()=>{if(isInh)sel.clear();else{ATTRS.forEach(a=>{free+=tmp[a.k];tmp[a.k]=0})}draw()};
  $('#ab-2').onclick=()=>{if(isInh){sel.clear();draw();}else res(null)};
  $('#ab-3').onclick=()=>{if(isInh){const o={};sel.forEach(k=>o[k]=inhVal(k));res(o)}else{ATTRS.forEach(a=>S[a.k]+=tmp[a.k]);S.free=free;res(true)}};
  G._attrApi={sel,tmp,draw,quick:i=>$$('#at-cards .qcard')[i].click(),ok:()=>$('#ab-3').click()};
})}
G.attrScreen=attrScreen;
const MS_FLAG={1:'kaiti',11:'midterm',15:'final',19:'midcheck',23:'defense',24:'exhibit'};
function nextMs(){return +Object.keys(MILESTONES).find(t=>+t>S.turn||+t===S.turn&&!S.flags[MS_FLAG[t]])||23}
function reco(){const nm=nextMs();if(nm<=15)return {xue:2,ti:1};return {xue:1,jiao:1,chuang:1}}
function recoText(){return '下一节点：'+(MILESTONES[nextMs()]||'')}
async function endLoop(){}
function endGrade(kind){if(kind==='true'||kind==='wish')return '∞';if(kind==='collapse'||kind==='overwork'||kind==='jieshe')return 'E';if(kind==='fail')return 'D';
  const avg=ATTRS.reduce((a,x)=>a+S[x.k],0)/6;const rel=REL_CHARS.reduce((a,c)=>a+stg(c),0);const sc=avg+S.thesis*.3+rel*3+(kind==='perfect'?25:0)+(kind==='endless'||kind==='eternal'?10:0);
  return sc>=95?'S':sc>=75?'A':sc>=55?'B':'C'}
function settlement(){return Promise.resolve()}
function clueCount(){const cl=typeof CLUES!=='undefined'?CLUES:[];const got=cl.filter(x=>S.seen[x.id]);return {n:got.length,k:new Set(got.map(x=>x.k)).size}}
G.clueCount=clueCount;
async function trueFinish(kind){const m=meta();m.cleared=(m.cleared||0)+1;m.lastClear=kind||'true';saveMeta(m);
  await run(ENDING_CREDITS(S));
  try{localStorage.removeItem(KEY+'auto');localStorage.removeItem(KEY+'final')}catch(e){}
  toTitle()}

function giftCount(){return Object.entries(S.inv||{}).reduce((a,[k,v])=>a+(ITEM[k]&&ITEM[k].cat==='gift'?v:0),0)}
function giftList(){return Object.entries(S.inv||{}).filter(([k,v])=>v>0&&ITEM[k]&&ITEM[k].cat==='gift').map(([k,v])=>({it:ITEM[k],n:v}))}
function addItem(id,n=1){S.inv[id]=(S.inv[id]||0)+n;toast(`获得礼物【${ITEM[id].n}】`,'o')}
function giftLevel(c,id){const p=GIFT_PREF[c];if(!p)return 'meh';if(p.love.includes(id))return 'love';if(p.like.includes(id))return 'like';if((p.hate||[]).includes(id))return 'hate';return 'meh'}
function giveGift(c,id){if(!(S.inv[id]>0)||!canGift(c))return null;const before=JSON.parse(JSON.stringify(S));S.inv[id]--;const spW=ITEM[id].sp&&ITEM[id].sp!==c;const lv=spW?'meh':giftLevel(c,id);
  const gk='gn_'+c+'_'+id,gn=S.flags[gk]||0;S.flags[gk]=gn+1;const base=c==='xu'?(lv==='love'?8:lv==='like'?4:lv==='hate'?-3:1):(lv==='love'?14:lv==='like'?7:lv==='hate'?-3:spW?2:3);
  addRel(c,base>0?Math.max(gn>=4?0:1,Math.round(base/Math.pow(2,gn))):base,'gift');S.giftT[c]=S.turn;S.stats.gifts++;if(lv==='love')ach('love_gift');
  if(lv!=='hate'&&!R(c).tags.some(t=>t.cat==='礼物'))addTag(c,'收过你的礼物','礼物','gift-tag');
  if(lv==='love'&&c!=='xu')addTag(c,`收到过${ITEM[id].n}`,'礼物','gift-tag');
  S.giftKnow=S.giftKnow||{};(S.giftKnow[c]=S.giftKnow[c]||{})[id]=lv;
  if(ITEM[id].sp===c&&!S.flags['sp_'+c])S.flags['sp_'+c]=S.turn; // 送错人：当普通礼物，不设 sp flag
  logLine(`把【${ITEM[id].n}】送给了${displayName(c)}（${lv==='love'?'超喜欢':lv==='like'?'喜欢':lv==='hate'?'不太喜欢':'普通'}）`);
  toast(`${displayName(c)}${lv==='love'?' ♥♥ 超喜欢！':lv==='like'?' ♥ 很喜欢':lv==='hate'?'：好像不太喜欢……':'：收下了'}`,lv==='meh'||lv==='hate'?'':'o');persistItemUse(before);return lv}
async function spConfirm(c,id){const it=ITEM[id];if(!it||!it.sp)return true;const i=await modal(`<h3>【${it.n}】</h3><p style="font-size:19px;color:#8b7d70">这件好像是给某个特别的人的……<br>确定要送给${displayName(c)}吗？</p>`,[{t:'送出',c:'orange'},{t:'再想想',c:'grey'}]);return i===0}
function giftLine(c,lv,id){return typeof giftText==='function'?giftText(c,lv,id):(lv==='hate'?GIFT_HATE[c]:GIFT_LINES[c][lv])}
function canGift(c){return known(c)&&GIFT_PREF[c]&&S.giftT[c]!==S.turn}
async function giftMenu(pre,preItem){
  const cs=REL_CHARS.filter(c=>known(c));if(!cs.length)return toast('还没有可以送礼的人');
  let c=pre;
  if(!c){const i=await modal(`<h3>送礼给谁？</h3><p style="font-size:19px;color:#8b7d70">每人每回合只能收一次礼物。送对了东西，关系会进展得更快。</p>`,[...cs.map(x=>({t:displayName(x)+(S.giftT[x]===S.turn?'（本回合已送）':''),c:'blue',dis:S.giftT[x]===S.turn})),{t:'取消',c:'grey'}]);if(i>=cs.length)return;c=cs[i]}
  const gl=giftList();if(!gl.length)return toast('背包里没有礼物——去花店、咖啡店或便利店看看吧');
  const j=preItem?gl.findIndex(g=>g.it.id===preItem):await modal(`<h3>送给${displayName(c)}什么？</h3>`,[...gl.map(g=>({t:`${g.it.n} ×${g.n}${g.it.sp?'（好像是给某个特别的人的……）':''}`,c:'orange'})),{t:'算了',c:'grey'}]);if(j>=gl.length)return;
  const id=gl[j].it.id;if(!(await spConfirm(c,id)))return;const lv=giveGift(c,id);if(!lv)return;
  pushMsg('me',`（送出了【${ITEM[id].n}】）`,true);const ms=S.msgs[S.msgs.length-1];ms.c=c;
  setTimeout(()=>{pushMsg(c,giftLine(c,lv,id));if($('#phone').classList.contains('on'))renderPhone()},650);
  if($('#phone').classList.contains('on'))renderPhone()}
G.giftMenu=giftMenu;
async function giftAt(c,pre){if(!canGift(c))return toast('这回合已经送过了');const gl=giftList();if(!gl.length)return toast('背包里没有礼物——去花店、咖啡店或便利店看看吧');const ch=CHARS[c];
  const lvN={love:'？',like:'？',meh:'？',hate:'？'};
  const j=pre?gl.findIndex(g=>g.it.id===pre):await modal(`<h3>送给${displayName(c)}什么？</h3><div class="gift-pick">${gl.map(g=>`<div class="gp">${pixIcon(g.it.icon,g.it.pal,56)}<b>${g.it.n}</b><small>×${g.n}${g.it.sp?' · 好像是给某个特别的人的……':''}${S.seen['gift_'+c+'_'+g.it.id]?' · '+({love:'超喜欢',like:'喜欢',meh:'普通',hate:'不喜欢'}[S.seen['gift_'+c+'_'+g.it.id]]):''}</small></div>`).join('')}</div>`,[...gl.map(g=>({t:'送【'+g.it.n+'】',c:'orange'})),{t:'算了',c:'grey'}]);
  if(j>=gl.length)return;const id=gl[j].it.id;if(!(await spConfirm(c,id)))return;const lv=giveGift(c,id);if(!lv)return;S.seen['gift_'+c+'_'+id]=lv;
  const fs=FACES[c]||[];const face=lv==='hate'?(fs.find(f=>['awkward','uneasy','annoyed','sheepish','exasperated'].includes(f))||ch.def):lv==='love'&&fs.includes('blush')?'blush':lv!=='meh'&&fs.includes('happy')?'happy':lv!=='meh'&&fs.includes('smile')?'smile':ch.def;
  const back=$('#scr-loc').classList.contains('on')?'loc':'map';
  await run([BG(LOCS[WK&&WK.loc]&&LOCS[WK.loc].art?'m-'+LOCS[WK.loc].art:(LOCS[WK&&WK.loc]||{}).bg||'campus',(LOCS[WK&&WK.loc]||{}).n||'',c,face,'smile'),N(`你从背包里拿出【${ITEM[id].n}】，递给${ch.n}。`),L_(c,face,giftLine(c,lv,id))]);
  if(back==='loc'&&WK&&WK.loc)enterLoc(WK.loc,WK.room);else{drawMap();show('scr-map')}}
G.giftAt=giftAt;G.giveGift=giveGift;

function repHint(r){return ''}
function smsReady(id){const m=SMS[id];if(!m)return false;if(S.sms.sent[id+'@'+S.loop])return false;if(m.c==='yun'){if(S.turn<3)return false}else if(!known(m.c))return false;try{return !m.cond||m.cond(S)}catch(e){return false}}
function sendSms(id){if(!id){const c=Object.keys(SMS).filter(smsReady);if(!c.length)return false;
    const pend=new Set(S.msgs.filter(m=>m.sms&&m.loop===S.loop&&S.sms.ans[m.sms+'@'+m.loop]===undefined).map(m=>m.c));
    const c2=c.filter(i=>!pend.has(SMS[i].c));const arr=c2.length?c2:c;id=arr[rnd(arr.length)]}
  const m=SMS[id];if(!m)return false;S.sms.sent[id+'@'+S.loop]=1;pushMsg(m.c,m.text,false,{sms:id});return true}
function answerSms(id,i){if(!S.sms)S.sms={sent:{},ans:{}};const m=SMS[id];const key=id+'@'+S.loop;if(!m||S.sms.ans[key]!==undefined||!m.rep[i])return;const before=JSON.parse(JSON.stringify(S)),r=m.rep[i];S.sms.ans[key]=i;
  pushMsg(m.c,r.t,true);
  if(r.fx)addFx(r.fx);if(r.rel&&R(m.c))addRel(m.c,r.rel,'sms');if(r.tag&&R(m.c))addTag(m.c,r.tag[0],r.tag[1],'sms-tag');
  if(r.rel&&R(m.c))toast(`${displayName(m.c)} ${'♥'.repeat(r.rel>=6?2:1)}`,'o');
  S.stats.sms++;
  if(r.meet){S.appt=S.appt||[];S.appt.push({c:m.c,loc:r.meet.loc,ev:r.meet.ev,wk:(S.wkCount||0)+1+(r.meet.ev==='xu_hb'&&!S.wk&&S.turn<=(S.flags.xuPace?.stamps.xu_sp??S.turn)?1:0),loop:S.loop,turn:S.turn});toast(`已约好：下个周末 · ${LOCS[r.meet.loc].n} · ${displayName(m.c)}`,'o');logLine(`和${displayName(m.c)}约好下个周末在${LOCS[r.meet.loc].n}见面`)}
  if($('#phone').classList.contains('on')){if(PH.app!=='sms'||PH.sub!==m.c)PH={app:'sms',sub:m.c,tab:0};renderPhone()}
  achCheck();persistItemUse(before);
  const b=$('#ph-body');const ty=document.createElement('div');ty.className='msg typing';ty.innerHTML=`${avatar(m.c)}<div class="bub"><span class="dots"><i></i><i></i><i></i></span></div>`;b.appendChild(ty);b.scrollTop=1e5;
  setTimeout(()=>{if(!S)return;pushMsg(m.c,r.back);if($('#phone').classList.contains('on')&&PH.app==='sms')renderPhone()},900)}
G.sms=id=>{if(!S)return;if(id){S.sms.sent[id+'@'+S.loop]=0;delete S.sms.ans[id+'@'+S.loop]}return sendSms(id)};G.answerSms=answerSms;

let DRAG=null;
function stagePt(e){const r=$('#stage').getBoundingClientRect();const sc=r.width/1600;return [(e.clientX-r.left)/sc,(e.clientY-r.top)/sc]}
function startDrag(e,info){if(e.button!==0)return;const s=SUB[info.id];if(!s||subLocked(s))return;
  DRAG={...info,x0:e.clientX,y0:e.clientY,on:false,tgt:null};
  const mv=ev=>{if(!DRAG)return;if(!DRAG.on){if(Math.hypot(ev.clientX-DRAG.x0,ev.clientY-DRAG.y0)<6)return;dragBegin()}dragMove(ev)};
  const up=ev=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(DRAG&&DRAG.on){dragDrop(ev);SCH.noClick=Date.now()}dragEnd()};
  addEventListener('pointermove',mv);addEventListener('pointerup',up)}
function dragBegin(){DRAG.on=true;const s=SUB[DRAG.id];SCH.sel=DRAG.id;
  const g=document.createElement('div');g.id='drag-ghost';g.className='c-'+s.cat;g.innerHTML=`${s.n}<span>${s.ap}点</span>`;$('#stage').appendChild(g);
  $('#scr-sched').classList.add('dragging');if(DRAG.from!==null){const c=$(`#cal-grid .cell[data-i="${DRAG.from}"]`);if(c)c.classList.add('src')}
  $('#sb-clear').dataset.t=$('#sb-clear').textContent;$('#sb-clear').textContent=DRAG.from!==null?'🗑 拖到这里移除':'清空';}
function dragMove(ev){const [x,y]=stagePt(ev);const g=$('#drag-ghost');if(g){g.style.left=(x-95)+'px';g.style.top=(y-34)+'px'}
  const el=document.elementFromPoint(ev.clientX,ev.clientY);
  $$('#cal-grid .cell').forEach(c=>{c.classList.remove('drop-ok','drop-bad');c.removeAttribute('data-prev')});$('#sb-clear').classList.remove('hot');
  const cell=el&&el.closest&&el.closest('#cal-grid .cell');DRAG.tgt=null;DRAG.trash=false;
  if(cell){const i=+cell.dataset.i;DRAG.tgt=i;const ok=!SCH.fixed[i];cell.classList.add(ok?'drop-ok':'drop-bad');if(ok)cell.dataset.prev=SUB[DRAG.id].n;if(g)g.classList.toggle('bad',!ok)}
  else{const tr=el&&el.closest&&el.closest('#sb-clear');if(DRAG.from!==null){DRAG.trash=true;if(tr)$('#sb-clear').classList.add('hot')}if(g)g.classList.toggle('bad',DRAG.from!==null)}}
function dragDrop(){const i=DRAG.tgt;const id=DRAG.id;
  if(i!==null&&i!==undefined){if(SCH.fixed[i]){toast(SCH.fixed[i]==='WK'?'周末在校园地图上自由行动':'这一格是固定日程');return}
    if(DRAG.from===null){const old=SCH.grid[i];SCH.grid[i]=id;const t=planCost();if(t.cost>t.ap+3){SCH.grid[i]=old;return toast('再排就要通宵了——最多透支3点行动点')}}
    else if(i!==DRAG.from){const tmp=SCH.grid[i];SCH.grid[i]=id;SCH.grid[DRAG.from]=tmp}
    return}
  if(DRAG.from!==null&&DRAG.trash){SCH.grid[DRAG.from]=null;toast('已移除：'+SUB[id].n)}}
function dragEnd(){const g=$('#drag-ghost');if(g)g.remove();$('#scr-sched').classList.remove('dragging');$('#sb-clear').classList.remove('hot');if($('#sb-clear').dataset.t){$('#sb-clear').textContent=$('#sb-clear').dataset.t;delete $('#sb-clear').dataset.t}
  const was=DRAG&&DRAG.on;DRAG=null;if(was&&SCH)drawSchedule()}

let WK=null; // {res, loc, room}
const STALL_SPOTS=[[790,820],[1010,800],[350,400],[700,700]];
function weekendWhere(){const w={};Object.keys(WHERE_PREF).forEach(c=>{const ok=c==='yun'?S.turn>=2:known(c);if(ok){const a=WHERE_PREF[c];w[c]=a[rnd(a.length)]}});return w}
function wkLeft(){return S.wk?S.wk.slots-S.wk.used:0}
function beginWeekend(n){S.wkCount=(S.wkCount||0)+1;
  const st=Math.random()<.45||S.flags.forceStall;const sp=STALL_SPOTS[rnd(STALL_SPOTS.length)];
  const pool=ITEMS.filter(i=>i.shop&&i.shop!=='stall'&&i.cat!=='tool'&&!(i.sp&&S.flags['sp_'+i.sp]));const pick=[];while(pick.length<4){const it=pool[rnd(pool.length)];if(!pick.includes(it.id))pick.push(it.id)}
  S.wk={slots:clamp(n,1,4),used:0,where:weekendWhere(),stall:st?{x:sp[0],y:sp[1],items:['keychain',...pick]}:null,log:[],buy:S.flags._buyT&&S.flags._buyT.t===S.turn?{...S.flags._buyT.b}:{},use:0};
  activeAppts().forEach(a=>{S.wk.where[a.c]=a.loc})}
async function weekend(plan,resume=false){if(S.turn>=24){if(plan&&plan.wk)addFx({will:plan.wk*2},true);return}
  const wasFast=FAST,wasAuto=AUTO;FAST=false;AUTO=false;syncFastBtn();const g=GEN;
  const n=(plan&&plan.wk)||2;const ap=(S.appt||[]).filter(a=>!a.done&&a.loop===S.loop&&a.wk===(S.wkCount||0)+1);
  if(!resume){await card(`<div class="small">${dateStr()} · 周末</div><div class="big">校园地图</div><div class="mid">自由行动 ${n} 个时段</div><div class="small">${ap.length?'别忘了约定：'+ap.map(a=>displayName(a.c)+' · '+LOCS[a.loc].n).join('、'):'去哪儿都行。今天不用做计划。'}${wasFast?'<br>（快进已停止）':''}</div>`,1500);
  if(g!==GEN)return HANG();beginWeekend(n);}
  S.resume={at:'weekend',plan};
  await new Promise(res=>{WK={res};drawMap();show('scr-map');checkpointSave()});
  if(g!==GEN)return HANG();
  expireAppts();
  WK=null;S.wk=null;
  if(wasFast||wasAuto){FAST=false;AUTO=wasAuto&&!wasFast;syncFastBtn();if(AUTO)toast('周末结束 · 自动播放已恢复','b')}}
function expireAppts(){(S.appt||[]).forEach(a=>{if(!a.done&&a.loop===S.loop&&a.wk<=S.wkCount){a.done=-1;addRel(a.c,-3);S.stats.miss++;pushMsg(a.c,(typeof MISSED!=='undefined'&&MISSED[a.c])||'……你没来。',false);ach('flake')}});
  S.appt=(S.appt||[]).filter(a=>!a.done&&a.loop===S.loop)}
function locPeople(id){if(!S.wk)return [];return Object.entries(S.wk.where).filter(([c,l])=>l===id&&(!window.XuSchedule||XuSchedule.visible(c))).map(([c])=>c)}
function locEvents(key,locId){
  const candidates=key===locId?pool('loc:'+key):[...new Set([...pool('loc:'+key),...pool('loc:'+locId)])];
  return candidates.filter(e=>(!window.XuSchedule||XuSchedule.allowEvent(e))&&(!e.who||(e.id==='jin_c2'&&key==='bedroom')||(known(e.who)?S.wk.where[e.who]===locId:true)));
}
function hasMystery(id){if(!S.wk)return false;const keys=LOCS[id].rooms?Object.keys(LOCS[id].rooms):[id];return keys.some(k=>pool('loc:'+k).some(e=>e.who&&!known(e.who)))}
function drawMap(){if(!S.wk)return;window.XuSchedule?.sync();const W=S.wk;
  const hot=$('#map-hot');hot.innerHTML='';
  Object.entries(LOCS).forEach(([id,L])=>{const d=document.createElement('div');d.className='hot'+(L.pin?' pin':'')+(L.shop?' shop':'');d.style.left=L.x+'px';d.style.top=L.y+'px';d.dataset.loc=id;
    const ppl=locPeople(id);
    const apx=activeAppts().filter(a=>a.loc===id);
    d.innerHTML=`${apx.length?`<div class="appt-pin">约 · ${apx.map(a=>displayName(a.c)).join('、')}</div>`:''}<div class="glow" style="--gc:${L.color}"></div>${L.pin?`<div class="pin-card"><img src="assets/maps/${L.art}.webp"></div>`:''}<div class="lbl">${L.shop?'<i class="bag">购</i>':''}${L.n}<small>${L.attrs}</small></div>`+
      (ppl.length||hasMystery(id)?`<div class="ppl">${ppl.map(c=>`<span class="pa chibi" title="${displayName(c)}"><img class="pxa" src="${CHIBI[c]?'assets/chibi/'+c+'.png?v=resprite-20261030':avSrc(c)}"></span>`).join('')}${hasMystery(id)?'<span class="pa q">？</span>':''}</div>`:'');
    d.onclick=()=>{if(!wkLeft()&&!L.shop)return toast('周末的时段已经用完了');L.shop?openShop(L.shop):enterLoc(id)};hot.appendChild(d)});
  if(W.stall){const d=document.createElement('div');d.className='hot stall';d.style.left=W.stall.x+'px';d.style.top=W.stall.y+'px';
    d.innerHTML=`<div class="glow" style="--gc:#ffd34d"></div><div class="stall-ico">${pixIcon('gift',{a:'#ffd34d',b:'#E87D52'},64)}</div><div class="lbl">${known('duan')?'宋缎的流动摊':'神秘流动摊'}<small>限时 · 八折</small></div>`;d.onclick=()=>openShop('stall');hot.appendChild(d)}
  const c=CAL[S.turn-1];
  const slots=WK_SLOTS.map((n,i)=>`<div class="slot ${i<W.used?'used':i<W.slots?(i===W.used?'cur':'free'):'lock'}"><b>${n.split('·')[0]}</b>${n.split('·')[1]}${i<W.used?'<i>√</i>':i>=W.slots?'<i>锁</i>':''}</div>`).join('');
  const ppl=Object.entries(W.where).filter(([ch])=>!window.XuSchedule||XuSchedule.visible(ch)).map(([ch,l])=>`<div class="mp"><img class="hav-i" src="${avSrc(ch)}"><span>${displayName(ch)}</span><em>${LOCS[l].n}</em></div>`).join('')||'<div class="none">还没有认识的人。<br>也许，去校医院看看？</div>';
  const gl=giftList();
  $('#map-side').innerHTML=`<div class="ms-title">周末 · 自由行动</div><div class="ms-date"><span class="loop">LOOP:${String(S.loop).padStart(2,'0')}</span>${c[0]}年${c[1]}${c[2]}</div>
   <div class="ms-slots">${slots}</div><div class="ms-left">剩余 <b>${wkLeft()}</b> 个时段　<small>购物不消耗时段</small></div>
   <div class="ms-stats"><div class="hud-row">金钱<b>¥${S.money}</b></div><div class="hud-row">意志<b>${S.will}</b></div><div class="hud-bar w"><i style="width:${S.will}%"></i></div><div class="hud-row">健康<b>${S.health}</b></div><div class="hud-bar"><i style="width:${S.health}%"></i></div></div>
   ${activeAppts().length?`<div class="ms-appt">约定：${activeAppts().map(a=>displayName(a.c)+' @ '+LOCS[a.loc].n).join('、')}</div>`:''}
   <div class="ms-sec">今天在校园里</div><div class="ms-ppl">${ppl}</div>
   <div class="ms-sec">背包 · 礼物</div><div class="ms-inv">${gl.length?gl.map(g=>`<span title="${g.it.n}">${pixIcon(g.it.icon,g.it.pal,30)}×${g.n}</span>`).join(''):'<em>空空的</em>'}</div>
   <div class="ms-btns"><button class="btn blue" id="map-bag">背包</button><button class="btn blue" id="map-phone">手机${phoneBadgeAll()?' ●':''}</button><button class="btn orange" id="map-end">结束周末</button></div>`;
  $('#map-phone').onclick=()=>openPhone();$('#map-bag').onclick=()=>openBag();$('#map-end').onclick=()=>endWeekend()}
async function endWeekend(force){if(!S.wk)return;const left=wkLeft();
  if(left&&!force){const i=await modal(`<h3>结束周末？</h3><p>还剩 <b>${left}</b> 个时段。剩下的时间就在宿舍躺着吧（意志 +${left*2}、健康 +${left*3}）。</p>`,[{t:'结束周末',c:'orange'},{t:'再逛逛',c:'grey'}]);if(i!==0)return;addFx({will:left*2,health:left*3})}
  const log=S.wk.log;
  if(!FAST)await modal(`<h3>周末小结 · ${dateStr()}</h3><div class="res-list">${log.length?log.map(l=>`<div>${l}</div>`).join(''):'<div>你哪儿也没去。宿舍的床很软。</div>'}</div>`,[{t:'回到工作日',c:'orange'}]);
  const r=WK&&WK.res;if(r){WK.res=null;r()}else{toast('（调试）周末结束');S.wk=null;toTitle()}}
G.endWeekend=endWeekend;

function enterLoc(id,room){const L=LOCS[id];if(!L)return;WK=WK||{};WK.loc=id;if(L.rooms){room=room||WK.room||Object.keys(L.rooms)[0];WK.room=room}else WK.room=null;
  const key=room||id;const art=L.rooms?room:L.art;
  $('#loc-bg').className='bg '+(art?'bg-m-'+art:'bg-'+L.bg);
  const ppl=locPeople(id);const acts=LOC_ACTS[key]||[];
  const tab=L.rooms?`<div class="lp-rooms">${Object.entries(L.rooms).map(([k,n])=>`<button class="${k===room?'on':''}" data-r="${k}">${n}</button>`).join('')}</div>`:'';
  $('#loc-panel').innerHTML=`<div class="lp-head"><h2>${L.n}${room?`<small> · ${L.rooms[room]}</small>`:''}</h2><span class="lp-attr">${L.attrs}</span></div>${tab}
   <p class="lp-desc">${L.desc}</p>
   ${ppl.length?`<div class="lp-who">${ppl.map(c=>`<span><img class="hav-i" src="${avSrc(c)}">${displayName(c)}在这里${c!=='yun'&&known(c)?`<button class="lp-gift" data-c="${c}" ${canGift(c)?'':'disabled'}>${canGift(c)?'送礼':'已送'}</button>`:''}</span>`).join('')}</div>`:''}
   <div class="lp-acts">${acts.map((a,i)=>{const meet=a.meet&&ppl.filter(c=>c!=='yun').length?`去找${displayName(ppl.find(c=>c!=='yun'))}`:a.n;return `<button class="lp-act ${a.meet?'meet':''}" data-i="${i}" ${wkLeft()&&!(a.pickup&&!readyParcels().length)&&!(a.counsel&&(S.money<150||!curableDebuffs().length))?'':'disabled'}><b>${meet}</b><small>${a.sub||fmtFx(a.fx)||'可能会遇到谁'}</small><em>${a.job&&SUB[a.job]?SUB[a.job].ap:1} 时段</em></button>`}).join('')}</div>
   <div class="lp-foot"><span>剩余时段 <b>${wkLeft()}</b> / ${S.wk?S.wk.slots:0}</span><button class="btn blue" id="loc-bag">背包</button><button class="btn grey" id="loc-back">← 返回地图</button></div>`;
  $$('#loc-panel .lp-rooms button').forEach(b=>b.onclick=()=>enterLoc(id,b.dataset.r));
  $$('#loc-panel .lp-gift').forEach(b=>b.onclick=()=>giftAt(b.dataset.c));
  const lb=$('#loc-bag');if(lb)lb.onclick=()=>openBag();
  $$('#loc-panel .lp-act').forEach(b=>b.onclick=()=>doLocAct(id,key,acts[+b.dataset.i]));
  $('#loc-back').onclick=()=>{drawMap();show('scr-map')};
  show('scr-loc')}
G.enterLoc=enterLoc;
async function doLocAct(locId,key,a){if(!S.wk||!wkLeft())return;if(a.job){// 0.3.15：地图上的打工与手机「打工」走同一套规则（工资、时段、门槛、每周两班）
  const r=workTake(a.job);if(!r||S.ending)return;PH.sub=null;toast(`打工：${SUB[a.job].n}（${r.slot}）`,'g');if(!wkLeft()){await endWeekend(true);return}const sp=$('#scr-shop');if(sp&&sp.classList.contains('on'))drawShop();else if(WK&&WK.loc&&$('#scr-loc').classList.contains('on'))enterLoc(WK.loc,WK.room);else{drawMap();show('scr-map')}checkpointSave();return}if(a.pickup&&!readyParcels().length)return toast('驿站里还没有到件');if(a.counsel&&(S.money<150||!curableDebuffs().length))return toast('暂无可解除的负面状态，或余额不足');window.XuSchedule?.beginAction(locId,a);const slot=WK_SLOTS[S.wk.used];S.wk.used++;
  const L=LOCS[locId];if(a.work&&(S.wk.work||0)>=WKW.cap){S.wk.used--;window.XuSchedule?.endAction();return toast('每周末最多打工两班')}
  if(a.work)S.wk.work=(S.wk.work||0)+1;if(a.counsel)cureDebuff();addFx(a.fx||{});if(a.give)addItem(a.give);if(a.pickup)pickupParcels();
  S.wk.log.push(`${slot}：${L.n}${L.rooms&&WK.room?'·'+L.rooms[WK.room]:''} · ${a.n}`);logLine(`周末：${L.n} · ${a.n}`);
  let cand=locEvents(key,locId);let ev=null;
  const ap=activeAppts().find(x=>x.loc===locId);const apEv=ap&&EVENTS.find(e=>e.id===ap.ev&&eligible(e));
  if(apEv){ap.done=1;S.stats.appts++;ach('appt')}
  if(apEv){await playEvent(apEv,true);ev={who:ap.c}}
  else if(key==='bedroom'&&a===LOC_ACTS.bedroom[2]&&cand.some(e=>e.id==='jin_c2')){ev=cand.find(e=>e.id==='jin_c2')}
  else if(cand.some(e=>window.XuProgression?.isMain(e.id))){ev=cand.find(e=>XuProgression.isMain(e.id))}
  else if(cand.some(e=>e.id.startsWith('xu_daily_'))){ev=cand.find(e=>e.id.startsWith('xu_daily_'))}
  else if(a.meet){cand.sort((x,y)=>((y.who?10:0)+(y.prio||1))-((x.who?10:0)+(x.prio||1))+(Math.random()-.5)*2);ev=cand[0]||null}
  else if(Math.random()<(a.ev||.3)&&cand.length){const nw=cand.filter(e=>!e.who);const arr=nw.length?nw:cand;ev=arr[rnd(arr.length)]}
  if(ev){if(!apEv)await playEvent(ev);
    if(!S.ending&&ev.who&&known(ev.who)&&canGift(ev.who)&&giftList().length){const gl=giftList();const ch=CHARS[ev.who];
      const i=await modal(`<h3>要把礼物送给${displayName(ev.who)}吗？</h3><p style="font-size:19px;color:#8b7d70">背包里有 ${giftCount()} 件礼物。</p>`,[...gl.map(g=>({t:`送【${g.it.n}】`,c:'orange'})),{t:'下次吧',c:'grey'}]);
      if(i<gl.length&&(await spConfirm(ev.who,gl[i].it.id))){const lv=giveGift(ev.who,gl[i].it.id);const face=lv==='hate'?(FACES[ev.who].find(f=>['awkward','uneasy','annoyed','sheepish','exasperated','default'].includes(f))):(lv==='love'&&(FACES[ev.who]||[]).includes('blush'))?'blush':((FACES[ev.who]||[]).includes('happy')&&lv!=='meh'?'happy':ch.def);await run([L_(ev.who,face,giftLine(ev.who,lv,gl[i].it.id))])}}}
  else if(a.meet){if(!FAST)await modal(`<h3>${L.n}</h3><p>你四处看了看。今天好像没什么特别的事。<br>不过，空气很好。</p>`,[{t:'好吧',c:'grey'}]);addFx({will:1})}
  window.XuSchedule?.endAction();
  if(S.ending){const r=WK&&WK.res;if(r){WK.res=null;r()}return}
  if(!wkLeft()){await endWeekend(true);return}
  drawMap();show('scr-map');checkpointSave()}
const L_=(who,face,text)=>({t:'say',who,face,text});


function readyParcels(){return (S.parcels||[]).filter(p=>p.t<S.turn)}
function transitParcels(){return (S.parcels||[]).filter(p=>p.t>=S.turn)}
const ONLINE_OFF=.7;
function onlinePrice(it){return Math.max(1,Math.round(it.price*ONLINE_OFF))}
function onlineItems(){return ITEMS.filter(i=>i.shop&&i.shop!=='stall'&&!(i.sp&&S.flags['sp_'+i.sp]))}
function onlineBuy(id){const it=ITEM[id];if(!it||!onlineItems().includes(it))return false;
  const pr=onlinePrice(it);if(S.money<pr)return toast('余额不足'),false;const before=JSON.parse(JSON.stringify(S));S.parcels=S.parcels||[];
  if(it.buff&&(S.inv[id]||0)+S.parcels.filter(x=>x.id===id).length>=2)return toast('同种道具含在途最多2件'),false;
  if(it.cat==='tool'&&(S.tools[id]||S.parcels.some(x=>x.id===id)))return toast('已拥有，或者已经在路上了'),false;
  const lim=buyLimit(it,it.shop);if(lim.left<=0)return toast(lim.why),false;
  if(it.cat==='gift'&&giftCount()+S.parcels.filter(x=>ITEM[x.id]&&ITEM[x.id].cat==='gift').length>=GIFT_CAP)return toast(`背包礼物（含在途）已满 ${GIFT_CAP} 件`),false;
  {const b=wkBuy(),k=buyKey(it,it.shop);b[k]=(b[k]||0)+1}
  S.money-=pr;S.parcels.push({id,t:S.turn,p:pr});logLine(`网购【${it.n}】¥${pr}`);if(S.wk)S.wk.log.push(`网购：${it.n}（¥${pr}，下回合到驿站）`);
  persistItemUse(before);toast(`已下单【${it.n}】¥${pr}：下回合送到菜鸡驿站`,'b');if($('#phone').classList.contains('on')&&PH.app==='shop')renderPhone();return true}
function pickupParcels(){const r=readyParcels();if(!r.length)return 0;const before=JSON.parse(JSON.stringify(S));
  r.forEach(p=>{const it=ITEM[p.id];if(!it)return;if(it.cat==='tool')S.tools[p.id]=1;else S.inv[p.id]=(S.inv[p.id]||0)+1});
  S.parcels=(S.parcels||[]).filter(p=>!r.includes(p));const names=r.map(p=>(ITEM[p.id]||{}).n).filter(Boolean).join('、');
  toast(`取到 ${r.length} 个包裹：${names}，已放进背包`,'b');if(S.wk)S.wk.log.push(`取快递：${names}`);persistItemUse(before);return r.length}
function appShop(body){const its=onlineItems(),rp=readyParcels(),tp=transitParcels();
  body.innerHTML=`<div class="os-head">网购 · 全场 ${Math.round(ONLINE_OFF*10)} 折<small>下单当回合付款，下回合送到「菜鸡驿站」，要去驿站取件（1 行动点）才会进背包。限购规则与实体店共用。</small></div>
   <div class="os-st">驿站待取 <b>${rp.length}</b> · 在路上 <b>${tp.length}</b> · 余额 ¥${S.money}</div>
   
   <div class="os-list">${its.map(i=>{const lim=buyLimit(i,i.shop),pr=onlinePrice(i),dis=S.money<pr||lim.left<=0||(i.cat==='tool'&&(S.tools[i.id]||(S.parcels||[]).some(x=>x.id===i.id)));
     return `<div class="os-it">${pixIcon(i.icon,i.pal,40)}<span class="os-n">${i.n}<small>${lim.why}</small></span><span class="os-p"><s>¥${i.price}</s>¥${pr}</span><button class="btn orange os-buy" data-id="${i.id}" ${dis?'disabled':''}>下单</button></div>`}).join('')}</div>`;
  body.querySelectorAll('.os-buy').forEach(b=>b.onclick=()=>onlineBuy(b.dataset.id))}
function wkwMoney(m){return typeof m==='number'&&m>0?Math.round(m*WKW.pay/5)*5:m}
function stallMoney(){return 40+S.cai*3+rnd(120)-(Math.random()<.2?120:0)}
const WORK_ATTR={tea:'ti',tutor:'xue',stall:'cai',assist:'jiao',finance:'cai',duan_stall:'cai'};
function workJobs(){return ACTS.find(a=>a.k==='work').subs.filter(subAvail)}
function workMode(){if(S.wk&&($('#scr-map').classList.contains('on')||$('#scr-loc').classList.contains('on')||$('#scr-shop')?.classList.contains('on')))return 'wk';if(SCH&&$('#scr-sched').classList.contains('on'))return 'sch';return null}
function workPay(s){if(workMode()==='wk'&&typeof s.fx.money==='number')return `¥${wkwMoney(s.fx.money)}`;if(s.fx.money==='stall')return `¥${workMode()==='wk'?wkwMoney(Math.max(-80,40+S.cai*3-120)):Math.max(-80,40+S.cai*3-120)}–${workMode()==='wk'?wkwMoney(40+S.cai*3+119):40+S.cai*3+119}`;return s.fx.money?`¥${s.fx.money}`:'—'}
function workFreeCell(){const f=SCH.fixed;for(let col=0;col<5;col++)for(let row=0;row<3;row++){const i=row*7+col;if(!f[i]&&!SCH.grid[i])return i}return -1}
function workWhy(s,mode){if(!s||!subAvail(s))return '还没有这个岗位的门路';const lk=subLocked(s);if(lk)return lk;if(!mode)return '只能在排日程或周末地图时接单';
  if(mode==='sch'){if(workFreeCell()<0)return '日程已排满';const t=planCost();if(t.cost+s.ap>t.ap)return `行动点不足（需 ${s.ap}）`}
  else if(wkLeft()<s.ap)return `周末时段不足（需 ${s.ap}）`;else if((S.wk.work||0)>=WKW.cap)return `本周末已打工 ${WKW.cap} 次`;return ''}
const WK_SNAP=['money','will','health','xue','jiao','chuang','cai','ti','yun'];
function weekendFx(s,roll=true){const fx={...s.fx};if(fx.money==='stall'&&roll)fx.money=stallMoney();fx.money=wkwMoney(fx.money);if(fx.will<0)fx.will=Math.min(-1,Math.round(fx.will*WKW.willMul));Object.entries(WKW.fx).forEach(([k,v])=>fx[k]=(fx[k]||0)+v);return fx}
function workTake(id){const s=SUB[id],mode=workMode();if(!s){toast('没有这个岗位');return null}const why=workWhy(s,mode);if(why){toast(why);return null}
  const before=JSON.parse(JSON.stringify(S));const snap={};WK_SNAP.forEach(k=>snap[k]=S[k]);let r;
  if(mode==='sch'){const t0=planCost();const i=workFreeCell();SCH.grid[i]=id;const t1=planCost();drawSchedule();
    r={mode,id,cell:i,slot:`周${WEEK[i%7]}·${ROWS[Math.floor(i/7)]}`,ap0:t0.ap-t0.cost,ap1:t1.ap-t1.cost,over:t1.over}}
  else{const u0=wkLeft();const names=[];for(let k=0;k<s.ap;k++)names.push(WK_SLOTS[S.wk.used+k]);S.wk.used+=s.ap;
    const fx=weekendFx(s);S.wk.work=(S.wk.work||0)+1;addFx(fx,true);
    S.wk.log.push(`${names.join('、')}：打工 · ${s.n}`);logLine(`周末打工：${s.n}（${fmtFx(fx)}）`);
    r={mode,id,slot:names.join('、'),ap0:u0,ap1:wkLeft()};deathCheck()}
  r.before=snap;r.after={};WK_SNAP.forEach(k=>r.after[k]=S[k]);PH.sub=r;persistItemUse(before);if(S.ending){closePhone();endLoop();return null}return r}
G.workTake=workTake;G.workJobs=()=>workJobs().map(s=>({id:s.id,ap:s.ap,why:workWhy(s,workMode())}));
function appWork(body){const mode=workMode();const r=PH.sub;
  if(r&&r.id){const s=SUB[r.id];const sch=r.mode==='sch';
    const pre=sch?Object.entries(s.fx).map(([k,v])=>`<div class="wk-r"><span>${ATTR_N[k]}</span><b>${v==='stall'?workPay(s):(v>0?'+':'')+v}</b></div>`).join(''):'';
    const diffs=sch?'':WK_SNAP.filter(k=>r.before[k]!==r.after[k]).map(k=>`<div class="wk-r"><span>${ATTR_N[k]}</span><b class="${r.after[k]>r.before[k]?'up':'down'}">${k==='money'?'¥':''}${r.before[k]} → ${k==='money'?'¥':''}${r.after[k]}</b></div>`).join('');
    const dm=r.after.money-r.before.money;
    body.innerHTML=`<div class="wk-card wk-ok"><div class="wk-chk">✓</div><div class="wk-big">${sch?'已排进日程':'接单成功'}</div><div class="wk-mut">${s.n} · ${r.slot}</div></div>
     <div class="wk-card"><div class="wk-r"><span class="wk-mut">判定</span><span>${s.fx.money==='stall'?`无判定 · 随机：40+财商${S.cai}×3+0~119，20%亏120`:'无判定 · 固定报酬'}</span></div></div>
     ${sch?`<div class="wk-card"><div class="wk-mut">回合结算时生效（预计）</div>${pre}</div>`:`<div class="wk-card wk-c"><div class="wk-mut">本次收入</div><div class="wk-money">${dm>=0?'+':'-'}¥${Math.abs(dm)}</div><div class="wk-mut">余额 ¥${r.before.money} → ¥${r.after.money}</div></div>`}
     <div class="wk-card"><div class="wk-r"><span>${sch?'剩余行动点':'剩余周末时段'}</span><b>${r.ap0} → ${r.ap1}</b></div>${r.over?`<div class="wk-r down"><span>透支</span><b>${r.over}（健康-${r.over*6}，过劳+1）</b></div>`:''}${diffs}</div>
     <button class="btn orange wk-back">返回打工首页</button>`;
    body.querySelector('.wk-back').onclick=()=>phoneGo('work');return}
  let apTxt,apPct;if(mode==='sch'){const t=planCost();apTxt=`行动点 ${t.ap-t.cost}/${t.ap}`;apPct=Math.max(0,(t.ap-t.cost)/t.ap*100)}else if(mode==='wk'){apTxt=`周末时段 ${wkLeft()}/${S.wk.slots}`;apPct=wkLeft()/S.wk.slots*100}else{apTxt='未在安排时间';apPct=0}
  const month=monthOf(S.turn);
  const ban=stg('duan')>=2&&!S.month['duan'+month]?['宋缎 ·「算笔账」','本月第一次有收入的兼职（排日程）：可选 收入+40% 或 本回合支出减半']:['月初生活费',`每两回合结算生活费；学年前半段 ¥300，后半段 ¥450`];
  body.innerHTML=`<div class="wk-card"><div class="wk-r"><span><b>${apTxt}</b></span><span>健康 <b>${S.health}</b></span><span>意志 <b>${S.will}</b></span><span class="wk-cash">¥${S.money}</span></div><div class="wk-bar"><i style="width:${apPct}%"></i></div><div class="wk-r wk-mut"><span>体质 ${S.ti}</span><span>学识 ${S.xue}</span><span>交涉 ${S.jiao}</span><span>财商 ${S.cai}</span></div></div>
   <div class="wk-ban"><div class="wk-bt">${ban[0]}</div><div class="wk-bs">${ban[1]}</div></div>
   ${!mode?'<div class="wk-mut wk-tip">工作日：在排日程时接单，排进第一个空格。周末：在校园地图上接单，立即开工。</div>':''}
   ${workJobs().map(s=>{const why=workWhy(s,mode);const a=WORK_ATTR[s.id];const shownFx=mode==='wk'?weekendFx(s,false):s.fx;const neg=Object.entries(shownFx).filter(([k,v])=>k!=='money'&&v<0).map(([k,v])=>ATTR_N[k]+v).join(' ')||'—';const pos=Object.entries(shownFx).filter(([k,v])=>k!=='money'&&v>0).map(([k,v])=>ATTR_N[k]+'+'+v).join(' ');
     return `<div class="wk-job wk-a-${a}"><div class="wk-r"><b class="wk-n">${s.n}</b><span class="wk-tag">${s.req?Object.entries(s.req).map(([k,v])=>ATTR_N[k]+'≥'+v).join(' '):'无门槛'}</span></div><div class="wk-mut">${pos||'&nbsp;'}</div>
     <div class="wk-g3"><div><small>${mode==='wk'?'时段':'行动点'}</small><b>${s.ap}</b></div><div><small>报酬</small><b class="wk-cash">${workPay(s)}</b></div><div><small>消耗</small><b>${neg}</b></div></div>
     <button class="btn orange wk-go" data-id="${s.id}" ${why?'disabled':''}>${why||(mode==='wk'?'立即开工':'排进日程')}</button></div>`}).join('')}`;
  body.querySelectorAll('.wk-go').forEach(b=>b.onclick=()=>{if(workTake(b.dataset.id))renderPhone()})}

G.onlineBuy=onlineBuy;G.parcels=()=>({ready:readyParcels().length,transit:transitParcels().length,all:(S.parcels||[]).slice()});

function pixIcon(name,pal,size=64){const pat=ICON_PAT[name]||ICON_PAT.box;const P=Object.assign({},ICON_DEF,{a:'#E87D52',b:'#55BBDA'},ICON_PAL0[name]||{},pal||{});let r='';
  pat.forEach((row,y)=>{for(let x=0;x<row.length;x++){const ch=row[x];if(ch==='.')continue;r+=`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${P[ch]||'#3a3a3a'}"/>`}});
  return `<svg class="pix" viewBox="0 0 12 12" width="${size}" height="${size}" shape-rendering="crispEdges">${r}</svg>`}
let SH=null;
function shopItems(id){if(id==='stall'){const st=S.wk&&S.wk.stall;const ids=st?st.items:['keychain','chips','latte','sunflower'];return ids.map(i=>({...ITEM[i],price:i==='keychain'?ITEM[i].price:Math.round(ITEM[i].price*.8),sale:i!=='keychain'}))}return ITEMS.filter(i=>i.shop===id&&!(i.sp&&S.flags['sp_'+i.sp]))}
function openShop(id){if(!SHOPS[id])return;if(!S.wk&&!WK)debugWeekend();const its=shopItems(id);const cats=SHOP_CATS.filter(c=>its.some(i=>i.cat===c.k));
  if(!cats.length){toast('今天没货');return}SH={id,cat:cats[0].k,sel:its.find(i=>i.cat===cats[0].k).id};drawShop();show('scr-shop')}
G.openShop=openShop;
const GIFT_CAP=6,GIFT_STOCK=2;
function wkBuy(){if(S.wk){S.wk.buy=S.wk.buy||{};S.flags._buyT={t:S.turn,b:S.wk.buy};return S.wk.buy}S.flags._buyT=S.flags._buyT&&S.flags._buyT.t===S.turn?S.flags._buyT:{t:S.turn,b:{}};return S.flags._buyT.b}
function buyKey(it,shop){if(it.slot)return '_slot';if(it.cat==='gift')return (shop||it.shop)+':'+it.id;return it.id}
function buyLimit(it,shop){const b=wkBuy(),k=buyKey(it,shop),got=b[k]||0;
  if(it.cat==='tool')return S.tools[it.id]||(S.parcels||[]).some(p=>p.id===it.id)?{left:0,max:1,why:'已拥有'}:{left:1,max:1,why:'限 1 件'};
  if(it.slot){if(S.wk&&S.wk.day&&S.ti>=40&&S.wk.slots>=WK_SLOTS.length&&!got)return {left:0,max:1,why:'周末已经排满了，喝了也没多的时间'};const l=1-got;return {left:l,max:1,why:l>0?'提神饮料合计每周末限 1 瓶':'本周末提神饮料已买过'}}
  if(it.cat==='gift'){if(it.sp&&S.flags['sp_'+it.sp])return {left:0,max:0,why:'已下架'};const l=GIFT_STOCK-got;
    if(giftCount()+(S.parcels||[]).filter(p=>ITEM[p.id]?.cat==='gift').length>=GIFT_CAP)return {left:0,max:GIFT_STOCK,why:`背包礼物已满 ${GIFT_CAP} 件`,stock:l};return {left:l,max:GIFT_STOCK,why:l>0?`库存 ${l}`:'售罄（下周末补货）'}}
  if(it.buff){const inv=(S.inv[it.id]||0)+(S.parcels||[]).filter(p=>p.id===it.id).length;if(inv>=2)return {left:0,max:1,why:'背包里同种最多 2 件'};const l=1-got;return {left:l,max:1,why:l>0?'每周末限 1 件':'本周末已限购'}}
  const l=1-got;return {left:l,max:1,why:l>0?'每周末限 1 件':'本周末已限购'}}
function owned(it){return it.cat==='tool'?!!S.tools[it.id]:(S.inv[it.id]||0)}
function drawShop(){const sp=SHOPS[SH.id];const its=shopItems(SH.id);const it=its.find(i=>i.id===SH.sel)||its[0];
  $('#shop-bg').className='bg bg-m-'+sp.art;
  const locId=sp.loc;const acts=locId?(LOC_ACTS[locId]||[]):[];
  $('#shop-panel').innerHTML=`<div class="sp-head"><div class="sp-sign"><span class="sp-name">${nameSub(sp.n)}</span><span class="sp-sub">${{convenience:'便利店 · 24H',flower:'花店 · 学府路12号',cafe:'咖啡店 · 学府路8号',stall:'流动摊 · 只在今天'}[SH.id]}</span></div>
     <div class="sp-greet">${nameSub(sp.greet)}</div><div class="sp-money"><span>余额</span>¥${S.money}</div><button class="sp-close" title="离开">×</button></div>
   <div class="sp-body"><div class="sp-tabs">${SHOP_CATS.map(c=>{const n=its.filter(i=>i.cat===c.k).length;return `<button class="${c.k===SH.cat?'on':''} t-${c.k}" data-k="${c.k}" ${n?'':'disabled'}><b>${c.n}</b><small>${n}</small></button>`}).join('')}</div>
    <div class="sp-grid">${its.filter(i=>i.cat===SH.cat).map(i=>`<div class="sp-item ${i.id===it.id?'sel':''} ${S.money<i.price?'poor':''} ${i.cat==='tool'&&owned(i)?'own':''} ${buyLimit(i,SH.id).left<=0?'soldout':''}" style="${buyLimit(i,SH.id).left<=0?'opacity:.45;filter:grayscale(1)':''}" data-id="${i.id}"><div class="ico">${pixIcon(i.icon,i.pal,72)}</div><div class="nm">${i.n}</div><div class="pr">${i.cat!=='tool'?`<small style="font-size:.7em;opacity:.75">${buyLimit(i,SH.id).left<=0?'售罄 ':'余'+Math.max(0,buyLimit(i,SH.id).left)+' '}</small>`:''}${i.sale?`<s>¥${ITEM[i.id].price}</s>`:''}¥${i.price}</div>${owned(i)&&i.cat!=='food'&&i.cat!=='health'?`<span class="own-b">${i.cat==='tool'?'已拥有':'持有×'+owned(i)}</span>`:''}</div>`).join('')}</div>
    <div class="sp-detail">${shopDetail(it)}</div></div>
   <div class="sp-foot"><span class="sp-ft">店内活动</span>${acts.map((a,i)=>`<button class="sp-act ${a.meet?'meet':''}" data-i="${i}" ${S.wk&&wkLeft()?'':'disabled'}><b>${a.n}</b><small>${a.sub||fmtFx(a.fx)||'可能会遇到谁'}${' · '+(a.job&&SUB[a.job]?SUB[a.job].ap:1)+'时段'}</small></button>`).join('')||'<span class="sp-ft2">流动摊只卖东西，不停留。</span>'}
     <span class="sp-slot">剩余时段 <b>${S.wk?wkLeft():0}</b></span><button class="btn grey" id="shop-leave">离开</button></div>`;
  $$('#shop-panel .sp-tabs button').forEach(b=>b.onclick=()=>{SH.cat=b.dataset.k;SH.sel=its.find(i=>i.cat===SH.cat).id;drawShop()});
  $$('#shop-panel .sp-item').forEach(b=>b.onclick=()=>{SH.sel=b.dataset.id;drawShop()});
  const buy=$('#sp-buy');if(buy)buy.onclick=()=>buyItem(it);
  $$('#shop-panel .sp-act').forEach(b=>b.onclick=()=>doLocAct(locId,locId,acts[+b.dataset.i]));
  const leave=()=>{if(S.wk){drawMap();show('scr-map')}else toTitle()};$('#shop-leave').onclick=leave;$('.sp-close').onclick=leave}
function shopDetail(it){const kind={food:'当场享用',health:'当场使用',gift:'放进背包 · 可送礼',tool:'永久持有 · 被动效果'}[it.cat];
  let eff='';if(it.fx)eff=Object.entries(it.fx).map(([k,v])=>`<span class="${v>0?'up':'down'}">${ATTR_N[k]} ${v>0?'+':''}${v}</span>`).join('');
  if(it.passive)eff=`<span class="up">${it.passive}</span>`;
  if(it.cat==='gift'){const fans=REL_CHARS.filter(c=>known(c)&&S.seen['gift_'+c+'_'+it.id]);eff=`<span class="gift">送礼：喜好因人而异</span>`}
  const lim=buyLimit(it,SH&&SH.id);const dis=S.money<it.price||lim.left<=0;
  return `<div class="sd-ico">${pixIcon(it.icon,it.pal,140)}</div><div class="sd-n">${it.n}</div><div class="sd-kind">${kind}</div>
   <div class="sd-desc">${nameSub(it.desc)}</div><div class="sd-eff">${eff}</div>
   <div class="sd-buy"><div class="sd-pr">¥${it.price}</div><button class="btn orange" id="sp-buy" ${dis?'disabled':''}>${it.cat==='tool'&&owned(it)?'已拥有':lim.left<=0?'售罄':S.money<it.price?'余额不足':'购 买'}</button></div>
   <div class="sd-own sd-lim">${lim.why}</div>
   ${it.cat==='gift'&&owned(it)?`<div class="sd-own">背包里：×${owned(it)}</div>`:''}`}
function buyItem(it){if(S.money<it.price)return toast('余额不足');if(it.cat==='tool'&&S.tools[it.id])return;const lim=buyLimit(it,SH&&SH.id);if(lim.left<=0)return toast(lim.why);{const b=wkBuy(),k=buyKey(it,SH&&SH.id);b[k]=(b[k]||0)+1}
  S.money-=it.price;logLine(`购买【${it.n}】¥${it.price}`);if(S.wk)S.wk.log.push(`购物：${it.n}（¥${it.price}）`);
  if(it.cat==='food'||it.cat==='health'){S.inv[it.id]=(S.inv[it.id]||0)+1;toast(`【${it.n}】已放进背包——在手机「背包」或地图上的背包里使用`,'b')}
  else if(it.cat==='gift'){S.inv[it.id]=(S.inv[it.id]||0)+1;toast(`【${it.n}】已放进背包——见到人时可以送出`,'o')}
  else{S.tools[it.id]=1;toast(`获得道具【${it.n}】：${it.passive}`,'o')}
  drawShop();const m=$('.sp-money');if(m){m.classList.remove('pay');void m.offsetWidth;m.classList.add('pay')}}
G.buy=id=>{const it=ITEM[id];if(it)buyItem(it)};
function useInfo(it){const a=[];if(it.slot)a.push(`周末时段 +${it.slot}`);if(it.fx)a.push(fmtFx(it.fx));if(it.buff)a.push(it.buff.t);return a.filter(Boolean).join(' · ')}
function useItem(id){const it=ITEM[id];if(!S||!it||!['food','health'].includes(it.cat)||!(S.inv[id]>0))return false;
  if(it.slot){if(!S.wk)return toast('只能在周末自由行动时使用'),false;if(S.wk.slots>=WK_SLOTS.length)return toast('周末已经被塞满了，再多就要通宵了'),false}
  if(it.buff&&S.buff)return toast('已经有一个判定加成在生效了：'+S.buff.t),false;
  const before=JSON.parse(JSON.stringify(S));
  S.inv[id]--;const uk=S.wk?'w'+(S.wkCount||0):'t'+S.turn;if(!S.flags._use||S.flags._use.k!==uk)S.flags._use={k:uk,n:0};const un=++S.flags._use.n;
  const mul=un>=4?0:un>=2?.5:1;if(it.fx){const f={};Object.entries(it.fx).forEach(([k,v])=>{f[k]=v>0?Math.floor(v*mul):v});addFx(f)}if(mul<1)toast(mul?'连着用太多，效果减半了':'身体已经麻木了，没什么效果');
  if(it.slot&&S.wk){const w=S.wkCount||0;if(S.flags.slotWk===w-1){addFx({health:-3});toast('连续两个周末靠提神饮料续命：健康 −3')}S.flags.slotWk=w}if(it.slot){S.wk.slots=Math.min(WK_SLOTS.length,S.wk.slots+it.slot);S.wk.log.push(`使用【${it.n}】：多出 ${it.slot} 个时段`)}
  if(it.buff)S.buff=Object.assign({},it.buff);
  S.stats.used=(S.stats.used||0)+1;logLine(`使用【${it.n}】`);toast(`使用了【${it.n}】${useInfo(it)?'：'+useInfo(it):''}`,'b');beep(660,.05);
  persistItemUse(before);
  if($('#scr-map').classList.contains('on')&&S.wk)drawMap();if($('#scr-loc').classList.contains('on')&&WK&&WK.loc)enterLoc(WK.loc,WK.room);return true}
G.useItem=useItem;
let BAG={cat:'cons',sel:null};
const BAG_CATS=[{k:'cons',n:'消耗品',g:'食'},{k:'gift',n:'礼物',g:'礼'},{k:'special',n:'特殊',g:'特'},{k:'tool',n:'工具',g:'具'}];
const BAG_SPECIAL=[
 {id:'_doodle',n:'半张涂鸦',icon:'bookmark',pal:{p:'#fff7d9',a:'#3a3a3a'},desc:()=>'一扇门。门后面是什么，被撕掉了。'+(S.loop>1?'——这一轮，撕口的形状好像变了。':''),tag:'口袋里'},
 {id:'_card',n:'\u6052\u6c38\u5927\u5b66学生证',icon:'book',pal:{a:'#55BBDA',b:'#fff'},desc:()=>`姓名：${G.enteredName()}。照片上的人看起来很困。${S.loop>1?'背面有一道你不记得什么时候划的痕：'+'|'.repeat(Math.min(9,S.loop-1)):''}`,tag:'证件'}];
function bagItems(cat){
 if(cat==='cons')return Object.keys(S.inv||{}).filter(k=>S.inv[k]>0&&ITEM[k]&&(ITEM[k].cat==='food'||ITEM[k].cat==='health')).map(k=>({id:k,it:ITEM[k],n:S.inv[k]}));
 if(cat==='gift')return giftList().map(g=>({id:g.it.id,it:g.it,n:g.n}));
 if(cat==='tool')return Object.keys(S.tools||{}).filter(k=>S.tools[k]&&ITEM[k]).map(k=>({id:k,it:ITEM[k],n:1}));
 const extra=Object.keys(S.inv||{}).filter(k=>S.inv[k]>0&&ITEM[k]&&!['food','health','gift','tool'].includes(ITEM[k].cat)).map(k=>({id:k,it:ITEM[k],n:S.inv[k]}));
 return BAG_SPECIAL.map(x=>({id:x.id,it:x,n:1,sp:1})).concat(extra)}
let bagOpenTimer;
function openBag(cat){if(!S)return;const b=$('#bag');if(cat&&cat!==BAG.cat){BAG.cat=cat;BAG.sel=null}if(b.classList.contains('on'))return;BAG.sel=null;
 clearTimeout(bagOpenTimer);drawBag();b.scrollTop=0;$('#bag-inner').scrollTop=0;b.classList.remove('bag-in');b.classList.add('opening','on');
 bagOpenTimer=setTimeout(()=>b.classList.remove('opening'),260);
}
function closeBag(silent){const b=$('#bag');if(!b)return;clearTimeout(bagOpenTimer);b.classList.remove('on','opening','bag-in');if(silent)return;if($('#phone').classList.contains('on'))renderPhone()}
function drawBag(){const items=bagItems(BAG.cat);if(!items.find(x=>x.id===BAG.sel))BAG.sel=null;
 const cur=items.find(x=>x.id===BAG.sel);const cnt=c=>bagItems(c).reduce((a,x)=>a+(x.sp?0:x.n),0);
 const cells=[];for(let i=0;i<Math.max(15,Math.ceil(items.length/5)*5);i++){const x=items[i];
  cells.push(x?`<div class="bg-cell ${x.id===BAG.sel?'sel':''}" data-i="${x.id}">${pixIcon(x.it.icon,x.it.pal,64)}${x.n>1?`<em>×${x.n}</em>`:''}<span>${x.it.n}</span></div>`:'<div class="bg-cell empty"></div>')}
 let det=items.length?'<div class="bg-none">选择一件物品<small>点击左侧物品查看详情，再点“使用”。</small></div>':'<div class="bg-none">这个口袋还是空的。<small>'+({cons:'便利店、咖啡店有吃的喝的。',gift:'周末去花店、咖啡店、便利店看看吧。',tool:'便利店里有一些长期有用的东西。',special:''}[BAG.cat])+'</small></div>';
 if(cur){const it=cur.it;const isC=BAG.cat==='cons',isG=BAG.cat==='gift';
  const desc=typeof it.desc==='function'?it.desc():nameSub(it.desc||'');
  const eff=isC?useInfo(it):BAG.cat==='tool'?(it.passive||''):isG?(it.sp&&isMet(it.sp)&&S.seen['gift_'+it.sp+'_'+it.id]?'好像是某个人一直在找的东西。':'送给合适的人，关系会进展得更快。'):'';
  const tag=cur.sp?it.tag:({cons:it.cat==='health'?'健康':'食品',gift:'礼物',tool:'道具 · 持有即生效'}[BAG.cat]||'特殊');
  const giveTo=isG?bagGiftTargets():[];
  det=`<div class="bg-clip"></div><div class="bg-big">${pixIcon(it.icon,it.pal,128)}</div><div class="bg-tag">${tag}</div><h3>${it.n}${cur.n>1?` <small>×${cur.n}</small>`:''}</h3><p class="bg-desc">${desc}</p>${eff?`<div class="bg-eff">${eff}</div>`:''}
  <div class="bg-acts">${isC?`<button class="btn orange" id="bag-use">使用</button>`:''}${isG?`<button class="btn orange" id="bag-give" ${giveTo.length?'':'disabled'}>送礼</button>${giveTo.length?'':'<small class="bg-hint">还没有可以送的人，或这回合都送过了</small>'}`:''}</div>`}
 $('#bag-inner').innerHTML=`<div class="bg-chibi"><img src="assets/nanface/smile.png"></div><div class="bg-stamp">APPROVED</div><div class="bg-strap l"></div><div class="bg-strap r"></div>
 <div class="bg-flap"><div class="bg-title">\u5357\u5366\u67ef的帆布包<small>第 ${S.loop} 轮 · ${S.wk?'周末自由行动':'可随时翻看'}</small></div><div class="bg-buckle"></div><div class="bg-money">¥${S.money}</div><button class="bg-x" id="bag-close">合上</button></div>
 <div class="bg-tabs">${BAG_CATS.map(c=>`<button class="bg-tab ${c.k===BAG.cat?'on':''}" data-k="${c.k}"><i>${c.g}</i>${c.n}<b>${c.k==='special'?'':cnt(c.k)}</b></button>`).join('')}</div>
 <div class="bg-body"><div class="bg-grid">${cells.join('')}</div><div class="bg-det">${det}</div></div>
 <div class="bg-foot">${S.buff?`<span class="on">生效中：${S.buff.t}</span>`:'<span>当前没有判定加成</span>'}<span>礼物 ${giftCount()} 件</span>${S.wk?`<span>周末时段 ${S.wk.slots}</span>`:''}</div>`;
 $$('#bag-inner .bg-tab').forEach(e=>e.onclick=()=>{BAG.cat=e.dataset.k;BAG.sel=null;beep(520,.03);drawBag()});
 $$('#bag-inner .bg-cell[data-i]').forEach(e=>e.onclick=()=>{BAG.sel=e.dataset.i;drawBag()});
 $('#bag-close').onclick=()=>closeBag();
 const u=$('#bag-use');if(u){const selected=BAG.sel;u.onclick=e=>{e.stopPropagation();const b=$('#bag'),panel=$('#bag-inner');if(!b.classList.contains('on')||b.classList.contains('opening')||u.disabled||selected!==BAG.sel||getComputedStyle(panel).visibility!=='visible'||Number(getComputedStyle(b).opacity)<.99)return;u.disabled=true;if(useItem(selected))drawBag();else u.disabled=false}};
 const g=$('#bag-give');if(g)g.onclick=()=>bagGive(BAG.sel)}
function bagHere(){return $('#scr-loc').classList.contains('on')&&WK&&WK.loc?locPeople(WK.loc).filter(c=>c!=='yun'&&canGift(c)):[]}
function bagGiftTargets(){const h=bagHere();return h.length?h:REL_CHARS.filter(c=>canGift(c))}
async function bagGive(id){const here=bagHere();const cs=here.length?here:REL_CHARS.filter(c=>canGift(c));if(!cs.length)return toast('这回合没有可以送礼的人了');
 const i=await modal(`<h3>把【${ITEM[id].n}】送给谁？</h3><p style="font-size:19px;color:#8b7d70">${here.length?'就在这里，可以当面送。':'不在身边——会用快递寄过去，再发条消息。'}</p>`,[...cs.map(x=>({t:displayName(x),c:'orange'})),{t:'算了',c:'grey'}]);
 if(i>=cs.length)return;const c=cs[i];
 if(here.length){closeBag(true);return giftAt(c,id)}
 await giftMenu(c,id);drawBag()}
document.addEventListener('DOMContentLoaded',()=>{const b=$('#bag');if(b)b.addEventListener('click',e=>{if(e.target===b)closeBag()})});
G.openBag=openBag;G.closeBag=closeBag;G.bagState=()=>({on:$('#bag').classList.contains('on'),cat:BAG.cat,sel:BAG.sel});

function buffHits(spec){const b=S.buff;if(!b)return false;const a=[].concat(spec.attr);return !b.a||a.includes(b.a)}

function debugWeekend(n=3){if(!S){S=newState();S.phase='main';S.turn=7}beginWeekend(n);WK={res:null}}
G.openMap=(n)=>{if(!S||!S.wk)debugWeekend(n||3);drawMap();show('scr-map')};
G.weekend=weekend;G.give=(id,n=1)=>addItem(id,n);
function resetUi(){NARR.on=false;NARR.skip=false;const narrNode=$('#narr');if(narrNode)narrNode.classList.remove('on');document.body.classList.remove('narr-active');window.StoryReader?.close();currentLine=null;closeLayers();closeModal();$('#vn-choices').classList.remove('on');const dp=$('#dice-panel');if(dp)dp.classList.remove('on');$('#card').classList.remove('on');hideCg();advance=null;if(TYPE){clearTimeout(TYPE.t);TYPE=null}WK=null}
function toTitle(){GEN++;resetUi();S=null;FAST=false;AUTO=false;syncFastBtn();show('scr-title');$('#btn-continue').disabled=!loadRaw('auto');
  const m=meta();let bd=$('#title-badge');if(!bd){bd=document.createElement('div');bd.id='title-badge';$('#scr-title').appendChild(bd)}
  const EL=typeof ENDING_LIST!=='undefined'?ENDING_LIST:[];const n=EL.filter(e=>m.endings[e.k]).length;
  bd.innerHTML=m.cleared?`<b>系统：观测窗口已关闭 · 你毕业了</b><span>结局图鉴 ${n}/${EL.length}</span><button class="btn orange" id="btn-extra">番外 · 繁花落尽</button>`:n?`<span>结局图鉴 ${n}/${EL.length}</span>`:'';bd.style.display=n||m.cleared?'':'none';const ex=$('#btn-extra');if(ex)ex.onclick=()=>openExtra()}
async function openExtra(){const x=window.EXTRA_STORY;if(!x)return;await modal(`<div class="extra-page"><small>番外</small><h3>${x.title}</h3>${x.paras.map(p=>`<p>${p}</p>`).join('')}</div>`,[{t:'合上'}])}
G.openExtra=openExtra;
async function saveMenu(){const html=`<h3>存档</h3>${[1,2,3].map(i=>`<div class="slot"><span>槽位${i}：${slotLabel(loadRaw('s'+i))}</span></div>`).join('')}<p style="font-size:18px;color:#8b7d70">保存日程安排或周末地图的当前进度；剧情从最近的安全检查点恢复，已使用的物品及其收益会保留。</p>`;
  const i=await modal(html,[{t:'存到槽位1'},{t:'存到槽位2'},{t:'存到槽位3'},{t:'取消',c:'grey'}]);if(i<3){if(loadRaw('s'+(i+1))){const confirm=await modal(`<h3>覆盖槽位${i+1}？</h3>`,[{t:'覆盖'},{t:'取消',c:'grey'}]);if(confirm!==0)return}if(manualSave('s'+(i+1)))toast('已保存到槽位'+(i+1))}}
async function loadMenu(){const opts=['auto','s1','s2','s3'];const html=`<h3>读取存档</h3>${opts.map(k=>`<div class="slot"><span>${k==='auto'?'自动':'槽位'+k[1]}：${slotLabel(loadRaw(k))}</span></div>`).join('')}`;
  const i=await modal(html,[...opts.map(k=>({t:k==='auto'?'读自动':'读槽位'+k[1],dis:!loadRaw(k)})),{t:'取消',c:'grey'}]);if(i<4)loadSlot(opts[i])}
function loadSlot(k){const r=loadRaw(k);if(!r)return;GEN++;resetUi();S=migrate(r.d);S.ending=null;FAST=false;AUTO=false;syncFastBtn();S.phase='main';playTurn(!!S.resume)}
G.loadSlot=loadSlot;
$('#btn-new').onclick=()=>newGame();
$('#btn-continue').onclick=()=>loadSlot('auto');
$('#btn-load').onclick=()=>loadMenu();
$$('#vn-hud .mini').forEach(b=>b.onclick=e=>{e.stopPropagation();const a=b.dataset.act;if(a==='phone')openPhone();if(a==='log')openPhone('log');
  if(a==='skip'){setFastMode(!FAST);if(FAST&&TYPE)TYPE.fin()}
  if(a==='auto'){AUTO=!AUTO;if(AUTO)FAST=false;syncFastBtn()}});
G.setFast=v=>setFastMode(v);G.setAuto=v=>{AUTO=!!v;if(AUTO)FAST=false;syncFastBtn()};G.isFast=()=>FAST;G.cfg=CFG;
G.debugJump=(t,patch)=>{GEN++;resetUi();Object.assign(S,patch||{});S.turn=t;S.phase='main';return playTurn()};
G.endingTest=(kind,patch)=>{GEN++;resetUi();if(!S){S=newState();snapshotLoopStart()}if(patch)Object.entries(patch).forEach(([k,v])=>{if(k==='rel')Object.entries(v).forEach(([c,o])=>Object.assign(S.rel[c],o));else if(k==='story')Object.assign(S.story,v);else if(k==='flags')Object.assign(S.flags,v);else S[k]=v});
  S.turn=Math.min(S.turn,24);S.ending=kind==='auto'?null:kind;if(kind==='final'||kind==='true'||kind==='wish'||kind==='endless'){S.ending=kind==='final'?'final':kind}S.phase='main';return endLoop()};
G.decideEnding=()=>decideEnding();G.perfectReady=()=>perfectReady();G.settlement=settlement;G.endLoop=endLoop;

const CHIBI={nan:1,xu:1,jiang:1,li:1,duan:1,jin:1,fa:1,yun:1};
const NAN_FACE={default:'calm',smile:'smile',happy:'happy',surprised:'confused',deadpan:'cold',uneasy:'tired',phone:'calm',tired:'tired',sad:'tired'};
function nanFace(f){let el=$('#vn-face');if(!el){el=document.createElement('div');el.id='vn-face';$('#vn-box').appendChild(el)}
  if(!f||!$('#spr-nan').classList.contains('hide')){el.classList.remove('on');return}
  el.innerHTML=`<img src="assets/nanface/${NAN_FACE[f]||'calm'}.png">`;el.classList.add('on')}
function popBurst(dp,ok,crit){dp.querySelectorAll('.burst').forEach(e=>e.remove());const b=document.createElement('div');
  b.className='burst '+(ok?'ok':'ng')+(crit?' crit':'');b.innerHTML=`<span>${ok?(crit?'CRITICAL!':'SUCCESS!'):(crit?'FUMBLE!!':'FAIL!')}</span><small>${ok?(crit?'大成功':'成功'):(crit?'大失败':'失败')}</small>`;
  dp.appendChild(b);dp.classList.toggle('res-ok',ok);dp.classList.toggle('res-ng',!ok);}
G.popBurst=popBurst;G.nanFaceTest=()=>nanFace('uneasy');
(function(){const t=$('#scr-title');if(!t)return;
  const add=(id,cls,lab,fn)=>{let b=$('#'+id);if(!b){b=document.createElement('button');b.id=id}t.appendChild(b);b.className='hs '+cls;b.setAttribute('aria-label',lab);b.title=lab;if(fn)b.onclick=fn;return b};
  add('btn-new','hs-new','开始游戏');add('btn-continue','hs-cont','继续游戏');add('btn-load','hs-load','读档').innerHTML='<i>读档</i>';
  add('btn-set','hs-set','设置',()=>titleSettings());add('btn-gal','hs-gal','鉴赏',()=>openGallery());
  const box=t.querySelector('.title-box');if(box)box.style.display='none';})();
async function titleSettings(){const seg=(k,arr)=>`<div class="set-seg" data-k="${k}">${arr.map(([v,n])=>`<button class="${CFG[k]===v?'on':''}" data-v="${v}">${n}</button>`).join('')}</div>`;
  const p=modal(`<h3>设置</h3><div class="t-set"><div class="set-r"><b>文字速度</b>${seg('speed',[[0,'瞬间'],[1,'快'],[2,'中'],[3,'慢']])}</div><div class="set-r"><b>自动播放间隔</b>${seg('auto',[[1,'短'],[2,'中'],[3,'长']])}</div><div class="set-r"><b>全屏</b>${seg('full',[[1,'开'],[0,'关']])}</div><div class="set-r"><b>提示音</b>${seg('sound',[[1,'开'],[0,'关']])}</div><div class="set-r"><b>快捷键</b><small>空格/回车：下一句　M：手机　F11：全屏　Esc/右键：返回</small></div></div>`,[{t:'好了'}]);
  $$('#modal-inner .set-seg').forEach(sg=>sg.querySelectorAll('button').forEach(x=>x.onclick=()=>{if(sg.dataset.k==='full')setFull(+x.dataset.v);else{CFG[sg.dataset.k]=+x.dataset.v;saveCfg()}sg.querySelectorAll('button').forEach(y=>y.classList.toggle('on',y===x));beep(1000,.03)}));await p}
const GAL_CG=[{src:'assets/ref/cg_library.webp',t:'图书馆 · 夕阳',d:'某个傍晚，你在图书馆靠窗的位置刷手机。窗外的光把书脊染成橘色。'},
 {src:'assets/ref/poster.webp',t:'宣传海报',d:'#事已至此先吃饭吧　#离开象牙塔 重生之我回到了开题日　#据我所知我一无所知'},
 {src:'assets/ref/campusmap.webp',t:'\u6052\u6c38\u5927\u5b66 · 鸟瞰',d:'校园全景设定图。'},
 {src:'assets/ref/title.webp',t:'标题画面',d:'书桌、笔记本电脑和一摞写着“开始游戏”的书。'}];
function openGallery(){}
G.openGallery=openGallery;
(function(){const m=$('#scr-map');if(m&&!$('#map-me')){const i=document.createElement('img');i.id='map-me';i.src='assets/chibi/nan.png?v=resprite-20261030';i.title='你';m.appendChild(i)}})();G.titleSettings=titleSettings;
setInterval(()=>{if(!S||!S.met)return;const m=meta();m.metAny=m.metAny||{};let ch=false;Object.keys(S.met).forEach(c=>{if(!m.metAny[c]){m.metAny[c]=1;ch=true}});if(ch)saveMeta(m)},3000);
G.newState=newState;G.setState=s=>{S=migrate(s)};
G.hook=(n,f)=>{try{const o=eval(n);if(typeof o==="function")eval(n+"=f(o)")}catch(e){console.warn("[hook]",n,e)}};G.peek=n=>{try{return eval(n)}catch(e){return undefined}}; // audio.js 用：包装内部函数
for(const n of ['drawSchedule','drawMap','closePhone','show']){G.hook(n,o=>function(){const result=o.apply(this,arguments);checkpointSave();return result})}
toTitle();if(loadRaw('auto')?.d?.resume?.at==='finalDefense')loadSlot('auto');
})();
