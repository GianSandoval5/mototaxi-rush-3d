export function createPwa(canReload){
 const $=id=>document.getElementById(id),status=$('pwa-status'),install=$('pwa-install'),update=$('pwa-update');
 let prompt=null,registration=null,applying=false;
 function standalone(){return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;}
 function refresh(){if(standalone()){install.hidden=true;status.textContent='Aplicación instalada'+(navigator.onLine?'':' · sin conexión');return;}install.hidden=false;install.textContent=prompt?'Instalar aplicación':'Cómo instalar';status.textContent=navigator.onLine?'Con conexión':'Sin conexión · juega en modo local';}
 window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();prompt=event;refresh();});
 window.addEventListener('appinstalled',()=>{prompt=null;refresh();});
 window.addEventListener('online',refresh);window.addEventListener('offline',refresh);
 install.onclick=async()=>{if(prompt){const p=prompt;prompt=null;try{await p.prompt();await p.userChoice;}catch{}refresh();}else{$('pwa-help').hidden=!$('pwa-help').hidden;}};
 function waiting(){update.hidden=!registration?.waiting;}
 update.onclick=()=>{if(!registration?.waiting)return;if(!canReload()){$('pwa-offline').textContent='Vuelve al menú antes de actualizar.';return;}applying=true;registration.waiting.postMessage({type:'APPLY_UPDATE'});};
 refresh();
 if(!('serviceWorker' in navigator)){ $('pwa-offline').textContent='Este navegador no ofrece caché offline.';return; }
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(applying)location.reload();});
 navigator.serviceWorker.register(new URL('../sw.js',import.meta.url),{updateViaCache:'none'}).then(reg=>{
   registration=reg;waiting();
   reg.addEventListener('updatefound',()=>{const worker=reg.installing;worker?.addEventListener('statechange',()=>{waiting();if(worker.state==='redundant'&&!reg.active)$('pwa-offline').textContent='No se pudo preparar la caché offline.';});});
   return navigator.serviceWorker.ready;
 }).then(()=>{$('pwa-offline').textContent='Caché local preparada. El motor WebGL de respaldo funciona sin CDN.';}).catch(()=>{$('pwa-offline').textContent='No se pudo preparar la caché offline.';});
}
