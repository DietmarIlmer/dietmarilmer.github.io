/* Knobel on the website (since 17.12.2026): the three puzzles of the app to try, three of each, made with the app's generators.
   Crowns: tap = ×, tap again = crown, drag = × on many cells. Sun & Moon: tap cycles sun, moon, empty.
   Path: draw a line from 1 through every cell; drag back or Backspace to undo. Arrow keys work everywhere.
   Since 23.12.2026 also the puzzle of the day (data-kn-heute, page /raetsel/): one of the app's three daily puzzles, made by the
   app's own generator (knobel-engine.js) on the visitor's device. The state stays in this browser tab (sessionStorage).
   Loaded only on pages with the Knobel part (data-kn). All texts come from the page, so every language works. */
(function () {
  'use strict';
  function each(sel, fn, root) { Array.prototype.forEach.call((root || document).querySelectorAll(sel), fn); }
  function fmt(t, o) { return (t || '').replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
  function fill(n, v) { var a = []; for (var i = 0; i < n; i++) a.push(v); return a; }
  function clock(ms) { var s = Math.max(1, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  var SVGNS = 'http://www.w3.org/2000/svg';
  var CROWN = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path class="cr" d="M3 8.5l4.2 3.6L12 5l4.8 7.1L21 8.5 19.3 18H4.7z" fill="#F0A92E" stroke="#1E2650" stroke-width="1.6" stroke-linejoin="round"/><rect x="4.6" y="18.6" width="14.8" height="2.2" rx="1" fill="#1E2650"/></svg>';
  var CROSS = '<svg class="x" viewBox="0 0 10 10" aria-hidden="true" focusable="false"><path d="M2 2l6 6M8 2l-6 6" stroke="#1E2650" stroke-width="1.7" stroke-linecap="round"/></svg>';
  var SUN = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g stroke="#C9851A" stroke-width="2" stroke-linecap="round">' +
    [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) { return '<line x1="12" y1="1.8" x2="12" y2="4.4" transform="rotate(' + a + ' 12 12)"/>'; }).join('') +
    '</g><circle cx="12" cy="12" r="5.6" fill="#F7C24A" stroke="#C9851A" stroke-width="1.6"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15.5 3.2a9 9 0 1 0 5.3 13.6A7.4 7.4 0 0 1 15.5 3.2z" fill="#8C98E8" stroke="#3E4BB0" stroke-width="1.6" stroke-linejoin="round"/></svg>';

  each('[data-kn-game]', function (game) {
    var W = {};
    each('.kn-words li', function (li) { W[li.getAttribute('data-w')] = li.textContent; }, game);
    var tabs = Array.prototype.slice.call(game.querySelectorAll('[role="tab"]'));
    var panels = {}, made = {}, current = null;
    each('.kn-panel', function (p) { panels[p.getAttribute('data-k')] = p; }, game);

    // ---------- what all three puzzles share: board, cells, timer, status, keyboard ----------
    function base(panel, kind) {
      var list = JSON.parse(panel.getAttribute('data-p'));
      var me = { list: list, idx: 0, board: panel.querySelector('.kn-board'), status: panel.querySelector('.kn-status'), t0: 0, done: false, n: 0, cells: [] };
      me.cellAt = function (e) {
        var b = me.board, r = b.getBoundingClientRect();
        var x = (e.clientX - r.left - b.clientLeft) / b.clientWidth, y = (e.clientY - r.top - b.clientTop) / b.clientHeight;
        if (x < 0 || y < 0 || x >= 1 || y >= 1) return -1;
        return Math.floor(y * me.n) * me.n + Math.floor(x * me.n);
      };
      me.build = function (n, tag) {
        var b = me.board;
        me.n = n;
        me.done = false;
        me.t0 = 0;
        me.time = 0;
        b.innerHTML = '';
        b.className = 'kn-board kn-' + kind;
        b.style.setProperty('--n', n);
        b.setAttribute('role', 'group');
        b.setAttribute('aria-label', W.board || '');
        me.cells = [];
        for (var i = 0; i < n * n; i++) {
          var c = document.createElement(tag);
          c.className = 'kn-cell' + (i % n === n - 1 ? ' lc' : '') + (i >= n * (n - 1) ? ' lr' : '');
          if (tag === 'button') { c.type = 'button'; c.tabIndex = i ? -1 : 0; }
          c.setAttribute('data-i', i);
          b.appendChild(c);
          me.cells.push(c);
        }
      };
      me.moved = function () { if (!me.t0) me.t0 = Date.now(); };
      me.say = function (progress, solved) {
        me.status.classList.toggle('win', !!solved);
        me.board.classList.toggle('solved', !!solved);
        var fresh = solved && !me.done;
        if (fresh) { me.done = true; if (!me.time) me.time = Date.now() - (me.t0 || Date.now()); }
        me.status.textContent = solved ? (W['in'] || W.solved) + ' ' + clock(me.time) : progress;
        if (me.change) me.change(fresh);
      };
      me.label = function (i, what) {
        var r = Math.floor(i / me.n) + 1, c = i % me.n + 1;
        me.cells[i].setAttribute('aria-label', fmt(W.cell, { r: r, c: c }) + ': ' + what);
      };
      // arrow keys move between the cells (one tab stop for the whole board)
      me.roam = function () {
        me.board.addEventListener('keydown', function (e) {
          var i = me.cells.indexOf(e.target), n = me.n;
          if (i < 0) return;
          var r = Math.floor(i / n), c = i % n, j = -1;
          if (e.key === 'ArrowRight' && c < n - 1) j = i + 1;
          else if (e.key === 'ArrowLeft' && c > 0) j = i - 1;
          else if (e.key === 'ArrowDown' && r < n - 1) j = i + n;
          else if (e.key === 'ArrowUp' && r > 0) j = i - n;
          else if (e.key === 'Home') j = r * n;
          else if (e.key === 'End') j = r * n + n - 1;
          else return;
          e.preventDefault();
          if (j < 0) return;
          me.cells[i].tabIndex = -1;
          me.cells[j].tabIndex = 0;
          me.cells[j].focus();
        });
      };
      return me;
    }

    // ---------- Crowns: one crown in every row, column and colour region; crowns never touch ----------
    function crowns(panel) {
      var me = base(panel, 'crowns'), P, st, drag = null;
      function load() {
        P = me.list[me.idx];
        var n = P.n;
        me.build(n, 'button');
        st = fill(n * n, 0);
        me.cells.forEach(function (c, i) {
          var g = P.regions[i];
          c.style.background = 'var(--kn-r' + g + ')';
          if (i % n < n - 1 && P.regions[i + 1] !== g) c.classList.add('br');
          if (i < n * (n - 1) && P.regions[i + n] !== g) c.classList.add('bb');
        });
        paint();
      }
      function paint() {
        var n = P.n, bad = {}, list = [];
        for (var i = 0; i < n * n; i++) if (st[i] === 2) list.push(i);
        for (var a = 0; a < list.length; a++) for (var b = a + 1; b < list.length; b++) {
          var p = list[a], q = list[b], rp = Math.floor(p / n), rq = Math.floor(q / n), cp = p % n, cq = q % n;
          if (rp === rq || cp === cq || P.regions[p] === P.regions[q] || (Math.abs(rp - rq) <= 1 && Math.abs(cp - cq) <= 1)) bad[p] = bad[q] = true;
        }
        me.cells.forEach(function (c, i) {
          var html = st[i] === 2 ? CROWN : st[i] === 1 ? CROSS : '';
          if (c.getAttribute('data-s') !== String(st[i])) { c.innerHTML = html; c.setAttribute('data-s', st[i]); }
          c.classList.toggle('err', !!bad[i]);
          me.label(i, st[i] === 2 ? W.crown : st[i] === 1 ? W.x : W.empty);
        });
        var ok = list.length === n && !Object.keys(bad).length;
        me.say(fmt(W.crowns, { a: list.length, b: n }), ok);
      }
      function cycle(i) {
        if (me.done) return;
        st[i] = (st[i] + 1) % 3;
        me.moved();
        paint();
      }
      function mark(i) {
        if (drag.mode === 1 ? st[i] === 0 : st[i] === 1) { st[i] = drag.mode; me.moved(); paint(); }
      }
      me.board.addEventListener('pointerdown', function (e) {
        if (me.done || (e.pointerType === 'mouse' && e.button !== 0)) return;
        var i = me.cellAt(e);
        if (i < 0) return;
        e.preventDefault();
        // dragging from an empty cell or a crown sets ×, dragging from an × takes the × away again
        drag = { i: i, last: i, id: e.pointerId, moved: false, mode: st[i] === 1 ? 0 : 1 };
        try { me.board.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
      });
      me.board.addEventListener('pointermove', function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        var i = me.cellAt(e);
        if (i < 0 || i === drag.last) return;
        if (!drag.moved) { drag.moved = true; mark(drag.i); }
        drag.last = i;
        mark(i);
      });
      me.board.addEventListener('pointerup', function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        var d = drag;
        drag = null;
        if (!d.moved) cycle(d.i);
      });
      me.board.addEventListener('pointercancel', function () { drag = null; });
      // Enter and Space on a cell (and screen readers) arrive as a click without a pointer
      me.board.addEventListener('click', function (e) {
        var i = me.cells.indexOf(e.target.closest ? e.target.closest('.kn-cell') : e.target);
        if (i >= 0 && e.detail === 0) cycle(i);
      });
      me.roam();
      me.load = load;
      me.clear = function () { load(); };
      me.get = function () { return st.slice(); };
      me.put = function (a) { st = a.slice(); paint(); };
      return me;
    }

    // ---------- Sun & Moon: three suns and three moons in every line, never three alike in a row ----------
    function sunmoon(panel) {
      var me = base(panel, 'sunmoon'), P, st, down = null;
      function load() {
        P = me.list[me.idx];
        var n = P.n;
        me.build(n, 'button');
        st = P.givens.slice();
        me.cells.forEach(function (c, i) {
          if (P.givens[i]) { c.classList.add('given'); c.setAttribute('aria-disabled', 'true'); }
        });
        P.edges.forEach(function (e) {
          var a = Math.min(e.a, e.b), b = Math.max(e.a, e.b), r = Math.floor(a / n), c = a % n;
          var m = document.createElement('span');
          m.className = 'kn-edge';
          m.setAttribute('aria-hidden', 'true');
          m.textContent = e.same ? '=' : '×';
          if (b === a + 1) { m.style.left = ((c + 1) / n * 100) + '%'; m.style.top = ((r + 0.5) / n * 100) + '%'; }
          else { m.style.left = ((c + 0.5) / n * 100) + '%'; m.style.top = ((r + 1) / n * 100) + '%'; }
          me.board.appendChild(m);
        });
        paint();
      }
      function paint() {
        var n = P.n, bad = {}, filled = 0, half = n / 2;
        function line(idx) {
          // three alike next to each other
          for (var k = 0; k + 2 < idx.length; k++) {
            var v = st[idx[k]];
            if (v && st[idx[k + 1]] === v && st[idx[k + 2]] === v) bad[idx[k]] = bad[idx[k + 1]] = bad[idx[k + 2]] = true;
          }
          // more than half of one kind
          [1, 2].forEach(function (v) {
            var cnt = idx.filter(function (i) { return st[i] === v; });
            if (cnt.length > half) cnt.forEach(function (i) { bad[i] = true; });
          });
        }
        for (var r = 0; r < n; r++) {
          var row = [], col = [];
          for (var c = 0; c < n; c++) { row.push(r * n + c); col.push(c * n + r); }
          line(row);
          line(col);
        }
        P.edges.forEach(function (e) {
          if (st[e.a] && st[e.b] && (st[e.a] === st[e.b]) !== e.same) bad[e.a] = bad[e.b] = true;
        });
        me.cells.forEach(function (c, i) {
          if (st[i]) filled++;
          if (c.getAttribute('data-s') !== String(st[i])) { c.innerHTML = st[i] === 1 ? SUN : st[i] === 2 ? MOON : ''; c.setAttribute('data-s', st[i]); }
          c.classList.toggle('err', !!bad[i]);
          var what = st[i] === 1 ? W.sun : st[i] === 2 ? W.moon : W.empty;
          me.label(i, P.givens[i] ? what + ' (' + W.given + ')' : what);
        });
        var ok = filled === n * n && !Object.keys(bad).length;
        me.say(fmt(W.cells, { a: filled, b: n * n }), ok);
      }
      function cycle(i) {
        if (me.done || P.givens[i]) return;
        st[i] = (st[i] + 1) % 3;
        me.moved();
        paint();
      }
      me.board.addEventListener('pointerdown', function (e) {
        if (me.done || (e.pointerType === 'mouse' && e.button !== 0)) return;
        var i = me.cellAt(e);
        if (i < 0) return;
        e.preventDefault();
        down = { i: i, id: e.pointerId };
      });
      me.board.addEventListener('pointerup', function (e) {
        if (!down || e.pointerId !== down.id) return;
        var i = me.cellAt(e), d = down;
        down = null;
        if (i === d.i) cycle(i);
      });
      me.board.addEventListener('pointercancel', function () { down = null; });
      me.board.addEventListener('click', function (e) {
        var i = me.cells.indexOf(e.target.closest ? e.target.closest('.kn-cell') : e.target);
        if (i >= 0 && e.detail === 0) cycle(i);
      });
      me.roam();
      me.load = load;
      me.clear = function () { load(); };
      me.get = function () { return st.slice(); };
      me.put = function (a) { st = a.slice(); paint(); };
      return me;
    }

    // ---------- Path: one line from 1 through every cell, the numbers in order, ending on the highest ----------
    function path(panel) {
      var me = base(panel, 'path'), P, num, max, line, poly, wall = {}, way = [], at = [], drag = null;
      function load() {
        P = me.list[me.idx];
        var n = P.n;
        me.build(n, 'div');
        num = fill(n * n, 0);
        max = 0;
        Object.keys(P.numbers).forEach(function (k) { num[+k] = P.numbers[k]; max = Math.max(max, P.numbers[k]); });
        me.cells.forEach(function (c, i) {
          if (num[i]) { var s = document.createElement('span'); s.className = 'kn-num'; s.textContent = num[i]; c.appendChild(s); }
        });
        line = document.createElementNS(SVGNS, 'svg');
        line.setAttribute('class', 'kn-line');
        line.setAttribute('viewBox', '0 0 ' + n + ' ' + n);
        line.setAttribute('preserveAspectRatio', 'none');
        line.setAttribute('aria-hidden', 'true');
        poly = document.createElementNS(SVGNS, 'polyline');
        poly.setAttribute('stroke-width', '0.34');
        line.appendChild(poly);
        // thick walls between two cells (medium and hard puzzles): the line cannot cross them
        wall = {};
        (P.walls || []).forEach(function (w) {
          var a = Math.min(w[0], w[1]), b = Math.max(w[0], w[1]), r = Math.floor(a / n), c = a % n, l = document.createElementNS(SVGNS, 'line');
          wall[a + '-' + b] = true;
          l.setAttribute('class', 'kn-wall');
          l.setAttribute('x1', b === a + 1 ? c + 1 : c);
          l.setAttribute('y1', b === a + 1 ? r : r + 1);
          l.setAttribute('x2', c + 1);
          l.setAttribute('y2', r + 1);
          line.appendChild(l);
        });
        me.board.appendChild(line);
        me.board.tabIndex = 0;
        me.board.setAttribute('aria-label', (W.board || '') + ': ' + (W.path || '') + '. ' + (W.pathhelp || ''));
        way = [];
        paint();
      }
      function last() { var m = 0; way.forEach(function (i) { if (num[i]) m = Math.max(m, num[i]); }); return m; }
      function near(a, b) {
        var n = P.n;
        if (wall[Math.min(a, b) + '-' + Math.max(a, b)]) return false;
        return (Math.abs(a - b) === 1 && Math.floor(a / n) === Math.floor(b / n)) || Math.abs(a - b) === n;
      }
      function canGo(i) {
        if (i < 0 || i >= P.n * P.n || way.indexOf(i) >= 0) return false;
        var end = way[way.length - 1];
        if (!near(end, i) || num[end] === max) return false; // the line ends on the highest number
        return !num[i] || num[i] === last() + 1;
      }
      function go(i) { way.push(i); me.moved(); }
      // a quick finger may skip cells: walk there step by step through free cells
      function toward(t) {
        var n = P.n, guard = 0;
        while (guard++ < n * n) {
          var e = way[way.length - 1];
          if (e === t) return;
          if (near(e, t)) { if (canGo(t)) go(t); return; }
          var dr = Math.floor(t / n) - Math.floor(e / n), dc = t % n - e % n;
          var steps = Math.abs(dc) >= Math.abs(dr) ? [dc > 0 ? 1 : -1, dr > 0 ? n : -n] : [dr > 0 ? n : -n, dc > 0 ? 1 : -1];
          if (dc === 0) steps = [dr > 0 ? n : -n];
          if (dr === 0) steps = [dc > 0 ? 1 : -1];
          var s = steps.filter(function (d) { return canGo(e + d); })[0];
          if (s === undefined) return;
          go(e + s);
        }
      }
      function cut(k) { way.length = k; me.moved(); }
      function paint() {
        var n = P.n;
        at = fill(n * n, -1);
        way.forEach(function (i, k) { at[i] = k; });
        me.cells.forEach(function (c, i) {
          c.classList.toggle('on', at[i] >= 0);
          var s = c.querySelector('.kn-num');
          if (s) s.classList.toggle('hit', at[i] >= 0);
        });
        poly.setAttribute('points', way.map(function (i) { return (i % n + 0.5) + ',' + (Math.floor(i / n) + 0.5); }).join(' '));
        poly.style.display = way.length > 1 ? '' : 'none';
        var ok = way.length === n * n && num[way[way.length - 1]] === max;
        me.say(fmt(W.cells, { a: way.length, b: n * n }), ok);
      }
      function begin(i) {
        if (!way.length) { if (num[i] === 1) { go(i); return true; } return false; }
        if (at[i] >= 0) { cut(at[i] + 1); return true; }
        if (canGo(i)) { go(i); return true; }
        return false;
      }
      me.board.addEventListener('pointerdown', function (e) {
        if (me.done || (e.pointerType === 'mouse' && e.button !== 0)) return;
        var i = me.cellAt(e);
        if (i < 0) return;
        e.preventDefault();
        if (!begin(i)) return;
        drag = { id: e.pointerId };
        try { me.board.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
        paint();
      });
      me.board.addEventListener('pointermove', function (e) {
        if (!drag || e.pointerId !== drag.id || me.done) return;
        var i = me.cellAt(e);
        if (i < 0 || i === way[way.length - 1]) return;
        if (at[i] >= 0) cut(at[i] + 1); // drawing back over the line takes the steps away
        else toward(i);
        paint();
      });
      function up(e) { if (drag && e.pointerId === drag.id) drag = null; }
      me.board.addEventListener('pointerup', up);
      me.board.addEventListener('pointercancel', up);
      me.board.addEventListener('keydown', function (e) {
        if (me.done || e.altKey || e.ctrlKey || e.metaKey) return;
        var n = P.n, d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: n, ArrowUp: -n }[e.key];
        if (e.key === 'Backspace' || e.key === 'Delete') {
          e.preventDefault();
          if (way.length) { cut(way.length - 1); paint(); }
          return;
        }
        if (!d) return;
        e.preventDefault();
        if (!way.length) { for (var s = 0; s < n * n; s++) if (num[s] === 1) go(s); paint(); return; }
        var end = way[way.length - 1], t = end + d;
        if ((d === 1 || d === -1) && Math.floor(t / n) !== Math.floor(end / n)) return;
        if (way.length > 1 && t === way[way.length - 2]) cut(way.length - 1);
        else if (canGo(t)) go(t);
        paint();
      });
      me.load = load;
      me.clear = function () { load(); };
      me.get = function () { return way.slice(); };
      me.put = function (a) { way = a.slice(); paint(); };
      return me;
    }

    var MAKE = { crowns: crowns, sunmoon: sunmoon, path: path };
    function get(k) {
      if (!made[k] && MAKE[k] && panels[k]) { made[k] = MAKE[k](panels[k]); made[k].load(); }
      return made[k];
    }
    function select(k, viaKey) {
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-k') === k;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        if (on && viaKey) t.focus();
      });
      Object.keys(panels).forEach(function (p) { panels[p].hidden = p !== k; });
      current = k;
      get(k);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t.getAttribute('data-k')); });
      t.addEventListener('keydown', function (e) {
        var j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (j === undefined) return;
        e.preventDefault();
        j = (j + tabs.length) % tabs.length;
        select(tabs[j].getAttribute('data-k'), true);
      });
    });
    each('.kn-tools [data-do]', function (b) {
      b.addEventListener('click', function () {
        var g = get(current);
        if (!g) return;
        if (b.getAttribute('data-do') === 'new') { g.idx = (g.idx + 1) % g.list.length; g.load(); }
        else g.clear();
      });
    }, game);
    var first = tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0];
    if (first) select(first.getAttribute('data-k'));
    if (game.hasAttribute('data-kn-heute')) today(game);

    // ---------- the puzzle of the day ----------
    function today(game) {
      var root = game.closest('.view') || document, now = new Date(), lang = document.documentElement.lang;
      function at(n) { return root.querySelector('[data-kh="' + n + '"]'); }
      function put(n, t) { var e = at(n); if (e) e.textContent = t; }
      function two(n) { return ('0' + n).slice(-2); }
      function keyOf(d) { return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); }
      var key = keyOf(now), SHOP = 'kn-heute', KINDS = ['crowns', 'sunmoon', 'path'], GLYPH = { crowns: '\uD83D\uDC51', sunmoon: '\u2600\uFE0F', path: '\u3030\uFE0F' };
      // solved faster than this (seconds) brings the third star, as in the app
      var PAR = { crowns: { easy: 90, medium: 150, hard: 240 }, sunmoon: { easy: 90, medium: 150, hard: 240 }, path: { easy: 60, medium: 120, hard: 200 } };
      try { put('date', now.toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long' })); } catch (e) { /* the date stays empty */ }

      function make(done) {
        var src = game.getAttribute('data-engine'), over = false, wait, w;
        function ok(d) { if (over) return; over = true; clearTimeout(wait); done(d); }
        function here() { // no worker: run the generator in the page
          if (over) return;
          var s = document.createElement('script');
          s.src = src;
          s.onload = function () { setTimeout(function () { try { ok(window.KnobelDaily.make(key)); } catch (e) { fail(); } }, 30); };
          s.onerror = fail;
          document.head.appendChild(s);
        }
        function fail() { if (over) return; over = true; game.classList.remove('is-wait'); game.classList.add('is-off'); }
        try {
          w = new Worker(src);
          w.onmessage = function (e) { w.terminate(); if (e.data.ok) ok(e.data.ok); else here(); };
          w.onerror = function () { w.terminate(); here(); };
          w.postMessage(key);
          wait = setTimeout(function () { w.terminate(); here(); }, 15000);
        } catch (e) { here(); }
      }

      make(function (d) {
        var k = d.kind, g, el, next = KINDS[(KINDS.indexOf(k) + 1) % 3], ready = false, quiet = true, hid = 0;
        panels[k].setAttribute('data-p', JSON.stringify([d.puzzle]));
        put('nr', d.day);
        put('kind', W['k-' + k]);
        put('diff', W[d.diff]);
        put('goal', W['g-' + k]);
        root.setAttribute('data-kind', k);
        select(k);
        g = made[k];
        game.classList.remove('is-wait');

        function keep() {
          try { sessionStorage.setItem(SHOP, JSON.stringify({ k: key, s: g.get(), t: g.done ? g.time : g.t0 ? Date.now() - g.t0 : 0, d: g.done })); } catch (e) { /* private mode */ }
        }
        function stars() { return g.time < PAR[k][d.diff] * 1000 ? 3 : 2; }
        function finish() {
          var r = at('result');
          put('time', clock(g.time));
          el = at('stars');
          if (el) { el.setAttribute('data-n', stars()); el.setAttribute('aria-label', fmt(W.stars, { n: stars() })); }
          var rest = KINDS.filter(function (x) { return x !== k; });
          put('rest', fmt(W.rest, { a: W['k-' + rest[0]], b: W['k-' + rest[1]] }));
          r.hidden = false;
          game.classList.add('is-won');
          tick();
          if (!quiet && r.scrollIntoView && r.getBoundingClientRect().bottom > innerHeight) {
            r.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
          }
        }
        // time until the next puzzle; on a new day the page fetches it by itself, unless someone is still solving
        function tick() {
          var n = new Date(), m = Math.max(1, Math.ceil((new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n) / 60000));
          if (keyOf(n) !== key && (g.done || !g.t0)) { location.reload(); return; }
          put('next', fmt(m < 60 ? W.next0 : W.next, { kind: W['k-' + next], h: Math.floor(m / 60), m: m % 60 }));
        }
        g.change = function (won) {
          if (!ready) return;
          keep();
          if (won) finish();
        };
        // a reload keeps what was already on the board
        try {
          var old = JSON.parse(sessionStorage.getItem(SHOP) || 'null');
          if (old && old.k === key && old.s && old.s.length) {
            if (old.t) g.t0 = Date.now() - old.t;
            if (old.d) g.time = old.t;
            ready = true;
            g.put(old.s);
          }
        } catch (e) { /* start afresh */ }
        ready = true;
        quiet = false;
        tick();
        setInterval(tick, 30000);
        // the clock stands still while the tab is hidden
        document.addEventListener('visibilitychange', function () {
          if (document.hidden) hid = Date.now();
          else { if (hid && g.t0 && !g.done) g.t0 += Date.now() - hid; hid = 0; tick(); }
        });
        // "Clear" empties the board, the clock runs on
        var wipe = g.clear;
        g.clear = function () { if (g.done) return; var t = g.t0; wipe(); g.t0 = t; keep(); };
        el = at('share');
        if (el) el.addEventListener('click', function () {
          var text = 'Knobel #' + d.day + '\n' + GLYPH[k] + ' ' + W['k-' + k] + ': ' + clock(g.time) + ' ' + '\u2B50\u2B50\u2B50'.slice(0, stars()) + '\n' + location.origin + location.pathname;
          function said(t) { put('said', t); }
          function copy() {
            if (!navigator.clipboard) { said(W.sharefail); return; }
            navigator.clipboard.writeText(text).then(function () { said(W.copied); }, function () { said(W.sharefail); });
          }
          if (navigator.share && matchMedia('(pointer: coarse)').matches) navigator.share({ text: text }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(); });
          else copy();
        });
      });
    }
  });
})();
