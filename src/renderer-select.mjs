import {createRenderer as legacy} from './renderer.mjs?v=0.10.0';
import {createThreeRenderer} from './three-renderer.mjs?v=0.10.0';
export async function createBestRenderer(canvas){
  try{
    // Fixed version; no bundler or build workflow needed.
    let timer;const THREE=await Promise.race([import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js'),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Tiempo de carga agotado')),10000);})]).finally(()=>clearTimeout(timer));
    return {renderer:createThreeRenderer(THREE,canvas),engine:'Three.js'};
  }catch(error){
    console.warn('Three.js unavailable; using legacy renderer',error);
    // A canvas with an allocated WebGL2 context cannot switch to WebGL1.
    const replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);
    return {renderer:legacy(replacement),engine:'WebGL respaldo',detail:String(error?.message||error)};
  }
}
