/* Interface language: 中文 (zh) or Tiếng Việt (vi).
   Chosen by ?lang=, then the saved choice, then the browser language. */
(function () {
  var S = {
    zh: {
      'site.name': '印尼语学习笔记',
      'nav.aria': '主导航', 'nav.articles': '文章', 'nav.notebook': '生词本', 'lang.aria': '界面语言',
      'foot.p1': '本站文章为学习用的改写文本或节选，原文版权归原作者和原媒体所有，每篇都附原文链接。词义和译文仅供学习参考，重要内容请以原文为准。',
      'foot.p2': '勾选进度和生词本只保存在你自己的浏览器里，本站不收集任何个人信息。',
      'home.title': '印尼语学习笔记',
      'home.desc': '印尼语精读学习：逐词释义、词根与构词、固定搭配和段落译文，适合中高级学习者。',
      'home.h1': '一篇一篇，读懂真实的印尼语',
      'home.p': '每篇文章都逐词标注了中文释义、词根和词缀构成，固定搭配和重点词单独标出，每段都配有译文。适合有一定基础、想读懂真实材料的学习者。',
      'home.s1': '<b>逐词释义</b>鼠标悬停或手机上点一下单词，可查看中文释义、词根和词缀构成；固定搭配整体标注。',
      'home.s2': '<b>段落译文</b>每段原文下方附中文译文，可逐段展开，也可一键显示全文译文。',
      'home.s3': '<b>重点词与生词本</b>右侧列出本篇重点词，可标记掌握进度；加入生词本的词可集中查看、复制或下载。',
      'home.all': '全部文章', 'home.count': '共 {n} 篇', 'home.nb': '生词本里有 {n} 个词',
      'home.filterAll': '全部', 'home.allCats': '全部领域', 'cat.econ': '宏观经济', 'cat.fin': '金融', 'cat.energy': '能源矿产', 'cat.industry': '工业制造', 'cat.trade': '贸易消费', 'cat.transport': '交通', 'cat.tourism': '旅游', 'cat.tech': '科技数字', 'cat.society': '社会民生', 'cat.health': '医疗健康', 'cat.edu': '教育', 'cat.env': '环境天气', 'cat.agri': '农业食品', 'cat.sport': '体育', 'cat.culture': '文化娱乐',
      'home.empty': '还没有文章。',
      'home.searchPh': '搜索标题、摘要或正文，印尼语、中文都可以', 'home.searchAria': '搜索文章', 'home.searchClear': '清除搜索',
      'home.results': '搜索结果', 'home.found': '找到 {n} 篇', 'home.loadingIdx': '正在加载正文索引…', 'home.noMatch': '没有找到相关文章，换个词试试。', 'home.inBody': '正文',
      'home.recent': '最近阅读', 'home.recentClear': '清除记录', 'home.readTo': '读到 {p}%', 'home.readDone': '已读完',
      'home.agoNow': '刚刚', 'home.agoMin': '{n} 分钟前', 'home.agoHour': '{n} 小时前', 'home.agoDay': '{n} 天前',
      'home.latest': '最新更新', 'home.latestNote': '{d} 新增 {n} 篇', 'home.more': '展开本次全部 {n} 篇', 'home.less': '收起', 'home.newTag': '新',
      'home.words': '{n} 词 · {k} 个重点词', 'home.done': '已掌握 {d} / {n}', 'home.new': '未开始',
      'lv.初级': '初级', 'lv.中级': '中级', 'lv.高级': '高级',
      'read.title': '精读', 'read.loading': '正在加载…',
      'read.notFound': '没有找到这篇文章', 'read.loadFail': '文章数据加载失败', 'read.loadRetry': '文章数据加载失败，请刷新重试',
      'read.back': '返回文章列表', 'read.crumb': '← 全部文章', 'read.words': '{n} 词', 'read.src': '原文链接',
      'read.keys': '重点词高亮', 'read.zhAll': '显示全部译文', 'read.zhAllOff': '收起全部译文', 'read.sayAll': '朗读全文', 'read.stop': '停止',
      'read.how': '电脑上鼠标悬停看词义，点击可固定；手机上点一下词就能看。<span class="d-ph">虚线</span>是固定搭配，<span class="d-key">黄色下划线</span>是重点词，数字和日期也能点。',
      'read.zh': '译文', 'read.zhOff': '收起译文', 'read.say': '朗读',
      'read.prev': '← 上一篇', 'read.next': '下一篇 →', 'read.others': '其他文章',
      'tt.close': '关闭', 'tt.key': '重点', 'tt.adv': '进阶', 'tt.root': '词根', 'tt.none': '（暂无释义）',
      'tt.add': '加入生词本', 'tt.added': '已在生词本', 'tt.say': '发音',
      'num.date': '{y} 年 {m} 月 {d} 日', 'num.dateNote': '印尼日期顺序：日/月/年',
      'num.usd': '（美元）', 'num.note': '印尼写法：. 是千分位，, 是小数点',
      'side.keys': '重点词汇', 'side.tip': '点词条可以在文中定位；掌握了就打勾。标「进阶」的比本篇难度高一级，可以先放一放。', 'side.done': '已掌握 {d} / {n}', 'side.mark': '已掌握 {w}',
      'side.nb': '本篇加入的生词', 'side.nbEmpty': '点文中的词，再点「加入生词本」。', 'side.nbOpen': '打开生词本 →',
      'side.nbAll': '查看全部生词（{n} 个）→', 'side.nbCount': '{n} 个',
      'nb.title': '生词本', 'nb.h2': '我的生词本',
      'nb.note': '生词本只保存在这台设备的浏览器里。换手机或清理浏览器数据前，记得先复制或下载。',
      'nb.search': '搜索单词或中文', 'nb.searchAria': '搜索生词',
      'nb.copy': '复制全部', 'nb.dl': '下载 TXT', 'nb.clear': '清空', 'nb.clearAgain': '再点一次清空',
      'nb.empty': '还没有生词。读文章时点一个词，再点「加入生词本」就会出现在这里。<a href="index.html">去读文章 →</a>',
      'nb.thWord': '单词', 'nb.thMean': '意思', 'nb.thSrc': '出处', 'nb.src': '出处',
      'nb.count': '共 {n} 个', 'nb.filtered': '，筛出 {m} 个', 'nb.say': '发音 {w}', 'nb.del': '删除 {w}',
      'nb.isEmpty': '生词本是空的', 'nb.copied': '已复制，可以粘贴到 Excel 或备忘录', 'nb.copyFail': '复制失败，请改用下载',
      'nb.file': '印尼语生词本.txt',
      '404.title': '页面不存在', '404.text': '页面不存在。<a href="/">回到首页 →</a>'
    },
    vi: {
      'site.name': 'Sổ tay học tiếng Indonesia',
      'nav.aria': 'Điều hướng chính', 'nav.articles': 'Bài đọc', 'nav.notebook': 'Sổ từ', 'lang.aria': 'Ngôn ngữ giao diện',
      'foot.p1': 'Các bài đọc trên trang là văn bản viết lại hoặc trích đoạn phục vụ việc học; bản quyền bài gốc thuộc về tác giả và cơ quan báo chí gốc, mỗi bài đều có đường dẫn đến bài gốc. Nghĩa của từ và bản dịch chỉ để tham khảo khi học, nội dung quan trọng xin căn cứ vào bài gốc.',
      'foot.p2': 'Tiến độ đánh dấu và sổ từ chỉ được lưu trong trình duyệt của bạn; trang web không thu thập bất kỳ thông tin cá nhân nào.',
      'home.title': 'Sổ tay học tiếng Indonesia',
      'home.desc': 'Đọc kỹ tiếng Indonesia: nghĩa tiếng Việt của từng từ, gốc từ và phụ tố, cụm từ cố định và bản dịch từng đoạn, dành cho người học trình độ trung và cao cấp.',
      'home.h1': 'Đọc từng bài, hiểu tiếng Indonesia thật',
      'home.p': 'Mỗi bài đọc đều được chú thích nghĩa tiếng Việt cho từng từ, kèm gốc từ và cấu tạo phụ tố; cụm từ cố định và từ trọng điểm được đánh dấu riêng, mỗi đoạn đều có bản dịch. Phù hợp với người đã có nền tảng và muốn đọc hiểu tài liệu thực tế.',
      'home.s1': '<b>Nghĩa từng từ</b>Di chuột lên một từ, hoặc chạm vào từ trên điện thoại, để xem nghĩa tiếng Việt, gốc từ và cấu tạo phụ tố; cụm từ cố định được chú thích nguyên cụm.',
      'home.s2': '<b>Bản dịch từng đoạn</b>Dưới mỗi đoạn có bản dịch tiếng Việt, có thể mở từng đoạn hoặc hiện toàn bộ bản dịch một lần.',
      'home.s3': '<b>Từ trọng điểm và sổ từ</b>Bên phải liệt kê các từ trọng điểm của bài, có thể đánh dấu đã thuộc; từ đã thêm vào sổ từ có thể xem tập trung, sao chép hoặc tải về.',
      'home.all': 'Tất cả bài đọc', 'home.count': '{n} bài', 'home.nb': 'Sổ từ có {n} từ',
      'home.filterAll': 'Tất cả', 'home.allCats': 'Mọi lĩnh vực', 'cat.econ': 'Kinh tế vĩ mô', 'cat.fin': 'Tài chính', 'cat.energy': 'Năng lượng & khoáng sản', 'cat.industry': 'Công nghiệp', 'cat.trade': 'Thương mại & tiêu dùng', 'cat.transport': 'Giao thông', 'cat.tourism': 'Du lịch', 'cat.tech': 'Công nghệ số', 'cat.society': 'Xã hội & dân sinh', 'cat.health': 'Y tế & sức khỏe', 'cat.edu': 'Giáo dục', 'cat.env': 'Môi trường & thời tiết', 'cat.agri': 'Nông nghiệp & thực phẩm', 'cat.sport': 'Thể thao', 'cat.culture': 'Văn hóa & giải trí',
      'home.empty': 'Chưa có bài đọc nào.',
      'home.searchPh': 'Tìm theo tiêu đề, tóm tắt hoặc nội dung', 'home.searchAria': 'Tìm bài đọc', 'home.searchClear': 'Xóa tìm kiếm',
      'home.results': 'Kết quả tìm kiếm', 'home.found': 'Tìm thấy {n} bài', 'home.loadingIdx': 'Đang tải dữ liệu nội dung…', 'home.noMatch': 'Không tìm thấy bài phù hợp, hãy thử từ khác.', 'home.inBody': 'Nội dung',
      'home.recent': 'Đọc gần đây', 'home.recentClear': 'Xóa lịch sử', 'home.readTo': 'Đã đọc {p}%', 'home.readDone': 'Đã đọc xong',
      'home.agoNow': 'Vừa xong', 'home.agoMin': '{n} phút trước', 'home.agoHour': '{n} giờ trước', 'home.agoDay': '{n} ngày trước',
      'home.latest': 'Mới cập nhật', 'home.latestNote': '{d}: thêm {n} bài', 'home.more': 'Xem tất cả {n} bài của đợt này', 'home.less': 'Thu gọn', 'home.newTag': 'Mới',
      'home.words': '{n} từ · {k} từ trọng điểm', 'home.done': 'Đã thuộc {d} / {n}', 'home.new': 'Chưa bắt đầu',
      'lv.初级': 'Sơ cấp', 'lv.中级': 'Trung cấp', 'lv.高级': 'Cao cấp',
      'read.title': 'Đọc kỹ', 'read.loading': 'Đang tải…',
      'read.notFound': 'Không tìm thấy bài đọc này', 'read.loadFail': 'Không tải được dữ liệu bài đọc', 'read.loadRetry': 'Không tải được dữ liệu bài đọc, vui lòng tải lại trang',
      'read.back': 'quay về danh sách bài đọc', 'read.crumb': '← Tất cả bài đọc', 'read.words': '{n} từ', 'read.src': 'Bài gốc',
      'read.keys': 'Tô sáng từ trọng điểm', 'read.zhAll': 'Hiện toàn bộ bản dịch', 'read.zhAllOff': 'Ẩn toàn bộ bản dịch', 'read.sayAll': 'Đọc to cả bài', 'read.stop': 'Dừng',
      'read.how': 'Trên máy tính, di chuột để xem nghĩa, bấm để giữ thẻ nghĩa; trên điện thoại, chạm vào từ là xem được. <span class="d-ph">Gạch đứt</span> là cụm từ cố định, <span class="d-key">gạch chân vàng</span> là từ trọng điểm; số và ngày tháng cũng bấm được.',
      'read.zh': 'Bản dịch', 'read.zhOff': 'Ẩn bản dịch', 'read.say': 'Đọc to',
      'read.prev': '← Bài trước', 'read.next': 'Bài sau →', 'read.others': 'Bài khác',
      'tt.close': 'Đóng', 'tt.key': 'Trọng điểm', 'tt.adv': 'Nâng cao', 'tt.root': 'Gốc từ', 'tt.none': '(chưa có nghĩa)',
      'tt.add': 'Thêm vào sổ từ', 'tt.added': 'Đã có trong sổ từ', 'tt.say': 'Phát âm',
      'num.date': 'ngày {d} tháng {m} năm {y}', 'num.dateNote': 'Thứ tự ngày tháng của Indonesia: ngày/tháng/năm, giống tiếng Việt',
      'num.usd': ' đô la Mỹ', 'num.note': 'Cách viết giống tiếng Việt: dấu . phân cách hàng nghìn, dấu , là dấu thập phân',
      'side.keys': 'Từ trọng điểm', 'side.tip': 'Bấm vào từ để tìm trong bài; đã thuộc thì đánh dấu. Từ có nhãn «Nâng cao» khó hơn trình độ của bài một bậc, có thể để học sau.', 'side.done': 'Đã thuộc {d} / {n}', 'side.mark': 'Đã thuộc {w}',
      'side.nb': 'Từ đã lưu từ bài này', 'side.nbEmpty': 'Bấm vào một từ trong bài, rồi bấm «Thêm vào sổ từ».', 'side.nbOpen': 'Mở sổ từ →',
      'side.nbAll': 'Xem toàn bộ sổ từ ({n} từ) →', 'side.nbCount': '{n} từ',
      'nb.title': 'Sổ từ', 'nb.h2': 'Sổ từ của tôi',
      'nb.note': 'Sổ từ chỉ được lưu trong trình duyệt trên thiết bị này. Trước khi đổi điện thoại hoặc xóa dữ liệu trình duyệt, hãy sao chép hoặc tải về.',
      'nb.search': 'Tìm từ hoặc nghĩa', 'nb.searchAria': 'Tìm trong sổ từ',
      'nb.copy': 'Sao chép tất cả', 'nb.dl': 'Tải TXT', 'nb.clear': 'Xóa hết', 'nb.clearAgain': 'Bấm lần nữa để xóa hết',
      'nb.empty': 'Chưa có từ nào. Khi đọc bài, bấm vào một từ rồi bấm «Thêm vào sổ từ», từ đó sẽ xuất hiện ở đây. <a href="index.html">Đi đọc bài →</a>',
      'nb.thWord': 'Từ', 'nb.thMean': 'Nghĩa', 'nb.thSrc': 'Nguồn', 'nb.src': 'Nguồn',
      'nb.count': '{n} từ', 'nb.filtered': ', lọc được {m} từ', 'nb.say': 'Phát âm {w}', 'nb.del': 'Xóa {w}',
      'nb.isEmpty': 'Sổ từ đang trống', 'nb.copied': 'Đã sao chép, có thể dán vào Excel hoặc ghi chú', 'nb.copyFail': 'Không sao chép được, hãy dùng nút tải về',
      'nb.file': 'So-tu-tieng-Indonesia.txt',
      '404.title': 'Không tìm thấy trang', '404.text': 'Trang không tồn tại. <a href="/">Về trang chủ →</a>'
    }
  };
  var KEY = 'yxbj-lang';
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(l) { try { localStorage.setItem(KEY, l); } catch (e) {} }
  var lang = null;
  try { var q = new URLSearchParams(location.search).get('lang'); if (q === 'zh' || q === 'vi') { lang = q; save(q); } } catch (e) {}
  if (!lang) { var s = saved(); if (s === 'zh' || s === 'vi') lang = s; }
  if (!lang) lang = /^vi\b/i.test((navigator.languages && navigator.languages[0]) || navigator.language || '') ? 'vi' : 'zh';

  function t(k, vars) {
    var s = (S[lang] && S[lang][k] != null) ? S[lang][k] : (S.zh[k] != null ? S.zh[k] : k);
    if (vars) s = s.replace(/\{(\w+)\}/g, function (m, v) { return vars[v] != null ? vars[v] : m; });
    return s;
  }
  function level(l) { return l ? t('lv.' + l) : ''; }
  function date(d) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || '');
    if (!m || lang !== 'vi') return d || '';
    return +m[3] + '/' + +m[2] + '/' + m[1];
  }
  function apply(root) {
    root = root || document;
    var els = root.querySelectorAll('[data-i18n]');
    for (var i = 0; i < els.length; i++) els[i].textContent = t(els[i].getAttribute('data-i18n'));
    els = root.querySelectorAll('[data-i18n-html]');
    for (i = 0; i < els.length; i++) els[i].innerHTML = t(els[i].getAttribute('data-i18n-html'));
    els = root.querySelectorAll('[data-i18n-ph]');
    for (i = 0; i < els.length; i++) els[i].setAttribute('placeholder', t(els[i].getAttribute('data-i18n-ph')));
    els = root.querySelectorAll('[data-i18n-aria]');
    for (i = 0; i < els.length; i++) els[i].setAttribute('aria-label', t(els[i].getAttribute('data-i18n-aria')));
  }
  function setLang(l) {
    if (l === lang) return;
    save(l);
    try {
      var u = new URL(location.href);
      u.searchParams.set('lang', l);
      location.replace(u.toString());
    } catch (e) { location.reload(); }
  }
  function switcher() {
    var el = document.getElementById('langSw');
    if (!el) return;
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', t('lang.aria'));
    el.innerHTML = '<button type="button" lang="zh-CN" data-l="zh" aria-pressed="' + (lang === 'zh') + '">中文</button>' +
      '<button type="button" lang="vi" data-l="vi" aria-pressed="' + (lang === 'vi') + '">Tiếng Việt</button>';
    el.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-l]') : null;
      if (b) setLang(b.getAttribute('data-l'));
    });
  }

  document.documentElement.lang = lang === 'vi' ? 'vi' : 'zh-CN';
  if (document.title) {
    var tk = document.documentElement.getAttribute('data-title');
    if (tk) document.title = tk === 'home.title' ? t('home.title') : t(tk) + ' · ' + t('site.name');
  }
  var md = document.querySelector('meta[name=description]');
  if (md) md.setAttribute('content', t('home.desc'));
  apply();
  switcher();

  window.I18N = { lang: lang, t: t, level: level, date: date, apply: apply };
})();
