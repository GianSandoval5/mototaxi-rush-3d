import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createActionState} from '../src/action-state.mjs';
function inputChecks(check){
  const a=createActionState();
  a.set('touch:1','gas');a.set('touch:2','left');check(a.keys.has('gas')&&a.keys.has('left'));
  a.set('touch:3','right');check(a.keys.has('right')&&!a.keys.has('left'));
  a.release('touch:3');check(a.keys.has('left')&&!a.keys.has('right'));
  a.sync('touch:',[['touch:1','gas']]);check(a.keys.has('gas')&&!a.keys.has('left'));
  a.set('key:w','gas');a.sync('touch:',[]);check(a.keys.has('gas'));
  a.release('key:w');check(a.keys.size===0);
  a.sync('touch:',[['touch:9','left'],['touch:8','nitro']]);check(a.keys.has('left')&&a.keys.has('nitro'));
  a.sync('touch:',[['touch:9','right'],['touch:8','nitro']]);check(a.keys.has('right')&&!a.keys.has('left'));
  a.clear();check(a.keys.size===0);
  a.set('key:a','left');a.set('key:d','right');a.set('key:a','left');check(a.keys.has('right'));
}
test('multi-touch input reconciliation',()=>inputChecks(value=>assert.ok(value)));
