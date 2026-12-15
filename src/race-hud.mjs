import {currentStop} from './passengers.mjs?v=0.19.0';
import {getCircuit} from './circuits.mjs?v=0.19.0';
import {createCourse} from './course.mjs?v=0.19.0';
import {courseProgress,positionTrend,courseNotice,mapMarkers} from './hud-logic.mjs?v=0.19.0';
export function createRaceHud(){
 const $=id=>document.getElementById(id),rank=$('rank-card'),notice=$('zone-notice'),trend=$('rank-trend');
 const markers=['player','rival-0','rival-1','rival-2'].map(id=>$('map-'+id));
 let track=getCircuit('sechura'),course=createCourse(),curved=false;
 function setCircuit(id){track=getCircuit(id);course=createCourse(track.bendScale);setCurved(curved);document.querySelectorAll('.route-labels span').forEach((el,i)=>el.textContent=track.short[i]);}
 function setCurved(value){curved=value;const road=$('map-road'),center=$('map-center');const d=curved?Array.from({length:121},(_,i)=>{const p=course.map(i*10);return (i?'L':'M')+p.x.toFixed(2)+' '+p.y.toFixed(2);}).join(' '):'M50 92 L50 8';road.setAttribute('d',d);center.setAttribute('d',d);road.setAttribute('stroke-width',curved?'10':'48');$('map-dividers').style.display=curved?'none':'';const finish=curved?course.map(1200):{x:50,y:8};$('map-finish').setAttribute('d','M'+(finish.x-5)+' '+finish.y+' h10');lastPaint=-Infinity;}
 let previousPosition=1,previousDistance=0,trendUntil=0,noticeUntil=0,lastPaint=-Infinity;
 function reset(){previousPosition=1;previousDistance=0;trendUntil=0;noticeUntil=0;lastPaint=-Infinity;trend.textContent='';notice.classList.remove('visible');}
 function update(s){
   const elapsed=s.elapsed,p=courseProgress(s.distance);const working=s.mode==='passengers';rank.hidden=working;for(let i=1;i<markers.length;i++)markers[i].style.display=working||i>s.rivals.length?'none':'';
   const stop=currentStop(s.jobs||[]),dot=$('map-stop');dot.style.display=working&&stop?'':'none';if(working&&stop){const pt=curved?course.map(stop.distance,stop.lane):{x:50+stop.lane*5,y:92-courseProgress(stop.distance).percent*.84};dot.setAttribute('cx',pt.x);dot.setAttribute('cy',pt.y);}
   if(s.distance<previousDistance||elapsed<lastPaint)reset();
   const direction=positionTrend(previousPosition,s.position);
   if(direction!=='same'){trend.textContent=direction==='up'?'↑ SUBIENDO':'↓ BAJANDO';trend.dataset.direction=direction;trendUntil=elapsed+2.5;}
   if(elapsed>=trendUntil)trend.textContent='';
   const oldZone=courseProgress(previousDistance).zone;let message=courseNotice(previousDistance,s.distance);if(track.id!=='sechura'&&p.zone!==oldZone&&s.distance>=previousDistance)message='Entrando a '+track.zones[p.zone];
   if(message){notice.textContent=message;notice.classList.add('visible');noticeUntil=elapsed+3;}
   if(elapsed>=noticeUntil)notice.classList.remove('visible');
   previousPosition=s.position;previousDistance=s.distance;
   rank.dataset.rank=String(s.position);$('position').textContent=s.position;
   $('remaining').textContent=p.remaining+' m';
   $('route-fill').style.width=p.percent+'%';
   if(elapsed-lastPaint<.08&&s.status==='playing')return;
   lastPaint=elapsed;
   const positions=curved?[{distance:s.distance,x:s.x},...s.rivals].map(r=>course.map(r.distance,r.x)):mapMarkers(s);
   for(const [i,m] of positions.entries()){markers[i].setAttribute('cx',String(m.x));markers[i].setAttribute('cy',String(m.y));}
   $('map-zone').textContent=track.short[p.zone].toUpperCase();
 }
 return {reset,update,setCurved,setCircuit};
}
