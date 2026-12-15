import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFile,readdir} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const read=p=>readFile(new URL(p,root),'utf8');
test('HTML IDs are unique and referenced DOM IDs exist',async()=>{
 const html=await read('index.html'),ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
 for(const name of await readdir(new URL('src/',root))){
  if(!name.endsWith('.mjs'))continue;
  const source=await read('src/'+name);
  for(const match of source.matchAll(/(?:\$|document\.getElementById)\(['"]([^'"]+)['"]\)/g))assert.ok(ids.includes(match[1]),name+': '+match[1]);
 }
});
test('Hosting build excludes backend and contains app entrypoints',async()=>{
 const source=await read('scripts/build-hosting.mjs');for(const name of ['index.html','src/','sw.js','manifest.webmanifest','icons/','privacy.html'])assert.ok(source.includes(name));assert.ok(!source.includes('server/'));const pkg=JSON.parse(await read('package.json'));assert.match(pkg.version,/^1\.0\.0-rc\.\d+$/);assert.ok((await read('sw.js')).includes("VERSION='"+pkg.version+"'"));
});
