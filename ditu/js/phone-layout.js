(()=>{
 const stage=document.getElementById('stage'),wrap=document.getElementById('wrap'),phone=document.getElementById('phone');
 if(!stage||!wrap||!phone||window.PhoneLayout)return;
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 function refresh(){
  if(!phone.classList.contains('on'))return;
  const sr=stage.getBoundingClientRect(),wr=wrap.getBoundingClientRect(),scale=sr.width/1600;
  if(!(scale>0))return;
  const left=Math.max(0,sr.left,wr.left),right=Math.min(innerWidth,sr.right,wr.right);
  const top=Math.max(0,sr.top,wr.top),bottom=Math.min(innerHeight,sr.bottom,wr.bottom);
  const width=right-left,height=bottom-top;if(width<=0||height<=0)return;
  const pad=Math.min(24*scale,16),gap=20*scale,closeWidth=220*scale;
  const fit=Math.min(1,(height-2*pad)/(836.171875*scale),Math.max(1,width-2*pad-closeWidth-gap)/(440*scale));
  const deviceWidth=440*scale*fit,deviceHeight=836.171875*scale*fit;
  const x=clamp(sr.left+860*scale,left+pad,right-pad-closeWidth-gap-deviceWidth);
  const y=clamp(sr.top+32*scale,top+pad,bottom-pad-deviceHeight);
  const closeX=Math.min(right-pad-closeWidth,x+deviceWidth+gap);
  const closeY=clamp(y+16*scale,top+pad,bottom-pad-62*scale);
  for(const [key,value] of Object.entries({
   '--phone-layout-left':(x-sr.left)/scale+'px',
   '--phone-layout-top':(y-sr.top)/scale+'px',
   '--phone-layout-scale':fit,
   '--phone-close-left':(closeX-sr.left)/scale+'px',
   '--phone-close-top':(closeY-sr.top)/scale+'px'
  }))phone.style.setProperty(key,String(value));
 }
 let frame=0,settleTimer=0;
 function schedule(){
  if(frame)cancelAnimationFrame(frame);clearTimeout(settleTimer);
  if(!phone.classList.contains('on')){frame=0;return}
  refresh();
  frame=requestAnimationFrame(()=>{
   refresh();frame=requestAnimationFrame(()=>{frame=0;refresh()});
  });
  settleTimer=setTimeout(refresh,120);
 }
 const observer=new MutationObserver(schedule);
 observer.observe(stage,{attributes:true,attributeFilter:['style','class']});
 observer.observe(wrap,{attributes:true,attributeFilter:['class']});
 observer.observe(phone,{attributes:true,attributeFilter:['class']});
 const resizeObserver=new ResizeObserver(schedule);resizeObserver.observe(wrap);resizeObserver.observe(stage);
 wrap.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',schedule);window.visualViewport?.addEventListener('resize',schedule);
 window.addEventListener('load',schedule);document.fonts?.ready.then(schedule);
 window.PhoneLayout={refresh:schedule};schedule();
})();
