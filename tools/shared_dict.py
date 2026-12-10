"""Build the shared dictionary data/dict.js and remove duplicated entries from articles.

Run from the repository root:   python3 tools/shared_dict.py
Safe to re-run: entries already in data/dict.js are kept, and new words that now
appear in 2+ articles are added.

Entry format (same as each article's "dict"):
  word: [zh, root, affix_zh, key_flag, vi, affix_vi]
Shared entries always have key_flag 0. An article keeps its own entry when
  - the word is a key word in that article (key_flag 1), or
  - its gloss differs from the shared one (context-specific meaning), or
  - the word appears in only one article.
"""
import collections
import glob
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART_DIR = os.path.join(ROOT, 'data', 'articles')
DICT_JS = os.path.join(ROOT, 'data', 'dict.js')
PREFIX_ART = 'window.ARTICLE='
PREFIX_DICT = 'window.SHARED_DICT='


def load_js(path, prefix):
    text = open(path, encoding='utf-8').read().strip()
    i = text.find(prefix)
    assert i >= 0, path
    return json.loads(text[i + len(prefix):].rstrip(';'))


def dump_article(path, a):
    with open(path, 'w', encoding='utf-8') as f:
        f.write(PREFIX_ART + json.dumps(a, ensure_ascii=False, separators=(',', ':')) + ';\n')


def body(entry):
    """Entry without the key flag, for comparison."""
    return tuple(entry[:3] + entry[4:])


def main():
    shared = load_js(DICT_JS, PREFIX_DICT) if os.path.exists(DICT_JS) else {}
    files = sorted(glob.glob(os.path.join(ART_DIR, '*.js')))
    arts = {f: load_js(f, PREFIX_ART) for f in files}

    # Count glosses per word across articles (plus what is already shared).
    variants = collections.defaultdict(collections.Counter)
    for a in arts.values():
        for w, e in a.get('dict', {}).items():
            variants[w][body(e)] += 1
    for w, e in shared.items():
        variants[w][body(e)] += 0

    for w, c in variants.items():
        if w in shared or sum(c.values()) < 2:
            continue
        b = c.most_common(1)[0][0]
        shared[w] = list(b[:3]) + [0] + list(b[3:])

    removed = kept = 0
    for f, a in arts.items():
        d = a.get('dict', {})
        slim = {}
        for w, e in d.items():
            s = shared.get(w)
            if s is not None and body(e) == body(s) and str(e[3]) not in ('1', 'True'):
                removed += 1
            else:
                slim[w] = e
                kept += 1
        if len(slim) != len(d):
            a['dict'] = slim
            dump_article(f, a)

    with open(DICT_JS, 'w', encoding='utf-8') as f:
        f.write('/* Shared word glosses used by every article. Built by tools/shared_dict.py.\n'
                '   An article\'s own "dict" entry wins over this one. */\n')
        f.write(PREFIX_DICT + '{\n')
        items = sorted(shared.items())
        for i, (w, e) in enumerate(items):
            f.write(json.dumps(w, ensure_ascii=False) + ':' +
                    json.dumps(e, ensure_ascii=False, separators=(',', ':')) +
                    (',' if i < len(items) - 1 else '') + '\n')
        f.write('};\n')
    print(f'shared words: {len(shared)}; article entries removed: {removed}; kept: {kept}')


if __name__ == '__main__':
    main()
