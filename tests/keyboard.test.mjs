import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createInput,isInteractiveTarget} from '../src/input.mjs';
test('keyboard respects forms, shortcuts and menu focus',()=>{
 const events={},docEvents={};let playing=false,toggles=0,blurred=0;
 const oldDocument=globalThis.document,oldWindow=globalThis.window;
 try{
  globalThis.document={querySelectorAll:()=>[],addEventListener:(n,f)=>docEvents[n]=f,elementFromPoint:()=>null};
  globalThis.window={addEventListener:(n,f)=>events[n]=f};
  const i=createInput({isPlaying:()=>playing,onToggle:()=>toggles++,onBlur:()=>blurred++});
  function press(key,target,extra={}){const e={key,target,prevented:false,preventDefault(){this.prevented=true;},...extra};events.keydown(e);return e;}
  const field={closest:()=>({})},body={closest:()=>null};
  assert.ok(isInteractiveTarget(field));assert.ok(!isInteractiveTarget(body));assert.ok(!isInteractiveTarget(null));
  assert.ok(!press('a',field).prevented);assert.ok(!press('p',field).prevented&&toggles===0);assert.ok(!press('w',body).prevented&&i.keys.size===0);
  playing=true;assert.ok(press('w',body).prevented&&i.keys.has('gas'));events.keyup({key:'w'});assert.ok(!i.keys.has('gas'));
  assert.ok(!press('a',body,{ctrlKey:true}).prevented);assert.ok(!press('d',field).prevented);assert.ok(!press('constructor',body).prevented);press('p',body);assert.equal(toggles,1);
  events.blur();assert.ok(blurred===1&&i.keys.size===0);
 }finally{if(oldDocument===undefined)delete globalThis.document;else globalThis.document=oldDocument;if(oldWindow===undefined)delete globalThis.window;else globalThis.window=oldWindow;}
});
