(()=>{
 const $=s=>document.querySelector(s),stage=$('#stage');if(!stage||!window.G)return;
 function cut(el,max=5){if(!el)return;const n=[...el.childNodes].find(c=>c.nodeType===3&&c.data.trim());if(!n){if(!el.querySelector(':scope>.cut'))el.cutOld='';return}for(const o of el.querySelectorAll(':scope>.cut'))o.remove();const t=n.data.trim(),w=[...t],s=document.createElement('span');s.className='cut'+(w.length>max?' one':'')+(el.cutOld===t?' still':'');el.cutOld=t;
  if(w.length>max)s.textContent=t;else w.forEach((c,i)=>{const e=document.createElement('i');e.textContent=c;e.style.setProperty('--i',i);s.append(e)});n.replaceWith(s)}
 const watch=(el,max)=>{if(!el)return;const f=()=>cut(el,max);new MutationObserver(f).observe(el,{childList:true});f()};
 watch($('#vn-name'));
 G.cut=cut;G.cutWatch=watch;
 {const dp=$('#dice-panel'),W=374,fit=()=>{const h=dp.querySelector('.dp-head'),s=h&&h.firstElementChild;if(!s||s.dataset.fit===s.textContent)return;s.dataset.fit=s.textContent;const N='transition:none!important;';s.style.cssText=N;h.style.cssText=N+'white-space:nowrap;width:max-content';const n=s.offsetWidth,f=n?46*W/n:46;h.style.cssText=f>=46?'':N+`white-space:nowrap;font-size:${Math.floor(f)}px`;if(f<37)for(let z=42;z>=28;z--){h.style.cssText=N+`width:${W}px;word-break:keep-all;text-wrap:balance;font-size:${z}px;line-height:1.24;top:40px`;if(h.scrollWidth<=W&&h.offsetHeight<z*2.6)break}};if(dp)new MutationObserver(fit).observe(dp,{childList:true})}
 const u=a=>a.split(' ').map(n=>`url(assets/ink/${n})`).join(','),k=document.createElement('i');k.id='ink-pre';k.setAttribute('aria-hidden','true');
 k.style.cssText='position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:-1;background-image:'+u('say_p.webp tr_t.webp tr_b.webp hl_p.webp hr_p.webp pg_p.webp pl_p.webp bd_p.webp dt_br.webp cut_phone.webp cut_phone_on.webp cut_bag.webp cut_map.webp cut_mug.webp dial.png stat.png tail.svg');
 const m=document.createElement('b');m.style.cssText='position:absolute;inset:0;background:#fff;-webkit-mask-image:'+u('say_c.webp hl_c.webp hr_c.webp pg_c.webp pl_c.webp bd_c.webp dt_br.webp dt_up.webp burst.png ph_dots.png dot.svg');k.append(m);document.body.append(k);
 G.inkKeep=['campus','dormday','lab','library','track','store','hospital','station'].map(n=>{const i=new Image();i.src=`assets/bg/${n}.webp`;i.decode?.().catch(()=>{});return i});
})();
