(()=>{
 const title=document.getElementById('scr-title');if(!title)return;const calm=matchMedia('(prefers-reduced-motion: reduce)');
 for(const [key,id,wait] of [['start','btn-new',0],['continue','btn-continue',0],['load','btn-load',170],['notebook','btn-gal',0],['settings','btn-set',190]]){
  const b=document.getElementById(id);if(!b)continue;const box=document.createElement('div');box.className='title-object object-'+key;b.className='object-hit';b.removeAttribute('style');b.innerHTML='';box.append(b);
  if(key==='continue')box.insertAdjacentHTML('beforeend','<span class="no-save-label">暂无自动存档</span>');title.append(box);
  const act=b.onclick;b.onclick=e=>{if(title.dataset.transitioning)return;title.dataset.transitioning='true';setTimeout(()=>{delete title.dataset.transitioning;act&&act.call(b,e)},calm.matches?0:wait)}}
})();
