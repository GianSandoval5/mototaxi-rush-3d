const map={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'gas',w:'gas',ArrowDown:'brake',s:'brake',' ':'nitro'};
export function createInput({isPlaying,onToggle,onBlur}){
  const keys=new Set(),sources=new Map();
  const refresh=()=>{keys.clear();for(const action of sources.values())keys.add(action);};
  const set=(id,action)=>{sources.set(id,action);refresh();};
  const release=id=>{sources.delete(id);refresh();};
  function clear(){sources.clear();refresh();document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'));}
  window.addEventListener('keydown',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;if(map[k]){e.preventDefault();if(isPlaying())set('key:'+k,map[k]);}if(k==='p'&&!e.repeat)onToggle();});
  window.addEventListener('keyup',e=>release('key:'+(e.key.length===1?e.key.toLowerCase():e.key)));
  window.addEventListener('blur',()=>{clear();onBlur();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){clear();onBlur();}});
  for(const b of document.querySelectorAll('[data-key]')){
    const active=new Set();
    b.addEventListener('pointerdown',e=>{e.preventDefault();if(!isPlaying())return;b.setPointerCapture(e.pointerId);active.add(e.pointerId);set('pointer:'+e.pointerId,b.dataset.key);b.classList.add('held');});
    for(const evt of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(evt,e=>{active.delete(e.pointerId);release('pointer:'+e.pointerId);if(!active.size)b.classList.remove('held');});
  }
  return {keys,clear};
}
