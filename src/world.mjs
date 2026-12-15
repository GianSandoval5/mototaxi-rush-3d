export function getDistrict(distance){
  const d=Math.max(0,Math.min(1200,Number.isFinite(distance)?distance:0));
  if(d<400)return {id:"barrio",name:"Barrio San Martín",sky:[.75,.82,.84],fog:[.79,.79,.72]};
  if(d<800)return {id:"centro",name:"Centro de Sechura",sky:[.78,.84,.86],fog:[.84,.80,.72]};
  return {id:"costa",name:"Camino a la costa",sky:[.70,.82,.88],fog:[.76,.83,.81]};
}
export function updateCamera(camera,x,speed,direction,dt){
  const t=1-Math.exp(-7*Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0)));
  const targetX=x*.68+direction*.22;
  return {x:camera.x+(targetX-camera.x)*t,zoom:camera.zoom+(1.55-Math.max(0,Math.min(32,speed))*.008-camera.zoom)*t,steer:camera.steer+(direction*.19-camera.steer)*t};
}
