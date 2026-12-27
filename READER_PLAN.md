# Studying Rustaveli in the reader

[myShakespeare](https://myshakespeare.com/features) combines close reading with recordings, performances, annotations and comprehension questions. [Folger’s digital editions](https://www.folger.edu/explore/shakespeares-works/download/) show how numbered texts and structured exports can support study. The unit here is a numbered Georgian stanza. Its number in other editions belongs in the edition table.

## Available now

- The [literary notes](READING_SOURCES.md) cover 17 categories across 65 chapters. Use [Recurring imagery](https://dzirkva.ge/vefx/#/imagery) to compare two passages. Choose the labelled icons beneath a stanza or use the Literary techniques index. The cited words stay highlighted above the bottom panel. The book icon collects the stanza’s sources, including prose excerpts and Wardrop’s notes.

- [Stanza commentary](https://dzirkva.ge/vefx/#/notes) opens the relevant verse with its notes expanded. Filter the index by source or use the chapter’s list of annotated stanzas. Word explanations, the supplied paraphrase, prose excerpts and chapter analysis remain distinct.
- Compare [12](https://dzirkva.ge/vefx/#/12/note) with [17](https://dzirkva.ge/vefx/#/17/note) for Zaza Khintibidze’s account of brevity and sustained narrative. Read [214](https://dzirkva.ge/vefx/#/214/note) aloud for the repeated prefix. Follow [1424](https://dzirkva.ge/vefx/#/1424/note) to [1660](https://dzirkva.ge/vefx/#/1660/note) for Tavdishvili’s reading of the sound of battle.
- The repository guide supplies a Georgian discussion for one key stanza in each chapter. This is an editorial synthesis based on Gvelesiani. The wording is the project's. Variant tables compare readings without changing the poem.

## Next releases in order

1. **Extend the technique index.** Review the editorial examples with a specialist and check the automatic observations against the verse. Run `node build/check_techniques.js` after rebuilding.
2. **Write in the margins.** Extend bookmarks with a selected phrase and private text stored on the device. Export and import JSON with edition, stanza and quote. A mismatched quote should prompt review before reattaching. Verify a round trip on desktop and mobile.
3. **Check understanding.** Start with the three plans for entering Kajeti. Link each answer to the relevant line in 1403, 1407 or 1412. Keep questions about disputed readings open-ended. Accept a saved response without assigning a truth score. Require a reviewed evidence link for every scored option.
4. **Listen and compare.** Pilot a rights-cleared Georgian recitation of the prologue with per-stanza timestamps, keyboard playback, speed controls and a transcript. Add short, attributed discussions of contrasting readings after the pilot. Test with audio unavailable and preserve the current reading position.

## Source checks before release

Run the README build. The generator checks the four lines of each chapter example, current lines in the emendations table and 1951 numbering. Keep the source revision used by sourceLink in site/app.js in sync with the imported guides. Check scan pages before accepting new OCR readings. Keep the six local PDFs out of the public build. For disputed readings record the scholar, page and alternative. Never fill a paraphrase gap with an interpretation.
