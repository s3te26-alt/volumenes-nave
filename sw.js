/* Volúmenes nave - uso sin conexión. Sube la versión (V) si cambias archivos de tess/ o lib/. */
var V='vol-v4';
var FILES=['./','index.html','lib/jspdf.umd.min.js','lib/zxing.min.js','tess/tesseract.min.js','tess/worker.min.js','tess/tesseract-core-simd-lstm.wasm.js','tess/tesseract-core-lstm.wasm.js','tess/eng.traineddata.gz'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(FILES);}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){
  var r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  var u=new URL(r.url);
  var app=r.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname)||/index\.html$/.test(u.pathname);
  if(app){
    // la app: primero red (así se actualiza sola), y si no hay conexión, la copia guardada
    e.respondWith(fetch(new Request(r.url,{cache:'no-store',credentials:'same-origin'})).then(function(res){var cp=res.clone();caches.open(V).then(function(c){c.put('index.html',cp);});return res;}).catch(function(){return caches.match('index.html');}));
  }else{
    e.respondWith(caches.match(r,{ignoreSearch:true}).then(function(m){return m||fetch(r);}));
  }
});
