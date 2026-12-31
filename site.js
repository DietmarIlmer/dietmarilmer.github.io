(function(){
  // Addresses of the first, one-file version of the site (#apps, #sapiora, ...) lead to the new pages
  var old={"app-cookestra": "/apps/cookestra/", "app-glimmelot": "/apps/glimmelot/", "app-knobel": "/apps/knobel/", "app-rollbow": "/apps/rollbow/", "app-sapiora": "/apps/sapiora/", "app-taktblitz": "/apps/taktblitz/", "apps": "/apps/", "buecher": "/buecher/", "cookestra": "/apps/#cookestra", "datenschutz": "/datenschutz/", "edelweiss": "/apps/edelweiss-farm/", "edelweiss-farm": "/apps/#edelweiss-farm", "ef-anfang": "/apps/edelweiss-farm/#ef-anfang", "ef-bau-h": "/apps/edelweiss-farm/#ef-bau-h", "ef-bilder-h": "/apps/edelweiss-farm/#ef-bilder-h", "ef-fair-h": "/apps/edelweiss-farm/#ef-fair-h", "ef-fragen-h": "/apps/edelweiss-farm/#ef-fragen-h", "ef-leute-h": "/apps/edelweiss-farm/#ef-leute-h", "ef-probier": "/apps/edelweiss-farm/#ef-probier", "ef-probier-h": "/apps/edelweiss-farm/#ef-probier-h", "ef-tiere-h": "/apps/edelweiss-farm/#ef-tiere-h", "ef-welten-h": "/apps/edelweiss-farm/#ef-welten-h", "gl-probier": "/apps/glimmelot/#gl-probier", "glimmelot": "/apps/#glimmelot", "impressum": "/impressum/", "inspirion": "/buecher/#inspirion", "kn-p-crowns": "/apps/knobel/#kn-p-crowns", "kn-p-path": "/apps/knobel/#kn-p-path", "kn-p-sunmoon": "/apps/knobel/#kn-p-sunmoon", "kn-probier": "/apps/knobel/#kn-probier", "kn-t-crowns": "/apps/knobel/#kn-t-crowns", "kn-t-path": "/apps/knobel/#kn-t-path", "kn-t-sunmoon": "/apps/knobel/#kn-t-sunmoon", "knb": "/apps/knobel/#knb", "knobel": "/apps/#knobel", "kontakt": "/ueber/#kontakt", "netzwerke": "/datenschutz/#netzwerke", "oc-probier": "/apps/cookestra/#oc-probier", "pims-mit-namen": "/buecher/#wichtel-pims", "presse": "/ueber/#presse", "raetsel": "/raetsel/", "rb-probier": "/apps/rollbow/#rb-probier", "rollbow": "/apps/#rollbow", "romane": "/buecher/#romane", "sapiora": "/apps/#sapiora", "sp-p-mi": "/apps/sapiora/#sp-p-mi", "sp-p-pi": "/apps/sapiora/#sp-p-pi", "sp-probier": "/apps/sapiora/#sp-probier", "sp-t-mi": "/apps/sapiora/#sp-t-mi", "sp-t-pi": "/apps/sapiora/#sp-t-pi", "taktblitz": "/apps/#taktblitz", "ueber": "/ueber/", "unser-lied": "/buecher/#unser-lied", "weisst-du-noch": "/buecher/#weisst-du-noch", "wichtel-pims": "/buecher/#wichtel-pims"};
  var h=decodeURIComponent((location.hash||'').slice(1));
  if(location.pathname==='/'&&old[h]){location.replace(old[h]);return}
  // The language menu closes on a tap outside and on Escape
  var lang=document.querySelector('.lang');
  if(lang){document.addEventListener('click',function(e){if(!lang.contains(e.target))lang.open=false});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')lang.open=false});}
  // German page, browser set to English, French, Spanish or Italian: a small note pointing to that version
  (function(){
    if(document.documentElement.lang.indexOf('de')!==0)return;
    try{if(sessionStorage.getItem('bp-langhint'))return}catch(e){}
    var T={en:['This page is also available in English.','Switch to English','Close'],fr:['Cette page existe aussi en français.','Passer au français','Fermer'],es:['Esta página también está en español.','Ver en español','Cerrar'],it:['Questa pagina è disponibile anche in italiano.',"Passa all'italiano",'Chiudi']};
    var L=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||''],t=null;
    for(var i=0;i<L.length;i++){var l=(L[i]||'').slice(0,2).toLowerCase();if(l==='de')return;if(T[l]){t=l;break}}
    if(!t)return;var a=document.querySelector('link[rel=alternate][hreflang='+t+']'),m=document.querySelector('main');if(!a||!m)return;
    var d=document.createElement('div');d.className='langhint';d.lang=t;
    d.innerHTML='<div class="wrap"><p><span></span> <a></a></p><button type="button"></button></div>';
    d.querySelector('span').textContent=T[t][0];var k=d.querySelector('a');k.textContent=T[t][1];k.href=a.getAttribute('href');k.hreflang=t;
    var x=d.querySelector('button');x.textContent='\u00d7';x.setAttribute('aria-label',T[t][2]);
    x.onclick=function(){d.remove();try{sessionStorage.setItem('bp-langhint','1')}catch(e){}};
    m.parentNode.insertBefore(d,m);
  })();
  if(!document.querySelector('.season'))return;
  // Which Wichtel Pims book fits today's date
  function easter(y){var a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;return new Date(y,mo-1,da)}
  var now=new Date(), y=now.getFullYear(), m=now.getMonth()+1, d=now.getDate(), season='geburtstag';
  var today=new Date(y,m-1,d), em=easter(y); em.setDate(em.getDate()+1);
  if(m===11||(m===12&&d<=24))season='advent';
  else if(today>=new Date(y,1,15)&&today<=em)season='ostern';
  else if(m>=6&&m<=8)season='ferien';
  else if(m===9||m===10)season='halloween';
  [].forEach.call(document.querySelectorAll('.season'),function(s){s.hidden=s.getAttribute('data-season')!==season});
  if(season==='advent'){
    var t=document.querySelector('[data-advent-title]'), left=Math.round((new Date(y,11,1)-today)/864e5);
    if(m===12)t.textContent='Heute ist Türchen '+d+' dran';
    else if(left===1)t.textContent='Morgen geht das erste Türchen auf';
    else t.textContent='In '+left+' Tagen geht das erste Türchen auf';
  }
})();
