# Sources and editing

[Shanidze’s dictionary](https://lev.tsu.ge/liv/vepxvistxaosani.php) supplies the senses in [shanidze.tsv](work/text/shanidze.tsv). Each row gives the search headword, a short editorial gloss and the exact forms to annotate. Check inflections against the poem before adding them.

[Selected Bagrationi notes](work/text/bagrationi.tsv) give concise modern Georgian readings of imagery, wordplay, customs and interpretations. Omit bare glosses and repetitions. Attribute conjectures and variant readings to Bagrationi. To add a note, copy the source id, stanza (n), line and word from [the transcriptions](work/notes/) and add the summary in the modern column. Leave the word empty for a whole stanza. An id can cover several passages, so all four fields must match. The build joins each summary to its existing [1960 edition](https://dspace.nplg.gov.ge/handle/1234/458578) excerpt, English text and page number. Omitted notes stay in the source files.

[Comparative readings](work/text/readings.tsv) refer to printed pages in [Asatiani and Agiashvili, 1996](https://dspace.nplg.gov.ge/handle/1234/406140). Illustration inserts shift the scan numbers at printed pages 11 and 15. The book is a condensed retelling. No stanza paraphrases are derived from it. [Studies](work/text/studies.json) lists the additional scholarship. Chapter numbers start at zero.

[Stanza numbers](work/text/numbers.tsv) gives the number of each stanza in six other texts. [11_numbers.py](build/11_numbers.py) makes it and names the source pages. The 1951 numbers come from [stanza_map_1951.tsv](work/text/stanza_map_1951.tsv), and Wardrop’s from the English alignment. An empty cell means no match.

Rebuild from the repository root.

```sh
(cd work && uv run --with fonttools --with brotli python ../build/20_site.py)
(cd build && python3 30_extra.py)
```

## Inline meanings

The view menu switches short Georgian meanings on or off. The full dictionary entry remains available on tap. [interlinear.py](build/interlinear.py) checks selected dictionary forms against the modern paraphrases and a 67,118-token comparison sample. Four or more matches in the sample or eight in the prose generally suppress a label. Older senses of familiar words such as წიგნი can override this. Frequent headwords in the poem are labelled at most once per ten stanzas within each chapter. Frequency is a selection aid, not proof of archaism.

[ud_counts.tsv](work/text/ud_counts.tsv) contains form and lemma counts for dictionary terms derived from [UD Georgian GLC, Irina Lobzhanidze](https://github.com/UniversalDependencies/UD_Georgian-GLC/tree/r2.17) and [UD Georgian GNC, Paul Meurer](https://github.com/UniversalDependencies/UD_Georgian-GNC/tree/r2.17), release 2.17, under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). To refresh, place the six train, dev and test .conllu files together and run `python3 ../build/12_frequency.py /path/to/files` from work/ before rebuilding.
