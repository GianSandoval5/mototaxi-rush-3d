import assert from 'node:assert/strict';
import {test} from 'node:test';
import {roomCode,validCode,canJoin,canStart,sampleState,remoteRivals,casualPosition} from '../src/multiplayer-logic.mjs';
function checks(check){
 const room={host:'a',members:['a','b'],status:'waiting'};
 check(validCode('abcdef1234567890'));check(!validCode('123'));check(roomCode(' ab ')==='AB');check(canJoin(room,'c'));check(!canJoin({...room,members:['a','b','c','d']},'e'));check(canJoin({...room,members:['a','b','c','d']},'b'));check(!canJoin({...room,status:'started'},'c'));check(canStart(room,'a'));check(!canStart(room,'b'));check(!canStart({...room,members:['a']},'a'));
 const s=sampleState({distance:1300,x:-9,speed:40,elapsed:2,status:'won'});check(s.distance===1200&&s.x===-4.8&&s.speed===32);check(sampleState({status:'x'}).status==='playing');
 const states=new Map([['b',{data:{distance:100,x:2,speed:10,elapsed:5,status:'playing'},received:1000}]]);const r=remoteRivals(['a','b'],'a',states,[],2000,.1);check(r.length===1&&r[0].distance===110&&r[0].color===1);check(casualPosition(r,{distance:50,status:'playing'})===2);check(remoteRivals(['a','b'],'a',states,r,8000,.1)[0].stale);check(casualPosition([{status:'lost',distance:200}],{distance:50,status:'playing'})===1);
}
test('private room and casual race state',()=>checks(v=>assert.ok(v)));
