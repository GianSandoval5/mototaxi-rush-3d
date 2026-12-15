import assert from 'node:assert/strict';
import {test} from 'node:test';
import {CIRCUITS,getCircuit,recordId} from '../src/circuits.mjs';
function checks(check){check(getCircuit('paita').seed!==getCircuit('sechura').seed);check(getCircuit('catacaos').bendScale!==1);check(getCircuit('bad').id==='sechura');check(recordId('paita','race')==='paita');check(recordId('sechura','race')==='sechura');check(recordId('paita','practice')===null);check(recordId('paita','passengers')===null);check(CIRCUITS.every(c=>c.zones.length===3&&c.short.length===3));check(new Set(CIRCUITS.map(c=>c.id)).size===3);}
test('catalog and practice eligibility',()=>checks(v=>assert.ok(v)));
