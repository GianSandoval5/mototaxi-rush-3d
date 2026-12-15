import {renderBudget} from './graphics-quality.mjs?v=0.17.0';
import {currentStop} from './passengers.mjs?v=0.17.0';
import {getDistrict,updateCamera} from './world.mjs?v=0.17.0';
export function createRenderer(canvas){
const gl=canvas.getContext('webgl',{antialias:true,alpha:true});
if(!gl)throw Error('WebGL unavailable');
const vertex=`attribute vec3 p; attribute vec3 n;
uniform vec3 pos,scale;
uniform float angle,camX,aspect,zoom,pitch,camY,camZ,yaw;
varying vec3 world,local,normal;
varying float depth;
void main(){
 float c=cos(angle),s=sin(angle);
 vec3 q=p*scale;
 world=vec3(c*q.x+s*q.z,q.y,-s*q.x+c*q.z)+pos;
 local=p;
 vec3 nn=n/max(scale,vec3(.001));
 normal=normalize(vec3(c*nn.x+s*nn.z,nn.y,-s*nn.x+c*nn.z));
 vec3 v=world-vec3(camX,camY,camZ);
 float cy=cos(yaw),sy=sin(yaw);
 v=vec3(cy*v.x-sy*v.z,v.y,sy*v.x+cy*v.z);
 float y=cos(pitch)*v.y+sin(pitch)*v.z;
 float z=cos(pitch)*v.z-sin(pitch)*v.y;
 depth=z;
 gl_Position=vec4(v.x*zoom/aspect,y*zoom,1.001*z-.20,z);
}`;
const fragment=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec3 color,fog;
uniform float material,travel;
varying vec3 world,local,normal;
varying float depth;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*4375.8545);}
void main(){
 if(material>4.5){
   float a=(1.0-smoothstep(.12,.49,length(local.xz)))*.48;
   if(a<.01)discard;
   gl_FragColor=vec4(.10,.12,.15,a);
   return;
 }
 vec3 N=normalize(normal),sun=normalize(vec3(-.65,.85,-.4));
 float lambert=max(0.,dot(N,sun));
 float hemi=.32+.20*max(0.,N.y);
 vec3 base=color;
 vec2 uv=vec2(world.x,world.z+travel);
 float noise=hash(floor(uv*52.));
 if(material>.5&&material<1.5){
   float coarse=hash(floor(uv*3.));
   base*=.84+.23*noise+.08*coarse;
   float seam=1.-smoothstep(.018,.055,abs(fract(uv.y/19.)-.5));
   base*=1.-seam*.10;
 }else if(material>1.5&&material<2.5){
   vec2 wall=vec2(world.x+world.z*.73,world.y);
   base*=.92+.13*hash(floor(wall*28.))+.05*hash(floor(wall*2.));
   base*=.79+.21*smoothstep(0.,.7,world.y);
 }else if(material>2.5&&material<3.5){
   base*=.90+.18*noise;
   float grout=max(1.-smoothstep(.015,.05,abs(fract(uv.x*2.)-.5)),1.-smoothstep(.015,.05,abs(fract(uv.y*2.)-.5)));
   base*=1.-.12*grout;
 }
 vec3 lit=base*(hemi+.65*lambert)*vec3(1.04,1.,.93);
 if(material>3.5&&material<4.5){
   vec3 viewDir=normalize(vec3(0.,4.,-8.)-world);
   float gloss=pow(max(0.,dot(N,normalize(sun+viewDir))),24.);
   lit+=vec3(.18,.20,.22)*gloss;
   lit+=vec3(.08,.12,.17)*pow(1.-max(0.,dot(N,viewDir)),3.);
 }
 gl_FragColor=vec4(mix(lit,fog,smoothstep(48.,148.,depth)),1.);
}`;
function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
const prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);
const loc={};for(const k of ['pos','scale','angle','camX','aspect','color','fog','zoom','pitch','camY','camZ','yaw','material','travel'])loc[k]=gl.getUniformLocation(prog,k);const ap=gl.getAttribLocation(prog,'p'),an=gl.getAttribLocation(prog,'n');gl.enableVertexAttribArray(ap);gl.enableVertexAttribArray(an);
function mesh(data){let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);return {b,count:data.length/6};}
let a=[];function tri(a1,b,c,n){for(const p of [a1,b,c])a.push(...p,...n);}function face(v,n){tri(v[0],v[1],v[2],n);tri(v[0],v[2],v[3],n);}
for(const [v,n] of [[[[.5,-.5,-.5],[.5,.5,-.5],[.5,.5,.5],[.5,-.5,.5]],[1,0,0]],[[[-.5,-.5,.5],[-.5,.5,.5],[-.5,.5,-.5],[-.5,-.5,-.5]],[-1,0,0]],[[[-.5,.5,-.5],[-.5,.5,.5],[.5,.5,.5],[.5,.5,-.5]],[0,1,0]],[[[-.5,-.5,.5],[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5]],[0,-1,0]],[[[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5],[-.5,-.5,.5]],[0,0,1]],[[[-.5,-.5,-.5],[-.5,.5,-.5],[.5,.5,-.5],[.5,-.5,-.5]],[0,0,-1]]])face(v,n);const cube=mesh(a);a=[];for(let i=0;i<16;i++){let t=i*Math.PI/8,u=(i+1)*Math.PI/8;let y=Math.cos(t)*.5,z=Math.sin(t)*.5,Y=Math.cos(u)*.5,Z=Math.sin(u)*.5;face([[-.5,y,z],[.5,y,z],[.5,Y,Z],[-.5,Y,Z]],[0,Math.cos((t+u)/2),Math.sin((t+u)/2)]);tri([-.5,0,0],[-.5,y,z],[-.5,Y,Z],[-1,0,0]);tri([.5,0,0],[.5,Y,Z],[.5,y,z],[1,0,0]);}const cyl=mesh(a);let bound=null;
function draw(m,x,y,z,sx,sy,sz,col,angle=0){if(bound!==m){bound=m;gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.vertexAttribPointer(ap,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(an,3,gl.FLOAT,false,24,12);}gl.uniform3f(loc.pos,x,y,z);gl.uniform3f(loc.scale,sx,sy,sz);gl.uniform1f(loc.angle,angle);gl.uniform3fv(loc.color,col);const material=col===C.shadow?5:col===C.road?1:facades.includes(col)||col===C.wood||col===C.roof?2:col===C.walk||col===C.sand?3:col===C.glass||col===C.metal||[C.red,C.blue,C.green].includes(col)?4:0;gl.uniform1f(loc.material,material);if(material===5){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);}gl.drawArrays(gl.TRIANGLES,0,m.count);if(material===5){gl.depthMask(true);gl.disable(gl.BLEND);}}
const rgb=h=>[parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255];const C={road:rgb('555c61'),sand:rgb('c9ad80'),walk:rgb('d2ba98'),white:rgb('f3e9cd'),gold:rgb('ffcb4e'),black:rgb('20262b'),metal:rgb('abb2b1'),glass:rgb('385c69'),red:rgb('da4837'),blue:rgb('277c9b'),green:rgb('397e65'),roof:rgb('e9c788'),shadow:rgb('343b3e'),wood:rgb('8b6040'),leaf:rgb('577d49')};const box=(...args)=>draw(cube,...args),wheel=(...args)=>draw(cyl,...args);
// Procedural three-wheel taxi: chassis, rounded canvas canopy, cabin and driver.
function moto(x,z,col,steer=0){
  const c=Math.cos(steer),s=Math.sin(steer);
  const part=(m,dx,y,dz,sx,sy,sz,color)=>draw(m,x+c*dx+s*dz,y,z-s*dx+c*dz,sx,sy,sz,color,steer);
  box(x,.025,z,2.15,.02,3.1,C.shadow);
  part(cube,0,.38,-.17,1.56,.20,2.15,C.black);
  part(cube,0,.68,-.48,1.65,.63,1.62,col);
  part(cube,0,.98,-.48,1.5,.13,1.48,C.black);
  part(cube,0,1.12,-.77,1.24,.44,.19,C.black);
  part(cube,0,.77,.83,.52,.67,.92,col);
  for(const dx of [-.76,.76]){
    for(const dz of [-1.22,.30])part(cube,dx,1.34,dz,.085,.85,.085,C.metal);
    part(cube,dx,1.12,-.45,.085,.13,1.35,col);
    part(cyl,dx,.34,-.79,.24,.68,.68,C.black);
    part(cyl,dx*1.15,.34,-.79,.07,.32,.32,C.metal);
    part(cube,dx,.68,-1.31,.26,.18,.07,C.red);
    part(cube,dx,.45,-1.32,.26,.07,.09,C.gold);
    part(cube,dx,1.68,-.44,.13,.16,1.68,C.black);
  }
  // Stepped curved silhouette for the roof, with a contrasting rear valance.
  for(let i=-3;i<=3;i++){const dx=i*.245;part(cube,dx,1.81-.13*(dx/.74)**2,-.44,.26,.12,1.8,C.black);}
  part(cube,0,1.53,-1.28,1.55,.18,.08,col);
  part(cube,0,.52,-1.36,.47,.18,.07,C.white);
  part(cyl,0,.34,1.26,.24,.68,.68,C.black);
  part(cyl,0,.71,1.26,.30,.18,.64,col);
  part(cube,0,.92,1.21,.30,.22,.15,C.white);
  part(cube,0,1.19,.80,.48,.11,.10,C.metal);
  part(cube,0,1.18,.63,.48,.56,.44,C.blue);
  part(cube,0,1.57,.69,.35,.32,.34,C.roof);
  part(cube,0,1.72,.69,.44,.13,.43,C.black);
  for(const dx of [-.29,.29]){part(cube,dx,1.17,.91,.13,.14,.42,C.blue);part(cube,dx,1.18,1.12,.12,.12,.13,C.roof);}
}
function car(x,z,col){box(x,.02,z,2.1,.02,3.5,C.shadow);box(x,.65,z,1.86,.68,3.2,col);box(x,1.15,z-.24,1.54,.60,1.7,C.glass);box(x,1.48,z-.24,1.62,.12,1.6,col);for(let dx of [-.91,.91])for(let dz of [-1.03,1.03])wheel(x+dx,.34,z+dz,.24,.66,.66,C.black);for(let dx of [-.65,.65])box(x+dx,.72,z-1.63,.35,.18,.08,C.red);}
const facades=['cfa779','e3c99d','bc795a','c3c6b2','e8d5ae','b99c86'].map(rgb);function scenery(i,z){for(const side of [-1,1]){let x=side*12.2, h=3.2+((i*17+(side+1)*3)%5+5)%5*.65;let col=facades[((i*7+(side+1))%facades.length+facades.length)%facades.length];box(x,h/2,z,8,h,8.5,col);box(x,h+.12,z,8.3,.25,8.8,C.roof);let edge=side*8.12;box(edge,.97,z+.7,.09,1.94,1.25,C.wood);for(let k of [-2.6,2.6])box(edge,2.15,z+k,.12,.91,1.25,C.glass);if(i%3===0){box(side*7.4,1.1,z-4.5,.28,2.2,.28,C.wood);box(side*7.4,2.75,z-4.5,1.8,1.5,1.7,C.leaf);}if(i%4===0){box(side*6.5,2.0,z+3.9,.10,4,.10,C.metal);box(side*6.15,4,z+3.9,.8,.12,.26,C.white);}}}

function palm(x,z){
  box(x,2.2,z,.24,4.4,.24,C.wood);
  for(let j=0;j<7;j++){const a=j*Math.PI*2/7;box(x+Math.sin(a)*.85,4.25,z+Math.cos(a)*.85,.42,.19,1.9,C.leaf,a);}
}
function districtScenery(i,z){
  const district=getDistrict(i*10).id;
  if(district==='barrio'){
    scenery(i,z);
    if(i%3===0){for(const side of [-1,1]){box(side*7.9,.62,z-2,1.4,1.25,.28,C.red);box(side*7.4,2.4,z-2,1.45,.13,2.2,C.gold);}}
  }else if(district==='centro'){
    // Fictional plaza and twin-tower silhouette inspired by coastal Peruvian architecture.
    if(i>=53&&i<=58){
      box(-12.5,.04,z,10.5,.18,10,C.walk);
      for(const dz of [-3,3]){box(-12.2,.16,z+dz,9,.08,.12,C.white);}
      if(i%2===0)palm(-10.5,z);
      if(i===55){box(-14,.40,z,3.2,.65,3.2,C.white);box(-14,.90,z,2.25,.35,2.25,C.glass);box(-14,1.65,z,.32,1.5,.32,C.white);}
      box(12.4,2.1,z,8.3,4.2,8.8,C.roof);
      if(i===55||i===57){box(9.5,4.4,z,2.6,8.8,2.6,C.white);box(9.5,8.95,z,2.8,.30,2.8,C.roof);box(9.5,9.75,z,.15,1.3,.15,C.wood);box(9.5,10.0,z,.80,.15,.15,C.wood);}
      box(8.18,1.45,z,.12,2.9,1.3,C.wood);
    }else{scenery(i,z);if(i%3===1)palm(7.7,z);}
  }else{
    // Open sandy stretches and coastal vegetation, keeping the playable road unchanged.
    for(const side of [-1,1]){
      if(i%4===0){box(side*12.5,1.2,z,6.5,2.4,6.6,C.roof);box(side*12.5,2.5,z,6.9,.2,7,C.wood);}
      if(i%3===0)palm(side*8.8,z);
      box(side*17,.5,z,6,1,8,C.sand);
      if(side===1)box(34,-.045,z,25,.12,10,C.glass);
    }
  }
}
let viewMode=0,playerPaint=C.red,renderRatio=1.35;
let camera={x:0,zoom:1.55,steer:0},previousDistance=0;
function render(state,keys,dt=0){const {distance,x,traffic,tokens}=state;let w=Math.round(canvas.clientWidth*Math.min(devicePixelRatio,renderRatio)),h=Math.round(canvas.clientHeight*Math.min(devicePixelRatio,renderRatio));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}if(!w||!h)return;gl.viewport(0,0,w,h);const district=getDistrict(distance);gl.clearColor(...district.sky,0);gl.uniform1f(loc.travel,distance%256);gl.uniform3fv(loc.fog,district.fog);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(loc.aspect,w/h);if(distance<previousDistance)camera={x:0,zoom:1.55,steer:0};previousDistance=distance;camera=updateCamera(camera,x,state.speed,Number(keys.has('right'))-Number(keys.has('left')),dt);const side=viewMode===1?2.8:0;const target=camera.x+side;gl.uniform1f(loc.camX,target);gl.uniform1f(loc.yaw,Math.atan2(-side,7.3));gl.uniform1f(loc.camY,viewMode===1?3.2:3.8);gl.uniform1f(loc.camZ,viewMode===1?-6.9:-7.6);gl.uniform1f(loc.pitch,viewMode===1?.24:.29);gl.uniform1f(loc.zoom,camera.zoom*(w/h<.8?1.08:1));box(0,-.18,65,220,.25,180,C.sand);box(0,-.05,65,12,.12,180,C.road);for(let side of [-1,1]){box(side*6.65,.04,65,1.4,.20,180,C.walk);box(side*5.76,.035,65,.13,.04,180,C.gold);}const base=Math.floor(distance/10);for(let i=base-2;i<base+17;i++){let z=i*10-distance;for(let xx of [-1.8,1.8])box(xx,.03,z,.09,.025,3.3,C.white);districtScenery(i,z);}for(const r of state.rivals){let z=r.distance-distance;if(z>-10&&z<155)moto(r.x,z,[C.red,C.blue,C.green,C.gold][r.color]);}for(const t of traffic){let z=t.z-distance;if(z>-10&&z<155){if(t.moto)moto(t.x,z,[C.red,C.blue,C.green,C.gold][t.color]);else car(t.x,z,[C.red,C.blue,C.green,C.gold][t.color]);}}for(const t of tokens){let z=t.z-distance;if(!t.taken&&z>-4&&z<100)draw(cyl,t.x,.85,z,.13,.64,.64,C.gold,performance.now()*.003);}if(distance>1060){let z=1200-distance;for(let i=0;i<12;i++)box(i-5.5,.05,z,1,.04,1,i%2?C.white:C.black);}const stop=currentStop(state.jobs||[]);if(stop){const z=stop.distance-distance;if(z>-10&&z<150)box(stop.lane,.045,z,2.2,.04,4,C.green);}moto(x,0,playerPaint,camera.steer);}

return {render,setCircuit(){},setQuality(id){renderRatio=renderBudget(id,window.devicePixelRatio).pixelRatio;},setPlayerPaint(hex){playerPaint=rgb(hex.toString(16).padStart(6,'0'));},toggleCamera(){viewMode=(viewMode+1)%2;return viewMode;}};
}
