(function () {
  var Y = window.Y, $ = Y.$, esc = Y.esc;
  var CAT = Array.isArray(window.CATALOG) ? window.CATALOG : [];
  var ok = Y.okGet(), nb = Y.nbGet();
  var topic = '';

  function stat() {
    $('stat').innerHTML = '共 ' + CAT.length + ' 篇' +
      (nb.length ? ' · <a href="notebook.html">生词本里有 ' + nb.length + ' 个词</a>' : '');
  }
  function filters() {
    var ts = [];
    CAT.forEach(function (a) { if (a.level && ts.indexOf(a.level) < 0) ts.push(a.level); });
    var ORD = ['初级', '中级', '高级'];
    ts.sort(function (x, y) { return ORD.indexOf(x) - ORD.indexOf(y); });
    var el = $('filters');
    if (ts.length < 2) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = ['全部'].concat(ts).map(function (t, i) {
      var v = i ? t : '';
      return '<button type="button" data-t="' + esc(v) + '" aria-pressed="' + (v === topic) + '">' + esc(t) + '</button>';
    }).join('');
  }
  function list() {
    var items = CAT.filter(function (a) { return !topic || a.level === topic; });
    if (!items.length) { $('list').innerHTML = '<p class="empty">还没有文章。</p>'; return; }
    $('list').innerHTML = items.map(function (a) {
      var done = (ok[a.id] || []).length, n = a.keys || 0;
      if (done > n) done = n;
      var pct = n ? Math.round(done / n * 100) : 0;
      return '<a class="art" href="read.html?a=' + encodeURIComponent(a.id) + '">' +
        '<div class="meta">' + (a.topic ? '<span class="tag">' + esc(a.topic) + '</span>' : '') +
        (a.level ? '<span>' + esc(a.level) + '</span>' : '') + (a.date ? '<span>' + esc(a.date) + '</span>' : '') + '</div>' +
        '<h3>' + esc(a.title) + '</h3><p class="zh">' + esc(a.titleZh) + '</p>' +
        (a.summary ? '<p class="sum">' + esc(a.summary) + '</p>' : '') +
        '<div class="af"><div class="row"><span>' + (a.words || 0) + ' 词 · ' + n + ' 个重点词</span>' +
        '<span>' + (done ? '已掌握 ' + done + ' / ' + n : '未开始') + '</span></div>' +
        '<div class="bar"><i style="width:' + pct + '%"></i></div></div></a>';
    }).join('');
  }
  $('filters').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    topic = b.getAttribute('data-t') || ''; filters(); list();
  });
  stat(); filters(); list();
})();
