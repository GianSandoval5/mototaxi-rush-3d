export function normalizeRecord(r){
 if(!r||typeof r.bestTime!=='number'||!Number.isFinite(r.bestTime)||r.bestTime<=0||r.bestTime>86400||!Number.isInteger(r.bestCoins)||r.bestCoins<0||r.bestCoins>200||!Number.isInteger(r.bestPosition)||r.bestPosition<1||r.bestPosition>4)return null;
 return {bestTime:r.bestTime,bestCoins:r.bestCoins,bestPosition:r.bestPosition};
}
export function mergeRecords(a,b){
 a=normalizeRecord(a);b=normalizeRecord(b);
 if(!a)return b;if(!b)return a;
 return {bestTime:Math.min(a.bestTime,b.bestTime),bestCoins:Math.max(a.bestCoins,b.bestCoins),bestPosition:Math.min(a.bestPosition,b.bestPosition)};
}
export function completedRecord(s){return s.status==='won'?normalizeRecord({bestTime:s.elapsed,bestCoins:s.coins,bestPosition:s.position}):null;}
