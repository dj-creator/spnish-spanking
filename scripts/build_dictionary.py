#!/usr/bin/env python3
"""Build public/dict/*.json for the in-app dictionary.

Source data: https://github.com/doozan/spanish_data
  es-en.data      Wiktionary (CC BY-SA)
  frequency.csv   FrequencyWords (CC BY-SA 3.0)
  es_allforms.csv inflected form -> lemma
  sentences.tsv   Tatoeba sentence pairs (CC BY 2.0 FR)

Usage: python3 scripts/build_dictionary.py /path/to/spanish_data
"""
import csv, json, re, sys, os
from collections import defaultdict

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'dict')
TOP_N = 15000          # most frequent lemmas to include
MAX_POS = 3
MAX_GLOSSES = 5
MAX_SENTENCES = 3

POS_NAMES = {'n': 'noun', 'v': 'verb', 'adj': 'adjective', 'adv': 'adverb', 'prep': 'preposition',
             'pron': 'pronoun', 'conj': 'conjunction', 'interj': 'interjection', 'art': 'article',
             'num': 'number', 'phrase': 'phrase', 'prop': 'proper noun', 'determiner': 'determiner',
             'contraction': 'contraction', 'particle': 'particle', 'proverb': 'proverb', 'suffix': 'suffix',
             'prefix': 'prefix', 'abbrev': 'abbreviation'}

# ---------- Wiktionary entries ----------
entries = {}
with open(os.path.join(SRC, 'es-en.data'), encoding='utf-8') as f:
    word, cur_pos, cur_gloss = None, None, None
    for line in f:
        line = line.rstrip('\n')
        if line == '_____':
            word = None
            continue
        if word is None:
            word = line
            entries.setdefault(word, [])
            continue
        if line.startswith('pos: '):
            cur_pos = {'pos': line[5:], 'g': None, 'usage': None, 'glosses': []}
            entries[word].append(cur_pos)
            cur_gloss = None
        elif line.startswith('  g: ') and cur_pos is not None:
            cur_pos['g'] = line[5:]
        elif line.startswith('  usage: ') and cur_pos is not None:
            cur_pos['usage'] = line[9:]
        elif line.startswith('  gloss: ') and cur_pos is not None:
            cur_gloss = {'t': line[9:], 'q': ''}
            cur_pos['glosses'].append(cur_gloss)
        elif line.startswith('    q: ') and cur_gloss is not None:
            cur_gloss['q'] = line[7:]

SKIP_GLOSS = re.compile(r'^(plural of|feminine (singular |plural )?of|masculine plural of|inflection of|'
                        r'alternative (form|spelling) of|obsolete|archaic|misspelling of|'
                        r'(first|second|third)-person|.*participle of)', re.I)
SPAIN_ONLY = re.compile(r'^(Spain)(,|$)')
LATAM = re.compile(r'Latin America', re.I)


def gloss_rank(g):
    q = g['q']
    if re.search(r'vulgar|offensive|derogatory|double entendre|sexual', q + ' ' + g['t']):
        return 5  # keep crude senses, but never first
    if 'Mexico' in q:
        return 0
    if LATAM.search(q) and not SPAIN_ONLY.search(q):
        return 0.5  # Latin American meanings before general ones on a Mexican Spanish site
    if not q:
        return 1
    if re.search(r'colloquial|informal|figurative|by extension', q):
        return 2
    if SPAIN_ONLY.search(q) or re.search(r'vulgar|rare|dated|archaic|obsolete|slang', q):
        return 4
    return 1  # topic labels (anatomy, transitive…) are not a reason to demote a meaning


def clean(t):
    t = t.replace('"', '')
    t = re.sub(r'\s*\(#[^)]*\)?', '', t).strip()
    while t.count(')') > t.count('(') and ')' in t:
        i = t.rfind(')')
        t = (t[:i] + t[i + 1:]).strip()
    return t if len(t) <= 160 else t[:157].rsplit(' ', 1)[0] + '…'


def build_entry(word):
    senses = []
    for p in entries.get(word, []):
        gl = [g for g in p['glosses'] if not SKIP_GLOSS.search(g['t'])]
        if not gl:
            continue
        gl = sorted(gl, key=gloss_rank)[:MAX_GLOSSES]
        s = {'p': POS_NAMES.get(p['pos'], p['pos']),
             'd': [[clean(g['t']), g['q']] if g['q'] else [clean(g['t'])] for g in gl]}
        if p['g']:
            s['g'] = p['g']
        senses.append(s)
        if len(senses) >= MAX_POS:
            break
    return senses

