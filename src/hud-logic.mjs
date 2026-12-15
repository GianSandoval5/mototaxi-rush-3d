export function courseProgress(distance){
 const d=Number.isFinite(distance)?Math.max(0,Math.min(1200,distance)):0;
 return {distance:d,percent:d/12,remaining:Math.ceil(1200-d),zone:d<400?0:d<800?1:2};
}
export function positionTrend(previous,current){return current<previous?'up':current>previous?'down':'same';}
export function courseNotice(previous,current){
 const a=courseProgress(previous),b=courseProgress(current);
 if(b.distance<a.distance)return '';
 if(a.remaining>200&&b.remaining<=200&&b.remaining>0)return '¡Últimos 200 metros!';
 if(b.zone!==a.zone)return b.zone===1?'Entrando al Centro de Sechura':'Camino a la costa';
 return '';
}
export function mapMarkers(state){
 const all=[{id:'player',distance:state.distance,x:state.x},...state.rivals.map((r,i)=>({id:'rival-'+i,distance:r.distance,x:r.x}))];
 return all.map(p=>({id:p.id,y:92-courseProgress(p.distance).percent*.84,x:50+Math.max(-4.8,Math.min(4.8,Number.isFinite(p.x)?p.x:0))*5}));
}
