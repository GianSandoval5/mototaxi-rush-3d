export function createAudio(){
  let ctx,engine,filter,volume,master,muted=false;
  function unlock(){
    if(!ctx){
      const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
      ctx=new C();master=ctx.createGain();master.gain.value=muted?0:.32;master.connect(ctx.destination);
      engine=ctx.createOscillator();engine.type='triangle';engine.frequency.value=48;
      filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=160;
      volume=ctx.createGain();volume.gain.value=0;engine.connect(filter);filter.connect(volume);volume.connect(master);engine.start();
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }
  function update(speed,gas,active){
    if(!ctx)return;const now=ctx.currentTime;
    engine.frequency.setTargetAtTime(44+speed*5.2,now,.07);
    filter.frequency.setTargetAtTime(130+speed*24,now,.08);
    volume.gain.setTargetAtTime(active?(gas?.15:.055):0,now,.07);
  }
  function effect(kind){
    if(!ctx||muted)return;
    const now=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();
    o.type=kind==='collision'?'sawtooth':'sine';
    o.frequency.setValueAtTime(kind==='collision'?120:620,now);
    o.frequency.exponentialRampToValueAtTime(kind==='collision'?38:1200,now+.14);
    g.gain.setValueAtTime(.15,now);g.gain.exponentialRampToValueAtTime(.001,now+.20);
    o.connect(g);g.connect(master);o.start(now);o.stop(now+.22);
    o.onended=()=>{o.disconnect();g.disconnect();};
  }
  function toggle(){muted=!muted;if(master)master.gain.setTargetAtTime(muted?0:.32,ctx.currentTime,.04);return muted;}
  return {unlock,update,effect,toggle};
}
