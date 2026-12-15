import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
const root=new URL('../',import.meta.url);
const source=await readFile(new URL('sw.js',root),'utf8');
const context={self:{registration:{scope:'https://example.com/game/'},addEventListener(){}}};
runInNewContext(source,context);
const appAsset=context.appAsset;
function checks(check){
 const p=['src/main.mjs','manifest.webmanifest','icons/icon-192.png'],s='https://example.com/game/';
 check(appAsset(s,s,p)===s+'index.html');check(appAsset(s+'?v=0.16.0',s,p)===s+'index.html');check(appAsset(s+'src/main.mjs?v=0.13.0',s,p)===s+'src/main.mjs');check(appAsset(s+'manifest.webmanifest',s,p)===s+'manifest.webmanifest');check(appAsset(s+'__/auth/handler',s,p)===null);check(appAsset('https://example.com/other/src/main.mjs',s,p)===null);check(appAsset('https://firebase.example.com/data',s,p)===null);check(appAsset(s+'src/missing.mjs',s,p)===null);check(appAsset(s+'icons/icon-192.png',s,p)===s+'icons/icon-192.png');
}
test('PWA cache routing excludes authentication and other origins',()=>checks(v=>assert.ok(v)));
test('manifest and precached files exist',async()=>{const manifest=JSON.parse(await readFile(new URL('manifest.webmanifest',root),'utf8'));assert.equal(manifest.start_url,'./');assert.equal(manifest.scope,'./');assert.equal(manifest.display,'standalone');for(const p of runInNewContext(source+'\nPATHS', {self:{registration:{scope:'https://example.com/game/'},addEventListener(){}}})){assert.ok((await readFile(new URL(p,root))).length>0);}for(const icon of manifest.icons){const data=await readFile(new URL(icon.src,root));assert.equal(data.readUInt32BE(16),Number(icon.sizes.split('x')[0]));assert.equal(data.readUInt32BE(20),Number(icon.sizes.split('x')[1]));}});
