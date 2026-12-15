import {createActionState} from './action-state.mjs?v=0.19.0';
export function isInteractiveTarget(target){return !!target?.closest?.('input, textarea, select, button, summary, a, [contenteditable]:not([contenteditable="false"])');}
const map={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'gas',w:'gas',ArrowDown:'brake',s:'brake',' ':'nitro'};
export function createInput({isPlaying,onToggle,onBlur}){
  const state=createActionState(),buttons=[...document.querySelectorAll('[data-key]')];
  const paint=()=>{for(const b of buttons)b.classList.toggle('held',state.keys.has(b.dataset.key));};
  const clear=()=>{state.clear();paint();};
  const actionAt=(x,y)=>document.elementFromPoint(x,y)?.closest('[data-key]')?.dataset.key;
  // Reconcile all currently live fingers on every touch event. Do not rely on
  // pointer capture or individual button release events in iOS webviews.
  function touch(e){
    if(!isPlaying()){clear();return;}
    const entries=[];
    for(const t of e.touches){const action=actionAt(t.clientX,t.clientY);if(action)entries.push(['touch:'+t.identifier,action]);}
    if(entries.length||e.target?.closest?.('[data-key]'))e.preventDefault();
    state.sync('touch:',entries);paint();
  }
  for(const name of ['touchstart','touchmove','touchend','touchcancel'])document.addEventListener(name,touch,{passive:false,capture:true});
  // Mouse and pen only: touch is handled independently above.
  document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||!isPlaying())return;const action=actionAt(e.clientX,e.clientY);if(action){e.preventDefault();state.set('pointer:'+e.pointerId,action);paint();}});
  document.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const id='pointer:'+e.pointerId;if(!e.buttons||!isPlaying()){state.release(id);}else{const action=actionAt(e.clientX,e.clientY);if(action)state.set(id,action);else state.release(id);}paint();});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(name,e=>{state.release('pointer:'+e.pointerId);paint();},true);
  window.addEventListener('keydown',e=>{if(e.defaultPrevented||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||isInteractiveTarget(e.target))return;const k=e.key.length===1?e.key.toLowerCase():e.key;if(isPlaying()&&Object.hasOwn(map,k)){e.preventDefault();state.set('key:'+k,map[k]);paint();}if(k==='p'&&!e.repeat)onToggle();});
  window.addEventListener('keyup',e=>{state.release('key:'+(e.key.length===1?e.key.toLowerCase():e.key));paint();});
  const suspend=()=>{clear();onBlur();};window.addEventListener('blur',suspend);window.addEventListener('pagehide',suspend);window.addEventListener('orientationchange',suspend);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();});
  return {keys:state.keys,clear};
}
