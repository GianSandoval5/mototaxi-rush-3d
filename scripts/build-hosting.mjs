import {cp,mkdir,rm} from 'node:fs/promises';
const dist=new URL('../dist/',import.meta.url);
await rm(dist,{recursive:true,force:true});await mkdir(dist,{recursive:true});
await cp(new URL('../index.html',import.meta.url),new URL('index.html',dist));
await cp(new URL('../src/',import.meta.url),new URL('src/',dist),{recursive:true});
for(const path of ['sw.js','manifest.webmanifest','icons/','privacy.html'])await cp(new URL('../'+path,import.meta.url),new URL(path,dist),{recursive:true});
console.log('Firebase Hosting: dist listo');
