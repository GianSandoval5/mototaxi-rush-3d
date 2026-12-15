import {getCircuit} from './circuits.mjs?v=0.12.0';
export function getDistrict(distance,circuit='sechura'){
  const names=getCircuit(circuit).zones;
  const d=Math.max(0,Math.min(1200,Number.isFinite(distance)?distance:0));
  if(d<400)return {id:"barrio",name:names[0],sky:[.75,.82,.84],fog:[.79,.79,.72]};
  if(d<800)return {id:"centro",name:names[1],sky:[.78,.84,.86],fog:[.84,.80,.72]};
  return {id:"costa",name:names[2],sky:[.70,.82,.88],fog:[.76,.83,.81]};
}
export function updateCamera(camera,x,speed,direction,dt){
  const t=1-Math.exp(-7*Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0)));
  const targetX=x*.68+direction*.22;
  return {x:camera.x+(targetX-camera.x)*t,zoom:camera.zoom+(1.55-Math.max(0,Math.min(32,speed))*.008-camera.zoom)*t,steer:camera.steer+(direction*.19-camera.steer)*t};
}
