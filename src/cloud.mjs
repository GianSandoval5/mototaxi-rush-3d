import {validReplay} from './replay.mjs?v=0.19.0';
import {validCode,canJoin,canStart,sampleState} from './multiplayer-logic.mjs?v=0.19.0';
import {getCircuit,recordId} from './circuits.mjs?v=0.19.0';
import {normalizePaint} from './garage-catalog.mjs?v=0.19.0';
import {normalizeRecord,mergeRecords,completedRecord} from './cloud-records.mjs?v=0.19.0';
import {firebaseConfig} from './firebase-config.mjs?v=0.19.0';
const CDN='https://www.gstatic.com/firebasejs/12.11.0/';
export function createCloud(){
 const $=id=>document.getElementById(id),status=$('cloud-status'),account=$('cloud-account'),record=$('cloud-record');
 const google=$('google-login'),guest=$('guest-login'),logout=$('cloud-logout'),retry=$('cloud-retry');
 let A,F,auth,db,user=null,ready=false,busy=false,syncing=false,pendingMemory=new Map();
 const listeners=new Set();let selectedCircuit='sechura';
 function notify(){for(const fn of listeners)try{fn(user?.uid||null);}catch(e){console.warn(e);}}
 function subscribe(fn){listeners.add(fn);fn(user?.uid||null);return ()=>listeners.delete(fn);}
 async function loadGarage(uid){if(!uid||user?.uid!==uid)throw Error('Cuenta no disponible');const snap=await F.getDoc(F.doc(db,'users',uid,'garage','settings'));return snap.exists()?normalizePaint(snap.data().paint):null;}
 async function saveGarage(uid,paint){if(!uid||user?.uid!==uid)throw Error('Cuenta no disponible');await F.setDoc(F.doc(db,'users',uid,'garage','settings'),{uid,paint:normalizePaint(paint),updatedAt:F.serverTimestamp()});}
 async function saveShift(uid,id,circuit,result){
   if(!uid||user?.uid!==uid)return false;
   try{
     const ref=F.doc(db,'users',uid,'shifts',id);
     await F.runTransaction(db,async tx=>{const snap=await tx.get(ref);if(!snap.exists())tx.set(ref,{uid,circuit,delivered:result.delivered,fares:result.fares,createdAt:F.serverTimestamp()});});
     return true;
   }catch{return false;}
 }
 async function saveActivity(uid,id,a){
   if(!uid||user?.uid!==uid)throw Error('Cuenta no disponible');
   const ref=F.doc(db,'users',uid,'activity',id);
   await F.runTransaction(db,async tx=>{const snap=await tx.get(ref);if(!snap.exists())tx.set(ref,{uid,...a,createdAt:F.serverTimestamp()});});
 }
 async function loadActivities(uid){
   if(!uid||user?.uid!==uid)throw Error('Cuenta no disponible');
   const result=[],collection=F.collection(db,'users',uid,'activity');let cursor;
   while(true){if(user?.uid!==uid)throw Error('Cuenta cambió');const clauses=[F.orderBy(F.documentId()),F.limit(100)];if(cursor)clauses.push(F.startAfter(cursor));const snap=await F.getDocsFromServer(F.query(collection,...clauses));for(const doc of snap.docs)result.push([doc.id,doc.data()]);if(snap.size<100)break;cursor=snap.docs.at(-1);}
   return result;
 }
 async function loadLeaderboard(circuit){
   if(!user)throw Error('Inicia sesión');const id=getCircuit(circuit).id;
   const snap=await F.getDocsFromServer(F.query(F.collection(db,'leaderboards',id,'entries'),F.orderBy('time','asc'),F.limit(10)));
   return snap.docs.map(doc=>doc.data()).filter(r=>typeof r.alias==='string'&&r.alias.length<=40&&Number.isFinite(r.time)&&r.time>0&&r.time<=86400).map(r=>({alias:r.alias,time:r.time}));
 }
 function roomRef(id){if(!user||!validCode(id))throw Error('Sala no válida');return F.doc(db,'rooms',id);}
 async function createRoom(circuit){
   const uid=user?.uid;if(!uid)throw Error('Inicia sesión');const id=Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
   const ref=roomRef(id);await F.runTransaction(db,async tx=>{const snap=await tx.get(ref);if(snap.exists())throw Error('Código ocupado');tx.set(ref,{host:uid,members:[uid],circuit:getCircuit(circuit).id,status:'waiting',createdAt:F.serverTimestamp(),startAt:null});});return id;
 }
 async function joinRoom(id){const uid=user?.uid,ref=roomRef(id);await F.runTransaction(db,async tx=>{const snap=await tx.get(ref),r=snap.data();if(!canJoin(r,uid))throw Error('Sala llena o iniciada');if(!r.members.includes(uid))tx.update(ref,{members:[...r.members,uid]});});return id;}
 async function startRoom(id){const uid=user?.uid,ref=roomRef(id);await F.runTransaction(db,async tx=>{const snap=await tx.get(ref);if(!canStart(snap.data(),uid))throw Error('No se puede iniciar');tx.update(ref,{status:'started',startAt:F.serverTimestamp()});});}
 async function leaveRoom(id){const uid=user?.uid,ref=roomRef(id);await F.runTransaction(db,async tx=>{const snap=await tx.get(ref),r=snap.data();if(!r||r.status!=='waiting'||!r.members.includes(uid))return;if(r.host===uid)tx.update(ref,{status:'closed'});else tx.update(ref,{members:r.members.filter(v=>v!==uid)});});}
 function watchRoom(id,onValue,onError){return F.onSnapshot(roomRef(id),{includeMetadataChanges:true},snap=>{if(!snap.metadata.fromCache&&!snap.metadata.hasPendingWrites)onValue(snap.exists()?snap.data():null);},onError);}
 function watchRoomStates(id,onValue,onError){roomRef(id);return F.onSnapshot(F.query(F.collection(db,'rooms',id,'states'),F.limit(4)),snap=>onValue(snap.docs.map(d=>[d.id,d.data()])),onError);}
 async function writeRoomState(id,state){const uid=user?.uid;roomRef(id);await F.setDoc(F.doc(db,'rooms',id,'states',uid),{uid,...sampleState(state),updatedAt:F.serverTimestamp()});}
 async function submitReplay(a){
   if(!user||user.uid!==a.uid||!validReplay(a)||!/^[a-f0-9-]{36}$/.test(a.id))throw Error('Repetición no válida');
   const ref=F.doc(db,'users',a.uid,'submissions',a.id);
   await F.runTransaction(db,async tx=>{const snap=await tx.get(ref);if(!snap.exists())tx.set(ref,{uid:a.uid,circuit:a.circuit,version:a.version,trace:a.trace,status:'pending',createdAt:F.serverTimestamp()});else if(snap.data().trace!==a.trace||snap.data().circuit!==a.circuit||snap.data().version!==a.version)throw Error('ID ya utilizado');});
 }
 async function loadSubmissions(uid){
   if(!uid||user?.uid!==uid)throw Error('Cuenta no disponible');
   const snap=await F.getDocsFromServer(F.query(F.collection(db,'users',uid,'submissions'),F.orderBy('createdAt','desc'),F.limit(10)));
   return snap.docs.map(d=>d.data());
 }
 function say(message){status.textContent=message;}
 function controls(){google.disabled=!ready||busy||!!(user&&!user.isAnonymous);guest.disabled=!ready||busy||!!user;logout.disabled=!ready||busy||!user;retry.disabled=!ready||busy||syncing||!user;}
 function showRecord(r){record.textContent=r?'Récord en nube: '+r.bestTime.toFixed(1)+' s · S/ '+r.bestCoins+' · '+r.bestPosition+'º':'Sin récord en la nube';}
 function key(uid,circuit){return 'mototaxi-cloud-pending:'+uid+(circuit==='sechura'?'':':'+circuit);}
 function pending(uid,circuit){let saved=null;try{saved=JSON.parse(localStorage.getItem(key(uid,circuit))||'null');}catch{}return mergeRecords(saved,pendingMemory.get(key(uid,circuit)));}
 function setPending(uid,circuit,r){pendingMemory.set(key(uid,circuit),r);try{if(r)localStorage.setItem(key(uid,circuit),JSON.stringify(r));else localStorage.removeItem(key(uid,circuit));}catch{}}
 function errorText(e){const code=e?.code||'';if(code==='auth/popup-blocked'||code==='auth/operation-not-supported-in-this-environment')return 'Abre el juego en Safari o Chrome y vuelve a intentar Google.';if(code==='auth/credential-already-in-use'||code==='auth/account-exists-with-different-credential')return 'Esa cuenta ya existe. Tu invitado no se ha combinado: sincroniza antes de salir.';if(code==='permission-denied')return 'Firestore aún no permite guardar. Revisa las reglas.';if(code==='auth/popup-closed-by-user')return 'Acceso cancelado.';return 'No se pudo conectar. Puedes seguir jugando localmente.';}
 async function sync(){
   if(!user||syncing)return;
   const uid=user.uid,circuit=selectedCircuit,ref=F.doc(db,'users',uid,'records',circuit),queued=pending(uid,circuit);
   syncing=true;controls();say('Sincronizando…');
   try{
     let value;
     if(queued){
       value=await F.runTransaction(db,async tx=>{
         const snap=await tx.get(ref),merged=mergeRecords(snap.exists()?snap.data():null,queued);
         tx.set(ref,{...merged,updatedAt:F.serverTimestamp()});return merged;
       });
       const latest=pending(uid,circuit);
       if(JSON.stringify(latest)===JSON.stringify(queued))setPending(uid,circuit,null);
     }else{const snap=await F.getDoc(ref);value=normalizeRecord(snap.exists()?snap.data():null);}
     if(user?.uid===uid&&selectedCircuit===circuit){showRecord(value);say(pending(uid,circuit)?'Hay resultados pendientes; pulsa Sincronizar.':'Nube conectada');}
   }catch(e){if(user?.uid===uid&&selectedCircuit===circuit)say(errorText(e)+(queued?' Récord pendiente en este dispositivo.':''));}
   finally{syncing=false;controls();if(user&&(user.uid!==uid||selectedCircuit!==circuit))void sync();}
 }
 async function action(fn){
   if(!ready||busy)return;busy=true;controls();
   try{await fn();}catch(e){say(errorText(e));}finally{busy=false;controls();}
 }
 google.onclick=()=>action(async()=>{const provider=new A.GoogleAuthProvider();if(user?.isAnonymous){const result=await A.linkWithPopup(user,provider);user=result.user;account.textContent=user.displayName||'Cuenta Google';controls();await sync();}else await A.signInWithPopup(auth,provider);});
 guest.onclick=()=>action(()=>A.signInAnonymously(auth));
 logout.onclick=()=>action(async()=>{if(user?.isAnonymous&&!window.confirm('Salir de invitado puede impedir recuperar su progreso. ¿Continuar?'))return;await A.signOut(auth);});
 retry.onclick=()=>void sync();
 window.addEventListener('online',()=>{if(user)void sync();});
 async function init(){
   controls();
   try{
     const [appModule,authModule,firestoreModule]=await Promise.all([import(CDN+'firebase-app.js'),import(CDN+'firebase-auth.js'),import(CDN+'firebase-firestore.js')]);
     A=authModule;F=firestoreModule;
     const app=appModule.initializeApp(firebaseConfig);auth=A.getAuth(app);db=F.getFirestore(app);
     A.onAuthStateChanged(auth,u=>{user=u;ready=true;account.textContent=u?(u.isAnonymous?'Invitado conectado':u.displayName||'Cuenta Google'):'Sin cuenta · juego local';showRecord(null);say(u?'Conectando…':'Inicia sesión para guardar récords');controls();notify();if(u)void sync();},e=>{say(errorText(e));});
   }catch(e){say(errorText(e));}
 }
 function saveRace(s,owner){
   const circuit=recordId(s.circuit,s.mode),r=completedRecord(s);
   if(!circuit||!r||!owner||user?.uid!==owner)return;
   setPending(owner,circuit,mergeRecords(pending(owner,circuit),r));void sync();
 }
 void init();
 return {currentUid:()=>user?.uid||null,saveRace,subscribe,loadGarage,saveGarage,saveShift,saveActivity,loadActivities,loadLeaderboard,submitReplay,loadSubmissions,createRoom,joinRoom,startRoom,leaveRoom,watchRoom,watchRoomStates,writeRoomState,setCircuit(id){const next=getCircuit(id).id;if(next===selectedCircuit)return;selectedCircuit=next;showRecord(null);if(user)void sync();}};
}
