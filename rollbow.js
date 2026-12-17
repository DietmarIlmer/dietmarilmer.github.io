/* Rollbow on the website (since 17.12.2026): a short round with the app's rules.
   Ten rolls of three dice, four cups, 100 points to win. A die goes into an empty cup, onto the same number
   or onto one less (3 on 3 or 3 on 2). Five dice fill a cup: it scores like a dice-poker hand and empties.
   Full cups in rolls one after another raise the combo. Tap a die, then a cup, or drag the die into the cup.
   Loaded only on pages with the Rollbow part (data-rb). All texts come from the page, so every language works. */
(function () {
  'use strict';
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PIPS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
  var POINTS = { rollbow: 100, straight: 80, four: 50, full: 40, small: 30, three: 20, twopair: 15 };
  var CUPS = 4, CUP = 5, TURNS = 10, PER = 3, GOAL = 100;
  var SCRIPT = [[2, 2, 3], [4, 5, 2], [6, 1, 3]]; // the first rolls of the app's first level
  function each(sel, fn, root) { Array.prototype.forEach.call((root || document).querySelectorAll(sel), fn); }
  function fmt(t, o) { return (t || '').replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }

  // the same seven hands as in the app: a full cup climbs in steps of 0 or 1, so the steps decide the hand
  function classify(v) {
    var ups = 0, cnt = {}, most = 0;
    for (var i = 1; i < v.length; i++) if (v[i] - v[i - 1] === 1) ups++;
    v.forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; most = Math.max(most, cnt[x]); });
    if (ups === 0) return 'rollbow';
    if (ups === 4) return 'straight';
    if (ups === 3) return 'small';
    if (ups === 1) return most === 4 ? 'four' : 'full';
    return most === 3 ? 'three' : 'twopair';
  }
  function dieEl(v) {
    var d = document.createElement('span'), p = document.createElement('span');
    d.className = 'rb-die v' + v;
    d.setAttribute('data-v', v);
    p.className = 'pips';
    for (var k = 0; k < 9; k++) { var i = document.createElement('i'); if (PIPS[v].indexOf(k) >= 0) i.className = 'on'; p.appendChild(i); }
    d.appendChild(p);
    return d;
  }

  each('[data-rb-game]', function (game) {
    var W = {};
    each('.rb-words li', function (li) { W[li.getAttribute('data-w')] = li.textContent; }, game);
    var lang = document.documentElement.lang || 'de';
    function dec(x) { try { return x.toLocaleString(lang, { maximumFractionDigits: 2 }); } catch (e) { return String(x); } }
    var cupsEl = game.querySelector('.rb-cups'), handEl = game.querySelector('.rb-hand'), msg = game.querySelector('.rb-msg');
    var rollsEl = game.querySelector('[data-rolls]'), scoreEl = game.querySelector('[data-score]'), goalEl = game.querySelector('.rb-goal');
    var dropBtn = game.querySelector('[data-do="drop"]'), againBtn = game.querySelector('[data-do="again"]');
    var S, sel = -1, busy = false, first = true, rolled = false, drag = null, ghost = null, cupEls = [];

    for (var c = 0; c < CUPS; c++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'rb-cup';
      b.setAttribute('data-cup', c);
      cupsEl.appendChild(b);
      cupEls.push(b);
    }

    function fits(c, v) {
      var cup = S.cups[c];
      if (v == null || cup.length >= CUP) return false;
      var top = cup[cup.length - 1];
      return top === undefined || v === top || v === top + 1;
    }
    function targets(slot) { var t = []; for (var c = 0; c < CUPS; c++) if (fits(c, S.hand[slot])) t.push(c); return t; }
    function stuck() { var out = []; S.hand.forEach(function (v, i) { if (v != null && !targets(i).length) out.push(i); }); return out; }

    function start() {
      S = { cups: [[], [], [], []], hand: [], turn: 0, score: 0, streak: 0, cleared: 0, over: false, won: false, moves: 0 };
      sel = -1;
      busy = false;
      cupEls.forEach(function (e) { each('.rb-pop', function (p) { p.remove(); }, e); });
      roll();
      draw();
    }
    function roll() {
      S.turn++;
      var sc = first && SCRIPT[S.turn - 1];
      S.hand = [];
      for (var k = 0; k < PER; k++) S.hand.push(sc ? sc[k] : 1 + Math.floor(Math.random() * 6));
      S.cleared = 0;
      rolled = true;
    }

    // ---------- drawing ----------
    function drawCup(c) {
      var e = cupEls[c], cup = S.cups[c];
      each('.rb-die', function (d) { d.remove(); }, e);
      cup.forEach(function (v) { e.appendChild(dieEl(v)); });
      var can = sel >= 0 && !busy && fits(c, S.hand[sel]);
      e.classList.toggle('can', can);
      e.classList.toggle('cannot', sel >= 0 && !busy && !can);
      e.setAttribute('aria-label', fmt(W.cup, { n: c + 1 }) + ': ' + (cup.length ? cup.join(', ') + '. ' + fmt(W.full, { n: CUP - cup.length }) : W.empty));
    }
    function drawHand() {
      handEl.innerHTML = '';
      var st = S.over || busy ? [] : stuck();
      S.hand.forEach(function (v, i) {
        if (v == null) return;
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('data-slot', i);
        b.setAttribute('aria-pressed', sel === i ? 'true' : 'false');
        b.setAttribute('aria-label', fmt(W.die, { n: v }));
        if (st.indexOf(i) >= 0) b.classList.add('stuck');
        if (rolled && !calm) b.classList.add('rolling');
        b.appendChild(dieEl(v));
        handEl.appendChild(b);
      });
      rolled = false;
    }
    function draw() {
      for (var c = 0; c < CUPS; c++) drawCup(c);
      drawHand();
      rollsEl.textContent = S.over ? Math.max(0, TURNS - S.turn) : TURNS - S.turn + 1;
      scoreEl.textContent = S.score;
      goalEl.textContent = fmt(W.goal, { n: GOAL });
      if (S.streak > 0 && !S.over) {
        var k = document.createElement('span');
        k.className = 'combo';
        k.textContent = fmt(W.combo, { m: dec(1 + Math.min(4, S.streak) * 0.25) });
        goalEl.appendChild(k);
      }
      var st = S.over || busy ? [] : stuck();
      dropBtn.hidden = !st.length;
      againBtn.hidden = !S.over;
      msg.classList.toggle('win', S.won);
      if (S.over) {
        msg.textContent = S.won ? W.win : (S.score >= GOAL * 0.8 ? W.close : W.out);
        againBtn.textContent = S.won ? W.again : W.retry;
      } else if (busy) msg.textContent = '';
      else if (st.length) msg.textContent = W.stuck;
      else if (sel >= 0) msg.textContent = W.pick;
      else msg.textContent = S.moves ? '' : W.pickdie;
    }

    // ---------- playing ----------
    function pop(c, lines, big) {
      var p = document.createElement('span');
      p.className = 'rb-pop' + (big ? ' big' : '');
      lines.forEach(function (t, k) { if (k) p.appendChild(document.createElement('br')); p.appendChild(document.createTextNode(t)); });
      cupEls[c].appendChild(p);
      // keep the label inside the game, also above the outer cups
      var gr = game.getBoundingClientRect(), pr = p.getBoundingClientRect(), dx = 0;
      if (pr.left < gr.left + 6) dx = gr.left + 6 - pr.left;
      else if (pr.right > gr.right - 6) dx = gr.right - 6 - pr.right;
      if (dx) p.style.marginLeft = Math.round(dx) + 'px';
      setTimeout(function () { p.remove(); }, calm ? 2400 : 1700);
    }
    function place(slot, c) {
      if (busy || S.over) return;
      var v = S.hand[slot];
      if (!fits(c, v)) return;
      S.hand[slot] = null;
      S.cups[c].push(v);
      S.moves++;
      sel = -1;
      if (S.cups[c].length < CUP) { after(); return; }
      // a full cup: it scores like a dice-poker hand and empties
      var vals = S.cups[c].slice(), hand = classify(vals), sum = vals.reduce(function (a, x) { return a + x; }, 0);
      var mult = 1 + Math.min(4, S.streak) * 0.25, pts = Math.round((POINTS[hand] + sum) * mult);
      S.score += pts;
      S.cleared++;
      busy = true;
      draw();
      var e = cupEls[c];
      e.classList.remove('flash'); void e.offsetWidth; e.classList.add('flash');
      pop(c, [W['h_' + hand], '+' + pts + (mult > 1 ? ' ×' + dec(mult) : '')], hand === 'rollbow' || hand === 'straight');
      setTimeout(function () {
        if (!calm) each('.rb-die', function (d, k) { d.style.transition = 'transform .28s ' + (k * 0.05) + 's, opacity .28s ' + (k * 0.05) + 's'; d.style.transform = 'translateY(-12px) scale(0)'; d.style.opacity = '0'; }, e);
        setTimeout(function () {
          S.cups[c] = [];
          busy = false;
          e.classList.remove('flash');
          after();
        }, calm ? 0 : 520);
      }, calm ? 500 : 650);
    }
    function after() {
      if (S.score >= GOAL) { S.over = true; S.won = true; S.hand = []; }
      else if (S.hand.every(function (v) { return v == null; })) {
        S.streak = S.cleared > 0 ? S.streak + 1 : 0;
        if (S.turn >= TURNS) S.over = true;
        else roll();
      }
      draw();
    }
    function dropDie() {
      if (busy || S.over) return;
      var st = stuck();
      if (!st.length) return;
      var slot = st.indexOf(sel) >= 0 ? sel : st[0];
      S.hand[slot] = null;
      S.moves++;
      sel = -1;
      after();
    }
    function choose(slot) {
      if (busy || S.over) return;
      sel = sel === slot ? -1 : slot;
      draw();
    }

    // ---------- tapping and dragging ----------
    function cupAt(x, y) {
      for (var c = 0; c < CUPS; c++) {
        var r = cupEls[c].getBoundingClientRect();
        if (x >= r.left - 8 && x <= r.right + 8 && y >= r.top - 24 && y <= r.bottom + 8) return c;
      }
      return -1;
    }
    function endDrag() {
      if (ghost) { ghost.remove(); ghost = null; }
      if (drag && drag.btn) drag.btn.style.visibility = '';
      cupEls.forEach(function (e) { e.classList.remove('over'); });
      drag = null;
    }
    handEl.addEventListener('pointerdown', function (e) {
      var b = e.target.closest('button[data-slot]');
      if (!b || busy || S.over || (e.pointerType === 'mouse' && e.button !== 0)) return;
      drag = { slot: +b.getAttribute('data-slot'), id: e.pointerId, x: e.clientX, y: e.clientY, on: false, btn: b };
      try { b.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
    });
    handEl.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.on) {
        if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 10) return;
        drag.on = true;
        sel = drag.slot;
        draw();
        drag.btn = handEl.querySelector('button[data-slot="' + drag.slot + '"]');
        var d = drag.btn.querySelector('.rb-die');
        ghost = d.cloneNode(true);
        ghost.classList.add('rb-ghost');
        ghost.style.setProperty('--d', d.offsetWidth + 'px');
        document.body.appendChild(ghost);
        drag.btn.style.visibility = 'hidden';
        try { drag.btn.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
      }
      ghost.style.left = e.clientX + 'px';
      ghost.style.top = e.clientY + 'px';
      var c = cupAt(e.clientX, e.clientY);
      cupEls.forEach(function (el, k) { el.classList.toggle('over', k === c && el.classList.contains('can')); });
    });
    handEl.addEventListener('pointerup', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag, c = d.on ? cupAt(e.clientX, e.clientY) : -1;
      endDrag();
      if (!d.on) { choose(d.slot); return; }
      if (c >= 0 && fits(c, S.hand[d.slot])) place(d.slot, c);
      else { sel = -1; draw(); }
    });
    handEl.addEventListener('pointercancel', function () { if (drag && drag.on) { sel = -1; endDrag(); draw(); } else endDrag(); });
    // Enter and Space (and screen readers) arrive as a click without a pointer
    handEl.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-slot]');
      if (b && e.detail === 0) choose(+b.getAttribute('data-slot'));
    });
    cupsEl.addEventListener('click', function (e) {
      var b = e.target.closest('.rb-cup');
      if (!b || busy || S.over) return;
      var c = +b.getAttribute('data-cup');
      if (sel < 0) {
        // nothing chosen yet: as in the app, take the die that fits here if there is only one kind of it
        var fit = S.hand.map(function (v, i) { return fits(c, v) ? i : -1; }).filter(function (i) { return i >= 0; });
        if (fit.length && fit.every(function (i) { return S.hand[i] === S.hand[fit[0]]; })) { place(fit[0], c); return; }
        msg.textContent = W.pickdie;
        return;
      }
      if (fits(c, S.hand[sel])) place(sel, c);
    });
    dropBtn.addEventListener('click', dropDie);
    againBtn.addEventListener('click', function () {
      first = false;
      start();
      var b = handEl.querySelector('button');
      if (b) try { b.focus({ preventScroll: true }); } catch (x) { b.focus(); }
    });
    start();
  });
})();
