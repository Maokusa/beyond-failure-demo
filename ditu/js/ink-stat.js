(()=>{
 const G=window.G,ui=document.querySelector('#day-ui');if(!G||!ui)return;const K={金钱:'m',意志:'w',健康:'h'},M=G.mv;
 function peek(b){const st=ui.querySelector('.dy-me .st');if(!st)return;for(const e of st.querySelectorAll('.pv,s q'))e.remove();if(!b)return;
  for(const t of b.querySelectorAll('small s')){const m=t.textContent.trim().match(/^(金钱|意志|健康)([+\-−])¥?(\d+)$/);if(!m)continue;const box=st.querySelector('.'+K[m[1]]),bar=box&&box.querySelector('s'),up=m[2]==='+',v=+m[3];if(!box||!v)continue;let risk=false;
   if(bar){const a=+box.querySelector('b').textContent,z=Math.max(0,Math.min(100,a+(up?v:-v)));if(z===a)continue;risk=!up&&z<=35;const q=document.createElement('q');q.className=up?'up':'dn';if(up)q.style.left=a+'%';else q.style.right=100-a+'%';q.style.width=Math.abs(a-z)+'%';bar.append(q)}
   const e=document.createElement('em');e.className='pv '+(up?'up':'dn')+(risk?' dz':'');e.textContent=(up?'+':'−')+v;box.append(e);if(M)M.go(e,[{opacity:0,translate:'0 -14px',scale:.6},{opacity:1,translate:'0 3px',scale:1.08,offset:.65},{translate:'0 0',scale:1}],190,{easing:'ease-out'})}}
 G.stat={peek};
})();
