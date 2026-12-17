/* Sapiora on the website (since 17.12.2026): Pica's game "Stimmt's oder Mythos?" with five cards from the app.
   Swipe the card right for "true" and left for "myth", or use the two buttons or the arrow keys.
   Loaded only on pages with the Sapiora part (data-sp). All texts come from the page, so every language works. */
(function () {
  'use strict';
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function each(sel, fn, root) { Array.prototype.forEach.call((root || document).querySelectorAll(sel), fn); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function fmt(t, o) { return t.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }

  each('[data-sp-game]', function (game) {
    var W = {};
    each('.sp-words li', function (li) { W[li.getAttribute('data-w')] = li.textContent; }, game);
    var cards = [];
    each('.sp-data li', function (li) {
      var i = li.querySelector('i');
      cards.push({ ok: li.getAttribute('data-ok') === '1', q: li.querySelector('b').textContent, a: li.querySelector('span').textContent,
        src: i ? i.textContent : li.getAttribute('data-src') || '' });
    });
    if (!cards.length) return;
    var deck = game.querySelector('.sp-deck'), btns = game.querySelector('.sp-btns'), prog = game.querySelector('.sp-prog');
    var view = game.closest('.view') || document;
    var playLink = view.querySelector('.sp-hero .spb.gold');
    var order = cards.map(function (c, i) { return i; }), pos = 0, score = 0, card = null, busy = false;

    function mood(m) { if (m) game.setAttribute('data-mood', m); else game.removeAttribute('data-mood'); }
    function inside() { return game.contains(document.activeElement); }
    // the caller checks whether the focus was in the game before the cards were replaced
    function focus(e) { if (e) try { e.focus({ preventScroll: true }); } catch (x) { e.focus(); } }

    function show() {
      var wasIn = inside();
      deck.innerHTML = '';
      mood('');
      btns.hidden = false;
      prog.textContent = fmt(W.prog || '{n} / {m}', { n: pos + 1, m: order.length });
      var c = cards[order[pos]];
      card = el('div', 'sp-card');
      card.tabIndex = 0;
      card.setAttribute('role', 'group');
      card.setAttribute('aria-roledescription', W.card || 'Karte');
      card.appendChild(el('span', 'sp-stamp no', W.myth));
      card.appendChild(el('span', 'sp-stamp ok', W.true));
      card.appendChild(el('b', '', c.q));
      deck.appendChild(card);
      drag(card);
      if (wasIn) focus(card);
    }

    // ----- swiping the card -----
    function drag(c) {
      var start = null, dx = 0;
      var no = c.querySelector('.sp-stamp.no'), ok = c.querySelector('.sp-stamp.ok');
      function paint() {
        c.style.transform = dx ? 'translateX(' + dx + 'px) rotate(' + (dx / 18).toFixed(1) + 'deg)' : '';
        var f = Math.min(1, Math.abs(dx) / 90);
        no.style.opacity = dx < 0 ? f : 0;
        ok.style.opacity = dx > 0 ? f : 0;
      }
      c.addEventListener('pointerdown', function (e) {
        if (busy || (e.pointerType === 'mouse' && e.button !== 0)) return;
        start = { x: e.clientX, y: e.clientY, id: e.pointerId, on: false };
        dx = 0;
      });
      c.addEventListener('pointermove', function (e) {
        if (!start || e.pointerId !== start.id) return;
        var mx = e.clientX - start.x, my = e.clientY - start.y;
        if (!start.on) {
          if (Math.abs(mx) < 8) return;
          if (Math.abs(my) > Math.abs(mx)) { start = null; return; } // the page is being scrolled
          start.on = true;
          c.classList.add('drag');
          try { c.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
        }
        dx = mx;
        paint();
      });
      function up(e) {
        if (!start || e.pointerId !== start.id) return;
        var was = start.on;
        start = null;
        c.classList.remove('drag');
        if (!was) return;
        if (Math.abs(dx) > Math.min(90, c.offsetWidth * 0.28)) answer(dx > 0);
        else { dx = 0; paint(); }
      }
      c.addEventListener('pointerup', up);
      c.addEventListener('pointercancel', function (e) { if (start && e.pointerId === start.id) { start = null; c.classList.remove('drag'); dx = 0; paint(); } });
    }

    // ----- answering -----
    function answer(saysTrue) {
      if (busy || !card) return;
      busy = true;
      var wasIn = inside();
      var c = cards[order[pos]], good = c.ok === saysTrue;
      if (good) score++;
      btns.hidden = true;
      var out = card;
      out.style.transform = '';
      out.classList.add(saysTrue ? 'go-r' : 'go-l');
      setTimeout(function () {
        deck.innerHTML = '';
        var r = el('div', 'sp-card sp-res ' + (c.ok ? 'is-true' : 'is-myth') + (good ? ' is-good' : ' is-bad'));
        r.appendChild(el('p', 'sp-verdict', c.ok ? W.isTrue : W.isMyth));
        r.appendChild(el('p', 'sp-you', good ? W.right : W.wrong));
        r.appendChild(el('b', 'sp-q', c.q));
        r.appendChild(el('p', 'sp-a', c.a));
        if (c.src) r.appendChild(el('p', 'sp-src', (W.src || 'Quelle') + ': ' + c.src));
        var next = el('button', 'spb', W.next);
        next.type = 'button';
        next.addEventListener('click', function () {
          var inNow = inside();
          pos++;
          if (pos < order.length) show(); else end();
          if (inNow) focus(deck.querySelector('.sp-card[tabindex], .sp-deck button'));
        });
        r.appendChild(next);
        deck.appendChild(r);
        card = null;
        mood(good ? 'joy' : 'sad');
        busy = false;
        if (wasIn) focus(next);
      }, calm ? 0 : 240);
    }

    function end() {
      deck.innerHTML = '';
      btns.hidden = true;
      prog.textContent = '';
      mood(score * 2 >= order.length ? 'joy' : '');
      var r = el('div', 'sp-card sp-res sp-end');
      var fig = game.querySelector('.sp-pica .p1');
      if (fig) r.appendChild(fig.cloneNode(true));
      r.appendChild(el('b', 'sp-q', W.end));
      r.appendChild(el('p', 'sp-score', fmt(W.score || '{n} / {m}', { n: score, m: order.length })));
      var row = el('div', 'btn-row');
      var again = el('button', 'spb', W.again);
      again.type = 'button';
      again.addEventListener('click', function () {
        // a new round: the five cards in another order
        for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; }
        pos = 0; score = 0;
        var wasIn = inside();
        show();
        if (wasIn) focus(card);
      });
      row.appendChild(again);
      if (playLink) row.appendChild(playLink.cloneNode(true));
      r.appendChild(row);
      deck.appendChild(r);
    }

    each('.sp-btns .spb', function (b) {
      b.addEventListener('click', function () { answer(b.getAttribute('data-a') === '1'); });
    }, game);
    game.addEventListener('keydown', function (e) {
      if (!card || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); answer(true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); answer(false); }
    });
    show();
  });
})();
