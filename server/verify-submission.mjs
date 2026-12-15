// Trusted operator only. Never publish this directory to Hosting.
import {initializeApp,applicationDefault} from 'firebase-admin/app';
import {getFirestore,FieldValue} from 'firebase-admin/firestore';
import {createHash} from 'node:crypto';
import {createRace} from '../src/race.mjs';
import {verifyReplay} from '../src/replay.mjs';

const [uid,id]=process.argv.slice(2);
if(!uid||uid.includes('/')||uid.length>128||!/^[a-f0-9-]{36}$/.test(id||'')){
 console.error('Uso: node server/verify-submission.mjs UID ACTIVITY_ID');process.exit(2);
}
const projectId=process.env.GOOGLE_CLOUD_PROJECT||'mototaxi-rush-3d';
if(projectId!=='mototaxi-rush-3d'&&!process.env.FIRESTORE_EMULATOR_HOST)throw Error('Proyecto no permitido');
initializeApp({credential:applicationDefault(),projectId});
const db=getFirestore(),ref=db.doc('users/'+uid+'/submissions/'+id);
const key=createHash('sha256').update('mototaxi-rush-v1:'+uid).digest('hex');
const result=await db.runTransaction(async tx=>{
 const snap=await tx.get(ref);if(!snap.exists)throw Error('Solicitud no encontrada');
 const data=snap.data();if(data.uid!==uid)throw Error('UID incorrecto');
 if(data.status!=='pending')return {status:data.status,alreadyProcessed:true};
 const verified=verifyReplay(data,createRace);
 if(!verified.ok){tx.update(ref,{status:'rejected',reason:verified.reason,processedAt:FieldValue.serverTimestamp()});return {status:'rejected',reason:verified.reason};}
 const ranking=db.doc('leaderboards/'+data.circuit+'/entries/'+key),previous=await tx.get(ranking);
 const old=previous.data();
 if(!old||!Number.isInteger(old.ticks)||verified.ticks<old.ticks)tx.set(ranking,{alias:'Piloto '+key.slice(0,12).toUpperCase(),time:verified.time,ticks:verified.ticks,version:data.version,updatedAt:FieldValue.serverTimestamp()});
 tx.update(ref,{status:'verified',result:verified,processedAt:FieldValue.serverTimestamp()});
 return {status:'verified',...verified};
});
console.log(JSON.stringify(result));
