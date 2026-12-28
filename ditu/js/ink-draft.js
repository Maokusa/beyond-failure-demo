(()=>{
 const vn=document.querySelector('#scr-vn'),bg=document.querySelector('#vn-bg');if(!vn||!window.G||!G.talk)return;
 const el=document.createElement('div');el.id='ink-draft';el.setAttribute('aria-hidden','true');
 el.innerHTML='<div><img alt="" src="assets/ink/draft.webp?v=ink3"><svg viewBox="0 0 1600 900"><path class="f" d="M1293 477 L1301 481 L1226 560 L1166 524Z"/><path class="c" d="M1293.5 350 L1301 353.5 L1301 480 L1293.5 476.5Z"/></svg></div>';bg.after(el);
 const CUE=[['上面画着的似乎是一张游戏场景地图','map'],['只画着一扇门','door'],['你鬼使神差地打开电脑',''],['她指着作品中间那扇被你删掉的门','door'],['纸上的四个字没有因为你终于开口','']];
 let now='';const to=k=>{if(k===now)return;now=k;el.className=k;G.talk.bare(!!k)};
 G.hook('say',o=>function(st){const t=typeof st.text==='string'?st.text:'',c=t&&CUE.find(c=>t.includes(c[0]));if(c)to(c[1]);return o.apply(this,arguments)});
 G.hook('setBg',o=>function(){to('');return o.apply(this,arguments)});
 new MutationObserver(()=>{if(!vn.classList.contains('on'))to('')}).observe(vn,{attributes:true,attributeFilter:['class']});
 G.draft={to,on:()=>now};
})();
