(()=>{
  const $=s=>document.querySelector(s);
  const intro={
    xu:["计算机系 · 你的发小","总会把“接下来”安排好的人。","黑框眼镜，蓝色单马尾。熟悉的声音里，总有一份替你留好的计划。"],
    jiang:['学院办公室 · 助管学长','有事的话，他会帮你问问。','熟悉校园里的每一道流程，也常常忙于替别人解决问题。'],
    li:['美院 · 视觉传达系','换一个角度，也许就不一样。','帽子、麻花辫，还有认真听你说话的眼睛。紧张时会捏住辫梢。'],
    duan:['商管转来 · 高你一届的学姐','生活这笔账，她有自己的算法。','红发、墨镜，忙着摆摊、接造型，也忙着为下一步做打算。'],
    jin:['电商专业 · 大一学弟','耳机之外，也有想说的话。','看起来有些冷淡。等熟悉起来，你或许会遇见线上那个热闹的他。'],
    fa:['药学院 · 药物研究方向','偶然之中，也许藏着新发现。','眼镜和马甲，像随时准备出发。实验室与校医院，都能见到他的身影。'],
    yun:['\u6052\u6c38\u5927\u5b66 · 辅导员','今天，也会把事情办妥。','眯眼笑的叶老师。即使自己有点倒霉，还是愿意替学生多跑一趟。']
  };
  function signals(c){const p=G.peek('smsPending')(c),u=G.peek('unreadN')(c);return {p,u,text:p?`${p} 条待回复`:u?`${u} 条新消息`:'发消息'}}
  G.hook('openProfile',original=>function(c){
    original(c);const ch=CHARS[c],root=$('#pf-inner'),main=root.querySelector('.pf-main');
    root.style.setProperty('--character',ch.color||'#628276');root.dataset.character=c;
    const heading=document.createElement('header');heading.className='pf-heading';
    const eyebrow=document.createElement('div');eyebrow.className='pf-eyebrow';eyebrow.textContent='\u6052\u6c38\u5927\u5b66 / 人物档案';heading.append(eyebrow);
    ['h2','.pf-stage','.pf-stages'].forEach(sel=>{const el=main.querySelector(sel);if(el)heading.append(el)});root.append(heading);
    const label=document.createElement('div');label.className='pf-portrait-label';label.innerHTML=`<small>PERSONAL FILE</small><b>${intro[c]?.[0]||'\u6052\u6c38\u5927\u5b66'}</b>`;root.querySelector('.pf-spr').append(label);
    const sig=signals(c),action=document.createElement('button');action.className='pf-message '+(sig.p?'pending':sig.u?'unread':'');action.textContent=sig.text+' →';
    action.onclick=()=>{$('#profile').classList.remove('on');G.openPhone('sms',c)};heading.append(action);
  });G.openProfile=G.peek('openProfile');
  G.hook('appContacts',original=>function(b){original(b);b.querySelectorAll('.ct-card[data-c]').forEach(el=>{
    const c=el.dataset.c,ch=CHARS[c],sig=signals(c);el.style.setProperty('--cc',ch.color||'#628276');
    el.classList.toggle('needs-reply',sig.p>0);el.classList.toggle('has-unread',sig.u>0);
    if(sig.p||sig.u){const tag=document.createElement('div');tag.className='ct-attention';tag.textContent=[sig.p?sig.p+' 条待回复':'',sig.u?sig.u+' 条未读':''].filter(Boolean).join(' · ');el.querySelector('.ct-m').prepend(tag)}
  })});
  async function showIntro(c,preview=false){
    const ch=CHARS[c],copy=intro[c];if(!copy)return;
    const root=$('#card'),inner=$('#card-inner'),oldFocus=document.activeElement,g=G.peek('GEN');
    inner.innerHTML=`<article class="encounter" style="--character:${ch.color||'#628276'}"><div class="encounter-art"><span class="encounter-stamp">初次相识</span><img src="assets/${ch.dir}/${ch.def}.webp" alt="${ch.n}"></div><div class="encounter-copy"><div class="encounter-kicker">\u6052\u6c38\u5927\u5b66 · 遇见档案</div><p class="encounter-role">${copy[0]}</p><h2>${ch.n}</h2><div class="encounter-line"></div><h3>${copy[1]}</h3><p>${copy[2]}</p><footer><span>${preview?'介绍卡预览':'已记入通讯录 · 点击继续'}</span><button class="encounter-next">继续 →</button></footer></div></article>`;
    root.classList.add('on','intro-on');
    await new Promise(resolve=>{let done=false;const finish=()=>{if(done)return;done=true;clearTimeout(timer);clearInterval(guard);root.onclick=null;root.classList.remove('on','intro-on');if(oldFocus?.isConnected&&!oldFocus.closest('[inert]'))oldFocus.focus({preventScroll:true});resolve()};
      const timer=setTimeout(finish,preview?600000:6500),guard=setInterval(()=>{if(G.peek('GEN')!==g)finish()},100);
      root.onclick=finish;inner.querySelector('button').focus({preventScroll:true});
    });
  }
  window.CharacterUI={showIntro};
  const cont=$('#btn-continue'),object=cont?.closest('.title-object');
  if(object){const note=document.createElement('div');note.id='continue-context';note.className='continue-context';object.append(note);cont.setAttribute('aria-describedby',note.id);
    const update=()=>{const r=G.peek('loadRaw')('auto');if(!r){note.textContent='还没有自动存档';return}const d=r.d,cal=CAL[(d.turn||1)-1];note.innerHTML=`<b>继续自动存档</b><span>第 ${d.loop} 周目 · ${cal?.[1]||''}${cal?.[2]||''} · 第 ${G.roundNumber(d)}/${G.roundLimit(d)} 回合</span><small>${d.resume?.at==='schedule'?'恢复已安排的日程':d.resume?.at==='weekend'?'恢复周末地图进度':'从本回合开始处继续'}</small>`};cont.addEventListener('pointerenter',update);cont.addEventListener('focus',update);update();
  }
})();
