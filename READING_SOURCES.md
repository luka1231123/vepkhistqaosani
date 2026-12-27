# Reading notes and their sources

Open [Literary techniques](https://dzirkva.ge/vefx/#/techniques) to browse all 65 chapters by technique. The index covers 1,184 stanzas with 249 bilingual editorial readings, 306 selections from existing commentary and 972 automatically identified text patterns. **Tradition** includes reported folklore, customs, games and court ceremonies.

[Recurring imagery](https://dzirkva.ge/vefx/#/imagery) finds 12 groups of Georgian word forms on 1,322 distinct lines. Use the chapter selector and choose two lines to [compare their contexts](https://dzirkva.ge/vefx/#/imagery/sun/3.2/52.4). A match can be literal or figurative. The count tracks lines with the selected forms, so several appearances of one image on one line count once. A line with two images belongs to both lists.

The speech bubble beside the stanza number opens the whole-stanza commentary and its sources. Stanzas with only footnotes or a digest excerpt retain the book button. When a technique repeats the lead commentary, its link appears inside that panel. The index still links directly to the marked phrase. All notes open at the bottom of the page. The Georgian paraphrase and English translation remain in the reading layout. The panel scrolls independently and leaves the poem available. Close it with × or Escape, select the same control again, or choose another passage.

## Stanza material

The [stanza index](https://dzirkva.ge/vefx/#/notes) covers 1,200 distinct stanzas across all 65 chapters. The 24 [thematic readings](https://dzirkva.ge/vefx/#/notes/theme) compare passages in the poem. The five [debated readings](https://dzirkva.ge/vefx/#/notes/debate) bring existing sources together at stanzas 3, 311, 1335, 1659 and 1660. [Stanza notes](site/stanzas.js) supplies bilingual editorial questions and points to the sources cited below. A stanza can have several sources. Figures below describe the repository data. Original scans and external links have not been independently reviewed for this edition.

| Source | Coverage and local record | Treatment |
| --- | --- | --- |
| Shota Rustaveli, Georgian text | [Reader text](work/ka_final.json) and [corrections](work/pair_fixes.json), 1,662 stanzas | Anchor all notes to the displayed wording and the reader’s stanza and line numbers. The base is prep.ge, collated with Georgian Wikisource, Shervashidze 2012 and Vakhtang VI 1712. |
| Project paraphrase | [paraphrases.md](paraphrases.md), all 1,662 | Modern Georgian prose with AI assistance. Keep it separate from quotations and interpretations. |
| Marjory Wardrop, *The Man in the Panther’s Skin* (1912) | [English text and footnotes](work/en_q.json), [alignment](work/align_final.json), [pair corrections](work/pair_fixes.json), [project translations](work/text/en_new.txt) | 1,583 aligned translations and 79 project translations. The 1,734 footnotes at 1,040 stanzas use the local footnote number and Wardrop’s stanza number. Keep her secondary references and uncertainties attributed to her. |
| Teimuraz Bagrationi, *Explanation of the Poem Vepkhistqaosani*, ed. Gaioz Imedashvili (1960) | [Selected summaries](work/text/bagrationi.tsv) and [transcriptions](work/notes/), 382 passages at 319 stanzas | Identify the passage and page. Distinguish the modern summary, English explanation and expandable original. Preserve competing readings. |
| Levan Gvelesiani’s modern retelling with commentary (2008) | [Project chapter guide](COMMENTARY_ANALYSIS.md), one anchor in each chapter | Credit the project’s synthesis and link to its location. The guide uses different numbers, so the builder matches all four lines. |
| Akaki Shanidze, *ვეფხის-ტყაოსნის სიმფონია* (1956) | [Language guide](SYMPHONY_GUIDE.md), [Georgian explanations](work/text/concordance_ka.tsv), [variants](work/text/shanidze_emendations.tsv) and [1951 alignment](work/text/stanza_map_1951.tsv) | 25 language examples and 200 proposed changes at 191 stanzas. Cite the line and show the 1951 reading, proposal and reader’s decision separately. |
| *ვეფხისტყაოსანი. შინაარსი თავების მიხედვით*, 75-page digest, author unconfirmed | [28 excerpts](work/text/guide_quotes.json) | Quote only the supplied excerpt, label the PDF page and preserve the unknown authorship. |
| Five volumes of criticism, detailed below | [23 attributed studies](work/text/criticism.tsv) | Retain the source key, page range and both languages. State whose interpretation it is. |
| Project close readings | [Opening notes](site/techniques.js) and [later chapters](work/text/close_reading.tsv) | Every reading quotes the text. Expand the linked sources where present. The labels distinguish editorial notes from selected sources and automatic comparisons. |

### Criticism keys

| Key | Work | Locator |
| --- | --- | --- |
| I | Murman Tavdishvili, *რუსთველოლოგიური კრიტიკა*, vol. I, Universali, series published 2023–24 | Pages 5–8 and 118–120 in the selected notes |
| II | Same series, vol. II | Pages 106, 110, 112 and 382 |
| III | Same series, vol. III | Pages 296–299 |
| Z | Zaza Khintibidze, *შაირობის რუსთველური თეორიის შეჯამება*, *Kartvelologi* 25 (2016) | PDF pages 19–21 |
| E | Elguja Khintibidze, *ვეფხისტყაოსნის იდეურ-მსოფლმხედველობითი სამყარო* (2009) | Printed pages 408–416, selected passages |

Together with the unidentified digest these are the six local study PDFs described in [README](README.md). The site uses excerpts or attributed summaries. Keep the PDFs outside the public site.

## Chapter material

The [first](work/text/an_0.json) and [second](work/text/an_22.json) analysis files supply chapters 0–42. [Comparative readings](work/text/readings.tsv) cover chapters 0–64 and refer to Lado Asatiani and Nika Agiashvili’s [1996 prose retelling](https://dspace.nplg.gov.ge/handle/1234/406140). The comparison has its own works list, printed pages and scan pages. The chapter reading is editorial prose. The citations belong to that chapter unless a more precise passage is identified.

These are all distinct links in the analysis files and [additional studies](work/text/studies.json), grouped by work. Numbers in the right column are reader chapter IDs, starting at zero.

| Work or reference | Chapters |
| --- | --- |
| [ელგუჯა ხინთიბიძე, „ვეფხისტყაოსნის სიყვარული - ახალი ფილოსოფიური კონცეფცია“, ჟურნ. „ქართველოლოგი“ (თსუ)](http://kartvelologi.tsu.ge/public/ge/arqive/13/3) | 0, 10 |
| [ელგუჯა ხინთიბიძე, „რუსთველის ვეფხისტყაოსანი – კულტურული ხიდი აღმოსავლეთიდან დასავლეთისკენ და სეფიანთა ირანის ქართველები“, ჟურნ. „ქართველოლოგი“ (თსუ)](http://kartvelologi.tsu.ge/public/ge/arqive/12/1) | 0, 1, 9, 10 |
| [„ვეფხისტყაოსანი“, ქართული ვიკიპედია](https://ka.wikipedia.org/wiki/ვეფხისტყაოსანი) | 0 |
| [გურამ ჩიქოვანი, „თინათინი „ვეფხისტყაოსანში““, „ახლო აღმოსავლეთი და საქართველო“, №17, 2025](https://neg.iliauni.edu.ge/index.php/journal/article/view/205) | 1 |
| [ხვთისო ზარიძე, „ვეფხისტყაოსნის“ კომპოზიცია (2002), წიგნის ანოტაცია](https://dlab.ug.edu.ge/books/detail/257) | 1, 29, 58, 59, 60, 61, 62, 63, 64 |
| [„ჭაში ჩავარდნილი კაცის იგავი „ვეფხისტყაოსანში“ და მისი მხატვრული ფუნქცია“, ჟურნ. „სპეკალი“ (თსუ)](http://www.spekali.tsu.ge/index.php/ge/article/viewArticle/11/112) | 7 |
| [ნესტან სულავა და ნანა გონჯილაშვილი, „ვეფხისტყაოსნის“ გმირთა შინაგანი სამყაროს ახლებური გააზრებისათვის, გვ. 132–137](https://literaturatmcodneoba.tsu.ge/files/tematuri/rust-konfermasala.pdf#page=132) | 10, 11, 14, 16, 19, 48, 49, 50, 51, 52 |
| [თინათინ ლეკიაშვილი, „ვეფხისტყაოსნის“ ჰიპერბოლიზაცია შუასაუკუნეობრივი აზროვნების ჭრილში, „სპეკალი“, №14](https://www.spekali.tsu.ge/index.php/ge/article/viewArticle/14/234) | 17, 41, 51, 53, 54, 55, 56, 59 |
| [ნესტან სულავა, „ვეფხისტყაოსანი“ — მეტაფორა, სიმბოლო, ალუზია, ენიგმა, თბილისი — ნეკერი, 2009](https://dspace.nplg.gov.ge/bitstream/1234/411116/1/Vefxistyaosani_Metafora_Simbolo_Aluzia_Enigma.pdf) | 23, 28, 37 |
| [ზურაბ კიკნაძე, „ავთანდილის ანდერძი“, თბილისი — მერანი, 2001](https://dspace.nplg.gov.ge/bitstream/1234/448155/1/Avtandilis_Anderdzi_2001.pdf) | 23, 24, 32 |
| [მაკა ელბაქიძე, „ვეფხისტყაოსნის“ პოეტიკის ზოგიერთი საკითხი შუასაუკუნეების ფრანგულ სარაინდო რომანთან ტიპოლოგიურ მიმართებაში (2005), „პერსონაჟები“ და „ზღაპრულ-ფანტასტიკური სამყარო“](https://kartvelologybooks.tsu.ge/uploads/book/Elbakidze_Book.pdf) | 28, 42, 43, 44, 45, 46, 47, 48, 52, 56, 57 |
| [„ავთანდილის ანდერძი“ (სარედაქციო შენიშვნა), ქართველოლოგი, თსუ](http://kartvelologi.tsu.ge/public/ge/jurnal/9?page=2) | 32 |
| [ვიქტორ ნოზაძე, „ვეფხისტყაოსანის ღმრთისმეტყველება“, პარიზი, 1963](https://iverieli.nplg.gov.ge/bitstream/1234/3469/1/VepkhstqaosannisGmrtismetyveleba.pdf) | 32, 35, 36 |
| [შალვა ხიდაშელი, „რუსთაველის მსოფლმხედველობის საკითხები“, თბილისი — მეცნიერება, 1981](https://dspace.nplg.gov.ge/bitstream/1234/503255/1/RustavelisMsoflmxedvelobisSakitxebi_1981.pdf) | 32, 35 |
| [ელგუჯა ხინთიბიძე, „ვეფხისტყაოსნის“ „კარგი საეშმაკო“, ლიტერატურული ძიებანი, 45, 2025](https://literaryresearches.litinstituti.ge/index.php/literaryresearches/article/download/9953/10478/18915) | 36 |
| [ნესტან სულავა, „შვიდის“ სიმბოლური მნიშვნელობის შესახებ უძველეს კულტურულ სივრცესა და ძველ ქართულ მწერლობაში, თსუ საქართველოს ისტორიის ინსტიტუტის შრომები, XX, 2024](https://dspace.tsu.ge/handle/123456789/2577) | 39 |
| [ნესტან სულავა, „ვეფხისტყაოსანი“ — მეტაფორა, სიმბოლო, ალუზია, ენიგმა (2009), ფატმანის შესახებ](https://iverieli.nplg.gov.ge/bitstream/1234/411116/1/Vefxistyaosani_Metafora_Simbolo_Aluzia_Enigma.pdf#page=33) | 43, 46, 47, 57 |
| [თამარ ხვედელიანი, ისევ „ინდო-ხატაელთა ამბის“ პრობლემის გამო, VI სიმპოზიუმის თეზისები, გვ. 115–116](https://www.litinstituti.ge/vi-simpoz-tezisebi.pdf#page=115) | 60, 61, 62, 63 |

The two Sulava 2009 entries refer to the same book. The second points specifically to the Fatman discussion. The Wikipedia article and the catalogue description of Zaridze’s book are background references. Avoid treating either as direct evidence for a particular line.

## Other reading aids

- [Edition table](work/text/numbers.tsv) and [alignment procedure](build/11_numbers.py) compare the academic 1988 text, Natadze’s school 2011 text, Vakhtang VI’s 1712 text via Shanidze 1937, the Avalishvili manuscript via the 2005 edition, Shervashidze 2013 and the complete manuscript collection of 1960–63. The reader also shows 1951 and Wardrop numbers. Preserve missing matches.
- [People](work/people.json), [places and routes](work/places.json) and [chapter descriptions](work/chapters.json) are project aids. Cite first appearances and relevant stanzas. Keep the journey map schematic.
- [Illustration records](work/pics.json) supply 51 placed pictures and individual Wikimedia Commons credits for Mamuka Tavakalashvili, Mihály Zichy and unidentified artists including manuscripts S-5006 and H-2074. The margin follows H-2074 and the closing ornament follows the 1712 Tbilisi title page. Keep artist, manuscript and source with each image. [About](build/about.html) also records typeface credits.
- The glossary and interlinear meanings have a separate editor and workflow. Technique records never use a dictionary entry as evidence.

## Adding a reading consistently

1. Locate the passage in the built reader. Record a reader stanza, a line from 1 to 4 and an exact, unique phrase from that line. Include internal punctuation. Confirm any edition mismatch before attaching a note.
2. For chapters 2–64 use [close_reading.tsv](work/text/close_reading.tsv). Each tab-separated row holds stanza.line, category, Georgian, English and optional source references. A row starting with stanza:lemma selects a Bagrationi note. The field `study` in position three selects the existing attributed study. The @ lines mark the chapter boundaries of the releases. For the opening and chapter 1 use the array format below in [techniques.js](site/techniques.js). Each stanza has at most one note per category.
3. Give a short Georgian and English explanation of the effect. Name the speaker or commentator where relevant. Distinguish a documented custom from a fictional scene or a reported tradition. Present a proposed allusion as a reading and cite the person who proposed it. Use square brackets around a related reader stanza number to link it.
4. Append any supporting references from the same stanza. The panel resolves them against the existing records. Never copy a commentary passage into a new source record. For chapter-only evidence, retain the chapter citation until an exact passage is available.
5. Run `node build/readings.js` and then `node build/check_techniques.js` from the repository root after edits or a rebuild. Check the index, the highlighted wording, each citation, both menu languages and the bottom panel on narrow and wide screens. Bump the modified asset versions when publishing. The readings are editorial drafts pending specialist review.

```js
// [line, phrase, technique, Georgian explanation, English explanation, ...sources]
[4, 'მზე თინათინებდა', 'wordplay', georgianText, englishText, 'w:1', 'b:მზე თინათინებდა']
```

| Reference | Resolves to |
| --- | --- |
| `b:მზე თინათინებდა` or `b:` | Bagrationi on the named expression or the entire stanza. The check rejects ambiguous matches. |
| `w:1` | Wardrop’s first footnote in this stanza |
| `study`, `guide` | Attributed criticism or the project synthesis after Gvelesiani |
| `language`, `variants` | Concordance example or textual comparison |
| `quote` | Digest excerpt and PDF page |

Use `#/techniques` for the illustrated index, `#/techniques/wordplay` for a category, `#/52/note/wordplay` for a passage, `#/notes` for all source groups and `#/38/note/language` for a particular source. The source index is built with the chapter data. The literary build reads chapter files without changing them.


## Automatic observations

[The builder](build/readings.js) selects examples of repeated words or openings, runs of three or more distinct words starting with one consonant, matching endings of six or more letters, sequences of at least three words found in different stanzas and pairs of images sharing a line in more than one stanza. It prioritises curated readings and limits the number of icons. These examples are selective. Shared words alone do not establish deliberate allusion. The [image form rules](site/imagery.js) are independent of the glossary.
