// Run with node build/check_techniques.js after rebuilding the chapter files.
'use strict';
const assert = require('node:assert/strict');
const stanzas = new Map();
global.VT = {add(k, rows) { rows.forEach(s => stanzas.set(s.n, s)); }};
require('../site/data/meta.js');
require('../site/techniques.js');
require('../site/stanzas.js');
require('../site/imagery.js');
require('../site/data/images.js');
require('../site/data/readings.js');
for (const chapter of VT.chapters) require('../site/data/ch' + String(chapter.k).padStart(2, '0') + '.js');

let total = 0, links = 0;
const used = new Set();
for (const [n, rows] of Object.entries(VT.techniques)) {
  const s = stanzas.get(+n), keys = new Set();
  assert(s && rows.length, 'Check stanza ' + n);
  for (const [line, phrase, key, ka, en, ...sources] of rows) {
    const label = n + '.' + line + ' ' + key;
    const text = s.l[line - 1];
    assert(phrase && text && text.split(phrase).length === 2, 'Missing or ambiguous quote at ' + label);
    assert(Object.hasOwn(VT.devices, key) && !keys.has(key), 'Unknown or duplicate technique at ' + label);
    keys.add(key);
    used.add(key);
    const feature = VT.features[n+'-'+key];
    if (feature?.kind === 'source') assert(sources.length, label);
    else if (feature?.kind === 'pattern') {
      const info = feature.info;
      if (key === 'echo') assert.equal(stanzas.get(info[0]).l[info[1]-1],info[2]);
      if (key === 'motif') assert.equal(stanzas.get(info[1]).l[info[2]-1],info[3]);
      if (key === 'sound') assert(info[1].length>=3,label);
    } else assert(ka.trim() && en.trim(), 'Translation missing at ' + label);
    for (const ref of sources) {
      let valid;
      if (ref.startsWith('b:')) {
        const matches = (s.commentary?.bagrationi || []).map(i => s.g[i]).filter(g => g.w === ref.slice(2));
        valid = matches.length === 1 && matches[0].pg && matches[0].modern;
      } else if (/^w:[1-9]\d*$/.test(ref)) {
        valid = s.w && s.f[Number(ref.slice(2)) - 1];
      } else if (ref === 'quote') valid = s.quote?.page && s.quote.text;
      else valid = ['guide', 'study', 'language', 'variants'].includes(ref) && s.commentary?.[ref];
      assert(valid, 'Check source ' + ref + ' at ' + label);
      links++;
    }
    total++;
  }
}
for (const [n,line,text,keys] of VT.images) {
  assert.equal(stanzas.get(n).l[line-1],text);
  assert.deepEqual(keys,Object.keys(VT.motifs).filter(k=>VT.imageWords(text,k).length));
}
for (const k of Object.keys(VT.motifs)) assert(VT.images.some(row=>row[3].includes(k)));
console.log(total, 'readings,', Object.keys(VT.techniques).length, 'stanzas,', used.size, 'categories,', links, 'citations checked');

for (const [n, readings] of Object.entries(VT.stanzaNotes)) {
  assert(stanzas.has(+n) && readings.length === 2 && !VT.debates[n], n);
  for (const [title, body] of readings) {
    assert(title.trim() && body.trim(), n);
    for (const m of body.matchAll(/\[(\d+)(?:[–-](\d+))?\]/g)) {
      assert(stanzas.has(+m[1]) && (!m[2] || stanzas.has(+m[2])), n);
    }
  }
}
for (const [n, [ka,en,pair]] of Object.entries(VT.debates)) {
  const s = stanzas.get(+n);
  assert(ka && en && s.commentary.study, n);
  if (pair?.startsWith('b:')) assert(s.commentary.bagrationi.some(i => s.g[i].w === pair.slice(2)), n);
  else if (pair) assert(pair.startsWith('w:') && s.f[+pair.slice(2)-1], n);
}
console.log(Object.keys(VT.stanzaNotes).length, 'thematic readings,', Object.keys(VT.debates).length, 'debated readings checked');
