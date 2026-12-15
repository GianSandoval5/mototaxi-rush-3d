export const INPUTS=["gas","brake","left","right","nitro"],MAX_TICKS=18000,REPLAY_VERSION="race-v1";
export function encodeInput(keys){let m=0;for(let i=0;i<INPUTS.length;i++)if(keys.has(INPUTS[i]))m|=1<<i;return m.toString(32);}
export function decodeInput(char){if(typeof char!=='string'||!/^[0-9a-v]$/.test(char))throw Error('Entrada inválida');const m=parseInt(char,32);return new Set(INPUTS.filter((_,i)=>m&(1<<i)));}
export function validReplay(value){return !!value&&value.version===REPLAY_VERSION&&['sechura','paita','catacaos'].includes(value.circuit)&&typeof value.trace==='string'&&value.trace.length>=2250&&value.trace.length<=MAX_TICKS&&/^[0-9a-v]+$/.test(value.trace);}
export function verifyReplay(value,makeRace){
 if(!validReplay(value))return {ok:false,reason:'invalid-format'};
 const race=makeRace();race.reset(value.circuit,'race');
 for(let i=0;i<value.trace.length;i++){
  if(race.state.status!=='playing')return {ok:false,reason:'trailing-input'};
  race.step(1/60,decodeInput(value.trace[i]));
 }
 const s=race.state;
 if(s.status!=='won'||s.distance!==1200)return {ok:false,reason:'incomplete-race'};
 return {ok:true,ticks:value.trace.length,time:value.trace.length/60,coins:s.coins,position:s.position,health:s.health};
}
