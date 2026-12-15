import assert from 'node:assert/strict';
import {test} from 'node:test';
import {normalizeRecord,mergeRecords,completedRecord} from '../src/cloud-records.mjs';
function checks(check){
 const a={bestTime:60,bestCoins:90,bestPosition:2},b={bestTime:59,bestCoins:80,bestPosition:1};
 check(normalizeRecord(a).bestTime===60);check(normalizeRecord(null)===null);check(normalizeRecord({...a,bestTime:NaN})===null);check(normalizeRecord({...a,bestCoins:201})===null);check(normalizeRecord({...a,bestPosition:0})===null);check(normalizeRecord({...a,bestCoins:2.2})===null);check(normalizeRecord({...a,bestTime:'60'})===null);
 const c=mergeRecords(a,b);check(c.bestTime===59&&c.bestCoins===90&&c.bestPosition===1);check(JSON.stringify(mergeRecords(b,a))===JSON.stringify(c));check(mergeRecords(null,b).bestTime===59);check(mergeRecords(null,null)===null);check(completedRecord({status:'lost',elapsed:60,coins:90,position:1})===null);check(completedRecord({status:'won',elapsed:60,coins:90,position:1}).bestPosition===1);
}
test('private record validation and merge',()=>checks(v=>assert.ok(v)));
