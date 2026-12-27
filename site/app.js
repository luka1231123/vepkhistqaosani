/* ვეფხისტყაოსანი: reader. No libraries; works from a folder or any static host. */
(function () {
'use strict';
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var main = $('#main'), root = document.documentElement;
var store = {
  get: function (k, d) { try { var v = localStorage.getItem('vt.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set: function (k, v) { try { localStorage.setItem('vt.' + k, JSON.stringify(v)); } catch (e) {} }
};

/* ---------- words of the interface ---------- */
var T = {
  close: ['დახურვა', 'Close'], fit: ['ტაეპი ერთ ხაზზე', 'Fit each verse on one line'],
  skip: ['ტექსტზე გადასვლა', 'Skip to the text'], menu: ['მენიუ', 'Menu'], contents: ['სარჩევი', 'Contents'],
  words: ['ლექსიკონი', 'Glossary'], people: ['პირნი', 'People'], roads: ['გზები', 'Journeys'], pictures: ['სურათები', 'Pictures'],
  marks: ['სანიშნეები', 'Bookmarks'], search: ['ძებნა', 'Search'], view: ['ხედი', 'View'], about: ['გამოცემის შესახებ', 'About this edition'],
  para: ['პერიფრაზი', 'Georgian paraphrase'], an: ['ანალიზი', 'Analysis'], srcs: ['გამოყენებული ლიტერატურა', 'Works used'], face: ['პოემის შრიფტი', 'Typeface of the poem'],
  meanings: ['განმარტებები სიტყვების ქვეშ', 'Meanings under words'],
  size: ['ასოს ზომა', 'Text size'], showen: ['ინგლისური თარგმანი', 'English translation'], allnotes: ['ყველა განმარტება ღიად', 'Show every note'],
  rh: ['რითმა ცალკე სვეტად', 'Rhyme in its own column'], night: ['ღამის ფერები', 'Night colours'], ui: ['მენიუს ენა', 'Menu language'],
  begin: ['კითხვის დაწყება', 'Begin reading'],
  resume: ['გაგრძელება, სტროფი ', 'Continue at stanza '], mark: ['ჩანიშვნა', 'Bookmark'], unmark: ['სანიშნის მოხსნა', 'Remove bookmark'],
  link: ['ბმულის კოპირება', 'Copy link'], copied: ['დაკოპირდა', 'Copied'], prev: ['წინა თავი', 'Previous chapter'], next: ['შემდეგი თავი', 'Next chapter'],
  stanza: ['სტროფი', 'Stanza'], src: ['თეიმურაზ ბაგრატიონის მიხედვით, გვ. ', 'After Teimuraz Bagrationi, p. '],
  excerpt: ['დედანი', 'Original Georgian'], shanidze: ['აკაკი შანიძის მიხედვით', 'After Akaki Shanidze'],
  wn: ['უორდროპის შენიშვნა ', 'Wardrop’s note '], whole: ['შენიშვნა მთელ სტროფზე', 'Note on the whole stanza'],
  find: ['სიტყვა, ფრაზა ან სტროფის ნომერი', 'Word, phrase or stanza number'],
  findhint: ['ეძებეთ ქართულად ან ინგლისურად.', 'Search in Georgian or English.'], loading: ['იტვირთება', 'Loading'],
  none: ['ვერაფერი მოიძებნა.', 'Nothing found.'], found: ['ნაპოვნია: ', 'Found: '], first200: [' (ნაჩვენებია პირველი 200)', ' (first 200 shown)'],
  nomarks: ['ჯერ არაფერი ჩაგინიშნავთ. შეეხეთ სტროფის ნომერს და აირჩიეთ „ჩანიშვნა“.', 'No bookmarks yet. Tap a stanza number and choose “Bookmark”.'],
  own: ['საიტის თარგმანი', 'this site’s translation'], source: ['წყარო', 'Source'], first: ['პირველად: სტროფი ', 'First seen: stanza '],
  inch: ['თავები: ', 'Chapters: '], told: ['მონათხრობი', 'told in flashback'], missing: ['ასეთი გვერდი არ არის.', 'There is no such page.'],
  nums: ['სტროფის ნომრები გამოცემებში', 'Stanza numbers by edition'], edition: ['გამოცემა', 'Edition'], number: ['სტროფის ნომერი', 'Stanza number'],
  noted: ['ამ გამოცემის ასეთი სტროფი საიტზე არ არის.', 'This reader has no stanza with that number in this edition.'], fulltable: ['სრული ცხრილი', 'Full table'],
  fail: ['ტექსტი ვერ ჩაიტვირთა. განაახლეთ გვერდი.', 'The text did not load. Refresh the page.']
};
var view = store.get('view', {});
if (view.face === undefined) view.face = 3;
if (view.size === undefined) view.size = 1;
if (view.en === undefined) view.en = true;
if (view.rh === undefined) view.rh = true;
if (view.para === undefined) view.para = true;
if (view.meanings === undefined) view.meanings = true;
var L = view.ui === 'en' ? 1 : 0;
function t(k) { return T[k][L]; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function two(a, sep) { return esc(a[0]) + (a[1] ? (sep || ' ') + '<span lang="en">' + esc(a[1]) + '</span>' : ''); }

/* ---------- loading ---------- */
var pend = {};
function load(src) {
  return pend[src] || (pend[src] = new Promise(function (ok, no) {
    var s = document.createElement('script'); s.src = 'data/' + src + '.js?v=11';
    s.onload = ok; s.onerror = function () { delete pend[src]; no(new Error(src)); }; document.head.appendChild(s);
  }));
}
function chapter(k) { return VT.ch[k] ? Promise.resolve(VT.ch[k]) : load('ch' + (k < 10 ? '0' : '') + k).then(function () { return VT.ch[k]; }); }
function everything() { return Promise.all(VT.chapters.map(function (c) { return chapter(c.k); })); }
function chOf(n) { for (var i = 0; i < VT.chapters.length; i++) if (n >= VT.chapters[i].a && n <= VT.chapters[i].b) return VT.chapters[i]; return null; }

/* ---------- the stanza ---------- */
var isGeo = /[ა-ჶ]/;
function splitRhyme(w, r) {           // cut the shared rhyme letters off the last word
  var i = w.length, c = 0;
  while (i > 0 && c < r) { i--; if (isGeo.test(w[i])) c++; }
  return i > 0 ? [w.slice(0, i), w.slice(i)] : [w, ''];
}
function lineHTML(s, li) {
  var ws = s.l[li].split(' '), last = ws.length - 1;
  while (last > 0 && !isGeo.test(ws[last])) last--;
  var tot = (s.l[li].match(/[აეიოუ]/g) || []).length, k = 0, cut = 0;      // the pause in the middle of the shairi line
  ws.some(function (w, i) { k += (w.match(/[აეიოუ]/g) || []).length; if (k >= tot / 2) { cut = i + 1; return true; } });
  while (cut < ws.length && !isGeo.test(ws[cut])) cut++;
  var out = ws.map(function (w, wi) {
    var ids = [], cls = 'w', at = '';
    (s.g || []).forEach(function (g, i) { if (g.p && g.p[0] === li && wi >= g.p[1] && wi <= g.p[2]) ids.push(i); });
    if (ids.length) { cls += ' g'; at = ' data-g="' + ids.join() + '"'; }
    if (at) at += ' role="button" tabindex="0" aria-haspopup="dialog"';
    var hint = ids.map(function (i) { return s.g[i].inline; }).find(Boolean);
    var txt = esc(w);
    if (s.r && wi === last) { var p = splitRhyme(w, s.r); if (p[1]) txt = esc(p[0]) + '<span class="r">' + esc(p[1]) + '</span>'; }
    if (hint) {
      cls += ' glossed';
      txt += '<span class="underword" data-meaning="' + esc(hint) + '"></span>';
    }
    return '<span class="' + cls + '"' + at + '>' + txt + '</span>';
  });
  return '<span class="h">' + out.slice(0, cut).join(' ') + '</span> <span class="h">' + out.slice(cut).join(' ') + '</span>';
}
// The label has no effect on word width. Allocate another row only for
// neighbours that would collide, including on a fitted mobile verse.
function positionMeanings() {
  if (!view.meanings || !cur.length) return;
  var layout = [], lastTop, ends = [];
  $$('.v .underword').forEach(function (label) {
    var word = label.parentElement.getBoundingClientRect();
    var box = label.closest('.v').getBoundingClientRect();
    var width = label.getBoundingClientRect().width;
    if (lastTop === undefined || Math.abs(word.top-lastTop)>3) ends = [];
    lastTop = word.top;
    var left = Math.max(box.left, Math.min(box.right-width, word.left+(word.width-width)/2));
    var row = 0;
    while (ends[row] !== undefined && left < ends[row]+5) row++;
    ends[row] = left+width;
    layout.push([label, left-word.left, row]);
  });
  layout.forEach(function (entry) {
    entry[0].style.left = entry[1]+'px';
    entry[0].parentElement.style.setProperty('--tier',entry[2]);
  });
}
window.addEventListener('resize',positionMeanings);
document.fonts.addEventListener('loadingdone', positionMeanings);
function enHTML(s) {
  if (!s.e) return '';
  var h = esc(s.e).replace(/_([^_]+)_/g, '<i>$1</i>').replace(/⟦(\d+)⟧/g, '<sup><button type="button" data-f="$1" aria-label="' + esc(t('wn')) + '$1">$1</button></sup>');
  return '<p class="en" lang="en"><span class="caption">English translation</span>' + h + (s.w === 0 ? ' <span class="own">(' + esc(T.own[1]) + ')</span>' : '') + '</p>';
}
function footHTML(f) {
  return esc(f).replace(/_([^_]+)_/g, '<i>$1</i>').replace(/\{(\d+):(\d*)\}/g, function (m, w, n) { return n ? '<a href="#/' + n + '">' + n + '</a>' : w; });
}
function guideHTML(q) {
  if (!q) return '';
  return '<details class="guide"><summary>' + (L ? 'Compare Georgian prose' : 'შეადარეთ პროზას') +
    '</summary><p lang="ka">' + esc(q.text) + '</p><small><a href="#/about/prose">' + (L?'Chapter digest':'შინაარსი თავების მიხედვით') + '</a> · PDF ' + esc(q.page) + '</small></details>';
}
var noteTypes = {
  guide: ['სტროფი თავის კონტექსტში', 'Stanza in context'],
  study: ['მკვლევრის თვალსაზრისი', 'Scholarship'],
  language: ['ენა და ლექსწყობა', 'Language and verse'],
  bagrationi: ['თეიმურაზ ბაგრატიონი', 'Teimuraz Bagrationi'],
  variants: ['ტექსტის ვარიანტები', 'Textual variants']
};
function noteLink(n) { return '#/' + n + '/note'; }
function notebookTitle() { return L ? 'Stanza commentary' : 'სტროფების კომენტარები'; }
function sourceLink(path, line, label) {
  return '<a target="_blank" rel="noopener" href="https://github.com/luka1231123/vepkhistqaosani/blob/1057fc8773a0956e5d2d468a60b7afbd5033acae/' +
    path + '#L' + line + '">' + esc(label) + '</a>';
}
function related(text) {
  return refs(text).replace(/href="#\/(\d+)"/g, function (m,n) {
    return VT.noteIndex.some(function (x) { return x[0] === +n; }) ? 'href="' + noteLink(n) + '"' : m;
  });
}
function variantHTML(v) {
  var status = {
    'has correction':['აქ შანიძის შესწორებაა','Reader follows the correction'],
    'keeps 1951 reading':['აქ 1951 წლის ფორმაა','Reader keeps the 1951 reading'],
    'different reading':['აქ სხვა ვარიანტია','Reader differs from both']
  };
  return '<div class="variant"><b>' + (L ? 'Line ' : 'ტაეპი ') + v.line + ' · ' + status[v.status][L] + '</b>' +
    '<dl><dt>1951 · ' + v.old + '</dt><dd lang="ka">' + esc(v.printed) + '</dd><dt>' + (L?'Shanidze':'შანიძე') +
    '</dt><dd lang="ka">' + esc(v.proposed) + '</dd></dl><small>' +
    sourceLink('work/text/shanidze_emendations.tsv', v.row, 'ა. შანიძე, ვეფხის-ტყაოსნის სიმფონია (1956) · ' + (L?'comparison table':'შედარების ცხრილი')) + '</small></div>';
}
function commentaryHTML(s) {
  var c = s.commentary;
  if (!c) return '';
  var h = '', types = Object.keys(noteTypes).filter(function (k) { return c[k]; });
  types.forEach(function (key) {
    var item = c[key];
    if (types.length > 1) h += '<h4>' + noteTypes[key][L] + '</h4>';
    if (key === 'guide') h += '<p lang="ka">' + esc(item.text) + '</p><small>' +
      '<a href="#/about/gvelesiani">' + (L ? 'After Levan Gvelesiani (2008)' : 'ლევან გველესიანის მიხედვით (2008)') + '</a></small>';
    if (key === 'study') h += studyHTML(item);
    if (key === 'language') h += '<p lang="ka">' + related(item.ka) + '</p><p lang="en" class="aen">' + esc(item.en) + '</p><small>' +
      sourceLink('SYMPHONY_GUIDE.md',item.sourceLine,L?'Notes on Shanidze’s concordance':'შანიძის სიმფონიის მიხედვით') + ' · ' + (L?'Line ':'ტაეპი ') + item.line + '</small>';
    if (key === 'bagrationi') h += item.map(function (i) {return gNote(s,i);}).join('');
    if (key === 'variants') h += item.map(variantHTML).join('');
  });
  return '<details class="stanza-note"><summary>' + (types.length===1 ? noteTypes[types[0]][L] : (L?'Stanza commentary':'სტროფის კომენტარი')+' · '+types.length) +
    '</summary><div>' + h + '<div class="note-nav"><a href="' + noteLink(s.n) + '">' + (L?'Permalink':'ბმული') +
    ' ↗</a><a href="#/notes">' + notebookTitle() + '</a></div></div></details>';
}
function chapterNotes(st) {
  var items=st.filter(function (s) { return s.commentary; });
  return '<details class="chapter-notes"><summary>' + notebookTitle() + ' · ' + items.length + '</summary><div>' +
    items.map(function (s) { return '<a href="' + noteLink(s.n) + '">' + s.n + '</a>'; }).join('') +
    '<a href="#/notes">' + (L?'All chapters':'ყველა თავი') + ' →</a></div></details>';
}
function stanzaHTML(s) {
  var marks = store.get('marks', {}), whole = (s.g || []).some(function (g) { return !g.p; });
  return '<section class="st' + (marks[s.n] ? ' marked' : '') + '" id="s' + s.n + '" data-n="' + s.n + '">' +
    '<div class="num"><button type="button" class="n" aria-expanded="false" aria-label="' + esc(t('stanza')) + ' ' + s.n + '">' + s.n + '</button>' +
    (whole ? '<button type="button" class="whole" title="' + esc(t('whole')) + '" aria-label="' + esc(t('whole')) + '">*</button>' : '') + '</div>' +
    '<div class="v">' + s.l.map(function (_, i) { var f = s.t && s.t[i][view.face]; var note = s.commentary;
      var cited = note && ((note.language && note.language.line === i+1) ||
        (note.variants || []).some(function (v) { return v.line === i+1; }));
      return '<p class="l' + (cited ? ' cited' : '') + '"' + (f ? ' style="--ls:' + f[0] + 'em;--fs:' + f[1] + '"' : '') + '>' + lineHTML(s, i) + '</p>'; }).join('') + '</div>' +
    commentaryHTML(s) + '<div class="side"><aside class="sch" aria-live="polite"></aside>' + (s.p ? '<p class="para" lang="ka"><span class="caption">პერიფრაზი</span>' + esc(s.p) + '</p>' : '') + guideHTML(s.quote) + '</div>' + enHTML(s) + '</section>';
}
var dictionaryURL = 'https://lev.tsu.ge/liv/vepxvistxaosani.php';
var commentaryURL = 'https://dspace.nplg.gov.ge/handle/1234/458578';
function definitionHTML(g) {
  var gloss = g.d ? '<p lang="ka">' + esc(g.d[1]) + '</p><cite><a href="' + dictionaryURL +
    '" target="_blank" rel="noopener">' + esc(t('shanidze')) + ' · „' + esc(g.d[0]) + '“</a></cite>' : '';
  if (!g.ka) return gloss;
  var modern = '<p class="modern" lang="ka">' + esc(g.modern) + '</p>';
  var source = '<cite><a href="' + commentaryURL + '" target="_blank" rel="noopener">' + esc(t('src')) + g.pg + '</a></cite>';
  var english = g.en ? '<p lang="en">' + esc(g.en) + '</p>' : '';
  return gloss + modern + (L ? english : '') + source +
    '<details class="historical"><summary>' + esc(t('excerpt')) + '</summary><p lang="ka">' +
    esc(g.ka) + '</p>' + (L ? '' : english) + '</details>';
}
function gNote(s, i) {
  var g = s.g[i];
  return '<div class="note"><b>' + esc(g.w || t('whole')) + '</b>' + definitionHTML(g) + '</div>';
}
var cur = [];                         // stanzas of the open chapter
function data(el) { var n = +el.closest('.st').dataset.n; return cur.filter(function (s) { return s.n === n; })[0]; }
var explanation = $('#explanation'), selected;
function clearSelection() {
  if (selected) selected.classList.remove('on');
  selected = null;
}
explanation.addEventListener('close', clearSelection);
explanation.addEventListener('click', function (e) {
  if (e.target === explanation || e.target.closest('a')) explanation.close();
});
function placeNote(el, title, html) {
  clearSelection();
  selected = el;
  el.classList.add('on');
  $('#note-heading').textContent = title;
  $('button', explanation).setAttribute('aria-label', t('close'));
  var box = $('.definition', explanation);
  box.innerHTML = html;
  explanation.showModal();
  box.scrollTop = 0;
}
function openWord(el) {
  var s = data(el), ids = el.dataset.g.split(',').map(Number);
  placeNote(el, s.g[ids[0]].w || el.textContent, ids.map(function (i) { return gNote(s, i); }).join(''));
}
function showAll() {
  $$('.st').forEach(function (st) {
    var s = data(st);
    $('.sch', st).innerHTML = view.all && s.g ? s.g.map(function (g, i) { return gNote(s, i); }).join('') : '';
  });
}
main.addEventListener('click', function (e) {
  var el = e.target.closest('[data-g],[data-f],.n,.whole,[data-act]'); if (!el) return;
  var st = el.closest('.st');
  if (el.dataset.g) openWord(el);
  else if (el.dataset.f) {
    var s = data(el), i = +el.dataset.f;
    placeNote(el, t('wn') + i, '<div class="note"><p lang="en">' + footHTML(s.f[i - 1]) + '</p></div>');
  } else if (el.classList.contains('whole')) {
    var d = data(el);
    placeNote(el, t('whole'), d.g.map(function (g, i) { return g.p ? '' : gNote(d, i); }).join(''));
  } else if (el.classList.contains('n')) {
    var a = $('.act', st);
    $$('.act').forEach(function (x) { x.remove(); });
    $$('.n[aria-expanded=true]').forEach(function (x) { x.setAttribute('aria-expanded', 'false'); });
    if (!a) {
      el.setAttribute('aria-expanded', 'true');
      var div = document.createElement('div'), mk = store.get('marks', {}); div.className = 'act';
      div.innerHTML = '<button type="button" data-act="mark">' + esc(t(mk[st.dataset.n] ? 'unmark' : 'mark')) + '</button><button type="button" data-act="link">' + esc(t('link')) + '</button><button type="button" data-act="nums">' + esc(t('nums')) + '</button>';
      $('.num', st).after(div);
    }
  } else if (el.dataset.act === 'mark') {
    var m = store.get('marks', {}), n = st.dataset.n; if (m[n]) delete m[n]; else m[n] = Date.now();
    store.set('marks', m); st.classList.toggle('marked', !!m[n]); $('.act', st).remove(); $('.n', st).setAttribute('aria-expanded', 'false');
  } else if (el.dataset.act === 'nums') {
    load('numbers').then(function () {
      var row = VT.numbers[st.dataset.n - 1];
      placeNote(el, t('stanza') + ' ' + row[0], '<table class="same">' + EDITIONS.map(function (e, i) {
        return i ? '<tr><th scope="row">' + esc(e[L]) + '</th><td>' + (row[i] || '–') + '</td></tr>' : '';
      }).join('') + '</table><p><a href="#/numbers/' + row[0] + '">' + esc(t('fulltable')) + '</a></p>');
    }, fail);
  } else if (el.dataset.act === 'link') {
    var u = location.href.split('#')[0] + '#/' + st.dataset.n, done = function () { el.textContent = t('copied'); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(u).then(done);
    else { var ta = document.createElement('textarea'); ta.value = u; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (x) {} ta.remove(); }
  }
});
main.addEventListener('keydown', function (e) {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-g]')) { e.preventDefault(); openWord(e.target); }
});

/* ---------- the same stanza in other editions; the order follows the rows of data/numbers.js ---------- */
var EDITIONS = [
  ['ეს საიტი', 'This site'],
  ['1951 წლის გამოცემა', '1951 edition'],
  ['აკადემიური, 1988', 'Academic, 1988'],
  ['სასკოლო, ნ. ნათაძე, 2011', 'School, N. Natadze, 2011'],
  ['ვახტანგ VI, 1712', 'Vakhtang VI, 1712'],
  ['ავალიშვილისეული ნუსხა', 'Avalishvili manuscript'],
  ['გ. შერვაშიძე, 2013', 'G. Shervashidze, 2013'],
  ['ხელნაწერთა ყველა სტროფი', 'All manuscript stanzas'],
  ['უორდროპი, 1912', 'Wardrop, 1912']
];

/* ---------- pages ---------- */
function setPage(html, title) {
  main.innerHTML = html; document.title = (title ? title + ' · ' : '') + 'ვეფხისტყაოსანი';
}
function headHTML(ka, en, extra) {
  return '<div class="head"><div class="band"></div><h1>' + esc(ka) + '</h1>' + (en ? '<p lang="en">' + esc(en) + '</p>' : '') + (extra || '') + '</div>';
}
function tocHTML() {
  return '<p class="tonums"><a href="#/notes">' + notebookTitle() + '</a> · <a href="#/numbers">' + esc(t('nums')) + '</a></p><ol class="toc">' + VT.chapters.map(function (c) {
    return '<li><span>' + c.a + '</span><a href="#/' + c.a + '">' + esc(c.ka) + (c.en ? '<em lang="en">' + esc(c.en) + '</em>' : '') + '</a></li>';
  }).join('') + '</ol>';
}
function figHTML(p, link, cover) {
  var img = '<img loading="' + (cover ? 'eager' : 'lazy') + '" src="img/pic/' + p.file + '" width="' + p.w + '" height="' + p.h + '" alt="' + esc(p.ka) + '">';
  return '<figure>' + (link ? '<a class="plate" href="#/' + p.n + '">' + img + '</a>' : '<div class="plate">' + img + '</div>') + '<figcaption>' + esc(p.ka) + '<br><span lang="en">' + esc(p.en) + '</span><small>' +
    esc(L ? p.artist_en : p.artist_ka) + '. <a href="' + esc(p.source) + '">' + esc(t('source')) + '</a></small></figcaption></figure>';
}
function refs(x) { return esc(x).replace(/\[(\d+)(?:([–-])(\d+))?\]/g, function (m, a, d, b) { return '<a class="ref" href="#/' + a + '">' + a + (b ? '–' + b : '') + '</a>'; }); }
function sourcesHTML(list) {
  if (!list || !list.length) return '';
  return '<details class="works"><summary>' + esc(t('srcs')) + ' · ' + list.length + '</summary><ul>' + list.map(function (x) {
    return '<li><a href="' + esc(x.u) + '" target="_blank" rel="noopener">' + esc(x.t) + '</a></li>';
  }).join('') + '</ul></details>';
}
function studyHTML(c) {
  var title = {Z:['ზ. ხინთიბიძე (2016)','Z. Khintibidze (2016)'], E:['ე. ხინთიბიძე (2009)','E. Khintibidze (2009)']}[c.source] ||
    ['მ. თავდიშვილი, ტ. ' + c.source, 'M. Tavdishvili, vol. ' + c.source];
  var cite = '<a href="#/about/ref-' + c.source + '">' + esc(title[L]) + '</a>' +
    (c.source==='Z' ? ' · PDF ' : L ? ', p. ' : ', გვ. ') + esc(c.pages);
  return '<div class="study"><p>' +
    related(c.ka) + '</p><p lang="en" class="aen">' + related(c.en) + '</p><small>' + cite +
    (c.stanza==='1660' ? ' · <a href="' + commentaryURL + '">თ. ბაგრატიონი</a>, გვ. 288–289' : '') + '</small></div>';
}
function anHTML(a) {
  var r = a.reading;
  var pageURL = 'https://dspace.nplg.gov.ge/bitstream/1234/406140/1/Vefxistyaosani_1996.pdf#page=' + parseInt(r.pdfPage, 10);
  var book = L ? 'Asatiani & Agiashvili (1996), p. ' : 'ასათიანი და აგიაშვილი (1996), გვ. ';
  function paragraphs(lines) {
    return lines.map(function (x) { return '<p>' + refs(x) + '</p>'; }).join('');
  }
  var original = a.an_ka && a.an_ka.length;
  var html = '<section class="ana" id="analysis" tabindex="-1"><h2>' + esc(t('an')) + '</h2>' +
    paragraphs(original ? a.an_ka : [r.ka]) + '<div class="aen" lang="en">' +
    paragraphs(original ? (a.an_en || []) : [r.en]) + '</div>' +
    '<p class="edition">' + (L?'Prose · ':'პროზა · ') + '<a href="https://dspace.nplg.gov.ge/handle/1234/406140" target="_blank" rel="noopener">' + esc(book + r.printPage) +
    '</a> · <a href="' + pageURL + '" target="_blank" rel="noopener">PDF ' + esc(r.pdfPage) + '</a></p>' +
    sourcesHTML(original ? a.src : r.src);
  return html + '</section>';
}
var pages = {};
pages.title = function () {
  var at = store.get('at', 0), pic = VT.cover;
  setPage('<div class="front"><div class="title"><h1>ვეფხისტყაოსანი</h1><p class="by">შოთა რუსთაველი</p>' +
    '<p>ქართული ტექსტი აკაკი შანიძის ლექსიკონით, თეიმურაზ ბაგრატიონის განმარტებებითა და ინგლისური თარგმანით</p><p lang="en">The Knight in the Panther’s Skin, in Georgian and English, with definitions from Akaki Shanidze and commentary by Teimuraz Bagrationi</p>' +
    '<div class="go"><a href="#/1">' + esc(t('begin')) + '</a>' + (at > 1 ? '<a href="#/' + at + '">' + esc(t('resume')) + at + '</a>' : '') + '</div></div>' +
    (pic ? figHTML(pic, true, true) : '') + '</div><div class="head"><div class="band"></div><h2>' + esc(t('contents')) + '</h2></div>' + tocHTML());
};
pages.contents = function () { setPage(headHTML('სარჩევი', 'Contents') + tocHTML(), t('contents')); };
pages.read = function (n, openNote) {
  var c = chOf(n);
  if (!c) return setPage('<div class="plain"><p>' + esc(t('missing')) + '</p></div>');
  return chapter(c.k).then(function (st) {
    if (!cur.length || cur[0].n !== c.a || !$('.st')) {
      cur = st;
      var P = VT.chapters[c.k - 1], N = VT.chapters[c.k + 1], pic = {};
      VT.pics.forEach(function (p) { (pic[p.n] = pic[p.n] || []).push(p); });
      setPage(headHTML(c.ka, c.en, c.at[0] ? '<p>' + esc(c.at[0]) + '</p>' : '') + '<div class="reading-tools">' + chapterNotes(st) +
        '<button type="button" class="jump-analysis">' + esc(t('an')) + ' ↓</button></div>' +
        st.map(function (s) { return stanzaHTML(s) + (pic[s.n] || []).map(function (p) { return figHTML(p); }).join(''); }).join('') +
        anHTML(VT.an[c.k]) + '<div class="clouds"></div><div class="turn">' + (P ? '<a href="#/' + P.a + '"><span>' + esc(t('prev')) + '</span><b>' + esc(P.ka) + '</b></a>' : '') +
        (N ? '<a href="#/' + N.a + '"><span>' + esc(t('next')) + '</span><b>' + esc(N.ka) + '</b></a>' : '') + '</div>', c.ka);
      $('.jump-analysis').addEventListener('click', function () { $('#analysis').focus(); $('#analysis').scrollIntoView(); });
      if (view.all) showAll();
      positionMeanings();
    }
    var note = openNote && $('#s' + n + ' .stanza-note');
    if (note) {
      note.open = true;
      $('summary', note).focus({preventScroll:true});
      $('#s' + n).scrollIntoView();
    } else if (n === c.a) window.scrollTo(0, 0); else $('#s' + n).scrollIntoView();
    store.set('at', n);
  });
};
function norm(s) { return s.replace(/[-–]/g, '').replace(/[„“”",.;:!?()’']/g, ' ').replace(/ჴ/g, 'ხ').replace(/\s+/g, ' ').trim().toLowerCase(); }
function markUp(text, ws) {
  var h = esc(text);
  ws.forEach(function (w) { if (w.length > 1) h = h.replace(new RegExp('(' + w.split('').join('-?').replace(/[.*+?^${}()|[\]\\]/g, function (c) { return c === '-' || c === '?' ? c : '\\' + c; }) + ')(?![^<]*>)', 'gi'), '<mark>$1</mark>'); });
  return h;
}
function hitHTML(s, ws, geo) {
  var li = 0; if (geo) s.l.some(function (l, i) { return norm(l).indexOf(ws[0]) >= 0 && (li = i, true); });
  var e = (s.e || '').replace(/⟦\d+⟧/g, '').replace(/_/g, ''), p = geo ? 0 : Math.max(0, e.toLowerCase().indexOf(ws[0] || '') - 60);
  var en = (p ? '… ' : '') + e.slice(p, p + 170) + (e.length > p + 170 ? ' …' : '');
  return '<a class="hit" href="#/' + s.n + '"><span>' + s.n + '</span><span>' + (geo ? markUp(s.l[li], ws) : esc(s.l[0])) + '<em lang="en">' + (geo ? esc(en) : markUp(en, ws)) + '</em></span></a>';
}
pages.search = function (q) {
  q = q ? decodeURIComponent(q) : '';
  setPage(headHTML('ძებნა', 'Search') + '<div class="plain"><form class="find" role="search"><input type="search" autocomplete="off" aria-label="' + esc(t('find')) + '" placeholder="' + esc(t('find')) + '" value="' + esc(q) + '"></form><p class="hint">' + esc(t('findhint')) + '</p><div id="hits"></div></div>', t('search'));
  var inp = $('.find input'), box = $('#hits'), timer;
  function run() {
    var v = inp.value.trim(); history.replaceState(null, '', '#/search' + (v ? '/' + encodeURIComponent(v) : ''));
    if (/^\d+$/.test(v)) { box.innerHTML = chOf(+v) ? '<a class="hit" href="#/' + (+v) + '"><span>' + (+v) + '</span><span>' + esc(chOf(+v).ka) + '</span></a>' : '<p>' + esc(t('none')) + '</p>'; return; }
    var ws = norm(v).split(' ').filter(Boolean); if (norm(v).length < 2) { box.innerHTML = ''; return; }
    if (!box.innerHTML) box.innerHTML = '<p class="hint">' + esc(t('loading')) + '</p>';
    everything().then(function (all) {
      if (inp.value.trim() !== v) return;
      var geo = isGeo.test(v), r = [], whole = norm(v);
      all.forEach(function (ch) { ch.forEach(function (s) {
        var h = s._h || (s._h = norm(s.l.join(' '))), e = s._e || (s._e = norm((s.e || '').replace(/⟦\d+⟧/g, '').replace(/_/g, ''))), x = geo ? h : e;
        if (ws.every(function (w) { return x.indexOf(w) >= 0; })) r.push([x.indexOf(whole) >= 0 ? 0 : 1, s]);
      }); });
      r.sort(function (a, b) { return a[0] - b[0] || a[1].n - b[1].n; });
      box.innerHTML = r.length ? '<p class="hint">' + esc(t('found')) + r.length + (r.length > 200 ? esc(t('first200')) : '') + '</p>' + r.slice(0, 200).map(function (x) { return hitHTML(x[1], ws, geo); }).join('') : '<p>' + esc(t('none')) + '</p>';
    }, fail);
  }
  inp.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 180); });
  $('.find').addEventListener('submit', function (e) { e.preventDefault(); run(); });
  if (q) run(); else if (panel.hidden) inp.focus();
};
pages.marks = function () {
  var ns = Object.keys(store.get('marks', {})).map(Number).filter(chOf).sort(function (a, b) { return a - b; });
  setPage(headHTML('სანიშნეები', 'Bookmarks') + '<div class="plain" id="hits">' + (ns.length ? '' : '<p>' + esc(t('nomarks')) + '</p>') + '</div>', t('marks'));
  var ks = ns.map(function (n) { return chOf(n).k; }).filter(function (k, i, a) { return a.indexOf(k) === i; });
  if (ns.length) return Promise.all(ks.map(chapter)).then(function (cs) {
    $('#hits').innerHTML = [].concat.apply([], cs).filter(function (s) { return ns.indexOf(s.n) >= 0; }).map(function (s) { return hitHTML(s, [''], true); }).join('');
  });
};
pages.words = function (letter) {
  return load('gloss').then(function () {
    var by = {}; VT.gloss.forEach(function (g) { var c = g.w[0]; (by[c] = by[c] || []).push(g); });
    var abc = Object.keys(by).sort(); letter = letter ? decodeURIComponent(letter) : abc[0];
    var pre = L ? 'Definitions follow Akaki Shanidze. Selected notes by Teimuraz Bagrationi are summarized in modern Georgian. Expand each note to read the original. Select a number to open the stanza.' : 'სიტყვების განმარტებები აკაკი შანიძის ლექსიკონს ეყრდნობა. თეიმურაზ ბაგრატიონის შერჩეული კომენტარები მოკლედ, თანამედროვე ქართულითაა გადმოცემული. დედანი იხსნება თითოეული კომენტარის ქვემოთ. ნომერზე დაჭერით სტროფს წაიკითხავთ.';
    setPage(headHTML('ლექსიკონი', 'Glossary') + '<div class="plain"><p>' + esc(pre) + '</p><div class="abc">' + abc.map(function (c) { return '<button type="button" aria-pressed="' + (c === letter) + '">' + c + '</button>'; }).join('') + '</div><dl class="gl">' +
      (by[letter] || []).map(function (g) { return '<dt>' + esc(g.w) + ' <small><a href="#/' + g.n + '">' + g.n + '</a></small></dt><dd>' + definitionHTML(g) + '</dd>'; }).join('') + '</dl></div>', t('words'));
    $('.abc').addEventListener('click', function (e) { if (e.target.matches('button')) location.hash = '#/words/' + encodeURIComponent(e.target.textContent); });
  });
};
pages.notes = function (type) {
  if (!Object.prototype.hasOwnProperty.call(noteTypes,type)) type='';
  var rows = VT.noteIndex.filter(function (x) { return !type || x[1].indexOf(type)>=0; });
  var nav = [''].concat(Object.keys(noteTypes)).map(function (k) {
    return '<a href="#/notes' + (k?'/'+k:'') + '"' + (type===k?' aria-current="page"':'') + '>' +
      (k ? noteTypes[k][L] : (L?'All':'ყველა')) + '</a>';
  }).join('');
  setPage(headHTML('სტროფების კომენტარები','Stanza commentary') +
    '<div class="plain"><div class="note-filter">' + nav + '</div><p class="hint">' + rows.length + (L ? ' stanzas' : ' სტროფი') + '</p>' +
    rows.map(function (x) {
      return '<a class="note-row" href="' + noteLink(x[0]) + '"><b>' + x[0] + '</b><span lang="ka">' + esc(x[2]) +
        '</span><small>' + x[1].map(function (k) {return noteTypes[k][L];}).join(' · ') + '</small></a>';
    }).join('') + '</div>', notebookTitle());
  window.scrollTo(0,0);
};
pages.numbers = function (n) {
  return load('numbers').then(function () {
    var intro = L ? 'Editions number the stanzas differently. Choose an edition and enter its number to find the stanza here. A dash means that the edition does not have the stanza or that no match was found.' :
      'გამოცემებში სტროფები სხვადასხვანაირად არის დანომრილი. აირჩიეთ გამოცემა და ჩაწერეთ ნომერი, რომ სტროფი ამ საიტზე იპოვოთ. ტირე ნიშნავს, რომ სტროფი იმ გამოცემაში არ არის ან შესატყვისი ვერ დადგინდა.';
    setPage(headHTML('სტროფის ნომრები გამოცემებში', 'Stanza numbers by edition') + '<div class="plain"><p>' + esc(intro) + '</p><form class="lookup"><label>' + esc(t('edition')) + '<select>' +
      EDITIONS.map(function (e, i) { return '<option value="' + i + '"' + (i === 1 ? ' selected' : '') + '>' + esc(e[L]) + '</option>'; }).join('') + '</select></label><label>' + esc(t('number')) +
      '<input type="text" autocomplete="off" maxlength="5" size="6"></label></form><div class="answer" aria-live="polite"></div></div>' +
      '<div class="nums" tabindex="0" role="region" aria-label="' + esc(t('nums')) + '"><table><thead><tr>' + EDITIONS.map(function (e) { return '<th scope="col">' + esc(e[L]) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      VT.numbers.map(function (r) { return '<tr id="n' + r[0] + '"><th scope="row"><a href="#/' + r[0] + '">' + r[0] + '</a></th>' + r.slice(1).map(function (x) { return '<td>' + (x || '–') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>', t('nums'));
    var form = $('.lookup'), box = $('.nums'), answer = $('.answer');
    function show(row) {
      $$('tr.on', box).forEach(function (x) { x.classList.remove('on'); });
      if (!row) return;
      var tr = $('#n' + row[0]); tr.classList.add('on');
      box.scrollTop = tr.offsetTop - box.clientHeight / 2;
    }
    function find() {
      var v = $('input', form).value.trim().toLowerCase(), i = +$('select', form).value;
      var row = v && v !== '0' && VT.numbers.filter(function (r) { return String(r[i]) === v; })[0];
      show(row); answer.innerHTML = '';
      if (row) chapter(chOf(row[0]).k).then(function (st) {
        if ($('input', form).value.trim().toLowerCase() !== v || +$('select', form).value !== i) return;
        answer.innerHTML = hitHTML(st.filter(function (s) { return s.n === row[0]; })[0], [''], true);
      }, fail);
      else if (v) answer.innerHTML = '<p>' + esc(t('noted')) + '</p>';
    }
    form.addEventListener('input', find);
    form.addEventListener('submit', function (e) { e.preventDefault(); find(); });
    if (VT.numbers[n - 1]) show(VT.numbers[n - 1]);
  });
};
pages.pictures = function () {
  setPage(headHTML('სურათები', 'Pictures') + '<div class="gal">' + VT.pics.slice().sort(function (a, b) { return a.n - b.n; }).map(function (p) { return figHTML(p, true); }).join('') + '</div>', t('pictures'));
};
pages.people = function (id) { setPage(headHTML('მოქმედი პირნი', 'The people of the poem') + VT.peopleHTML(L, esc, t), t('people')); VT.bindPeople(); if (id && $('#p-' + id)) $('#p-' + id).scrollIntoView(); };
pages.roads = function (who) { setPage(headHTML('გზები', 'Journeys') + VT.roadsHTML(who || 'avtandil', L, esc, t), t('roads')); VT.bindRoads(); };
pages.about = function (id) { setPage(headHTML('გამოცემის შესახებ', 'About this edition') + '<div class="plain">' + VT.aboutHTML + '</div>', t('about'));
  var ref = id && document.getElementById('source-' + id);
  if (ref && ref.tagName === 'SPAN') ref = ref.parentElement;
  if (ref) { ref.tabIndex = -1; ref.focus({preventScroll:true}); ref.scrollIntoView(); }
};

function fail() { main.innerHTML = '<div class="plain"><p>' + esc(t('fail')) + '</p></div>'; }
function route() {
  var h = location.hash.replace(/^#\/?/, ''), p = h.split('/'), r;
  $$('nav a').forEach(function (a) { if (a.getAttribute('href') === '#/' + p[0]) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (h === 'main') return;
  if (!/^\d+$/.test(p[0])) cur = [];
  if (!h) r = pages.title(); else if (/^\d+$/.test(p[0])) r = pages.read(+p[0], p[1] === 'note');
  else if (pages[p[0]] && p[0] !== 'read' && p[0] !== 'title') r = pages[p[0]](p[1]); else r = setPage('<div class="plain"><p>' + esc(t('missing')) + '</p></div>');
  if (!/^\d+$/.test(p[0]) && !p[1]) window.scrollTo(0, 0);
  if (r && r.catch) r.catch(function (e) { if (window.console) console.error(e); fail(); });
}
window.addEventListener('hashchange', function () { explanation.close(); closePanels(); route(); });

/* remember the place */
var tick;
window.addEventListener('scroll', function () {
  if (tick || !cur.length) return;
  tick = setTimeout(function () { tick = 0; var a = $$('.st').filter(function (x) { return x.getBoundingClientRect().bottom > 90; })[0]; if (a) store.set('at', +a.dataset.n); }, 400);
}, { passive: true });
document.addEventListener('keydown', function (e) {
  if (explanation.open) return;
  if (!panel.hidden || header.classList.contains('open')) {
    if (e.key === 'Escape') {
      var toggle = panel.hidden ? menu : viewb;
      closePanels(); toggle.focus();
    }
    return;
  }
  if (e.key === 'Escape' && $('.act')) {
    var number = $('.n[aria-expanded=true]');
    number.click(); number.focus();
  }
  if (e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA/.test(e.target.tagName) || !cur.length) return;
  var k = chOf(cur[0].n).k, c = e.key === 'ArrowRight' ? VT.chapters[k + 1] : e.key === 'ArrowLeft' ? VT.chapters[k - 1] : null;
  if (c) location.hash = '#/' + c.a;
});

/* ---------- header and view settings ---------- */
var header = $('header'), menu = $('.menu'), viewb = $('#viewb'), panel = $('#view');
function closePanels() {
  header.classList.remove('open');
  panel.hidden = true;
  menu.setAttribute('aria-expanded', 'false');
  viewb.setAttribute('aria-expanded', 'false');
}
function togglePanel(button) {
  var open = button.getAttribute('aria-expanded') === 'false';
  closePanels();
  if (!open) return;
  button.setAttribute('aria-expanded', 'true');
  if (button === menu) header.classList.add('open');
  else { panel.hidden = false; panel.scrollTop = 0; }
}
menu.addEventListener('click', function () { togglePanel(menu); });
viewb.addEventListener('click', function () { togglePanel(viewb); });
document.addEventListener('click', function (e) {
  if (!header.contains(e.target) || e.target.closest('header a')) closePanels();
}, true);
document.addEventListener('focusin', function (e) {
  if (!header.contains(e.target)) closePanels();
});
window.matchMedia('(max-width: 980px)').addEventListener('change', closePanels);

function apply() {
  root.classList.toggle('meanings', !!view.meanings);
  root.classList.toggle('fit', !!view.fit);
  root.style.setProperty('--size', view.size); root.classList.toggle('night', !!view.night); root.classList.toggle('noen', !view.en); root.classList.toggle('rh', !!view.rh); root.classList.toggle('nopara', !view.para); root.dataset.face = view.face;
  L = view.ui === 'en' ? 1 : 0; header.lang = L ? 'en' : 'ka'; $$('[data-t]').forEach(function (e) { e.textContent = t(e.dataset.t); });
  var tog = function (k, l) { return '<button type="button" class="row" data-v="' + k + '" aria-pressed="' + !!view[k] + '"><span>' + esc(t(l)) + '</span><span class="switch" aria-hidden="true"></span></button>'; };
  var faces = ['BPG Serif Modern', 'BPG Gorda', 'BPG Algeti', 'DM Archium', 'DM Ilia'];
  var options = [3, 4, 0, 1, 2].map(function (i) {
    return '<option value="' + i + '"' + (i === view.face ? ' selected' : '') + '>' + faces[i] + '</option>';
  }).join('');
  panel.innerHTML = '<label class="row">' + esc(t('face')) + '<select data-v="face">' + options + '</select></label>' +
    '<div class="row step"><span>' + esc(t('size')) + '</span><span><button type="button" data-v="-" aria-label="' + esc(t('size')) + ' −">−</button>' + Math.round(view.size * 100) + '%<button type="button" data-v="+" aria-label="' + esc(t('size')) + ' +">+</button></span></div>' +
    tog('meanings', 'meanings') + tog('fit', 'fit') + tog('para', 'para') + tog('en', 'showen') + tog('all', 'allnotes') + tog('rh', 'rh') + tog('night', 'night') +
    '<button type="button" class="row" data-v="ui"><span>' + esc(t('ui')) + '</span><span>' + (L ? 'ქართული' : '<span lang="en">English</span>') + '</span></button>';
  store.set('view', view);
}
function changeSetting(k, value) {
  // Anchor the stanza even when the new setting changes line breaks throughout the chapter.
  var top = header.getBoundingClientRect().bottom;
  var st = $$('.st').find(function (x) { return x.getBoundingClientRect().bottom > top; });
  var y = st && st.getBoundingClientRect().top;
  if (k === '+' || k === '-') {
    // Enlarging the verse should also work after it has been fitted to a narrow screen.
    if (k === '+') view.fit = false;
    view.size = Math.min(1.6, Math.max(.8, Math.round((view.size + (k === '+' ? .1 : -.1)) * 10) / 10));
  } else if (k === 'face') view.face = +value;
  else if (k === 'ui') view.ui = L ? 'ka' : 'en';
  else view[k] = !view[k];
  apply();
  if (k === 'all') showAll();
  if (k === 'face') {
    $$('.st').forEach(function (section, index) {
      var s = cur[index];
      $$('.l', section).forEach(function (line, i) {
        var fit = s.t && s.t[i][view.face];
        line.style.setProperty('--ls', fit ? fit[0] + 'em' : '');
        line.style.setProperty('--fs', fit ? fit[1] : '');
      });
    });
  }
  if (['meanings','face','fit','rh','+','-'].indexOf(k)>=0) positionMeanings();
  if (k === 'ui') {
    if (cur.length) {
      var opened = $$('.stanza-note[open]').map(function (d) { return d.closest('.st').id; });
      var n = cur[0].n, scroll = window.scrollY;
      cur = [];
      pages.read(n).then(function () {
        opened.forEach(function (id) { $('#' + id + ' .stanza-note').open = true; });
        window.scrollTo(0, st ? $('#' + st.id).getBoundingClientRect().top - y : scroll);
      });
    } else route();
  } else if (st && y < top) window.scrollBy(0, st.getBoundingClientRect().top - y);
  $('[data-v="' + k + '"]', panel).focus({preventScroll:true});
}
panel.addEventListener('click', function (e) {
  var b = e.target.closest('button[data-v]');
  if (b) changeSetting(b.dataset.v);
});
panel.addEventListener('change', function (e) { changeSetting('face', e.target.value); });
apply();
window.VTstart = route;
})();
