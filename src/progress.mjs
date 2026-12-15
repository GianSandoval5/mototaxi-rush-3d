import {normalizeActivity,activityFromState,summarizeActivities} from './progress-logic.mjs?v=0.14.0';
import {storageKey} from './garage-catalog.mjs?v=0.14.0';
export function createProgress(cloud){
 const $=id=>document.getElementById(id);let uid=null,generation=0,busy=false,entries=new Map(),pending=new Set(),enabled=true;
 const memories=new Map();
 const key=id=>storageKey('activity-v1',id);
 const validId=id=>typeof id==='string'&&/^[a-f0-9-]{36}$/.test(id);
 function load(id){
   let value;try{value=JSON.parse(localStorage.getItem(key(id))||'null');}catch{}
   const previous=memories.get(key(id));
   entries=new Map();pending=new Set();
   for(const source of [value,previous]){for(const pair of Array.isArray(source?.entries)?source.entries:[]){if(!Array.isArray(pair)||!validId(pair[0]))continue;const a=normalizeActivity(pair[1]);if(a)entries.set(pair[0],a);}for(const k of Array.isArray(source?.pending)?source.pending:[])if(entries.has(k))pending.add(k);}
 }
 function persist(){const v={entries:[...entries],pending:[...pending]};memories.set(key(uid),v);try{localStorage.setItem(key(uid),JSON.stringify(v));return true;}catch{return false;}}
 function render(){
   const p=summarizeActivities(entries);$('driver-level').textContent='Nivel '+p.level+' · '+p.xp+' XP';$('driver-stats').textContent=p.races+' carreras · '+p.wins+' victorias · '+p.rides+' pasajeros · S/ '+p.fares+' en tarifas virtuales';$('driver-next').textContent=p.next+' XP para el siguiente nivel';
   $('driver-xp').value=p.xp%250;
   const list=$('driver-badges');list.replaceChildren(...p.badges.map(([name,unlocked])=>{const item=document.createElement('li');item.textContent=(unlocked?'✓ ':'○ ')+name;item.className=unlocked?'earned':'';return item;}));
   $('progress-sync').disabled=!uid||busy||!enabled;
 }
 async function sync(){
   if(!uid||busy||!enabled)return;const owner=uid,token=generation;busy=true;render();$('progress-status').textContent='Sincronizando historial…';
   try{
     for(const id of [...pending]){if(token!==generation)return;const a=entries.get(id);if(!a)continue;await cloud.saveActivity(owner,id,a);if(token!==generation)return;pending.delete(id);persist();}
     const remote=await cloud.loadActivities(owner);if(token!==generation)return;
     for(const [id,raw] of remote){const a=normalizeActivity(raw);if(validId(id)&&a){entries.set(id,a);pending.delete(id);}}
     persist();$('progress-status').textContent=pending.size?'Hay actividades pendientes':'Progreso privado sincronizado';
   }catch{if(token===generation)$('progress-status').textContent='Progreso local · reintenta sincronizar';}
   finally{if(token===generation){busy=false;render();}}
 }
 function complete(owner,id,s,shift){
   const a=activityFromState(s,shift);if(!a||!validId(id)||owner!==uid||entries.has(id))return;
   entries.set(id,a);if(uid)pending.add(id);const saved=persist();render();$('progress-status').textContent=uid?'Actividad pendiente de sincronizar':saved?'Progreso en este dispositivo':'Progreso en memoria';
 }
 cloud.subscribe(next=>{generation++;uid=next;busy=false;load(uid);render();$('progress-status').textContent=uid?'Sincroniza para recuperar el progreso de tu cuenta':'Progreso local de invitado';});
 $('progress-sync').onclick=()=>void sync();
 return {complete,setEnabled(v){enabled=v;render();}};
}
export function createLeaderboard(cloud){
 const $=id=>document.getElementById(id);let generation=0;
 cloud.subscribe(()=>{generation++;$('leaderboard-list').replaceChildren();$('leaderboard-status').textContent='Consulta las marcas verificadas cuando estén disponibles.';});
 $('leaderboard-circuit').onchange=()=>{generation++;$('leaderboard-list').replaceChildren();$('leaderboard-status').textContent='Consulta las marcas de este circuito.';};
 $('leaderboard-load').onclick=async()=>{
   const token=++generation,track=$('leaderboard-circuit').value,button=$('leaderboard-load');button.disabled=true;$('leaderboard-list').replaceChildren();$('leaderboard-status').textContent='Consultando…';
   try{const rows=await cloud.loadLeaderboard(track);if(token!==generation)return;
     for(const r of rows){const item=document.createElement('li');item.textContent=r.alias+' · '+r.time.toFixed(2)+' s';$('leaderboard-list').append(item);}
     $('leaderboard-status').textContent=rows.length?'Marcas publicadas por el servicio de validación':'Todavía no hay marcas verificadas. El ranking competitivo está pendiente.';
   }catch{if(token===generation)$('leaderboard-status').textContent='Ranking no disponible. Inicia sesión y comprueba las reglas.';}
   finally{button.disabled=false;}
 };
}
