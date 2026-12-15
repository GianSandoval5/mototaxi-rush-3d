import {courseProgress,positionTrend,courseNotice,mapMarkers} from './hud-logic.mjs?v=0.7.0';
export function createRaceHud(){
 const $=id=>document.getElementById(id),rank=$('rank-card'),notice=$('zone-notice'),trend=$('rank-trend');
 const markers=['player','rival-0','rival-1','rival-2'].map(id=>$('map-'+id));
 let previousPosition=1,previousDistance=0,trendUntil=0,noticeUntil=0,lastPaint=-Infinity;
 function reset(){previousPosition=1;previousDistance=0;trendUntil=0;noticeUntil=0;lastPaint=-Infinity;trend.textContent='';notice.classList.remove('visible');}
 function update(s){
   const elapsed=s.elapsed,p=courseProgress(s.distance);
   if(s.distance<previousDistance||elapsed<lastPaint)reset();
   const direction=positionTrend(previousPosition,s.position);
   if(direction!=='same'){trend.textContent=direction==='up'?'↑ SUBIENDO':'↓ BAJANDO';trend.dataset.direction=direction;trendUntil=elapsed+2.5;}
   if(elapsed>=trendUntil)trend.textContent='';
   const message=courseNotice(previousDistance,s.distance);
   if(message){notice.textContent=message;notice.classList.add('visible');noticeUntil=elapsed+3;}
   if(elapsed>=noticeUntil)notice.classList.remove('visible');
   previousPosition=s.position;previousDistance=s.distance;
   rank.dataset.rank=String(s.position);$('position').textContent=s.position;
   $('remaining').textContent=p.remaining+' m';
   $('route-fill').style.width=p.percent+'%';
   if(elapsed-lastPaint<.08&&s.status==='playing')return;
   lastPaint=elapsed;
   for(const [i,m] of mapMarkers(s).entries()){markers[i].setAttribute('cx',String(m.x));markers[i].setAttribute('cy',String(m.y));}
   $('map-zone').textContent=['BARRIO','CENTRO','COSTA'][p.zone];
 }
 return {reset,update};
}
