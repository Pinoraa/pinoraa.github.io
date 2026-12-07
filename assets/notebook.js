(function () {
  var Y = window.Y, $ = Y.$, esc = Y.esc, I = window.I18N, t = I.t, vi = I.lang === 'vi';
  function mean(x) { return vi ? (x.v || x.z || '') : (x.z || x.v || ''); }
  function ttl(x) { return vi ? (x.tv || x.t) : (x.t || x.tv); }
  var nb = Y.nbGet(), q = '';
  function draw() {
    var items = nb.filter(function (x) {
      return !q || x.k.toLowerCase().indexOf(q) >= 0 || String(x.z || '').indexOf(q) >= 0 || String(x.v || '').toLowerCase().indexOf(q) >= 0;
    });
    $('count').textContent = nb.length ? t('nb.count', { n: nb.length }) + (q ? t('nb.filtered', { m: items.length }) : '') : '';
    $('empty').hidden = nb.length > 0;
    $('wrapT').hidden = !items.length;
    $('rows').innerHTML = items.map(function (x) {
      var i = nb.indexOf(x);
      return '<tr><td class="w0" lang="id">' + esc(x.k) + '</td><td class="z0">' + esc(mean(x)) + '</td><td class="s0">' +
        (x.a ? '<a href="read.html?a=' + encodeURIComponent(x.a) + '">' + esc(ttl(x) || t('nb.src')) + '</a>' : '') + '</td>' +
        '<td class="x0"><button class="x say" type="button" data-say="' + i + '" aria-label="' + esc(t('nb.say', { w: x.k })) + '">🔊</button>' +
        '<button class="x" type="button" data-del="' + i + '" aria-label="' + esc(t('nb.del', { w: x.k })) + '">×</button></td></tr>';
    }).join('');
  }
  $('q').addEventListener('input', function () { q = this.value.trim().toLowerCase(); draw(); });
  $('rows').addEventListener('click', function (e) {
    var d = e.target.closest('[data-del]');
    if (d) { nb.splice(+d.getAttribute('data-del'), 1); Y.nbSet(nb); draw(); return; }
    var s = e.target.closest('[data-say]');
    if (s) { var x = nb[+s.getAttribute('data-say')]; if (x) Y.speak(x.k); }
  });
  function text() { return nb.map(function (x) { return x.k + '\t' + mean(x); }).join('\n'); }
  $('cp').addEventListener('click', function () {
    if (!nb.length) { Y.toast(t('nb.isEmpty')); return; }
    var tx = text();
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = tx; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var okk = false; try { okk = document.execCommand('copy'); } catch (e) {}
      ta.remove(); Y.toast(okk ? t('nb.copied') : t('nb.copyFail'));
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(tx).then(function () { Y.toast(t('nb.copied')); }, fallback);
    } else fallback();
  });
  $('dl').addEventListener('click', function () {
    if (!nb.length) { Y.toast(t('nb.isEmpty')); return; }
    var blob = new Blob(['﻿' + text()], { type: 'text/plain;charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = t('nb.file');
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  });
  var armT = 0;
  $('clr').addEventListener('click', function () {
    var b = this;
    if (!nb.length) return;
    if (!b.classList.contains('arm')) {
      b.classList.add('arm'); b.textContent = t('nb.clearAgain');
      clearTimeout(armT); armT = setTimeout(function () { b.classList.remove('arm'); b.textContent = t('nb.clear'); }, 3000);
      return;
    }
    nb = []; Y.nbSet(nb); b.classList.remove('arm'); b.textContent = t('nb.clear'); draw();
  });
  draw();
})();
