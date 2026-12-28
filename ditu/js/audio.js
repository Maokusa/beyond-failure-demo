(function(){
'use strict';
const BGM={title:['title'],daily:['weekend'],study:['weekend'],night:['weekend'],weekend:['weekend'],shop:['weekend'],cafe:['weekend'],tense:['mystery'],sad:['weekend'],good:['weekend'],mystery:['mystery']};
const TRACK_NAMES={title:'Happy LoFi Day',weekend:'Happy Adventure Loop',mystery:'Echoes of the Past'};
const SFX=['click','hover','phone_open','phone_close','sms','page','dice','success','fail','coin','use','gift','rel_up','stage_up','step','door','blip','fast','ending','glitch'];
const KEY='bzgk_audio';
const A=Object.assign({bgm:.5,sfx:.7,mute:false},(()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}})());
const saveA=()=>{try{localStorage.setItem(KEY,JSON.stringify(A))}catch(e){}};
const base='assets/audio/';
let suspended=false;
let charTheme=null,galleryTheme=null,unlocked=false,cur=null,curName=null,curScene=null,want='title',override=null,checking=false,fadeT=null;
const tracks={},sceneTracks={},failed=new Set();
const bv=()=>A.mute?0:A.bgm;
const mk=n=>{const a=new Audio();a.loop=true;a.preload='metadata';a.src=base+'bgm/'+n+'.mp3';a.volume=0;a.dataset.bgm=n;
  a.addEventListener('ended',()=>{if(cur!==a)return;a.currentTime=0;if(!suspended&&unlocked&&bv()>0)a.play().catch(()=>{})});
  a.addEventListener('error',()=>{failed.add(n);if(cur===a){curScene=null;fadeTo(sceneOf())}});return a};
function updateNow(){document.querySelectorAll('.au-now').forEach(e=>e.textContent=curName?'正在播放：'+(TRACK_NAMES[curName]||curName):'点击后开始播放')}
function fadeTo(scene){
  if(scene===curScene&&cur)return;
  const playlist=(BGM[scene]||[scene.replace(/^track:/,'')]).filter(n=>!failed.has(n));if(!playlist.length)return;
  const name=playlist.includes(sceneTracks[scene])?sceneTracks[scene]:playlist[0];sceneTracks[scene]=name;
  if(curName===name&&cur){curScene=scene;return;}
  const old=cur,oldVolume=old?.volume||0;clearInterval(fadeT);
  curScene=scene;curName=name;cur=tracks[name]=tracks[name]||mk(name);
  Object.values(tracks).forEach(a=>{if(a!==old&&a!==cur){a.pause();a.volume=0}});
  if(cur.ended)cur.currentTime=0;cur.volume=0;if(!suspended&&unlocked&&bv()>0)cur.play().catch(()=>{});updateNow();
  let tick=0;const count=24,target=cur;
  fadeT=setInterval(()=>{if(cur!==target)return clearInterval(fadeT);const k=++tick/count;
    target.volume=Math.min(1,bv()*k);if(old&&old!==target)old.volume=bv()>0?Math.max(0,oldVolume*(1-k)):0;
    if(tick>=count){clearInterval(fadeT);if(old&&old!==target){old.pause();old.volume=0}}},50);
}
function sceneOf(){
  if(galleryTheme)return 'track:'+galleryTheme;if(checking)return 'tense';if(charTheme)return charTheme;if(override)return override;
  const id=document.querySelector('.screen.on')?.id||'scr-title';
  if(id==='scr-title')return 'title';
  if(id==='scr-shop')return document.getElementById('shop-bg').className.includes('cafe')?'cafe':'shop';
  if(id==='scr-map')return 'weekend';
  if(id==='scr-loc'){const bg=document.getElementById('loc-bg').className;return bg.includes('library')?'study':bg.includes('cafe')?'cafe':bg.includes('bedroom')?'night':'weekend'}
  if(id==='scr-end')return 'sad';
  if(id==='scr-vn'){const bg=document.getElementById('vn-bg').className;const place=document.getElementById('vn-place').textContent;
    if(/night/.test(bg)||/夜|熄灯|凌晨/.test(place))return 'night';if(/library/.test(bg))return 'study';if(/cafe|store|market/.test(bg))return 'cafe'}
  return 'daily';
}
function safeS(){return window.G&&G.peek?G.peek('S'):null}
function sync(){want=sceneOf();if(unlocked)fadeTo(want);else {curName=null;curScene=null}}
function setOverride(n){override=n;sync()}
function nextPreview(){
 const names=Object.keys(TRACK_NAMES).filter(k=>{const owner={theme_song_jin:'jin',theme_ye_famo:'fa'}[k];return !failed.has(k)&&(!owner||!window.G||!G.isMet||G.isMet(owner))});
 if(!names.length)return;galleryTheme=names[(names.indexOf(galleryTheme||curName)+1)%names.length];sync();
 document.querySelectorAll('.audio-set select').forEach(select=>select.value=galleryTheme);
}
const pool={};
function sfx(n,vol=1){if(suspended||A.mute||!A.sfx||!unlocked)return;try{let p=pool[n];if(!p){p=pool[n]=[0,1,2].map(()=>{const a=new Audio(base+'sfx/'+(n==='success'?'success-chime.m4a':['ring','tick','bell','shift','lock'].includes(n)?n+'.m4a':n+'.mp3'));a.preload='auto';return a})}
  const a=p.find(x=>x.paused||x.ended)||p[0];a.volume=Math.min(1,A.sfx*vol);a.currentTime=0;a.play().catch(()=>{})}catch(e){}}
