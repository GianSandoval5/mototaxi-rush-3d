import {getDistrict} from './world.mjs?v=0.5.1';
import {createRace} from './race.mjs?v=0.5.1';
import {createBestRenderer} from './renderer-select.mjs?v=0.5.1';
import {createInput} from './input.mjs?v=0.5.1';
const $=id=>document.getElementById(id),race=createRace(),s=race.state;
let mode='menu',last=null,acc=0,toastTime=0;
const fixed=1/60;
function hud(){
  $('speed').textContent=Math.round(s.speed*3.6);$('distance').textContent=Math.floor(s.distance);$('coins').textContent=s.coins;
  $('district').textContent=getDistrict(s.distance).name;$('nitro-level').style.width=s.nitro+'%';$('health').style.width=s.health+'%';$('health').style.background=s.health<35?'#f45e49':'#eab04a';
}
function toast(message){$('toast').textContent=message;$('toast').style.opacity=1;toastTime=1.3;}
function screen(next){mode=next;input.clear();acc=0;last=null;
  $('overlay').classList.toggle('hidden',mode==='playing');
  if(mode==='paused'){$('headline').textContent='PAUSA';$('description').textContent='Tu carrera está en pausa.';$('start').textContent='Continuar';}
  if(mode==='won'||mode==='lost'){$('headline').textContent=mode==='won'?'¡META!':'FIN DE CARRERA';$('description').textContent='Distancia: '+Math.floor(s.distance)+' m · Soles: '+s.coins+' · Integridad: '+s.health+'%';$('start').textContent='Volver a correr';}
}
const input=createInput({isPlaying:()=>mode==='playing',onToggle:()=>{if(mode==='playing')screen('paused');else if(mode==='paused')screen('playing');},onBlur:()=>{if(mode==='playing')screen('paused');}});
let renderer;
$('start').disabled=true;
try{const result=await createBestRenderer($('view'));renderer=result.renderer;$('engine').textContent=result.engine+' · v0.5.1';$('start').disabled=false;$('engine').title=result.detail||result.engine;}catch(error){$('engine').textContent='Error de motor · v0.5.1';$('description').textContent='No se pudo iniciar WebGL. Prueba otro navegador con aceleración gráfica.';$('start').disabled=true;console.error(error);}
$('start').onclick=()=>{if(mode!=='paused'){race.reset();toastTime=0;$('toast').style.opacity=0;hud();}screen('playing');};
$('camera').onclick=()=>{if(renderer){renderer.toggleCamera();}};
window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='c'&&!e.repeat&&renderer)renderer.toggleCamera();});
$('pause').onclick=()=>{if(mode==='playing')screen('paused');};
function frame(now){
  const dt=last===null?0:Math.min(.1,Math.max(0,(now-last)/1000));last=now;
  if(mode==='playing'){
    acc+=dt;
    while(acc>=fixed&&mode==='playing'){
      acc-=fixed;
      for(const event of race.step(fixed,input.keys))toast(event==='collision'?'¡Choque! −25%':'+ S/ 5');
      if(s.status!=='playing')screen(s.status);
    }
    toastTime=Math.max(0,toastTime-dt);if(!toastTime)$('toast').style.opacity=0;hud();
  }
  try{renderer.render(s,input.keys,dt);}catch(error){input.clear();screen('paused');$('engine').textContent='Error gráfico · v0.5.1';$('description').textContent='Error gráfico. Recarga la página para reiniciar.';$('start').disabled=true;console.error(error);return;}requestAnimationFrame(frame);
}
hud();if(renderer)requestAnimationFrame(frame);
