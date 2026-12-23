/* „Weißt du noch?“ (23.12.2026): a word search to solve on the page. Tap the first and the last letter of a word, or draw across it.
   Words stand only forwards, across or down, as in the easy part of volume 1; the letters left over form a proverb.
   The three puzzles come from tools/wdn/wortsuche.py. The first one also stands in the page, so it can be read without JavaScript. */
(function () {
  'use strict';
  var box = document.querySelector('.wn-spiel');
  if (!box) return;
  var N = 7, P = [
    { t: 'Beim Kaffeeklatsch', s: 'ENDE GUT,|ALLES GUT', z: 'Ende gut, alles gut.', g: ['ESMILCH', 'NAZDÖKE', 'GHUUFAT', 'ANCLFNL', 'KEKSENE', 'STELLER', 'GUROMAT'], w: ['KANNE', 'KEKSE', 'LÖFFEL', 'MILCH', 'OMA', 'SAHNE', 'TELLER', 'ZUCKER'] },
    { t: 'In der Dorfschule', s: 'ÜBUNG MACHT|DEN MEISTER', z: 'Übung macht den Meister.', g: ['ÜLINEAL', 'FIBELBU', 'NGMBAPH', 'CHTADAE', 'ENMNEUF', 'ISTKEST', 'RLEHRER'], w: ['BANK', 'FIBEL', 'HEFT', 'LEHRER', 'LINEAL', 'PAUSE'] },
    { t: 'Im Garten', s: 'WER RASTET,|DER ROSTET', z: 'Wer rastet, der rostet.', g: ['WESALAT', 'RSPATEN', 'BEETURR', 'LASZLOT', 'UETAPSD', 'MERUEER', 'EOSNTET'], w: ['BEET', 'BLUME', 'ROSE', 'SALAT', 'SPATEN', 'TULPE', 'ZAUN'] }
  ];
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var grid = box.querySelector('.wn-gitter'), art = grid.querySelector('svg'), cells = [].slice.call(grid.querySelectorAll('button'));
  var list = box.querySelector('.wn-woerter'), line = box.querySelector('.wn-satz'), said = box.querySelector('.wn-meldung'), help = box.querySelector('.wn-hilfe'), next = box.querySelector('.wn-neu');
  var now = 0, first = null, found, used, down = null, drawn = false;

  function say(t) { said.textContent = t; }
  function letter(i) { return P[now].g[Math.floor(i / N)][i % N]; }
  // the cells from a to b, if they lie in one row or one column
  function run(a, b) {
    var ra = Math.floor(a / N), rb = Math.floor(b / N), step = ra === rb ? 1 : a % N === b % N ? N : 0, out = [], i;
    if (!step) return null;
    for (i = Math.min(a, b); i <= Math.max(a, b); i += step) out.push(i);
    return out;
  }
  function capsule(r, cls) {
    var a = r[0], b = r[r.length - 1], x = a % N * 10, y = Math.floor(a / N) * 10, e = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    e.setAttribute('x', x + .7); e.setAttribute('y', y + .7);
    e.setAttribute('width', (b % N) * 10 - x + 8.6); e.setAttribute('height', Math.floor(b / N) * 10 - y + 8.6);
    e.setAttribute('rx', 4.3); e.setAttribute('class', cls);
    art.appendChild(e);
    return e;
  }
  function begin(i) {
    if (first !== null) cells[first].classList.remove('is-anfang');
    first = i;
    if (i !== null) cells[i].classList.add('is-anfang');
  }
  function mark(r, w, shown) {
    found[w] = true;
    r.forEach(function (i) { used[i] = true; });
    capsule(r, shown ? 'wn-wort gezeigt' : 'wn-wort');
    [].forEach.call(list.children, function (li) { if (li.textContent === w) li.classList.add('is-da'); });
    var left = P[now].w.filter(function (x) { return !found[x]; }).length;
    if (left) say(w + (shown ? ' steht hier. ' : ' gefunden. ') + (left === 1 ? 'Noch ein Wort.' : 'Noch ' + left + ' Wörter.'));
    else finish();
  }
  function check(a, b) {
    var r = run(a, b), w = r && r.map(letter).join('');
    begin(null);
    if (w && P[now].w.indexOf(w) < 0) w = w.split('').reverse().join('');
    if (!w || P[now].w.indexOf(w) < 0) { say('Das steht nicht in der Liste. Versuch es noch einmal.'); return; }
    if (found[w]) { say(w + ' hast du schon gefunden.'); return; }
    mark(r, w);
  }
  function finish() {
    var rest = [], boxes = line.querySelectorAll('i');
    cells.forEach(function (c, i) { if (!used[i]) { rest.push(i); c.classList.add('is-rest'); } });
    help.hidden = true;
    say('Alle Wörter gefunden. Jetzt kommt das Sprichwort.');
    if (said.getBoundingClientRect().bottom > innerHeight - 70) said.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    rest.forEach(function (i, k) { setTimeout(function () { boxes[k].textContent = letter(i); boxes[k].className = 'voll'; }, calm ? 0 : 500 + k * 110); });
    setTimeout(function () {
      say('Geschafft! „' + P[now].z + '“');
      next.textContent = now < P.length - 1 ? 'Nächstes Rätsel' : 'Noch einmal von vorne';
      next.hidden = false;
    }, calm ? 0 : 700 + rest.length * 110);
  }
  function load(n) {
    now = n; found = {}; used = [];
    begin(null);
    art.textContent = '';
    box.querySelector('.wn-thema').textContent = P[n].t;
    cells.forEach(function (c, i) {
      var t = letter(i);
      c.textContent = t;
      c.className = '';
      c.setAttribute('aria-label', 'Zeile ' + (Math.floor(i / N) + 1) + ', Spalte ' + (i % N + 1) + ': ' + t);
      c.tabIndex = i ? -1 : 0;
    });
    list.innerHTML = P[n].w.map(function (w) { return '<li>' + w + '</li>'; }).join('');
    line.innerHTML = P[n].s.split('|').map(function (part) { return '<span>' + part.split(' ').map(function (w) { return '<span>' + w.replace(/[A-ZÄÖÜ]/g, '<i></i>') + '</span>'; }).join('') + '</span>'; }).join('');
    say('');
    help.hidden = false;
    next.hidden = true;
  }

  cells.forEach(function (c, i) {
    c.addEventListener('click', function () {
      if (drawn) { drawn = false; return; }
      if (help.hidden) return;
      if (first === null) { begin(i); say(''); }
      else if (first === i) begin(null);
      else check(first, i);
    });
    c.addEventListener('keydown', function (e) {
      var to = { ArrowRight: i % N < N - 1 ? i + 1 : i, ArrowLeft: i % N ? i - 1 : i, ArrowDown: i + N < N * N ? i + N : i, ArrowUp: i >= N ? i - N : i }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      c.tabIndex = -1; cells[to].tabIndex = 0; cells[to].focus();
    });
  });
  // drawing across a word (with a finger only sideways, so that the page can still be scrolled up and down)
  var trace = null;
  function under(e) { var t = document.elementFromPoint(e.clientX, e.clientY); return cells.indexOf(t); }
  function stop() { if (trace) { trace.remove(); trace = null; } down = null; }
  grid.addEventListener('pointerdown', function (e) { if (help.hidden) return; down = cells.indexOf(e.target); if (down < 0) down = null; drawn = false; });
  addEventListener('pointermove', function (e) {
    if (down === null) return;
    var i = under(e), r = i >= 0 && i !== down && run(down, i);
    if (trace) { trace.remove(); trace = null; }
    if (r) trace = capsule(r, 'wn-zug');
  });
  addEventListener('pointerup', function (e) {
    var a = down, i = a === null ? -1 : under(e), was = trace;
    stop();
    if (a !== null && was && i >= 0 && i !== a) { drawn = true; setTimeout(function () { drawn = false; }, 60); check(a, i); }
  });
  addEventListener('pointercancel', stop);
  help.addEventListener('click', function () {
    var g = P[now], w = g.w.filter(function (x) { return !found[x]; })[0], a, d, i, r;
    for (a = 0; a < N * N; a++) for (d = 1; d <= N; d += N - 1) {
      i = a + d * (w.length - 1);
      r = i < N * N && run(a, i);
      if (r && r.length === w.length && r.map(letter).join('') === w) { begin(null); mark(r, w, true); return; }
    }
  });
  next.addEventListener('click', function () { load((now + 1) % P.length); cells[0].focus({ preventScroll: true }); });
  box.classList.add('is-an');
  load(0);
})();
