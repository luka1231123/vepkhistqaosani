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

The view menu switches short Georgian meanings on or off. The full dictionary entry remains available on tap. A word counts as archaic when it passes two checks in [interlinear.py](build/interlinear.py).

1. It is rare today. The form and its headword each occur fewer than 25 times per million words in 24.3 million words of modern Georgian web and news text.
2. It is a known old word, listed in [shanidze.tsv](work/text/shanidze.tsv) or [archaic.tsv](work/text/archaic.tsv).

Rarity alone is not enough, because old endings make common words look rare (კაცსა, მზესა). Familiar words with an older sense, such as წიგნი, are listed by hand in `SHIFTED`. Words whose sense changes between stanzas, such as ზარი and რული, get no label. Headwords found 30 times or more are labelled at most once per ten stanzas within each chapter.

[archaic.tsv](work/text/archaic.tsv) holds 12 old function words, such as მუნ and თვარა, that have no entry in Shanidze’s dictionary. Their meanings are editorial. Each was compared with the paraphrases of the stanzas that use it.

[modern_counts.tsv](work/text/modern_counts.tsv) is derived from the [Leipzig Corpora Collection](https://wortschatz.uni-leipzig.de/en/download/Georgian) lists `kat-ge_web_2019_1M` and `kat_newscrawl_2016_1M`, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). After adding words, run `python3 ../build/12_frequency.py /path/to/web-words.txt /path/to/news-words.txt` from work/ and rebuild.
