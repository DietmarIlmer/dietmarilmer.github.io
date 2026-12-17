/* Sapiora on the website (since 17.12.2026): the two games of the app.
   Minerva's riddles: five questions from the app's articles, four answers each, then the sentence from the article.
   Pica's "Stimmt's oder Mythos?": five cards; swipe right for "true", left for "myth", or use the buttons or arrow keys.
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
  function fmt(t, o) { return (t || '').replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
  function words(root) { var W = {}; each('.sp-words li', function (li) { W[li.getAttribute('data-w')] = li.textContent; }, root); return W; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function focusEl(e) { if (e) try { e.focus({ preventScroll: true }); } catch (x) { e.focus(); } }
  function mood(panel, m) { if (m) panel.setAttribute('data-mood', m); else panel.removeAttribute('data-mood'); }
  // the end of a round: face, "Runde geschafft", score, "Noch eine Runde" and the Play button from the top of the page
  function endCard(panel, W, score, total, again) {
    var r = el('div', 'sp-card sp-res sp-end');
    var fig = panel.querySelector('.sp-face .p1');
    if (fig) r.appendChild(fig.cloneNode(true));
    r.appendChild(el('b', 'sp-q', W.end));
    r.appendChild(el('p', 'sp-score', fmt(W.score, { n: score, m: total })));
    var row = el('div', 'btn-row');
    var b = el('button', 'spb', W.again);
    b.type = 'button';
    b.addEventListener('click', again);
    row.appendChild(b);
    var view = panel.closest('.view') || document, play = view.querySelector('.sp-hero .spb.gold');
    if (play) row.appendChild(play.cloneNode(true));
    r.appendChild(row);
    return r;
  }

  // ---------- the two tabs: Minerva and Pica ----------
  each('.sp-tabs', function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    var sec = list.closest('.sp-play');
    function select(t, viaKey) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute('aria-selected', on ? 'true' : 'false');
        x.tabIndex = on ? 0 : -1;
        var p = document.getElementById(x.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
      if (sec) sec.setAttribute('data-tab', t.getAttribute('data-t'));
      if (viaKey) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (j === undefined) return;
        e.preventDefault();
        select(tabs[(j + tabs.length) % tabs.length], true);
      });
    });
  });

  // ---------- Minerva: riddles from the articles ----------
  // the sentence from the article, with the answer in bold where it appears (as the app does)
  function whyText(s, right) {
    var p = el('p', ''), core = right.replace(/\s*\([^)]*\)/g, '').trim(), i = s.toLowerCase().indexOf(core.toLowerCase());
    if (core.length < 2 || i < 0) { p.textContent = s; return p; }
    p.appendChild(document.createTextNode(s.slice(0, i)));
    p.appendChild(el('b', '', s.slice(i, i + core.length)));
    p.appendChild(document.createTextNode(s.slice(i + core.length)));
    return p;
  }
  each('[data-sp-riddle]', function (panel) {
    var W = words(panel), list = [];
    each('.sp-rdata li', function (li) {
      var opts = Array.prototype.map.call(li.querySelectorAll('i'), function (i) { return i.textContent; });
      list.push({ q: li.querySelector('b').textContent, right: opts[0], opts: opts, why: li.querySelector('span').textContent, art: li.querySelector('cite').textContent });
    }, panel);
    if (!list.length) return;
    var deck = panel.querySelector('.sp-rdeck'), prog = panel.querySelector('.sp-prog');
    var order = list.map(function (x, i) { return i; }), pos = 0, score = 0;
    function inside() { return panel.contains(document.activeElement); }

    function show() {
      var wasIn = inside(), x = list[order[pos]];
      mood(panel, '');
      prog.textContent = fmt(W.prog, { n: pos + 1, m: order.length });
      deck.innerHTML = '';
      var c = el('div', 'sp-card sp-rq');
      c.appendChild(el('b', 'sp-q', x.q));
      var opts = el('div', 'sp-opts');
      shuffle(x.opts.slice()).forEach(function (o) {
        var b = el('button', 'sp-opt', o);
        b.type = 'button';
        b.addEventListener('click', function () { answer(x, o, opts, b); });
        opts.appendChild(b);
      });
      c.appendChild(opts);
      deck.appendChild(c);
      if (wasIn) focusEl(opts.firstChild);
    }
    function answer(x, o, opts, btn) {
      if (opts.getAttribute('data-done')) return;
      opts.setAttribute('data-done', '1');
      var wasIn = inside(), good = o === x.right;
      if (good) score++;
      each('.sp-opt', function (b) {
        b.disabled = true;
        if (b.textContent === x.right) b.classList.add('is-right');
        else if (b === btn) b.classList.add('is-wrong');
      }, opts);
      mood(panel, good ? 'joy' : 'sad');
      var fb = el('div', 'sp-fb ' + (good ? 'is-good' : 'is-bad'));
      fb.setAttribute('role', 'status');
      fb.appendChild(el('p', 'sp-verdict', good ? W.ok : W.no));
      if (!good) fb.appendChild(el('p', 'sp-you', W.correct + ' ' + x.right));
      var why = el('div', 'sp-why');
      why.appendChild(el('small', '', W.why));
      why.appendChild(whyText(x.why, x.right));
      why.appendChild(el('cite', '', x.art));
      fb.appendChild(why);
      var next = el('button', 'spb', W.next);
      next.type = 'button';
      next.addEventListener('click', function () {
        var inNow = inside();
        pos++;
        if (pos < order.length) show();
        else {
          deck.innerHTML = '';
          prog.textContent = '';
          mood(panel, score * 2 >= order.length ? 'joy' : '');
          deck.appendChild(endCard(panel, W, score, order.length, function () {
            var wasIn = inside();
            shuffle(order); pos = 0; score = 0;
            show();
            if (wasIn) focusEl(deck.querySelector('.sp-opt'));
          }));
          if (inNow) focusEl(deck.querySelector('button'));
        }
      });
      fb.appendChild(next);
      btn.closest('.sp-card').appendChild(fb);
      if (wasIn) focusEl(next);
    }
    show();
  });

  // ---------- Pica: Stimmt's oder Mythos? ----------
  each('[data-sp-game]', function (game) {
    var W = words(game);
    var cards = [];
    each('.sp-data li', function (li) {
      var i = li.querySelector('i');
      cards.push({ ok: li.getAttribute('data-ok') === '1', q: li.querySelector('b').textContent, a: li.querySelector('span').textContent,
        src: i ? i.textContent : li.getAttribute('data-src') || '' });
    }, game);
    if (!cards.length) return;
    var deck = game.querySelector('.sp-deck'), btns = game.querySelector('.sp-btns'), prog = game.querySelector('.sp-prog');
    var order = cards.map(function (c, i) { return i; }), pos = 0, score = 0, card = null, busy = false;
    function inside() { return game.contains(document.activeElement); }

    function show() {
      var wasIn = inside();
      deck.innerHTML = '';
      mood(game, '');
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
      if (wasIn) focusEl(card);
    }

    // swiping the card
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
          if (inNow) focusEl(deck.querySelector('.sp-card[tabindex], .sp-deck button'));
        });
        r.appendChild(next);
        deck.appendChild(r);
        card = null;
        mood(game, good ? 'joy' : 'sad');
        busy = false;
        if (wasIn) focusEl(next);
      }, calm ? 0 : 240);
    }

    function end() {
      deck.innerHTML = '';
      btns.hidden = true;
      prog.textContent = '';
      mood(game, score * 2 >= order.length ? 'joy' : '');
      deck.appendChild(endCard(game, W, score, order.length, function () {
        var wasIn = inside();
        shuffle(order); pos = 0; score = 0;
        show();
        if (wasIn) focusEl(card);
      }));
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
