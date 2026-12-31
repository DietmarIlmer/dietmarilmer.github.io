/* Cookestra (formerly Oui Chef!) on the website (since 19.12.2026): "Who is cooking today?"
   Pick a dish and who cooks along; the page shows the plan the app makes for exactly this crew: who does what and when,
   the stove and oven, and when everything is ready. The plans were made beforehand with the app's own planner
   (tools/oc_plans.ts) for three dishes and every crew with Anna, and sit in data-oc-demo as numbers.
   Loaded only on pages with the Cookestra part (data-oc). All texts come from the page, so every language works. */
(function () {
  'use strict';
  var root = document.querySelector('[data-oc-demo]');
  if (!root) return;
  var D;
  try { D = JSON.parse(root.getAttribute('data-oc-demo')); } catch (e) { return; }
  var SHOW = 4;   // steps per cook shown before "show all"
  function each(sel, fn) { Array.prototype.forEach.call(root.querySelectorAll(sel), fn); }
  function fmt(t, n) { return (t || '').replace('{n}', n); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  var W = {}, T = [], who = {};
  each('.oc-words [data-w]', function (li) { W[li.getAttribute('data-w')] = li.textContent; });
  each('.oc-texts [data-t]', function (li) { T[+li.getAttribute('data-t')] = li.textContent; });
  each('.oc-seat', function (s) {
    who[s.getAttribute('data-cook')] = { name: s.querySelector('b').textContent, kind: s.querySelector('small').textContent,
      img: s.querySelector('img').getAttribute('src') };
  });
  var dish = (root.querySelector('.oc-dish[aria-pressed="true"]') || root.querySelector('.oc-dish')).getAttribute('data-dish');
  var crew = {};
  D.start.split('+').forEach(function (c) { crew[c] = true; });
  var total = root.querySelector('.oc-total'), gantt = root.querySelector('.oc-gantt'), cards = root.querySelector('.oc-cards');
  var min = function (sec) { return Math.max(1, Math.round(sec / 60)); };   // a duration: at least one minute
  var at = function (sec) { return Math.round(sec / 60); };                  // a moment: minute 0 is the start

  function render() {
    var ids = D.cooks.filter(function (c) { return crew[c]; });
    var plan = D.plans[dish] && D.plans[dish][ids.join('+')];
    if (!plan) return;
    var serve = plan[0], slots = plan[1].slice().sort(function (a, b) { return a[1] - b[1]; });
    total.textContent = fmt(W.total, min(serve));

    // the timetable: a lane per cook, then the stove and oven (timers may overlap: they get rows of their own)
    gantt.textContent = '';
    gantt.setAttribute('aria-hidden', 'true');
    var pct = function (s) { return Math.min(100, s / serve * 100) + '%'; };
    var bar = function (s, cls, delay) {
      var b = el('span', 'oc-bar' + (cls ? ' ' + cls : ''));
      b.style.left = pct(s[1]);
      b.style.width = 'calc(' + pct(s[2] - s[1]) + ' - 1px)';
      b.style.animationDelay = (delay * 25) + 'ms';
      b.title = at(s[1]) + '′–' + at(s[2]) + '′ · ' + T[s[0]];
      return b;
    };
    ids.forEach(function (id, n) {
      var lane = el('div', 'oc-lane'), img = el('img'), track = el('div', 'oc-track');
      lane.style.setProperty('--c', 'var(--oc-' + id + ')');
      img.src = who[id].img; img.alt = ''; img.width = 34; img.height = 34;
      lane.appendChild(img); lane.appendChild(track);
      var k = 0, ci = D.cooks.indexOf(id);
      slots.forEach(function (s) { if (s[3] === ci) track.appendChild(bar(s, '', n * 4 + k++)); });
      gantt.appendChild(lane);
    });
    var timers = slots.filter(function (s) { return s[3] === -1; });
    if (timers.length) {
      var lane = el('div', 'oc-lane'), pot = el('span', 'oc-pot', '🔥'), track = el('div', 'oc-track timers'), ends = [];
      pot.title = W.lane;
      lane.appendChild(pot); lane.appendChild(track);
      timers.forEach(function (s, k) {
        var r = 0;
        while (ends[r] !== undefined && ends[r] > s[1] + 1) r++;
        ends[r] = s[2];
        var b = bar(s, 'timer', ids.length * 4 + k);
        b.style.top = (4 + r * 12) + 'px';
        track.appendChild(b);
      });
      track.style.height = (8 + ends.length * 12) + 'px';
      gantt.appendChild(lane);
    }
    var axis = el('div', 'oc-axis'), step = serve > 60 * 60 ? 20 : 10;
    for (var m = 0; m * 60 < serve - step * 30; m += step) {
      var t = el('span', null, m + '′');
      t.style.left = pct(m * 60);
      axis.appendChild(t);
    }
    var end = el('span', 'end', '🍽️ ' + min(serve) + '′');
    end.style.left = '100%';
    end.title = W.serve;
    axis.appendChild(end);
    gantt.appendChild(axis);

    // what each cook does, in order
    cards.textContent = '';
    ids.forEach(function (id) {
      var ci = D.cooks.indexOf(id), mine = slots.filter(function (s) { return s[3] === ci; });
      var busy = mine.reduce(function (a, s) { return a + s[2] - s[1]; }, 0);
      var card = el('div', 'oc-card'), head = el('div', 'oc-card-head'), img = el('img'), list = el('ol');
      card.setAttribute('data-cook', id);
      img.src = who[id].img; img.alt = ''; img.width = 40; img.height = 40;
      head.appendChild(img);
      head.appendChild(el('b', null, who[id].name + ' · ' + who[id].kind));
      head.appendChild(el('span', null, (mine.length === 1 ? W.step1 : fmt(W.steps, mine.length)) + ' · ' + fmt(W.busy, min(busy))));
      card.appendChild(head);
      mine.forEach(function (s, k) {
        var li = el('li');
        li.appendChild(el('span', 't', at(s[1]) + '′'));
        li.appendChild(el('span', null, T[s[0]]));
        if (k >= SHOW) li.hidden = true;
        list.appendChild(li);
      });
      card.appendChild(list);
      if (mine.length > SHOW) {
        var more = el('button', 'oc-more', fmt(W.more, mine.length));
        more.type = 'button';
        more.setAttribute('aria-expanded', 'false');
        more.addEventListener('click', function () {
          var open = more.getAttribute('aria-expanded') !== 'true';
          Array.prototype.forEach.call(list.children, function (li, k) { if (k >= SHOW) li.hidden = !open; });
          more.setAttribute('aria-expanded', open ? 'true' : 'false');
          more.textContent = open ? W.less : fmt(W.more, mine.length);
        });
        card.appendChild(more);
      }
      cards.appendChild(card);
    });
  }

  each('.oc-dish', function (b) {
    b.addEventListener('click', function () {
      dish = b.getAttribute('data-dish');
      each('.oc-dish', function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      render();
    });
  });
  each('button.oc-seat', function (b) {
    b.addEventListener('click', function () {
      var id = b.getAttribute('data-cook');
      crew[id] = !crew[id];
      b.setAttribute('aria-pressed', crew[id] ? 'true' : 'false');
      render();
    });
  });
  render();

  // cook the dish in fast motion (since 31.12.2026): the kitchen itself is oc-kochen.js, loaded only when somebody wants to cook
  var go = root.querySelector('[data-oc-cook]'), stage = root.querySelector('.oc-spiel'), loading = null;
  function script() {
    return loading || (loading = new Promise(function (ok, no) {
      var s = document.createElement('script');
      s.src = '/oc-kochen.js?v=' + root.getAttribute('data-v');
      s.onload = ok;
      s.onerror = function () { loading = null; s.remove(); no(); };
      document.head.appendChild(s);
    }));
  }
  function show(cooking) {
    root.classList.toggle('kocht', cooking);
    stage.hidden = !cooking;
    root.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }
  if (go && stage) go.addEventListener('click', function () {
    var pick = root.querySelector('.oc-dish[aria-pressed="true"]');
    script().then(function () {
      show(true);
      window.OC_KOCHEN.start({ root: stage, dish: dish, title: pick.querySelector('span').textContent, picture: pick.querySelector('img').getAttribute('src'),
        crew: D.cooks.filter(function (c) { return crew[c]; }), who: who, texts: T, words: W,
        leave: function () { stage.textContent = ''; show(false); go.focus({ preventScroll: true }); } });
    }).catch(function () { root.querySelector('.oc-los p').textContent = W.k_offline; });
  });
})();
