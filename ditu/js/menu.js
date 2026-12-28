(()=>{
 const $=s=>document.querySelector(s),P=G.peek,call=(n,...a)=>P(n)(...a),S=()=>G.state();
 $('#phone-frame').src='assets/ui3d/phone.png';
 const ORDER=['sms','feed','contacts','map','bag','status','attr','memo','shop','work','loan','cal','dex','log','save','load','set','quit'];
 const main=()=>S()&&S().phase==='main',onMap=()=>main()&&!!$('#scr-map.on.day')&&!!G.day&&!(G.bigMap&&G.bigMap.busy),onSched=()=>main()&&!!$('#scr-sched.on');
 G.phone_={onMap};
 const EXTRA=[['map','校园地图','地图',onMap],['attr','分配属性','属性',()=>onMap()||onSched()],['quit','回到标题','回标题',()=>onMap()||onSched()]];
 G.hook('homeHtml',o=>function(){const t=document.createElement('template');t.innerHTML=o.apply(this,arguments);const g=t.content.querySelector('.ph-grid');
  for(const i of g.querySelectorAll('.ai.ic img'))i.src='assets/ui3d/a_'+i.closest('.app-ico').dataset.k+'.png';
  for(const [k,alt,n,ok] of EXTRA)if(ok()){const b=document.createElement('button');b.className='app-ico';b.dataset.k=k;b.innerHTML=`<span class="ai ic"><img src="assets/ui3d/a_${k==='quit'?'home':k}.png" alt="${alt}"></span>${k==='attr'&&S().free?`<i class="bd">${S().free}</i>`:''}<em>${n}</em>`;g.append(b)}
  if(g.querySelector('[data-k=attr]'))g.querySelector('[data-k=status] .bd')?.remove();                              // 点数的红点只挂在“属性”上
  [...g.children].sort((a,b)=>ORDER.indexOf(a.dataset.k)-ORDER.indexOf(b.dataset.k)).forEach(b=>g.append(b));return t.innerHTML});
 G.hook('phoneGo',o=>function(app){
  if(app==='map'&&onMap()){call('closePhone');G.day.over();return}
  if(app==='quit'&&(onMap()||onSched())){call('closePhone');call('hudAct','title');return}
  if(app==='attr'&&(onMap()||onSched())){const map=onMap();call('closePhone');if(!map){call('hudAct','attr');return}
   call('attrScreen','alloc').then(()=>{call('show','scr-map');call('drawMap');const k=document.activeElement;if(k&&k.blur)k.blur()});return}
  return o.apply(this,arguments)});
 const pre=[];for(const k of ORDER){const i=new Image();i.src='assets/ui3d/a_'+(k==='quit'?'home':k)+'.png';if(i.decode)i.decode().catch(()=>{});pre.push(i)}G.menuPre=pre;
})();
