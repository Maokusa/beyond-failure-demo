(()=>{
 if(!window.G||G.judgmentUI)return;
 const dp=document.getElementById('dice-panel');if(!dp)return;dp.classList.add('clock-design');const veil=document.createElement('div');veil.className='clock-veil';dp.before(veil);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let busy=false,ring=null,angle=0,frame=0,hops=0,spinning=false,settling=false,pendingSound=null,knownP=null,held=false;
 const CW=640,CH=360,OX=324,OY=170,N=17,C_={ok:'#2fb287',ng:'#f0607a',un:'#9db5ae'};
 let seed=1,fx=null,jumps=[],nextAt=0,cutTill=0,cuts=null,num=null;
 const rnd=()=>(seed=seed*16807%2147483647)/2147483647,pick=(a,b)=>a+Math.floor(rnd()*(b-a+1)),sm=t=>t<=0?0:t>=1?1:t*t*(3-2*t),still=()=>reduced||G.isFast();
 const limit=()=>{const d=dp.querySelector('.clock-dial');return!d||d.classList.contains('unknown')?null:Math.round(parseFloat(d.style.getPropertyValue('--success'))/3.6)},kind=v=>{const p=limit();return p===null?'un':v<=p?'ok':'ng'},turn=v=>(360-(v-.5)*3.6)%360;
 const beep=(n,v)=>{try{if(G.peek('CFG').sound!==false)GameAudio.sfx(n,v)}catch(e){}};
 function openShift(){closeShift();if(still())return;seed=(performance.now()*997|0)%2147483646+1;
  const cv=document.createElement('canvas');cv.id='jd-shift';cv.width=CW;cv.height=CH;cv.setAttribute('aria-hidden','true');veil.after(cv);
  const tags=[0,1,2,3].map(()=>{const e=document.createElement('b');e.className='jd-tag';e.setAttribute('aria-hidden','true');cv.after(e);return e});
  const L=Array.from({length:N},(_,i)=>{const g=Math.min(4,Math.floor(i*5/N)),yg=OY+(g-2)*62,ye=OY-206+i*(412/(N-1))+(rnd()-.5)*12,x1=OX+14+Math.abs(g-2)*5,x2=OX+96+rnd()*70,ys=[];for(let x=OX;x<CW;x++)ys.push(OY+(yg-OY)*sm((x-x1)/128)+(ye-yg)*sm((x-x2)/170));return{ys,ph:rnd(),sp:.5+rnd()*.5}});
  fx={cv,g:cv.getContext('2d'),tags,ti:0,L,t0:performance.now(),hit:0,at:null,old:null,lock:0,open:0,hot:{},bands:[],hair:Array.from({length:46},()=>[rnd()*CW,rnd()*CH,10+rnd()*50,.3+rnd()]),scene:null};scene();fx.scene=set_.L;tear(8);beep('shift',.75);fx.raf=requestAnimationFrame(drawShift)}
 function closeShift(){if(!fx)return;cancelAnimationFrame(fx.raf);fx.cv.remove();fx.tags.forEach(e=>e.remove());fx=null}
 const sheet=(w=CW)=>{const o=document.createElement('canvas');o.width=w;o.height=CH;return o};
 let set_={url:'',L:null};const plain=()=>{const o=sheet(),b=o.getContext('2d');b.fillStyle=who();b.fillRect(0,0,CW,CH);return o};
 const who=()=>getComputedStyle(document.getElementById('stage')).getPropertyValue('--who3').trim()||'#f5f3ec',mid=h=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*.74).toString(16).padStart(2,'0')).join('');
 const lv=im=>{const o=document.createElement('canvas');o.width=o.height=8;const g=o.getContext('2d');g.drawImage(im,0,0,8,8);const d=g.getImageData(0,0,8,8).data;let s=0;for(let i=0;i<256;i+=4)s+=d[i]*.3+d[i+1]*.59+d[i+2]*.11;return Math.max(1,Math.min(4.5,175/(s/64+1))).toFixed(2)};
 function scene(){if(still())return;const m=getComputedStyle(document.getElementById('vn-bg')).backgroundImage.match(/url\("?([^")]+)/);const flat=plain(),me={url:(m?.[1]||'')+who(),L:[flat,flat,flat,flat]};if(set_.L&&set_.url===me.url)return;set_=me;if(!m)return;const im=new Image();im.onload=()=>{if(set_!==me)return;const k=Math.max(CW/im.width,CH/im.height),w=im.width*k,h=im.height*k;
  const two=['#7fdcbb','#ff9fae','#dedbe2'].map(c=>{const o=sheet(),g=o.getContext('2d');g.filter=`grayscale(1) brightness(${lv(im)}) contrast(.8)`;g.drawImage(im,(CW-w)/2,CH-h,w,h);g.filter='none';g.globalCompositeOperation='lighten';g.fillStyle=c;g.fillRect(0,0,CW,CH);return o});
  me.L=[2,5,9,14].map(z=>{const o=sheet(),g=o.getContext('2d');g.drawImage(flat,0,0);g.globalCompositeOperation='multiply';g.globalAlpha=1;g.drawImage(two[2],0,0);g.globalAlpha=.34;g.drawImage(two[0],z,0);g.drawImage(two[0],z-CW,0);g.drawImage(two[1],-z,0);g.drawImage(two[1],CW-z,0);return o});if(fx)fx.scene=me.L};im.src=m[1]}
 function stroke(g,ys,ws){for(const[w,c,a]of ws){g.globalAlpha=a;g.fillStyle=c;const o=w>>1;let py=Math.round(ys[0]);for(let i=0;i<ys.length;i++){const y=Math.round(ys[i]);let n=1;while(i+n<ys.length&&Math.round(ys[i+n])===y)n++;g.fillRect(i,Math.min(y,py)-o,n===1?1:n,w+Math.max(0,Math.abs(y-py)-1));if(n>1&&y!==py)g.fillRect(i,y-o,n,w);py=y;i+=n-1}}g.globalAlpha=1}
 function fan(f){const p=limit();if(f.fan&&f.fp===p)return f.fan;f.fp=p;const o=sheet(CW-OX),g=o.getContext('2d');for(let i=0;i<N;i++)stroke(g,f.L[i].ys,[[5,C_[f.L[i].k=kind(Math.round((i+.5)*100/N))],.13],[2,C_[f.L[i].k],.78]]);return f.fan=o}
 const glow=(k,w)=>[[w+12,C_[k],.2],[w+5,C_[k],1],[w,'#fffffb',1]];
 function tear(amp){if(!fx)return;const B=[];let y=0;while(y<CH){const h=pick(8,44);B.push([y,h,rnd()<.3?0:(rnd()-.5)*2*amp]);y+=h}fx.bands=B;fx.hit=performance.now()}
 function drawShift(now){const f=fx;if(!f)return;const g=f.g,t=now-f.t0,L=f.L,k=Math.exp(-Math.max(0,now-f.hit)/95),lk=f.lock?now-f.lock:-1;
  g.globalCompositeOperation='source-over';g.globalAlpha=1;if(k<.04)g.drawImage(f.scene[0],0,0);else for(const[y,h,d]of f.bands){const x=Math.round(d*k),a=Math.abs(x),o=f.scene[a<2?0:a<7?1:a<14?2:3];g.drawImage(o,0,y,CW,h,x,y,CW,h);if(x>0)g.drawImage(o,CW-x,y,x,h,0,y,x,h);else if(x<0)g.drawImage(o,0,y,-x,h,CW+x,y,-x,h)}
  g.fillStyle='#4dbf98';for(const [x,y,w,s] of f.hair){g.globalAlpha=.08+.12*s;g.fillRect(Math.round((x+t*s*.42)%(CW+60))-60,Math.round(y),Math.round(w),1)}
  g.globalAlpha=.4;g.fillStyle=C_.un;for(let i=0;i<4;i++){const a=60+i*47,e=a+46+i*9;g.beginPath();for(let x=a;x<e;x++)g.rect(x,Math.round(OY+(i%2?1:-1)*sm((x-a)/60)*(16+i*9)),1,1);g.fill()}
  g.globalAlpha=1;g.fillStyle='#21453f';g.fillRect(0,OY-1,OX,3);const run=(t*.55)%OX;g.fillStyle=C_.ok;g.fillRect(run|0,OY-1,26,3);
  const grow=sm((t-90)/330),gone=lk<0?0:sm(lk/210),W_=CW-OX,end=Math.round(W_*grow*(1-gone)),F=fan(f);
  if(end>0)g.drawImage(F,0,0,end,CH,OX,0,end,CH);for(const q of L){const u=((t*.00085*q.sp+q.ph)%1)*end|0;if(u>4){g.fillStyle=C_[q.k];g.fillRect(OX+u-4,Math.round(q.ys[u])-1,9,4)}}
  const hot=q=>{const id=q.k+q.i;if(!f.hot[id]){f.hot[id]=sheet(W_);stroke(f.hot[id].getContext('2d'),L[q.i].ys,glow(q.k,2))}return f.hot[id]},n=Math.round(W_*grow);
  if(lk<0){const a=.6-(now-(f.at?.t||0))/240;if(f.old&&a>0&&n){g.globalAlpha=a;g.drawImage(hot(f.old),0,0,n,CH,OX,0,n,CH)}g.globalAlpha=1;if(f.at&&n)g.drawImage(hot(f.at),0,0,n,CH,OX,0,n,CH)}
  else if(!fin){const s=sm(lk/240);if(s<1){g.save();g.translate(OX,0);stroke(g,L[f.at.i].ys.map(y=>y+(OY-y)*s),glow(f.at.k,4));g.restore()}else for(const[w,c,a]of glow(f.at.k,4)){g.globalAlpha=a;g.fillStyle=c;g.fillRect(OX,OY-(w>>1),W_,w)}g.globalAlpha=1}
  if(lk>=0&&lk<420&&!fin){g.globalAlpha=1;g.fillStyle='#f58a96';const x=lk/300*CW|0;g.fillRect(x-60,OY-2,60,5)}
  const hole=(r,op)=>{g.globalAlpha=1;g.globalCompositeOperation=op;g.beginPath();g.arc(OX,OY,Math.max(.1,r),0,7);g.fillStyle='#000';g.fill();g.globalCompositeOperation='source-over'},rim=(r,c)=>{g.globalAlpha=1;g.strokeStyle=c;g.lineWidth=4;g.beginPath();g.arc(OX,OY,Math.max(.1,r),0,7);g.stroke()};
  if(t<240){const r=400*sm(t/240);hole(r,'destination-in');rim(r,'#21453f')}
  if(f.open){const o=(now-f.open)/460,r=410*(1-(1-Math.min(1,o))**2);hole(r,'destination-out');if(o<1)rim(r,C_[f.at?.k||'un']);if(o>=1)return closeShift()}
  f.raf=requestAnimationFrame(drawShift)}
 const ghosts=[0,1].map(i=>{const c=document.createElement('canvas');c.className='jd-gh';c.width=246;c.height=300;c.setAttribute('aria-hidden','true');return c});
 function jump(v,amp,keep){const now=performance.now(),dial=dp.querySelector('.clock-dial');if(!dial)return;const k=kind(v),src=dial.querySelector('.watch-px');
  if(fx&&src?.width===246)ghosts.forEach((c,i)=>{if(c.parentNode!==dial)dial.prepend(c);const g=c.getContext('2d');g.globalCompositeOperation='source-over';g.clearRect(0,0,246,300);g.drawImage(src,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=i?'rgba(116,239,192,.62)':'rgba(255,141,176,.62)';g.fillRect(0,0,246,300);const s=(i?1:-1)*(26+amp*3.2+rnd()*20);c.getAnimations().forEach(a=>a.cancel());c.animate([{transform:`translateX(${s}px)`,opacity:.8},{transform:`translateX(${s*.3}px)`,opacity:0}],{duration:keep?420:250,easing:'cubic-bezier(.2,.7,.4,1)',fill:'both'})});
  angle=turn(v);lit({v,k,hit:now,fix:keep==='lock'?3:keep==='ten'?2:0,lock:keep==='lock'?now:0,mode:'run'});ring.style.transform=`rotate(${angle}deg)`;
  if(fx&&amp){cuts=Array.from({length:3},()=>[pick(20,255),pick(5,22),pick(3,5+(amp>>1))*(rnd()<.5?-1:1)]);cutTill=now+58}
  num=dial.querySelector('.clock-center strong');const s=String(v).padStart(2,'0');if(keep==='ten'&&s.length===2)num.innerHTML=`<i>${s[0]}</i>${s[1]}`;else num.textContent=s;num.dataset.k=k;
  if(fx){fx.old=fx.at;fx.at={v,k,i:Math.min(N-1,Math.floor((v-1)/100*N)),t:now};tear(amp);const e=fx.tags[fx.ti=(fx.ti+1)%4];e.className='jd-tag '+k;e.innerHTML=`${v}<small>${k==='ok'?'成功':k==='ng'?'失败':'？'}</small>`;const y=keep==='lock'?OY:fx.L[fx.at.i].ys[196];e.style.top=Math.max(60,Math.min(840,y*2.5))+'px';e.getAnimations().forEach(a=>a.cancel());e.animate(keep==='lock'?[{opacity:1,transform:'translate(0,-50%) scale(1.25)'},{opacity:1,transform:'translate(0,-50%) scale(1.1)',offset:.7},{opacity:0,transform:'translate(0,-50%) scale(1.1)'}]:[{opacity:1,transform:'translate(-14px,-50%)'},{opacity:1,transform:'translate(0,-50%)',offset:.35},{opacity:0,transform:'translate(10px,-50%)'}],{duration:keep==='lock'?700:keep?420:300,fill:'both'})}
  px();if(fx&&!keep)beep('tick',.22)}
 const JUNK='锟斤拷烫屯口#%&?¥§◇01',tb={v:null,k:'un',fix:0,hit:0,lock:0,mode:'off'};let hum=0,humAt=0;
 const live=now=>{hum=0;if(!dp.classList.contains('on')||still()||tb.mode==='off')return;if(now-humAt>(tb.mode==='idle'?105:30)){humAt=now;px();if(tb.mode==='run'&&tb.fix<3){let s='';for(let i=0;i<7;i++)s+=JUNK[pick(0,JUNK.length-1)];dp.querySelector('.clock-condition')?.setAttribute('data-j',s)}}if(tb.word?now-tb.at>(tb.sick?2100:800):tb.lock&&now-tb.lock>700){tb.mode='off';px();return}hum=requestAnimationFrame(live)};
 const lit=o=>{Object.assign(tb,o);if(still()){tb.mode='off';px()}else if(!hum&&tb.mode!=='off')hum=requestAnimationFrame(live)};
 const px=()=>{const d=dp.querySelector('.clock-dial');if(d)WatchPx.paint(d,{tb,rot:angle,p:d.classList.contains('unknown')?null:parseFloat(d.style.getPropertyValue('--success'))/3.6||0,press:held||spinning||settling||!!dp.querySelector('#d-go:disabled'),ph:hops,cut:cuts&&performance.now()<cutTill?cuts:cuts=null})};
 const land=(v,p)=>`落点 ${v} ${v<=p?'≤':'＞'} ${p}`;
 const text=(el,value)=>{if(el&&el.textContent!==value)el.textContent=value};
 function help(el,copy){el.classList.add('clock-help');el.tabIndex=0;const tip=document.createElement('span');tip.className='clock-tooltip';tip.textContent=copy;tip.setAttribute('role','tooltip');el.append(tip);let timer;
  const hide=()=>{clearTimeout(timer);el.classList.remove('show-help')};const show=()=>{clearTimeout(timer);timer=setTimeout(()=>el.classList.add('show-help'),700)};
  el.addEventListener('pointerenter',show);el.addEventListener('pointerleave',hide);el.addEventListener('focus',show);el.addEventListener('blur',hide);el.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});el.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')el.classList.toggle('show-help')});
 }
 function spin(now){if(!spinning)return;if(G.isFast())return;if(now>=nextAt){hops++;jump(pick(1,100),Math.min(22,8+hops*3));nextAt=now+[150,125,105,90,80][Math.min(4,hops-1)]}else if(cuts&&now>cutTill)px();frame=requestAnimationFrame(spin)}
 function startSpin(){if(spinning||settling)return;spinning=true;hops=0;closeFin();tb.word=null;tb.sick=false;dp.classList.add('clock-moving');text(dp.querySelector('.clock-status'),'判定中');if(still()){text(dp.querySelector('.clock-center strong'),'· · ·');lit({v:null,k:'un',fix:0,lock:0});return}openShift();lit({v:null,k:'un',fix:0,hit:performance.now(),lock:0,mode:'run'});nextAt=performance.now()+230;frame=requestAnimationFrame(spin)}
 dp.addEventListener('judgment-start',()=>{sync();startSpin()});
 let settleTimer,settleGeneration=0,flashTimer,resolvePresentation=null,presentation=Promise.resolve();
 G.judgmentUI={whenReady:()=>presentation};
 function release(){const resolve=resolvePresentation;resolvePresentation=null;resolve?.()}
 function reset(){settleGeneration++;clearTimeout(settleTimer);cancelAnimationFrame(frame);clearTimeout(flashTimer);spinning=false;settling=false;hurry=()=>{};pendingSound=null;hops=0;cuts=null;Object.assign(tb,{v:null,k:'un',fix:0,lock:0,mode:'off',word:null,sick:false});held=false;closeShift();ghosts.forEach(c=>c.remove());closeFin();if(dp.classList.contains('clock-moving')||dp.classList.contains('clock-announcing'))dp.classList.remove('clock-moving','clock-announcing');release()}

 let fin=null;const mix=(a,b,t)=>a+(b-a)*t,cl=t=>t<0?0:t>1?1:t,bez=(a,b,c,d,t)=>{const u=1-t;return[0,1].map(i=>u*u*u*a[i]+3*u*u*t*b[i]+3*u*t*t*c[i]+t*t*t*d[i])};
 function closeFin(){if(!fin)return;cancelAnimationFrame(fin.raf);fin.cv.remove();fin=null}
 const pic=(rows,pal)=>{const o=document.createElement('canvas');o.width=rows[0].length;o.height=rows.length;const g=o.getContext('2d');rows.forEach((r,y)=>[...r].forEach((c,x)=>{if(pal[c]){g.fillStyle=pal[c];g.fillRect(x,y,1,1)}}));return o};
 const flower=R=>{const n=Math.ceil(R*1.75)+1,w=n*2+1,m=Array.from({length:w},()=>Array(w).fill('.'));for(let y=0;y<w;y++)for(let x=0;x<w;x++){const X=x-n,Y=y-n;for(let k=0;k<5;k++){const a=k*1.2566-1.5708,px_=X-Math.cos(a)*R,py=Y-Math.sin(a)*R,d=Math.hypot(px_,py);if(d<=R*.74)m[y][x]=px_+py<-R*.25?'l':'p'}if(Math.hypot(X,Y)<=R*.46)m[y][x]=X+Y<0?'w':'y'}
  const at=(x,y)=>m[y]?.[x]&&m[y][x]!=='.'&&m[y][x]!=='o';for(let y=0;y<w;y++)for(let x=0;x<w;x++)if(m[y][x]==='.'&&(at(x-1,y)||at(x+1,y)||at(x,y-1)||at(x,y+1)))m[y][x]='o';return pic(m.map(r=>r.join('')),{o:'#7c2b4c',p:'#ff9dbd',l:'#ffd3e0',y:'#ffc93c',w:'#fff0a8'})};
 let art_=null;const art=()=>art_||(art_=(()=>{const P={o:'#1f4a3e',m:'#38b98c',l:'#a5efcf'};return{leaf:[pic(['..oo','.olo','omo.','oo..'],P),pic(['.....ooooo','...oolllmo','..ollllmmo','.olllmmmo.','.ollmmmmo.','.olmmmoo..','oooooo....'],P)],flo:[1.1,2.1,3.2,4.2].map(flower)}})());
 const rope=(g,P,c,e,h)=>{g.globalAlpha=1;for(const[w,k,o]of[[4,e,2],[2,c,1]]){g.fillStyle=k;for(const[x,y]of P)g.fillRect(Math.round(x)-o,Math.round(y)-o,w,w)}g.fillStyle=h;for(let i=0;i<P.length;i++)if(i%5<3)g.fillRect(Math.round(P[i][0]),Math.round(P[i][1])-1,1,1)};
 const neon=(g,P,c,a)=>{if(P.length<2||a<=0)return;g.lineJoin=g.lineCap='round';for(const[w,k,z]of[[14,c,.22],[7,c,.75],[3,'#f4fff8',1]]){g.globalAlpha=z*a;g.strokeStyle=k;g.lineWidth=w;g.beginPath();P.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}g.globalAlpha=1};
 const RISE=x=>OY-60*sm((x-450)/76)+4*Math.sin((x-470)/21),row=(a,b,f)=>{const P=[];for(let x=a;x<=b;x++)P.push([x,f(x)]);return P};
 const HOOP=a=>[OX+Math.cos(a)*(113+2.5*Math.sin(a*9)),OY-1+Math.sin(a)*(108+2.5*Math.sin(a*9))];
 function stamp(g,o,x,y,fx_,fy){g.save();g.translate(Math.round(x),Math.round(y));g.scale(fx_?-1:1,fy?-1:1);g.drawImage(o,0,-o.height);g.restore()}
 const leaf=(g,x,y,t,l,d)=>{if(t>0)stamp(g,art().leaf[t<80?0:1],x,y,l,d)},bud=(g,x,y,t,n)=>{if(t<=0)return;const o=art().flo[t<70?0:t<140?1:t<200?Math.min(3,n+1):n];g.drawImage(o,Math.round(x-o.width/2),Math.round(y-o.height/2))};
 function grow(g,t,big,calm){const k=t<420?(q=>1+2.2*(q-1)**3+1.2*(q-1)**2)(cl(t/420)):1,y=x=>mix(OY,RISE(x),k),P=row(432,CW+3,y),u=cl((t-90)/380),e=Math.round(P.length*u);
  neon(g,P,C_.ok,1-.55*u);
  if(big){const s=cl((t-120)/620);for(const[sg,far]of[[-1,2.75],[1,1.3]]){const A=[];for(let a=.05;a<far*s;a+=.007)A.push(HOOP(a*sg));if(A.length)rope(g,A,'#3cc294','#1f4a3e','#d6ffea');for(let a=.2,i=0;a<far;a+=.2,i++){const[x,y_]=HOOP(a*sg),b=t-120-a/2.75*620,out=i%2;if(out||a*sg<-2.6)leaf(g,x+(Math.cos(a)<0?-1:1),y_+(sg<0?0:2),b,Math.cos(a)<0,sg>0);if(i%3===1)bud(g,x+Math.cos(a)*3,y_+sg*Math.sin(a)*3,b-120,i%2?2:3)}const[x,y_]=HOOP(far*sg);bud(g,x,y_,t-760,1)}}
  if(e>1)rope(g,P.slice(0,e),'#3cc294','#1f4a3e','#d6ffea');
  for(let i=0;i<11;i++){const x=474+i*15.5,d=i%2,sw=calm?0:Math.round(Math.sin(t/620+i*1.7)*.8);leaf(g,x+sw*.6,y(x)+(d?2:-1),t-190-i*36,i%3===2,d)}
  (big?[[486,2],[517,3],[549,2],[580,3],[612,3]]:[[502,2],[551,3],[603,2]]).forEach(([x,n],i)=>bud(g,x,y(x)-2,t-430-i*95,n));
  if(!calm)for(let i=0;i<(big?22:6);i++){const v=(i*.618)%1,w=(i*.377)%1,life=big?2600:2100,b=t-620-i*(big?120:190),a=big?b%(life+900):b;if(b<0||a>life)continue;const s=a/1000,x=(big?250+v*390:490+v*140)+s*16+7*Math.sin(s*3.2+i),y_=(big?20+w*90:98+w*14)+s*(24+w*14);g.globalAlpha=a>life-400?(life-a)/400:1;g.fillStyle=i%4?'#ff9dbd':'#ffd3e0';g.fillRect(x|0,y_|0,(s*4+i|0)%2?3:2,2);g.globalAlpha=1}}
 const BREAK=290;
 function snap(g,t,big,calm){const L0=row(432,518,x=>mix(OY,RISE(x),sm(t/250))),R0=row(522,CW+3,x=>mix(OY,RISE(x),sm(t/250)));
  if(t<BREAK){const q=cl((t-130)/160)*3,P=L0.concat(R0).map(([x,y],i)=>[x,y+Math.sin(i*.55+t*.09)*q*Math.sin(cl((x-440)/195)*3.14)]);neon(g,P,C_.ng,1);return}
  const s=(t-BREAK)/1000,z=calm?1:1-Math.exp(-5.2*s)*Math.cos(13*s),n=L0.length-1,m=R0.length-1,
   A=L0.map((p,i)=>{const q=bez([432,170],[474,96],[512,98],[507,141],i/n);return[mix(p[0],q[0],z),mix(p[1],q[1],z)]}),B=R0.map((p,i)=>{const q=bez([556,140],[552,110],[596,116],[CW+3,108],i/m);return[mix(p[0],q[0],z),mix(p[1],q[1],z)]}),cold=cl(s/.5);
  const fray=(P,at,dir)=>{const[x,y]=P[at],[a,b]=P[at+dir*6],dx=(x-a)/6,dy=(y-b)/6;[[-.55,5],[.1,7],[.7,4]].forEach(([r,l],i)=>{g.fillStyle=['#ffc4d6','#e0608a','#ffe08a'][i];for(let j=1;j<=l;j++)g.fillRect(Math.round(x+(dx-dy*r)*j),Math.round(y+(dy+dx*r)*j),1,1)})};
  for(const P of[A,B]){neon(g,P,C_.ng,.8*(1-cold));rope(g,P,cold<1?'#ff7fa6':'#d65a83','#4a1730','#ffd0de')}fray(A,n,-1);fray(B,0,1);
  if(calm)return;
  if(s<.1){g.fillStyle='#fffbe0';const r=s<.05?13:8;for(let i=-r;i<=r;i++){const w=1+((r-Math.abs(i))/3|0);g.fillRect(520+i,114-(w>>1),1,w);g.fillRect(520-(w>>1),114+i,w,1)}}
  const fly=(x0,y0,b,i,p)=>{const a=(s-b)*1000;if(a<0||a>620)return;const v=(i*.618)%1,w=(i*.377)%1,q=a/1000,x=x0+(v-.5)*150*p*q,y=y0-(20+w*70)*p*q+190*q*q;g.fillStyle=a<160?'#fffbe0':i%2?'#ffd75e':'#ff8db0';g.fillRect(x|0,y|0,a<300?2:1,a<300?2:1)};
  for(let i=0;i<(big?26:16);i++)fly(520,114,0,i,1.5);
  for(let j=0;j<(big?9:5);j++)for(let i=0;i<4;i++){const P=j%2?B[0]:A[n];fly(P[0],P[1],.55+j*.42+(j*.37%1)*.2,i+j*3,.7)}
  if(big){const L=[];for(let i=0;i<16;i++){const b=.1+i*.17,a=s-b,life=2;if(a<0||a>life)continue;L.push([401+Math.sin(a*2.3+i*2.1)*(2+a*6)+a*a*7,96-a*44,(3+a*6.5)*(a>life-.7?(life-a)/.7:1)*(i%3?1:.75)])}
   const blob=(k,c,ox)=>{g.fillStyle=c;for(const[x,y,r]of L){const R=r*k+(k===1?1:0);for(let q=-Math.ceil(R);q<=R;q++){const w=Math.sqrt(Math.max(0,R*R-q*q))|0;if(w||R>1)g.fillRect((x+ox*r|0)-w,(y+ox*r|0)+q,w*2+1,1)}}};g.globalAlpha=1;blob(1,'#3a3545',0);blob(.99,'#7c768a',0);blob(.5,'#8d879b',-.34)}}
 function show(ok,big){closeFin();const cv=document.createElement('canvas');cv.id='jd-fin';cv.width=CW;cv.height=CH;cv.setAttribute('aria-hidden','true');(fx?.cv||veil).after(cv);const g=cv.getContext('2d'),me=fin={cv,ok,big,raf:0},t0=performance.now(),calm=still(),paint=t=>{g.globalAlpha=1;g.clearRect(0,0,CW,CH);(ok?grow:snap)(g,t,big,calm)};
  if(calm)return paint(1e5);let last=-99;const step=now=>{if(fin!==me)return;const t=now-t0;if(t<4200||now-last>110){last=now;paint(t)}me.raf=requestAnimationFrame(step)};me.raf=requestAnimationFrame(step)}

 function announce(ok){
  clearTimeout(flashTimer);const big=/^大/.test(dp.querySelector('.dp-res')?.textContent||''),wait=still()?250:big?1500:1150;
  Object.assign(tb,{word:big?['大',...(ok?'成功':'失败')]:[...(ok?'成功✓':'失败✗')],at:performance.now()+130,sick:big&&!ok});lit({mode:'run'});fx?.tags.forEach(e=>e.getAnimations().forEach(a=>a.finish()));show(ok,big);
  if(!ok&&!still())dp.querySelector('.clock-dial')?.animate([{translate:'0'},{translate:'-6px 2px'},{translate:'5px -2px'},{translate:'-2px 1px'},{translate:'0'}],{duration:240,delay:BREAK});
  dp.classList.add('clock-announcing');flashTimer=setTimeout(()=>{dp.classList.remove('clock-announcing');release()},wait);
 }
 function finish(){settling=false;dp.classList.remove('clock-moving');ghosts.forEach(c=>c.remove());text(dp.querySelector('.clock-status'),'已完成');if(pendingSound){const detail=pendingSound;pendingSound=null;announce(detail.ok);dp.dispatchEvent(new CustomEvent('judgment-result',{detail:{...detail,clockSettled:true}}))}}
 function plan(v,p){const other=()=>p>=97?pick(1,97):v<=p?pick(p+1,100):pick(1,p),near=v===100?90:Math.floor(v/10)*10,ten=()=>{let n;do n=Math.max(1,near+pick(0,9));while(n===v);return n};let t=0;const L=[];
  for(const [g,n,a] of[[70,pick(1,100),24],[85,pick(1,100),20],[105,pick(1,100),16],[135,other(),14],[175,ten(),9,'ten'],[150,ten(),6,'ten'],[185,ten(),5,'ten'],[235,v,10,'lock']])L.push([t+=g,n,a,L.length>3?(L.length===7?'lock':'ten'):undefined]);return L}
 let hurry=()=>{};
 function settle(value,p){
  cancelAnimationFrame(frame);clearTimeout(settleTimer);spinning=false;settling=true;
  const token=++settleGeneration,dial=dp.querySelector('.clock-dial'),quick=still(),L=quick||!fx?[]:plan(value,p),started=performance.now(),total=L.length?L.at(-1)[0]:reduced?0:100;let done=false;
  const complete=()=>{if(done||token!==settleGeneration)return;done=true;hurry=()=>{};clearTimeout(settleTimer);cancelAnimationFrame(frame);cuts=null;
   if(fx){jump(value,10,'lock');fx.lock=performance.now();fx.tags.forEach((e,i)=>{if(i!==fx.ti)e.getAnimations().forEach(a=>a.finish())});beep('lock',.9);dial.animate([{scale:'1'},{scale:'1.045',offset:.25},{scale:'1'}],{duration:260,easing:'cubic-bezier(.2,.8,.3,1)'})}
   angle=turn(value);Object.assign(tb,{v:value,k:pendingSound?.ok?'ok':'ng',fix:3});if(!fx)tb.mode='off';if(ring)ring.style.transform=`rotate(${angle}deg)`;px();const n=dial?.querySelector('strong');if(n){n.textContent=String(value).padStart(2,'0');n.dataset.k=pendingSound?.ok?'ok':'ng'}
   text(dial?.querySelector('.clock-condition'),land(value,p));if(fx)settleTimer=setTimeout(()=>{if(token===settleGeneration){cuts=null;const f=fx;if(f){f.open=performance.now();setTimeout(()=>{if(f===fx)closeShift()},800)}finish()}},330);else finish()};
  const step=now=>{if(done||token!==settleGeneration)return;const e=now-started;if(G.isFast())return complete();while(L.length&&e>=L[0][0]){const[,v,a,k]=L.shift();if(k==='lock')return complete();jump(v,a,k);if(k==='ten')beep('tick',.4)}if(cuts&&now>cutTill)px();frame=requestAnimationFrame(step)};
  hurry=complete;
  settleTimer=setTimeout(complete,total+180);if(reduced)complete();else if(L.length)frame=requestAnimationFrame(step);else{clearTimeout(settleTimer);settleTimer=setTimeout(complete,total)}
 }
 addEventListener('pointerdown',e=>{if(settling&&fx&&!fx.lock&&dp.classList.contains('on')){hurry()}},true);
 addEventListener('keydown',e=>{if(settling&&fx&&!fx.lock&&!e.repeat&&(e.key===' '||e.key==='Enter')){e.preventDefault();e.stopImmediatePropagation();hurry()}},true);
 dp.addEventListener('judgment-result',e=>{
  if(e.detail.clockSettled)return;e.stopImmediatePropagation();sync();release();presentation=new Promise(resolve=>resolvePresentation=resolve);pendingSound=e.detail;
  const die=dp.querySelector('#d-main'),value=e.detail.value??Number(die?.firstChild?.textContent),p=e.detail.threshold??Number(die?.querySelector('small')?.textContent.match(/≤\s*(\d+)/)?.[1]);
  settle(value,p);
 },true);
 function sync(){if(busy)return;busy=true;try{
  if(!dp.classList.contains('on')){reset();return}
  const body=dp.querySelector('.dp-body'),die=dp.querySelector('#d-main');if(!body||!die)return;
  if(!body.querySelector('.clock-dial')){
   reset();angle=0;
   const row=body.querySelector('.dice-row'),info=document.createElement('div');info.className='clock-original';while(body.firstChild!==row)info.append(body.firstChild);body.prepend(info);
   const all=info.textContent,head=dp.querySelector('.dp-head span:last-child'),risk=info.querySelector('.risk')?.textContent||'风险未知',attr=info.querySelector('b')?.textContent||'属性',value=all.match(/（(\d+)）/)?.[1]||'';
   knownP=head.textContent.includes('%')?parseInt(head.textContent):null;
   const meta=document.createElement('div');meta.className='clock-meta';
   const labels=[[`${attr} ${value}`,all.split('风险等级')[0]],[risk,'风险等级来自当前成功率；人物介入可能提高最终成功率。'],[knownP===null?'成功率未知':`成功率 ${knownP}%`,knownP===null?'尚未解锁确切成功率，先依据风险等级判断。':'绿色刻度为成功范围。最终落点小于或等于成功阈值即成功。']];
   labels.forEach(([label,copy])=>{const chip=document.createElement('button');chip.className='clock-chip';chip.type='button';chip.textContent=label;help(chip,copy);meta.append(chip)});body.append(meta);
   const dial=document.createElement('div');dial.className='clock-dial';dial.innerHTML=`${WatchPx.html}<div class="watch-tilt"><div class="clock-rotor">${Array.from({length:10},(_,i)=>{const n=(i+1)*10,a=n*3.6*Math.PI/180;return `<span class="clock-number" style="left:${50+40.4*Math.sin(a)}%;top:${50-40.4*Math.cos(a)}%;transform:translate(-50%,-50%) rotate(${n*3.6}deg)">${n}</span>`}).join('')}</div></div><div class="clock-center"><span class="clock-status">待判定</span><strong>—</strong><span class="clock-condition">落点 1—100</span><small>按右边表冠，落点随机</small></div>`;body.prepend(dial);ring=dial.querySelector('.clock-rotor');scene();lit({mode:'idle'});
   const helper=dp.querySelector('#d-char');if(helper){
    const name=helper.querySelector('small').textContent,who=dp.dataset.helper||Object.keys(CHARS).find(c=>CHARS[c].n===name),ch=CHARS[who];
    const shell=document.createElement('div');shell.className='clock-helper';shell.dataset.phase='ready';shell.style.setProperty('--helper-color',ch?.color||'#91b4b6');row.before(shell);
    shell.innerHTML=`<span class="support-link" aria-hidden="true"></span><div class="support-portrait">${who?`<img class="clock-avatar" src="assets/chibi/${who}.png?v=resprite-20261030" alt="">`:''}</div><div class="support-heading"><span class="support-kicker">人物协助</span><b>${name}</b><small>${ch?.ability||'协助'}</small></div><div class="support-result"><span class="support-state">待介入</span></div>`;
    shell.querySelector('.support-result').append(helper);
    const detail=all.match(/人物介入：(.*)/)?.[1]||'人物能力会随机提供帮助。';help(shell,detail.replace('会投一枚介入骰','随机提供一次帮助。'));
   }
  }
  const companion=body.querySelector('.clock-helper'),helperDie=dp.querySelector('#d-char');if(companion&&helperDie){const active=helperDie.classList.contains('roll'),resolved=helperDie.firstChild?.textContent.trim()!=='?';const phase=active?'active':resolved?'done':'ready';if(companion.dataset.phase!==phase)companion.dataset.phase=phase;text(companion.querySelector('.support-state'),active?'正在介入':'待介入');if(phase==='done'&&helperDie.querySelector('small')?.textContent==='—')text(helperDie.querySelector('small'),'无加成')}
  const dial=body.querySelector('.clock-dial'),go=dp.querySelector('#d-go');if(go){text(go,'转动表冠');go.setAttribute('aria-label','转动表冠，开始判定')}
  const small=die.querySelector('small')?.textContent||'',raw=die.firstChild?.textContent.trim(),n=Number(raw),rolling=die.classList.contains('roll');
  const threshold=small.match(/≤\s*(\d+)/),bonus=dp.querySelector('#d-char small')?.textContent.match(/\+(\d+)%/),p=threshold?Number(threshold[1]):knownP===null?null:Math.min(97,knownP+(bonus?Number(bonus[1]):0));
  dial.style.setProperty('--success',p===null?'0deg':p*3.6+'deg');dial.classList.toggle('unknown',p===null);px();
  const chips=body.querySelectorAll('.clock-meta .clock-chip');if(p!==null){const rate='成功率 '+p+'%';if(chips[2].firstChild.textContent!==rate)chips[2].firstChild.textContent=rate;const risk=G.peek('riskOf')(p)[1];if(chips[1].firstChild.textContent!==risk)chips[1].firstChild.textContent=risk;}
  if(rolling&&!spinning&&!settling)startSpin();
  if(!rolling&&!spinning&&!settling&&threshold){text(dial.querySelector('strong'),String(n).padStart(2,'0'));if(tb.v!==n){Object.assign(tb,{v:n,k:n<=p?'ok':'ng',fix:3,mode:'off'});px()}text(dial.querySelector('.clock-condition'),land(n,p))}
  const res=body.querySelector('.dp-res');if(res&&res.textContent.includes('→')&&!res.classList.contains('note')){res.classList.add('note');Object.assign(tb,{word:[...'失败✗'],sick:false,at:performance.now()});lit({mode:'run'})}
  body.querySelectorAll('.dp-btns button:not([data-compact])').forEach(button=>{if(button.id==='d-go'||button.id==='d-close')return;button.dataset.compact='true';const original=button.textContent;const label=original.split('（')[0];text(button,label);if(original!==label)help(button,original)});
 }finally{busy=false}}
 dp.addEventListener('pointerdown',e=>{if(e.target.id==='d-go'&&!e.target.disabled){held=true;px()}});['pointerup','pointercancel','blur'].forEach(k=>addEventListener(k,()=>{if(held){held=false;px()}}));
 new MutationObserver(sync).observe(dp,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});sync();
})();
