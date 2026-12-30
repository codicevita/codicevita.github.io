/* Language memory, anonymous totals, people online. No cookies, no personal data. */
(function(){
  var C=window.CV||{}, api=(C.api||'').replace(/\/+$/,''), root=document.documentElement;
  var lang=root.getAttribute('data-k'), page=root.getAttribute('data-page');
  function send(e){
    if(!api) return;
    var b=JSON.stringify({l:lang,p:page,e:e});
    try{ if(navigator.sendBeacon && navigator.sendBeacon(api,b)) return; fetch(api,{method:'POST',body:b,keepalive:true,credentials:'omit'}); }catch(x){}
  }
  window.CVcount=send;
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('[data-c]'); if(!a) return;
    send('click:'+a.getAttribute('data-c'));
    var k=a.getAttribute('data-go'); if(k) try{ localStorage.setItem('lang',k); }catch(x){}
  });
  send('view');
  var from=(/[?&]utm_campaign=([^&#]*)/.exec(location.search)||[])[1];
  if(from){
    try{ from=decodeURIComponent(from); }catch(x){}
    from=from.toLowerCase().replace(/[^a-z0-9_-]/g,'').slice(0,30); if(from) send('from:'+from);
    try{ history.replaceState(null,'',location.pathname+location.hash); }catch(x){}
  }
  var box=document.getElementById('now');
  if(api && box && window.crypto && crypto.getRandomValues){
    /* a random number that lives only while this page is open */
    var id=[].map.call(crypto.getRandomValues(new Uint8Array(8)),function(n){ return (n+256).toString(16).slice(1); }).join('');
    var beat=function(){
      if(document.hidden) return;
      fetch(api,{method:'POST',body:JSON.stringify({on:id}),credentials:'omit'}).then(function(r){ return r.json(); }).then(function(d){
        box.hidden=!(d.n>=(C.minOnline||2)); box.textContent=box.getAttribute('data-s').replace('{n}',d.n);
      }).catch(function(){ box.hidden=true; });
    };
    beat(); setInterval(beat,60000); document.addEventListener('visibilitychange',beat);
  }
})();
