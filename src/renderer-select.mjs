import {createRenderer as legacy} from './renderer.mjs';
import {createThreeRenderer} from './three-renderer.mjs';
export async function createBestRenderer(canvas){
  try{
    // Fixed version; no bundler or build workflow needed.
    const THREE=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
    return {renderer:createThreeRenderer(THREE,canvas),engine:'Three.js'};
  }catch(error){
    console.warn('Three.js unavailable; using legacy renderer',error);
    // A canvas with an allocated WebGL2 context cannot switch to WebGL1.
    const replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);
    return {renderer:legacy(replacement),engine:'WebGL'};
  }
}
