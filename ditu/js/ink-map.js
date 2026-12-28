(()=>{
 const B=window.G&&G.bigMap,stage=document.getElementById('stage'),M=G.mv;if(!B||!B.paint||!stage)return;
 const SKY={am:['#8fdcc2','#5cc4a2'],pm:['#ffd97c','#f7bd4a'],eve:['#ffab9c','#f5866f'],night:['#b9aef2','#9486e0']};
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
 const css=k=>{const c=SKY[k]||SKY.am,old=stage.style.getPropertyValue('--fd');if(old!==c[0]){stage.style.setProperty('--fd',c[0]);stage.style.setProperty('--fd2',c[1]);if(old&&M){M.go(document.querySelector('#day-ui .dy-me .st'),[{translate:'30px -20px',rotate:'2deg'},{translate:'0 0',rotate:'0deg'}],340,{easing:M.BACK})}}};
 const a=B.after;B.after=function(){const r=a.apply(this,arguments);if(G.state&&G.state())css(B.clock());return r};css('am');
 const back=t=>t<=0?0:t>=1?1:1+2.9*(t-1)**3+1.9*(t-1)**2,hs=q=>((q.x*7+q.y*13)%97+97)%97/97;
 let t0=0,tt=0,at=[0,0],hot=null;                                      // tt：走了多少毫秒；卡一下也只算 34 毫秒，不会跳过去
 B.pop=()=>{if(!M||M.off()){t0=0;return}t0=-1;at=[...B.my.at];hot=hot||document.querySelector('#map-hot');for(const e of [hot,document.querySelector('#day-live')])M.go(e,[{opacity:0},{opacity:0,offset:.72},{opacity:1}],760,{easing:'linear'});
  const keep=()=>{if(!t0)return;B.wake();requestAnimationFrame(keep)};keep()};                // 画图过程里不能 B.wake()，那样每一帧都当成刚醒，人走不动；放在外面催

 B.popping=()=>!!t0;
 B.bookUp=q=>{if(!t0||!q)return 1;                                   // 不能叫 rise：原来的 B.rise 是“从床上起来”
  const n=performance.now();if(t0<0){t0=n;tt=0}else if(n-t0>1){tt+=Math.min(34,n-t0);t0=n}if(tt>1300){t0=0;return 1}return back((tt-150-Math.min(560,Math.hypot(q.x+q.w/2-at[0],q.y+q.h-at[1])*1.05)-hs(q)*70)/300)};
 const big=document.getElementById('map-big'),blank=()=>{if(!big||big.width>1)return;const v=big.parentNode;big.style.visibility='hidden';v.style.background='var(--fd)';const see=()=>{if(big.width>1)big.style.visibility=v.style.background='';else requestAnimationFrame(see)};requestAnimationFrame(see)};
 const sw=B.swap;B.swap=function(){const was=B.data,r=sw.apply(this,arguments);if(B.data!==was){blank();B.quiet||B.pop()}return r};
 B.paper={SKY,rgb,css,back};
})();
