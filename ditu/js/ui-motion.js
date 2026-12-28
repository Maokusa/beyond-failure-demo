(()=>{
 const stage=document.getElementById('stage');if(!stage||!window.G)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),running=new Map();let background=null;
 const duration=()=>reduced.matches?0:G.isFast()?60:240;
 function animate(el,frames,ms=duration()){
  if(!el)return;running.get(el)?.cancel();running.delete(el);if(!ms)return;
  const animation=el.animate(frames,{duration:ms,easing:'cubic-bezier(.2,.75,.25,1)'});running.set(el,animation);
  const done=()=>{if(running.get(el)===animation)running.delete(el)};animation.finished.then(done,done);return animation;
 }
 function enter(el){return animate(el,[{opacity:.35,translate:'0 10px'},{opacity:1,translate:'0 0'}])}
 function remove(el){
  if(!el||el.dataset.motionLeaving)return;el.dataset.motionLeaving='true';el.inert=true;
  const animation=animate(el,[{opacity:getComputedStyle(el).opacity},{opacity:0}],Math.min(180,duration()));
  if(animation)animation.finished.then(()=>el.remove(),()=>el.remove());else el.remove();
 }
 function fast(){stage.classList.toggle('motion-fast',G.isFast())}
 G.hook('syncFastBtn',original=>function(){const value=original.apply(this,arguments);fast();return value});fast();
 G.hook('setBg',original=>function(){
  const bg=document.getElementById('vn-bg'),oldStyle=getComputedStyle(bg),image=oldStyle.backgroundImage;
  const visible=document.getElementById('scr-vn').classList.contains('on'),position=oldStyle.backgroundPosition,size=oldStyle.backgroundSize;
  const value=original.apply(this,arguments);
  if(image===getComputedStyle(bg).backgroundImage)return value;
  if(background){running.get(background)?.cancel();background.remove();background=null}
  if(visible&&duration()&&image!=='none'){
   const old=document.createElement('div');old.className='scene-background-veil';old.setAttribute('aria-hidden','true');old.style.backgroundImage=image;old.style.backgroundPosition=position;old.style.backgroundSize=size;
   bg.after(old);background=old;const a=animate(old,[{opacity:1},{opacity:0}],duration()+60);
   const cleanup=()=>{old.remove();if(background===old)background=null};a?.finished.then(cleanup,cleanup);
  }
  return value;
 });
 G.hook('phoneGo',original=>function(){
  const before=G.peek('PH'),key=before&&[before.app,before.sub,before.tab].join('|'),value=original.apply(this,arguments),after=G.peek('PH');
  if(key!==[after.app,after.sub,after.tab].join('|'))enter(document.getElementById('ph-body'));return value;
 });G.phoneGo=G.peek('phoneGo');
 for(const [name,id,target] of [['modal','modal','modal-inner'],['openProfile','profile','pf-inner'],['openGallery','gal','gal-body']]){
  G.hook(name,original=>function(){const was=document.getElementById(id)?.classList.contains('on'),value=original.apply(this,arguments);if(was)enter(document.getElementById(target)||document.querySelector('.'+target));return value});
  G[name]=G.peek(name);
 }
 const nested=['dice-panel','cg','vn-choices'].map(id=>document.getElementById(id)).filter(Boolean);
 const sync=()=>nested.forEach(el=>{el.inert=!el.classList.contains('on')});
 const observer=new MutationObserver(sync);nested.forEach(el=>observer.observe(el,{attributes:true,attributeFilter:['class']}));sync();
 reduced.addEventListener('change',()=>{if(reduced.matches){for(const a of running.values())a.finish()}});
 window.addEventListener('pagehide',()=>{for(const a of running.values())a.cancel();background?.remove();background=null});
 G.uiMotion={remove};
})();
