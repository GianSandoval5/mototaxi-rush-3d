export function createActionState(){
  const sources=new Map(),keys=new Set();
  function refresh(){
    keys.clear();let direction;
    for(const action of sources.values()){
      if(action==='left'||action==='right')direction=action;else keys.add(action);
    }
    if(direction)keys.add(direction);
  }
  function set(id,action){if(sources.get(id)===action)return;sources.delete(id);sources.set(id,action);refresh();}
  function release(id){sources.delete(id);refresh();}
  function sync(prefix,entries){
    const live=new Map(entries);
    for(const id of sources.keys())if(id.startsWith(prefix)&&!live.has(id))sources.delete(id);
    for(const [id,action] of live)if(sources.get(id)!==action){sources.delete(id);sources.set(id,action);}
    refresh();
  }
  function clear(){sources.clear();refresh();}
  return {keys,set,release,sync,clear};
}
