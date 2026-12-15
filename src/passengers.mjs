export function createJobs(){return [{pickup:100,drop:330,lane:3.6,fare:4},{pickup:440,drop:700,lane:-3.6,fare:5},{pickup:810,drop:1080,lane:3.6,fare:6}].map(j=>({...j,status:'waiting'}));}
export function currentStop(jobs){
 const j=jobs.find(j=>j.status==='waiting'||j.status==='aboard');
 return j?{distance:j.status==='waiting'?j.pickup:j.drop,lane:j.lane,kind:j.status==='waiting'?'pickup':'drop',fare:j.fare}:null;
}
export function advanceJobs(jobs,distance,x,speed){
 const events=[];
 for(const j of jobs){
  if(j.status!=='waiting'&&j.status!=='aboard')continue;
  const target=j.status==='waiting'?j.pickup:j.drop;
  if(distance>target+12){j.status='missed';events.push('missed');continue;}
  if(Math.abs(distance-target)<=12&&Math.abs(x-j.lane)<=1.3&&speed<=2.5){
   if(j.status==='waiting'){j.status='aboard';events.push('pickup');}
   else{j.status='delivered';events.push('drop');}
  }
  break;
 }
 return events;
}
export function shiftResult(jobs){const done=jobs.filter(j=>j.status==='delivered');return {delivered:done.length,fares:done.reduce((sum,j)=>sum+j.fare,0)};}
