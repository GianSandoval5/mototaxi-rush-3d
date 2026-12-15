import {CIRCUITS,getCircuit,recordId} from './circuits.mjs?v=0.12.0';
import {createGarage} from './garage.mjs?v=0.12.0';
import {storageKey,paintHex} from './garage-catalog.mjs?v=0.12.0';
import {createCloud} from './cloud.mjs?v=0.12.0';
import {createRaceHud} from './race-hud.mjs?v=0.12.0';
import {createAudio} from './audio.mjs?v=0.12.0';
import {recordResult} from './race-features.mjs?v=0.12.0';
import {getDistrict} from './world.mjs?v=0.12.0';
import {createRace} from './race.mjs?v=0.12.0';
import {createBestRenderer} from './renderer-select.mjs?v=0.12.0';
import {createInput} from './input.mjs?v=0.12.0';
const $=id=>document.getElementById(id),race=createRace(),s=race.state;
let mode='menu',last=null,acc=0,toastTime=0;
const fixed=1/60,audio=createAudio(),raceHud=createRaceHud(),cloud=createCloud();
let raceOwner=null,selectedCircuit='sechura',selectedMode='race';
function recordKey(uid){return storageKey(s.circuit==='sechura'?'records':'records:'+s.circuit,uid);}
function readRecords(uid){try{return JSON.parse(localStorage.getItem(recordKey(uid))||'{}')||{};}catch{return {};}}
function saveRecord(){const records=recordResult(readRecords(raceOwner),{status:s.status,time:s.elapsed,coins:s.coins,position:s.position});try{localStorage.setItem(recordKey(raceOwner),JSON.stringify(records));}catch{}}
function bestLabel(){if(raceOwner!==cloud.currentUid())return 'Récord de la cuenta de inicio de carrera';const records=readRecords(raceOwner);return Number.isFinite(records.bestTime)?'Récord local: '+records.bestTime.toFixed(1)+' s · '+records.bestPosition+'º lugar':'Sin récord local todavía';}
function hud(){
  $('speed').textContent=Math.round(s.speed*3.6);$('distance').textContent=Math.floor(s.distance);$('coins').textContent=s.coins;
  raceHud.update(s);$('timer').textContent=s.elapsed.toFixed(1)+' s';$('district').textContent=getDistrict(s.distance,s.circuit).name;$('nitro-level').style.width=s.nitro+'%';$('health').style.width=s.health+'%';$('health').style.background=s.health<35?'#f45e49':'#eab04a';
}
function toast(message){$('toast').textContent=message;$('toast').style.opacity=1;toastTime=1.3;}
function screen(next){mode=next;$('menu-options').hidden=mode==='playing'||mode==='paused'||mode==='won'||mode==='lost';$('menu-back').hidden=mode==='menu'||mode==='playing';garage.setEnabled(mode!=='playing'&&mode!=='paused');audio.update(0,false,false);input.clear();acc=0;last=null;
  $('overlay').classList.toggle('hidden',mode==='playing');
  if(mode==='paused'){$('headline').textContent='PAUSA';$('description').textContent='Tu carrera está en pausa.';$('start').textContent='Continuar';}
  if(mode==='won'||mode==='lost'){if(mode==='won'&&recordId(s.circuit,s.mode)){saveRecord();cloud.saveRace(s,raceOwner);}$('headline').textContent=mode==='won'?'¡META!':'FIN DE CARRERA';$('description').textContent='Distancia: '+Math.floor(s.distance)+' m · Soles: '+s.coins+' · Integridad: '+s.health+'% · Posición: '+s.position+'/4 · Tiempo: '+s.elapsed.toFixed(1)+' s. '+(s.mode==='practice'?'Práctica · sin récord competitivo':bestLabel());$('start').textContent='Volver a correr';}
}
const input=createInput({isPlaying:()=>mode==='playing',onToggle:()=>{if(mode==='playing')screen('paused');else if(mode==='paused')screen('playing');},onBlur:()=>{if(mode==='playing')screen('paused');}});
let renderer;
const circuitSelect=$('circuit-select'),modeSelect=$('mode-select');
for(const c of CIRCUITS){const option=document.createElement('option');option.value=c.id;option.textContent=c.name;circuitSelect.append(option);}
function updateSelection(){selectedCircuit=getCircuit(circuitSelect.value).id;selectedMode=modeSelect.value==='practice'?'practice':'race';$('circuit-description').textContent=getCircuit(selectedCircuit).description;cloud.setCircuit(selectedCircuit);}
circuitSelect.onchange=updateSelection;modeSelect.onchange=updateSelection;updateSelection();
$('menu-back').onclick=()=>{if(mode==='playing')return;if(mode==='paused'&&!window.confirm('¿Abandonar esta carrera?'))return;race.reset(selectedCircuit,selectedMode);renderer?.setCircuit(selectedCircuit);raceHud.setCircuit(selectedCircuit);raceHud.reset();$('headline').textContent='MOTOTAXI RUSH 3D';$('description').textContent='Selecciona tu circuito y modalidad.';$('start').textContent='Iniciar carrera';screen('menu');hud();};
const garage=createGarage(cloud,paint=>{if(renderer&&mode!=='playing'&&mode!=='paused')renderer.setPlayerPaint(paintHex(paint));});
$('start').disabled=true;
try{const result=await createBestRenderer($('view'));renderer=result.renderer;renderer.setPlayerPaint(paintHex(garage.paint()));raceHud.setCurved(result.engine==='Three.js');$('engine').textContent=result.engine+' · v0.12.0';$('start').disabled=false;$('engine').title=result.detail||result.engine;}catch(error){$('engine').textContent='Error de motor · v0.12.0';$('description').textContent='No se pudo iniciar WebGL. Prueba otro navegador con aceleración gráfica.';$('start').disabled=true;console.error(error);}
$('start').onclick=()=>{try{audio.unlock();}catch(error){console.warn('Audio no disponible',error);}if(mode!=='paused'){race.reset(selectedCircuit,selectedMode);renderer.setCircuit(selectedCircuit);raceHud.setCircuit(selectedCircuit);cloud.setCircuit(selectedCircuit);raceOwner=cloud.currentUid();renderer.setPlayerPaint(paintHex(garage.paint()));raceHud.reset();toastTime=0;$('toast').style.opacity=0;hud();}screen('playing');};
$('sound').onclick=()=>{try{audio.unlock();const muted=audio.toggle();$('sound').textContent=muted?'🔇':'♪';$('sound').setAttribute('aria-pressed',String(!muted));}catch(error){console.warn(error);}};
$('camera').onclick=()=>{if(renderer){renderer.toggleCamera();}};
window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='c'&&!e.repeat&&renderer)renderer.toggleCamera();});
$('pause').onclick=()=>{if(mode==='playing')screen('paused');};
function frame(now){
  const dt=last===null?0:Math.min(.1,Math.max(0,(now-last)/1000));last=now;
  if(mode==='playing'){
    acc+=dt;
    while(acc>=fixed&&mode==='playing'){
      acc-=fixed;
      for(const event of race.step(fixed,input.keys)){toast(event==='collision'?'¡Choque! −25%':'+ S/ 5');audio.effect(event);}
      if(s.status!=='playing')screen(s.status);
    }
    toastTime=Math.max(0,toastTime-dt);if(!toastTime)$('toast').style.opacity=0;hud();
  }
  audio.update(s.speed,input.keys.has('gas'),mode==='playing');
  try{renderer.render(s,input.keys,dt);}catch(error){input.clear();screen('paused');$('engine').textContent='Error gráfico · v0.12.0';$('description').textContent='Error gráfico. Recarga la página para reiniciar.';$('start').disabled=true;console.error(error);return;}requestAnimationFrame(frame);
}
hud();if(renderer)requestAnimationFrame(frame);
