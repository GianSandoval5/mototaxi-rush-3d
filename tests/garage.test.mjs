import assert from 'node:assert/strict';
import {test} from 'node:test';
import {COLORS,normalizePaint,storageKey,paintHex} from '../src/garage-catalog.mjs';
function checks(check){
 check(normalizePaint('verde')==='verde');check(normalizePaint('invalid')==='rojo');check(normalizePaint(null)==='rojo');
 check(paintHex('azul')===0x2383b6);check(paintHex('x')===0xd02e26);
 check(storageKey('records','a')!==storageKey('records','b'));check(storageKey('records','a')!==storageKey('records',null));check(storageKey('garage','a')!==storageKey('records','a'));check(storageKey('garage','local')!==storageKey('garage',null));
 check(storageKey('garage','a:b')!==storageKey('garage','a%3Ab'));check(COLORS.length===6);check(new Set(COLORS.map(c=>c.id)).size===6);
}
test('paint catalog and UID storage isolation',()=>checks(v=>assert.ok(v)));
