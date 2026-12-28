(()=>{
 const $=s=>document.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],P=G.peek,call=(n,...a)=>P(n)(...a),S=()=>G.state(),stage=$('#stage');stage.classList.add('dlg');
 const calm=matchMedia('(prefers-reduced-motion:reduce)');
 const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};

 const I=p=>`<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
 const ICON={
  xue:I('<path d="M16 9c-3-2.4-7-3-11-2.600V24c4-.4 8 .2 11 2.600 3-2.400 7-3 11-2.600V6.400C23 6 19 6.600 16 9zM16 9v17"/>'),
  jiao:I('<path d="M5 7h22v14H15l-6 5v-5H5z"/><path d="M11 14h.1M16 14h.1M21 14h.1" stroke-width="3.400"/>'),
  chuang:I('<path d="M11 21c-3-2-4-5-4-7.500a9 9 0 0 1 18 0c0 2.500-1 5.500-4 7.500v2H11zM12 27.500h8"/>'),
  cai:I('<circle cx="16" cy="16" r="11"/><path d="M11.500 10.500l4.500 5.500 4.500-5.500M16 16v7M12 17h8M12 20.300h8"/>'),
  ti:I('<path d="M4 13v6M8.500 9.500v13M23.500 9.500v13M28 13v6M8.500 16h15"/>'),
  yun:I('<path d="M16 15.500c-4-7-11-4-9 .500 1 2 5 1.500 9-.500zM16 15.500c4-7 11-4 9 .500-1 2-5 1.500-9-.500zM16 15.500c-6 2-6 9-1.500 8.500 2-.200 2-4 1.500-8.500zM16 15.500c6 2 6 9 1.500 8.500-2-.200-2-4-1.500-8.500zM16 22l2 6"/>'),
  money:I('<rect x="4" y="8" width="24" height="16" rx="3"/><circle cx="16" cy="16" r="4"/><path d="M8.500 16h.1M23.500 16h.1" stroke-width="3.400"/>'),
  thesis:I('<path d="M7 5h13l5 5v17H7zM20 5v5h5M11.500 15.500h9M11.500 20.500h6"/>')};
 const TELL={xue:'开题、期中、期末都看它',jiao:'说服人、面试、应付顾客',chuang:'画画、写东西、演点什么',cai:'摆摊挣得更多，会挑划算的',ti:'跑步搬货；满40每回合多1行动',yun:'碰运气；别的判定也沾点光',money:'只带走多出来的一半'};
 const scr=$('#scr-attr');scr.innerHTML=`<div class="ua-bg"></div><div class="ua-dot"></div>
  <div class="ua-me"><img id="ua-pt" alt=""><div class="ua-name"><b></b><small></small></div></div>
  <header class="ua-hd"><div><h2 id="ua-title"></h2><p></p></div><div id="ua-rest"></div></header>
  <div id="ua-box"><div id="ua-rows"></div></div>
  <aside class="ua-side"><div id="ua-radar"><canvas id="ua-cv" width="720" height="600"></canvas><div class="ua-key"></div></div><div id="ua-quick"><div class="ua-qt"></div><div id="ua-cards"></div></div></aside>
  <div class="ua-ft"><div class="ua-th"></div><div id="ua-btns"><button class="btn grey" id="ab-1"></button><button class="btn grey" id="ab-2"></button><button class="btn orange" id="ab-3"></button></div></div>`;
 function radar(now,was){const cv=$('#ua-cv'),x=cv.getContext('2d'),W=cv.width,H=cv.height,cx=W/2,cy=H/2-14,R=200,n=6;x.clearRect(0,0,W,H);x.lineJoin='round';
  const pt=(i,r)=>[cx+r*Math.sin(Math.PI*2*i/n),cy-r*Math.cos(Math.PI*2*i/n)],shape=r=>{x.beginPath();for(let i=0;i<n;i++)x[i?'lineTo':'moveTo'](...pt(i,typeof r==='function'?r(i):r));x.closePath()};
  shape(R);x.fillStyle='#fff';x.fill();for(let k=1;k<=4;k++){shape(R*k/4);x.strokeStyle=k===4?'#b9ab98':'#e6dccb';x.lineWidth=k===4?3:2;x.stroke()}x.strokeStyle='#e6dccb';x.lineWidth=2;for(let i=0;i<n;i++){x.beginPath();x.moveTo(cx,cy);x.lineTo(...pt(i,R));x.stroke()}
  const len=v=>i=>R*Math.max(.03,Math.min(100,v[i])/100);shape(len(now));if(!was||now.some((v,i)=>v!==was[i])){x.fillStyle='rgba(255,212,59,.75)';x.fill();x.strokeStyle='#b98408';x.lineWidth=5;x.stroke()}if(was){shape(len(was));x.fillStyle='rgba(134,220,192,.85)';x.fill();x.strokeStyle='#2f9c7c';x.lineWidth=4;x.stroke()}
  x.textAlign='center';x.textBaseline='middle';ATTRS.forEach((a,i)=>{const [p,q]=pt(i,R+(i%3?62:44)),up=was&&now[i]!==was[i];x.font='800 34px "Microsoft YaHei",sans-serif';x.fillStyle='#2a2523';x.fillText(a.n,p,q-(i%3?16:i?8:14));x.font='800 30px "Microsoft YaHei",sans-serif';x.fillStyle=up?'#a06a00':'#7c6c60';if(i%3)x.fillText(now[i],p,q+22);else x.fillText(now[i],p,q+(i===0?22:28))})}
 const pips=(n,on,cls)=>Array.from({length:n},(_,i)=>`<i class="${i<on?'on':''} ${cls||''}"></i>`).join('');
 G.hook('attrScreen',()=>function(mode){P('TQ').length=0;$('#toast').innerHTML='';return new Promise(res=>{
  const inh=mode==='inherit',s=S(),slots=inh?(s.loop===1?3:4)+(s.endKind==='endless'||s.endKind==='eternal'?1:0):0,total=s.free,tmp={},sel=new Set();ATTRS.forEach(a=>tmp[a.k]=0);let free=s.free,hold=0;
  const keep=k=>k==='money'?Math.max(BASE.money,Math.round(BASE.money+(s.money-BASE.money)*.5)):Math.max(BASE[k],Math.round(BASE[k]+(s[k]-BASE[k])*.6)),c=CAL[s.turn-1]||CAL[0],yen=(k,v)=>k==='money'?'¥'+v:v;
  scr.classList.toggle('inherit',inh);$('#ua-pt').src=`assets/nan/${inh?'deadpan':'smile'}.webp`;$('.ua-name b').textContent=s.pname||'\u5357\u5366\u67ef';$('.ua-name small').textContent=inh?`第 ${s.loop} 周目结束`:`${c[0]}年${c[1]}${c[2]}　第 ${call('roundNumber')}/${call('roundLimit')} 回合`;
  $('#ua-title').textContent=inh?'选择继承':'分配属性';$('.ua-hd p').textContent=inh?`挑 ${slots} 项带进下一周目，没挑的回到开头的样子。`:total?'点加号加点，按住能连着加。确认之前都能反悔。':'现在没有能分配的点数，先看看自己。';
  const list=inh?INHERIT_OPTS:ATTRS,box=$('#ua-rows');box.innerHTML='';
  for(const a of list){const r=el(inh?'button':'div','ua-row a-'+a.k);r.dataset.k=a.k;if(inh)r.type='button';
   r.innerHTML=`<span class="ic">${ICON[a.k]}</span><span class="nm"><b>${a.n}</b><small>${a.k==='ti'&&!inh&&s.loop===1?'跑步搬货；满40周末多一段':TELL[a.k]||''}</small></span><span class="ua-bar"><i class="g"></i><i class="p"></i><i class="o"></i></span><span class="num"></span>`+(inh?'<span class="tk"></span>':`<span class="st"><button type="button" class="ua-pm m" data-k="${a.k}" data-d="-1" aria-label="减少${a.n}">−</button><em></em><button type="button" class="ua-pm p" data-k="${a.k}" data-d="1" aria-label="增加${a.n}">＋</button></span>`);box.append(r);
   if(inh)r.onclick=()=>{if(sel.has(a.k))sel.delete(a.k);else if(sel.size<slots)sel.add(a.k);else return call('toast',`只能带 ${slots} 项，先取消一项再换`);draw()}}
  const step=(k,d)=>{if(d>0&&free>0&&s[k]+tmp[k]<100){tmp[k]++;free--}else if(d<0&&tmp[k]>0){tmp[k]--;free++}else return false;draw();return true};
  const stop=()=>{clearTimeout(hold);hold=0};$$('.ua-pm',box).forEach(b=>{let held=false;b.onpointerdown=e=>{if(e.button)return;held=false;stop();const go=t=>{hold=setTimeout(()=>{held=true;if(step(b.dataset.k,+b.dataset.d))go(90);else stop()},t)};go(380)};b.onpointerup=b.onpointerleave=b.onpointercancel=stop;b.onclick=()=>{if(held){held=false;return}step(b.dataset.k,+b.dataset.d)}});
  const qs=inh?[['学业优先','学识、交涉、创意：少挂科，多答辩。',['xue','jiao','chuang']],['生存优先','体质、金钱、幸运：活下来再说。',['ti','money','yun']],['系统推荐',s.loop>=2?'继承涨得最多的几项。……再多带一点走吧。':'【系统】继承本周目涨得最多的几项。','top']]:[['学霸路线','全部点数投入学识。期末和答辩会感谢你。',{xue:1}],['均衡发展','平均分配到六项属性。',{xue:1,jiao:1,chuang:1,cai:1,ti:1,yun:1}],['系统推荐',call('recoText'),call('reco')]];
  const cards=$('#ua-cards');cards.innerHTML='';$('.ua-qt').textContent='不想一项一项挑？';$('#ua-quick').classList.toggle('off',!inh&&!total);qs.forEach((q,i)=>{const b=el('button','ua-q',`<h4>${q[0]}</h4><p>${q[1]}</p>`);b.type='button';b.dataset.i=i;b.disabled=!inh&&!total;
   b.onclick=()=>{if(inh){sel.clear();let ks=q[2];if(ks==='top')ks=ATTRS.map(a=>a.k).sort((x,y)=>(s[y]-s.loopStart[y])-(s[x]-s.loopStart[x]));ks.slice(0,slots).forEach(k=>sel.add(k))}else{ATTRS.forEach(a=>{free+=tmp[a.k];tmp[a.k]=0});const ks=Object.keys(q[2]);let n=0;while(free>0&&n<500){const k=ks[n++%ks.length];if(s[k]+tmp[k]<100){tmp[k]++;free--}}}draw()};cards.append(b)});
  function draw(){for(const r of box.children){const k=r.dataset.k,w=(e,v)=>r.querySelector(e).style.width=Math.max(0,Math.min(100,v))+'%',num=r.querySelector('.num');
    if(inh){const on=sel.has(k),cur=s[k],to=on?keep(k):BASE[k];r.classList.toggle('on',on);r.setAttribute('aria-pressed',on);if(k==='money'){w('.ua-bar .g',0);w('.ua-bar .p',0);w('.ua-bar .o',0)}else{w('.ua-bar .g',cur);w('.ua-bar .p',on?to:0);w('.ua-bar .o',Math.min(to,BASE[k]))}num.innerHTML=`<s>${yen(k,cur)}</s><b>${yen(k,to)}</b>`;r.querySelector('.tk').textContent=on?'带走':'不带'}
    else{const v=s[k],d=tmp[k];w('.ua-bar .g',0);w('.ua-bar .o',v);w('.ua-bar .p',v+d);num.innerHTML=d?`<s>${v}</s><b class="up">${v+d}</b>`:`<b>${v}</b>`;r.classList.toggle('on',d>0);r.querySelector('.st em').textContent=d?'+'+d:'';r.querySelector('.ua-pm.m').disabled=!d;r.querySelector('.ua-pm.p').disabled=!free||v+d>=100}}
   $('#ua-rest').innerHTML=inh?`<span class="lab">还能带</span><b>${slots-sel.size}</b><span class="slots">${Array.from({length:slots},(_,i)=>{const k=[...sel][i];return`<em class="${k?'on':''}">${k?INHERIT_OPTS.find(o=>o.k===k).n:'空位'}</em>`}).join('')}</span>`:`<span class="lab">可用点数</span><b>${free}</b>${total&&total<=12?`<span class="pips">${pips(total,free)}</span>`:''}`;$('#ua-rest').classList.toggle('zero',inh?sel.size===slots:!free);
   radar(ATTRS.map(a=>inh?(sel.has(a.k)?keep(a.k):BASE[a.k]):s[a.k]+tmp[a.k]),inh?null:ATTRS.map(a=>s[a.k]));$('.ua-key').innerHTML=inh?'<i class="y"></i>下一周目开头':total>free?'<i class="b"></i>现在<i class="y"></i>加点后':'<i class="b"></i>现在';
   $('.ua-th').innerHTML=inh?'':`<span class="ic">${ICON.thesis}</span><b>毕设进度</b><span class="ua-bar"><i class="o" style="width:${s.thesis}%"></i></span><em>${s.thesis}%</em><small>靠“推进毕设”涨，不用点数</small>`;
   const used=total-free;$('#ab-1').textContent=inh?'清空':'重来';$('#ab-1').disabled=inh?!sel.size:!used;$('#ab-2').textContent='返回';$('#ab-2').style.display=inh?'none':'';$('#ab-3').textContent=inh?(sel.size<slots?sel.size?`就带这 ${sel.size} 项`:'什么都不带':'确认继承'):used&&free?`确认，留 ${free} 点以后用`:'确认'}
  draw();call('show','scr-attr');
  $('#ab-1').onclick=()=>{if(inh)sel.clear();else ATTRS.forEach(a=>{free+=tmp[a.k];tmp[a.k]=0});draw()};
  $('#ab-2').onclick=()=>{stop();if(inh){sel.clear();draw()}else res(null)};
  $('#ab-3').onclick=()=>{stop();if(inh){const o={};sel.forEach(k=>o[k]=keep(k));res(o)}else{ATTRS.forEach(a=>s[a.k]+=tmp[a.k]);s.free=free;res(true)}};
  G._attrApi={sel,tmp,draw,quick:i=>$$('#ua-cards .ua-q')[i].click(),ok:()=>$('#ab-3').click()}})});
 G.attrScreen=P('attrScreen');
 addEventListener('keydown',e=>{if(e.repeat||!/^[1-3]$/.test(e.key)||call('overlayOpen')||!$('#scr-vn.on')||!$('#vn-choices.on'))return;const b=$$('#vn-choices .choice')[e.key-1];if(b&&!b.disabled){e.preventDefault();e.stopImmediatePropagation();b.click()}},true);

 G.hook('drawHud',()=>function(){const s=S(),c=CAL[s.turn-1],next=Object.entries(MILESTONES).filter(([t])=>+t>=call('nextMs')).slice(0,2),n=call('phoneBadgeAll'),bar=(k,v,t)=>`<span class="hud-row ${t}${v<=35?' low':''}"><small>${k}</small><b>${v}</b><s><i style="width:${v}%"></i></s></span>`;
  $('#side-hud').innerHTML=`<div class="hd-l"><div class="hud-date"><strong>${c[1]}${c[2]}</strong><small>${c[0]}年 · 第 ${call('roundNumber')}/${call('roundLimit')} 回合 · LOOP:${String(s.loop).padStart(2,'0')}</small></div>${s.loop>=2&&s.turn>=20?`<div class="hud-countdown" aria-label="倒计时">${25-s.turn}</div>`:''}<div class="hud-ms">${next.map(([t,q],i)=>`<span><small>${i?'再往后':'接下来'}</small><b>${q}</b>${call('dateStr',+t).replace(/^\d+年/,'')}</span>`).join('')}</div></div>
   <div class="hd-r"><div class="st"><span class="hud-row m"><small>余额</small><b>¥${s.money}</b></span>${bar('意志',s.will,'w')}${bar('健康',s.health,'h')}${s.overwork?`<span class="hud-row o"><small>过劳</small><b>${s.overwork}/3</b></span>`:''}</div>
   ${[['phone','手机'],['attr','属性'+(s.free?`<em>${s.free}</em>`:'')],['people','通讯录'],['save','存档'],['title','标题']].map(([k,t])=>`<button type="button" class="hud-btn${k==='phone'?' phone-btn':''}" data-h="${k}">${t}${k==='phone'&&n?'<i class="dot"></i>':''}</button>`).join('')}</div>`;
  $$('#side-hud .hud-btn').forEach(b=>b.onclick=()=>call('hudAct',b.dataset.h))});

 function dress(){const box=$('#modal-inner'),btns=$$('.m-btns .btn',box),rows=$$('.slot',box),gifts=$$('.gift-pick .gp',box);
  box.classList.toggle('slots',rows.length>1&&btns.length===rows.length+1);box.classList.toggle('gifts',gifts.length>0&&btns.length===gifts.length+1);box.classList.toggle('wide',!!$('.t-set',box));
  if(box.classList.contains('slots'))rows.forEach((r,i)=>{const b=btns[i],t=r.firstElementChild,x=t.textContent.indexOf('：'),name=t.textContent.slice(0,x).replace('槽位','存档 ').replace('自动','自动存档'),d=t.textContent.slice(x+1);t.innerHTML='<b></b><small></small>';t.firstChild.textContent=name;t.lastChild.textContent=d.replace(/^（空）$/,'还没有存过');b.textContent=/存到/.test(b.textContent)?d==='（空）'?'存在这里':'覆盖':'读取';r.append(b)});
  if(box.classList.contains('gifts'))gifts.forEach((g,i)=>{const b=btns[i];b.style.display='none';g.setAttribute('role','button');g.tabIndex=0;g.onclick=()=>b.click();g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();b.click()}}})}
 G.hook('modal',o=>function(){const r=o.apply(this,arguments);dress();return r});G.modal=P('modal');
})();
