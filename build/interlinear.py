"""Choose short, dictionary-backed glosses without changing the full word notes."""
import csv
from collections import Counter

# A dictionary word is archaic when modern texts use it less often than this per million.
RARE = 25
# The ordinary modern sense would mislead the reader of the poem.
SHIFTED = set('დარბაზი ლარი მეცნიერი სიახლე უბრალო ქვაბი ცნობილი წიგნი პატიჟი საჯდომი თამაში'.split())
SHORT = {'შიმშერი':'ფარი და ხმალი', 'ხამ':'უნდა', 'მოყმე':'რაინდი', 'ქველი':'გმირი', 'ბედითი':'უვარგისი',
         'საჭურჭლე':'საგანძური', 'არასადა':'არასოდეს', 'თურე':'თურმე',
         'წყლული':'ჭრილობა', 'ყაბაჩა':'მოკლე კაბა',
         'გლახ':'ვაი', 'დავლა':'ძლიერება', 'თამაში':'გართობა', 'თავადი':'მეთაური', 'მორჭმა':'განცხრომა',
         'მუზარადი':'ჩაფხუტი', 'ზენაარ':'გაფიცებ', 'იჩქითი':'უეცარი', 'კრონოსი':'სატურნი', 'ლუსკუმა':'კიდობანი',
         'ღარიბი':'უცხო', 'სახიერი':'მოწყალე', 'მჭევრი':'მოხდენილი', 'ხასი':'დაახლოებული', 'დიჯლა':'ტიგრისი',
         'სარატანი':'კირჩხიბი', 'მუფარახი':'წამალი', 'პაემანი':'ვადა',
         'თუცა':'თუმცა', 'ყმა':'ჭაბუკი', 'ყველაკაი':'ყველაფერი', 'აქათ':'აქედან', 'აქათგან':'აქედან', 'კადრება':'თქმა',
         'მართ':'სწორედ', 'სტავრა':'აბრეშუმის ქსოვილი', 'ოქსინო':'აბრეშუმის ქსოვილი', 'მღერა':'თამაში',
         'ბარბითი':'საკრავი', 'ჩანგი':'საკრავი', 'ზენაარი':'ფიცი', 'ფათერაკი':'უბედური შემთხვევა',
         'შამბი':'ხშირი ბალახი', 'მოყვარე':'მეგობარი', 'ყოლა':'სრულიად', 'ჯაჭვი':'ჯავშანი', 'ძოწი':'ძვირფასი ქვა',
         'ლაჟვარდი':'ძვირფასი ქვა', 'ნადევრი':'გაქცეული', 'მქისი':'მკაცრი', 'სარაჯი':'გამოყვანილი წყალი',
         'უსახო':'აუარებელი', 'ჭაბუკი':'რაინდი', 'დაუსახი':'წარმოუდგენელი', 'მითქს':'მიდგას', 'ბორიო':'ცივი ქარი',
         'ყმაწვილი':'ახალგაზრდა', 'ნავროზობა':'დღესასწაული', 'ცილობა':'კამათი', 'შეღება':'შეტანა',
         'ხელობა':'გამგებლობა', 'მრუში':'მოღალატე', 'მუყრი':'მკითხველი', 'გახსნევა':'სისხლის გამოშვება',
         'შაბა':'შეძახილი', 'სიჩალხე':'ყოჩაღობა'}


def attach(chapters, notes):
    with open('text/modern_counts.tsv', encoding='utf-8') as source:
        modern = {row['word']: float(row['per_million']) for row in csv.DictReader(source, delimiter='\t')}
    shown = Counter()
    unlabelled = {}
    for chapter in chapters:
        for stanza in chapter['s']:
            for g in notes.get(stanza['n'], []):
                if not g.get('d'):
                    continue
                head, meaning = g['d']
                word = g['w']
                if g.get('ed'):
                    # The editorial list holds archaic words only.
                    label = meaning.split(',')[0]
                elif word in ('კვლავ','ბროლ-ბადახშისა','წყლულად') or (
                        head not in SHIFTED and max(modern[word],modern[head]) >= RARE):
                    continue
                else:
                    label = SHORT.get(head,meaning)
                    if label not in meaning:
                        unlabelled[head] = meaning
                        continue
                if len(label)>19 or label==word:
                    unlabelled[head] = meaning
                    continue
                g['inline'] = label
                shown[head] += 1
    print('Inline glosses:',sum(shown.values()),'across',len(shown),'headwords')
    print('Archaic but without a short label:',unlabelled)
