import {roomCode,validCode,canStart,sampleState,remoteRivals,casualPosition} from './multiplayer-logic.mjs?v=0.19.0';
export function createMultiplayer(cloud,{getCircuit,onStart,canLaunch,onDisconnect}){
 const $=id=>document.getElementById(id),create=$('room-create'),join=$('room-join'),start=$('room-start'),leave=$('room-leave'),status=$('room-status'),codeInput=$('room-code');
 let uid=null,code=null,room=null,unsub=null,unsubStates=null,states=new Map(),generation=0,busy=false,enabled=true,started=false,countdown=null,lastSent=0,sending=false,queued=null,players=[],active=false;
 function say(t){status.textContent=t;}
 function render(){
   create.disabled=!uid||busy||!enabled||!!code;join.disabled=create.disabled;start.disabled=!enabled||busy||!canStart(room,uid);leave.disabled=!code||busy||!enabled;
   $('room-members').textContent=room?room.members.map((id,i)=>'Piloto '+(i+1)+(id===uid?' (tú)':'')+(id===room.host?' · anfitrión':'')).join(' / '):'';
   $('room-current').textContent=code?'Código: '+code:'Sin sala';
 }
 function detach(){
   generation++;clearInterval(countdown);countdown=null;unsub?.();unsubStates?.();unsub=unsubStates=null;code=null;room=null;states=new Map();players=[];started=false;active=false;busy=false;queued=null;sending=false;lastSent=0;render();
 }
 function close(){const id=code,waiting=room?.status==='waiting';detach();if(id&&waiting&&uid)void cloud.leaveRoom(id).catch(()=>{});}
 function lost(message){const wasActive=active;detach();say(message);if(wasActive)onDisconnect?.();}
 function watch(id){
   const token=++generation;code=id;render();say('Conectando sala…');
   unsub=cloud.watchRoom(id,data=>{
     if(token!==generation)return;
     if(!data||!data.members.includes(uid)||data.status==='closed'){lost('Sala cerrada o no disponible');return;}
     room=data;render();
     if(data.status==='waiting'){say('Esperando jugadores · '+data.members.length+'/4');return;}
     if(data.status==='started'&&!started&&data.startAt){
       started=true;players=[...data.members];
       unsubStates=cloud.watchRoomStates(id,rows=>{if(token!==generation)return;const next=new Map();for(const [key,value] of rows){const previous=states.get(key);next.set(key,previous&&previous.data.updatedAt?.isEqual?.(value.updatedAt)?previous:{data:value,received:performance.now()});}states=next;},()=>{if(token===generation)lost('Conexión de posiciones interrumpida');});
       const tick=()=>{if(token!==generation)return;const remaining=data.startAt.toMillis()+5000-Date.now();if(remaining>0){say('Salida en '+Math.ceil(remaining/1000)+'…');return;}clearInterval(countdown);countdown=null;if(!canLaunch()||remaining < -15000){detach();say('Salida perdida · crea o únete a otra sala');return;}active=true;onStart(data.circuit);say('Carrera casual en curso');};
       countdown=setInterval(tick,150);tick();
     }
   },()=>{if(token===generation){lost('No se pudo acceder a la sala');}});
 }
 async function act(fn){if(busy||!enabled||!uid)return;const token=generation;busy=true;render();try{const id=await fn();if(token!==generation)return;if(id){busy=false;watch(id);}}catch{if(token===generation)say('No se pudo completar la acción · revisa código, conexión y reglas');}finally{if(token===generation){busy=false;render();}}}
 create.onclick=()=>act(()=>cloud.createRoom(getCircuit()));
 join.onclick=()=>{const id=roomCode(codeInput.value);if(!validCode(id)){say('Código inválido: 16 caracteres hexadecimales');return;}void act(()=>cloud.joinRoom(id));};
 start.onclick=()=>act(async()=>{await cloud.startRoom(code);return null;});
 leave.onclick=async()=>{const id=code,owner=uid,waiting=room?.status==='waiting';detach();say('Has salido de la sala');if(waiting&&id&&owner)try{await cloud.leaveRoom(id);}catch{}};
 cloud.subscribe(next=>{if(uid===next&&!code){render();say(uid?'Crea una sala o introduce un código':'Inicia sesión para jugar en línea');return;}if(uid!==next){const wasActive=active;detach();uid=next;render();say(uid?'Crea una sala o introduce un código':'Inicia sesión para jugar en línea');if(wasActive)onDisconnect?.();}});
 function flush(){
   if(sending||!queued||!active||!code||(lastSent>0&&performance.now()-lastSent<1400))return;const id=code,token=generation,data=queued;queued=null;sending=true;lastSent=performance.now();
   void cloud.writeRoomState(id,data).catch(()=>{if(token===generation){say('Posición no sincronizada · revisa conexión');if(!queued)queued=data;}}).finally(()=>{if(token===generation)sending=false;});
 }
 function update(s,dt){
   if(!active)return;
   s.rivals=remoteRivals(players,uid,states,s.rivals,performance.now(),dt);s.position=casualPosition(s.rivals,s);
   if(!sending&&performance.now()-lastSent>=1400){queued=sampleState(s);flush();}
 }
 function finish(s){if(!active)return;queued=sampleState(s);flush();}
 // Keep the last result retryable during the post-race menu; no writes once acknowledged.
 const timer=setInterval(()=>{if(active&&queued&&!sending&&performance.now()-lastSent>=1400)flush();},1400);
 return {update,finish,close,active:()=>active,count:()=>players.length,setEnabled(v){enabled=v;render();},dispose(){clearInterval(timer);detach();}};
}