let ctx=null,lastBlip=0;
function blip(){if(suspended||A.mute||!A.sfx||!unlocked)return;const now=performance.now();if(now-lastBlip<55)return;lastBlip=now;
  try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();const o=ctx.createOscillator(),g=ctx.createGain();o.type='square';o.frequency.value=520+Math.random()*120;
  g.gain.value=.025*A.sfx;o.connect(g);g.connect(ctx.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.04);o.stop(ctx.currentTime+.05)}catch(e){}}
function pauseAudio(){suspended=true;clearInterval(fadeT);Object.values(tracks).forEach(a=>a.pause());Object.values(pool).flat().forEach(a=>a.pause());ctx?.suspend().catch(()=>{})}
function resumeAudio(){if(document.hidden)return;suspended=false;if(unlocked){ctx?.resume().catch(()=>{});if(cur&&bv()>0){cur.volume=bv();cur.play().catch(()=>{})}}}
document.addEventListener('visibilitychange',()=>document.hidden?pauseAudio():resumeAudio());
addEventListener('bzgk-pause',pauseAudio);addEventListener('bzgk-resume',resumeAudio);
function unlock(){if(unlocked)return;unlocked=true;sync();if(cur&&bv()>0)cur.play().catch(()=>{})}
['pointerdown','keydown','touchstart'].forEach(ev=>document.addEventListener(ev,unlock,{capture:true}));
document.addEventListener('click',e=>{const b=e.target.closest('button,.btn,.ph-app,[data-act],.choice');if(!b)return;
  if(b.matches('[data-act=skip],[data-act=auto]'))sfx('fast');else if(!b.closest('#phone-close'))sfx('click',.7)},true);
