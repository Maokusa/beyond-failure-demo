(()=>{
  const stage=document.getElementById('stage');
  if(!stage)return;
  const interactive='.sub,.cell,.qcard,.hot,.sp-item,.bg-cell:not(.empty),.ct-card[data-c],.th-row,.ph-widget,.gal-cg figure';
  const layers=['phone','bag','profile','gal','dice-panel','card','modal','story-reader'];
  let top=null;
  const returnFocus=new Map();let ptr=false;
  addEventListener('pointerdown',()=>{ptr=true},true);addEventListener('keydown',()=>{ptr=false},true);
  const focusable=root=>[...root.querySelectorAll('button:not(:disabled),[tabindex="0"],input,select,textarea')].filter(e=>e.getClientRects().length&&!e.closest('[inert]'));
  function sync(){
    stage.querySelectorAll(interactive).forEach(el=>{el.setAttribute('role','button');el.tabIndex=0});
    stage.querySelectorAll('.pm').forEach(el=>{const name=el.closest('.arow').querySelector('.col1').textContent;el.setAttribute('aria-label',(el.dataset.d==='1'?'增加':'减少')+name)});
    for(const [selector,label] of Object.entries({'.bg-x':'关闭背包','.pf-close':'关闭人物档案','.gal-x':'关闭鉴赏','.ph-back':'返回上一级'}))stage.querySelectorAll(selector).forEach(el=>el.setAttribute('aria-label',label));
    stage.querySelectorAll('.tab,.gal-tabs button,.bg-tab,.set-seg button').forEach(el=>el.setAttribute('aria-pressed',String(el.classList.contains('on')||el.classList.contains('orange'))));
    const current=layers.map(id=>document.getElementById(id)).filter(el=>el?.classList.contains('on')).at(-1)||null;
    stage.querySelectorAll('.screen,.overlay').forEach(el=>{el.inert=!el.classList.contains('on')||!!current&&el!==current&&!el.contains(current)});
    if(current!==top){
      const previous=top;top=current;
      if(current){current.setAttribute('role','dialog');current.setAttribute('aria-modal','true');current.setAttribute('aria-label',({phone:'手机',bag:'背包',profile:'人物档案',gal:'鉴赏','story-reader':'剧情阅读',modal:'提示','dice-panel':'事件判定',card:current.classList.contains('intro-on')?'遇见人物':'过场提示'})[current.id]);current.tabIndex=-1;
        if(!returnFocus.has(current)){const a=document.activeElement;returnFocus.set(current,ptr&&a?.closest?.('#vn-hud')?null:a)}
        (current.querySelector('#d-go')||focusable(current)[0]||current).focus({preventScroll:true});
      }
      if(previous&&!previous.classList.contains('on')){const saved=returnFocus.get(previous);returnFocus.delete(previous);if(saved===null&&!current)document.activeElement?.blur?.();else if(saved?.isConnected&&!saved.closest('[inert]'))saved.focus({preventScroll:true})}
    }
  }
  let queued=false;
  new MutationObserver(()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;sync()})}).observe(stage,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  document.addEventListener('keydown',e=>{
    if(e.key==='Tab'&&top){const items=focusable(top);if(!items.length){e.preventDefault();return}const i=items.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();items.at(-1).focus()}else if(!e.shiftKey&&(i===items.length-1||i===-1)){e.preventDefault();items[0].focus()}}
    const el=e.target.closest('[role="button"]:not(button)');
    if(el&&(e.key==='Enter'||e.key===' ')){e.preventDefault();el.click()}
  },true);
  document.getElementById('toast').setAttribute('role','status');
  document.getElementById('toast').setAttribute('aria-live','polite');
  sync();
})();
