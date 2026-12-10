"""Rebuild data/catalog.js (word and key counts) and data/search.js from the article files.

Run from anywhere:  python3 tools/build_index.py
New article: add its catalog entry by hand (id, titles, topic, cat, level, date,
added, summaries) first; this script fills in "words" and "keys" and the search text.
"""
import json
import sys

from sitelib import CATALOG_JS, SEARCH_JS, article_ids, key_count, load_article, load_js, load_shared, word_count


def search_text(a):
    parts = [a['title'], a.get('titleZh', ''), a.get('titleVi', '')]
    parts += [p['id'] for p in a['paras']]
    parts += [p.get('zh', '') for p in a['paras']]
    parts += [p.get('vi', '') for p in a['paras']]
    return '\n'.join(parts)


def main():
    shared = load_shared()
    cat = load_js(CATALOG_JS, 'window.CATALOG=')
    ids = article_ids()
    by_id = {c['id']: c for c in cat}
    missing = [i for i in ids if i not in by_id]
    if missing:
        sys.exit('catalog.js has no entry for: ' + ', '.join(missing))
    arts = {i: load_article(i) for i in ids}
    for c in cat:
        a = arts.get(c['id'])
        if a is None:
            sys.exit('catalog.js lists an article file that does not exist: ' + c['id'])
        c['words'] = word_count(a)
        c['keys'] = key_count(a, shared)
    with open(CATALOG_JS, 'w', encoding='utf-8') as f:
        f.write('window.CATALOG=' + json.dumps(cat, ensure_ascii=False, indent=1) + ';\n')
    idx = {i: search_text(arts[i]) for i in sorted(arts)}
    with open(SEARCH_JS, 'w', encoding='utf-8') as f:
        f.write('window.SEARCH_IDX=' + json.dumps(idx, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(f'catalog and search index rebuilt for {len(cat)} articles')


if __name__ == '__main__':
    main()
