import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createRivals,advanceRivals,racePosition,recordResult} from '../src/race-features.mjs';
function featureChecks(check){
  const rivals=createRivals();check(rivals.length===3&&rivals.every(r=>r.distance===0));
  check(racePosition(rivals,0)===1);
  for(let i=1;i<=60;i++)advanceRivals(rivals,1/60,i/60);
  check(rivals.every(r=>r.distance>0&&r.speed>0));
  check(racePosition(rivals,0)===4);
  const r=createRivals()[0];r.distance=1199;r.speed=18;advanceRivals([r],.1,10);
  check(r.distance===1200&&r.finishTime>=9.9&&r.finishTime<=10);
  const t=r.finishTime;advanceRivals([r],.1,11);check(r.finishTime===t);
  check(racePosition([r],1200,11)===2);check(racePosition([r],1200,9)===1);
  let saved=recordResult({}, {status:'won',time:70,coins:30,position:2});
  check(saved.bestTime===70&&saved.bestCoins===30&&saved.bestPosition===2);
  saved=recordResult(saved,{status:'won',time:80,coins:50,position:3});
  check(saved.bestTime===70&&saved.bestCoins===50&&saved.bestPosition===2);
  check(recordResult(saved,{status:'lost',time:20,coins:100,position:1})===saved);
  check(recordResult(saved,{status:'won',time:NaN,coins:100,position:1})===saved);
}
test('rivals and local records',()=>featureChecks(v=>assert.ok(v)));
