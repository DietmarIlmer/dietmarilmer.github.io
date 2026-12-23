/* Inspirion (23.12.2026): five odd things in the train compartment. A tap shows the clue; all texts stand in the page as a list. */
(function () {
  'use strict';
  var box = document.querySelector('.bi-spiel');
  if (!box) return;
  var finds = [].slice.call(box.querySelectorAll('.bi-fund')), text = box.querySelector('.bi-text'), dots = box.querySelectorAll('.bi-zahl i'), seen = {}, n = 0;
  box.classList.add('is-an');
  finds.forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-n');
      finds.forEach(function (f) { f.classList.toggle('is-jetzt', f === b); });
      text.textContent = box.querySelector('.bi-liste [data-n="' + k + '"]').textContent;
      if (!seen[k]) {
        seen[k] = true;
        b.classList.add('is-da');
        dots[n].className = 'voll';
        n++;
        if (n === finds.length) { box.classList.add('is-fertig'); box.querySelector('.bi-ende').hidden = false; }
      }
      box.classList.add('hat-fund');
    });
  });
  // the landscape stands still while nobody can see it
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { box.classList.toggle('is-pause', !e[0].isIntersecting); }).observe(box);
})();
