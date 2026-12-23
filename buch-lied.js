/* Unser Lied (23.12.2026): rain in the title and Clara's walk. The street scrolls sideways (a normal scroll area), Clara stays in the
   middle and walks as far as you push. Weather, clothes and text follow the place. Without JavaScript all texts stand below the picture. */
(function () {
  'use strict';
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- weather on a canvas: rain, snow, petals ----------
  function weather(cv, kind, dense) {
    var c = cv.getContext('2d'), w = 0, h = 0, k = Math.min(2, window.devicePixelRatio || 1), p = [], on = false, last = 0, me = { kind: kind };
    function size() {
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * k; cv.height = h * k;
      c.setTransform(k, 0, 0, k, 0, 0);
      var n = Math.round(w * h / 100000 * dense);
      p = [];
      for (var i = 0; i < n; i++) p.push({ x: Math.random() * w, y: Math.random() * h, z: .45 + Math.random() * .55, a: Math.random() * 6.28 });
    }
    function draw(t) {
      var d = last ? Math.min(.05, (t - last) / 1000) : .016, kind = me.kind, i, q;
      last = t;
      c.clearRect(0, 0, w, h);
      if (kind === 'rain' || kind === 'warm') {
        c.strokeStyle = kind === 'rain' ? 'rgba(190,212,250,.42)' : 'rgba(255,232,214,.36)';
        c.lineCap = 'round';
        for (i = 0; i < p.length; i++) {
          q = p[i];
          if (kind === 'warm' && i % 5 > 2) continue;
          c.lineWidth = 1 + q.z * .7;
          c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - 3 * q.z, q.y + 17 * q.z); c.stroke();
          q.y += (640 * q.z + 120) * d; q.x -= 110 * q.z * d;
        }
      } else if (kind === 'snow' || kind === 'petals') {
        for (i = 0; i < p.length; i++) {
          q = p[i];
          if (kind === 'petals' && i % 4) continue;
          q.a += d * (1 + q.z);
          c.fillStyle = kind === 'snow' ? 'rgba(246,250,255,' + (.45 + q.z * .5) + ')' : 'rgba(250,216,226,.85)';
          c.beginPath();
          if (kind === 'snow') c.arc(q.x, q.y, 1.2 + q.z * 1.9, 0, 6.3);
          else c.ellipse(q.x, q.y, 3.6 * q.z, 2 * q.z, q.a, 0, 6.3);
          c.fill();
          q.y += (kind === 'snow' ? 34 + 44 * q.z : 18 + 20 * q.z) * d; q.x += Math.sin(q.a) * 14 * d - (kind === 'petals' ? 12 * d : 0);
        }
      }
      for (i = 0; i < p.length; i++) { q = p[i]; if (q.y > h + 20) { q.y = -20; q.x = Math.random() * (w + 60); } if (q.x < -20) q.x = w + 10; }
      if (on && !calm) requestAnimationFrame(draw);
    }
    me.show = function (v) { if (v === on) return; on = v; last = 0; if (v) requestAnimationFrame(draw); };
    me.redraw = function () { if (calm) requestAnimationFrame(draw); };
    size();
    var wait;
    addEventListener('resize', function () { clearTimeout(wait); wait = setTimeout(function () { if (cv.clientWidth !== w) { size(); me.redraw(); } }, 150); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { me.show(e[0].isIntersecting); }).observe(cv); else me.show(true);
    return me;
  }
  var top = document.querySelector('.bl-regen');
  if (top) weather(top, 'rain', 26);

  // ---------- the walk ----------
  var box = document.querySelector('.runde');
  if (!box) return;
  var way = box.querySelector('.runde-weg'), pic = box.querySelector('.runde-bild'), me = box.querySelector('.ich'), next = box.querySelector('.runde-weiter');
  var legs = [me.querySelector('.bein.v'), me.querySelector('.bein.h')], arms = [me.querySelector('.arm.v'), me.querySelector('.arm.h')];
  var list = document.querySelector('.runde-orte'), items = [].slice.call(list.children);
  // where a season begins (picture units) and where its button leads
  var SEASONS = [['herbst', 0, 392, 'rain'], ['winter', 752, 1040, 'snow'], ['fruehling', 1436, 1790, 'petals'], ['sommer', 2214, 2664, 'warm'], ['tuer', 2952, 3120, 'warm']];
  var sky = weather(box.querySelector('.runde-wetter'), 'rain', 34), now = -1, lastX = way.scrollLeft, rest;
  list.classList.add('is-an');
  box.classList.add('is-an');
  function scale() { return pic.firstElementChild.clientHeight / 460; }
  function go(i) { way.scrollTo({ left: SEASONS[i][2] * scale() - way.clientWidth / 2, behavior: calm ? 'auto' : 'smooth' }); }
  function pose(a) {
    legs[0].style.transform = 'rotate(' + a + 'deg)'; legs[1].style.transform = 'rotate(' + -a + 'deg)';
    arms[0].style.transform = 'rotate(' + -a * .8 + 'deg)'; arms[1].style.transform = 'rotate(' + a * .55 + 'deg)';
    me.style.setProperty('--auf', -Math.abs(a) / 14 + 'px');
  }
  function place() {
    var x = (way.scrollLeft + way.clientWidth / 2) / scale(), i = SEASONS.length - 1;
    while (i && x < SEASONS[i][1]) i--;
    if (i !== now) {
      now = i;
      box.setAttribute('data-zeit', SEASONS[i][0]);
      sky.kind = SEASONS[i][3];
      sky.redraw();
      items.forEach(function (li, k) { li.classList.toggle('is-jetzt', k === i); li.firstElementChild.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    }
    next.hidden = way.scrollLeft + way.clientWidth > way.scrollWidth - 6;
  }
  way.addEventListener('scroll', function () {
    var dx = way.scrollLeft - lastX;
    lastX = way.scrollLeft;
    if (Math.abs(dx) > .4) box.classList.toggle('is-links', dx < 0);
    if (!calm) { box.classList.add('geht'); pose(Math.sin(way.scrollLeft / 21) * 27); }
    clearTimeout(rest);
    rest = setTimeout(function () { box.classList.remove('geht'); pose(0); }, 130);
    place();
  }, { passive: true });
  items.forEach(function (li, i) { li.firstElementChild.addEventListener('click', function () { go(i); }); });
  next.addEventListener('click', function () { go(Math.min(SEASONS.length - 1, now + 1)); });
  addEventListener('resize', place);
  place();
})();
