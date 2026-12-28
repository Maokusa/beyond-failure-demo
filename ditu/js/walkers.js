(()=>{
 const map=document.getElementById('scr-map'),world=document.getElementById('map-world'),hot=document.getElementById('map-hot'),stage=document.getElementById('stage');
 if(!map||!world||!hot||!stage||!window.G||!G.hook)return;
 const P={"a1":[120,320],"a2":[212,298],"a3":[300,280],"a4":[385,264],"a5":[450,250],"a6":[500,238],"b1":[128,345],"b2":[165,405],"b3":[208,480],"b4":[243,500],"b5":[320,561],"b6":[348,605],"b7":[372,641],"c1":[412,641],"c2":[452,632],"c3":[548,604],"c4":[640,588],"c5":[714,572],"c6":[738,558],"c7":[815,546],"c8":[893,531],"d1":[790,386],"d2":[812,414],"d3":[850,476],"d4":[772,340],"d5":[752,288],"d6":[728,243],"d7":[700,222],"e1":[838,378],"e2":[885,367],"e3":[945,353],"f1":[478,664],"f2":[508,694],"f3":[560,690],"f4":[634,672],"f5":[612,632],"f6":[590,597],"g1":[700,672],"g2":[745,694],"g3":[748,652],"g4":[728,600],"h1":[215,441],"h2":[228,425],"h3":[300,407],"h4":[392,404],"h5":[440,372],"h6":[500,360],"h7":[545,358],"h8":[592,356],"h9":[645,346],"h10":[735,333],"k1":[398,340],"k2":[380,300],"m1":[655,400],"m2":[668,455],"m3":[676,500],"m4":[640,540],"m5":[600,560],"n1":[455,668],"n2":[468,712],"n3":[430,734],"n4":[340,738],"n5":[262,728],"h9b":[672,343],"b6b":[358,620],"c7b":[870,535],"g1b":[714,679],"n4b":[292,732]};
 const LINK={};for(const c of 'a1-a2-a3-a4-a5-a6 a1-b1-b2-b3-b4-b5-b6-b6b-b7 b7-c1-c2-c3-c4-c5-c6-c7-c7b-c8 c8-d3-d2-d1-d4-d5-d6-d7 d1-e1-e2-e3 c2-f1-f2-f3-f4-f5-f6-c3 f4-g1-g1b-g2 g1-g3-g4-c5 b2-h1 b3-h1-h2-h3-h4-h5-h6-h7-h8-h9-h9b-h10-d4 h5-k1-k2-a4 h9-m1-m2-m3-m4-m5-c3 c2-n1-n2-n3-n4-n4b-n5 f1-n1'.split(' ')){const a=c.split('-');a.slice(1).forEach((b,i)=>{(LINK[a[i]]=LINK[a[i]]||[]).push(b);(LINK[b]=LINK[b]||[]).push(a[i])})}
 const STAND={track:'a5',dorm:'h9b',lab:'e3',store:'b2',canteen:'b6b',station:'m4',library:'c4',hospital:'c7b',cafe:'n4b',flower:'g1b',stall:'n2'};
 const DOOR={track:'a4',dorm:'h9',lab:'e2',store:'h1',canteen:'b5',station:'m3',library:'f6',hospital:'c8',cafe:'n5',flower:'g2',stall:'n2'};
 const BIG={on:false,step:null,paint:null},spot=id=>(BIG.on?DOOR:STAND)[id];
 const REST=['a2','a5','b1','b2','c1','c4','c5','c6','c7','d1','d3','d6','f1','f3','f4','g1','h4','h5','h6','h10','m4','n2','n4'];   // 路人会停下来的地方
 const W=64,H=82,WALK=0,BACK=1,STILL=2,IDLE=[320,180,90,90,90,260,180,90,90,90],BLINK=[[2200,0],[60,1],[110,2],[60,1],[900,0],[50,1],[90,2],[50,1]];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const sheet=id=>{const d=document.createElement('div');d.id=id;d.className='map-walkers';d.setAttribute('aria-hidden','true');return d};
 const behind=sheet('map-walkers-back'),front=sheet('map-walkers-front');world.insertBefore(behind,hot);world.append(front);      // 路人走在牌子后面，主角走在牌子前面

 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 function route(from,links,goal){
  const D={},prev={},todo=new Set(Object.keys(P));for(const n of todo)D[n]=Infinity;links.forEach(n=>D[n]=dist(from,P[n]));
  while(todo.size){let n=null;for(const k of todo)if(n===null||D[k]<D[n])n=k;if(n===goal||D[n]===Infinity)break;todo.delete(n);for(const m of LINK[n]||[]){const d=D[n]+dist(P[n],P[m]);if(d<D[m]){D[m]=d;prev[m]=n}}}
  const r=[];for(let n=goal;n;n=prev[n])r.unshift(n);return r}

 class Walker{
  constructor(name,src,layer){this.name=name;this.c=document.createElement('canvas');this.c.width=W;this.c.height=H;this.c.className='walker walker-'+name;layer.append(this.c);this.g=this.c.getContext('2d');this.img=new Image();this.img.onload=()=>{this.key='';wake()};this.img.src=src;this.t=0;this.right=false;this.back=false;this.path=[];this.moving=false;this.put('h9b')}
  put(n){this.x=P[n][0];this.y=P[n][1];this.links=[n];this.path=[];this.t=0;this.key=''}
  aim(){let x=this.x,y=this.y,left=80,[u,v]=[x,y];for(const n of this.path){const [a,b]=P[n],d=Math.hypot(a-u,b-v);if(d>=left){x=u+(a-u)*left/d;y=v+(b-v)*left/d;left=0;break}left-=d;u=x=a;v=y=b}
   const dx=x-this.x,dy=y-this.y,l=Math.hypot(dx,dy)||1;if(Math.abs(dx)>l*.15)this.right=dx>0;if(dy<-l*.12)this.back=true;else if(dy>l*.05)this.back=false}
  go(goal,speed,ms){let r=route([this.x,this.y],this.links,goal);if(r.length>1&&dist([this.x,this.y],P[r[0]])<.5)r=r.slice(1);this.path=r;let d=0,a=[this.x,this.y];for(const n of r){d+=dist(a,P[n]);a=P[n]}this.len=d;this.speed=speed;this.ms=ms;if(!this.moving)this.t=0;this.moving=true;this.back=false;this.aim();return d}
  stop(){this.path=[];this.moving=false;this.back=false;this.t=0}
  step(dt){this.t+=dt;if(!this.moving)return false;let left=this.speed*dt/1000;
   while(left>0&&this.path.length){const n=this.path[0],[a,b]=P[n],d=Math.hypot(a-this.x,b-this.y);if(d<=left){left-=d;this.x=a;this.y=b;this.links=[n];this.path.shift()}else{const from=this.links.find(q=>q!==n);this.x+=(a-this.x)*left/d;this.y+=(b-this.y)*left/d;this.links=from?[from,n]:[n];left=0}}
   if(this.path.length){this.aim();return false}this.stop();return true}
  pose(){let row,col;
   if(this.moving){row=this.back?BACK:WALK;col=Math.floor(this.t/this.ms)%8}
   else{let q=this.t%1480;col=0;while(q>=IDLE[col]){q-=IDLE[col];col++}row=STILL;if(this.blinks){let b=this.t%3520,i=0;while(b>=BLINK[i][0]){b-=BLINK[i][0];i++}row+=BLINK[i][1]}if(reduced.matches){row=STILL;col=0}}
   return [row,col]}
  draw(k){const [row,col]=this.pose();
   const key=row+','+col;if(key!==this.key&&this.img.complete&&this.img.naturalWidth){this.key=key;this.g.clearRect(0,0,W,H);this.g.drawImage(this.img,col*W,row*H,W,H,0,0,W,H)}
   this.c.style.transform=`translate(${this.x}px,${this.y}px) scale(${this.right?-k:k},${k})`}
 }
 const me=new Walker('me','assets/walk/nan.png?v=72fbe2493ee7f752',front),blue=new Walker('blue','assets/walk/blue.png?v=0534cb505f22dd10',behind);me.blinks=true;
 let week=null,goal=null,trip=0,rest=0,frame=0,last=0,pass=false;

 const open=()=>map.classList.contains('on')&&!!(G.state()&&G.state().wk);
 const covered=()=>!!BIG.busy||!!G.peek('overlayOpen')?.(),seen=()=>open()||map.classList.contains('under')&&!!(G.state()&&(G.state().wk||BIG.scene&&BIG.scene()));
 const pick=()=>{let n;do n=REST[Math.floor(Math.random()*REST.length)];while(n===blue.links[0]);return n};
 const size=()=>{const s=(parseFloat(stage.style.getPropertyValue('--view-scale'))||1)*(devicePixelRatio||1)*(G.mapZoom?G.mapZoom.state().z:1);return Math.max(1,Math.round(s))/s};
 function paint(){if(BIG.on)return BIG.paint();const k=Math.min(1.6,size());me.draw(k);blue.draw(k)}
 function cancel(){goal=null;trip++;if(me.moving)me.stop()}
 const pin=id=>id==='stall'?hot.querySelector('.hot.stall'):hot.querySelector('.hot[data-loc="'+id+'"]');
 function arrive(){const id=goal;goal=null;trip++;if(!id)return;me.put(spot(id));me.moving=false;me.back=false;const el=pin(id);if(!el||!open()||covered())return;if(el.onclick)el.onclick(new MouseEvent('click'))}
 function tick(now){frame=0;if(!seen()||document.hidden){if(goal)cancel();return}
  const dt=Math.min(250,Math.max(0,now-last));last=now;
  if(goal&&covered())cancel();
  if(BIG.on&&BIG.step(dt)){}                                    // 正按着方向键自己走
  else if(reduced.matches&&!me.moving){}
  else if(me.step(dt)&&goal){paint();arrive();if(!open())return}
  if(!reduced.matches){if(false){paint();arrive();if(!open())return}
   if(blue.moving){if(blue.step(dt))rest=2500+Math.random()*5000}else{blue.t+=dt;rest-=dt;if(rest<=0)blue.go(pick(),45,90)}}
  paint();if(!frame&&(!reduced.matches||BIG.on))frame=requestAnimationFrame(tick)}
 function wake(){if(frame||!seen()||document.hidden)return;last=performance.now();frame=requestAnimationFrame(t=>{last=t;tick(t)})}

 function setOff(id){goal=id;const mine=++trip,d=me.go(spot(id),BIG.on?63:150,65),sec=BIG.on?Math.min(2.6,d/63):Math.min(1.8,d/150);if(d<1){arrive();return}me.speed=d/sec;me.ms=BIG.on?60:Math.max(50,65*150/me.speed);wake();
  setTimeout(()=>{if(mine===trip&&goal===id)arrive()},sec*1000+400)}                     // 万一画面被系统停住，也保证能进门
 hot.addEventListener('click',e=>{const el=e.target.closest('.hot');if(!el)return;const id=el.classList.contains('stall')?'stall':el.dataset.loc;if(!STAND[id]||!open())return;
  const shop=id==='stall'||el.classList.contains('shop');if(!shop&&!G.peek('wkLeft')?.())return;                     // 时段用完了：照旧提示，不走
  if(G.isFast()||reduced.matches||goal===id||dist([me.x,me.y],P[spot(id)])<1){goal=null;trip++;me.put(spot(id));me.moving=false;me.back=false;return}   // 直接进：快进、已经站在门口、同一个地点再点一次
  e.preventDefault();e.stopImmediatePropagation();setOff(id)},true);
 G.hook('drawMap',original=>function(){const r=original.apply(this,arguments),wk=G.state()&&G.state().wk;if(wk&&wk!==week){week=wk;cancel();me.put(spot('dorm'));blue.moving=false;blue.put(pick());rest=Math.random()*2000}wake();return r});
 new MutationObserver(()=>{if(seen())wake();if(!open()&&goal)cancel()}).observe(map,{attributes:true,attributeFilter:['class']});
 document.addEventListener('visibilitychange',wake);addEventListener('resize',wake);reduced.addEventListener('change',()=>{cancel();wake()});
 Object.assign(BIG,{me,blue,P,LINK,DOOR,dist,open,covered,pin,wake,cancel,goal:()=>goal,route,setOff,W,H,front,behind});G.bigMap=BIG;
 G.walkers={state:()=>({me:[me.x,me.y],moving:me.moving,goal,blue:[blue.x,blue.y],blueMoving:blue.moving,back:me.back,right:me.right,running:!!frame}),stand:STAND,points:P,size};
})();
