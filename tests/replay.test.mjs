import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createRace} from '../src/race.mjs';
import {INPUTS,MAX_TICKS,REPLAY_VERSION,encodeInput,decodeInput,validReplay,verifyReplay} from '../src/replay.mjs';
function checks(check){
 check(encodeInput(new Set())==='0');check(encodeInput(new Set(INPUTS))==='v');check(encodeInput(new Set(['gas','right']))==='9');check(decodeInput('9').has('right'));check(!decodeInput('9').has('nitro'));check(decodeInput('v').size===5);
 const a={version:REPLAY_VERSION,circuit:'sechura',trace:'1'.repeat(3600)};
 check(validReplay(a));check(!validReplay({...a,trace:'1'.repeat(2249)}));check(!validReplay({...a,trace:'1'.repeat(MAX_TICKS+1)}));check(!validReplay({...a,trace:'Z'.repeat(3600)}));check(!validReplay({...a,circuit:'x'}));check(!validReplay({...a,version:'x'}));
 const fake=()=>({state:{status:'playing',distance:0},reset(){},step(){this.state.status='won';this.state.distance=1200;}});
 check(verifyReplay(a,fake).reason==='trailing-input');
 check(verifyReplay(a,()=>({state:{status:'playing',distance:0},reset(){},step(){}})).reason==='incomplete-race');
 check(verifyReplay({...a,trace:'!'},fake).reason==='invalid-format');
}
test('replay format and rejection cases',()=>checks(v=>assert.ok(v)));
test('actual deterministic simulator reproduces completed races',()=>{
 for(const circuit of ['sechura','paita','catacaos']){
  const race=createRace();race.reset(circuit,'race');let trace='';
  for(let i=0;i<MAX_TICKS&&race.state.status==='playing';i++){const keys=new Set(['gas']);if(race.state.x<1.8)keys.add('right');trace+=encodeInput(keys);race.step(1/60,keys);}
  assert.equal(race.state.status,'won',circuit);
  const value={version:REPLAY_VERSION,circuit,trace};const r=verifyReplay(value,createRace);
  assert.equal(r.ok,true);assert.equal(r.coins,race.state.coins);assert.equal(r.position,race.state.position);assert.equal(r.health,race.state.health);
  assert.equal(verifyReplay({...value,trace:trace+'0'},createRace).ok,false);
  assert.equal(verifyReplay({...value,trace:'0'.repeat(trace.length)},createRace).ok,false);
 }
});
