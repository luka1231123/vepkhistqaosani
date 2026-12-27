"""Read the supplied chapter guide and concordance tables. Run inside 20_site.py."""
import csv
import difflib
import re
from pathlib import Path


def rows(filename):
    with open('text/'+filename, encoding='utf-8') as source:
        yield from csv.DictReader(source, delimiter='\t')


def letters(text):
    return re.sub('[^ა-ჰ]', '', text)


def collect(chapters, stanzas):
    notes = {}
    def put(n, key, value):
        if n not in stanzas or key in notes.setdefault(n, {}):
            raise ValueError(f'Unknown or duplicate {key} at {n}')
        notes[n][key] = value

    # Each guide heading belongs to one chapter. Its verse number belongs
    # to another edition, so identify it by all four lines within that chapter.
    guide = Path('../COMMENTARY_ANALYSIS.md').read_text(encoding='utf-8')
    sections = list(re.finditer(
        r'\*\*სტროფი (\d+)\*\*\s+((?:>.*\n){4})\s+\*\*კომენტარი\.\*\* .*?\n\s*\*\*ანალიზი\.\*\* (.+)', guide))
    if len(sections) != len(chapters):
        raise ValueError('Check guide structure and chapter count')
    for chapter, match in zip(chapters, sections):
        number, verse, analysis = match.groups()
        target = letters(verse)
        hits = []
        for s in chapter['s']:
            text = letters(''.join(s['l']))
            score = difflib.SequenceMatcher(None,target,text,autojunk=False)
            if score.quick_ratio() >= .92 and score.ratio() >= .92:
                hits.append(s['n'])
        if len(hits) != 1:
            raise ValueError(f'Guide stanza {number}: review {hits}')
        put(hits[0], 'guide', dict(number=number, text=analysis,
                                  line=guide.count('\n',0,match.start(3))+1))

    mapping = {int(r['stanza_1951']):int(r['stanza_site']) for r in rows('stanza_map_1951.tsv')}
    mapping[174] = 179  # same exception as the edition table, reordered lines
    for i,r in enumerate(rows('shanidze_emendations.tsv'),2):
        n, line = int(r['stanza']), int(r['line'])
        if mapping.get(int(r['stanza_1951'])) != n or stanzas[n]['l'][line-1] != r['site_line']:
            raise ValueError(f'Check Shanidze row {i}')
        notes.setdefault(n,{}).setdefault('variants',[]).append(
            dict(line=line, old=r['stanza_1951'], printed=r['printed_1951'],
                 proposed=r['shanidze'], status=r['site_status'], row=i))

    for row in rows('criticism.tsv'):
        n = int(row['stanza'])
        if row['source'] not in ('I','II','III','Z','E') or not all(row.values()):
            raise ValueError(f'Check source at {n}')
        put(n,'study',row)
    guide = Path('../SYMPHONY_GUIDE.md').read_text(encoding='utf-8')
    for r in rows('concordance_ka.tsv'):
        section = int(r['section'])
        match = re.search(r'^\*\*'+str(section)+r'\. (.+?)(?=\n\n)', guide, re.M|re.S)
        if not match:
            raise ValueError(f'Missing concordance section {section}')
        body = match[1].replace('**','')
        examples = re.findall(r'(\d+),([1-4])',body)
        if not examples:
            raise ValueError(f'Missing concordance examples {section}')
        for number,line in examples:
            put(int(number),'language',dict(ka=r['ka'],en=body, line=int(line),
                 sourceLine=guide.count('\n',0,match.start())+1))
    return notes
