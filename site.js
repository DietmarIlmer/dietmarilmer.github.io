(function(){
  // Addresses of the first, one-file version of the site (#apps, #sapiora, ...) lead to the new pages
  var old={"apps": "/apps/", "buecher": "/buecher/", "datenschutz": "/datenschutz/", "edelweiss-farm": "/apps/#edelweiss-farm", "impressum": "/impressum/", "inspirion": "/buecher/#inspirion", "knobel": "/apps/#knobel", "kontakt": "/ueber/#kontakt", "pims-mit-namen": "/buecher/#pims-mit-namen", "presse": "/ueber/#presse", "rollbow": "/apps/#rollbow", "romane": "/buecher/#romane", "sapiora": "/apps/#sapiora", "ueber": "/ueber/", "unser-lied": "/buecher/#unser-lied", "wichtel-pims": "/buecher/#wichtel-pims"};
  var h=decodeURIComponent((location.hash||'').slice(1));
  if(location.pathname==='/'&&old[h]){location.replace(old[h]);return}
  // The language menu closes on a tap outside and on Escape
  var lang=document.querySelector('.lang');
  if(lang){document.addEventListener('click',function(e){if(!lang.contains(e.target))lang.open=false});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')lang.open=false});}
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
