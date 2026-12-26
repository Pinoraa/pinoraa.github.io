"""Apply a rewritten article from a JSON file (used when expanding articles).

  python3 tools/apply_rewrite.py rewrite.json [more.json ...]

JSON fields (only "id" and "paras" are required):
  id, paras: [{id, zh, vi}], title, titleZh, titleVi, summary, summaryVi, srcNote, srcNoteVi, date,
  dict: {word: [zh, root, affix, 0, vi, affix_vi]}   new or corrected glosses
  phrases_add: [[text, zh, 0, vi]], phrases_drop: [text, ...]
Own glosses and phrases that no longer occur in the title or text are removed, and the
catalog entry is synced. Afterwards run set_keys.py, shared_dict.py, build_index.py, check.py.
"""
import json
import sys

from sitelib import CATALOG_JS, load_article, load_js, render_tokens, save_article

SYNC = ('title', 'titleZh', 'titleVi', 'summary', 'summaryVi', 'date')


def apply(spec):
    a = load_article(spec['id'])
    for f in ('title', 'titleZh', 'titleVi', 'summary', 'summaryVi', 'srcNote', 'srcNoteVi', 'date'):
        if f in spec:
            a[f] = spec[f]
    a['paras'] = [{'id': p['id'], 'zh': p['zh'], 'vi': p['vi']} for p in spec['paras']]
    a['dict'].update(spec.get('dict', {}))
    drop = {x.lower() for x in spec.get('phrases_drop', [])}
    have = {str(p[0]).lower() for p in a['phrases']}
    a['phrases'] = [p for p in a['phrases'] if str(p[0]).lower() not in drop]
    a['phrases'] += [p for p in spec.get('phrases_add', []) if p[0].lower() not in have]
    texts = [a['title']] + [p['id'] for p in a['paras']]
    joined = ' '.join(texts).lower()
    a['phrases'] = [p for p in a['phrases'] if str(p[0]).lower() in joined]
    used = set()
    for t in texts:
        for kind, k, _ in render_tokens(a, t):
            if kind == 'w':
                used.add(k)
            elif kind == 'ph':
                used.update(str(a['phrases'][k][0]).lower().split())
    a['dict'] = {w: e for w, e in a['dict'].items() if w in used}
    save_article(a)
    cat = load_js(CATALOG_JS, 'window.CATALOG=')
    for c in cat:
        if c['id'] == a['id']:
            for f in SYNC:
                c[f] = a[f]
    with open(CATALOG_JS, 'w', encoding='utf-8') as f:
        f.write('window.CATALOG=' + json.dumps(cat, ensure_ascii=False, indent=1) + ';\n')
    return a


def main():
    for path in sys.argv[1:]:
        a = apply(json.load(open(path, encoding='utf-8')))
        print('applied', a['id'], len(a['paras']), 'paragraphs')


if __name__ == '__main__':
    main()
