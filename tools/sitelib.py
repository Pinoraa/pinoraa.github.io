"""Shared helpers for the site tools: loading/saving data files and tokenising
text exactly the way assets/reader.js does."""
import glob
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART_DIR = os.path.join(ROOT, 'data', 'articles')
CATALOG_JS = os.path.join(ROOT, 'data', 'catalog.js')
SEARCH_JS = os.path.join(ROOT, 'data', 'search.js')
DICT_JS = os.path.join(ROOT, 'data', 'dict.js')

# same as RE in assets/reader.js
TOKEN_RE = re.compile(r"US\$[\d.,]+(?:–[\d.,]+)?|\d+/\d+/\d+|\d[\d.,]*\d|\d|"
                      r"[A-Za-zÀ-ÖØ-öø-ÿ]+(?:-[A-Za-zÀ-ÖØ-öø-ÿ]+)*|\s+|[^\s]")
WORD_RE = re.compile(r"^[A-Za-zÀ-ÖØ-öø-ÿ]")


def load_js(path, prefix):
    text = open(path, encoding='utf-8').read()
    i = text.find(prefix)
    assert i >= 0, f'{path}: {prefix} not found'
    return json.loads(text[i + len(prefix):].strip().rstrip(';'))


def load_article(aid_or_path):
    path = aid_or_path if aid_or_path.endswith('.js') else os.path.join(ART_DIR, aid_or_path + '.js')
    return load_js(path, 'window.ARTICLE=')


def save_article(a):
    path = os.path.join(ART_DIR, a['id'] + '.js')
    with open(path, 'w', encoding='utf-8') as f:
        f.write('window.ARTICLE=' + json.dumps(a, ensure_ascii=False, separators=(',', ':')) + ';\n')


def article_ids():
    return sorted(os.path.basename(p)[:-3] for p in glob.glob(os.path.join(ART_DIR, '*.js')))


def load_shared():
    return load_js(DICT_JS, 'window.SHARED_DICT=') if os.path.exists(DICT_JS) else {}


def truthy(v):
    return v is True or v == 1 or v == '1'


def is_num(t):
    return bool(re.match(r'^(US\$|\d)', t)) and bool(re.search(r'[.,/]|US\$', t))


def render_tokens(a, text):
    """Yield ('ph', phrase_index, surface) / ('w', lowercase_word, surface) / ('num', t, t)
    in the order reader.js renders them (longest phrase first, then single words)."""
    phrases = []
    for i, p in enumerate(a.get('phrases', [])):
        w = str(p[0]).lower().split()
        if len(w) > 1:
            phrases.append((i, w))
    phrases.sort(key=lambda x: -len(x[1]))  # stable, like Array.sort in modern JS
    T = TOKEN_RE.findall(text)
    i = 0
    while i < len(T):
        t = T[i]
        if re.match(r'^(US\$|\d)', t) and re.search(r'[.,/]|US\$', t):
            yield ('num', t, t)
        elif WORD_RE.match(t):
            hit = None
            for pi, pw in phrases:
                j, k, end, ok = i, 0, i, True
                while k < len(pw):
                    if j >= len(T):
                        ok = False
                        break
                    if k > 0 and T[j].isspace():
                        j += 1
                        continue
                    if T[j].lower() != pw[k]:
                        ok = False
                        break
                    end, k, j = j, k + 1, j + 1
                if ok:
                    hit = (pi, end)
                    break
            if hit:
                yield ('ph', hit[0], ''.join(T[i:hit[1] + 1]))
                i = hit[1] + 1
                continue
            yield ('w', t.lower(), t)
        i += 1


def key_count(a, shared):
    """Distinct key items shown in the sidebar (what reader.js counts)."""
    d = dict(shared)
    d.update(a.get('dict', {}))
    seen = set()
    for text in [a['title']] + [p['id'] for p in a['paras']]:  # the title is rendered with highlights too
        for kind, k, _ in render_tokens(a, text):
            if kind == 'ph' and truthy(a['phrases'][k][2]):
                seen.add(('p', k))
            elif kind == 'w' and k in d and truthy(d[k][3]):
                seen.add(('w', k))
    return len(seen)


def word_count(a):
    """Words in the body; a hyphenated word such as laki-laki counts as two."""
    return sum(len(re.findall(r"[A-Za-zÀ-ÖØ-öø-ÿ]+", p['id'])) for p in a['paras'])
