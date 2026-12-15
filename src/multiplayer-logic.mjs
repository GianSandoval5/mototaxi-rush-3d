export function roomCode(v){return String(v||'').trim().toUpperCase();}
export function validCode(v){return /^[0-9A-F]{16}$/.test(roomCode(v));}
export function canJoin(room,uid){return !!uid&&room?.status==='waiting'&&Array.isArray(room.members)&&(room.members.includes(uid)||room.members.length<4);}
export function canStart(room,uid){return room?.status==='waiting'&&room.host===uid&&room.members.length>=2&&room.members.length<=4;}
export function sampleState(s){return {distance:Math.max(0,Math.min(1200,Number(s.distance)||0)),x:Math.max(-4.8,Math.min(4.8,Number(s.x)||0)),speed:Math.max(0,Math.min(32,Number(s.speed)||0)),elapsed:Math.max(0,Math.min(86400,Number(s.elapsed)||0)),status:['won','lost'].includes(s.status)?s.status:'playing'};}
export function remoteRivals(members,uid,states,previous,now,dt){
 return members.filter(id=>id!==uid).map((id,i)=>{
   const row=states.get(id),prior=previous.find(r=>r.uid===id),a=row?.data?sampleState(row.data):sampleState({});
   const age=row?Math.max(0,(now-row.received)/1000):Infinity;
   const target=Math.min(1200,a.distance+(a.status==='playing'?a.speed*Math.min(1.4,age===Infinity?0:age):0));
   const alpha=1-Math.exp(-7*Math.max(0,Math.min(.1,dt)));
   const distance=prior&&a.status==='playing'?prior.distance+(target-prior.distance)*alpha:target;
   const x=prior?prior.x+(a.x-prior.x)*alpha:a.x;
   return {uid:id,name:'Piloto '+(members.indexOf(id)+1),color:i+1,distance,x,speed:age>5||a.status!=='playing'?0:a.speed,finishTime:a.status==='won'?a.elapsed:null,stale:age>5,status:a.status};
 });
}
export function casualPosition(rivals,s){return 1+rivals.filter(r=>r.status!=='lost'&&(s.status==='won'?r.finishTime!==null&&r.finishTime<s.elapsed:r.distance>s.distance)).length;}
