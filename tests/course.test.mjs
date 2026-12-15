import assert from 'node:assert/strict';
import {test} from 'node:test';
import {headingAt,createCourse} from '../src/course.mjs';
function courseChecks(check){
 const c=createCourse();check(headingAt(0)===0);check(headingAt(155)>.6);check(headingAt(340)<-.6);check(headingAt(1200)===0);
 for(const d of [0,155,340,555,760,1000,1200]){
  const p=c.relative(d,d,3.6);check(Math.abs(p.x-3.6)<1e-8&&Math.abs(p.z)<1e-8);
  const a=c.at(d),b=c.at(d+1);check(Math.abs(Math.hypot(b.x-a.x,b.z-a.z)-1)<1e-8);
 }
 check(c.relative(155,200).z<0);check(c.map(0).y===92);check(Math.abs(c.map(1200).y-8)<1e-8);check(Math.abs(c.map(155).x-c.map(0).x)>5);
}
test('course geometry and map',()=>courseChecks(v=>assert.ok(v)));