let lastHover=null;
document.addEventListener('mouseover',e=>{const b=e.target.closest('button:not([disabled]),.btn,.ph-app');if(b&&b!==lastHover){lastHover=b;sfx('hover',.35)}else if(!b)lastHover=null},true);
function wrap(name,fn){if(window.G&&G.hook)G.hook(name,fn);else console.warn('[audio] no G.hook')}
wrap('show',o=>function(id){const r=o.apply(this,arguments);if(id!=='scr-vn'&&id!=='scr-end')charTheme=null;if(id==='scr-title'){checking=false;charTheme=null;override=null;epiOn=false}if(id!=='scr-end')override=override==='mystery'||override==='good'||override==='sad'?null:override;sync();return r});
wrap('setBg',o=>function(){const r=o.apply(this,arguments);sync();return r});
wrap('openPhone',o=>function(){const r=o.apply(this,arguments);sfx('phone_open',.8);return r});
wrap('closePhone',o=>function(){if(galleryTheme){galleryTheme=null;setTimeout(sync,0)}sfx('phone_close',.8);return o.apply(this,arguments)});
wrap('pushMsg',o=>function(c,t,me,x){const r=o.apply(this,arguments);if(!me&&(x&&x.silent||document.querySelector('#phone.on')))sfx('sms');return r});
wrap('phoneGo',o=>function(app){if(app!=='set')galleryTheme=null;sfx('page',.6);const r=o.apply(this,arguments);sync();return r});
wrap('check',o=>async function(){checking=true;sync();
  const dp=document.getElementById('dice-panel');
  const obs=new MutationObserver(ms=>{for(const m of ms)if(m.target.classList?.contains('roll')&&m.type==='attributes'&&!document.getElementById('jd-shift'))sfx('dice',.8)});
  if(dp)obs.observe(dp,{subtree:true,attributes:true,attributeFilter:['class']});
  try{return await o.apply(this,arguments)}finally{obs.disconnect();checking=false;sync()}});
document.getElementById('dice-panel')?.addEventListener('judgment-result',e=>{
  for(const name of ['dice','shift','success','fail'])for(const a of pool[name]||[]){a.pause();a.currentTime=0}
  const name=e.detail.ok?'success':'fail';sfx(name);
  document.dispatchEvent(new CustomEvent('game-result-sound',{detail:{name}}));
});
wrap('buyItem',o=>function(it){const m=window.S?null:null;const before=safeS()&&safeS().money;const r=o.apply(this,arguments);const S=safeS();if(S&&S.money<before)sfx('coin');return r});
wrap('useItem',o=>function(){const r=o.apply(this,arguments);if(r!==false)sfx('use');return r});
wrap('giveGift',o=>function(){const r=o.apply(this,arguments);if(r!=null)sfx('gift');return r});
wrap('addRel',o=>function(c,n){const r=o.apply(this,arguments);if(n>0)sfx('rel_up',.5);return r});
wrap('setStage',o=>async function(c,n){const S=safeS();const b=S&&S.rel&&S.rel[c]?JSON.stringify(S.rel[c]):null;const r=await o.apply(this,arguments);sfx('stage_up');return r});
wrap('ach',o=>function(id){const r=o.apply(this,arguments);sfx('stage_up',.8);return r});
wrap('enterLoc',o=>function(){sfx('door',.8);return o.apply(this,arguments)});
wrap('drawMap',o=>function(){const r=o.apply(this,arguments);return r});
wrap('openShop',o=>function(){sfx('door',.6);return o.apply(this,arguments)});
wrap('typeOut',o=>function(el,text){const p=o.apply(this,arguments);if(text){let live=true;p.then(()=>live=false);
  const tick=()=>{if(!live)return;blip();setTimeout(tick,70)};setTimeout(tick,10)}return p});
wrap('settlement',o=>function(kind){charTheme=null;epiOn=false;const good=['true','perfect','pass'].includes(kind),myst=kind==='endless';
  setOverride(myst?'mystery':good?'good':'sad');sfx('ending');return o.apply(this,arguments)});
wrap('trueFinish',o=>function(){setOverride('mystery');sfx('glitch');return o.apply(this,arguments)});
wrap('startLoop',o=>function(){const S=safeS();if(S&&S.loop>1)sfx('glitch',.7);override=null;return o.apply(this,arguments)});
const EV_THEME={xu_confession:'track:dream_culture',fa_intro:'theme_ye_famo',jin_c2:'theme_song_jin',jin_sp:'theme_song_jin',fa_c2:'theme_ye_famo',fa_sp:'theme_ye_famo',fa_k3:'theme_ye_famo'};
const EPI_THEME={jin:'theme_song_jin',fa:'theme_ye_famo'};
wrap('playEvent',o=>async function(ev){const t=ev&&EV_THEME[ev.id];if(!t)return o.apply(this,arguments);charTheme=t;sync();
  try{return await o.apply(this,arguments)}finally{charTheme=null;sync()}});