# ---------- Which words to include ----------
freq_rank = {}
with open(os.path.join(SRC, 'frequency.csv'), encoding='utf-8') as f:
    for i, row in enumerate(csv.DictReader(f)):
        w = row['spanish']
        if w not in freq_rank:
            freq_rank[w] = i

include = [w for w, r in sorted(freq_rank.items(), key=lambda x: x[1]) if r < TOP_N and w in entries]
# Every Mexico-specific word, however rare
for w, ps in entries.items():
    if any('Mexico' in g['q'] for p in ps for g in p['glosses']):
        include.append(w)
include = list(dict.fromkeys(include))

words = {}
for w in include:
    senses = build_entry(w)
    if senses:
        words[w] = {'s': senses, 'r': freq_rank.get(w, 99999)}
        if any('Mexico' in d[1] for s in senses for d in s['d'] if len(d) > 1):
            words[w]['mx'] = 1

# ---------- Inflected forms -> lemma ----------
# Only forms seen in real usage (frequency.csv), plus plain (no attached pronoun) forms of the top 5000 lemmas.
forms = {}
with open(os.path.join(SRC, 'frequency.csv'), encoding='utf-8') as f:
    for row in csv.DictReader(f):
        lemma = row['spanish']
        if lemma not in words:
            continue
        for item in row['usage'].split('|'):
            form = item.split(':', 1)[-1]
            if form and form != lemma and form not in words:
                forms.setdefault(form, lemma)
CLITIC = re.compile(r'(me|te|se|nos|lo|la|le|los|las|les)$')
with open(os.path.join(SRC, 'es_allforms.csv'), encoding='utf-8') as f:
    for row in csv.reader(f):
        if len(row) < 3:
            continue
        form, _pos, lemma = row[0], row[1], row[2]
        if (form != lemma and lemma in words and words[lemma]['r'] < 5000 and form not in words
                and ' ' not in form and not (CLITIC.search(form) and not CLITIC.search(lemma) and len(form) > len(lemma))):
            forms.setdefault(form, lemma)

# ---------- Example sentences ----------
sentences = []
by_lemma = defaultdict(list)
with open(os.path.join(SRC, 'sentences.tsv'), encoding='utf-8') as f:
    for row in csv.reader(f, delimiter='\t', quoting=csv.QUOTE_NONE):
        if len(row) < 6:
            continue
        en, es, credit, en_score, es_score, tags = row[:6]
        if len(es) > 70 or 'vosotr' in es.lower() or re.search(r'\b(os|vuestr[oa]s?)\b', es.lower()):
            continue  # keep it short, and skip vosotros (not used in Mexico)
        score = int(en_score or 0) + int(es_score or 0)
        if score < 6:
            continue
        lemmas = set()
        for tag in tags.split(' '):
            parts = tag.split(',')[1:]
            for part in parts:
                lemmas.add(part.split('|')[-1])
        ids = re.findall(r'#(\d+)', credit)
        idx = None
        for lem in lemmas:
            if lem in words and len(by_lemma[lem]) < 12:
                if idx is None:
                    idx = len(sentences)
                    sentences.append([es, en, int(ids[1]) if len(ids) > 1 else 0])
                by_lemma[lem].append((len(es), -score, idx))

used = {}
compact = []
for lem, cands in by_lemma.items():
    picks = [c[2] for c in sorted(cands)[:MAX_SENTENCES * 2]]
    # prefer mid-length sentences: not one-word, not long
    picks = sorted(picks, key=lambda i: abs(len(sentences[i][0]) - 30))[:MAX_SENTENCES]
    out = []
    for i in picks:
        if i not in used:
            used[i] = len(compact)
            compact.append(sentences[i])
        out.append(used[i])
    words[lem]['x'] = out

os.makedirs(OUT, exist_ok=True)
with open(os.path.join(OUT, 'words.json'), 'w', encoding='utf-8') as f:
    json.dump(words, f, ensure_ascii=False, separators=(',', ':'))
with open(os.path.join(OUT, 'forms.json'), 'w', encoding='utf-8') as f:
    json.dump(forms, f, ensure_ascii=False, separators=(',', ':'))
with open(os.path.join(OUT, 'sentences.json'), 'w', encoding='utf-8') as f:
    json.dump(compact, f, ensure_ascii=False, separators=(',', ':'))

mx = sum(1 for w in words.values() if w.get('mx'))
print(f'{len(words)} words ({mx} with Mexican meanings), {len(forms)} forms, {len(compact)} sentences')
