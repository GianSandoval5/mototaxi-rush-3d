import {renderBudget} from './graphics-quality.mjs?v=0.19.0';
import {currentStop} from './passengers.mjs?v=0.19.0';
import {getCircuit} from './circuits.mjs?v=0.19.0';
import {vehicleMotion,pedestrianMotion,streetDetails} from './visual-motion.mjs?v=0.19.0';
import {createCourse} from './course.mjs?v=0.19.0';
// Three.js renderer, independent from race simulation.
import {getDistrict} from './world.mjs?v=0.19.0';
export function createThreeRenderer(T,canvas){
  let quality='medium',budget=renderBudget(quality,window.devicePixelRatio);
  const gl=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  gl.setPixelRatio(budget.pixelRatio);
  gl.shadowMap.enabled=budget.shadows;gl.shadowMap.type=T.PCFSoftShadowMap;
  gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.25;
  let track=getCircuit('sechura'),course=createCourse();
  const scene=new T.Scene();scene.background=new T.Color(0x90c6e4);scene.fog=new T.Fog(0xb4c5ca,48,160);
  const camera=new T.PerspectiveCamera(59,1,.15,180);
  scene.add(new T.HemisphereLight(0xe0f2ff,0xbda17a,2.1));
  const sun=new T.DirectionalLight(0xffefd0,3.0);sun.position.set(-16,25,12);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-19,right:19,top:26,bottom:-26,near:1,far:75});
  sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;sun.target.position.set(0,0,-10);scene.add(sun,sun.target);
  const mat=(color,roughness=.8,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
  function texture(kind){
    const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');let seed=73;
    const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
    ctx.fillStyle=kind==='road'?'#8d8c89':'#e0d9cd';ctx.fillRect(0,0,128,128);
    for(let i=0;i<9000;i++){const v=Math.floor((kind==='road'?95:177)+rand()*70);ctx.fillStyle='rgb('+v+','+v+','+v+')';ctx.fillRect(rand()*128,rand()*128,1+rand()*2,1+rand()*2);}
    const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,gl.capabilities.getMaxAnisotropy());return t;
  }
  const asphalt=texture('road');asphalt.repeat.set(5,6);
  const plaster=texture('wall');plaster.repeat.set(2,2);
  const M={road:mat(0x676a70,.98,0,{map:asphalt}),sand:mat(0xc7ad7d),walk:mat(0xc3b7a3),stripe:mat(0xffedbb),rubber:mat(0x15191d,1),metal:mat(0x999fa3,.3,.65),glass:mat(0x284e60,.22,.22),canvas:mat(0x25303b,.92),seat:mat(0x21282e,.82),skin:mat(0xb37a53),shirt:mat(0x366d96),wood:mat(0x805235),leaf:mat(0x477f3a),trim:mat(0xebe4d6),redlight:mat(0xa61717,.3,0,{emissive:0x4b0707}),gold:mat(0xffc733,.32,.6,{emissive:0x775000,emissiveIntensity:.3}),water:mat(0x318eb0,.32,.12)};
  const tireMarks=mat(0x3d4142,.98),curb=mat(0xe6d5b6,.9),brick=mat(0xa36d50,.95),roofAccent=mat(0xa2a7aa,.38,.5),grille=mat(0x20272b,.7,.3);
  const paints=[0xd02e26,0x2383b6,0x208d5b,0xe9a325].map(c=>mat(c,.34,.20));
  const walls=[0xc89467,0xd9c2a3,0x9fbcbb,0xb36f58,0xe1d1a4,0x8ca5a0].map(c=>mat(c,.96,0,{map:plaster}));
  const unit=new T.BoxGeometry(1,1,1),ball=new T.SphereGeometry(1,14,10),cyl=new T.CylinderGeometry(1,1,1,20),torus=new T.TorusGeometry(.25,.08,10,26),coinGeo=new T.CylinderGeometry(.31,.31,.075,24);
  function mesh(parent,geo,material,x,y,z,sx=1,sy=1,sz=1,cast=false){const o=new T.Mesh(geo,material);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=cast;o.receiveShadow=true;parent.add(o);return o;}
  const box=(p,m,x,y,z,sx,sy,sz,cast=false)=>mesh(p,unit,m,x,y,z,sx,sy,sz,cast);
  function archGeometry(){
    const vertices=[],indices=[],n=24;
    for(let i=0;i<=n;i++){const a=Math.PI*i/n;for(const z of [-.93,.93])vertices.push(.89*Math.cos(a),1.46+.45*Math.sin(a),z);}
    for(let i=0;i<n;i++){const a=2*i;indices.push(a,a+2,a+1,a+1,a+2,a+3);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();return g;
  }
  const canopy=archGeometry();const roofMaterial=M.canvas.clone();roofMaterial.side=T.DoubleSide;
  function roundedBody(){
    const s=new T.Shape(),w=.80,h=.40,r=.15;
    s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(-w+r,h);s.quadraticCurveTo(-w,h,-w,h-r);s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h);
    return new T.ExtrudeGeometry(s,{depth:1.35,bevelEnabled:true,bevelThickness:.07,bevelSize:.07,bevelSegments:3,steps:1,curveSegments:6});
  }
  const bodyGeo=roundedBody();
  const signMaterials=['BODEGA','MERCADO','TALLER','CEVICHERÍA'].map((label,i)=>{
    const canvas=document.createElement('canvas');canvas.width=256;canvas.height=64;
    const ctx=canvas.getContext('2d');ctx.fillStyle=['#9f3226','#245b78','#315b3c','#b67c28'][i];ctx.fillRect(0,0,256,64);
    ctx.strokeStyle='#f5e4b5';ctx.lineWidth=4;ctx.strokeRect(3,3,250,58);
    ctx.fillStyle='#fff8e2';ctx.font='bold 30px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,128,32);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;return mat(0xffffff,.9,0,{map});
  });
  const headlight=mat(0xfff4d0,.28,0,{emissive:0x55442a}),pants=mat(0x303b4d),shoe=mat(0x201d19);
  const cloth=[M.shirt,mat(0xae6743),mat(0x527e52),mat(0xe0c5a0)];
  function limb(g,material,x,y,z,length,radius){const pivot=new T.Group();pivot.position.set(x,y,z);g.add(pivot);mesh(pivot,cyl,material,0,-length/2,0,radius,length,radius);return pivot;}
  function walker(parent,x,z,seed){
    const g=new T.Group();g.position.set(x,.14,z);g.rotation.y=seed%2?0:Math.PI;parent.add(g);
    mesh(g,ball,M.skin,0,1.56,0,.12,.16,.12);mesh(g,ball,cloth[seed%4],0,1.14,0,.23,.29,.15);
    const legs=[limb(g,pants,-.105,.90,0,.65,.078),limb(g,pants,.105,.90,0,.65,.078)];
    for(const leg of legs)box(leg,shoe,0,-.65,-.045,.14,.10,.23);
    const arms=[limb(g,cloth[seed%4],-.26,1.32,0,.40,.058),limb(g,cloth[seed%4],.26,1.32,0,.40,.058)];
    g.userData.walker={legs,arms,z,seed};return g;
  }
  function wheel(g,x,z){
    const axle=new T.Group();axle.position.set(x,.34,z);axle.rotation.y=Math.PI/2;g.add(axle);
    const spin=new T.Group();axle.add(spin);mesh(spin,torus,M.rubber,0,0,0,1,1,1,true);
    const rim=mesh(spin,cyl,M.metal,0,0,0,.19,.14,.19);rim.rotation.x=Math.PI/2;
    const hub=mesh(spin,cyl,M.seat,0,0,.09,.07,.05,.07);hub.rotation.x=Math.PI/2;
    for(let i=0;i<5;i++){const spoke=box(spin,M.metal,0,0,.105,.024,.36,.022);spoke.rotation.z=i*Math.PI/5;} (g.userData.wheels??=[]).push(spin);return axle;
  }
  function taxi(paint){
    const root=new T.Group(),g=new T.Group();root.add(g);root.userData.body=g;
    mesh(g,bodyGeo,paint,0,.61,-.38,1,.77,1,true);
    box(g,M.seat,0,.91,.35,1.37,.13,.65);
    box(g,M.seat,0,1.12,.72,1.35,.38,.12);
    for(const x of [-.79,.79]){
      for(const z of [-.67,.86])box(g,M.metal,x,1.20,z,.075,.62,.075,true);
      box(g,paint,x,1.00,.12,.075,.17,1.5);
      box(g,M.redlight,x,.64,1.03,.23,.14,.06);
      wheel(g,x,.63);
    }
    mesh(g,canopy,roofMaterial,0,0,.06,1,1,1,true);
    box(g,M.trim,0,.50,1.07,.40,.13,.055);
    box(g,M.rubber,0,.32,1.06,1.6,.12,.13);
    box(g,roofAccent,0,.85,1.06,1.40,.035,.045);
    for(let i=0;i<4;i++)box(g,grille,0,.39+i*.035,1.065,.42,.014,.022);
    for(const side of [-1,1]){box(g,M.gold,side*.68,.67,1.065,.10,.065,.04);box(g,M.rubber,side*.79,.55,.65,.12,.25,.54);}
    for(const side of [-1,1])box(g,roofAccent,side*.865,1.48,.06,.032,.035,1.85);
    mesh(g,ball,paint,0,.73,-1.02,.36,.49,.56,true);
    wheel(g,0,-1.18);
    mesh(g,ball,headlight,0,.91,-1.47,.16,.14,.055);box(g,M.metal,0,.35,-.10,.55,.18,1.35);
    box(g,M.metal,0,1.18,-.95,.65,.08,.08);
    mesh(g,ball,M.shirt,0,1.17,-.52,.26,.32,.22,true);
    mesh(g,ball,M.skin,0,1.63,-.56,.17,.20,.17,true);
    mesh(g,ball,M.canvas,0,1.72,-.56,.19,.14,.19,true);
    for(const side of [-1,1]){
      const arm=mesh(g,cyl,M.shirt,side*.25,1.20,-.78,.075,.38,.075);arm.rotation.x=.85;arm.rotation.z=side*.30;
      mesh(g,ball,M.skin,side*.29,1.17,-.96,.075,.06,.07);
      const mirror=mesh(g,cyl,M.metal,side*.42,1.26,-1.03,.024,.32,.024);mirror.rotation.z=side*.45;
      mesh(g,ball,M.glass,side*.49,1.42,-1.03,.12,.075,.035);
      box(g,M.trim,side*.80,.78,.34,.025,.055,1.05);
    }
    root.userData.wheels=g.userData.wheels;return root;
  }
  function car(paint){const g=new T.Group();box(g,paint,0,.62,0,1.85,.67,3.3,true);mesh(g,ball,M.glass,0,1.05,.08,.79,.60,1.12,true);for(const x of [-.93,.93])for(const z of [-1.06,1.06])wheel(g,x,z);for(const x of [-.65,.65])box(g,M.redlight,x,.70,1.67,.38,.13,.055);return g;}
  const playerPaint=paints[0].clone();const player=taxi(playerPaint);scene.add(player);
  const finish=new T.Group();for(let row=0;row<2;row++)for(let col=0;col<12;col++)box(finish,(row+col)%2?M.rubber:M.trim,col-5.5,.012,row*.5,1,.018,.5);scene.add(finish);
  const trafficModels=[],tokenModels=[],rivalModels=[];
  const stopMarker=new T.Group();const stopMat=new T.MeshStandardMaterial({color:0x40e9d1,emissive:0x0c8270,transparent:true,opacity:.65});const ring=new T.Mesh(new T.TorusGeometry(1.05,.085,8,32),stopMat);ring.rotation.x=-Math.PI/2;stopMarker.add(ring);const sign=new T.Mesh(new T.OctahedronGeometry(.30),stopMat);sign.position.y=2.2;stopMarker.add(sign);scene.add(stopMarker);
  const waitingPassenger=walker(scene,0,0,7);const rider=new T.Group();mesh(rider,ball,M.shirt,0,1.14,.38,.23,.26,.14);mesh(rider,ball,M.skin,0,1.55,.38,.12,.15,.12);player.userData.body.add(rider);rider.visible=false;waitingPassenger.visible=false;
  function animateVehicle(g,d,speed,steer=0){const m=vehicleMotion(d,speed,steer);for(const w of g.userData.wheels||[])w.rotation.z=-m.wheel;if(g.userData.body){g.userData.body.position.y=m.bob;g.userData.body.rotation.z=m.lean;}}
  const ground=box(scene,M.sand,0,-.14,-57,260,.24,260);
  function tree(g,x,z){
    const trunk=mesh(g,cyl,M.wood,x,1.7,z,.13,3.4,.13,true);trunk.rotation.z=.07;
    for(let i=0;i<5;i++){const a=i*Math.PI*2/5;const leaf=mesh(g,ball,M.leaf,x+Math.sin(a)*.67,3.55,z+Math.cos(a)*.67,.39,.16,1.22,true);leaf.rotation.y=a;leaf.rotation.x=-.22;}
  }
  // Continuous ribbon geometry: neighboring chunks share their boundary vertices.
  function ribbon(g,index,left,right,y,material,from=-6,to=6){
    const vertices=[],uv=[],indices=[],steps=Math.max(1,Math.ceil((to-from)/1.5));
    for(let i=0;i<=steps;i++){
      const d=index*12+from+(to-from)*i/steps;
      for(const lane of [left,right]){const p=course.relative(index*12,d,lane);vertices.push(p.x,y,p.z);uv.push(lane===left?0:1,(d-index*12+6)/12);}
      if(i<steps){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
    }
    const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();
    const o=mesh(g,geometry,material,0,0,0);o.userData.chunkGeometry=true;return o;
  }
  function place(object,origin,distance,lane=0,y=0){const p=course.relative(origin,distance,lane);object.position.set(p.x,y,p.z);object.rotation.y=p.yaw;return p;}
  function segment(index){
    const g=new T.Group(),district=getDistrict(index*12,track.id).id;
    ribbon(g,index,-6,6,0,M.road);
    if(budget.details){for(const x of [-3.9,3.9])ribbon(g,index,x-.09,x+.09,.004,tireMarks);}
    for(const x of [-1.8,1.8])ribbon(g,index,x-.05,x+.05,.012,M.stripe,-1.7,1.7);
    for(const side of [-1,1]){
      ribbon(g,index,side<0?-7.45:6.02,side<0?-6.02:7.45,.14,M.walk);
      ribbon(g,index,side*5.92-.075,side*5.92+.075,.016,M.stripe);
      if(budget.details){ribbon(g,index,side*6.09-.075,side*6.09+.075,.16,curb);}
      if(district!=='costa'&&index>5&&index%13===0){
        box(g,M.road,side*13,.008,0,14,.015,6.2);for(let k=0;k<5;k++)box(g,M.stripe,side*7.8,.025,-2.4+k*1.2,1.1,.018,.5);continue;
      }
      if(district==='costa'){
        if(index%2===0)tree(g,side*9.2,1);
        if(side===1&&track.id!=='catacaos'){box(g,M.water,27,-.05,0,22,.12,12.05);if(budget.details)for(let k=0;k<3;k++)box(g,M.trim,19+k*3,.019,0,.16,.02,11.8);}
        if(track.id==='catacaos'&&budget.details)for(let k=0;k<3;k++)box(g,M.leaf,side*(17+k*3),.09,0,1.3,.13,11.8);
        if(index%4!==0)continue;
      }
      if(district==='centro'&&index>=43&&index<=48&&side===-1){
        box(g,M.walk,-13,.02,0,10,.2,12);
        if(index%2===0)tree(g,-10.2,0);
        if(index===45){mesh(g,cyl,M.trim,-14,.29,0,2.2,.55,2.2);mesh(g,cyl,M.water,-14,.59,0,1.8,.06,1.8);mesh(g,cyl,M.trim,-14,1.08,0,.19,1,.19);}
        continue;
      }
      const details=streetDetails(index,side);if(budget.details&&district!=='costa'&&details.walker)walker(g,side*6.75,0,Math.abs(index*7+side));
      const n=Math.abs(index*17+side*13),height=3.2+(n%4)*.8,x=side*12.4,front=side*8.13;
      const wall=walls[n%walls.length];box(g,wall,x,height/2,0,8.4,height,10.1,true);
      box(g,M.trim,x,height+.08,0,8.65,.18,10.3);
      box(g,M.wood,front,1.10,.9,.10,2.2,1.25);
      if(budget.details){box(g,brick,front-side*.03,.25,0,.15,.38,9.9);for(const z of [-4.75,4.75])box(g,M.trim,front-side*.055,height/2,z,.16,height,.19);if(n%3===0)box(g,M.metal,x,height+.48,2,1.2,.75,1.2);}
      for(const z of [-3.2,3.2]){box(g,M.trim,front,2.25,z,.13,1.2,1.7);box(g,M.glass,front-side*.08,2.25,z,.10,1.0,1.46);box(g,M.trim,front-side*.15,2.25,z,.09,1.02,.075);}
      if(details.shop){const shopSign=box(g,signMaterials[details.sign],front-side*.19,2.95,0,3.1,.62,.16);shopSign.rotation.y=Math.PI/2;box(g,details.awning?M.canvas:M.wood,front-side*.50,2.55,0,1.05,.13,3.15);box(g,M.glass,front-side*.12,1.55,-.65,.12,1.7,1.35);}
      if(height>4.4){for(const z of [-2,2])box(g,M.glass,front,3.72,z,.12,.80,1.3);}
      if(index%3===0){box(g,M.metal,side*7.55,2.55,4,.12,5.1,.12,true);box(g,M.metal,side*7.23,5.05,4,.72,.08,.08);box(g,M.trim,side*6.95,5.05,4,.32,.14,.23);}
      if(index%4===1)tree(g,side*8.0,-4.7);
      if(district==='centro'&&(index===45||index===47)&&side===1){box(g,M.trim,10,4.5,0,2.6,9,2.6,true);box(g,M.wood,10,9.4,0,.14,1.2,.14);box(g,M.wood,10,9.7,0,.9,.12,.12);}
    }
    return g;
  }
  const chunks=new Map();
  function syncChunks(distance){
    const base=Math.floor(distance/12);
    for(const [i,g] of chunks)if(i<base-2||i>base+budget.chunks){scene.remove(g);g.traverse(o=>{if(o.userData.chunkGeometry)o.geometry.dispose();});chunks.delete(i);}
    for(let i=base-2;i<=base+budget.chunks;i++){let g=chunks.get(i);if(!g){g=segment(i);chunks.set(i,g);scene.add(g);}place(g,distance,i*12);}
  }
  let mode=0,camX=0,steer=0,prior=0;
  const renderSize=new T.Vector2();
  function render(state,keys,dt=0){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const size=gl.getSize(renderSize);if(size.x!==w||size.y!==h){gl.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
    if(state.distance<prior){camX=0;steer=0;}prior=state.distance;
    syncChunks(state.distance);
    for(const g of chunks.values())for(const o of g.children){const w=o.userData.walker;if(!w)continue;const m=pedestrianMotion(state.elapsed,w.seed);o.position.z=w.z+m.offset;o.position.y=.14+m.bob;w.legs[0].rotation.x=m.stride;w.legs[1].rotation.x=-m.stride;w.arms[0].rotation.x=-m.stride*.7;w.arms[1].rotation.x=m.stride*.7;}
    place(finish,state.distance,1200);finish.visible=state.distance>=1040;
    const district=getDistrict(state.distance,track.id);scene.fog.color.setRGB(...district.fog,T.SRGBColorSpace);
    scene.background.setHex(track.sky);sun.intensity=track.light;sun.color.setHex(track.id==='paita'?0xffc38a:0xffefd0);scene.fog.far=budget.far;
    const lerp=1-Math.exp(-7*Math.min(.1,Math.max(0,dt)));
    camX+=(state.x-camX)*lerp;steer+=((Number(keys.has('right'))-Number(keys.has('left')))*-.16-steer)*lerp;
    player.position.x=state.x;player.rotation.y=steer;animateVehicle(player,state.distance,state.speed,steer);
    player.visible=state.inv<=0||Math.floor(state.inv*8)%2===0;
    const stop=currentStop(state.jobs||[]);stopMarker.visible=!!stop&&Math.abs(stop.distance-state.distance)<130;if(stopMarker.visible)place(stopMarker,state.distance,stop.distance,stop.lane,.05);waitingPassenger.visible=stopMarker.visible&&stop.kind==='pickup';if(waitingPassenger.visible)place(waitingPassenger,state.distance,stop.distance,Math.sign(stop.lane)*6.65,.14);rider.visible=!!state.jobs?.some(j=>j.status==='aboard');
    for(let i=state.rivals.length;i<rivalModels.length;i++)rivalModels[i].visible=false;
    for(let i=state.tokens.length;i<tokenModels.length;i++)tokenModels[i].visible=false;
    state.rivals.forEach((r,i)=>{let g=rivalModels[i];if(!g){g=taxi(paints[r.color]);scene.add(g);rivalModels[i]=g;}const z=state.distance-r.distance;g.visible=z<9&&z>-145;place(g,state.distance,r.distance,r.x);if(g.visible)animateVehicle(g,r.distance,r.speed);});
    state.traffic.forEach((t,i)=>{let g=trafficModels[i];const visible=state.distance-t.z<9&&state.distance-t.z>-budget.far;if(!visible){if(g)g.visible=false;return;}if(!g){g=t.moto?taxi(paints[t.color]):car(paints[t.color]);scene.add(g);trafficModels[i]=g;}const z=state.distance-t.z;g.visible=z<9&&z>-150;place(g,state.distance,t.z,t.x);if(g.visible)animateVehicle(g,t.z,t.v||10);});
    state.tokens.forEach((t,i)=>{let g=tokenModels[i];const visible=!t.taken&&state.distance-t.z<4&&state.distance-t.z>-100;if(!visible){if(g)g.visible=false;return;}if(!g){g=new T.Mesh(coinGeo,M.gold);g.rotation.x=Math.PI/2;scene.add(g);tokenModels[i]=g;}const z=state.distance-t.z;g.visible=!t.taken&&z<4&&z>-100;place(g,state.distance,t.z,t.x,.9);g.rotation.y=performance.now()*.003;});
    const side=mode===1?3.5:0;
    camera.position.set(camX+side,mode===1?3.5:4.1,mode===1?6.7:7.6);const fov=(w/h<.8?67:58)+state.speed*.26;if(Math.abs(camera.fov-fov)>.1){camera.fov=fov;camera.updateProjectionMatrix();}const ahead=course.relative(state.distance,state.distance+12);camera.lookAt(camX*.8+ahead.x,1.45,ahead.z);
    gl.render(scene,camera);
  }
  function setCircuit(id){track=getCircuit(id);course=createCourse(track.bendScale);for(const g of chunks.values()){scene.remove(g);g.traverse(o=>{if(o.userData.chunkGeometry)o.geometry.dispose();});}chunks.clear();camX=0;steer=0;prior=0;}
  function setQuality(id){quality=id;budget=renderBudget(id,window.devicePixelRatio);gl.setPixelRatio(budget.pixelRatio);gl.shadowMap.enabled=budget.shadows;camera.far=budget.far+30;camera.updateProjectionMatrix();setCircuit(track.id);}
  return {render,setCircuit,setQuality,setPlayerPaint(hex){playerPaint.color.setHex(hex);},toggleCamera(){mode=(mode+1)%2;return mode;}};
}
