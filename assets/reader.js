(function () {
  var Y = window.Y, $ = Y.$, esc = Y.esc, I = window.I18N, t = I.t, vi = I.lang === 'vi';
  var CAT = Array.isArray(window.CATALOG) ? window.CATALOG : [];
  var SITE = t('site.name');
  var R = $('art');
  var id = '';
  try { id = new URLSearchParams(location.search).get('a') || ''; } catch (e) {}
  if (!id) id = location.hash.slice(1);

  function fail(m) {
    R.innerHTML = '<p class="empty">' + esc(m) + (vi ? ', ' : '，') + '<a href="index.html">' + esc(t('read.back')) + '</a></p>';
    $('side').hidden = true;
  }
  var known = CAT.some(function (c) { return c.id === id; });
  if (!/^[a-z0-9-]{1,60}$/.test(id) || !known) { fail(t('read.notFound')); return; }
  var s = document.createElement('script');
  s.src = 'data/articles/' + id + '.js';
  s.onload = function () {
    var a = window.ARTICLE;
    if (!a || a.id !== id || !Array.isArray(a.paras)) { fail(t('read.loadFail')); return; }
    init(a);
  };
  s.onerror = function () { fail(t('read.loadRetry')); };
  document.body.appendChild(s);

  /* ---------- tokenising and rendering ---------- */
  var RE = /US\$[\d.,]+(?:–[\d.,]+)?|\d+\/\d+\/\d+|\d[\d.,]*\d|\d|[A-Za-zÀ-ÖØ-öø-ÿ]+(?:-[A-Za-zÀ-ÖØ-öø-ÿ]+)*|\s+|[^\s]/g;
  function isWord(t) { return /^[A-Za-zÀ-ÖØ-öø-ÿ]/.test(t); }
  function isSp(t) { return /^\s+$/.test(t); }
  function truthy(v) { return v === true || v === 1 || v === '1'; }
  function str(v, max) { return (typeof v === 'string' ? v : (v == null ? '' : String(v))).slice(0, max || 300); }

  var A = null, PH = [], PHS = [], ADV = {};
  function prep(a) {
    /* key words one level above the article ("进阶"), listed by tools/set_keys.py */
    ADV = {};
    if (Array.isArray(a.adv)) a.adv.forEach(function (x) { ADV[str(x).toLowerCase()] = 1; });
    a.dict = a.dict && typeof a.dict === 'object' ? a.dict : {};
    /* words the article does not gloss itself come from the shared dictionary (data/dict.js) */
    var S = window.SHARED_DICT, own = Object.prototype.hasOwnProperty;
    if (S && typeof S === 'object') for (var w in S) if (own.call(S, w) && !own.call(a.dict, w)) a.dict[w] = S[w];
    a.phrases = Array.isArray(a.phrases) ? a.phrases : [];
    PH = a.phrases.map(function (p, i) {
      return { i: i, w: str(Array.isArray(p) ? p[0] : '').toLowerCase().split(/\s+/).filter(Boolean), z: str(p && ((vi && p[3]) || p[1])), k: truthy(p && p[2]) };
    }).filter(function (p) { return p.w.length > 1; });
    PHS = PH.slice().sort(function (x, y) { return y.w.length - x.w.length; });
  }
  function render(text) {
    var T = String(text).match(RE) || [], out = '', i = 0;
    while (i < T.length) {
      var t = T[i];
      if (/^(US\$|\d)/.test(t) && /[.,\/]|US\$/.test(t)) {
        out += '<span class="w num" data-n="' + esc(t) + '">' + esc(t) + '</span>';
      } else if (isWord(t)) {
        var hit = null;
        for (var q = 0; q < PHS.length; q++) {
          var p = PHS[q], j = i, k = 0, end = i, okk = true;
          while (k < p.w.length) {
            if (j >= T.length) { okk = false; break; }
            if (k > 0 && isSp(T[j])) { j++; continue; }
            if (T[j].toLowerCase() !== p.w[k]) { okk = false; break; }
            end = j; k++; j++;
          }
          if (okk) { hit = { p: p, end: end }; break; }
        }
        if (hit) {
          out += '<span class="ph' + (hit.p.k ? ' key' : '') + '" data-p="' + hit.p.i + '">' + esc(T.slice(i, hit.end + 1).join('')) + '</span>';
          i = hit.end + 1; continue;
        }
        var d = A.dict[t.toLowerCase()];
        out += '<span class="w' + (d && truthy(d[3]) ? ' key' : '') + '" data-w="' + esc(t.toLowerCase()) + '">' + esc(t) + '</span>';
      } else out += esc(t);
      i++;
    }
    return out;
  }
  function numInfo(n) {
    if (/^\d+\/\d+\/\d+$/.test(n)) { var d = n.split('/'); return { z: t('num.date', { y: d[2], m: d[1], d: d[0] }), r: t('num.dateNote') }; }
    var usd = n.indexOf('US$') === 0;
    if (vi) return { z: n.replace('US$', '') + (usd ? t('num.usd') : ''), r: t('num.note') };
    var en = n.replace('US$', '').split('–').map(function (x) {
      var v = parseFloat(x.replace(/\./g, '').replace(',', '.'));
      return isNaN(v) ? x : v.toLocaleString('en-US', { maximumFractionDigits: 4 });
    });
    return { z: (usd ? 'US$' : '') + en.join('–') + (usd ? t('num.usd') : ''), r: t('num.note') };
  }

  /* ---------- page ---------- */
  var allZh = false;
  function init(a) {
    A = a; prep(a);
    var TR = vi ? (a.titleVi || a.titleZh) : a.titleZh;
    document.title = (TR || a.title) + ' · ' + SITE;
    var c = null;
    CAT.forEach(function (x) { if (x.id === a.id) c = x; });
    var meta = [];
    var tp = vi ? (a.topicVi || a.topic) : a.topic;
    if (tp) meta.push('<span class="tag">' + esc(tp) + '</span>');
    if (a.level) meta.push('<span>' + esc(I.level(a.level)) + '</span>');
    if (c && c.words) meta.push('<span>' + esc(t('read.words', { n: c.words })) + '</span>');
    if (a.date) meta.push('<span>' + esc(I.date(a.date)) + '</span>');
    var h = '<p class="crumb"><a href="index.html">' + esc(t('read.crumb')) + '</a></p><div class="meta">' + meta.join('') + '</div>' +
      '<h1 class="hl" lang="id">' + render(a.title || '') + '</h1>' + (TR ? '<p class="hlzh">' + esc(TR) + '</p>' : '');
    var src = [];
    var sn = vi ? (a.srcNoteVi || a.srcNote) : a.srcNote;
    if (sn) src.push(esc(sn));
    if (a.src && /^https:\/\//.test(a.src)) src.push('<a href="' + esc(a.src) + '" target="_blank" rel="noopener noreferrer">' + esc(t('read.src')) + '</a>');
    if (src.length) h += '<p class="src">' + src.join(' · ') + '</p>';
    h += '<div class="tools"><button class="tg" id="tgKey" type="button" aria-pressed="true">' + esc(t('read.keys')) + '</button>' +
      '<button class="tg" id="tgZh" type="button" aria-pressed="false">' + esc(t('read.zhAll')) + '</button>' +
      '<button class="tg say" id="tgAll" type="button" aria-pressed="false">' + esc(t('read.sayAll')) + '</button></div>' +
      '<p class="how">' + t('read.how') + '</p>';
    h += a.paras.map(function (p, i) {
      var tx = vi ? (p.vi || p.zh) : p.zh;
      return '<div class="para" data-i="' + i + '"><p class="id" lang="id">' + render(p.id) + '</p><div class="pbar">' +
        (tx ? '<button class="pb" type="button" data-act="zh">' + esc(t('read.zh')) + '</button>' : '') +
        '<button class="pb say" type="button" data-act="say">' + esc(t('read.say')) + '</button></div><p class="zh">' + esc(tx || '') + '</p></div>';
    }).join('');
    h += prevNext(a.id);
    R.innerHTML = h;
    wireTools();
    drawVocab(); drawNB();
    track(a.id);
  }
  /* ---------- recently read (shown on the home page) ---------- */
  function track(aid) {
    var list = Y.recGet(), old = null;
    list = list.filter(function (x) { if (x.id === aid) { old = x; return false; } return true; });
    var e = { id: aid, t: Date.now(), p: old ? old.p || 0 : 0, y: old ? old.y || 0 : 0 };
    list.unshift(e); Y.recSet(list);
    var resume = false;
    try { resume = new URLSearchParams(location.search).get('resume') === '1'; } catch (er) {}
    if (resume && e.y > 0.02) {
      setTimeout(function () {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        if (max > 0) window.scrollTo(0, Math.round(e.y * max));
      }, 60);
    }
    var tm = 0;
    function save() {
      tm = 0;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var y = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 1;
      e.y = y; e.p = Math.max(e.p || 0, Math.round(y * 100));
      var l = Y.recGet().filter(function (x) { return x.id !== aid; });
      l.unshift(e); Y.recSet(l);
    }
    var moved = false;
    window.addEventListener('scroll', function () { moved = true; if (!tm) tm = setTimeout(save, 400); }, { passive: true });
    window.addEventListener('pagehide', function () { if (moved) save(); });
    setTimeout(function () { if (document.documentElement.scrollHeight <= window.innerHeight + 4) save(); }, 800);
  }
  function prevNext(cur) {
    var i = -1;
    CAT.forEach(function (x, n) { if (x.id === cur) i = n; });
    var p = CAT[i - 1], n = CAT[i + 1], h = '';
    if (p) h += '<a class="prev" href="read.html?a=' + encodeURIComponent(p.id) + '">' + esc(t('read.prev')) + '<b>' + esc((vi ? p.titleVi : p.titleZh) || p.titleZh || p.title) + '</b></a>';
    if (n) h += '<a class="next" href="read.html?a=' + encodeURIComponent(n.id) + '">' + esc(t('read.next')) + '<b>' + esc((vi ? n.titleVi : n.titleZh) || n.titleZh || n.title) + '</b></a>';
    return h ? '<nav class="pn" aria-label="' + esc(t('read.others')) + '">' + h + '</nav>' : '';
  }
  function wireTools() {
    $('tgKey').addEventListener('click', function () {
      var on = document.body.classList.toggle('keys'); this.setAttribute('aria-pressed', on);
    });
    $('tgZh').addEventListener('click', function () {
      allZh = !allZh; this.setAttribute('aria-pressed', allZh); this.textContent = allZh ? t('read.zhAllOff') : t('read.zhAll');
      var ps = R.querySelectorAll('.para');
      for (var i = 0; i < ps.length; i++) {
        ps[i].classList.toggle('open', allZh);
        var z = ps[i].querySelector('[data-act=zh]'); if (z) z.textContent = allZh ? t('read.zhOff') : t('read.zh');
      }
    });
    $('tgAll').addEventListener('click', function () {
      var b = this;
      if (sayBtn === b) { Y.stop(); reset(); return; }
      say(A.paras.map(function (p) { return p.id; }).join('\n'), b);
    });
  }

  /* ---------- speech ---------- */
  var sayBtn = null, sayLabel = '';
  function reset() {
    if (sayBtn) { sayBtn.textContent = sayLabel; sayBtn.setAttribute('aria-pressed', 'false'); }
    sayBtn = null;
  }
  function say(text, btn) {
    reset();
    if (btn) { sayBtn = btn; sayLabel = btn.textContent; btn.textContent = t('read.stop'); btn.setAttribute('aria-pressed', 'true'); }
    if (!Y.speak(text, function () { if (sayBtn === btn) reset(); })) reset();
  }

  /* ---------- word card ---------- */
  var tt = $('tt'), pinned = null, hov = null;
  var sheetMQ = window.matchMedia ? window.matchMedia('(hover: none), (max-width: 700px)') : null;
  function sheet() { return !!(sheetMQ && sheetMQ.matches); }
  function entryOf(el) {
    if (el.getAttribute('data-p') != null) {
      var pi = +el.getAttribute('data-p'), p = null;
      PH.forEach(function (x) { if (x.i === pi) p = x; });
      return { key: p.w.join(' '), head: el.textContent, z: p.z, k: p.k, adv: p.k && !!ADV[p.w.join(' ')], parts: p.w };
    }
    if (el.getAttribute('data-n') != null) { var n = numInfo(el.getAttribute('data-n')); return { head: el.getAttribute('data-n'), z: n.z, r: n.r, num: true }; }
    var w = el.getAttribute('data-w'), d = A.dict[w] || [t('tt.none'), '', ''];
    var z = vi ? (d[4] || d[0]) : d[0], af = vi ? (d[5] != null ? d[5] : d[2]) : d[2];
    var r = '';
    if (d[1]) r = esc(t('tt.root')) + ' <b>' + esc(d[1]) + '</b>' + (af ? ' · ' + esc(af) : ''); else if (af) r = esc(af);
    return { key: w, head: el.textContent, z: str(z), k: truthy(d[3]), adv: truthy(d[3]) && !!ADV[w], rHtml: r };
  }
  function show(el, pin) {
    var e = entryOf(el);
    var h = '<button class="close" type="button" aria-label="' + esc(t('tt.close')) + '">×</button><div class="h" lang="id">' + esc(e.head) + (e.k ? '<span class="k">' + esc(t('tt.key')) + '</span>' : '') + (e.adv ? '<span class="k adv">' + esc(t('tt.adv')) + '</span>' : '') + '</div><div class="z">' + esc(e.z) + '</div>';
    if (e.rHtml) h += '<div class="r">' + e.rHtml + '</div>';
    if (e.r) h += '<div class="r">' + esc(e.r) + '</div>';
    if (e.parts) h += '<ul>' + e.parts.map(function (w) { return '<li><b>' + esc(w) + '</b>' + esc(A.dict[w] ? str((vi && A.dict[w][4]) || A.dict[w][0]) : '') + '</li>'; }).join('') + '</ul>';
    if (pin && !e.num) {
      var has = Y.nbGet().some(function (x) { return x.k === e.key; });
      h += '<div class="acts"><button type="button" data-add data-k="' + esc(e.key) + '"' + (has ? ' disabled' : '') + '>' + esc(has ? t('tt.added') : t('tt.add')) + '</button>' +
        '<button class="alt say" type="button" data-say="' + esc(e.head) + '">' + esc(t('tt.say')) + '</button></div>';
    }
    tt.innerHTML = h;
    var sh = pin && sheet();
    tt.className = 'show' + (pin ? ' pin' : '') + (sh ? ' sheet' : '');
    var r = el.getBoundingClientRect();
    if (sh) {
      var th = tt.offsetHeight;
      if (r.bottom > window.innerHeight - th - 12) window.scrollBy(0, r.bottom - (window.innerHeight - th) + 24);
      return;
    }
    var vw = document.documentElement.clientWidth, tw = tt.offsetWidth, th2 = tt.offsetHeight;
    var x = Math.max(12, Math.min(r.left + r.width / 2 - tw / 2, vw - tw - 12)), y = r.bottom + 8;
    if (r.bottom + th2 + 8 > window.innerHeight && r.top - th2 - 8 > 0) y = r.top - th2 - 8;
    tt.style.left = (x + window.pageXOffset) + 'px'; tt.style.top = (y + window.pageYOffset) + 'px';
  }
  function hide() { tt.className = ''; hov = null; }
  function unpin() { if (pinned) pinned.classList.remove('on'); pinned = null; hide(); }
  function pin(el) { if (pinned) pinned.classList.remove('on'); pinned = el; el.classList.add('on'); show(el, true); }
  function target(e) { var t = e.target.closest ? e.target.closest('.ph,.w') : null; return t && R.contains(t) ? t : null; }

  R.addEventListener('pointerover', function (e) {
    if (e.pointerType !== 'mouse' || pinned) return;
    var t = target(e); if (t && t !== hov) { hov = t; show(t, false); }
  });
  R.addEventListener('pointerout', function (e) {
    if (e.pointerType !== 'mouse' || pinned) return;
    var t = target(e); if (t && !t.contains(e.relatedTarget)) hide();
  });
  R.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (b) {
      var act = b.getAttribute('data-act'), p = b.closest('.para');
      if (act === 'zh') { var o = p.classList.toggle('open'); b.textContent = o ? t('read.zhOff') : t('read.zh'); }
      else if (act === 'say') { if (sayBtn === b) { Y.stop(); reset(); } else say(A.paras[+p.getAttribute('data-i')].id, b); }
      return;
    }
    var t = target(e); if (!t) return;
    e.stopPropagation();
    if (pinned === t) { unpin(); return; }
    pin(t);
  });
  document.addEventListener('click', function (e) { if (pinned && !tt.contains(e.target)) unpin(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') unpin(); });
  window.addEventListener('resize', function () { if (pinned) show(pinned, true); else hide(); });
  tt.addEventListener('click', function (e) {
    e.stopPropagation();
    if (e.target.closest('.close')) { unpin(); return; }
    var s2 = e.target.closest('[data-say]'); if (s2) { Y.speak(s2.getAttribute('data-say')); return; }
    var b = e.target.closest('[data-add]'); if (!b) return;
    var nb = Y.nbGet(), k = b.getAttribute('data-k');
    if (!nb.some(function (x) { return x.k === k; })) {
      nb.unshift(Object.assign({ k: k, a: A.id, t: A.titleZh || A.title, tv: A.titleVi || '', d: Date.now() }, means(k)));
      Y.nbSet(nb); drawNB();
    }
    b.textContent = t('tt.added'); b.disabled = true;
  });

  /* both meanings go into the notebook, so it reads right in either language */
  function means(k) {
    var d = A.dict[k];
    if (d) return { z: str(d[0]), v: str(d[4] || '') };
    for (var i = 0; i < PH.length; i++) {
      if (PH[i].w.join(' ') === k) { var p = A.phrases[PH[i].i]; return { z: str(p[1]), v: str(p[3] || '') }; }
    }
    return { z: '', v: '' };
  }

  /* ---------- side: key words + notebook ---------- */
  var ok = Y.okGet();
  function drawVocab() {
    var list = $('vocab'), seen = [], ids = {};
    var els = R.querySelectorAll('.key');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var k = el.getAttribute('data-p') != null ? 'p' + el.getAttribute('data-p') : 'w' + el.getAttribute('data-w');
      if (!ids[k]) { ids[k] = 1; var e = entryOf(el); seen.push({ id: k, word: e.key, z: e.z, adv: e.adv }); }
    }
    var done = ok[A.id] || [];
    list.innerHTML = seen.map(function (v, n) {
      var d = done.indexOf(v.id) >= 0;
      return '<li class="' + (d ? 'done' : '') + '"><label><input type="checkbox" data-id="' + esc(v.id) + '"' + (d ? ' checked' : '') +
        ' aria-label="' + esc(t('side.mark', { w: v.word })) + '"></label><div class="vt"><button class="vw" type="button" lang="id" data-id="' + esc(v.id) + '">' + esc(v.word) +
        '</button>' + (v.adv ? ' <span class="adv">' + esc(t('tt.adv')) + '</span>' : '') + ' <span class="z">' + esc(v.z) + '</span></div></li>';
    }).join('');
    var c = done.filter(function (x) { return ids[x]; }).length;
    $('cnt').textContent = seen.length ? t('side.done', { d: c, n: seen.length }) : '';
  }
  $('vocab').addEventListener('change', function (e) {
    var vid = e.target.getAttribute('data-id'); if (!vid) return;
    ok = Y.okGet();
    var done = (ok[A.id] || []).filter(function (x) { return x !== vid; });
    if (e.target.checked) done.push(vid);
    ok[A.id] = done; Y.okSet(ok); drawVocab();
  });
  $('vocab').addEventListener('click', function (e) {
    var b = e.target.closest('.vw'); if (!b) return;
    var vid = b.getAttribute('data-id');
    var els = vid.charAt(0) === 'p' ? R.querySelectorAll('.ph[data-p="' + vid.slice(1) + '"]')
      : R.querySelectorAll('.w[data-w="' + (window.CSS && CSS.escape ? CSS.escape(vid.slice(1)) : vid.slice(1)) + '"]');
    for (var i = 0; i < els.length; i++) { els[i].classList.remove('flash'); void els[i].offsetWidth; els[i].classList.add('flash'); }
    if (els[0]) els[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  function drawNB() {
    var all = Y.nbGet(), mine = all.filter(function (x) { return x.a === A.id; });
    $('nb').innerHTML = mine.map(function (x) {
      return '<li><div class="vt"><span class="vw" lang="id">' + esc(x.k) + '</span> <span class="z">' + esc(vi ? (x.v || x.z) : x.z) + '</span></div></li>';
    }).join('');
    $('nbEmpty').style.display = mine.length ? 'none' : 'block';
    $('nbCnt').textContent = mine.length ? t('side.nbCount', { n: mine.length }) : '';
    $('nbAll').textContent = all.length ? t('side.nbAll', { n: all.length }) : t('side.nbOpen');
  }
})();
