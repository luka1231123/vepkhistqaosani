# Sources and editing

[Shanidze’s dictionary](https://lev.tsu.ge/liv/vepxvistxaosani.php) supplies the senses in [shanidze.tsv](work/text/shanidze.tsv). Each row gives the search headword, a short editorial gloss and the exact forms to annotate. Check inflections against the poem before adding them. Local [Bagrationi](https://dspace.nplg.gov.ge/handle/1234/458578) notes retain their own page numbers. The reader no longer copies historical commentary across stanzas.

[Comparative readings](work/text/readings.tsv) refer to printed pages in [Asatiani and Agiashvili, 1996](https://dspace.nplg.gov.ge/handle/1234/406140). Illustration inserts shift the scan numbers at printed pages 11 and 15. The book is a condensed retelling. No stanza paraphrases are derived from it. [Studies](work/text/studies.json) lists the additional scholarship. Chapter numbers start at zero.

Rebuild from the repository root.

```sh
(cd work && uv run --with fonttools --with brotli python ../build/20_site.py)
(cd build && python3 30_extra.py)
```
