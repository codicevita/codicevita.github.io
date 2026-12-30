(function(){
  var BADGE='../assets/img/badge.jpg';
  var $=function(i){ return document.getElementById(i); }, all=function(q){ return [].slice.call(document.querySelectorAll(q)); };
  var L=window.PAGE, kind='link', color='#12293D', shape='round', centre='heart', pic=null, problem='', cv=$('cv'), c=cv.getContext('2d');
  var badge=new Image(); badge.onload=function(){ draw(); }; badge.src=BADGE;
  qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8'];

  /* What goes in the code */
  function esc(s){ return s.replace(/([\\;,:"])/g,'\\$1'); }
  function vesc(s){ return s.replace(/([\\;,])/g,'\\$1').replace(/\r?\n/g,'\\n'); }
  function content(){
    var v=function(i){ return $(i).value.trim(); }, s;
    if(kind==='link'){ s=v('url'); return !s ? '' : /^[a-z][a-z0-9+.-]*:\/\/|^(mailto|tel|sms|geo):/i.test(s) ? s : 'https://'+s; }
    if(kind==='wifi'){ s=$('ssid').value; if(!s.trim()) return '';
      return $('open').checked||!$('pass').value ? 'WIFI:T:nopass;S:'+esc(s)+';;' : 'WIFI:T:WPA;S:'+esc(s)+';P:'+esc($('pass').value)+';;'; }
    if(kind==='contact'){ if(!v('name')||!(v('tel')||v('mail'))) return '';
      return 'BEGIN:VCARD\r\nVERSION:3.0\r\nN:'+vesc(v('name'))+';;;;\r\nFN:'+vesc(v('name'))+(v('tel')?'\r\nTEL:'+vesc(v('tel')):'')+(v('mail')?'\r\nEMAIL:'+vesc(v('mail')):'')+'\r\nEND:VCARD'; }
    return v('msg');
  }
  function home(){ return L.home; }
  function code(text){ var q=qrcode(0, centre==='none'?'Q':'H'); q.addData(text,'Byte'); q.make(); return q; }
  function light(h){ var a=[1,3,5].map(function(i){ var x=parseInt(h.substr(i,2),16)/255; return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4); });
    return 1.05/(.2126*a[0]+.7152*a[1]+.0722*a[2]+.05); }
  function middle(){ return centre==='heart' ? badge : centre==='pic' ? pic : null; }

  /* One plan of the drawing, used for the preview, the PNG and the SVG */
  function plan(q){
    var n=q.getModuleCount(), quiet=4, u=n+quiet*2, cap=$('cap').value.trim(), m=middle(), r=m?n*.115:0, mid=u/2, p={u:u,h:u+(cap?u*.13:0),cap:cap,cells:[],eyes:[[quiet,quiet],[quiet+n-7,quiet],[quiet,quiet+n-7]],m:m,r:r,mid:mid}, on={}, x,y;
    for(y=0;y<n;y++) for(x=0;x<n;x++){
      if(!q.isDark(y,x)) continue;
      if((x<7&&y<7)||(x>=n-7&&y<7)||(x<7&&y>=n-7)) continue;
      if(m && Math.hypot(x+quiet+.5-mid,y+quiet+.5-mid)<r+.9) continue;
      p.cells.push([x+quiet,y+quiet]); on[(x+quiet)+','+(y+quiet)]=1;
    }
    /* round only the corners that touch nothing, so neighbours stay joined */
    p.cells.forEach(function(a){ var X=a[0],Y=a[1],N=on[X+','+(Y-1)],S=on[X+','+(Y+1)],E=on[(X+1)+','+Y],O=on[(X-1)+','+Y]; a[2]=[N||O?0:.5,N||E?0:.5,S||E?0:.5,S||O?0:.5]; });
    return p;
  }
  function rr(g,x,y,w,r){ g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+w,r); g.arcTo(x+w,y+w,x,y+w,r); g.arcTo(x,y+w,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }
  function fit(img){ var w=img.naturalWidth||img.width,h=img.naturalHeight||img.height,s=Math.min(w,h); return [(w-s)/2,(h-s)/2,s]; }
  function capSize(p,px){ c.font='600 100px Montserrat,"Noto Sans CJK TC","PingFang TC","Hiragino Sans","Microsoft JhengHei",Arial,sans-serif'; return Math.min(p.u*.075,(p.u-8)/(c.measureText(p.cap).width/100))*px; }
  function paint(el,p,px){
    el.width=Math.round(p.u*px); el.height=Math.round(p.h*px);
    var g=el.getContext('2d'), R=shape==='round'; g.fillStyle='#fff'; g.fillRect(0,0,el.width,el.height);
    g.fillStyle=color; g.beginPath();
    p.cells.forEach(function(a){ var x=a[0]*px,y=a[1]*px; if(R){ var k=a[2],e=x+px,f=y+px; g.moveTo(x+k[0]*px,y); g.lineTo(e-k[1]*px,y); g.arcTo(e,y,e,y+px/2,k[1]*px); g.lineTo(e,f-k[2]*px); g.arcTo(e,f,x+px/2,f,k[2]*px); g.lineTo(x+k[3]*px,f); g.arcTo(x,f,x,y+px/2,k[3]*px); g.lineTo(x,y+k[0]*px); g.arcTo(x,y,x+px/2,y,k[0]*px); g.closePath(); } else g.rect(x,y,px,px); }); g.fill();
    p.eyes.forEach(function(e){ var x=e[0]*px,y=e[1]*px;
      g.beginPath(); rr(g,x,y,7*px,R?.7*px:0); rr(g,x+px,y+px,5*px,R?.35*px:0); g.fill('evenodd');
      g.beginPath(); rr(g,x+2*px,y+2*px,3*px,R?.35*px:0); g.fill(); });
    if(p.m){ var f=fit(p.m), r=p.r*px, o=p.mid*px; g.save(); g.beginPath(); g.arc(o,o,r,0,7); g.clip(); g.imageSmoothingQuality='high'; g.drawImage(p.m,f[0],f[1],f[2],f[2],o-r,o-r,2*r,2*r); g.restore(); }
    if(p.cap){ var s=capSize(p,px); g=el.getContext('2d'); g.font='600 '+s+'px Montserrat,"Noto Sans CJK TC","PingFang TC","Hiragino Sans","Microsoft JhengHei",Arial,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=color; g.fillText(p.cap,p.mid*px,(p.u+p.u*.13*.28)*px); }
  }
  function svg(p){
    var R=shape==='round', n=function(v){ return +v.toFixed(3); }, d='', o='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 '+n(p.u)+' '+n(p.h)+'" width="1200" height="'+n(1200*p.h/p.u)+'"><rect width="100%" height="100%" fill="#fff"/><g fill="'+color+'">';
    p.cells.forEach(function(a){ var k=a[2]; d+= R ? 'M'+(a[0]+k[0])+' '+a[1]+'H'+(a[0]+1-k[1])+(k[1]?'a.5.5 0 0 1 .5.5':'')+'V'+(a[1]+1-k[2])+(k[2]?'a.5.5 0 0 1-.5.5':'')+'H'+(a[0]+k[3])+(k[3]?'a.5.5 0 0 1-.5-.5':'')+'V'+(a[1]+k[0])+(k[0]?'a.5.5 0 0 1 .5-.5':'')+'z' : 'M'+a[0]+' '+a[1]+'h1v1h-1z'; });
    o+='<path d="'+d+'"/></g>';
    p.eyes.forEach(function(e){ o+='<rect x="'+(e[0]+.5)+'" y="'+(e[1]+.5)+'" width="6" height="6" rx="'+(R?0.5249999999999999:0)+'" fill="none" stroke="'+color+'"/><rect x="'+(e[0]+2)+'" y="'+(e[1]+2)+'" width="3" height="3" rx="'+(R?.35:0)+'" fill="'+color+'"/>'; });
    if(p.m){ var t=document.createElement('canvas'), f=fit(p.m), a=p.mid-p.r; t.width=t.height=Math.min(600,Math.round(f[2])||260); var g=t.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,t.width,t.width); g.drawImage(p.m,f[0],f[1],f[2],f[2],0,0,t.width,t.width);
      var h=t.toDataURL('image/jpeg',.92); o+='<clipPath id="m"><circle cx="'+p.mid+'" cy="'+p.mid+'" r="'+n(p.r)+'"/></clipPath><image clip-path="url(#m)" x="'+n(a)+'" y="'+n(a)+'" width="'+n(2*p.r)+'" height="'+n(2*p.r)+'" href="'+h+'" xlink:href="'+h+'"/>'; }
    if(p.cap) o+='<text x="'+p.mid+'" y="'+n(p.u+p.u*.0364)+'" dy=".35em" text-anchor="middle" font-family="Montserrat,Arial,sans-serif" font-weight="600" font-size="'+n(capSize(p,1)*.94)+'" fill="'+color+'">'+p.cap.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</text>';
    return o+'</svg>';
  }

  var now=null;
  function draw(){
    var text=content(), warn='', q;
    try{ q=code(text||home()); }catch(e){ q=null; warn=L.long; }
    if(q){ now=plan(q); paint(cv,now,Math.max(6,Math.round(1100/now.u))); }
    if(!warn && problem) warn=L[problem];
    if(!warn && light(color)<4.5) warn=L.pale;
    var s=warn || (text ? L.ready : L.ex);
    if($('state').textContent!==s) $('state').textContent=s;
    $('state').classList.toggle('warn',!!warn);
    $('png').disabled=$('svg').disabled=!text||!q;
  }
  function save(blob,name){ var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(a.href); },5000); }
  $('png').onclick=function(){ var e=document.createElement('canvas'); paint(e,now,Math.ceil(2000/now.u)); e.toBlob(function(b){ save(b,'qr-code.png'); },'image/png'); };
  $('svg').onclick=function(){ save(new Blob([svg(now)],{type:'image/svg+xml'}),'qr-code.svg'); };

  function press(box,v){ [].forEach.call($(box).querySelectorAll('button'),function(b){ b.setAttribute('aria-pressed',b.getAttribute('data-v')===v); }); }
  function choose(box,fn){ $(box).addEventListener('click',function(e){ var b=e.target.closest('button'); if(b) fn(b.getAttribute('data-v')); }); }
  choose('kinds',function(v){ kind=v; press('kinds',v); all('[data-kind]').forEach(function(d){ d.hidden=d.getAttribute('data-kind')!==v; }); draw(); });
  choose('colors',function(v){ color=v; press('colors',v); $('color').parentNode.classList.remove('on'); draw(); });
  $('color').addEventListener('input',function(){ color=this.value; press('colors',''); this.parentNode.classList.add('on'); draw(); });
  choose('shapes',function(v){ shape=v; press('shapes',v); draw(); });
  choose('centres',function(v){ if(v==='pic'){ $('file').click(); return; } centre=v; problem=''; press('centres',v); draw(); });
  $('file').addEventListener('change',function(){
    var f=this.files[0]; this.value=''; if(!f) return;
    var i=new Image(), u=URL.createObjectURL(f);
    i.onload=function(){
      var a=fit(i), t=document.createElement('canvas'); t.width=t.height=600; var g=t.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,600,600); g.drawImage(i,a[0],a[1],a[2],a[2],0,0,600,600);
      URL.revokeObjectURL(u); pic=t; centre='pic'; problem=''; press('centres','pic'); draw(); };
    i.onerror=function(){ URL.revokeObjectURL(u); problem='badpic'; draw(); };
    i.src=u;
  });
  all('.tool input:not([type=file]):not([type=color]),.tool textarea').forEach(function(e){ e.addEventListener('input',draw); });
  $('open').addEventListener('change',function(){ $('passbox').hidden=this.checked; draw(); });

  draw();
  if(document.fonts&&document.fonts.load) document.fonts.load('600 20px Montserrat').then(draw);
})();
