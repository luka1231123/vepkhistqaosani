// Run with node build/check_techniques.js after rebuilding the chapter files.
'use strict';
const assert = require('node:assert/strict');
const stanzas = new Map();
global.VT = {add(k, rows) { rows.forEach(s => stanzas.set(s.n, s)); }};
require('../site/data/meta.js');
require('../site/techniques.js');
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
    assert(ka.trim() && en.trim(), 'Translation missing at ' + label);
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
assert.deepEqual(used, new Set(Object.keys(VT.devices)));
console.log(total, 'readings,', Object.keys(VT.techniques).length, 'stanzas,', used.size, 'categories,', links, 'citations checked');
