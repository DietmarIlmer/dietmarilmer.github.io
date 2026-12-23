/* Wichtel Pims (23.12.2026): three messages in secret writing. The list of pictures is the keyboard. The texts of the messages stand here,
   the first one also in the page, so that it can be solved by looking at it even without JavaScript. */
(function () {
  'use strict';
  var box = document.querySelector('.bp-code');
  if (!box) return;
  var ROUNDS = [
    ['Was hat Pims heute gebacken?', 'KEKSE', 'Kekse! Das ganze Haus duftet danach.'],
    ['Wer klopft an die Tür?', 'IGEL', 'Der Igel! Er hat die Kekse gerochen.'],
    ['Was finden die beiden im Wald?', 'SCHATZ', 'Einen Schatz! Du hast alle drei Nachrichten geknackt.']
  ];
  var ask = box.querySelector('.bp-frage'), word = box.querySelector('.bp-wort'), said = box.querySelector('.bp-meldung'), next = box.querySelector('.bp-weiter');
  var keys = [].slice.call(box.querySelectorAll('.bp-liste button')), round = 0, at = 0, sign = {};
  keys.forEach(function (k) { sign[k.getAttribute('data-b')] = [k.querySelector('svg').outerHTML, k.querySelector('.bp-nur').textContent.replace(' bedeutet ', ': ')]; });
  function mark() {
    [].forEach.call(word.children, function (li, i) { li.classList.toggle('is-jetzt', i === at); if (i === at) li.setAttribute('aria-current', 'true'); else li.removeAttribute('aria-current'); });
  }
  function start(n) {
    round = n; at = 0;
    ask.textContent = ROUNDS[n][0];
    word.innerHTML = ROUNDS[n][1].split('').map(function (b) { return '<li>' + sign[b][0] + '<span class="bp-nur">' + sign[b][1] + '</span><b></b></li>'; }).join('');
    said.textContent = '';
    next.hidden = true;
    box.classList.remove('is-fertig');
    mark();
  }
  keys.forEach(function (k) {
    k.addEventListener('click', function () {
      var w = ROUNDS[round][1];
      if (at >= w.length) return;
      if (k.getAttribute('data-b') !== w[at]) {
        k.classList.remove('is-falsch'); void k.offsetWidth; k.classList.add('is-falsch');
        said.textContent = 'Das ist ein anderes Bild. Schau noch einmal genau.';
        return;
      }
      word.children[at].querySelector('b').textContent = w[at];
      word.children[at].classList.add('is-voll');
      said.textContent = '';
      at++;
      mark();
      if (at === w.length) {
        box.classList.add('is-fertig');
        ask.textContent = ROUNDS[round][2];
        said.textContent = 'Geschafft!';
        next.textContent = round < ROUNDS.length - 1 ? 'Nächste Nachricht' : 'Noch einmal von vorne';
        next.hidden = false;
      }
    });
    k.addEventListener('animationend', function () { k.classList.remove('is-falsch'); });
  });
  next.addEventListener('click', function () { start((round + 1) % ROUNDS.length); });
  box.classList.add('is-an');
  mark();

  // the volume that fits today gets a small sign (order a calendar in time: until 10 December)
  function easter(y) { var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), o = h + l - 7 * m + 114; return new Date(y, Math.floor(o / 31) - 1, o % 31 + 1); }
  var t = new Date(), y = t.getFullYear(), m = t.getMonth() + 1, d = t.getDate(), z = 'geburtstag';
  if (m === 11 || (m === 12 && d <= 10)) z = 'advent';
  else if (t >= new Date(y, 1, 15) && t < easter(y)) z = 'ostern';
  else if (m >= 6 && m <= 8) z = 'ferien';
  else if (m === 9 || m === 10) z = 'halloween';
  [].forEach.call(document.querySelectorAll('.bp-baende li[data-zeit="' + z + '"]'), function (li) {
    li.classList.add('is-passend');
    li.querySelector('.bp-alter').insertAdjacentHTML('beforeend', '<span class="bp-passt">' + (z === 'geburtstag' ? 'Passt das ganze Jahr' : 'Passt gerade') + '</span>');
  });
})();
