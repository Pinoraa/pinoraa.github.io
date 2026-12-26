"""Score article difficulty from tools/vocab_levels.tsv and sentence length, and suggest a level.

  python3 tools/score_difficulty.py            # all articles; lists only clear mismatches
  python3 tools/score_difficulty.py --all      # every article with its score
  python3 tools/score_difficulty.py id ...     # named articles

Score = %B + 2.5 x %C (share of graded items in the body, phrases count double, names and the
commonest A words left out) + 0.8 x (average words per sentence - 15)
        + 8.6 x ln(words / 115) for texts over 115 words.
The last term is for length: a longer text is more work to read, and the word shares alone miss it.
8.6 is the average change measured on the 15 advanced articles expanded from about 115 to about
400 words by 2026-12-26 (their word-and-sentence score fell by 10.9 on average, sd 9.9).
Suggested level: 初级 <= 38, 中级 38–60, 高级 > 60 (thresholds from the 100 articles of 2026-12-11).
A label is only flagged when the score is clearly on the other side: 初级 > 45, 中级 < 31 or > 66, 高级 < 53.
"""
import collections
import math
import re
import sys

from sitelib import article_ids, load_article, load_shared, render_tokens, word_count
from set_keys import load_levels

SUGGEST = [(38, '初级'), (60, '中级'), (10 ** 9, '高级')]
FLAG = {'初级': lambda s: s > 45, '中级': lambda s: s < 31 or s > 66, '高级': lambda s: s < 53}

BASE_WORDS = 115  # typical length of the original short articles
LENGTH_WEIGHT = 8.6


def score(a, lv):
    c = collections.Counter()
    for p in a['paras']:
        for kind, k, _ in render_tokens(a, p['id']):
            key = ('搭配', str(a['phrases'][k][0]).lower()) if kind == 'ph' else ('词', k) if kind == 'w' else None
            if not key or key not in lv:
                continue
            g, df = lv[key]
            if g == 'N' or (g == 'A' and df >= 30):
                continue
            c[g] += 2 if kind == 'ph' else 1
    tot = sum(c.values()) or 1
    text = ' '.join(p['id'] for p in a['paras'])
    sents = [s for s in re.split(r'(?<=[.!?])\s+', text) if s.strip()]
    n = word_count(a)
    wps = n / max(1, len(sents))
    length = LENGTH_WEIGHT * math.log(max(n, BASE_WORDS) / BASE_WORDS)
    return 100 * c['B'] / tot + 2.5 * 100 * c['C'] / tot + 0.8 * (wps - 15) + length


def suggest(s):
    return next(name for limit, name in SUGGEST if s <= limit)


def main():
    args = [x for x in sys.argv[1:] if x != '--all']
    show_all = '--all' in sys.argv or bool(args)
    lv = load_levels()
    rows = []
    for aid in args or article_ids():
        a = load_article(aid)
        s = score(a, lv)
        rows.append((a['level'], s, aid, a['titleZh'], FLAG[a['level']](s)))
    for level, s, aid, title, flagged in sorted(rows, key=lambda r: (r[0], r[1])):
        if show_all or flagged:
            print(f'{level}\t{s:5.1f}\t{"建议 " + suggest(s) if flagged else "合适"}\t{aid}\t{title}')
    print(f'{len(rows)} scored, {sum(r[4] for r in rows)} clearly mislabelled')


if __name__ == '__main__':
    main()
