/* Calculators. Everything stays in this page: only the fact that a tool was used is counted, never the numbers. */
(function(root){
  /* ---------- pure formulas (also used by the tests) ---------- */
  var F={};
  F.bmi=function(kg,cm){ return kg/Math.pow(cm/100,2); };
  F.grams=function(d){ return .789*(d.beer*330*.05+d.wine*125*.12+d.spirit*40*.40); };
  /* Widmark: grams / (r * kg) = peak; peak / rate = hours. Counted from the last drink, so it never runs short. */
  F.hours=function(g,kg,sex){ var m=sex==='m'; return {avg:g/((m?.68:.55)*kg)/.15, slow:g/((m?.60:.50)*kg)/.10}; };
  F.move=function(mod,vig){ return mod+2*vig; };
  if(typeof module!=='undefined' && module.exports){ module.exports=F; return; }

  /* ---------- page ---------- */
  var L=root.PAGE, $=function(i){ return document.getElementById(i); }, us=false, used={};
  function once(n){ if(!used[n]){ used[n]=1; if(root.CVcount) root.CVcount('use:'+n); } }
  function num(i){ var s=$(i).value.trim().replace(',','.'); return s==='' ? null : /^\d+(\.\d+)?$/.test(s) ? +s : NaN; }
  function nf(v,d){ return v.toLocaleString(L.lang,{minimumFractionDigits:d,maximumFractionDigits:d}); }
  function put(s,o){ return s.replace(/\{(\w)\}/g,function(_,k){ return o[k]; }); }
  function inside(v,a,b){ return v!==null && v>=a && v<=b; }
  function kg(i){ var v=num(i); return v===null ? null : us ? v*.45359237 : v; }
  function bad(r,on){ r.classList.toggle('bad',on); }
  function live(ids,fn){ ids.forEach(function(i){ if($(i)) $(i).addEventListener('input',fn); }); }

  /* BMI and waist. A half-typed number is not an error: the message waits until you leave the field. */
  function bmi(late){
    var r=$('r-bmi'), st=r.querySelector('strong'), ps=r.querySelectorAll('p'), sc=r.querySelector('.scale'), w=kg('w'), h, wa=num('wa'), f, n;
    if(us){ f=num('hf'); n=num('hi'); h=f===null?null:f*30.48+(n||0)*2.54; if(wa!==null) wa*=2.54; } else h=num('h');
    var okH=inside(h,120,230), okW=inside(w,30,300);
    r.hidden=true; bad(r,false);
    if(h===null || w===null) return;
    if(!okH || !okW){ if(late===true){ r.hidden=false; bad(r,true); st.textContent=L.bad; sc.hidden=true; ps[0].textContent=ps[1].textContent=''; } return; }
    var b=F.bmi(w,h), shown=Math.round(b*10)/10, c=L.cut, i=shown<c[0]?0:shown<c[1]?1:shown<c[2]?2:3, lo=14, hi=42, pc=function(v){ return Math.max(0,Math.min(100,(v-lo)/(hi-lo)*100))+'%'; };
    r.hidden=false; sc.hidden=false; st.textContent=put(L.b_r,{v:nf(b,1)}); ps[0].textContent=L['b'+i];
    sc.style.setProperty('--a',pc(c[0])); sc.style.setProperty('--b',pc(c[1])); sc.style.setProperty('--c',pc(c[2])); sc.querySelector('i').style.left=pc(b);
    var q=wa===null?null:wa/h, qs=q===null?0:Math.round(q*100)/100;
    ps[1].textContent = q===null ? '' : !inside(wa,40,220) ? (late===true?L.bad:'') : put(L['w'+(qs<.5?0:qs<.6?1:2)],{v:nf(q,2)});
    once('bmi');
  }
  live(['h','hf','hi','w','wa'],bmi); ['h','hf','hi','w','wa'].forEach(function(i){ if($(i)) $(i).addEventListener('change',function(){ bmi(true); }); });

  /* Alcohol */
  var d={beer:0,wine:0,spirit:0};
  function sexOf(n){ var e=document.querySelector('input[name='+n+']:checked'); return e?e.value:null; }
  function alc(late){
    var r=$('r-alc'), st=r.querySelector('strong'), p=r.querySelector('p'), g=F.grams(d), w=kg('aw'), s=sexOf('as'), ok=inside(w,30,300);
    bad(r,false); st.textContent='';
    if(!g){ p.textContent=L.a_0; return; }
    p.textContent=put(L.a_g,{g:nf(g,0)});
    if(!s || w===null) return;
    if(!ok){ if(late===true){ bad(r,true); st.textContent=L.bad; } return; }
    var h=F.hours(g,w,s); st.textContent=put(L.a_r,{a:nf(Math.ceil(h.avg),0),b:nf(Math.ceil(h.slow),0)}); once('alcohol');
  }
  $('alcohol').addEventListener('click',function(e){ var b=e.target.closest('[data-d]'); if(!b) return; var k=b.getAttribute('data-d'); d[k]=Math.max(0,Math.min(30,d[k]+ +b.getAttribute('data-n'))); $('n-'+k).textContent=d[k]; alc(); });
  live(['aw'],alc); $('aw').addEventListener('change',function(){ alc(true); });
  [].forEach.call(document.querySelectorAll('input[name=as]'),function(x){ x.addEventListener('change',alc); });

  /* Movement */
  function mov(){
    var r=$('r-mov'), a=num('mm'), b=num('mv'); r.hidden=true; if(a===null&&b===null) return;
    a=a||0; b=b||0; bad(r,false); r.hidden=false;
    var st=r.querySelector('strong'), p=r.querySelector('p'), g=r.querySelector('.goal');
    if(!inside(a,0,5000)||!inside(b,0,5000)||(num('mm')!==num('mm'))||(num('mv')!==num('mv'))){ bad(r,true); st.textContent=L.bad; p.textContent=''; g.hidden=true; return; }
    var v=F.move(a,b); g.hidden=false; st.textContent=put(L.m_r,{v:nf(v,0)}); g.querySelector('i').style.width=Math.min(100,v/3)+'%'; p.textContent=v>=150?L.m2:v>=75?L.m1:L.m0; once('movement');
  }
  live(['mm','mv'],mov);

  /* Breathing: 4 seconds in, 6 out, six times */
  var timers=[], on=false, ball=$('lung').querySelector('i'), lsay=$('lsay'), go=$('bgo');
  function end(txt){ timers.forEach(clearTimeout); timers=[]; on=false; ball.style.transitionDuration='.6s'; ball.style.transform='scale(.42)'; lsay.textContent=txt; go.textContent=L.start; }
  go.addEventListener('click',function(){
    if(on){ end(''); return; }
    on=true; go.textContent=L.stop;
    for(var n=0;n<6;n++){
      timers.push(setTimeout(function(){ lsay.textContent=L.inh; ball.style.transitionDuration='4s'; ball.style.transform='scale(1)'; },n*10000+30));
      timers.push(setTimeout(function(){ lsay.textContent=L.exh; ball.style.transitionDuration='6s'; ball.style.transform='scale(.42)'; },n*10000+4000));
    }
    timers.push(setTimeout(function(){ end(L.done); once('breath-done'); },60000));
  });

  /* Units (English page) */
  if($('units')) $('units').addEventListener('click',function(e){
    var b=e.target.closest('button'); if(!b) return; us=b.getAttribute('data-u')==='us';
    [].forEach.call(this.querySelectorAll('button'),function(x){ x.setAttribute('aria-pressed',x===b); });
    [].forEach.call(document.querySelectorAll('[data-kg]'),function(x){ x.textContent=us?'lb':'kg'; });
    [].forEach.call(document.querySelectorAll('[data-cm]'),function(x){ x.textContent=us?'in':'cm'; });
    document.querySelector('[data-m]').hidden=us; document.querySelector('[data-us]').hidden=!us;
    ['h','hf','hi','w','wa','aw'].forEach(function(i){ $(i).value=''; }); bmi(); alc();
  });
})(typeof window!=='undefined'?window:this);
