(()=>{
 const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],B=window.G&&G.bigMap,map=$('#scr-map'),ui=$('#day-ui');if(!B||!ui||!map)return;
 const calm=matchMedia('(prefers-reduced-motion:reduce)'),off=()=>calm.matches||G.isFast();
 const PIC={dorm:'dormday',lab:'lab',library:'library',canteen:'campus',track:'track',store:'store',hospital:'hospital',station:'station'};
 let box=null,t0=0;if(G.dots)G.dots.add(ui,{size:[900,250],cell:17,g:[.00105,.0024,-.92,.62],w:[-.0011,-.0014,0,0],deep:.26,T:4.6,on:()=>map.classList.contains('on')},true);
 const rows=()=>box?$$('.list button',box):[],free=()=>rows().filter(b=>!b.disabled);
 const D=G.dots,bd=(o)=>{const h=document.createElement('i');return D?D.add(h,o):h},onSel=bd({size:[520,72],cell:11,g:[.0021,.003,-.55,.85],w:[-.0021,-.002,0,0],deep:.32,T:3.6}),onAir=bd({size:[380,120],cell:12,g:[.0022,.0018,-.45,.85],w:[-.0024,-.002,0,0],deep:.34,T:3.2}),onPic=bd({size:[500,150],cell:13,g:[.0002,.0068,-.3,.86],w:[-.0011,-.0032,0,0],deep:.24});
 function sel(b,snd){const cd=b&&b.querySelector('.cd');if(cd)G.mind?G.mind.glow(b,onAir):cd.append(onAir);else if(b&&D&&onSel.parentNode!==b&&box.id==='day-panel')b.append(onSel);for(const r of rows())r.classList.toggle('sel',r===b);G.stat&&G.stat.peek(b);if(b&&snd&&!off()&&G.peek('CFG').sound)window.GameAudio?.sfx('tick',.35)}
 const cost=t=>{const h=document.createDocumentFragment();for(const w of t.split(' ')){if(!w)continue;const m=w.match(/^([^\d+\-−¥]{1,5})([+\-−])(¥?[\d.]+)$/),e=document.createElement('s');if(m&&m[2]!=='+'){const q=document.createElement('q');q.textContent=w;e.append(q)}else e.textContent=w;h.append(h.childNodes.length?' ':'',e)}return h};
 function dress(p){box=p;t0=performance.now();ui.classList.add('box');
  for(const s of $$('.list small',p))if(!/^✕/.test(s.textContent)&&/[+\-−]¥?\d/.test(s.textContent))s.replaceChildren(cost(s.textContent));
  const title=$('h2,h3',p),name=title.firstChild.textContent.trim(),id=Object.keys(LOCS).find(k=>LOCS[k].n===name),R=rows();G.cut(title);
  if(p.id==='day-panel'){const pic=document.createElement('div');pic.className='pic';if(PIC[id])pic.style.backgroundImage=`url(assets/bg/${PIC[id]}.webp)`;else pic.classList.add('no');p.prepend(pic);if(D)pic.append(onPic);const list=$('.list',p),rest=p.offsetHeight-list.offsetHeight,h=Math.min(66,Math.max(44,Math.floor((776-rest)/Math.max(1,R.length))-9));p.style.setProperty('--rh',h+'px');if(p.offsetHeight>782)p.classList.add('slim')}
  sel(free().find(b=>!b.classList.contains('no'))||free()[0]);
  p.addEventListener('pointermove',e=>{const b=e.target.closest('.list button:not(:disabled)');if(b&&!b.classList.contains('sel'))sel(b,true)});
  const M=G.mv,big=p.id==='day-panel';if(!big&&G.mind){G.mind.ring(p);sel(R.find(b=>b.classList.contains('sel')))}else if(M){M.go(p,big?[{translate:'640px 40px',rotate:'10deg'},{translate:'-22px 0',rotate:'-1.4deg',offset:.62},{translate:'6px 0',rotate:'.4deg',offset:.82},{translate:'0 0',rotate:'0deg'}]:[{opacity:0,translate:'0 46px',rotate:'-5deg',scale:.8},{opacity:1,translate:'0 -5px',rotate:'.8deg',scale:1.02,offset:.65},{translate:'0 0',rotate:'0deg',scale:1}],big?340:220,{easing:'ease-out'});R.forEach((e,i)=>M.go(e,[{opacity:0,translate:'150px 0',rotate:'3deg'},{opacity:1,translate:'0 0',rotate:'0deg'}],210,{delay:(big?90:50)+Math.min(i,8)*24,easing:M.BACK}))}
  B.wake()}
 const shut=()=>{box=null;G.stat&&G.stat.peek(null);ui.classList.remove('box');B.wake()};
 new MutationObserver(rs=>{for(const r of rs){for(const p of r.addedNodes)if(p.id==='day-panel'||p.id==='day-menu')dress(p);for(const p of r.removedNodes)if(p===box)shut()}}).observe(map,{childList:true});
 addEventListener('keydown',e=>{if(!box||!box.isConnected||G.peek('overlayOpen')()||e.ctrlKey||e.altKey||e.metaKey)return;const L=free();if(!L.length)return;if(box.id==='day-menu'&&G.mind){const b=G.mind.step(e.code,L);if(b){e.preventDefault();e.stopImmediatePropagation();sel(b,true);return}}const i=L.findIndex(b=>b.classList.contains('sel')),up=e.code==='ArrowUp'||e.code==='KeyW',dn=e.code==='ArrowDown'||e.code==='KeyS';
  if(up||dn){e.preventDefault();e.stopImmediatePropagation();const b=L[(i+(dn?1:-1)+L.length)%L.length];sel(b,true);b.scrollIntoView({block:'nearest'})}
  else if(['Enter','Space'].includes(e.code)&&!e.repeat&&i>=0&&!document.activeElement?.closest?.('#day-panel .ft,#day-panel .who,#day-panel .tabs')){e.preventDefault();e.stopImmediatePropagation();if(performance.now()-t0>350)L[i].click()}},true);   // 面板刚弹出来那一下不算数，免得走路时连按空格误选
})();
