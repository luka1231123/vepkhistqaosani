# vepkhistqaosani

A reader for Shota Rustaveli's *ვეფხისტყაოსანი* (The Knight in the Panther's Skin) in two separate editions:

- **Georgian**, `site/index.html`, https://dzirkva.ge/vefx/. All 1,662 stanzas with paraphrases in modern Georgian, a glossary, 382 notes after Teimuraz Bagrationi (ed. G. Imedashvili, Tbilisi, 1960), literary techniques and imagery. No English.
- **English**, `site/en.html`, https://dzirkva.ge/vefx/en.html. Marjory Wardrop's 1912 prose with her footnotes (79 stanzas she does not have were translated for this site) and commentary in English. No Georgian verse, glossary or word studies.

Both have search, bookmarks, pictures, a chart of the people and a map of the journeys. They share `app.js`, `extra.js` and the data; the `lang` of the HTML page picks the edition. A link in the footer changes the edition and keeps the stanza. The website is plain HTML, CSS and JavaScript in `site/`; the source data is in `work/` and the scripts that build one from the other are in `build/`. The About pages, `build/about.ka.html` and `build/about.en.html`, list sources and font licences.

## Reading aids

[Stanza commentary](https://dzirkva.ge/vefx/#/notes) groups the project guide, PDF scholarship, Bagrationi, language examples and Shanidze’s variants. See the [reader plan](READER_PLAN.md) for examples and the next features. The builder reads the two Markdown guides and their TSV files through [stanza_notes.py](build/stanza_notes.py). Georgian explanations of the numbered language sections are in [concordance_ka.tsv](work/text/concordance_ka.tsv).

All 1,662 stanzas include modern Georgian prose from [paraphrases.md](paraphrases.md). The reader includes 397 entries from [Shanidze’s dictionary](https://lev.tsu.ge/liv/vepxvistxaosani.php) and 3,786 editorial entries, linked to 5,200 forms. All 65 chapters have Georgian and English comparative notes with page citations. See [sources and editing](WORD_NOTES.md).

[SYMPHONY_GUIDE.md](SYMPHONY_GUIDE.md) explains Rustaveli's grammar and how to use Shanidze's 1956 concordance. [COMMENTARY_ANALYSIS.md](COMMENTARY_ANALYSIS.md) has a Georgian commentary and analysis for each chapter, based on Levan Gvelesiani's 2008 retelling.

## What's left

- Review the 1,662 AI-assisted paraphrases against the poem.
- Review the modern summaries of Bagrationi’s commentary, word senses, comparative analysis, English notes and site translations with a specialist. Expand dictionary coverage beyond the selected forms.
- The original chapter summaries cover chapters 0–42.

## Using the six study PDFs

Keep the PDFs locally. Page numbers below count PDF pages unless marked printed.

- Murman Tavdishvili, *რუსთველოლოგიური კრიტიკა* I–III (Universali, 2023–24). Volume I discusses variant readings on pp. 3–8, II gives context on David Soslan on p. 62, III argues for his identification on pp. 296–299. The first file is named `Murman Tavdishvili.pdf`. Text extracts in Latin transliteration.
- Zaza Khintibidze, *შაირობის რუსთველური თეორიის შეჯამება*, ქართველოლოგი 25 (2016), pp. 20–21. Compare stanzas 15 and 17.
- Elguja Khintibidze, *ვეფხისტყაოსნის იდეურ-მსოფლმხედველობითი სამყარო* (2009). Use printed pages for symbolism and ethics. Printed 412 is PDF 414. Check OCR against the scan.
- *ვეფხისტყაოსანი. შინაარსი თავების მიხედვით* (75 pages, author unconfirmed). Match by wording and episode, since chapter numbers differ. Use short exact excerpts in `work/text/guide_quotes.json`. These are comparisons, not complete stanza paraphrases.

Add attributed bilingual interpretations to `work/text/criticism.tsv` using reader stanza numbers and source keys I, II, III, Z or E. Keep conflicting readings explicit. Only change `paraphrases.md` with approved stanza text. Rebuild from the repository root with `(cd work && uv run --with fonttools --with brotli python ../build/20_site.py) && (cd build && python3 30_extra.py)`. Check the affected stanzas in both editions and bump asset versions in `index.html` and `en.html` before publishing.
