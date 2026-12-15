import {createJobs,currentStop,advanceJobs,shiftResult} from './passengers.mjs?v=0.13.0';
import {getCircuit} from './circuits.mjs?v=0.13.0';
import {createRivals,advanceRivals,racePosition} from './race-features.mjs?v=0.13.0';
export function createRace() {
  const finish=1200, lanes=[-3.6,0,3.6], clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  const s={}; 
  function reset(circuit='sechura',mode='race'){
    const track=getCircuit(circuit);
    let seed=track.seed;const rng=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
    Object.assign(s,{distance:0,x:0,speed:0,health:100,coins:0,nitro:100,inv:0,status:'playing',traffic:[],tokens:[],rivals:['passengers','multiplayer'].includes(mode)?[]:createRivals(),jobs:mode==='passengers'?createJobs():[],elapsed:0,position:1,circuit:track.id,mode});
    for(let i=0;i<36;i++)s.traffic.push({z:48+i*37+rng()*12,x:lanes[Math.floor(rng()*3)],v:5+rng()*8,moto:i%3===0,color:i%4,hit:false});
    for(let i=0;i<(mode==='passengers'?0:40);i++)s.tokens.push({z:26+i*30,x:lanes[Math.floor(rng()*3)],taken:false});
  }
  function step(dt,keys=new Set()){
    if(s.status!=='playing'||!Number.isFinite(dt)||dt<=0)return [];
    dt=Math.min(dt,.04);s.elapsed+=dt;if(s.mode!=='multiplayer')advanceRivals(s.rivals,dt,s.elapsed);
    const events=[],brake=keys.has('brake'),boost=!brake&&keys.has('nitro')&&s.nitro>1&&s.speed>4;
    s.speed=clamp(s.speed+dt*(brake?-22:keys.has('gas')||boost?11:-3.8),0,boost?32:21);
    s.nitro=clamp(s.nitro+dt*(boost?-25:5),0,100);
    const dir=Number(keys.has('right'))-Number(keys.has('left'));
    s.x=clamp(s.x+dir*dt*(2.5+s.speed*.15)*(s.speed>0?1:0),-4.8,4.8);
    s.distance=Math.min(finish,s.distance+s.speed*dt);s.inv=Math.max(0,s.inv-dt);
    for(const t of s.traffic){
      t.z+=t.v*dt;if(t.hit||s.inv>0)continue;
      if(Math.abs(t.z-s.distance)<1.8&&Math.abs(t.x-s.x)<1.55){s.health=Math.max(0,s.health-25);s.speed*=.45;s.inv=1.6;t.hit=true;events.push('collision');}
    }
    for(const t of s.tokens){if(!t.taken&&Math.abs(t.z-s.distance)<1.8&&Math.abs(t.x-s.x)<1.2){t.taken=true;s.coins+=5;events.push('coin');}}
    if(s.mode==='passengers'){events.push(...advanceJobs(s.jobs,s.distance,s.x,s.speed));s.coins=shiftResult(s.jobs).fares;}
    if(s.health<=0)s.status='lost';else if(s.distance>=finish)s.status='won';
    if(s.mode!=='multiplayer')s.position=racePosition(s.rivals,s.distance,s.status==='won'?s.elapsed:null);
    return events;
  }
  reset();return {state:s,reset,step};
}
