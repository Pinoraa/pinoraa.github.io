(function () {
  var Y = window.Y, $ = Y.$, esc = Y.esc, I = window.I18N, t = I.t, vi = I.lang === 'vi';
  var CAT = Array.isArray(window.CATALOG) ? window.CATALOG : [];
  var ok = Y.okGet(), nb = Y.nbGet();
  var topic = '', cat = '';
  var CATS = ["econ", "fin", "energy", "industry", "trade", "transport", "tourism", "tech", "society", "health", "edu", "env", "agri", "sport", "culture"];

  function stat() {
    $('stat').innerHTML = esc(t('home.count', { n: CAT.length })) +
      (nb.length ? ' · <a href="notebook.html">' + esc(t('home.nb', { n: nb.length })) + '</a>' : '');
  }
  function filters() {
    var ts = [];
    CAT.forEach(function (a) { if (a.level && ts.indexOf(a.level) < 0) ts.push(a.level); });
    var ORD = ['初级', '中级', '高级'];
    ts.sort(function (x, y) { return ORD.indexOf(x) - ORD.indexOf(y); });
    var el = $('filters');
    if (ts.length < 2) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = [''].concat(ts).map(function (v) {
      return '<button type="button" data-t="' + esc(v) + '" aria-pressed="' + (v === topic) + '">' + esc(v ? I.level(v) : t('home.filterAll')) + '</button>';
    }).join('');
  }
  function cats() {
    var el = $('cats'); if (!el) return;
    var cs = CATS.filter(function (c) { return CAT.some(function (a) { return a.cat === c; }); });
    if (cs.length < 2) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = [''].concat(cs).map(function (v) {
      var n = v ? CAT.filter(function (a) { return a.cat === v; }).length : CAT.length;
      return '<button type="button" data-c="' + esc(v) + '" aria-pressed="' + (v === cat) + '">' + esc(v ? t('cat.' + v) : t('home.allCats')) + ' <small>' + n + '</small></button>';
    }).join('');
  }
  function list() {
    var items = CAT.filter(function (a) { return (!topic || a.level === topic) && (!cat || a.cat === cat); });
    if (!items.length) { $('list').innerHTML = '<p class="empty">' + esc(t('home.empty')) + '</p>'; return; }
    $('list').innerHTML = items.map(function (a) {
      var done = (ok[a.id] || []).length, n = a.keys || 0;
      if (done > n) done = n;
      var pct = n ? Math.round(done / n * 100) : 0;
      var tp = vi ? (a.topicVi || a.topic) : a.topic;
      var tr = vi ? (a.titleVi || a.titleZh) : a.titleZh;
      var sm = vi ? (a.summaryVi || a.summary) : a.summary;
      return '<a class="art" href="read.html?a=' + encodeURIComponent(a.id) + '">' +
        '<div class="meta">' + (tp ? '<span class="tag">' + esc(tp) + '</span>' : '') +
        (a.level ? '<span>' + esc(I.level(a.level)) + '</span>' : '') + (a.date ? '<span>' + esc(I.date(a.date)) + '</span>' : '') + '</div>' +
        '<h3 lang="id">' + esc(a.title) + '</h3><p class="zh">' + esc(tr) + '</p>' +
        (sm ? '<p class="sum">' + esc(sm) + '</p>' : '') +
        '<div class="af"><div class="row"><span>' + esc(t('home.words', { n: a.words || 0, k: n })) + '</span>' +
        '<span>' + esc(done ? t('home.done', { d: done, n: n }) : t('home.new')) + '</span></div>' +
        '<div class="bar"><i style="width:' + pct + '%"></i></div></div></a>';
    }).join('');
  }
  $('filters').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    topic = b.getAttribute('data-t') || ''; filters(); list();
  });
  if ($('cats')) $('cats').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    cat = b.getAttribute('data-c') || ''; cats(); list();
  });
  stat(); cats(); filters(); list();
})();
