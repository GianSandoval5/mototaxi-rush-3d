import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createRace} from '../src/race.mjs';
function runRaceTests(createRace,check){
  const test=(name,fn)=>{fn();return name;}, results=[];
  results.push(test('deterministic reset',()=>{const r=createRace(),snapshot=JSON.stringify(r.state);r.step(.04,new Set(['gas']));r.reset();check(JSON.stringify(r.state)===snapshot);}));
  results.push(test('acceleration and speed cap',()=>{const r=createRace();r.state.traffic=[];r.state.tokens=[];for(let i=0;i<200;i++)r.step(.04,new Set(['gas']));check(r.state.speed===21&&r.state.distance>0);}));
  results.push(test('brake overrides nitro',()=>{const r=createRace();r.state.speed=10;r.step(.04,new Set(['brake','nitro']));check(r.state.speed<10&&r.state.nitro===100);}));
  results.push(test('steering bound',()=>{const r=createRace();r.state.traffic=[];r.state.speed=12;for(let i=0;i<100;i++)r.step(.04,new Set(['gas','right']));check(r.state.x===4.8);}));
  results.push(test('boost and recharge',()=>{const r=createRace();r.state.speed=21;r.step(.04,new Set(['gas','nitro']));check(r.state.speed>21&&r.state.nitro<100);const n=r.state.nitro;r.step(.04);check(r.state.nitro>n);}));
  results.push(test('collision and invulnerability',()=>{const r=createRace();r.state.traffic=[{z:0,x:0,v:0,hit:false},{z:0,x:0,v:0,hit:false}];check(r.step(.01).includes('collision'));check(r.state.health===75);r.step(.01);check(r.state.health===75);}));
  results.push(test('coin only once',()=>{const r=createRace();r.state.tokens=[{z:0,x:0,taken:false}];check(r.step(.01).includes('coin'));r.step(.01);check(r.state.coins===5);}));
  results.push(test('finish freezes state',()=>{const r=createRace();r.state.distance=1199.9;r.state.speed=20;r.step(.04,new Set(['gas']));check(r.state.status==='won'&&r.state.distance===1200);const snapshot=JSON.stringify(r.state);r.step(.04);check(JSON.stringify(r.state)===snapshot);}));
  results.push(test('loss takes precedence',()=>{const r=createRace();r.state.distance=1199.9;r.state.speed=20;r.state.health=25;r.state.traffic=[{z:1200,x:0,v:0,hit:false}];r.step(.04);check(r.state.status==='lost'&&r.state.health===0);}));
  results.push(test('invalid timestep ignored',()=>{const r=createRace(),snapshot=JSON.stringify(r.state);for(const dt of [NaN,Infinity,-1,0])r.step(dt);check(JSON.stringify(r.state)===snapshot);}));
  return results;
}
test('race simulation regression suite',()=>{const names=runRaceTests(createRace,value=>assert.ok(value));assert.equal(names.length,10);});
