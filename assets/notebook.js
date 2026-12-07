(function () {
  var Y = window.Y, $ = Y.$, esc = Y.esc;
  var nb = Y.nbGet(), q = '';
  function draw() {
    var items = nb.filter(function (x) {
      return !q || x.k.toLowerCase().indexOf(q) >= 0 || String(x.z || '').indexOf(q) >= 0;
    });
    $('count').textContent = nb.length ? '共 ' + nb.length + ' 个' + (q ? '，筛出 ' + items.length + ' 个' : '') : '';
    $('empty').hidden = nb.length > 0;
    $('wrapT').hidden = !items.length;
    $('rows').innerHTML = items.map(function (x) {
      var i = nb.indexOf(x);
      return '<tr><td class="w0" lang="id">' + esc(x.k) + '</td><td class="z0">' + esc(x.z) + '</td><td class="s0">' +
        (x.a ? '<a href="read.html?a=' + encodeURIComponent(x.a) + '">' + esc(x.t || '出处') + '</a>' : '') + '</td>' +
        '<td class="x0"><button class="x say" type="button" data-say="' + i + '" aria-label="发音 ' + esc(x.k) + '">🔊</button>' +
        '<button class="x" type="button" data-del="' + i + '" aria-label="删除 ' + esc(x.k) + '">×</button></td></tr>';
    }).join('');
  }
  $('q').addEventListener('input', function () { q = this.value.trim().toLowerCase(); draw(); });
  $('rows').addEventListener('click', function (e) {
    var d = e.target.closest('[data-del]');
    if (d) { nb.splice(+d.getAttribute('data-del'), 1); Y.nbSet(nb); draw(); return; }
    var s = e.target.closest('[data-say]');
    if (s) { var x = nb[+s.getAttribute('data-say')]; if (x) Y.speak(x.k); }
  });
  function text() { return nb.map(function (x) { return x.k + '\t' + x.z; }).join('\n'); }
  $('cp').addEventListener('click', function () {
    if (!nb.length) { Y.toast('生词本是空的'); return; }
    var t = text();
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var okk = false; try { okk = document.execCommand('copy'); } catch (e) {}
      ta.remove(); Y.toast(okk ? '已复制，可以粘贴到 Excel 或备忘录' : '复制失败，请改用下载');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () { Y.toast('已复制，可以粘贴到 Excel 或备忘录'); }, fallback);
    } else fallback();
  });
  $('dl').addEventListener('click', function () {
    if (!nb.length) { Y.toast('生词本是空的'); return; }
    var blob = new Blob(['﻿' + text()], { type: 'text/plain;charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = '印尼语生词本.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  });
  var armT = 0;
  $('clr').addEventListener('click', function () {
    var b = this;
    if (!nb.length) return;
    if (!b.classList.contains('arm')) {
      b.classList.add('arm'); b.textContent = '再点一次清空';
      clearTimeout(armT); armT = setTimeout(function () { b.classList.remove('arm'); b.textContent = '清空'; }, 3000);
      return;
    }
    nb = []; Y.nbSet(nb); b.classList.remove('arm'); b.textContent = '清空'; draw();
  });
  draw();
})();
