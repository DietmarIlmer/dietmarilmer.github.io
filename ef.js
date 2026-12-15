/* Edelweiss Farm on the website (since 16.12.2026): pollen in the title picture, animals that dance when tapped,
   animals that "don't really exist" (tap to reveal), the little merge board and the before/after picture.
   Loaded only on pages with Edelweiss Farm parts (data-ef). All texts come from the page, so every language works. */
(function () {
  'use strict';
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // the strip ef_items.webp: feed basket, sprout, lettuce leaf, carrot, apple, corn cob, then four signs
  var ITEMS = { Gf: 0, f1: 1, f2: 2, f3: 3, f4: 4, f5: 5, heart: 6, sparkles: 7, music: 8, star: 9 };
  function at(k) { return (ITEMS[k] * 100 / 9) + '% 0'; }
  function each(sel, fn, root) { Array.prototype.forEach.call((root || document).querySelectorAll(sel), fn); }

  // ---------- pollen rising in the title picture ----------
  if (!calm) each('.ef-pollen', function (p) {
    for (var i = 0; i < 14; i++) {
      var e = document.createElement('i');
      e.style.cssText = '--x:' + (Math.random() * 100).toFixed(1) + '%;--g:' + (3 + Math.random() * 4).toFixed(1) + 'px;--t:' +
        (9 + Math.random() * 8).toFixed(1) + 's;--d:' + (-Math.random() * 16).toFixed(1) + 's;--dx:' + ((Math.random() - 0.5) * 80).toFixed(0) + 'px';
      p.appendChild(e);
    }
  });

  // ---------- signs (heart, sparkles, note, star) rising above an animal ----------
  var SIGNS = ['heart', 'sparkles', 'music', 'star'], signN = 0;
  function rise(host, n) {
    if (calm) return;
    for (var i = 0; i < n; i++) (function (i) {
      setTimeout(function () {
        var s = document.createElement('span');
        s.className = 'ef-sign';
        s.style.backgroundPosition = at(SIGNS[signN++ % 4]);
        s.style.setProperty('--x', (32 + Math.random() * 36).toFixed(0) + '%');
        s.style.setProperty('--dx', ((Math.random() - 0.5) * 60).toFixed(0) + 'px');
        host.appendChild(s);
        setTimeout(function () { s.remove(); }, 1700);
      }, i * 230);
    })(i);
  }

  // ---------- dancing: the game's dance sheets, 56 pictures in 8 x 7, played forward and back at 24 a second ----------
  var N = 56, FPS = 24, sheets = {};
  function load(url) {
    return sheets[url] || (sheets[url] = new Promise(function (res) {
      var im = new Image();
      im.onload = function () { (im.decode ? im.decode() : Promise.resolve()).catch(function () {}).then(function () { res(im); }); };
      im.onerror = function () { delete sheets[url]; res(null); };
      im.src = url;
    }));
  }
  function dance(btn, done) {
    if (btn.getAttribute('data-busy')) return false;
    btn.setAttribute('data-busy', '1');
    var body = btn.querySelector('.ef-body'), url = btn.getAttribute('data-tanz');
    btn.classList.remove('hop'); void btn.offsetWidth; btn.classList.add('hop');
    rise(body, calm ? 1 : 3);
    function end() { btn.classList.remove('tanzt'); btn.removeAttribute('data-busy'); if (done) done(); }
    if (calm || !url) { setTimeout(end, 700); return true; }
    load(url).then(function (im) {
      if (!im) { end(); return; }
      var tz = body.querySelector('.tz');
      if (!tz) { tz = document.createElement('span'); tz.className = 'tz'; body.appendChild(tz); }
      tz.style.backgroundImage = 'url("' + url + '")';
      tz.style.backgroundPosition = '0 0';
      btn.classList.add('tanzt');
      var P = 2 * N - 2, total = P + 1, t0 = performance.now() + 100, last = -1;
      requestAnimationFrame(function step(t) {
        var f = Math.max(0, Math.floor((t - t0) / 1000 * FPS));
        if (f >= total) { end(); return; }
        var k = f % P, fr = k < N ? k : P - k;
        if (fr !== last) { last = fr; tz.style.backgroundPosition = ((fr % 8) * 100 / 7) + '% ' + (Math.floor(fr / 8) * 100 / 6) + '%'; }
        requestAnimationFrame(step);
      });
    });
    return true;
  }

  // animals on the start page and the game page: tap to dance, and hear where they came from
  each('.ef-herde', function (herd) {
    var said = herd.parentNode.querySelector('.ef-said');
    each('.ef-tier', function (btn) {
      btn.addEventListener('click', function () {
        dance(btn);
        var line = btn.querySelector('.ef-line'), name = btn.querySelector('b');
        if (said && line && name) {
          said.textContent = '';
          var b = document.createElement('b'); b.textContent = name.textContent + ': ';
          said.appendChild(b); said.appendChild(document.createTextNode(line.textContent.trim()));
        }
      });
    }, herd);
  });

  // ---------- animals that "don't really exist": tap to reveal ----------
  each('.ef-geheim', function (btn) {
    btn.addEventListener('click', function () {
      if (btn.getAttribute('aria-pressed') === 'true') return;
      btn.setAttribute('aria-pressed', 'true');
      var rev = btn.querySelector('.rev'); if (rev) rev.hidden = false;
      var hid = btn.querySelector('.ask'); if (hid) hid.hidden = true;
      rise(btn, calm ? 1 : 2);
    });
  });

  // ---------- before and after ----------
  each('[data-ef-compare]', function (c) {
    var r = c.querySelector('input[type=range]'), drag = null, seen = false;
    function set(v) { v = Math.max(0, Math.min(100, v)); c.style.setProperty('--p', v.toFixed(1) + '%'); r.value = Math.round(v); }
    function move(e) { var b = c.getBoundingClientRect(); set((e.clientX - b.left) / b.width * 100); }
    r.addEventListener('input', function () { seen = true; set(+r.value); });
    // a mouse moves the line at once; a finger only when it moves sideways (up and down still scrolls the page)
    c.addEventListener('pointerdown', function (e) {
      seen = true;
      drag = { x: e.clientX, y: e.clientY, on: e.pointerType === 'mouse' };
      if (drag.on) { try { c.setPointerCapture(e.pointerId); } catch (x) {} move(e); }
    });
    c.addEventListener('pointermove', function (e) {
      if (!drag) return;
      if (!drag.on) {
        var dx = Math.abs(e.clientX - drag.x), dy = Math.abs(e.clientY - drag.y);
        if (dx < 6 || dx < dy) return;
        drag.on = true; try { c.setPointerCapture(e.pointerId); } catch (x) {}
      }
      move(e);
    });
    c.addEventListener('pointerup', function (e) { if (drag && !drag.on) move(e); drag = null; });
    c.addEventListener('pointercancel', function () { drag = null; });
    c.addEventListener('click', function () { r.focus({ preventScroll: true }); });
    // once it comes into view, the line swings once so people see that it moves
    if (!calm && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        io.disconnect();
        var t0 = performance.now();
        requestAnimationFrame(function step(t) {
          if (seen) return;
          var s = Math.min(1, (t - t0) / 2200), v = 50 - 30 * Math.sin(s * Math.PI * 2);
          set(v);
          if (s < 1) requestAnimationFrame(step); else set(50);
        });
      }, { threshold: 0.6 });
      io.observe(c);
    }
  });

  // ---------- the little merge board ----------
  // the short game clip: plays without sound while it is on screen; the button stops and starts it
  each('[data-ef-clip]', function (f) {
    var v = f.querySelector('video'), b = f.querySelector('.ef-vp');
    var pa = b.querySelector('.pa'), pl = b.querySelector('.pl');
    var saver = navigator.connection && navigator.connection.saveData;
    var want = !calm && !saver, near = false;
    v.muted = true;
    function show(on) { b.classList.toggle('paused', !on); pa.hidden = !on; pl.hidden = on; }
    function play() { var p = v.play(); if (p && p.catch) p.catch(function () { show(false); }); }
    function toggle() { if (v.paused) { want = true; play(); } else { want = false; v.pause(); } }
    v.addEventListener('playing', function () { show(true); });
    v.addEventListener('pause', function () { show(false); });
    b.addEventListener('click', toggle);
    v.addEventListener('click', toggle);
    b.hidden = false;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        near = es[0].isIntersecting;
        if (near && want) play(); else if (!near && !v.paused) v.pause();
      }, { rootMargin: '150px 0px' }).observe(f);
    } else if (want) play();
  });

  each('[data-ef-game]', function (g) {
    var T = {}, NAME = {};
    each('[data-t]', function (li) { T[li.getAttribute('data-t')] = li.textContent.trim(); }, g);
    each('[data-n]', function (li) { NAME[li.getAttribute('data-n')] = li.textContent.trim(); }, g);
    var board = g.querySelector('.ef-board'), say = g.querySelector('.ef-say'), wish = g.querySelector('.ef-wish');
    var wishIc = wish.querySelector('.ef-ic'), wishName = wish.querySelector('.ef-wish-name');
    var guest = g.querySelector('.ef-guest .ef-tier'), again = g.querySelector('.ef-again');
    var COLS = 4, CELLS = 12, START = ['Gf', 'f1', null, null, null, null, 'f1', null, 'f2', null, null, null];
    var NEXT = { f1: 'f2', f2: 'f3', f3: 'f4', f4: 'f5' };
    var SPAWN = ['f1', 'f1', 'f2'];      // the feed basket gives sprouts, every third time a lettuce leaf
    var WISHES = ['f3', 'f4'];
    var items, sel, wi, spawnN, cells = [], busy = false;

    for (var i = 0; i < CELLS; i++) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'ef-cell' + ((Math.floor(i / COLS) + i % COLS) % 2 ? ' alt' : '');
      b.setAttribute('data-i', i);
      b.appendChild(document.createElement('span')).className = 'ef-ic';
      board.appendChild(b); cells.push(b);
    }
    function render() {
      cells.forEach(function (c, i) {
        var k = items[i], ic = c.firstChild;
        ic.style.visibility = k ? 'visible' : 'hidden';
        if (k) ic.style.backgroundPosition = at(k);
        c.setAttribute('aria-label', k ? NAME[k] : NAME.empty);
        c.classList.toggle('full', !!k && k !== 'Gf');
        c.classList.toggle('sel', sel === i);
        c.setAttribute('aria-pressed', sel === i ? 'true' : 'false');
      });
      var w = WISHES[wi];
      wish.classList.toggle('done', !w);
      if (w) { wishIc.style.backgroundPosition = at(w); wishName.textContent = NAME[w]; }
      hint();
    }
    function count(k) { return items.filter(function (x) { return x === k; }).length; }
    function hint() {
      cells.forEach(function (c) { c.classList.remove('hint'); });
      var w = WISHES[wi];
      if (!w) return;
      var mark = function (k, n) { var m = 0; items.forEach(function (x, i) { if (x === k && m < n) { cells[i].classList.add('hint'); m++; } }); };
      if (count(w)) { mark(w, 1); return; }
      for (var lv = 4; lv >= 1; lv--) { var k = 'f' + lv; if (count(k) >= 2 && k !== w) { mark(k, 2); return; } }
      mark('Gf', 1);
    }
    function tell(key) { say.textContent = T[key] || ''; }
    function guide() {      // the text that says what to do next
      var w = WISHES[wi];
      if (!w) return tell('done');
      if (count(w)) return tell(wi === 0 ? 's2' : 's4');
      if (wi === 0) return tell(count('f2') >= 2 ? 's1' : 's0');
      tell('more');
    }
    function pop(i) { var c = cells[i]; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
    function spawn() {
      var free = [];
      items.forEach(function (x, i) { if (!x) free.push(i); });
      if (!free.length) { tell('full'); return; }
      var at0 = items.indexOf('Gf'), best = free[0];      // the nearest free cell to the basket
      free.forEach(function (i) {
        var d = Math.abs(i % COLS - at0 % COLS) + Math.abs(Math.floor(i / COLS) - Math.floor(at0 / COLS));
        var db = Math.abs(best % COLS - at0 % COLS) + Math.abs(Math.floor(best / COLS) - Math.floor(at0 / COLS));
        if (d < db) best = i;
      });
      items[best] = SPAWN[spawnN++ % SPAWN.length];
      render(); pop(best); guide();
    }
    function act(from, to) {      // something from cell `from` goes onto cell `to`
      if (from === to) return;
      var a = items[from], b = items[to];
      if (!a || a === 'Gf') return;
      if (!b) { items[to] = a; items[from] = null; render(); pop(to); guide(); return; }
      if (a === b && NEXT[a]) { items[to] = NEXT[a]; items[from] = null; render(); pop(to); guide(); return; }
      tell('same');
    }
    function give(from) {
      var w = WISHES[wi];
      if (!w || busy) return;
      if (items[from] !== w) { tell('wrong'); return; }
      items[from] = null; wi++; sel = null; busy = true;
      render();
      tell(wi === 1 ? 'fed1' : 'done');
      dance(guest, function () { busy = false; guide(); if (!WISHES[wi]) again.hidden = false; });
    }
    function tap(i) {
      if (busy) return;
      var k = items[i];
      if (k === 'Gf' && sel === null) { spawn(); return; }
      if (sel === null) { if (k) { sel = i; render(); } return; }
      var from = sel; sel = null;
      if (from === i) { render(); return; }
      if (k === 'Gf') { render(); spawn(); return; }
      act(from, i); render();
    }
    function reset() {
      items = START.slice(); sel = null; wi = 0; spawnN = 0; busy = false; again.hidden = true;
      render(); guide();
    }

    // taps (and keyboard: every cell is a button)
    var dragged = false;
    board.addEventListener('click', function (e) {
      var c = e.target.closest('.ef-cell');
      if (!c || dragged) { dragged = false; return; }
      tap(+c.getAttribute('data-i'));
    });
    guest.addEventListener('click', function () {
      if (busy) return;
      if (sel !== null) { var from = sel; sel = null; give(from); render(); return; }
      dance(guest);
    });
    again.addEventListener('click', function () { reset(); cells[0].focus(); });

    // dragging with finger or mouse
    var d = null;
    board.addEventListener('pointerdown', function (e) {
      var c = e.target.closest('.ef-cell');
      if (!c || busy) return;
      var i = +c.getAttribute('data-i'), k = items[i];
      if (!k || k === 'Gf') return;
      d = { i: i, k: k, x: e.clientX, y: e.clientY, on: false, id: e.pointerId, ghost: null, over: null };
    });
    function overAt(x, y) {
      var el = document.elementFromPoint(x, y);
      return el ? (el.closest('.ef-cell') || el.closest('.ef-guest .ef-tier')) : null;
    }
    document.addEventListener('pointermove', function (e) {
      if (!d || e.pointerId !== d.id) return;
      if (!d.on) {
        if (Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) < 8) return;
        d.on = true; sel = null; render();
        d.ghost = document.createElement('span'); d.ghost.className = 'ef-drag';
        d.ghost.style.backgroundPosition = at(d.k); document.body.appendChild(d.ghost);
        cells[d.i].classList.add('lift');
      }
      e.preventDefault();
      d.ghost.style.left = e.clientX + 'px'; d.ghost.style.top = e.clientY + 'px';
      var o = overAt(e.clientX, e.clientY);
      if (o !== d.over) { if (d.over) d.over.classList.remove('over'); d.over = o; if (o && o !== cells[d.i]) o.classList.add('over'); }
    }, { passive: false });
    function drop(e) {
      if (!d || e.pointerId !== d.id) return;
      var was = d; d = null;
      if (!was.on) return;
      dragged = true; setTimeout(function () { dragged = false; }, 0);
      was.ghost.remove(); cells[was.i].classList.remove('lift');
      if (was.over) was.over.classList.remove('over');
      var o = e.type === 'pointerup' ? overAt(e.clientX, e.clientY) : null;
      if (!o) { render(); return; }
      if (o.classList.contains('ef-tier')) { give(was.i); return; }
      act(was.i, +o.getAttribute('data-i')); render();
    }
    document.addEventListener('pointerup', drop);
    document.addEventListener('pointercancel', drop);

    reset();
  });
})();
