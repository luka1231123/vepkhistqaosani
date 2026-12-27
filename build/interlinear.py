"""Choose short, dictionary-backed glosses without changing the full word notes."""
import csv
from collections import Counter

# A dictionary word is archaic when modern texts use it less often than this per million.
RARE = 25
# The ordinary modern sense would mislead the reader of the poem.
SHIFTED = set('დარბაზი ლარი მეცნიერი სიახლე უბრალო ქვაბი ცნობილი წიგნი პატიჟი საჯდომი თამაში'.split())
# Leave ambiguous or explanatory readings to the full dialogue.
DIALOG_ONLY = set('ყმა ხელობა ყოლა მღერა თუცა მართ აქათ აქათგან კადრება მითქს ყველაკაი დაუსახი შეღება მრუში'.split())
SHORT = {'შიმშერი':'ფარი და ხმალი', 'ხამ':'უნდა', 'მოყმე':'რაინდი', 'ქველი':'გმირი', 'ბედითი':'უვარგისი',
         'საჭურჭლე':'საგანძური', 'არასადა':'არასოდეს', 'თურე':'თურმე',
         'წყლული':'ჭრილობა', 'ყაბაჩა':'მოკლე კაბა',
         'გლახ':'ვაი', 'დავლა':'ძლიერება', 'თამაში':'გართობა', 'თავადი':'მეთაური', 'მორჭმა':'განცხრომა',
         'მუზარადი':'ჩაფხუტი', 'ზენაარ':'გაფიცებ', 'იჩქითი':'უეცარი', 'კრონოსი':'სატურნი', 'ლუსკუმა':'კიდობანი',
         'ღარიბი':'უცხო', 'სახიერი':'მოწყალე', 'მჭევრი':'მოხდენილი', 'ხასი':'დაახლოებული', 'დიჯლა':'ტიგრისი',
         'სარატანი':'კირჩხიბი', 'მუფარახი':'წამალი', 'პაემანი':'ვადა'}


def attach(chapters, notes):
    with open('text/modern_counts.tsv', encoding='utf-8') as source:
        modern = {row['word']: float(row['per_million']) for row in csv.DictReader(source, delimiter='\t')}
    freq = Counter(g['d'][0] for group in notes.values() for g in group if g.get('d'))
    shown = Counter()
    for chapter in chapters:
        recent = {}
        for stanza in chapter['s']:
            n = stanza['n']
            for g in notes.get(n, []):
                if not g.get('d'):
                    continue
                head, meaning = g['d']
                word = g['w']
                if head in DIALOG_ONLY or word in ('კვლავ','ბროლ-ბადახშისა','წყლულად'):
                    continue
                if head not in SHIFTED and max(modern[word],modern[head]) >= RARE:
                    continue
                label = SHORT.get(head,meaning)
                if label not in meaning or len(label)>16 or label==word:
                    continue
                if n-recent.get(head,-10) < (10 if freq[head] >= 30 else 1):
                    continue
                g['inline'] = label
                shown[head] += 1
                recent[head] = n
    print('Inline glosses:',sum(shown.values()),'across',len(shown),'headwords')
