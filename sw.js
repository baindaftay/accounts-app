var V='bdk-v3';
var SHELL=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(SHELL);}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
function ours(u){
  if(u.origin===location.origin)return true;
  if(u.hostname==='www.gstatic.com'&&u.pathname.indexOf('/firebasejs/')===0)return true;
  return u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com';
}
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET')return;
  var u=new URL(r.url);if(!ours(u))return;
  if(r.mode==='navigate'){e.respondWith(caches.open(V).then(function(c){return c.match(r,{ignoreSearch:true}).then(function(hit){
    var net=fetch(r).then(function(res){if(res&&res.ok)c.put(r,res.clone());return res;}).catch(function(){return hit||c.match('index.html');});
    if(hit){e.waitUntil(net.catch(function(){}));return hit;}
    return net;});}));return;}
  e.respondWith(caches.open(V).then(function(c){
    return c.match(r,{ignoreSearch:r.mode==='navigate'}).then(function(hit){
      var net=fetch(r).then(function(res){if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res;}).catch(function(){return hit||(r.mode==='navigate'?c.match('index.html'):undefined);});
      return hit||net;
    });
  }));
});
