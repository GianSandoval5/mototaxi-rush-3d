import assert from 'node:assert/strict';
import {test} from 'node:test';
import {vehicleMotion,pedestrianMotion,streetDetails} from '../src/visual-motion.mjs';
function checks(check){
 let a=vehicleMotion(0,0);check(a.wheel===0&&a.bob===0);check(Math.abs(vehicleMotion(.33,10).wheel-1)<1e-9);
 check(vehicleMotion(10,32,.16).lean>0);check(vehicleMotion(10,32,-.16).lean<0);check(Math.abs(vehicleMotion(100,99,99).lean)<=.095);
 check(Number.isFinite(vehicleMotion(NaN,NaN,NaN).wheel));check(Math.abs(vehicleMotion(15,32).bob)<=.023);
 let p=pedestrianMotion(2,3);check(Math.abs(p.stride)<=.48);check(p.bob>=0&&p.bob<=.035);check(Math.abs(p.offset)<=2.2);
 check(JSON.stringify(pedestrianMotion(2,3))===JSON.stringify(p));check(pedestrianMotion(3,3).stride!==p.stride);
 check(JSON.stringify(streetDetails(8,1))===JSON.stringify(streetDetails(8,1)));check(streetDetails(8,1).sign>=0&&streetDetails(8,1).sign<4);
}
test('visual animation and deterministic streets',()=>checks(v=>assert.ok(v)));
