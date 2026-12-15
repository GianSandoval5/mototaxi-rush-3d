import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createJobs,currentStop,advanceJobs,shiftResult} from '../src/passengers.mjs';
function checks(check){
 const j=createJobs();check(currentStop(j).distance===100);check(advanceJobs(j,100,3.6,12).length===0);check(advanceJobs(j,100,0,0).length===0);check(advanceJobs(j,100,3.6,0)[0]==='pickup');check(currentStop(j).distance===330);check(shiftResult(j).fares===0);check(advanceJobs(j,330,3.6,2)[0]==='drop');check(shiftResult(j).fares===4);check(advanceJobs(j,330,3.6,0).length===0);check(advanceJobs(j,460,-3.6,0)[0]==='missed');check(currentStop(j).distance===810);advanceJobs(j,810,3.6,0);advanceJobs(j,1080,3.6,0);check(shiftResult(j).delivered===2);check(shiftResult(j).fares===10);check(currentStop(j)===null);check(createJobs().every(j=>j.status==='waiting'));
}
test('passenger shift lifecycle',()=>checks(v=>assert.ok(v)));
