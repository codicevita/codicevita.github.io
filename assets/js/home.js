(function(){
  var L=window.PAGE;
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* The book: drag sideways to turn it, up or down to tilt it a little; it straightens when released */
  var view=document.getElementById('view'), book=document.getElementById('book'), turn=document.getElementById('turn');
  var angle=30, target=30, tilt=3, lean=3, held=false, lastX=0, lastY=0, moving=false;
  function paint(){ book.style.transform='rotateX('+tilt.toFixed(2)+'deg) rotateY('+angle.toFixed(2)+'deg)'; }
  function showsBack(){ return Math.cos(target*Math.PI/180)<0; }
  function label(){ turn.textContent = showsBack() ? L.front : L.turn; }
  function glide(){
    angle+=(target-angle)*(calm?1:.1); tilt+=(lean-tilt)*(calm?1:.1);
    if(Math.abs(target-angle)<.05 && Math.abs(lean-tilt)<.05){ angle=target; tilt=lean; moving=false; paint(); return; }
    paint(); requestAnimationFrame(glide);
  }
  function go(){ if(!moving){ moving=true; requestAnimationFrame(glide); } }
  view.addEventListener('pointerdown',function(e){ held=true; lastX=e.clientX; lastY=e.clientY; view.setPointerCapture(e.pointerId); });
  view.addEventListener('pointermove',function(e){ if(!held) return; target+=(e.clientX-lastX)*.6; lean=Math.max(-22,Math.min(22,lean-(e.clientY-lastY)*.35)); lastX=e.clientX; lastY=e.clientY; label(); go(); });
  ['pointerup','pointercancel'].forEach(function(n){ view.addEventListener(n,function(){ held=false; lean=3; go(); }); });
  turn.addEventListener('click',function(){
    var base=Math.round((target-(showsBack()?180:0))/360)*360;
    target = showsBack() ? base+390 : base+168; label(); go();
  });

  /* The strands: two rhythms that lock into a double helix */
  var cv=document.getElementById('strands'), c=cv.getContext('2d'), step=document.getElementById('step'), say=document.getElementById('say');
  var W=0,H=0, sync=0, want=0, t=0, prev=0, visible=false, running=false;
  function size(){
    var r=Math.min(devicePixelRatio||1,2); W=cv.clientWidth; H=cv.clientHeight;
    cv.width=W*r; cv.height=H*r; c.setTransform(r,0,0,r,0,0); draw();
  }
  function a(x){ return x*Math.PI*2/Math.min(300,W/1.7)-t; }
  function world(x){
    var o=1-sync, p=a(x)+Math.PI+o*(x*.021+2.2*Math.sin(t*.8));
    return {p:p, y:Math.sin(p)*(1-.35*o)+o*(.33*Math.sin(x*.083+t*3)+.2*Math.sin(x*.19-t*4))};
  }
  function strand(col,f,front){
    var A=H*.36, dx=4, i, q, n, z;
    c.strokeStyle=col; c.lineCap='butt';
    for(i=-8;i<W+8;i+=dx){
      q=f(i); z=Math.cos(q.p);
      if((z>0)!==front) continue;
      n=f(i+dx);
      c.beginPath(); c.moveTo(i,H/2+q.y*A); c.lineTo(i+dx,H/2+n.y*A);
      c.globalAlpha=.13; c.lineWidth=18+4*z; c.stroke();
      c.globalAlpha=.62+.38*(z+1)/2; c.lineWidth=4.5+2.2*z; c.stroke();
    }
  }
  function body(x){ var p=a(x); return {p:p,y:Math.sin(p)}; }
  function draw(){
    var A=H*.36, x, y1, y2, m, k=Math.max(0,(sync-.55)/.45);
    c.clearRect(0,0,W,H);
    strand('#7FE3E0',body,false); strand('#FF8A50',world,false);
    if(k>0){
      c.lineWidth=3; c.lineCap='round';
      for(x=10;x<W;x+=22){
        y1=H/2+body(x).y*A; y2=H/2+world(x).y*A; m=(y1+y2)/2;
        if(Math.abs(y1-y2)<26) continue;
        c.globalAlpha=.75*k;
        c.strokeStyle='#7FE3E0'; c.beginPath(); c.moveTo(x,y1); c.lineTo(x,y1+(m-y1)*k*.94); c.stroke();
        c.strokeStyle='#FF8A50'; c.beginPath(); c.moveTo(x,y2); c.lineTo(x,y2+(m-y2)*k*.94); c.stroke();
      }
    }
    strand('#7FE3E0',body,true); strand('#FF8A50',world,true);
    c.globalAlpha=1;
  }
  function tick(now){
    var d=Math.min(.05,(now-prev)/1000); prev=now;
    if(!calm) t+=d*.9;
    sync+=(want-sync)*Math.min(1,d*7);
    if(Math.abs(want-sync)<.002) sync=want;
    draw();
    if(visible && (!calm || sync!==want)) requestAnimationFrame(tick); else running=false;
  }
  function run(){ if(!running && visible){ running=true; prev=performance.now(); requestAnimationFrame(tick); } }
  function tell(){
    var v=+step.value, m = v>=96 ? L.s2 : v>=45 ? L.s1 : L.s0;
    if(say.textContent!==m) say.textContent=m;
    step.setAttribute('aria-valuetext',m);
  }
  step.addEventListener('input',function(){
    var v=+step.value; want = v>=96 ? 1 : v/100; tell(); run();
  });

  tell();

  if('IntersectionObserver' in window)
    new IntersectionObserver(function(e){ visible=e[0].isIntersecting; run(); }).observe(cv);
  else { visible=true; run(); }
  addEventListener('resize',size); size();
})();
