(function () {
  var Y = window.Y, $ = Y.$, esc = Y.esc;
  var CAT = Array.isArray(window.CATALOG) ? window.CATALOG : [];
  var SITE = (window.SITE_CONFIG && window.SITE_CONFIG.name) || '印尼语学习笔记';
  var R = $('art');
  var id = '';
  try { id = new URLSearchParams(location.search).get('a') || ''; } catch (e) {}
  if (!id) id = location.hash.slice(1);

  function fail(m) {
    R.innerHTML = '<p class="empty">' + esc(m) + '，<a href="index.html">返回文章列表</a></p>';
    $('side').hidden = true;
  }
  var known = CAT.some(function (c) { return c.id === id; });
  if (!/^[a-z0-9-]{1,60}$/.test(id) || !known) { fail('没有找到这篇文章'); return; }
  var s = document.createElement('script');
  s.src = 'data/articles/' + id + '.js';
  s.onload = function () {
    var a = window.ARTICLE;
    if (!a || a.id !== id || !Array.isArray(a.paras)) { fail('文章数据加载失败'); return; }
    init(a);
  };
  s.onerror = function () { fail('文章数据加载失败，请刷新重试'); };
  document.body.appendChild(s);

  /* ---------- tokenising and rendering ---------- */
  var RE = /US\$[\d.,]+(?:–[\d.,]+)?|\d+\/\d+\/\d+|\d[\d.,]*\d|\d|[A-Za-zÀ-ÖØ-öø-ÿ]+(?:-[A-Za-zÀ-ÖØ-öø-ÿ]+)*|\s+|[^\s]/g;
  function isWord(t) { return /^[A-Za-zÀ-ÖØ-öø-ÿ]/.test(t); }
  function isSp(t) { return /^\s+$/.test(t); }
  function truthy(v) { return v === true || v === 1 || v === '1'; }
  function str(v, max) { return (typeof v === 'string' ? v : (v == null ? '' : String(v))).slice(0, max || 300); }

  var A = null, PH = [], PHS = [];
  function prep(a) {
    a.dict = a.dict && typeof a.dict === 'object' ? a.dict : {};
    a.phrases = Array.isArray(a.phrases) ? a.phrases : [];
    PH = a.phrases.map(function (p, i) {
      return { i: i, w: str(Array.isArray(p) ? p[0] : '').toLowerCase().split(/\s+/).filter(Boolean), z: str(p && p[1]), k: truthy(p && p[2]) };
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
    if (/^\d+\/\d+\/\d+$/.test(n)) { var d = n.split('/'); return { z: d[2] + ' 年 ' + d[1] + ' 月 ' + d[0] + ' 日', r: '印尼日期顺序：日/月/年' }; }
    var usd = n.indexOf('US$') === 0;
    var en = n.replace('US$', '').split('–').map(function (x) {
      var v = parseFloat(x.replace(/\./g, '').replace(',', '.'));
      return isNaN(v) ? x : v.toLocaleString('en-US', { maximumFractionDigits: 4 });
    });
    return { z: (usd ? 'US$' : '') + en.join('–') + (usd ? '（美元）' : ''), r: '印尼写法：. 是千分位，, 是小数点' };
  }

  /* ---------- page ---------- */
  var allZh = false;
  function init(a) {
    A = a; prep(a);
    document.title = (a.titleZh || a.title) + ' · ' + SITE;
    var c = null;
    CAT.forEach(function (x) { if (x.id === a.id) c = x; });
    var meta = [];
    if (a.topic) meta.push('<span class="tag">' + esc(a.topic) + '</span>');
    if (a.level) meta.push('<span>' + esc(a.level) + '</span>');
    if (c && c.words) meta.push('<span>' + c.words + ' 词</span>');
    if (a.date) meta.push('<span>' + esc(a.date) + '</span>');
    var h = '<p class="crumb"><a href="index.html">← 全部文章</a></p><div class="meta">' + meta.join('') + '</div>' +
      '<h1 class="hl">' + render(a.title || '') + '</h1>' + (a.titleZh ? '<p class="hlzh">' + esc(a.titleZh) + '</p>' : '');
    var src = [];
    if (a.srcNote) src.push(esc(a.srcNote));
    if (a.src && /^https:\/\//.test(a.src)) src.push('<a href="' + esc(a.src) + '" target="_blank" rel="noopener noreferrer">原文链接</a>');
    if (src.length) h += '<p class="src">' + src.join(' · ') + '</p>';
    h += '<div class="tools"><button class="tg" id="tgKey" type="button" aria-pressed="true">重点词高亮</button>' +
      '<button class="tg" id="tgZh" type="button" aria-pressed="false">显示全部译文</button>' +
      '<button class="tg say" id="tgAll" type="button" aria-pressed="false">朗读全文</button></div>' +
      '<p class="how">电脑上鼠标悬停看词义，点击可固定；手机上点一下词就能看。<span class="d-ph">虚线</span>是固定搭配，<span class="d-key">黄色下划线</span>是重点词，数字和日期也能点。</p>';
    h += a.paras.map(function (p, i) {
      return '<div class="para" data-i="' + i + '"><p class="id" lang="id">' + render(p.id) + '</p><div class="pbar">' +
        (p.zh ? '<button class="pb" type="button" data-act="zh">译文</button>' : '') +
        '<button class="pb say" type="button" data-act="say">朗读</button></div><p class="zh">' + esc(p.zh || '') + '</p></div>';
    }).join('');
    h += prevNext(a.id);
    R.innerHTML = h;
    wireTools();
    drawVocab(); drawNB();
  }
  function prevNext(cur) {
    var i = -1;
    CAT.forEach(function (x, n) { if (x.id === cur) i = n; });
    var p = CAT[i - 1], n = CAT[i + 1], h = '';
    if (p) h += '<a class="prev" href="read.html?a=' + encodeURIComponent(p.id) + '">← 上一篇<b>' + esc(p.titleZh || p.title) + '</b></a>';
    if (n) h += '<a class="next" href="read.html?a=' + encodeURIComponent(n.id) + '">下一篇 →<b>' + esc(n.titleZh || n.title) + '</b></a>';
    return h ? '<nav class="pn" aria-label="其他文章">' + h + '</nav>' : '';
  }
  function wireTools() {
    $('tgKey').addEventListener('click', function () {
      var on = document.body.classList.toggle('keys'); this.setAttribute('aria-pressed', on);
    });
    $('tgZh').addEventListener('click', function () {
      allZh = !allZh; this.setAttribute('aria-pressed', allZh); this.textContent = allZh ? '收起全部译文' : '显示全部译文';
      var ps = R.querySelectorAll('.para');
      for (var i = 0; i < ps.length; i++) {
        ps[i].classList.toggle('open', allZh);
        var z = ps[i].querySelector('[data-act=zh]'); if (z) z.textContent = allZh ? '收起译文' : '译文';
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
    if (btn) { sayBtn = btn; sayLabel = btn.textContent; btn.textContent = '停止'; btn.setAttribute('aria-pressed', 'true'); }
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
      return { key: p.w.join(' '), head: el.textContent, z: p.z, k: p.k, parts: p.w };
    }
    if (el.getAttribute('data-n') != null) { var n = numInfo(el.getAttribute('data-n')); return { head: el.getAttribute('data-n'), z: n.z, r: n.r, num: true }; }
    var w = el.getAttribute('data-w'), d = A.dict[w] || ['（暂无释义）', '', ''];
    var r = '';
    if (d[1]) r = '词根 <b>' + esc(d[1]) + '</b>' + (d[2] ? ' · ' + esc(d[2]) : ''); else if (d[2]) r = esc(d[2]);
    return { key: w, head: el.textContent, z: str(d[0]), k: truthy(d[3]), rHtml: r };
  }
  function show(el, pin) {
    var e = entryOf(el);
    var h = '<button class="close" type="button" aria-label="关闭">×</button><div class="h" lang="id">' + esc(e.head) + (e.k ? '<span class="k">重点</span>' : '') + '</div><div class="z">' + esc(e.z) + '</div>';
    if (e.rHtml) h += '<div class="r">' + e.rHtml + '</div>';
    if (e.r) h += '<div class="r">' + esc(e.r) + '</div>';
    if (e.parts) h += '<ul>' + e.parts.map(function (w) { return '<li><b>' + esc(w) + '</b>' + esc(A.dict[w] ? str(A.dict[w][0]) : '') + '</li>'; }).join('') + '</ul>';
    if (pin && !e.num) {
      var has = Y.nbGet().some(function (x) { return x.k === e.key; });
      h += '<div class="acts"><button type="button" data-add data-k="' + esc(e.key) + '" data-z="' + esc(e.z) + '"' + (has ? ' disabled' : '') + '>' + (has ? '已在生词本' : '加入生词本') + '</button>' +
        '<button class="alt say" type="button" data-say="' + esc(e.head) + '">发音</button></div>';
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
      if (act === 'zh') { var o = p.classList.toggle('open'); b.textContent = o ? '收起译文' : '译文'; }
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
      nb.unshift({ k: k, z: b.getAttribute('data-z'), a: A.id, t: A.titleZh || A.title, d: Date.now() });
      Y.nbSet(nb); drawNB();
    }
    b.textContent = '已在生词本'; b.disabled = true;
  });

  /* ---------- side: key words + notebook ---------- */
  var ok = Y.okGet();
  function drawVocab() {
    var list = $('vocab'), seen = [], ids = {};
    var els = R.querySelectorAll('.key');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var k = el.getAttribute('data-p') != null ? 'p' + el.getAttribute('data-p') : 'w' + el.getAttribute('data-w');
      if (!ids[k]) { ids[k] = 1; var e = entryOf(el); seen.push({ id: k, word: e.key, z: e.z }); }
    }
    var done = ok[A.id] || [];
    list.innerHTML = seen.map(function (v, n) {
      var d = done.indexOf(v.id) >= 0;
      return '<li class="' + (d ? 'done' : '') + '"><label><input type="checkbox" data-id="' + esc(v.id) + '"' + (d ? ' checked' : '') +
        ' aria-label="已掌握 ' + esc(v.word) + '"></label><div class="vt"><button class="vw" type="button" lang="id" data-id="' + esc(v.id) + '">' + esc(v.word) +
        '</button> <span class="z">' + esc(v.z) + '</span></div></li>';
    }).join('');
    var c = done.filter(function (x) { return ids[x]; }).length;
    $('cnt').textContent = seen.length ? '已掌握 ' + c + ' / ' + seen.length : '';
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
      return '<li><div class="vt"><span class="vw" lang="id">' + esc(x.k) + '</span> <span class="z">' + esc(x.z) + '</span></div></li>';
    }).join('');
    $('nbEmpty').style.display = mine.length ? 'none' : 'block';
    $('nbCnt').textContent = mine.length ? mine.length + ' 个' : '';
    $('nbAll').textContent = all.length ? '查看全部生词（' + all.length + ' 个）→' : '打开生词本 →';
  }
})();
