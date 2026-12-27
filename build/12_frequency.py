"""Refresh modern_counts.tsv from two Leipzig Corpora word lists.
Run in work/ with the two *-words.txt files (web 2019, news 2016) as arguments.
"""
import csv
import re
import sys
from collections import Counter

counts = Counter()
for path in sys.argv[1:]:
    with open(path, encoding='utf-8') as source:
        for line in source:
            _, word, n = line.rstrip('\n').split('\t')[:3]
            if re.fullmatch('[ა-ჰ]+', word):
                counts[word] += int(n)
total = sum(counts.values())
if total != 24263453:
    raise ValueError(f'Expected both Leipzig lists, got {total} tokens')
words = set()
for name in ('shanidze', 'archaic'):
    with open(f'text/{name}.tsv', encoding='utf-8') as source:
        for r in csv.DictReader(source, delimiter='\t'):
            words.update([r['headword'], *(f.partition('@')[0] for f in r['forms'].split())])
with open('text/modern_counts.tsv', 'w', encoding='utf-8') as out:
    out.write('word\tper_million\n')
    for word in sorted(words):
        out.write(f'{word}\t{counts[word] * 1e6 / total:.2f}\n')
