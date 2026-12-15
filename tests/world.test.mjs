import assert from 'node:assert/strict';
import {test} from 'node:test';
import {getDistrict,updateCamera} from '../src/world.mjs';
function checks(check){
  check(getDistrict(-1).id==="barrio");check(getDistrict(399.99).id==="barrio");check(getDistrict(400).id==="centro");check(getDistrict(800).id==="costa");check(getDistrict(9999).id==="costa");check(getDistrict(NaN).id==="barrio");
  const c={x:0,zoom:1.55,steer:0};const next=updateCamera(c,4,32,1,.016);
  check(next.x>0&&next.x<2.94);check(next.zoom<1.55&&next.zoom>1.294);check(next.steer>0&&next.steer<.19);
  check(JSON.stringify(updateCamera(c,4,32,1,0))===JSON.stringify(c));
  let current=c;for(let i=0;i<120;i++)current=updateCamera(current,4,32,1,1/60);
  check(Math.abs(current.x-2.94)<.001);check(Math.abs(current.zoom-1.294)<.001);
}
test('district boundaries and camera smoothing',()=>checks(value=>assert.ok(value)));
