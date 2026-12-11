"""Check article files against tools/SPEC.md.

  python3 tools/check.py              # all articles (length only reported, not enforced)
  python3 tools/check.py id1 id2 ...  # named articles, length enforced (use after expanding)

Exit code 1 if any error is found.
"""
import json
import re
import sys

from sitelib import CATALOG_JS, article_ids, key_count, load_article, load_js, load_shared, render_tokens, truthy, word_count

LENGTH = {'初级': (150, 200), '中级': (250, 350), '高级': (400, 600)}
FIELDS = ['id', 'title', 'titleZh', 'titleVi', 'topic', 'topicVi', 'level', 'date', 'summary', 'summaryVi',
          'src', 'srcNote', 'srcNoteVi', 'paras', 'dict', 'phrases', 'cat', 'added']


def check(aid, shared, cat, strict):
    errs, warns = [], []
    a = load_article(aid)
    for f in FIELDS:
        if f not in a or a[f] in ('', None):
            errs.append(f'missing field {f}')
    if a.get('id') != aid:
        errs.append(f'id {a.get("id")!r} does not match file name')
    lo, hi = LENGTH.get(a.get('level'), (0, 10 ** 6))
    n = word_count(a)
    if not lo <= n <= hi:
        (errs if strict else warns).append(f'{n} words, target for {a.get("level")} is {lo}–{hi}')
    for i, p in enumerate(a['paras'], 1):
        for k in ('id', 'zh', 'vi'):
            if not str(p.get(k, '')).strip():
                errs.append(f'paragraph {i}: empty {k}')
    for w, e in a['dict'].items():
        if not (isinstance(e, list) and len(e) == 6):
            errs.append(f'dict {w!r}: entry must have 6 items')
        elif not str(e[0]).strip() or not str(e[4]).strip():
            errs.append(f'dict {w!r}: missing zh or vi meaning')
        elif e[3] not in (0, 1):
            errs.append(f'dict {w!r}: key flag must be 0 or 1')
        if w != w.lower():
            errs.append(f'dict {w!r}: key must be lowercase')
    d = dict(shared)
    d.update(a['dict'])
    used_ph = set()
    missing = {}
    for text in [a['title']] + [p['id'] for p in a['paras']]:
        for kind, k, surface in render_tokens(a, text):
            if kind == 'ph':
                used_ph.add(k)
            elif kind == 'w' and k not in d:
                missing[k] = missing.get(k, 0) + 1
    for w, c in sorted(missing.items()):
        errs.append(f'word without gloss: {w} (x{c})')
    for i, p in enumerate(a['phrases']):
        if not (isinstance(p, list) and len(p) == 4 and str(p[1]).strip() and str(p[3]).strip()):
            errs.append(f'phrase {i}: must be [text, zh, key, vi] with zh and vi')
            continue
        if i not in used_ph:
            warns.append(f'phrase not found in text: {p[0]}')
        for w in str(p[0]).lower().split():
            if w not in d:
                warns.append(f'phrase word without own gloss (card shows it blank): {w} in "{p[0]}"')
    adv = a.get('adv', [])
    if not isinstance(adv, list):
        errs.append('adv must be a list')
    elif adv:
        key_items = {str(p[0]).lower() for p in a['phrases'] if truthy(p[2])} | {w for w, e in d.items() if truthy(e[3])}
        for x in adv:
            if x not in key_items:
                errs.append(f'adv item is not a key word: {x}')
        if a.get('level') == '高级':
            errs.append('高级 articles have no 进阶 keys (run tools/set_keys.py)')
    keys = key_count(a, shared)
    if keys < 8:
        warns.append(f'only {keys} key words/phrases highlighted')
    c = next((c for c in cat if c['id'] == aid), None)
    if c is None:
        errs.append('no entry in data/catalog.js')
    else:
        if c.get('words') != n or c.get('keys') != keys:
            errs.append('catalog words/keys out of date: run python3 tools/build_index.py')
        for f in ('title', 'titleZh', 'titleVi', 'level', 'date', 'summary', 'summaryVi', 'topic', 'topicVi', 'cat'):
            if c.get(f) != a.get(f):
                errs.append(f'catalog {f} differs from article')
    return n, keys, errs, warns


def main():
    ids = sys.argv[1:]
    strict = bool(ids)
    ids = ids or article_ids()
    shared = load_shared()
    cat = load_js(CATALOG_JS, 'window.CATALOG=')
    bad = 0
    short = 0
    for aid in ids:
        n, keys, errs, warns = check(aid, shared, cat, strict)
        if any('words, target' in w for w in warns):
            short += 1
        if errs or (strict and warns):
            print(f'== {aid}: {n} words, {keys} keys')
            for e in errs:
                print('  ERROR', e)
            for w in warns:
                print('  warn ', w)
        bad += bool(errs)
    print(f'{len(ids)} checked, {bad} with errors' + ('' if strict else f', {short} not yet at target length'))
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
