/* Taktblitz page: opens the test flight (/taktblitz/probe.html, the game itself) over the page, and brings the bosses on stage. */
(function(){
  var root=document.querySelector('[data-tb]');if(!root)return;
  var words=root.querySelector('.tb-words'),over=null,from=null;
  function open(e){
    if(over)return;
    from=e.currentTarget;var r=from.getBoundingClientRect(),f=document.createElement('iframe');
    over=document.createElement('div');over.className='tb-over';over.setAttribute('role','dialog');over.setAttribute('aria-modal','true');over.setAttribute('aria-label',from.textContent);
    over.style.setProperty('--x',Math.round(r.left+r.width/2)+'px');over.style.setProperty('--y',Math.round(r.top+r.height/2)+'px');
    f.title='Taktblitz';f.allow='autoplay';f.src='/taktblitz/probe.html?v='+words.getAttribute('data-v');
    f.onload=function(){try{f.contentWindow.focus()}catch(x){}};
    over.appendChild(f);document.body.appendChild(over);document.documentElement.classList.add('tb-lock');
    try{history.pushState({tbflug:1},'')}catch(x){}   // the back button of the phone closes the flight, not the page
    void over.offsetWidth;over.classList.add('an');
  }
  function close(back){
    if(!over)return;var o=over;over=null;
    o.classList.remove('an');document.documentElement.classList.remove('tb-lock');
    setTimeout(function(){o.remove()},matchMedia('(prefers-reduced-motion:reduce)').matches?0:560);
    if(from)from.focus({preventScroll:true});
    if(!back&&history.state&&history.state.tbflug)history.back();
  }
  document.querySelectorAll('[data-tb-fly]').forEach(function(b){b.addEventListener('click',open)});
  addEventListener('popstate',function(){close(true)});
  addEventListener('message',function(e){if(e.origin===location.origin&&e.data==='tb-close')close()});

  var hall=document.querySelector('[data-tb-bosse]');if(!hall)return;
  var star=hall.querySelector('.tb-star'),tabs=[].slice.call(hall.querySelectorAll('.tb-wahl button')),cards=hall.querySelectorAll('.tb-karte'),run=0;
  function show(i,focus){
    var n=++run,im=new Image();
    tabs.forEach(function(t,k){t.setAttribute('aria-selected',k===i);t.tabIndex=k===i?0:-1;cards[k].hidden=k!==i});
    if(focus)tabs[i].focus();
    im.onload=function(){if(n!==run)return;star.src=im.src;star.alt=tabs[i].getAttribute('aria-label');star.classList.remove('auftritt');void star.offsetWidth;star.classList.add('auftritt')};
    im.src='/img/tb_boss_'+tabs[i].getAttribute('data-boss')+'.webp';
  }
  star.addEventListener('animationend',function(){star.classList.remove('auftritt')});
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(){show(i)});
    t.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;e.preventDefault();show((i+d+tabs.length)%tabs.length,true)});
  });
})();
