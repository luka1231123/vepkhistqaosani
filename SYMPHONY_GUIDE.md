# Reading Rustaveli with Shanidze's concordance

Source: A. Shanidze (ed.), *ვეფხის-ტყაოსნის სიმფონია*, Tbilisi, 1956. The book lists every word of the 1951 edition, with each form and each place. It gives no definitions. Use it to see how Rustaveli uses a word. Use Abuladze's or Shanidze's dictionary for the meaning.

Unless a number is marked "1951", all stanza numbers below are this site's numbers.

## Files

| File | Use |
|---|---|
| `Shanidze_Simfonia_1956_OCR.txt` | Searchable text of all 469 pages, with page marks. Local only, not in the repository |
| [stanza_map_1951.tsv](work/text/stanza_map_1951.tsv) | Converts the book's stanza numbers to site numbers |
| [shanidze_emendations.tsv](work/text/shanidze_emendations.tsv) | Shanidze's corrections to the 1951 text, compared with the site text |

## Where things are

Main index: printed page = PDF page − 38.

| PDF pages | Content |
|---|---|
| 5–13 | How the book works, verb codes |
| 14–37 | Essay on the text, then line-by-line corrections (from 19) |
| 39–454 | Word index, ა to ჰ |
| 455–463 | Names of people |
| 464–466 | Names of places and peoples |
| 467 | Errata |

## Look up a word

1. Search the OCR text for the word, or for its stem without the ending.
2. Read the reference. `1132,3` means stanza 1132, line 3. Line `0` means the chapter title before that stanza.
3. Convert the stanza number with the map. 1951 stanza 1132 is site stanza 1141.
4. Read the full stanza on the site. The book quotes about half a line.
5. Compare the other places listed. They show the usual sense.

The numbers do not differ by a fixed amount. The gap grows to +10, then falls to −7 at the end. Some stanzas also change order (1951 190 and 191 are site 196 and 195). Always use the map.

### How entries are ordered

- Nouns go by case: nominative, ergative, dative, genitive, instrumental, adverbial, vocative. Singular comes first. The ებ plural comes before the ნ/თ plural.
- Postpositions sit with their case. კაცსა ზედა is under the dative.
- Verbs are listed under the verbal noun. For დავიწუხენ, look under დაწუხვა.
- Verb forms go by series (present, aorist, perfect), then tense, then person.
- Bracketed letters, as in ვ(ჰ)ნატრიდე, are the editor's additions.
- „ნახე“ and „ნახე კიდევ“ mean "see" and "see also".

### Verb codes

The letter shows the vowel before the root. The number shows how many persons the verb marks.

| Code | Meaning | Example |
|---|---|---|
| 0—1, 0—2, 0—3 | no vowel; one, two or three persons | ტირის, გა-ვ-ზრდი, ს-თხოვს |
| ა—2, ა—3 | vowel ა | ა-ნათებს, მი-ვ-ა-ნდო |
| ი | vowel ი, two persons | ი-ქებს |
| ი უობ. | vowel ი, no object | ი-ტირეს |
| ი ვნ. | passive in ი | ი-მალვიან |
| ე | passive in ე | მი-ე-ახლა |
| ი/უ | ი for "me/you", უ for "him/her"; three persons | მ-ი-თხრა, უ-თხრა |
| ი/უ—2 | the same vowels, intransitive | გ-ი-კვირს, უ-კვირს |
| დ | passive with დ after the root | გა-ახლ-დ-ა |
| (3)2 | three-person form, two-person sense | მაკოცეს |

Perfect forms carry the code of their present and aorist, so the code may not match the vowel you see.

## Particularities of the language

Shanidze calls the poem typical Middle Georgian, because old and new forms stand side by side (PDF 18). Modern habits will mislead you in these places.

**1. მცა is not ცა.** მცა makes a wish or a condition. ცა means "also" or "even". Scribes mixed them up.
- 322,2 ვისმცა ჰყავსა: "who could have one like me?"
- 658,1 უშენოსა ნუმცა ვნახავთ: "may we never see one without you."

**2. თუმცა can mean "if".** In modern Georgian it means "although".
- 1029,4 თუმცა მზე გვეახლა, ჩვენ ზამთარი ვერ დაგვზრვიდა: "if the sun were with us, winter could not freeze us."
- 1156,2 and 1218,1 work the same way.

**3. ნუ, თუ is not always ნუთუ.** Two words can mean "do not … that". One word means "perhaps" or "can it be".
- 164,2 ნუ, თუ ადრე დამივიწყო: "do not forget me soon."
- 1310,1 has ნუთუ on the site. Shanidze reads ნუ, თუ: "do not think that these are like other fighters."

**4. რა has several jobs.** It can mean "what" or "when". რად means "why".
- 855,2 რა მისჭირდა: "when it became hard for him", not "what troubled him".

**5. The verb agrees with a plural object.** ნ marks plural objects and subjects. It is easy to miss.
- 724,1 უთხრნა … სიტყვანი: "told him the words."
- 778,1–2 ქმნნა ჭამა-სმანი, ძღვენნი უძღვნნა.
- 1418,2 წვიმდენ ღრუბელნი: "the clouds rained."

**6. Adjectives agree in case and number.** 194,2 ეზომნი სიარულნი. 583,2 შენეულნივე რიდენი.

**7. ჰ and ს mark a person.** They can mark "you" as subject or "him/her" as object, and they change the sense.
- 38,1 რად ჰბრძანეთ: "why did you command?"
- 841,2 მიტირს is "goes along weeping". მისტირს is "follows someone, weeping".

