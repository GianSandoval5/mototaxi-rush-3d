export function headingAt(d,scale=1){
  const bends=[[75,235,.65],[260,420,-.70],[480,640,.82],[680,840,-.80],[890,1090,.64]];
  for(const [start,end,angle] of bends)if(d>start&&d<end)return scale*angle*Math.sin(Math.PI*(d-start)/(end-start))**2;
  return 0;
}
export function createCourse(scale=1){
  const min=-48,max=1450,points=[{x:0,z:48}];
  for(let d=min;d<max;d++){const p=points[points.length-1],h=headingAt(d+.5,scale);points.push({x:p.x+Math.sin(h),z:p.z-Math.cos(h)});}
  function at(distance,lane=0){
    const d=Number.isFinite(distance)?distance:0,q=Math.max(min,Math.min(max,d)),i=Math.floor(q-min),f=q-min-i,a=points[i],b=points[Math.min(i+1,points.length-1)],h=headingAt(q,scale);
    return {x:a.x+(b.x-a.x)*f+Math.sin(h)*(d-q)+Math.cos(h)*lane,z:a.z+(b.z-a.z)*f-Math.cos(h)*(d-q)+Math.sin(h)*lane,heading:h};
  }
  function relative(origin,distance,lane=0){
    const a=at(origin),b=at(distance,lane),dx=b.x-a.x,dz=b.z-a.z,c=Math.cos(a.heading),s=Math.sin(a.heading);
    return {x:c*dx+s*dz,z:-s*dx+c*dz,yaw:a.heading-b.heading};
  }
  const sample=Array.from({length:121},(_,i)=>at(i*10));
  const lo=Math.min(...sample.map(p=>p.x)),hi=Math.max(...sample.map(p=>p.x)),end=at(1200);
  function map(distance,lane=0){
    const p=at(Math.max(0,Math.min(1200,distance)),lane);
    return {x:15+70*(p.x-lo+5)/(hi-lo+10),y:92+84*p.z/Math.abs(end.z)};
  }
  return {at,relative,map};
}
