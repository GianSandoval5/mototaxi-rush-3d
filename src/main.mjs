import {encodeInput,MAX_TICKS,REPLAY_VERSION,validReplay} from './replay.mjs?v=1.0.0-rc.1';
import {normalizeQuality,speedEffect,qualityStep} from './graphics-quality.mjs?v=1.0.0-rc.1';
import {createPwa} from './pwa.mjs?v=1.0.0-rc.1';
import {createMultiplayer} from './multiplayer.mjs?v=1.0.0-rc.1';
import {createProgress,createLeaderboard} from './progress.mjs?v=1.0.0-rc.1';
import {createJobs,currentStop,advanceJobs,shiftResult} from './passengers.mjs?v=1.0.0-rc.1';
import {CIRCUITS,getCircuit,recordId} from './circuits.mjs?v=1.0.0-rc.1';
import {createGarage} from './garage.mjs?v=1.0.0-rc.1';
import {storageKey,paintHex} from './garage-catalog.mjs?v=1.0.0-rc.1';
import {createCloud} from './cloud.mjs?v=1.0.0-rc.1';
import {createRaceHud} from './race-hud.mjs?v=1.0.0-rc.1';
import {createAudio} from './audio.mjs?v=1.0.0-rc.1';
import {recordResult} from './race-features.mjs?v=1.0.0-rc.1';
import {getDistrict} from './world.mjs?v=1.0.0-rc.1';
import {createRace} from './race.mjs?v=1.0.0-rc.1';
import {createBestRenderer} from './renderer-select.mjs?v=1.0.0-rc.1';
import {createInput,isInteractiveTarget} from './input.mjs?v=1.0.0-rc.1';
const $=id=>document.getElementById(id),race=createRace(),s=race.state;
let mode='menu',last=null,acc=0,toastTime=0;
createPwa(()=>mode==='menu'||mode==='won'||mode==='lost');
const fixed=1/60,audio=createAudio(),raceHud=createRaceHud(),cloud=createCloud();
const progress=createProgress(cloud);createLeaderboard(cloud);
let activityId=null,replayTrace=null,replayCandidate=null,replayGeneration=0;
const replayButton=$('replay-submit'),replayStatus=$('replay-status'),replayRefresh=$('replay-refresh');
let replayHistoryToken=0;
cloud.subscribe(()=>{replayHistoryToken++;$('replay-history').replaceChildren();$('replay-history-status').textContent='';replayRefresh.disabled=!cloud.currentUid();});
replayRefresh.onclick=async()=>{const token=++replayHistoryToken,uid=cloud.currentUid();if(!uid)return;replayRefresh.disabled=true;$('replay-history-status').textContent='Consultando…';try{const rows=await cloud.loadSubmissions(uid);if(token!==replayHistoryToken)return;const items=rows.map(row=>{const li=document.createElement('li');const labels={pending:'Pendiente',verified:'Validada',rejected:'Rechazada'};li.textContent=row.circuit+' · '+(labels[row.status]||'Desconocida')+(row.status==='verified'&&Number.isFinite(row.result?.time)?' · '+row.result.time.toFixed(2)+' s':'');return li;});$('replay-history').replaceChildren(...items);$('replay-history-status').textContent=rows.length?'Últimas solicitudes':'Sin solicitudes';}catch{if(token===replayHistoryToken)$('replay-history-status').textContent='No se pudo consultar el historial';}finally{if(token===replayHistoryToken)replayRefresh.disabled=!cloud.currentUid();}};
function clearReplay(){replayGeneration++;replayCandidate=null;replayTrace=null;replayButton.disabled=true;replayStatus.textContent='Completa una carrera arcade con tu cuenta para enviar una repetición.';}
cloud.subscribe(()=>clearReplay());
replayButton.onclick=async()=>{const a=replayCandidate,token=replayGeneration;if(!a||a.uid!==cloud.currentUid())return;replayButton.disabled=true;replayStatus.textContent='Enviando repetición…';try{await cloud.submitReplay(a);if(token===replayGeneration){replayStatus.textContent='Solicitud enviada · pendiente de validación del operador';replayCandidate=null;}}catch{if(token===replayGeneration){replayStatus.textContent='No se pudo confirmar el envío; vuelve a intentar.';replayButton.disabled=false;}}};
let shiftId=null,shiftNotice=0;
cloud.subscribe(()=>{shiftNotice++;$('shift-status').textContent='';});
let raceOwner=null,selectedCircuit='sechura',selectedMode='race';
function recordKey(uid){return storageKey(s.circuit==='sechura'?'records':'records:'+s.circuit,uid);}
function readRecords(uid){try{return JSON.parse(localStorage.getItem(recordKey(uid))||'{}')||{};}catch{return {};}}
function saveRecord(){const records=recordResult(readRecords(raceOwner),{status:s.status,time:s.elapsed,coins:s.coins,position:s.position});try{localStorage.setItem(recordKey(raceOwner),JSON.stringify(records));}catch{}}
function bestLabel(){if(raceOwner!==cloud.currentUid())return 'Récord de la cuenta de inicio de carrera';const records=readRecords(raceOwner);return Number.isFinite(records.bestTime)?'Récord local: '+records.bestTime.toFixed(1)+' s · '+records.bestPosition+'º lugar':'Sin récord local todavía';}
function hud(){
  const working=s.mode==='passengers',stop=currentStop(s.jobs||[]),result=shiftResult(s.jobs||[]);$('job-info').hidden=!working;if(working){$('job-count').textContent=result.delivered+'/3 viajes · S/ '+result.fares;$('job-target').textContent=stop?(stop.kind==='pickup'?'Recoge pasajero':'Deja pasajero')+' · '+Math.max(0,Math.ceil(stop.distance-s.distance))+' m · '+(stop.lane>0?'DERECHA':'IZQUIERDA'):'Turno terminado · llega al final';}
  $('speed').textContent=Math.round(s.speed*3.6);$('distance').textContent=Math.floor(s.distance);$('coins').textContent=s.coins;
  raceHud.update(s);document.querySelector('#rank-card span').textContent='/'+(s.mode==='multiplayer'?multiplayer.count()||1:4);$('timer').textContent=s.elapsed.toFixed(1)+' s';$('district').textContent=getDistrict(s.distance,s.circuit).name;$('nitro-level').style.width=s.nitro+'%';$('health').style.width=s.health+'%';$('health').style.background=s.health<35?'#f45e49':'#eab04a';
}
function toast(message){$('toast').textContent=message;$('toast').style.opacity=1;toastTime=1.3;}
function screen(next){mode=next;if(mode==='playing')document.activeElement?.blur?.();qualitySelect.disabled=mode==='playing';autoSelect.disabled=mode==='playing';frameSample=0;frameCount=0;qualityWindow=0;multiplayer.setEnabled(mode==='menu');$('menu-options').hidden=mode==='playing'||mode==='paused'||mode==='won'||mode==='lost';$('menu-back').hidden=mode==='menu'||mode==='playing';garage.setEnabled(mode!=='playing'&&mode!=='paused');$('pause').title=s.mode==='multiplayer'?'Abandonar carrera online':'Pausar carrera';$('pause').setAttribute('aria-label',$('pause').title);audio.update(0,false,false);input.clear();acc=0;last=null;
  $('overlay').classList.toggle('hidden',mode==='playing');progress.setEnabled(mode!=='playing'&&mode!=='paused');
  if(mode==='paused'){$('headline').textContent='PAUSA';$('description').textContent='Tu carrera está en pausa.';$('start').textContent='Continuar';}
  if(mode==='won'||mode==='lost'){if(s.mode==='race'&&s.status==='won'&&raceOwner&&raceOwner===cloud.currentUid()&&activityId&&replayTrace!==null){const payload={uid:raceOwner,id:activityId,circuit:s.circuit,version:REPLAY_VERSION,trace:replayTrace};if(validReplay(payload)){replayCandidate=payload;replayButton.disabled=false;replayStatus.textContent='Repetición lista para enviar a validación.';}}replayTrace=null;if(s.mode==='multiplayer'){multiplayer.finish(s);$('headline').textContent=mode==='won'?'¡META ONLINE!':'FIN DE CARRERA';$('description').textContent='Posición provisional: '+s.position+'/'+multiplayer.count()+' · Tiempo: '+s.elapsed.toFixed(1)+' s. Carrera casual sin récord ni XP.';$('start').textContent='Volver al menú';return;}if(activityId){progress.complete(raceOwner,activityId,s,shiftResult(s.jobs||[]));activityId=null;}if(s.mode==='passengers'){const result=shiftResult(s.jobs);$('headline').textContent='FIN DEL TURNO';$('description').textContent='Viajes: '+result.delivered+'/3 · Tarifas: S/ '+result.fares+' · '+(mode==='won'?'Ruta completada':'Vehículo averiado');$('start').textContent='Nuevo turno';if(shiftId&&result.delivered>0){const id=shiftId,owner=raceOwner,token=++shiftNotice;shiftId=null;const k=storageKey('shift:'+id,owner);let localSaved=false;try{localStorage.setItem(k,JSON.stringify({circuit:s.circuit,...result}));localSaved=true;}catch{}$('shift-status').textContent=localSaved?'Turno guardado localmente':'Resultado de este turno';void cloud.saveShift(owner,id,s.circuit,result).then(saved=>{if(token===shiftNotice&&owner===cloud.currentUid())$('shift-status').textContent=saved?'Turno guardado en tu cuenta':localSaved?'Turno local · nube no disponible':'No se pudo guardar el turno';});}return;}if(mode==='won'&&recordId(s.circuit,s.mode)){saveRecord();cloud.saveRace(s,raceOwner);}$('headline').textContent=mode==='won'?'¡META!':'FIN DE CARRERA';$('description').textContent='Distancia: '+Math.floor(s.distance)+' m · Soles: '+s.coins+' · Integridad: '+s.health+'% · Posición: '+s.position+'/4 · Tiempo: '+s.elapsed.toFixed(1)+' s. '+(s.mode==='practice'?'Práctica · sin récord competitivo':bestLabel());$('start').textContent='Volver a correr';}
}
function requestPause(){if(mode!=='playing')return;if(s.mode==='multiplayer'){s.status='lost';screen('lost');$('description').textContent='Carrera online abandonada. No se puede pausar una partida compartida.';}else screen('paused');}
const input=createInput({isPlaying:()=>mode==='playing',onToggle:()=>{if(mode==='playing')requestPause();else if(mode==='paused')screen('playing');},onBlur:requestPause});
let renderer;
let graphics='medium',autoQuality=true,frameSample=0,frameCount=0,qualityWindow=0,displayFps=0;try{graphics=normalizeQuality(localStorage.getItem('mototaxi-graphics'));autoQuality=localStorage.getItem('mototaxi-auto-quality')!=='false';}catch{}
const qualitySelect=$('quality-select'),autoSelect=$('auto-quality');qualitySelect.value=graphics;autoSelect.checked=autoQuality;
function applyQuality(id){graphics=normalizeQuality(id);qualitySelect.value=graphics;renderer?.setQuality(graphics);try{localStorage.setItem('mototaxi-graphics',graphics);}catch{}$('quality-status').textContent='Calidad '+qualitySelect.selectedOptions[0].textContent;}
qualitySelect.onchange=()=>applyQuality(qualitySelect.value);autoSelect.onchange=()=>{autoQuality=autoSelect.checked;try{localStorage.setItem('mototaxi-auto-quality',String(autoQuality));}catch{}};
const multiplayer=createMultiplayer(cloud,{getCircuit:()=>selectedCircuit,canLaunch:()=>mode==='menu'&&!!renderer,onStart:circuit=>{selectedCircuit=circuit;selectedMode='multiplayer';beginRace(true);},onDisconnect:()=>{if(s.mode==='multiplayer'&&['playing','paused'].includes(mode)){s.status='lost';screen('lost');$('description').textContent='Conexión con la sala perdida. Vuelve al menú para jugar de nuevo.';}}});
const circuitSelect=$('circuit-select'),modeSelect=$('mode-select');
for(const c of CIRCUITS){const option=document.createElement('option');option.value=c.id;option.textContent=c.name;circuitSelect.append(option);}
function updateSelection(){selectedCircuit=getCircuit(circuitSelect.value).id;selectedMode=['practice','passengers'].includes(modeSelect.value)?modeSelect.value:'race';$('circuit-description').textContent=getCircuit(selectedCircuit).description;cloud.setCircuit(selectedCircuit);}
circuitSelect.onchange=updateSelection;modeSelect.onchange=updateSelection;updateSelection();
$('menu-back').onclick=()=>{if(mode==='playing')return;if(mode==='paused'&&!window.confirm('¿Abandonar esta carrera?'))return;multiplayer.close();updateSelection();race.reset(selectedCircuit,selectedMode);renderer?.setCircuit(selectedCircuit);raceHud.setCircuit(selectedCircuit);raceHud.reset();$('headline').textContent='MOTOTAXI RUSH 3D';$('description').textContent='Selecciona tu circuito y modalidad.';$('start').textContent='Iniciar carrera';screen('menu');hud();};
const garage=createGarage(cloud,paint=>{if(renderer&&mode!=='playing'&&mode!=='paused')renderer.setPlayerPaint(paintHex(paint));});
$('start').disabled=true;
try{const result=await createBestRenderer($('view'));renderer=result.renderer;applyQuality(graphics);renderer.setPlayerPaint(paintHex(garage.paint()));raceHud.setCurved(result.engine==='Three.js');$('engine').textContent=result.engine+' · v1.0.0-rc.1';$('start').disabled=false;$('engine').title=result.detail||result.engine;}catch(error){$('engine').textContent='Error de motor · v1.0.0-rc.1';$('description').textContent='No se pudo iniciar WebGL. Prueba otro navegador con aceleración gráfica.';$('start').disabled=true;console.error(error);}
function beginRace(online=false){if(!online&&s.mode==='multiplayer'&&mode!=='paused'&&mode!=='menu'){$('menu-back').click();return;}if(!online&&mode!=='paused'){multiplayer.close();updateSelection();}try{audio.unlock();}catch(error){console.warn('Audio no disponible',error);}if(mode!=='paused'){race.reset(selectedCircuit,selectedMode);renderer.setCircuit(selectedCircuit);raceHud.setCircuit(selectedCircuit);cloud.setCircuit(selectedCircuit);raceOwner=cloud.currentUid();clearReplay();replayTrace=selectedMode==='race'&&raceOwner?'':null;shiftNotice++;activityId=(globalThis.crypto?.randomUUID?.()||'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.floor(Math.random()*16);return (c==='x'?r:(r&3)|8).toString(16);}));shiftId=selectedMode==='passengers'?activityId:null;$('shift-status').textContent='';renderer.setPlayerPaint(paintHex(garage.paint()));raceHud.reset();toastTime=0;$('toast').style.opacity=0;hud();}screen('playing');}
$('start').onclick=()=>beginRace();
$('sound').onclick=()=>{try{audio.unlock();const muted=audio.toggle();$('sound').textContent=muted?'🔇':'♪';$('sound').setAttribute('aria-pressed',String(!muted));}catch(error){console.warn(error);}};
$('camera').onclick=()=>{if(renderer){renderer.toggleCamera();}};
window.addEventListener('keydown',e=>{if(mode==='playing'&&!e.defaultPrevented&&!e.isComposing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!isInteractiveTarget(e.target)&&e.key.toLowerCase()==='c'&&!e.repeat&&renderer)renderer.toggleCamera();});
$('pause').onclick=requestPause;
function frame(now){
  const raw=last===null?0:Math.max(0,now-last),dt=Math.min(.1,raw/1000);last=now;
  if(mode==='playing'&&raw>0&&raw<250){frameSample+=raw;frameCount++;qualityWindow+=raw;if(qualityWindow>=4000){const average=frameSample/frameCount;displayFps=Math.round(1000/average);$('fps').textContent=displayFps+' FPS';if(autoQuality){const next=qualityStep(graphics,average);if(next!==graphics)applyQuality(next);}frameSample=0;frameCount=0;qualityWindow=0;}}
  $('speed-fx').style.opacity=String(mode==='playing'?speedEffect(s.speed,input.keys.has('nitro')):0);
  if(mode==='playing'){
    acc+=dt;
    while(acc>=fixed&&mode==='playing'){
      acc-=fixed;
      if(replayTrace!==null){if(replayTrace.length<MAX_TICKS)replayTrace+=encodeInput(input.keys);else replayTrace=null;}
      for(const event of race.step(fixed,input.keys)){toast(({collision:'¡Choque! −25%',coin:'+ S/ 5',pickup:'¡Pasajero a bordo!',drop:'¡Viaje completado!',missed:'Parada perdida'})[event]||event);audio.effect(event==='collision'?'collision':'coin');}
      if(s.mode==='multiplayer')multiplayer.update(s,fixed);
      if(s.status!=='playing')screen(s.status);
    }
    toastTime=Math.max(0,toastTime-dt);if(!toastTime)$('toast').style.opacity=0;hud();
  }
  audio.update(s.speed,input.keys.has('gas'),mode==='playing');
  try{renderer.render(s,input.keys,dt);}catch(error){input.clear();if(s.mode==='multiplayer'&&mode==='playing')requestPause();else screen('paused');$('engine').textContent='Error gráfico · v1.0.0-rc.1';$('description').textContent='Error gráfico. Recarga la página para reiniciar.';$('start').disabled=true;console.error(error);return;}requestAnimationFrame(frame);
}
hud();if(renderer)requestAnimationFrame(frame);
