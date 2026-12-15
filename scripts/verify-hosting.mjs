import assert from 'node:assert/strict';
import {readFile,readdir,stat} from 'node:fs/promises';
const root=new URL('../',import.meta.url),dist=new URL('dist/',root);
const read=(p,base=root)=>readFile(new URL(p,base),'utf8');
const pkg=JSON.parse(await read('package.json'));
const sw=await read('sw.js',dist);
assert.ok(sw.includes("VERSION='"+pkg.version+"'"),'Version de cache incorrecta');
const paths=JSON.parse(sw.match(/const PATHS=(\[[\s\S]*?\]);/)[1]);
assert.equal(new Set(paths).size,paths.length);
for(const p of paths){assert.ok(!p.includes('..')&&!p.startsWith('/'));assert.ok((await stat(new URL(p,dist))).isFile(),p);assert.deepEqual(await readFile(new URL(p,dist)),await readFile(new URL(p,root)),p);}
const entries=await readdir(dist);
assert.deepEqual(entries.sort(),['icons','index.html','manifest.webmanifest','privacy.html','src','sw.js'].sort());
for(const p of await readdir(new URL('src/',dist)))assert.ok(paths.includes('src/'+p),p);
assert.ok((await read('index.html',dist)).includes('v'+pkg.version));
console.log('Hosting verificado: '+paths.length+' archivos cacheados, sin backend ni archivos de configuración privados.');
