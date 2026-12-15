export function createRivals(){
  return [{name:'El Churre',distance:0,speed:0,pace:18.2,x:-3.6,color:1,finishTime:null},{name:'El Costeño',distance:0,speed:0,pace:19.4,x:3.6,color:2,finishTime:null},{name:'El Rayo',distance:0,speed:0,pace:20.3,x:0,color:3,finishTime:null}];
}
export function advanceRivals(rivals,dt,elapsed){
  for(const r of rivals){
    if(r.finishTime!==null)continue;
    const target=r.pace+Math.sin(elapsed*.8+r.color)*.9;
    r.speed=Math.min(target,r.speed+dt*7.4);
    const old=r.distance;r.distance=Math.min(1200,old+r.speed*dt);
    if(r.distance===1200)r.finishTime=elapsed-dt+(1200-old)/Math.max(.001,r.speed);
  }
}
export function racePosition(rivals,distance,finishTime=null){
  return 1+rivals.filter(r=>finishTime!==null?r.finishTime!==null&&r.finishTime<finishTime:r.distance>distance).length;
}
export function recordResult(previous,result){
  if(result.status!=='won'||!Number.isFinite(result.time)||result.time<=0)return previous;
  const bestTime=Number.isFinite(previous?.bestTime)&&previous.bestTime>0?Math.min(previous.bestTime,result.time):result.time;
  const bestCoins=Math.max(Number.isFinite(previous?.bestCoins)?previous.bestCoins:0,result.coins);
  const bestPosition=Math.min(Number.isInteger(previous?.bestPosition)&&previous.bestPosition>=1&&previous.bestPosition<=4?previous.bestPosition:4,result.position);
  return {bestTime,bestCoins,bestPosition};
}
