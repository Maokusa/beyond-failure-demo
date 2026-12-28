(()=>{
const map=document.getElementById('scr-map'),art=document.getElementById('map-art'),hot=document.getElementById('map-hot');if(!map||!art||!hot)return;
const viewport=document.createElement('div');viewport.id='map-viewport';const world=document.createElement('div');world.id='map-world';map.prepend(viewport);viewport.append(world);world.append(art,hot);
const controls=document.createElement('div');controls.id='map-zoom-controls';controls.innerHTML='<button aria-label="缩小地图">−</button><span>100%</span><button aria-label="放大地图">＋</button><button aria-label="重置地图">复位</button>';map.append(controls);
let z=1,x=0,y=0,drag=false,suppress=false,origin=null;const points=new Map();
function apply(){x=Math.max(1100*(1-z),Math.min(0,x));y=Math.max(900*(1-z),Math.min(0,y));world.style.transform=`translate(${x}px,${y}px) scale(${z})`;controls.querySelector('span').textContent=Math.round(z*100)+'%'}
function zoom(value,cx=550,cy=450){const next=Math.max(1,Math.min(2.4,value)),ratio=next/z;x=cx-(cx-x)*ratio;y=cy-(cy-y)*ratio;z=next;apply()}
const buttons=controls.querySelectorAll('button');buttons[0].onclick=()=>zoom(z-.25);buttons[1].onclick=()=>zoom(z+.25);buttons[2].onclick=()=>{z=1;x=y=0;apply()};
const coords=e=>{const r=viewport.getBoundingClientRect();return{x:(e.clientX-r.left)*1100/r.width,y:(e.clientY-r.top)*900/r.height}};
function begin(){const a=[...points.values()];origin={z,x,y,cx:a.reduce((n,p)=>n+p.x,0)/a.length,cy:a.reduce((n,p)=>n+p.y,0)/a.length,d:a.length===2?Math.hypot(a[1].x-a[0].x,a[1].y-a[0].y):0}}
viewport.addEventListener('pointerdown',e=>{points.set(e.pointerId,coords(e));drag=false;if(points.size>1)suppress=true;begin()});
viewport.addEventListener('pointermove',e=>{if(!points.has(e.pointerId)||!origin)return;points.set(e.pointerId,coords(e));const a=[...points.values()],cx=a.reduce((n,p)=>n+p.x,0)/a.length,cy=a.reduce((n,p)=>n+p.y,0)/a.length;
 if(a.length===2){z=Math.max(1,Math.min(2.4,origin.z*Math.hypot(a[1].x-a[0].x,a[1].y-a[0].y)/(origin.d||1)));x=cx-(origin.cx-origin.x)*z/origin.z;y=cy-(origin.cy-origin.y)*z/origin.z;drag=true}
 else if(z>1&&Math.hypot(cx-origin.cx,cy-origin.cy)>6){x=origin.x+cx-origin.cx;y=origin.y+cy-origin.cy;drag=true}
 if(drag){suppress=true;viewport.setPointerCapture(e.pointerId);e.preventDefault();apply()}
});
function release(e){points.delete(e.pointerId);if(points.size)begin();else{origin=null;setTimeout(()=>suppress=false,0)}}
viewport.addEventListener('pointerup',release);viewport.addEventListener('pointercancel',release);
viewport.addEventListener('click',e=>{if(suppress){e.preventDefault();e.stopImmediatePropagation()}},true);
viewport.addEventListener('wheel',e=>{e.preventDefault();const p=coords(e);zoom(z+(e.deltaY>0?-.15:.15),p.x,p.y)},{passive:false});
G.mapZoom={reset:()=>buttons[2].click(),state:()=>({z,x,y})};apply();
})();
