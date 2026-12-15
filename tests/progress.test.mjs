import assert from 'node:assert/strict';
import {test} from 'node:test';
import {normalizeActivity,activityFromState,summarizeActivities} from '../src/progress-logic.mjs';
function checks(check){
 const a={kind:'race',circuit:'sechura',position:1,coins:100,delivered:0,fares:0},b={kind:'shift',circuit:'paita',position:0,coins:0,delivered:2,fares:9};
 check(normalizeActivity(a)!==null);check(normalizeActivity({...a,coins:201})===null);check(normalizeActivity({...b,fares:15})===null);check(normalizeActivity({...a,circuit:'x'})===null);
 check(activityFromState({mode:'practice',status:'won',...a})===null);check(activityFromState({mode:'race',status:'lost',...a})===null);check(activityFromState({mode:'passengers',status:'lost',circuit:'paita'},{delivered:2,fares:9}).fares===9);
 const x=summarizeActivities([['a',a],['a',a],['b',b]]);check(x.xp===170);check(x.wins===1&&x.races===1);check(x.rides===2&&x.fares===9);check(x.level===1&&x.next===80);check(x.badges.filter(b=>b[1]).length===3);
 const y=summarizeActivities([['a',a],['b',{...a,circuit:'paita'}],['c',{...a,circuit:'catacaos'}]]);check(y.level===2);check(y.badges.find(b=>b[0]==='Viajero del norte')[1]);check(summarizeActivities([]).xp===0);
}
test('driver progression, deduplication and mode eligibility',()=>checks(v=>assert.ok(v)));
