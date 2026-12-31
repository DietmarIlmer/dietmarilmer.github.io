/* Glimmelot page: starts the try-out (three levels, played by the game's own code in /glimmelot/probe/probe.js).
   The big script only loads when somebody taps "Spielen". Also the before-and-after pictures of the sanctuary. */
(function(){
  var root=document.querySelector('[data-gl]');if(!root)return;
  var $=function(s){return root.querySelector(s)},stage=$('.gl-stage'),start=$('.gl-start');
  if(stage&&start){
    var box=start.innerHTML,v=stage.getAttribute('data-v'),loading=null;
    var W={};root.querySelectorAll('.gl-words li[data-w]').forEach(function(l){W[l.getAttribute('data-w')]=l.textContent});
    function script(){
      return loading||(loading=new Promise(function(ok,no){
        var s=document.createElement('script');s.src='/glimmelot/probe/probe.js?v='+v;s.onload=ok;
        s.onerror=function(){loading=null;s.remove();no()};document.head.appendChild(s);
      }));
    }
    function leave(){stage.classList.add('idle');start.innerHTML=box;var b=start.querySelector('button');if(b)b.focus({preventScroll:true})}
    start.addEventListener('click',function(e){
      if(!e.target.closest('button'))return;
      var p=start.querySelector('.gl-panel'),bar;
      p.querySelector('.gl-go').innerHTML='<div class="gl-load"><i></i></div><p role="status"></p>';
      p.querySelector('[role=status]').textContent=W.loading;bar=p.querySelector('.gl-load i');
      script().then(function(){
        return window.GL_PROBE.start(stage,function(x){bar.style.width=Math.round(8+92*x)+'%';if(x===1)stage.classList.remove('idle')},leave);
      }).catch(function(){leave();start.querySelector('.gl-note').textContent=W.offline});
    });
  }

  // sanctuary: ruin and finished area lie exactly one above the other, the slider moves the edge between them
  var orte=document.querySelector('[data-gl-orte]');if(!orte)return;
  var box=orte.querySelector('.gl-vorher'),neu=box.querySelector('.gl-neu'),alt=box.querySelector('.gl-alt'),range=box.querySelector('input'),
      tabs=[].slice.call(orte.querySelectorAll('.gl-orte button')),now=0,touched=false;
  function edge(x,slow){box.classList.toggle('zeig',!!slow);box.style.setProperty('--x',x+'%')}
  range.addEventListener('input',function(){touched=true;edge(range.value)});
  function pick(i,focus){
    var n=tabs[i].getAttribute('data-ort'),run=++now,a=new Image(),b=new Image(),left=2;
    tabs.forEach(function(t,k){t.setAttribute('aria-selected',k===i);t.tabIndex=k===i?0:-1});
    if(focus)tabs[i].focus();
    function done(){if(--left||run!==now)return;neu.src=a.src;alt.src=b.src;neu.alt=tabs[i].getAttribute('data-neu');
      edge(100);range.value=38;requestAnimationFrame(function(){requestAnimationFrame(function(){if(run===now)edge(38,true)})})}
    a.onload=b.onload=done;a.src='/img/gl_ort_'+n+'.webp';b.src='/img/gl_ort_'+n+'_ruin.webp';
  }
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(){touched=true;pick(i)});
    t.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;e.preventDefault();touched=true;pick((i+d+tabs.length)%tabs.length,true)});
  });
  // the first time it comes into view the area wakes up a little by itself, so everybody sees that it moves
  if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    var o=new IntersectionObserver(function(e){if(!e[0].isIntersecting)return;o.disconnect();if(!touched){range.value=38;edge(38,true)}},{threshold:.6});o.observe(box);
  }
})();
