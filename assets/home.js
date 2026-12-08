(function () {
  var Y = window.Y, $ = Y.$, esc = Y.esc, I = window.I18N, t = I.t, vi = I.lang === 'vi';
  var CAT = Array.isArray(window.CATALOG) ? window.CATALOG : [];
  var ok = Y.okGet(), nb = Y.nbGet();
  var topic = '', cat = '', q = '', more = false;
  var CATS = ["econ", "fin", "energy", "industry", "trade", "transport", "tourism", "tech", "society", "health", "edu", "env", "agri", "sport", "culture"];
  var BY = {};
  CAT.forEach(function (a) { BY[a.id] = a; });
  var VER = (function () {
    var s = document.querySelector('script[src*="home.js"]');
    var m = s && /[?&]v=([\w.-]+)/.exec(s.getAttribute('src'));
    return m ? m[1] : '';
  })();

  /* ---------- text matching (case- and accent-insensitive) ---------- */
  function norm(s) {
    s = String(s == null ? '' : s).toLowerCase();
    if (s.normalize) s = s.normalize('NFD').replace(/[̀-ͯ]/g, '');
    return s.replace(/đ/g, 'd');
  }
  function hl(s, terms) {
    s = String(s == null ? '' : s);
    if (!terms.length) return esc(s);
    var n = norm(s);
    if (n.length !== s.length) return esc(s);
    var m = [];
    terms.forEach(function (w) {
      for (var i = n.indexOf(w); i > -1; i = n.indexOf(w, i + w.length)) m.push([i, i + w.length]);
    });
    if (!m.length) return esc(s);
    m.sort(function (x, y) { return x[0] - y[0]; });
    var out = '', p = 0;
    m.forEach(function (r) {
      if (r[1] <= p) return;
      var a = Math.max(r[0], p);
      out += esc(s.slice(p, a)) + '<mark>' + esc(s.slice(a, r[1])) + '</mark>';
      p = r[1];
    });
    return out + esc(s.slice(p));
  }
  var META = {};
  CAT.forEach(function (a) {
    META[a.id] = {
      title: norm(a.title),
      other: norm([a.titleZh, a.titleVi, a.topic, a.topicVi, a.summary, a.summaryVi, a.id, a.cat ? t('cat.' + a.cat) : ''].join('\n'))
    };
  });

  /* Full text is loaded only when someone searches (data/search.js, built with the articles). */
  var RAW = null, BODY = null, loading = false;
  function loadIdx() {
    if (BODY || loading) return;
    loading = true;
    var s = document.createElement('script');
    s.src = 'data/search.js' + (VER ? '?v=' + VER : '');
    s.onload = function () {
      RAW = window.SEARCH_IDX || {}; BODY = {};
      for (var k in RAW) if (Object.prototype.hasOwnProperty.call(RAW, k)) BODY[k] = norm(RAW[k]);
      loading = false;
      if (q) list();
    };
    s.onerror = function () { loading = false; };
    document.body.appendChild(s);
  }
  function terms() { return norm(q).split(/\s+/).filter(Boolean); }
  function snippet(id, ts) {
    if (!RAW || !RAW[id]) return '';
    var raw = RAW[id], n = BODY[id], at = -1, w = '';
    ts.forEach(function (x) { var i = n.indexOf(x); if (i > -1 && (at < 0 || i < at)) { at = i; w = x; } });
    if (at < 0) return '';
    var a = Math.max(0, at - 28), b = Math.min(raw.length, at + w.length + 60);
    var nl = raw.lastIndexOf('\n', at); if (nl >= a) a = nl + 1;
    var nr = raw.indexOf('\n', at); if (nr > -1 && nr < b) b = nr;
    return (a > 0 && raw[a - 1] !== '\n' ? '…' : '') + hl(raw.slice(a, b), ts) + (b < raw.length && raw[b] !== '\n' ? '…' : '');
  }
  function search(items) {
    var ts = terms(), res = [];
    items.forEach(function (a) {
      var m = META[a.id], body = BODY && BODY[a.id] || '', score = 0, inBody = false;
      for (var i = 0; i < ts.length; i++) {
        var w = ts[i];
        if (m.title.indexOf(w) > -1) score += 3;
        else if (m.other.indexOf(w) > -1) score += 2;
        else if (body.indexOf(w) > -1) { score += 1; inBody = true; }
        else return;
      }
      res.push({ a: a, s: score, b: inBody });
    });
    res.sort(function (x, y) { return y.s - x.s || (y.a.date || '').localeCompare(x.a.date || ''); });
    return res;
  }

  /* ---------- latest update: everything that went online on the most recent update day ---------- */
  var lastDay = '';
  CAT.forEach(function (a) { var d = (a.added || '').slice(0, 10); if (d > lastDay) lastDay = d; });
  var FRESH = lastDay ? CAT.filter(function (a) { return (a.added || '').slice(0, 10) === lastDay; }) : [];
  FRESH.sort(function (x, y) { return (y.added || '').localeCompare(x.added || '') || (y.date || '').localeCompare(x.date || ''); });
  if (FRESH.length === CAT.length) FRESH = [];
  var isFresh = {};
  FRESH.forEach(function (a) { isFresh[a.id] = 1; });

  /* ---------- cards ---------- */
  function card(a, ts, extra, noNew) {
    ts = ts || [];
    var done = (ok[a.id] || []).length, n = a.keys || 0;
    if (done > n) done = n;
    var pct = n ? Math.round(done / n * 100) : 0;
    var tp = vi ? (a.topicVi || a.topic) : a.topic;
    var tr = vi ? (a.titleVi || a.titleZh) : a.titleZh;
    var sm = vi ? (a.summaryVi || a.summary) : a.summary;
    return '<a class="art" href="read.html?a=' + encodeURIComponent(a.id) + '">' +
      '<div class="meta">' + (isFresh[a.id] && !noNew ? '<span class="newb">' + esc(t('home.newTag')) + '</span>' : '') +
      (tp ? '<span class="tag">' + hl(tp, ts) + '</span>' : '') +
      (a.level ? '<span>' + esc(I.level(a.level)) + '</span>' : '') + (a.date ? '<span>' + esc(I.date(a.date)) + '</span>' : '') + '</div>' +
      '<h3 lang="id">' + hl(a.title, ts) + '</h3><p class="zh">' + hl(tr, ts) + '</p>' +
      (sm ? '<p class="sum">' + hl(sm, ts) + '</p>' : '') + (extra || '') +
      '<div class="af"><div class="row"><span>' + esc(t('home.words', { n: a.words || 0, k: n })) + '</span>' +
      '<span>' + esc(done ? t('home.done', { d: done, n: n }) : t('home.new')) + '</span></div>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div></div></a>';
  }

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

  function ago(ms) {
    var s = (Date.now() - ms) / 1000;
    if (s < 60) return t('home.agoNow');
    if (s < 3600) return t('home.agoMin', { n: Math.floor(s / 60) });
    if (s < 86400) return t('home.agoHour', { n: Math.floor(s / 3600) });
    return t('home.agoDay', { n: Math.floor(s / 86400) });
  }
  function recent() {
    var el = $('recent'); if (!el) return;
    var r = Y.recGet().filter(function (x) { return BY[x.id]; }).slice(0, 6);
    if (!r.length || q) { el.hidden = true; return; }
    el.hidden = false;
    $('recentList').innerHTML = r.map(function (x) {
      var a = BY[x.id], tr = vi ? (a.titleVi || a.titleZh) : a.titleZh, p = Math.min(100, x.p || 0);
      return '<a class="rc" href="read.html?a=' + encodeURIComponent(a.id) + '&amp;resume=1">' +
        '<b lang="id">' + esc(a.title) + '</b><span>' + esc(tr) + '</span>' +
        '<small>' + esc(ago(x.t)) + ' · ' + esc(p >= 95 ? t('home.readDone') : t('home.readTo', { p: p })) + '</small>' +
        '<i class="bar"><i style="width:' + p + '%"></i></i></a>';
    }).join('');
  }
  function latest() {
    var el = $('latest'); if (!el) return;
    if (!FRESH.length || q) { el.hidden = true; return; }
    el.hidden = false;
    $('latestNote').textContent = t('home.latestNote', { d: I.date(lastDay), n: FRESH.length });
    var show = more ? FRESH : FRESH.slice(0, 6);
    $('latestList').innerHTML = show.map(function (a) { return card(a, [], '', true); }).join('');
    var b = $('latestMore');
    b.hidden = FRESH.length <= 6;
    b.textContent = more ? t('home.less') : t('home.more', { n: FRESH.length });
  }
  function list() {
    var items = CAT.filter(function (a) { return (!topic || a.level === topic) && (!cat || a.cat === cat); });
    var ts = terms();
    $('allHead').textContent = ts.length ? t('home.results') : t('home.all');
    if (ts.length) {
      var res = search(items);
      $('sstat').hidden = false;
      $('sstat').textContent = t('home.found', { n: res.length }) + (BODY ? '' : ' · ' + t('home.loadingIdx'));
      if (!res.length) { $('list').innerHTML = '<p class="empty">' + esc(t('home.noMatch')) + '</p>'; return; }
      $('list').innerHTML = res.map(function (r) {
        var sn = r.b ? snippet(r.a.id, ts) : '';
        return card(r.a, ts, sn ? '<p class="snip"><span>' + esc(t('home.inBody')) + '</span>' + sn + '</p>' : '');
      }).join('');
      return;
    }
    $('sstat').hidden = true;
    if (!items.length) { $('list').innerHTML = '<p class="empty">' + esc(t('home.empty')) + '</p>'; return; }
    $('list').innerHTML = items.map(function (a) { return card(a); }).join('');
  }
  function syncUrl() {
    try {
      var u = new URL(location.href);
      if (q) u.searchParams.set('q', q); else u.searchParams.delete('q');
      history.replaceState(null, '', u.toString());
    } catch (e) {}
  }

  /* ---------- events ---------- */
  $('filters').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    topic = b.getAttribute('data-t') || ''; filters(); list();
  });
  if ($('cats')) $('cats').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    cat = b.getAttribute('data-c') || ''; cats(); list();
  });
  var box = $('q'), deb = 0;
  function onQ() {
    q = box.value.trim();
    $('qClear').hidden = !box.value;
    if (q) loadIdx();
    recent(); latest(); list(); syncUrl();
  }
  box.addEventListener('input', function () { clearTimeout(deb); deb = setTimeout(onQ, 160); });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { box.value = ''; onQ(); }
    if (e.key === 'Enter') {
      clearTimeout(deb); onQ(); box.blur();
      if (q) $('allHead').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
  box.addEventListener('focus', loadIdx);
  $('qClear').addEventListener('click', function () { box.value = ''; onQ(); box.focus(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && document.activeElement !== box && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '')) {
      e.preventDefault(); box.focus();
    }
  });
  $('recentClear').addEventListener('click', function () { Y.recSet([]); recent(); });
  $('latestMore').addEventListener('click', function () {
    more = !more; latest();
    if (!more) $('latest').scrollIntoView({ block: 'start' });
  });

  try { q = (new URLSearchParams(location.search).get('q') || '').trim(); } catch (e) {}
  if (q) { box.value = q; $('qClear').hidden = false; loadIdx(); }
  stat(); cats(); filters(); recent(); latest(); list();
  /* Coming back with the browser's Back button: refresh reading history and progress. */
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) { ok = Y.okGet(); nb = Y.nbGet(); stat(); recent(); latest(); list(); }
  });
})();
