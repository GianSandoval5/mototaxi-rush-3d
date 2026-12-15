import {getCircuit,recordId} from './circuits.mjs?v=0.14.0';
import {normalizePaint} from './garage-catalog.mjs?v=0.14.0';
import {normalizeRecord,mergeRecords,completedRecord} from './cloud-records.mjs?v=0.14.0';
import {firebaseConfig} from './firebase-config.mjs?v=0.14.0';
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
 return {currentUid:()=>user?.uid||null,saveRace,subscribe,loadGarage,saveGarage,saveShift,saveActivity,loadActivities,loadLeaderboard,setCircuit(id){selectedCircuit=getCircuit(id).id;showRecord(null);if(user)void sync();}};
}
