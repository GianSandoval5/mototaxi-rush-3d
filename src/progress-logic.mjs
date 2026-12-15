export function normalizeActivity(a){
 if(!a||!['sechura','paita','catacaos'].includes(a.circuit))return null;
 if(a.kind==='race'&&Number.isInteger(a.position)&&a.position>=1&&a.position<=4&&Number.isInteger(a.coins)&&a.coins>=0&&a.coins<=200&&a.delivered===0&&a.fares===0)return {kind:a.kind,circuit:a.circuit,position:a.position,coins:a.coins,delivered:0,fares:0};
 if(a.kind==='shift'&&a.position===0&&a.coins===0&&Number.isInteger(a.delivered)&&({1:[4,5,6],2:[9,10,11],3:[15]}[a.delivered]||[]).includes(a.fares))return {kind:a.kind,circuit:a.circuit,position:0,coins:0,delivered:a.delivered,fares:a.fares};
 return null;
}
export function activityFromState(s,shift){if(s.mode==='race'&&s.status==='won')return normalizeActivity({kind:'race',circuit:s.circuit,position:s.position,coins:s.coins,delivered:0,fares:0});if(s.mode==='passengers'&&['won','lost'].includes(s.status)&&shift)return normalizeActivity({kind:'shift',circuit:s.circuit,position:0,coins:0,...shift});return null;}
export function summarizeActivities(entries){
 let xp=0,races=0,wins=0,rides=0,fares=0,coins=0;const circuits=new Set(),seen=new Set();
 for(const [id,raw] of entries){if(seen.has(id))continue;const a=normalizeActivity(raw);if(!a)continue;seen.add(id);
 if(a.kind==='race'){races++;wins+=Number(a.position===1);coins+=a.coins;circuits.add(a.circuit);xp+=50+(a.position===1?50:0)+Math.floor(a.coins/5);}else{rides+=a.delivered;fares+=a.fares;xp+=a.delivered*25;}}
 const badges=[['Primera carrera',races>=1],['Rey de la pista',wins>=1],['Viajero del norte',circuits.size===3],['Primer pasajero',rides>=1],['Taxista experto',rides>=10],['Coleccionista',coins>=500],['Veterano',xp>=1000]];
 const level=1+Math.floor(xp/250);
 return {xp,level,next:250-xp%250,races,wins,rides,fares,coins,badges};
}
