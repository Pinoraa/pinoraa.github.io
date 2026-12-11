"""Set each article's key words (重点词) from tools/vocab_levels.tsv.

  python3 tools/set_keys.py             # all articles
  python3 tools/set_keys.py id1 id2 ... # named articles

Rule (see tools/SPEC.md):
  初级: A items first, B at most 30% of the keys; C never
  中级: B items first, C at most 30%;  A never
  高级: all C items, then B;            A never
  Number of keys ~ 9% of the body words, at least 8 (fewer only if not enough candidates).
  Within a level, earlier picks keep priority: items that were already keys, then phrases,
  then derived words (with an affix), then the more widespread ones (more useful).
  Very common A words (in 30+ articles), months, weekdays and number words are never keys.
  Keys one level above the article (B in 初级, C in 中级) are listed in the article's "adv" field;
  the reader shows them with a "进阶" tag. 高级 is the top level, so it has none.
Afterwards run: python3 tools/shared_dict.py && python3 tools/build_index.py
"""
import os
import sys

from sitelib import ROOT, article_ids, load_article, load_shared, render_tokens, save_article, truthy, word_count

LEVELS_TSV = os.path.join(ROOT, 'tools', 'vocab_levels.tsv')
SKIP = set('''januari februari maret april mei juni juli agustus september oktober november desember senin selasa rabu kamis jumat sabtu
minggu satu dua tiga empat lima enam tujuh delapan sembilan sepuluh puluh ratus ribu juta miliar triliun persen'''.split())
PLAN = {'初级': ('A', 'B', 0.3), '中级': ('B', 'C', 0.3), '高级': ('C', 'B', 1.0)}
ABOVE = {'初级': {'B', 'C'}, '中级': {'C'}, '高级': set()}


def load_levels():
    lv = {}
    for line in open(LEVELS_TSV, encoding='utf-8'):
        f = line.rstrip('\n').split('\t')
        if len(f) == 5 and f[1] in ('词', '搭配'):
            lv[(f[1], f[2])] = (f[0], int(f[4]) if f[4].isdigit() else 0)
    return lv


def candidates(a, shared):
    d = dict(shared)
    d.update(a['dict'])
    out = {}
    for text in [a['title']] + [p['id'] for p in a['paras']]:
        for kind, k, _ in render_tokens(a, text):
            if kind == 'ph':
                p = a['phrases'][k]
                key = ('搭配', str(p[0]).lower())
                out.setdefault(key, {'was': truthy(p[2]), 'affix': True, 'ph': True})
            elif kind == 'w' and k in d:
                key = ('词', k)
                out.setdefault(key, {'was': truthy(d[k][3]), 'affix': bool(d[k][2]), 'ph': False})
    return out


def choose(a, shared, lv, missing):
    main, extra, extra_share = PLAN[a['level']]
    target = max(8, round(word_count(a) * 0.09))
    pools = {main: [], extra: []}
    for key, info in candidates(a, shared).items():
        if key not in lv:
            missing.add(key)
            continue
        g, df = lv[key]
        if g not in pools or key[1] in SKIP:
            continue
        if g == 'A' and df >= 30:
            continue
        pools[g].append((not info['was'], not info['ph'], not info['affix'], -df, key))
    for g in pools:
        pools[g].sort()
    if main == 'C':  # 高级: every C item, then B up to the target
        picked = [x[-1] for x in pools['C']]
        picked += [x[-1] for x in pools['B'][:max(0, target - len(picked))]]
        return set(picked)
    n_extra = min(len(pools[extra]), int(target * extra_share))
    n_main = min(len(pools[main]), target - n_extra)
    n_extra = min(len(pools[extra]), target - n_main)  # top up from the extra level if main runs short
    return {x[-1] for x in pools[main][:n_main] + pools[extra][:n_extra]}


def apply(a, keys, shared, lv):
    a['adv'] = sorted(k for t, k in keys if lv[(t, k)][0] in ABOVE[a['level']])
    for w, e in a['dict'].items():
        e[3] = 1 if ('词', w) in keys else 0
    for t, w in keys:
        if t == '词' and w not in a['dict']:
            e = list(shared[w])
            e[3] = 1
            a['dict'][w] = e
    for p in a['phrases']:
        p[2] = 1 if ('搭配', str(p[0]).lower()) in keys else 0


def main():
    ids = sys.argv[1:] or article_ids()
    shared, lv, missing = load_shared(), load_levels(), set()
    total = 0
    for aid in ids:
        a = load_article(aid)
        keys = choose(a, shared, lv, missing)
        apply(a, keys, shared, lv)
        save_article(a)
        total += len(keys)
    print(f'{len(ids)} articles, {total} key items set')
    if missing:
        print('NOT IN tools/vocab_levels.tsv (add a level for these, then re-run):')
        for t, k in sorted(missing):
            print(f'  {t}\t{k}')


if __name__ == '__main__':
    main()
