import {COLORS,normalizePaint,storageKey} from './garage-catalog.mjs?v=0.10.0';
export function createGarage(cloud,onPaint){
 const $=id=>document.getElementById(id),choices=$('garage-colors'),status=$('garage-status'),save=$('garage-save'),reload=$('garage-reload');
 let uid=null,paint='rojo',generation=0,busy=false,enabled=true,dirty=false;
 function cache(id,value){try{localStorage.setItem(storageKey('garage',id),value);}catch{}}
 function cached(id){try{return normalizePaint(localStorage.getItem(storageKey('garage',id)));}catch{return 'rojo';}}
 const buttons=COLORS.map(c=>{
   const b=document.createElement('button');b.type='button';b.className='paint-choice';b.textContent=c.name;b.style.setProperty('--paint','#'+c.hex.toString(16).padStart(6,'0'));b.onclick=()=>{if(busy||!enabled)return;paint=c.id;dirty=true;cache(uid,paint);onPaint(paint);status.textContent=uid?'Color local · pulsa Guardar en nube':'Color guardado en este dispositivo';render();};choices.append(b);return b;
 });
 function render(){for(let i=0;i<buttons.length;i++){buttons[i].disabled=busy||!enabled;buttons[i].setAttribute('aria-pressed',String(COLORS[i].id===paint));}save.disabled=!uid||busy||!enabled||!dirty;reload.disabled=!uid||busy||!enabled;$('garage-selected').textContent=COLORS.find(c=>c.id===paint).name;}
 async function switchAccount(next){
   const token=++generation;uid=next;busy=!!uid;dirty=false;paint=cached(uid);onPaint(paint);render();
   status.textContent=uid?'Cargando garaje de tu cuenta…':'Personalización local · colores gratuitos';
   if(!uid)return;
   try{const value=await cloud.loadGarage(uid);if(token!==generation)return;if(value){paint=value;cache(uid,paint);onPaint(paint);status.textContent='Garaje conectado a tu cuenta';}else{dirty=true;status.textContent='Elige tu color y guárdalo en la nube';}}
   catch{if(token===generation){dirty=true;status.textContent='Garaje local · revisa conexión o reglas de Firestore';}}
   finally{if(token===generation){busy=false;render();}}
 }
 save.onclick=async()=>{if(!uid||busy||!enabled)return;const token=generation,owner=uid,selected=paint;busy=true;render();status.textContent='Guardando…';try{await cloud.saveGarage(owner,selected);if(token===generation){dirty=false;status.textContent='Color guardado en tu cuenta';}}catch{if(token===generation)status.textContent='No se pudo guardar en nube. Tu color sigue local.';}finally{if(token===generation){busy=false;render();}}};
 reload.onclick=()=>{if(uid&&!busy&&enabled)void switchAccount(uid);};
 cloud.subscribe(next=>{void switchAccount(next);});
 return {paint:()=>paint,setEnabled(value){enabled=value;render();}};
}