**8. Rustaveli splits verbs.** A particle can stand between the prefix and the root.
- 593,3 გა-ვე-ვშმაგდი. 1655,3 და-ვე-ჯდა. 1442,2 გა-რე-სწყდეს, "moved a little away".

**9. He repeats the prefix, often for rhyme.** The loose syllable adds force. It is not a separate word.
- 214,4 წაგვივიდა ლაღი, კუშტი, ამაყი, წა-!
- 961,1 ხმა ასწვდების, ა-, ცამდის! 1087,4 გავიდა ღამით გარ, გა-.

**10. The final ა is often only metre.** 748,1 ქრთამი შენ გქონდეს შენია means "keep your bribe", not "it is yours".

**11. He makes verbs from nouns.** 553,3 ვაათასი, "I made it a thousand". Also ვაერთხელი, "I made it one".

**12. Habitual forms end in ის, ნის or იან.** They mean "used to" or "would". 1339,4 ნახნის, დახოცნის. 396,4 შემცვიან, ვთქვნი.

### Words that mislead

| Form | Sense | Place |
|---|---|---|
| ძალ-უც, ძალ-მიც | can, I can (older than ძალ-მაქვს) | 279,3; 890,1 |
| ზარ-მაც, ზარ-ედვა | I am loath to; he was loath to | 563,3; 879,1 |
| მწადს | I want | 319,3 |
| ვეჭვ | I think | 404,4 |
| მოხვე | you came (მოხველ) | 293,3 |
| სოფელი, საწუთრო | this passing world; Shanidze treats them as synonyms | 395,3; 703,3 |
| ხრდლობა | cowardice | 426,3 |
| სადა-იგი | where (relative); იგი is not "he" | 678,1 |
| ვირე | until, while | 959,3 |
| პურობა | a meal, a feast, not only bread | 932,2 |
| რა გავა | what will happen, what does it matter | 30,4 |
| სთული | spun, from სთვა | 1619,3 |
| ედემს ხებული | "treed" in Eden, a made-up participle | 482,3 |

## The text itself

- The oldest dated manuscript is from 1646. Some undated ones are from the 16th century. Everything earlier is lost, so many "errors" are copyists' changes (PDF 16).
- Two stanzas on a wall at Vahan's Caves, placed in the late 15th century, are among the earliest witnesses (1951 1300–1301, site 1309–1310). One line, 1951 1045,4, is written in the margin of the Berta Gospel.
- Shanidze considered როგორ a copyist's word. He expected რაგვარ. The site still has როგორ in 1057,2.
- He corrected the 1951 print by grammar, metre and sense, and often says that the manuscripts must decide. Treat his readings as proposals.

## What this gives the project

### Corrections

The site already has most of Shanidze's corrections. The table lists the rest as `keeps 1951 reading` or `different reading`. These matter most for sense:

| Place | Site | Shanidze | Effect |
|---|---|---|---|
| 50,2 | შენცა ნუ | შენმცა ნუ | a wish |
| 200,3 | როსტომის მკლავ-უგრძესითა | როსტომის მკლავს უგრძესითა | the arrows are longer than Rostom's arm |
| 262,2 | ჩემგან აპყრობა | ჩემდა აღპყრობა | "for me", not "by me" |
| 395,3 | საწუთრო | საწუთრომ | subject, not object |
| 651,4 | ვირეს | ვირ ეს | "while this life of ours lasts" |
| 796,4 | ღმრთაებრისად | ღმრთეებრი სად | "where is mercy like God's?" |
| 932,2 | უპურობა პურობა | უპუროდ-ა პურობა | "a meal without bread" |
| 1618,4 | უკუნაცარსა | უკუნასთარსა | "spun backwards", as in 1619,3 |

### Probable typing errors on the site

The concordance has a different word in these lines, and the site's word looks like a slip. None are changed yet.

| Place | Site | Concordance |
|---|---|---|
| 66,4 | ამაზეო | ამათზეო |
| 364,3 | მეკრე | მეკარე |
| 393,3 | გაძღებიხ | გაძღების |
| 429,3 | რიხხვით | რისხვით |
| 451,3 | წავსწყდი | წავსწვდი |
| 578,4 | გამოჩივარდა | გამომჩივარდა |
| 605,1 | გამსგავხო | გამსგავსო |
| 743,2 | ოსტასრასა | უსტასრასა |
| 807,3 | მბეჭელსა | მბეჭველსა |
| 870,3 | წასაწყმედსა | წარსაწყმედსა |
| 1016,2 | გარდამხმელო | გარდამსმელო |
| 1118,3 | სიძუნტე | სიძუნწე |
| 1299,2 | ვნასავ | ვნახავ |

To fix one, add it to the `text` list in `work/pair_fixes.json` and rebuild.

### Ideas

- Word pages: list every place a word occurs, with forms grouped by case or tense.
- Reader notes for მცა, თუმცა, ნუ თუ and split verbs. Current glosses cover words, not particles.
- Check paraphrases in the lines above. An older reading can give a wrong paraphrase.

## Limits

- The OCR is not proofread. Numbers in the index can be wrong, so check the scan before you cite one.
- Headwords are in display type. Their first letter is often misread (გ as ზ or ბ, for example). If a search fails, drop the first letter.
- The map comes from about 34,000 quotations matched by program. A few 1951 stanzas have no match and are left out.
- English senses here are working translations, not Shanidze's.
- The book is probably still in copyright, since Shanidze died in 1987. The OCR file is in `.gitignore` for this reason.
