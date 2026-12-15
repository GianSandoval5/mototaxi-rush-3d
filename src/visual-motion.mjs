export function vehicleMotion(distance,speed,steer=0){
 const d=Number.isFinite(distance)?Math.max(0,distance):0;
 const v=Number.isFinite(speed)?Math.max(0,Math.min(32,speed)):0;
 const turn=Number.isFinite(steer)?Math.max(-.25,Math.min(.25,steer)):0;
 return {wheel:(d/.33)%(Math.PI*2),bob:Math.sin(d*2.8)*.023*(v/32),lean:turn*.38};
}
export function pedestrianMotion(time,seed=0){
 const t=Number.isFinite(time)?Math.max(0,time):0;
 const phase=t*5.5+seed*.73;
 return {stride:Math.sin(phase)*.48,bob:Math.abs(Math.sin(phase))*.035,offset:Math.sin(t*.22+seed)*2.2};
}
export function streetDetails(index,side){
 const n=Math.abs(index*17+side*13);
 return {shop:n%5===1,sign:n%4,walker:n%3===0,awning:n%2===0};
}
