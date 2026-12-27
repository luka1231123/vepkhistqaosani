"""Refresh the small frequency table from the six Georgian UD v2.17 files.
Run in work/ with the folder of *.conllu files as the only argument.
"""
import csv
import re
import sys
from collections import Counter
from pathlib import Path

counts = Counter()
total = 0
for corpus in ('glc', 'gnc'):
    for split in ('train', 'dev', 'test'):
        path = Path(sys.argv[1]) / f'ka_{corpus}-ud-{split}.conllu'
        for line in path.read_text(encoding='utf-8').splitlines():
            fields = line.split('\t')
            if fields[0].isdigit() and re.search('[ა-ჰ]', fields[1]):
                counts.update(set(fields[1:3]))  # surface and lemma once per token
                total += 1
if total != 67118:
    raise ValueError('Check UD release and tokenization')
with open('text/shanidze.tsv', encoding='utf-8') as source:
    words = {word for r in csv.DictReader(source, delimiter='\t')
             for word in [r['headword'], *r['forms'].split()]}
with open('text/ud_counts.tsv','w',encoding='utf-8') as out:
    out.write('word\thits\n')
    for word in sorted(words):
        out.write(f'{word}\t{counts[word]}\n')