wrap('showCg',o=>function(st){try{if(st&&st.tag==='后日谈'){const c=(st.chars||[]).map(x=>x.c).find(c=>EPI_THEME[c]);charTheme=c?EPI_THEME[c]:null;epiOn=!!c;sync()}else if(epiOn&&st&&st.tag){epiOn=false;charTheme=null;sync()}}catch(e){}return o.apply(this,arguments)});
let epiOn=false;
document.addEventListener('click',e=>{if(e.target.closest('#scr-map [data-loc],#scr-map .map-node,#scr-map .loc,#scr-loc [data-room]'))sfx('step')},true);
function audioControls(container){
  if(!container||container.querySelector('.audio-set'))return;
  const box=document.createElement('div');box.className='audio-set';
  box.innerHTML=`<div class="set-r"><label for="au-bgm">音乐音量</label><input aria-label="音乐音量" type="range" min="0" max="100" id="au-bgm" value="${Math.round(A.bgm*100)}"></div>
   <div class="set-r"><label for="au-sfx">音效音量</label><input aria-label="音效音量" type="range" min="0" max="100" id="au-sfx" value="${Math.round(A.sfx*100)}"></div>
   <div class="set-r"><b>声音</b><div class="set-seg"><button data-m="0" class="${A.mute?'':'on'}">开启</button><button data-m="1" class="${A.mute?'on':''}">全部静音</button></div></div>
   <div class="au-now" aria-live="polite"></div>
   <label class="au-select-label">音乐试听<select aria-label="试听曲目"><option value="">自动跟随场景</option>${Object.entries(TRACK_NAMES).map(([k,n])=>{const ow={theme_song_jin:'jin',theme_ye_famo:'fa'}[k];const lk=ow&&window.G&&G.isMet&&!G.isMet(ow);return `<option value="${lk?'':k}" ${lk?'disabled':''} ${!lk&&galleryTheme===k?'selected':''}>${lk?'???的主题':n}</option>`}).join('')}</select></label>
   <button class="ph-btn au-next">试听下一首</button>
   <small class="au-note">同一场景固定播放一首，结束后重复本曲；切换场景、剧情或判定时按情境切换。试听关闭后恢复场景音乐。部分音乐来自 OpenGameArt（CC0）。回忆曲 Dream Culture — Kevin MacLeod，<a href="https://incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN1300046" target="_blank" rel="noopener">incompetech.com</a>，<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>；原曲未修改，仅播放时淡入淡出。</small>`;
  container.appendChild(box);updateNow();
  box.querySelector('#au-bgm').oninput=e=>{A.bgm=e.target.value/100;saveA();if(cur){cur.volume=bv();if(cur.paused&&!suspended&&unlocked&&bv()>0)cur.play().catch(()=>{})}};
  box.querySelector('#au-sfx').oninput=e=>{A.sfx=e.target.value/100;saveA()};box.querySelector('#au-sfx').onchange=()=>sfx('click');
  box.querySelector('select').onchange=e=>{galleryTheme=e.target.value||null;sync()};
  box.querySelector('.au-next').onclick=nextPreview;
  box.querySelectorAll('[data-m]').forEach(x=>x.onclick=()=>{A.mute=x.dataset.m==='1';saveA();Object.values(tracks).forEach(a=>{if(A.mute){a.volume=0;a.pause()}});if(!A.mute&&!suspended&&cur&&unlocked){cur.volume=bv();cur.play().catch(()=>{})}box.querySelectorAll('[data-m]').forEach(y=>y.classList.toggle('on',y===x))});
}
wrap('appSet',o=>function(b){const r=o.apply(this,arguments);audioControls(b);return r});
wrap('titleSettings',o=>function(){const promise=o.apply(this,arguments);audioControls(document.querySelector('#modal .modal-content'));return Promise.resolve(promise).finally(()=>{galleryTheme=null;sync()})});
setInterval(()=>{const scene=sceneOf();if(unlocked&&scene!==curScene)fadeTo(scene)},800);
window.GameAudio={story:setOverride,sfx,blip,sync,state:A,get scene(){return curName},get category(){return curScene},get el(){return cur},get tracks(){return Object.keys(TRACK_NAMES)},next:nextPreview,unlock};
sync();
})();
