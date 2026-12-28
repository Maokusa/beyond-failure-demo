(()=>{
 const M=new Map(),box={getItem:k=>M.has(String(k))?M.get(String(k)):null,setItem:(k,v)=>{M.set(String(k),String(v))},removeItem:k=>{M.delete(String(k))},clear:()=>M.clear(),key:i=>[...M.keys()][i]??null,get length(){return M.size}};
 for(const n of ['localStorage','sessionStorage'])try{Object.defineProperty(window,n,{configurable:true,get:()=>box})}catch(e){}
 const d=document.documentElement,get=(o,n)=>Object.getOwnPropertyDescriptor(o,n)?.get,iw=get(window,'innerWidth'),ih=get(window,'innerHeight'),W=iw?()=>iw.call(window):()=>d.clientWidth,H=ih?()=>ih.call(window):()=>d.clientHeight,touch=matchMedia('(pointer:coarse)').matches||/[?&]shouji\b/.test(location.search);
 let rot=false;const Z=window.ZS={touch,get rot(){return rot},lay};
 function lay(){const w=W(),h=H(),L=Math.max(w,h),s=Math.min(w,h);rot=touch&&h>w;d.classList.toggle('sj',touch&&Math.min(L/1600,s/900)<.8);d.classList.toggle('touch',touch);d.classList.toggle('zs-rot',rot);d.style.setProperty('--vw_',w+'px');d.style.setProperty('--vh_',h+'px')}
 if(iw&&ih)try{Object.defineProperty(window,'innerWidth',{configurable:true,get:()=>rot?H():W()});Object.defineProperty(window,'innerHeight',{configurable:true,get:()=>rot?W():H()})}catch(e){}
 const box_=r=>new DOMRect(r.top,W()-r.right,r.height,r.width);
 for(const P of [Element.prototype,Range.prototype]){const g=P.getBoundingClientRect;P.getBoundingClientRect=function(){const r=g.call(this);return rot?box_(r):r}}
 {const E=MouseEvent.prototype,x=get(E,'clientX'),y=get(E,'clientY');if(x&&y)for(const [n,f] of [['clientX',function(){return rot?y.call(this):x.call(this)}],['clientY',function(){return rot?W()-x.call(this):y.call(this)}]])Object.defineProperty(E,n,{configurable:true,get:f})}
 {const f=Document.prototype.elementFromPoint;Document.prototype.elementFromPoint=function(x,y){return rot?f.call(this,W()-y,x):f.call(this,x,y)}}
 lay();for(const n of ['resize','orientationchange'])addEventListener(n,lay,true);
 if(touch)addEventListener('click',function f(){removeEventListener('click',f,true);if(window!==top)return;const r=d.requestFullscreen;if(r)Promise.resolve(r.call(d,{navigationUI:'hide'})).then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})},true);
 addEventListener('contextmenu',e=>{if(touch)e.preventDefault()});
 {const t=document.createElement('audio');t.volume=.5;if(t.volume!==.5){
  const AC=window.AudioContext||window.webkitAudioContext,A0=window.Audio,all=[],spare=[];let C=null;
  const MU='data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACA'+'gICA'.repeat(133)+'';
  const link=q=>{if(!C||q.g)return;try{q.g=C.createGain();q.g.gain.value=q.v;C.createMediaElementSource(q.a).connect(q.g);q.g.connect(C.destination)}catch(e){}};
  const hook=a=>{const q={a,v:1,g:null,ok:false,want:false},play=a.play.bind(a),stop=a.pause.bind(a);all.push(q);a.__yin=q;
   Object.defineProperty(a,'volume',{configurable:true,get:()=>q.v,set:v=>{q.v=v;if(q.g)q.g.gain.value=v}});
   a.play=()=>{q.want=true;link(q);const p=play();p&&p.then(()=>{q.ok=true},()=>{});return p};a.pause=()=>{q.want=false;stop()};q.stop=stop;q.play=play;return q};
  const wakeUp=()=>{try{C=C||new AC();if(C.state!=='running')C.resume();
   while(spare.length<4){const q=hook(new A0(MU));q.sp=true;spare.push(q)}
   for(const q of all){link(q);if(q.ok)continue;if(!q.sp&&!q.want)continue;const p=q.play();p&&p.then(()=>{q.ok=true;if(!q.want)q.stop()},()=>{})}}catch(e){}};
  for(const n of ['touchend','click'])window.addEventListener(n,wakeUp,true);
  window.Audio=function(s){const i=spare.findIndex(q=>q.ok),q=i<0?hook(new A0()):spare.splice(i,1)[0];q.sp=false;if(s!==undefined)q.a.src=s;return q.a};window.Audio.prototype=A0.prototype}}
})();
