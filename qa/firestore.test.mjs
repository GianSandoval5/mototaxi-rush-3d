import {test} from 'node:test';
import {readFile} from 'node:fs/promises';
import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,collection,query,limit,getDoc,getDocs,setDoc,updateDoc,deleteDoc,serverTimestamp,Timestamp} from 'firebase/firestore';
const projectId='demo-mototaxi-rush';
test('Firestore: aislamiento, validacion, ranking y salas',async()=>{
 if(!process.env.FIRESTORE_EMULATOR_HOST)throw Error('Ejecutar exclusivamente mediante emulators:exec');
 const env=await initializeTestEnvironment({projectId,firestore:{rules:await readFile(new URL('../firestore.rules',import.meta.url),'utf8')}});
 const alice=env.authenticatedContext('alice').firestore(),bob=env.authenticatedContext('bob').firestore(),anon=env.unauthenticatedContext().firestore();
 const d=(db,path)=>doc(db,path),id='12345678-1234-4234-8234-123456789abc';
 const record={bestTime:57,bestCoins:95,bestPosition:1,updatedAt:serverTimestamp()};
 try{
  await env.clearFirestore();
  const r='users/alice/records/sechura';
  await assertSucceeds(setDoc(d(alice,r),record));await assertSucceeds(getDoc(d(alice,r)));await assertFails(getDoc(d(bob,r)));await assertFails(getDoc(d(anon,r)));await assertFails(setDoc(d(bob,r),record));await assertFails(updateDoc(d(alice,r),{bestTime:60,updatedAt:serverTimestamp()}));await assertFails(setDoc(d(alice,'users/alice/records/invalid'),record));
  const g='users/alice/garage/settings',paint={uid:'alice',paint:'rojo',updatedAt:serverTimestamp()};
  await assertSucceeds(setDoc(d(alice,g),paint));await assertFails(setDoc(d(alice,g),{...paint,uid:'bob'}));await assertFails(setDoc(d(alice,g),{...paint,paint:'purple'}));await assertFails(getDoc(d(bob,g)));
  const shift='users/alice/shifts/'+id,shiftData={uid:'alice',circuit:'sechura',delivered:2,fares:9,createdAt:serverTimestamp()};
  await assertSucceeds(setDoc(d(alice,shift),shiftData));await assertFails(getDoc(d(bob,shift)));await assertFails(updateDoc(d(alice,shift),{fares:15}));await assertFails(setDoc(d(alice,'users/alice/shifts/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),{...shiftData,fares:15}));
  const activity='users/alice/activity/'+id,a={uid:'alice',kind:'race',circuit:'paita',position:1,coins:90,delivered:0,fares:0,createdAt:serverTimestamp()};
  await assertSucceeds(setDoc(d(alice,activity),a));await assertFails(getDoc(d(bob,activity)));await assertFails(deleteDoc(d(alice,activity)));await assertSucceeds(getDocs(query(collection(alice,'users/alice/activity'),limit(100))));await assertFails(getDocs(collection(alice,'users/alice/activity')));
  const sub='users/alice/submissions/'+id,s={uid:'alice',circuit:'sechura',version:'race-v1',trace:'1'.repeat(3600),status:'pending',createdAt:serverTimestamp()};
  await assertSucceeds(setDoc(d(alice,sub),s));await assertFails(updateDoc(d(alice,sub),{status:'verified'}));await assertFails(getDoc(d(bob,sub)));await assertFails(setDoc(d(alice,'users/alice/submissions/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),{...s,trace:'!'.repeat(3600)}));
  const entry='leaderboards/sechura/entries/test';
  await assertFails(setDoc(d(alice,entry),{alias:'Test',time:50}));await env.withSecurityRulesDisabled(async c=>setDoc(d(c.firestore(),entry),{alias:'Test',time:50}));
  await assertSucceeds(getDocs(query(collection(alice,'leaderboards/sechura/entries'),limit(10))));await assertFails(getDocs(collection(alice,'leaderboards/sechura/entries')));await assertFails(getDoc(d(anon,entry)));
  const room='rooms/ABCDEF1234567890',lobby={host:'alice',members:['alice'],circuit:'sechura',status:'waiting',createdAt:serverTimestamp(),startAt:null};
  await assertSucceeds(setDoc(d(alice,room),lobby));await assertFails(getDocs(collection(bob,'rooms')));await assertFails(getDoc(d(anon,room)));await assertFails(updateDoc(d(bob,room),{members:['alice','bob','extra']}));await assertSucceeds(updateDoc(d(bob,room),{members:['alice','bob']}));await assertFails(updateDoc(d(bob,room),{status:'started',startAt:serverTimestamp()}));await assertSucceeds(updateDoc(d(alice,room),{status:'started',startAt:serverTimestamp()}));
  const state=room+'/states/alice',snapshot={uid:'alice',distance:10,x:0,speed:10,elapsed:1,status:'playing',updatedAt:serverTimestamp()};
  await assertFails(setDoc(d(bob,state),snapshot));
  await env.withSecurityRulesDisabled(async c=>updateDoc(d(c.firestore(),room),{startAt:Timestamp.fromMillis(Date.now()-10000)}));
  await assertSucceeds(setDoc(d(alice,state),snapshot));await assertSucceeds(getDoc(d(bob,state)));await assertFails(getDoc(d(anon,state)));await assertFails(updateDoc(d(alice,state),{distance:9,updatedAt:serverTimestamp()}));await assertFails(updateDoc(d(alice,state),{speed:33,updatedAt:serverTimestamp()}));
  const outsider=env.authenticatedContext('outsider').firestore();await assertFails(getDoc(d(outsider,state)));
  await env.withSecurityRulesDisabled(async c=>updateDoc(d(c.firestore(),room),{createdAt:Timestamp.fromMillis(Date.now()-3*3600000)}));
  await assertFails(getDoc(d(bob,state)));
 }finally{await env.cleanup();}
});
