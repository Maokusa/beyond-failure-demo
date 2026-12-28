(()=>{
 const map=document.getElementById('scr-map');if(!map||!window.G)return;
 const points={
  track:[365,235],dorm:[592,307],lab:[865,300],
  store:[252,400],canteen:[280,515],station:[711,445],
  library:[570,555],hospital:[945,505],cafe:[210,670],flower:[785,665]
 };
 map.classList.add('campus-map-v2');
 const heading=document.createElement('header');heading.className='campus-map-heading';
 heading.innerHTML='<h2><small>\u6052\u6c38\u5927\u5b66</small>校园导览</h2><p>点选地点，开始周末行动。<br>购物不消耗行动时段。</p>';map.append(heading);
 const footer=document.createElement('p');footer.className='campus-map-footer';footer.textContent='可放大、拖动地图\n角色位置随时间变化';map.append(footer);
 function decorate(){
  for(const [id,[x,y]] of Object.entries(points)){
   const pin=map.querySelector('[data-loc="'+id+'"]');if(!pin)continue;
   pin.style.left=x+'px';pin.style.top=y+'px';pin.setAttribute('role','button');pin.tabIndex=0;
   pin.setAttribute('aria-label','前往'+LOCS[id].n);
   pin.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pin.click()}};
  }
  const stall=map.querySelector('.hot.stall');if(stall){stall.style.left='455px';stall.style.top='745px';stall.setAttribute('role','button');stall.tabIndex=0;stall.setAttribute('aria-label',stall.textContent);stall.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();stall.click()}}}
 }
 G.hook('drawMap',original=>function(...args){const result=original.apply(this,args);decorate();return result});
 G.campusMap={decorate,points};decorate();
})();
