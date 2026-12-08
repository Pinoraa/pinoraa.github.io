/* Shared helpers: storage, escaping, Indonesian speech (browser built-in), footer. */
(function () {
  var C = window.SITE_CONFIG || {};
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var LS = {
    get: function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  function nbGet() {
    var v = LS.get('yxbj-nb', []);
    if (!Array.isArray(v)) return [];
    return v.filter(function (x) { return x && typeof x.k === 'string'; });
  }
  function nbSet(v) { LS.set('yxbj-nb', v); }
  function okGet() {
    var v = LS.get('yxbj-ok', {});
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  }
  function okSet(v) { LS.set('yxbj-ok', v); }
  /* Recently read: [{id, t: last opened (ms), p: furthest read %, y: last scroll position 0–1}] */
  function recGet() {
    var v = LS.get('yxbj-recent', []);
    if (!Array.isArray(v)) return [];
    return v.filter(function (x) { return x && typeof x.id === 'string' && typeof x.t === 'number'; });
  }
  function recSet(v) { LS.set('yxbj-recent', v.slice(0, 20)); }

  /* Speech: only offered when the browser has an Indonesian voice. */
  var voice = null, waiting = [];
  var synth = ('speechSynthesis' in window) ? window.speechSynthesis : null;
  function pick() {
    if (!synth || voice) return;
    var vs = [];
    try { vs = synth.getVoices() || []; } catch (e) {}
    for (var i = 0; i < vs.length; i++) {
      if (/^(id|in)([-_]|$)/i.test(vs[i].lang || '')) { voice = vs[i]; break; }
    }
    if (voice) {
      document.body.classList.add('has-voice');
      var w = waiting; waiting = [];
      w.forEach(function (f) { try { f(); } catch (e) {} });
    }
  }
  if (synth) {
    if (synth.addEventListener) synth.addEventListener('voiceschanged', pick);
    else synth.onvoiceschanged = pick;
    setTimeout(pick, 0); setTimeout(pick, 1200);
  }
  function onVoice(f) { if (voice) f(); else waiting.push(f); }
  function speak(text, done) {
    if (!voice) return false;
    try {
      synth.cancel();
      var u = new SpeechSynthesisUtterance(String(text).slice(0, 3000));
      u.voice = voice; u.lang = voice.lang; u.rate = 0.9;
      u.onend = u.onerror = function () { if (done) done(); };
      synth.speak(u);
      return true;
    } catch (e) { return false; }
  }
  function stop() { try { if (synth) synth.cancel(); } catch (e) {} }

  var toastT = 0;
  function toast(t) {
    var el = $('toast'); if (!el) return;
    el.textContent = t; el.className = 'show';
    clearTimeout(toastT); toastT = setTimeout(function () { el.className = ''; }, 3200);
  }

  function footer() {
    var el = $('foot'); if (!el) return;
    var I = window.I18N;
    var h = '<p>' + esc(I ? I.t('foot.p1') : '') + '</p><p>' + esc(I ? I.t('foot.p2') : '') + '</p>';
    var b = [];
    if (C.icp) b.push('<a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener">' + esc(C.icp) + '</a>');
    if (C.police) {
      var code = (String(C.police).match(/\d{6,}/) || [''])[0];
      b.push('<a href="https://beian.mps.gov.cn/#/query/webSearch?code=' + esc(code) + '" target="_blank" rel="noopener">' +
        '<img src="assets/beian-police.png" alt="" onerror="this.remove()">' + esc(C.police) + '</a>');
    }
    h += '<p class="beian"><span>© ' + new Date().getFullYear() + ' ' + esc(I ? I.t('site.name') : (C.name || '印尼语学习笔记')) + '</span>' + b.join('') + '</p>';
    el.innerHTML = h;
  }
  document.addEventListener('DOMContentLoaded', footer);

  window.Y = { $: $, esc: esc, LS: LS, nbGet: nbGet, nbSet: nbSet, okGet: okGet, okSet: okSet, recGet: recGet, recSet: recSet,
    onVoice: onVoice, speak: speak, stop: stop, toast: toast };
})();
