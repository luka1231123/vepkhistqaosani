/* ვეფხისტყაოსანი: reader. No libraries; works from a folder or any static host.
   index.html is the Georgian edition and en.html the English one. The page's lang decides which. */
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
  contents: ['სარჩევი', 'Contents'],
  words: ['ლექსიკონი', 'Glossary'], people: ['პირნი', 'People'], roads: ['გზები', 'Journeys'], pictures: ['სურათები', 'Pictures'],
  marks: ['სანიშნეები', 'Bookmarks'], search: ['ძებნა', 'Search'], about: ['საიტის შესახებ', 'About this site'],
  para: ['პერიფრაზი', 'Georgian paraphrase'], an: ['ანალიზი', 'Analysis'], srcs: ['გამოყენებული ლიტერატურა', 'Works used'], face: ['პოემის შრიფტი', 'Typeface of the poem'],
  meanings: ['განმარტებები სიტყვების ქვეშ', 'Meanings under words'],
  size: ['ასოს ზომა', 'Text size'], allnotes: ['ყველა განმარტება ღიად', 'Show every note'],
  rh: ['რითმა ცალკე სვეტად', 'Rhyme in its own column'], night: ['ღამის ფერები', 'Night colours'],
  begin: ['დაიწყეთ კითხვა', 'Start reading'],
  resume: ['გაგრძელება, სტროფი ', 'Continue at stanza '], mark: ['ჩანიშვნა', 'Bookmark'], unmark: ['სანიშნის მოხსნა', 'Remove bookmark'],
  link: ['ბმულის კოპირება', 'Copy link'], copied: ['დაკოპირდა', 'Copied'], prev: ['წინა თავი', 'Previous chapter'], next: ['შემდეგი თავი', 'Next chapter'],
  stanza: ['სტროფი', 'Stanza'], src: ['თეიმურაზ ბაგრატიონის მიხედვით, გვ. ', 'After Teimuraz Bagrationi, p. '],
  excerpt: ['დედანი', 'Original Georgian'], editorial: ['სარედაქციო განმარტება', 'Editorial gloss'], shanidze: ['აკაკი შანიძის მიხედვით', 'After Akaki Shanidze'],
  wn: ['უორდროპის შენიშვნა ', 'Wardrop’s note '], whole: ['სტროფის კომენტარი', 'Stanza commentary'],
  find: ['სიტყვა, ფრაზა ან სტროფის ნომერი', 'Word, phrase or stanza number'],
  findhint: ['ეძებეთ პოემის ტექსტში.', 'Search the English translation.'], loading: ['იტვირთება', 'Loading'],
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
if (view.night === undefined) view.night = true;
if (view.latin === undefined) view.latin = 1;
if (view.rh === undefined) view.rh = true;
if (view.para === undefined) view.para = true;
if (view.meanings === undefined) view.meanings = true;
var L = root.lang === 'en' ? 1 : 0;
function t(k) { return T[k][L]; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

/* ---------- loading ---------- */
var pend = {};
function load(src) {
  return pend[src] || (pend[src] = new Promise(function (ok, no) {
    var s = document.createElement('script'); s.src = 'data/' + src + '.js?v=15';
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
    // When the label already gives the whole explanation, the word needs no link.
    var labelled = view.meanings && ids.length && ids.every(function (i) { var g = s.g[i]; return g.inline && !g.ka && g.d[1] === g.inline; });
    if (ids.length && !labelled) { cls += ' g'; at = ' data-g="' + ids.join() + '"'; }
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
function plainEnglish(s) { return (s.e || '').replace(/⟦\d+⟧|_/g, ''); }
function enHTML(s) {
  var h = esc(s.e).replace(/_([^_]+)_/g, '<i>$1</i>').replace(/⟦(\d+)⟧/g, '&#8288;<sup><button type="button" data-f="$1" aria-label="' + esc(t('wn')) + '$1">$1</button></sup>&#8288;');   // joiners keep the number beside its word
  return '<p class="en">' + h + (s.w === 0 ? ' <span class="own">(' + esc(t('own')) + ')</span>' : '') + '</p>';
}
function footHTML(f) {
  return esc(f).replace(/_([^_]+)_/g, '<i>$1</i>').replace(/\{(\d+):(\d*)\}/g, function (m, w, n) { return n ? '<a href="#/' + n + '">' + n + '</a>' : w; });
}
var noteTypes = {
  theme: ['თემები და კავშირები', 'Themes and connections'],
  debate: ['სადავო საკითხები', 'Debated readings'],
  guide: ['სტროფი თავის კონტექსტში', 'Stanza in context'],
  study: ['მკვლევრის თვალსაზრისი', 'Scholarship'],
  language: ['ენა და ლექსწყობა', 'Language and verse'],
  bagrationi: ['თეიმურაზ ბაგრატიონი', 'Teimuraz Bagrationi'],
  variants: ['ტექსტის ვარიანტები', 'Textual variants'],
  quote: ['პროზაული ნაწყვეტები', 'Prose excerpts'],
  reading: ['', 'Close readings']
};
// Each edition lists only the commentary written in its language.
// Wardrop’s footnotes open from the English text itself.
(L ? ['guide', 'language', 'variants', 'quote'] : ['reading']).forEach(function (k) { delete noteTypes[k]; });
// Editorial readings that make sense without the Georgian words.
function closeReadings(n) {
  return (VT.techniques[n] || []).filter(function (row) { return row[4] && !isGeo.test(row[4]); });
}
// Extend the source index with the new readings, one row per stanza.
Object.keys(VT.stanzaNotes).forEach(function (n) {
  var row = VT.noteIndex.find(x => x[0] === +n);
  if (row) row[1].unshift('theme');
  else VT.noteIndex.push([+n, ['theme'], '']);
});
if (L) Object.keys(VT.techniques).forEach(function (n) {
  if (!closeReadings(n).length) return;
  var row = VT.noteIndex.find(x => x[0] === +n);
  if (row) row[1].push('reading');
  else VT.noteIndex.push([+n, ['reading'], '']);
});
VT.noteIndex.forEach(x => { x[1] = x[1].filter(k => noteTypes[k]); });
VT.noteIndex = VT.noteIndex.filter(x => x[1].length).sort((a,b) => a[0]-b[0]);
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
  return '<div class="variant"><b>' + 'ტაეპი ' + v.line + ' · ' + status[v.status][L] + '</b>' +
    '<dl><dt>1951 · ' + v.old + '</dt><dd lang="ka">' + esc(v.printed) + '</dd><dt>' + 'შანიძე' +
    '</dt><dd lang="ka">' + esc(v.proposed) + '</dd></dl><small>' +
    sourceLink('work/text/shanidze_emendations.tsv', v.row, 'ა. შანიძე, ვეფხის-ტყაოსნის სიმფონია (1956) · ' + 'შედარების ცხრილი') + '</small></div>';
}
function techniqueTitle() { return 'მხატვრული ხერხები'; }
function deviceIcon(key) {
  var path = key === 'comment' ? 'M5 3h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H10l-6 4v-4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM7 8h10M7 13h7' :
    key === 'sources' ? 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14' : VT.devices[key][2];
  return '<span class="symbol ' + key + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg></span>';
}
function hasComment(s) { return L ? sourceRefs(s).length : s.commentary || VT.stanzaNotes[s.n]; }
function commentButton(s) {
  if (!hasComment(s)) return '';
  var label = esc(t('whole') + ' · ' + s.n);
  return '<button type="button" class="whole" aria-haspopup="dialog" title="' + label + '" aria-label="' + label + '">' +
    deviceIcon('comment') + '</button>';
}
function sourceRefs(s) {
  var c = s.commentary || {}, list = [];
  if (VT.stanzaNotes[s.n]) list.push('theme');
  Object.keys(noteTypes).forEach(function (k) {
    if (k === 'bagrationi') (c[k] || []).forEach(function (i) { list.push('id:' + i); });
    else if (c[k]) list.push(k);
  });
  if (s.quote && !L) list.push('quote');
  if (L) closeReadings(s.n).forEach(function (row) { list.push('r:' + row[2]); });
  return list;
}
// Resolve citations against the stanza, never against a dictionary index or another edition's number.
function sourceHTML(s, ref, open) {
  var c = s.commentary || {}, item = c[ref], title, body;
  if (ref.indexOf('b:') === 0 || ref.indexOf('id:') === 0) {
    var i = ref.indexOf('id:') === 0 ? +ref.slice(3) : c.bagrationi.find(function (id) { return s.g[id].w === ref.slice(2); });
    var g = s.g[i];
    title = noteTypes.bagrationi[L] + (L ? ', p. ' + g.pg : ', გვ. ' + g.pg + (g.w ? ' · ' + g.w : ''));
    body = L ? '<p>' + esc(g.en) + '</p><small><a href="' + commentaryURL + '">' + t('source') + '</a></small>' :
      '<div class="note">' + definitionHTML({modern:g.modern, ka:g.ka, pg:g.pg}) + '</div>';
  } else if (ref.indexOf('r:') === 0) {
    var row = closeReadings(s.n).find(function (r) { return r[2] === ref.slice(2); });
    title = VT.devices[row[2]][L];
    body = '<p>' + refs(row[4]) + '</p><small>Editorial reading</small>';
  } else if (ref === 'quote') {
    title = (L ? 'Compare Georgian prose' : 'შეადარეთ პროზას') + ' · PDF ' + s.quote.page;
    body = '<p lang="ka">' + esc(s.quote.text) + '</p><small><a href="#/about/prose">' +
      (L ? 'Chapter digest' : 'შინაარსი თავების მიხედვით') + '</a></small>';
  } else if (ref === 'theme') {
    var reading = VT.stanzaNotes[s.n][L];
    title = reading[0];
    body = '<p>' + refs(reading[1]) + '</p><small>' + (L ? 'Editorial reading' : 'სარედაქციო კომენტარი') + '</small>';
  } else if (ref === 'study') {
    title = VT.debates[s.n]?.[L] || noteTypes.study[L];
    body = studyHTML(item);
  } else if (ref === 'guide') {
    title = L ? 'Stanza in context · After Gvelesiani (2008)' : 'სტროფი თავის კონტექსტში · გველესიანის მიხედვით (2008)';
    body = '<p lang="ka">' + esc(item.text) + '</p><small><a href="#/about/gvelesiani">' + t('source') + '</a> · ' +
      sourceLink('COMMENTARY_ANALYSIS.md', item.line, L ? 'Editorial analysis' : 'სარედაქციო ანალიზი') + '</small>';
  } else if (ref === 'language') {
    title = noteTypes.language[L] + (L ? ' · Line ' : ' · ტაეპი ') + item.line;
    body = '<p lang="ka">' + related(item.ka) + '</p><small>' +
      sourceLink('SYMPHONY_GUIDE.md',item.sourceLine,L?'Notes on Shanidze’s concordance':'შანიძის სიმფონიის მიხედვით') + '</small>';
  } else if (ref === 'variants') {
    title = noteTypes.variants[L] + (L ? ' · Shanidze (1956)' : ' · შანიძე (1956)');
    body = item.map(variantHTML).join('');
  }
  return '<details class="evidence"' + (open ? ' open' : '') + '><summary>' + esc(title) + '</summary>' + body + '</details>';
}
// A technique drawn entirely from the lead commentary needs only one button.
function sharedReading(s) {
  if (L || !s.commentary || !VT.techniques[s.n]) return;
  var ref = sourceRefs(s)[0];
  if (ref.startsWith('id:')) ref = 'b:' + s.g[+ref.slice(3)].w;
  return VT.techniques[s.n].find(row => VT.features[s.n+'-'+row[2]]?.kind === 'source' && row[5] === ref);
}
function openComment(el, type) {
  var s = data(el), refs = sourceRefs(s), lead = refs[0], shared = sharedReading(s);
  // A debate is a view of the cited study and its counter-reading.
  var debate = VT.debates[s.n];
  if (type === 'debate') type = 'study';
  // A filtered index link puts the requested source first.
  var target = refs.findIndex(function (ref) {
    return (ref.startsWith('id:') ? 'bagrationi' : ref.startsWith('r:') ? 'reading' : ref) === type;
  });
  if (target > 0) refs.unshift(refs.splice(target, 1)[0]);
  var pair = debate && refs[0] === 'study' && debate[2];
  if (pair) {
    var index = refs.findIndex(ref => ref === pair || (ref.startsWith('id:') && 'b:' + s.g[+ref.slice(3)].w === pair));
    if (index < 0) pair = null;
    else if (index > 1) refs.splice(1, 0, refs.splice(index, 1)[0]);
  }
  var html = refs.map(function (ref,i) {
    var item = sourceHTML(s, ref, i === 0 || (pair && i === 1));
    if (shared && ref === lead) {
      var key = shared[2];
      item += '<div class="motif-links"><a href="' + noteLink(s.n) + '/' + key + '">' +
        deviceIcon(key) + VT.devices[key][L] + ' · „' + esc(shared[1]) + '“</a></div>';
    }
    return item;
  }).join('');
  placeNote(el, t('whole') + ' · ' + s.n, '<div class="stanza-note">' + html + '</div>', hasComment(s) ? 'comment' : 'sources');
}
function annotationsHTML(s) {
  if (L) return '';
  var shared = sharedReading(s);
  var controls = (VT.techniques[s.n] || []).filter(row => row !== shared).map(function (row) {
    var key = row[2], label = VT.devices[key][L];
    return '<button type="button" data-device="' + key + '" aria-haspopup="dialog" title="' + esc(row[1]) + '">' +
      deviceIcon(key) + label + '</button>';
  });
  var label = 'წყაროები';
  if (!hasComment(s) && sourceRefs(s).length) controls.push('<button type="button" class="whole" aria-haspopup="dialog" aria-label="' +
    label + ' · ' + s.n + '">' + deviceIcon('sources') + '<span>' + label + '</span></button>');
  return controls.length ? '<div class="annotations">' + controls.join('') + '</div>' : '';
}
function imageryTitle() { return 'განმეორებადი სახეები'; }
function sign(key) {
  return '<svg class="sign" aria-hidden="true" viewBox="0 0 24 24"><path d="' + VT.motifs[key][3] + '"/></svg>';
}
function imageryLink() {
  return '<a class="image-link" href="#/imagery">' + sign('sun') + imageryTitle() + '</a>';
}
function locator(n,line) { return n + '.' + line; }
function lineLink(n,line,key) { return '#/' + n + '/image/' + key + '/' + line; }
function motifLinks(s,line) {
  var links = Object.keys(VT.motifs).filter(k => VT.imageWords(s.l[line-1],k).length).map(k =>
    '<a href="#/imagery/'+k+'/'+locator(s.n,line)+'">'+sign(k)+VT.motifs[k][L]+' →</a>');
  return links.length ? '<div class="motif-links">'+ links.join('') + '</div>' : '';
}
function colourLine(text, keys) {
  var end=0, html='';
  var matches = keys.flatMap(k => VT.imageWords(text,k)).sort((a,b)=>a.index-b.index);
  for(const m of matches) {
    html+=esc(text.slice(end,m.index))+'<mark>'+esc(m[0])+'</mark>';
    end=m.index+m[0].length;
  }
  return html+esc(text.slice(end));
}
function citedWords(el,line,start,length) {
  var offset=0;
  return $$('.l:nth-child('+line+') .w',el.closest('.st')).filter(function(word) {
    var end=offset+word.textContent.length;
    var match=start>=0 && end>start && offset<start+length;
    offset=end+1;
    return match;
  });
}
function openImage(section,s,key,line) {
  var text=s.l[line-1], found=text && VT.imageWords(text,key);
  if (!found || !found.length) return;
  var el=$('.l:nth-child('+line+')',section);
  el.tabIndex=-1;
  var words=found.flatMap(m=>citedWords(el,line,m.index,m[0].length));
  var related=(VT.techniques[s.n]||[]).filter(r=>r[0]===line).map(r=>
    '<a href="'+noteLink(s.n)+'/'+r[2]+'">'+deviceIcon(r[2])+VT.devices[r[2]][L]+'</a>');
  var title=VT.motifs[key][L]+' · '+locator(s.n,line);
  var html='<div class="stanza-note"><blockquote lang="ka">'+colourLine(text,[key])+'</blockquote>'+
    '<div class="motif-links"><a href="#/imagery/'+key+'/'+locator(s.n,line)+'">'+sign(key)+
    'შეადარეთ ტაეპები'+' →</a>'+related.join('')+
    ($('.whole',section)?'<a href="'+noteLink(s.n)+'">'+'წყაროები'+'</a>':'')+'</div></div>';
  placeNote(el,title,html,'motif',words);
}
function patternHTML(s,row,info) {
  var [line,phrase,key]=row, text=s.l[line-1];
  function highlighted(value,part) {
    var i=value.indexOf(part);
    return esc(value.slice(0,i))+'<mark>'+esc(part)+'</mark>'+esc(value.slice(i+part.length));
  }
  function compare(n,j,first,second,lead) {
    return '<p>'+lead+'</p><div class="parallel"><span>'+locator(s.n,line)+'</span><span lang="ka">'+first+
      '</span><a href="#/'+n+'">'+locator(n,j)+' ↗</a><span lang="ka">'+second+'</span></div>';
  }
  if(key==='echo') {
    var [n,j,other,part]=info;
    return compare(n,j,highlighted(text,phrase),highlighted(other,part),
      'სიტყვების ერთი და იგივე წყობა ორ ტაეპში გვხვდება. შეადარეთ, რა უძღვის და რა მოსდევს მას.');
  }
  if(key==='motif') {
    var [pair,n,j,other]=info;
    var label=pair.map(k=>VT.motifs[k][L]).join(' · ');
    return compare(n,j,colourLine(text,pair),colourLine(other,pair),'<b>'+label+'</b> — '+
      'ორივე ტაეპში ორი სახე ერთმანეთის გვერდითაა. როგორ იცვლება მათი კავშირი?')+
      '<a class="compare-link" href="#/imagery/'+pair[0]+'/'+locator(s.n,line)+'/'+locator(n,j)+'">'+
      'შედარება კონტექსტში'+' →</a>';
  }
  if(key==='rhyme') {
    var [tail,ends]=info;
    return '<p>'+(L?'All four lines end in the same sequence of '+tail.length+' letters. Listen for the point where each word joins the rhyme.':
      'ოთხივე ტაეპის ბოლო '+tail.length+' ასო ემთხვევა ერთმანეთს. დააკვირდით, სად იწყება თითოეულ სიტყვაში საერთო ჟღერადობა.')+
      '</p><div class="endings" lang="ka">'+ends.map(w=>'<span>'+esc(w.slice(0,-tail.length))+'<mark>'+esc(tail)+'</mark></span>').join('')+'</div>';
  }
  var [token,at,previous]=info;
  if(previous) return compare(s.n,line-1,highlighted(text,token),highlighted(previous,token),
    'ზედიზედ ორი ტაეპი ერთი სიტყვით იწყება. სად იცვლის მეორე ტაეპი მიმართულებას?');
  var i=0, sound=key==='sound';
  var verse=esc(text).replace(/[ა-ჶ]+/g,function(w){
    if(!at.includes(i++)) return w;
    return '<mark>'+token+'</mark>'+w.slice(token.length);
  });
  var half=(text.match(/[აეიოუ]/g)||[]).length/2, split=0;
  for (const m of text.matchAll(/[აეიოუ]/g)) if(--half===0) {split=m.index;break;}
  var positions=Array.from(text.matchAll(/[ა-ჶ]+/g)).filter((_,j)=>at.includes(j));
  var side=positions[0].index>split?2:positions.at(-1).index<=split?1:0;
  var phraseLabel=sound ? 'სიტყვა იწყება ბგერით' : 'გამეორება';
  var location=L?['across both halves','in the first half','in the second half']:['ორივე ნახევარში','პირველ ნახევარში','მეორე ნახევარში'];
  return '<div class="sound-line" lang="ka">'+verse+'</div><p>'+at.length+' '+phraseLabel+' „'+token+'“ · '+location[side]+
    '</p><p>'+(sound?'წაიკითხეთ ხმამაღლა. რა მანძილითაა დაშორებული ერთმანეთისგან მონიშნული თანხმოვნები?':
    'წაიკითხეთ მხოლოდ ის სიტყვები, რომლებიც გამეორებას მოსდევს. რა იცვლება ყოველ ჯერზე?')+'</p>';
}
function openTechnique(el, key = el.dataset.device) {
  var s = data(el);
  var row = VT.techniques[s.n].find(function (r) { return r[2] === key; });
  var line = row[0], phrase = row[1], text = s.l[line - 1];
  var words=citedWords(el,line,text.indexOf(phrase),phrase.length);
  var feature=VT.features[s.n+'-'+key];
  var kind=feature?.kind;
  var patterned=kind==='pattern', attributed=kind==='source';
  var title = VT.devices[key][L] + ' · ' + s.n + ', ტაეპი ' + line;
  var label=patterned?'ავტომატურად გამოვლენილი ფორმა':
    attributed?'წყაროს კომენტარი':'სარედაქციო კომენტარი';
  var html = '<div class="stanza-note">' + (patterned ? patternHTML(s,row,feature.info) :
    '<blockquote lang="ka">„' + esc(phrase) + '“</blockquote>' +
    (attributed ? '' : '<p lang="' + 'ka' + '">' + refs(row[3 + L]) + '</p>')) +
    '<div class="byline"><span>' + label + '</span>' +
    '<a href="#/techniques/' + key + '">' + 'სხვა მაგალითები' + ' →</a></div>' +
    row.slice(5).filter(function (ref) { return !ref.startsWith('w:'); }).map(function (ref) { return sourceHTML(s, ref, attributed); }).join('') + motifLinks(s,line) + '</div>';
  placeNote(el, title, html, key, words);
}
function stanzaHTML(s) {
  var marks = store.get('marks', {});
  return '<section class="st' + (marks[s.n] ? ' marked' : '') + '" id="s' + s.n + '" data-n="' + s.n + '">' +
    '<div class="num"><button type="button" class="n" aria-expanded="false" aria-label="' + esc(t('stanza')) + ' ' + s.n + '">' + s.n + '</button>' + commentButton(s) + '</div>' + (L ? enHTML(s) :
    '<div class="v">' + s.l.map(function (_, i) { var f = s.t && s.t[i][view.face]; var note = s.commentary;
      var cited = note && ((note.language && note.language.line === i+1) ||
        (note.variants || []).some(function (v) { return v.line === i+1; }));
      return '<p class="l' + (cited ? ' cited' : '') + '"' + (f ? ' style="--ls:' + f[0] + 'em;--fs:' + f[1] + '"' : '') + '>' + lineHTML(s, i) + '</p>'; }).join('') + '</div>' +
    annotationsHTML(s) + '<div class="side"><aside class="sch" aria-live="polite"></aside>' + (s.p ? '<p class="para" lang="ka"><span class="caption">პერიფრაზი</span>' + esc(s.p) + '</p>' : '') + '</div>') + '</section>';
}
var dictionaryURL = 'https://lev.tsu.ge/liv/vepxvistxaosani.php';
var commentaryURL = 'https://dspace.nplg.gov.ge/handle/1234/458578';
function definitionHTML(g) {
  var gloss = g.d ? '<p lang="ka">' + esc(g.d[1]) + '</p><cite>' + (g.ed ? esc(t('editorial')) : '<a href="' + dictionaryURL +
    '" target="_blank" rel="noopener">' + esc(t('shanidze')) + ' · „' + esc(g.d[0]) + '“</a>') + '</cite>' : '';
  if (!g.ka) return gloss;
  var modern = '<p class="modern" lang="ka">' + esc(g.modern) + '</p>';
  var source = '<cite><a href="' + commentaryURL + '" target="_blank" rel="noopener">' + esc(t('src')) + g.pg + '</a></cite>';
  return gloss + modern + source +
    '<details class="historical"><summary>' + esc(t('excerpt')) + '</summary><p lang="ka">' +
    esc(g.ka) + '</p></details>';
}
function gNote(s, i) {
  var g = s.g[i];
  return '<div class="note">' + (g.w ? '<b>' + esc(g.w) + '</b>' : '') + definitionHTML(g) + '</div>';
}
var cur = [];                         // stanzas of the open chapter
function data(el) { var n = +el.closest('.st').dataset.n; return cur.filter(function (s) { return s.n === n; })[0]; }
var explanation = $('#explanation'), selected, highlights = [];
function clearSelection() {
  if (selected) {
    selected.classList.remove('on');
    selected.removeAttribute('aria-expanded');
  }
  selected = null;
  highlights.forEach(function (word) { word.classList.remove('passage'); });
  highlights = [];
}
function keepPassageVisible() {
  if (!explanation.open || !selected || !selected.isConnected) return;
  var top = header.getBoundingClientRect().bottom + 10, bottom = explanation.getBoundingClientRect().top - 12;
  var stanza = selected.closest('.st');
  var targets = highlights.length ? highlights : [selected.matches('.whole') ? $('.v,.en', stanza) : selected];
  var a = Infinity, b = -Infinity;
  targets.forEach(function (target) {
    var rect = target.getBoundingClientRect();
    a = Math.min(a, rect.top);
    b = Math.max(b, rect.bottom);
  });
  // Keep the controls and the full verse together whenever there is room.
  if (selected.closest('.annotations')) {
    var verse = $('.v', stanza).getBoundingClientRect(), buttons = selected.parentElement.getBoundingClientRect();
    if (buttons.bottom - verse.top <= bottom - top) { a = verse.top; b = buttons.bottom; }
    else if (buttons.bottom - a <= bottom - top) b = buttons.bottom;
  }
  if (selected.closest('.num')) {
    var controlTop = selected.getBoundingClientRect().top;
    if (b - controlTop <= bottom - top) a = Math.min(a, controlTop);
  }
  if (a < top || b - a > bottom - top) window.scrollBy(0, a - top);
  else if (b > bottom) window.scrollBy(0, b - bottom);
}
new ResizeObserver(keepPassageVisible).observe(explanation);
document.fonts.addEventListener('loadingdone', keepPassageVisible);
explanation.addEventListener('close', function () {
  if (explanation.open) return;
  clearSelection();
});
function dismissNote() {
  var trigger = selected;
  explanation.close();
  clearSelection();
  if (trigger) trigger.focus({preventScroll:true});
}
explanation.addEventListener('submit', function (e) { e.preventDefault(); dismissNote(); });
explanation.addEventListener('click', function (e) {
  if (e.target.closest('a[href^="#"]')) explanation.close();
});
document.addEventListener('click', function (e) {
  if (explanation.open && !explanation.contains(e.target) && !e.target.closest('[data-device],.whole,[data-g],[data-f]')) explanation.close();
}, true);
function placeNote(el, title, html, icon, words) {
  if (el === selected && explanation.open) return dismissNote();
  clearSelection();
  selected = el;
  el.classList.add('on');
  el.setAttribute('aria-expanded', 'true');
  highlights = words || [];
  highlights.forEach(function (word) { word.classList.add('passage'); });
  $('#note-heading').innerHTML = (icon ? deviceIcon(icon) : '') + esc(title);
  var close = $('button', explanation);
  close.setAttribute('aria-label', t('close'));
  var box = $('.definition', explanation);
  box.innerHTML = html;
  if (!explanation.open) explanation.show();
  close.focus({preventScroll:true});
  box.scrollTop = 0;
  keepPassageVisible();
}
function openWord(el) {
  var s = data(el), ids = el.dataset.g.split(',').map(Number);
  placeNote(el, s.g[ids[0]].w || el.textContent, ids.map(function (i) { return gNote(s, i); }).join(''));
}
function showAll() {
  $$('.st').forEach(function (st) {
    var s = data(st);
    $('.sch', st).innerHTML = view.all && s.g ? s.g.map(function (g, i) { return g.p ? gNote(s, i) : ''; }).join('') : '';
  });
}
main.addEventListener('click', function (e) {
  var el = e.target.closest('[data-g],[data-f],.n,.whole,[data-device],[data-act]'); if (!el) return;
  var st = el.closest('.st');
  if (el.dataset.g) openWord(el);
  else if (el.dataset.device) openTechnique(el);
  else if (el.dataset.f) {
    var s = data(el), i = +el.dataset.f;
    placeNote(el, t('wn') + i + ' · ' + t('stanza') + ' ' + s.n,
      '<div class="stanza-note"><p>' + footHTML(s.f[i - 1]) + '</p><small>Wardrop · 1912 · ' + t('stanza') + ' ' + s.w + '</small></div>', 'sources');
  } else if (el.classList.contains('whole')) {
    openComment(el);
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
  main.innerHTML = html; document.title = (title ? title + ' · ' : '') + (L ? 'The Knight in the Panther’s Skin' : 'ვეფხისტყაოსანი');
}
function headHTML(title, extra) {
  return '<div class="head"><div class="band"></div><h1>' + esc(title) + '</h1>' + (extra || '') + '</div>';
}
function chapterName(c) { return L ? c.en : c.ka; }
function tocHTML() {
  return '<p class="tonums">' + (L ? '' : imageryLink() + ' · <a href="#/techniques">' + techniqueTitle() + '</a> · ') + '<a href="#/notes">' + notebookTitle() + '</a> · <a href="#/numbers">' + esc(t('nums')) + '</a></p><ol class="toc">' + VT.chapters.map(function (c) {
    return '<li><span>' + c.a + '</span><a href="#/' + c.a + '">' + esc(chapterName(c)) + '</a></li>';
  }).join('') + '</ol>';
}
function figHTML(p, link, cover) {
  var name = esc(L ? p.en : p.ka);
  var img = '<img loading="' + (cover ? 'eager' : 'lazy') + '" src="img/pic/' + p.file + '" width="' + p.w + '" height="' + p.h + '" alt="' + name + '">';
  return '<figure>' + (link ? '<a class="plate" href="#/' + p.n + '">' + img + '</a>' : '<div class="plate">' + img + '</div>') + '<figcaption>' + name + '<small>' +
    esc(L ? p.artist_en : p.artist_ka) + '. <a href="' + esc(p.source) + '">' + esc(t('source')) + '</a></small></figcaption></figure>';
}
function refs(x) { return esc(x).replace(/\[(\d+)(?:([–-])(\d+))?\]/g, function (m, a, d, b) { return '<a class="ref" href="#/' + a + '">' + a + (b ? '–' + b : '') + '</a>'; }); }
function sourcesHTML(list) {
  if (!list || !list.length) return '';
  return '<div class="works"><h3>' + esc(t('srcs')) + ' · ' + list.length + '</h3><ul>' + list.map(function (x) {
    return '<li><a href="' + esc(x.u) + '" target="_blank" rel="noopener">' + esc(x.t) + '</a></li>';
  }).join('') + '</ul></div>';
}
function studyTitle(c) {
  var title = {Z:['ზ. ხინთიბიძე (2016)','Z. Khintibidze (2016)'], E:['ე. ხინთიბიძე (2009)','E. Khintibidze (2009)']}[c.source] ||
    ['მ. თავდიშვილი, ტ. ' + c.source, 'M. Tavdishvili, vol. ' + c.source];
  return title[L] + (c.source!=='E' ? ' · PDF ' : L ? ', p. ' : ', გვ. ') + c.pages;
}
function studyHTML(c) {
  var cite = '<a href="#/about/ref-' + c.source + '">' + esc(studyTitle(c)) + '</a>';
  return '<div class="study"><p>' + related(L ? c.en : c.ka) + '</p><small>' + cite +
    (c.stanza==='1660' ? ' · <a href="' + commentaryURL + '">' + (L ? 'T. Bagrationi</a>, pp. ' : 'თ. ბაგრატიონი</a>, გვ. ') + '288–289' : '') + '</small></div>';
}
function anHTML(a) {
  var r = a.reading;
  var pageURL = 'https://dspace.nplg.gov.ge/bitstream/1234/406140/1/Vefxistyaosani_1996.pdf#page=' + parseInt(r.pdfPage, 10);
  var book = L ? 'Asatiani & Agiashvili (1996), p. ' : 'ასათიანი და აგიაშვილი (1996), გვ. ';
  function paragraphs(lines) {
    return lines.map(function (x) { return '<p>' + refs(x) + '</p>'; }).join('');
  }
  var own = (L ? a.an_en : a.an_ka) || [], retelling = L ? r.en : r.ka;
  var html = '<section class="ana" id="analysis" tabindex="-1"><h2>' + esc(t('an')) + '</h2>' +
    (own.length ? paragraphs(own) + sourcesHTML(a.src) + '<h3>' + (L ? 'Compare the prose retelling' : 'შედარება პროზაულ ვერსიასთან') + '</h3>' : '') +
    paragraphs([retelling]) +
    '<p class="edition">' + (L?'Prose · ':'პროზა · ') + '<a href="https://dspace.nplg.gov.ge/handle/1234/406140" target="_blank" rel="noopener">' + esc(book + r.printPage) +
    '</a> · <a href="' + pageURL + '" target="_blank" rel="noopener">PDF ' + esc(r.pdfPage) + '</a></p>' +
    sourcesHTML(r.src);
  return html + '</section>';
}
var pages = {};
// Where a new reader can enter the poem: [stanza, Georgian title, Georgian text, English title, English text].
var DOORS = [
  [1, 'პროლოგი', 'პოეტი თამარ მეფეს აქებს და გვიხსნის, რა არის შაირობა და მიჯნურობა.', 'The prologue', 'The poet praises King Tamar and explains what poetry and love are.'],
  [33, 'ამბის დასაწყისი', 'არაბეთის მეფე როსტევანი ტახტს თავის ქალიშვილს, თინათინს, უთმობს.', 'The story begins', 'Rostevan, king of the Arabs, gives his throne to his daughter Tinatin.'],
  [86, 'უცხო მოყმე', 'მონადირენი წყლის პირას მტირალ ტარიელს პირველად ხედავენ.', 'The stranger by the water', 'The hunters see Tariel for the first time, weeping on a river bank.'],
  [315, 'ტარიელის ამბავი', 'ტარიელი ავთანდილს უყვება, როგორ შეუყვარდა ნესტანი და როგორ დაკარგა.', 'Tariel’s story', 'Tariel tells Avtandil how he fell in love with Nestan and lost her.'],
  [1401, 'ქაჯეთის ციხე', 'სამი ძმადნაფიცი ნესტანის გასათავისუფლებლად ემზადება.', 'The fortress of Kajeti', 'Three sworn brothers prepare to set Nestan free.']
];
var GUIDES = [
  ['people', 'ვინ ვინ არის და ვინ ვის ენათესავება.', 'Who everyone is and how they are connected.'],
  ['roads', 'რუკაზე ნახავთ, სად მოგზაურობენ გმირები.', 'A map of where the heroes travel.'],
  ['words', 'პოემის ძველი სიტყვები დღევანდელი ქართულით.'],
  ['notes', 'რას წერენ მკვლევრები ცალკეულ სტროფებზე.', 'What scholars say about single stanzas.'],
  ['pictures', 'პოემის ძველი ილუსტრაციები.', 'Old illustrations of the poem.']
];
pages.title = function () {
  var at = store.get('at', 0), start = '<a href="#/1">' + esc(t('begin')) + '</a>';
  function row(href, mark, name, text) {
    return '<li><span>' + mark + '</span><a href="#/' + href + '">' + esc(name) + '<em>' + esc(text) + '</em></a></li>';
  }
  setPage('<div class="front"><div class="title"><h1>' + (L ? 'The Knight in the Panther’s Skin' : 'ვეფხისტყაოსანი') + '</h1><p class="by">' + (L ? 'Shota Rustaveli' : 'შოთა რუსთაველი') + '</p>' +
    '<p>' + (L ? 'A stranger in a panther’s skin sits weeping by a river, then vanishes. Avtandil has three years to find him.' :
      'ვეფხის ტყავით მოსილი უცხო მოყმე წყლის პირას ტირის და უცებ უჩინარდება. ავთანდილს მის საპოვნელად სამი წელი აქვს.') + '</p>' +
    '<p class="what">' + (L ? 'The great Georgian poem of the Middle Ages, complete in English prose, with notes.' :
      'პოემის სრული ტექსტი. ყოველ სტროფს ახლავს პერიფრაზი დღევანდელი ქართულით, ძველ სიტყვებს კი – განმარტება.') + '</p>' +
    '<div class="go">' + (at > 1 ? '<a href="#/' + at + '">' + esc(t('resume')) + at + '</a>' : '') + start + '</div></div>' +
    (VT.cover ? figHTML(VT.cover, true, true) : '') + '</div>' +
    '<div class="ways"><section><h2>' + (L ? 'Places to start' : 'საიდან დავიწყოთ') + '</h2><ul class="toc">' +
    DOORS.map(function (d) { return row(d[0], d[0], d[1 + 2 * L], d[2 + 2 * L]); }).join('') + '</ul><p><a href="#/contents">' + (L ? 'All 65 chapters' : 'ყველა თავი (65)') + '</a></p></section>' +
    '<section><h2>' + (L ? 'Help along the way' : 'კითხვისას დაგეხმარებათ') + '</h2><ul class="toc">' +
    GUIDES.filter(function (g) { return g[1 + L]; }).map(function (g) { return row(g[0], '', g[0] === 'notes' ? notebookTitle() : t(g[0]), g[1 + L]); }).join('') + '</ul></section></div>');
};
pages.contents = function () { setPage(headHTML(t('contents')) + tocHTML(), t('contents')); };
pages.read = function (n, openNote, device, imageLine) {
  var c = chOf(n);
  if (!c) return setPage('<div class="plain"><p>' + esc(t('missing')) + '</p></div>');
  return chapter(c.k).then(function (st) {
    if (!cur.length || cur[0].n !== c.a || !$('.st')) {
      cur = st;
      var P = VT.chapters[c.k - 1], N = VT.chapters[c.k + 1], pic = {};
      VT.pics.forEach(function (p) { (pic[p.n] = pic[p.n] || []).push(p); });
      setPage(headHTML(chapterName(c), c.at[L] ? '<p>' + esc(c.at[L]) + '</p>' : '') + '<div class="reading-tools">' + '<a href="#/notes">' + notebookTitle() + '</a> · ' +
        (L ? '' : (st.some(function (s) { return VT.techniques[s.n]; }) ? '<a href="#/techniques">' + techniqueTitle() + '</a> · ' : '') +
        imageryLink() + ' · ') + '<button type="button" class="jump-analysis">' + esc(t('an')) + ' ↓</button></div>' +
        st.map(function (s) { return stanzaHTML(s) + (pic[s.n] || []).map(function (p) { return figHTML(p); }).join(''); }).join('') +
        anHTML(VT.an[c.k]) + '<div class="clouds"></div><div class="turn">' + (P ? '<a href="#/' + P.a + '"><span>' + esc(t('prev')) + '</span><b>' + esc(chapterName(P)) + '</b></a>' : '') +
        (N ? '<a href="#/' + N.a + '"><span>' + esc(t('next')) + '</span><b>' + esc(chapterName(N)) + '</b></a>' : '') + '</div>', chapterName(c));
      $('.jump-analysis').addEventListener('click', function () { $('#analysis').focus(); $('#analysis').scrollIntoView(); });
      if (view.all && !L) showAll();
      positionMeanings();
    }
    var section = $('#s' + n);
    var note = openNote && ($$('[data-device]', section).find(function (b) { return b.dataset.device === device; }) || $('.whole', section));
    if (!note && n === c.a) window.scrollTo(0, 0); else $('#s' + n).scrollIntoView();
    if (!L && imageLine && Object.hasOwn(VT.motifs,device)) {
      section.scrollIntoView();
      openImage(section,st.find(s=>s.n===n),device,imageLine);
    } else if (note) {
      note.focus({preventScroll:true});
      if (!L && (note.dataset.device || VT.features[n+'-'+device]?.kind === 'source')) openTechnique(note, device);
      else openComment(note, device || '');
    }
    store.set('at', n);
  });
};
function norm(s) { return s.replace(/[-–]/g, '').replace(/[„“”",.;:!?()’']/g, ' ').replace(/ჴ/g, 'ხ').replace(/\s+/g, ' ').trim().toLowerCase(); }
function markUp(text, ws) {
  var h = esc(text);
  ws.forEach(function (w) { if (w.length > 1) h = h.replace(new RegExp('(' + w.split('').join('-?').replace(/[.*+?^${}()|[\]\\]/g, function (c) { return c === '-' || c === '?' ? c : '\\' + c; }) + ')(?![^<]*>)', 'gi'), '<mark>$1</mark>'); });
  return h;
}
function hitHTML(s, ws) {
  var text;
  if (L) {
    var e = plainEnglish(s), p = Math.max(0, e.toLowerCase().indexOf(ws[0] || '') - 60);
    text = (p ? '… ' : '') + e.slice(p, p + 170) + (e.length > p + 170 ? ' …' : '');
  } else text = s.l.find(function (l) { return norm(l).indexOf(ws[0]) >= 0; }) || s.l[0];
  return '<a class="hit" href="#/' + s.n + '"><span>' + s.n + '</span><span>' + markUp(text, ws) + '</span></a>';
}
pages.search = function (q) {
  q = q ? decodeURIComponent(q) : '';
  setPage(headHTML(t('search')) + '<div class="plain"><form class="find" role="search"><input type="search" autocomplete="off" aria-label="' + esc(t('find')) + '" placeholder="' + esc(t('find')) + '" value="' + esc(q) + '"></form><p class="hint">' + esc(t('findhint')) + '</p><div id="hits"></div></div>', t('search'));
  var inp = $('.find input'), box = $('#hits'), timer;
  function run() {
    var v = inp.value.trim(); history.replaceState(null, '', '#/search' + (v ? '/' + encodeURIComponent(v) : ''));
    if (/^\d+$/.test(v)) { box.innerHTML = chOf(+v) ? '<a class="hit" href="#/' + (+v) + '"><span>' + (+v) + '</span><span>' + esc(chapterName(chOf(+v))) + '</span></a>' : '<p>' + esc(t('none')) + '</p>'; return; }
    var ws = norm(v).split(' ').filter(Boolean); if (norm(v).length < 2) { box.innerHTML = ''; return; }
    if (!box.innerHTML) box.innerHTML = '<p class="hint">' + esc(t('loading')) + '</p>';
    everything().then(function (all) {
      if (inp.value.trim() !== v) return;
      var r = [], whole = norm(v);
      all.forEach(function (ch) { ch.forEach(function (s) {
        var x = s.text || (s.text = norm(L ? plainEnglish(s) : s.l.join(' ')));
        if (ws.every(function (w) { return x.indexOf(w) >= 0; })) r.push([x.indexOf(whole) >= 0 ? 0 : 1, s]);
      }); });
      r.sort(function (a, b) { return a[0] - b[0] || a[1].n - b[1].n; });
      box.innerHTML = r.length ? '<p class="hint">' + esc(t('found')) + r.length + (r.length > 200 ? esc(t('first200')) : '') + '</p>' + r.slice(0, 200).map(function (x) { return hitHTML(x[1], ws); }).join('') : '<p>' + esc(t('none')) + '</p>';
    }, fail);
  }
  inp.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 180); });
  $('.find').addEventListener('submit', function (e) { e.preventDefault(); run(); });
  if (q) run(); else if (panel.hidden) inp.focus();
};
pages.marks = function () {
  var ns = Object.keys(store.get('marks', {})).map(Number).filter(chOf).sort(function (a, b) { return a - b; });
  setPage(headHTML(t('marks')) + '<div class="plain" id="hits">' + (ns.length ? '' : '<p>' + esc(t('nomarks')) + '</p>') + '</div>', t('marks'));
  var ks = ns.map(function (n) { return chOf(n).k; }).filter(function (k, i, a) { return a.indexOf(k) === i; });
  if (ns.length) return Promise.all(ks.map(chapter)).then(function (cs) {
    $('#hits').innerHTML = [].concat.apply([], cs).filter(function (s) { return ns.indexOf(s.n) >= 0; }).map(function (s) { return hitHTML(s, ['']); }).join('');
  });
};
pages.words = function (letter) {
  return load('gloss').then(function () {
    var by = {}; VT.gloss.forEach(function (g) { var c = g.w[0]; (by[c] = by[c] || []).push(g); });
    var abc = Object.keys(by).sort(); letter = letter ? decodeURIComponent(letter) : abc[0];
    var pre = 'სიტყვების განმარტებები აკაკი შანიძის ლექსიკონს ეყრდნობა. თეიმურაზ ბაგრატიონის შერჩეული კომენტარები მოკლედ, თანამედროვე ქართულითაა გადმოცემული. დედანი იხსნება თითოეული კომენტარის ქვემოთ. ნომერზე დაჭერით სტროფს წაიკითხავთ.';
    setPage(headHTML(t('words')) + '<div class="plain"><p>' + esc(pre) + '</p><div class="abc">' + abc.map(function (c) { return '<button type="button" aria-pressed="' + (c === letter) + '">' + c + '</button>'; }).join('') + '</div><dl class="gl">' +
      (by[letter] || []).map(function (g) { return '<dt>' + esc(g.w) + ' <small><a href="#/' + g.n + '">' + g.n + '</a></small></dt><dd>' + definitionHTML(g) + '</dd>'; }).join('') + '</dl></div>', t('words'));
    $('.abc').addEventListener('click', function (e) { if (e.target.matches('button')) location.hash = '#/words/' + encodeURIComponent(e.target.textContent); });
  });
};
pages.imagery = function (key, a, b) {
  if (!Object.hasOwn(VT.motifs,key)) key='sun';
  var path=location.hash;
  return load('images').then(function(){
    if (path!==location.hash) return;
    var entry=VT.motifs[key], rows=VT.images.filter(r=>r[3].includes(key));
    var id=r=>locator(r[0],r[1]);
    var first=rows.find(r=>id(r)===a);
    var second=first && rows.find(r=>id(r)===b && r!==first);
    var base='#/imagery/'+key;
    var tabs=Object.keys(VT.motifs).map(k=>'<a href="#/imagery/'+k+'"'+(k===key?' aria-current="page"':'')+'>'+
      sign(k)+VT.motifs[k][L]+'<small>'+VT.images.filter(r=>r[3].includes(k)).length+'</small></a>').join('');
    function view(r) {
      return '<a class="verse-link" href="'+lineLink(r[0],r[1],key)+'">'+id(r)+' ↗</a>';
    }
    function card(r) {
      var c=chOf(r[0]);
      return '<article><div>'+view(r)+' · '+esc(L?c.en:c.ka)+'</div><p lang="ka">'+colourLine(r[2],[key])+
        '</p><details><summary>'+'სრული სტროფი'+'</summary><div id="context-'+r[0]+'-'+r[1]+'"></div></details></article>';
    }
    var compare=first?'<div class="compare-box">'+card(first)+(second?card(second):'<p>'+'ქვემოთ აირჩიეთ მეორე ტაეპი.'+'</p>')+
      '</div><div class="reset-pair">'+(second?'<a href="'+base+'/'+id(first)+'">'+'მეორე ტაეპის შეცვლა'+'</a> · ':'')+
      '<a href="'+base+'">'+'არჩევის გაუქმება'+'</a></div>':'';
    var chapters=VT.chapters.filter(c=>rows.some(r=>r[0]>=c.a&&r[0]<=c.b));
    var maximum=Math.max(...VT.chapters.map(c=>rows.filter(r=>r[0]>=c.a&&r[0]<=c.b).length));
    var bars=VT.chapters.map(c=>{
      var num=rows.filter(r=>r[0]>=c.a&&r[0]<=c.b).length;
      var label=esc((L?c.en:c.ka)+' · '+num);
      return '<button type="button" title="'+label+'" aria-label="'+label+'" data-chapter="'+c.k+'" '+(num?'':'disabled')+
        ' style="--density:'+(num?Math.max(10,100*num/maximum):2)+'%"></button>';
    }).join('');
    var menu='<select aria-label="'+'თავი'+'"><option value="">'+'ყველა თავი'+'</option>'+
      chapters.map(c=>'<option value="'+c.k+'">'+c.k+' · '+esc(L?c.en:c.ka)+'</option>').join('')+'</select>';
    setPage(headHTML(imageryTitle())+'<div class="explorer"><div class="image-tabs">'+tabs+'</div>'+
      '<h2>'+sign(key)+entry[L]+'</h2><p>'+refs(entry[4+L])+'</p>'+compare+
      '<div class="distribution">'+bars+'</div><div class="selection">'+menu+'<output aria-live="polite"></output></div>'+
      '<small>'+'დათვლილია ტაეპები შერჩეული სიტყვაფორმებით, პირდაპირი მნიშვნელობის ჩათვლით. შესადარებლად აირჩიეთ ორი ტაეპი.'+
      '</small><div class="occurrences"></div></div>', imageryTitle());
    [first,second].filter(Boolean).forEach(r=>{
      var target=$('#context-'+r[0]+'-'+r[1]);
      chapter(chOf(r[0]).k).then(st=>{
        var s=st.find(s=>s.n===r[0]);
        target.innerHTML='<p lang="ka">'+s.l.map(l=>colourLine(l,[key])).join('<br>')+'</p>'+
          (VT.techniques[s.n]||[]).map(row=>'<a href="'+noteLink(s.n)+'/'+row[2]+'">'+VT.devices[row[2]][L]+'</a>').join(' · ')+
          (sourceRefs(s).length?' <a href="'+noteLink(s.n)+'">'+'წყაროები'+'</a>':'');
      },()=>target.textContent=t('fail'));
    });
    var select=$('.selection select');
    function list(){
      var c=select.value===''?null:VT.chapters[+select.value];
      var filtered=rows.filter(r=>!c||(r[0]>=c.a&&r[0]<=c.b));
      $$('.distribution button').forEach(el=>el.setAttribute('aria-pressed',String(select.value===el.dataset.chapter)));
      $('.selection output').textContent=filtered.length+' ტაეპი';
      var prev;
      $('.occurrences').innerHTML=filtered.map(r=>{
        var chapter=chOf(r[0]), h=prev!==chapter?'<h3>'+esc(L?chapter.en:chapter.ka)+'</h3>':'';
        prev=chapter;
        var url=base+'/'+(first && first!==r?id(first)+'/':'')+id(r);
        return h+'<div class="occurrence">'+view(r)+'<span lang="ka">'+colourLine(r[2],[key])+'</span>'+
          (r===first || r===second?'<span>✓</span>':'<a href="'+url+'" aria-label="'+'შედარება '+id(r)+'">'+'შედარება'+' +</a>')+'</div>';
      }).join('');
    }
    select.onchange=list;
    $('.distribution').onclick=e=>{
      if(e.target.matches('button')) {select.value=select.value===e.target.dataset.chapter?'':e.target.dataset.chapter; list();}
    };
    list();
    if(first) $('.explorer h2').scrollIntoView(); else window.scrollTo(0,0);
  });
};
pages.techniques = function (type) {
  if (!Object.prototype.hasOwnProperty.call(VT.devices,type)) type = '';
  var filters = [''].concat(Object.keys(VT.devices)).map(function (key) {
    if (key && !Object.values(VT.techniques).some(rows=>rows.some(row=>row[2]===key))) return '';
    return '<a href="#/techniques' + (key ? '/' + key : '') + '"' + (key === type ? ' aria-current="page"' : '') + '>' +
      (key ? deviceIcon(key) + VT.devices[key][L] : 'ყველა') + '</a>';
  }).join('');
  var list = '', chapter;
  Object.keys(VT.techniques).forEach(function (n) {
    VT.techniques[n].forEach(function (row) {
      var key = row[2], c = chOf(+n);
      if (type && key !== type) return;
      if (chapter !== c) {
        chapter = c;
        list += '<h2><a href="#/' + c.a + '">' + esc(L ? c.en : c.ka) + '</a></h2>';
      }
      list += '<a class="example" href="' + noteLink(n) + '/' + key + '"><span>' + n + '.' + row[0] + '</span>' +
        '<span lang="ka">' + esc(row[1]) + '</span><small>' + deviceIcon(key) + VT.devices[key][L] + '</small></a>';
    });
  });
  setPage(headHTML(techniqueTitle()) + '<div class="reading-tools">'+imageryLink()+'</div><div class="plain trail"><div class="note-filter">' +
    filters + '</div>' + list + '</div>', techniqueTitle());
  window.scrollTo(0,0);
};
pages.notes = function (type) {
  if (!Object.prototype.hasOwnProperty.call(noteTypes,type)) type='';
  var rows = VT.noteIndex.filter(x => type === 'debate' ? VT.debates[x[0]] : !type || x[1].includes(type));
  var nav = [''].concat(Object.keys(noteTypes)).map(function (k) {
    return '<a href="#/notes' + (k?'/'+k:'') + '"' + (type===k?' aria-current="page"':'') + '>' +
      (k ? noteTypes[k][L] : (L?'All':'ყველა')) + '</a>';
  }).join('');
  setPage(headHTML(notebookTitle()) +
    (L ? '' : '<div class="reading-tools">'+imageryLink()+' · <a href="#/techniques">' + techniqueTitle() + '</a></div>') +
    '<div class="plain"><div class="note-filter">' + nav + '</div><p class="hint">' + rows.length + (L ? ' stanzas' : ' სტროფი') + '</p>' +
    rows.map(function (x) {
      var topic = VT.stanzaNotes[x[0]]?.[L][0] || VT.debates[x[0]]?.[L];
      return '<a class="note-row" href="' + noteLink(x[0]) + (type ? '/' + type : '') + '"><b>' + x[0] + '</b><span>' + esc(topic || (L ? chOf(x[0]).en : x[2])) +
        '</span><small>' + x[1].map(function (k) {return noteTypes[k][L];}).join(' · ') + '</small></a>';
    }).join('') + '</div>', notebookTitle());
  window.scrollTo(0,0);
};
pages.numbers = function (n) {
  return load('numbers').then(function () {
    var intro = L ? 'Editions number the stanzas differently. Choose an edition and enter its number to find the stanza here. A dash means that the edition does not have the stanza or that no match was found.' :
      'გამოცემებში სტროფები სხვადასხვანაირად არის დანომრილი. აირჩიეთ გამოცემა და ჩაწერეთ ნომერი, რომ სტროფი ამ საიტზე იპოვოთ. ტირე ნიშნავს, რომ სტროფი იმ გამოცემაში არ არის ან შესატყვისი ვერ დადგინდა.';
    setPage(headHTML(t('nums')) + '<div class="plain"><p>' + esc(intro) + '</p><form class="lookup"><label>' + esc(t('edition')) + '<select>' +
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
        answer.innerHTML = hitHTML(st.filter(function (s) { return s.n === row[0]; })[0], ['']);
      }, fail);
      else if (v) answer.innerHTML = '<p>' + esc(t('noted')) + '</p>';
    }
    form.addEventListener('input', find);
    form.addEventListener('submit', function (e) { e.preventDefault(); find(); });
    if (VT.numbers[n - 1]) show(VT.numbers[n - 1]);
  });
};
pages.pictures = function () {
  setPage(headHTML(t('pictures')) + '<div class="gal">' + VT.pics.slice().sort(function (a, b) { return a.n - b.n; }).map(function (p) { return figHTML(p, true); }).join('') + '</div>', t('pictures'));
};
pages.people = function (id) { setPage(headHTML(L ? 'The people of the poem' : 'მოქმედი პირნი') + VT.peopleHTML(L, esc, t), t('people')); VT.bindPeople(); if (id && $('#p-' + id)) $('#p-' + id).scrollIntoView(); };
pages.roads = function (who) { setPage(headHTML(t('roads')) + VT.roadsHTML(who || 'avtandil', L, esc, t), t('roads')); VT.bindRoads(); };
pages.about = function (id) { setPage(headHTML(t('about')) + '<div class="plain">' + VT.aboutHTML[L] + '</div>', t('about'));
  var ref = id && document.getElementById('source-' + id);
  if (ref && ref.tagName === 'SPAN') ref = ref.parentElement;
  if (ref) { ref.tabIndex = -1; ref.focus({preventScroll:true}); ref.scrollIntoView(); }
};
// These pages study the Georgian words, so the English edition leaves them out.
if (L) ['words', 'imagery', 'techniques'].forEach(function (k) { delete pages[k]; });

function fail() { main.innerHTML = '<div class="plain"><p>' + esc(t('fail')) + '</p></div>'; }
function route() {
  var h = location.hash.replace(/^#\/?/, ''), p = h.split('/'), r;
  $$('nav a').forEach(function (a) { if (a.getAttribute('href') === '#/' + p[0]) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (h === 'main') return;
  // Changing the language keeps the stanza or page that both editions have.
  var shared = /^(\d+|contents|people|roads|pictures|marks|notes|numbers|about)$/.test(p[0]);
  $('.lang').hash = shared ? '#/' + p[0] : '';
  if (!/^\d+$/.test(p[0])) cur = [];
  if (!h) r = pages.title(); else if (/^\d+$/.test(p[0])) r = pages.read(+p[0], p[1] === 'note', p[2], p[1]==='image'?+p[3]:0);
  else if (pages[p[0]] && p[0] !== 'read' && p[0] !== 'title') r = pages[p[0]](p[1],p[2],p[3]); else r = setPage('<div class="plain"><p>' + esc(t('missing')) + '</p></div>');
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
  if (explanation.open) {
    if (e.key === 'Escape') { e.preventDefault(); dismissNote(); }
    return;
  }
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
  root.style.setProperty('--size', view.size); root.classList.toggle('night', !!view.night); root.classList.toggle('rh', !!view.rh); root.classList.toggle('nopara', !view.para); if (L) root.dataset.latin = view.latin; else root.dataset.face = view.face;
  var tog = function (k, l) { return '<button type="button" class="row" data-v="' + k + '" aria-pressed="' + !!view[k] + '"><span>' + esc(t(l)) + '</span><span class="switch" aria-hidden="true"></span></button>'; };
  // The poem’s typeface; each edition keeps its own choice.
  var key = L ? 'latin' : 'face', faces = L ? ['IM Fell English', 'Jim Nightshade', 'Libre Caslon'] : ['BPG Serif Modern', 'BPG Gorda', 'BPG Algeti', 'DM Archium', 'DM Ilia'];
  var options = (L ? [1, 0, 2] : [3, 4, 0, 1, 2]).map(function (i) {
    return '<option value="' + i + '"' + (i === view[key] ? ' selected' : '') + '>' + faces[i] + '</option>';
  }).join('');
  panel.innerHTML = '<label class="row">' + esc(t('face')) + '<select data-v="' + key + '">' + options + '</select></label>' +
    '<div class="row step"><span>' + esc(t('size')) + '</span><span><button type="button" data-v="-" aria-label="' + esc(t('size')) + ' −">−</button>' + Math.round(view.size * 100) + '%<button type="button" data-v="+" aria-label="' + esc(t('size')) + ' +">+</button></span></div>' +
    (L ? '' : tog('meanings', 'meanings') + tog('fit', 'fit') + tog('para', 'para') + tog('all', 'allnotes') + tog('rh', 'rh')) + tog('night', 'night');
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
  } else if (k === 'face' || k === 'latin') view[k] = +value;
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
  if (k === 'meanings') $$('.st').forEach(function (section, index) {
    $$('.l', section).forEach(function (line, i) { line.innerHTML = lineHTML(cur[index], i); });
  });
  if (['meanings','face','fit','rh','+','-'].indexOf(k)>=0) positionMeanings();
  if (st && y < top) window.scrollBy(0, st.getBoundingClientRect().top - y);
  $('[data-v="' + k + '"]', panel).focus({preventScroll:true});
}
panel.addEventListener('click', function (e) {
  var b = e.target.closest('button[data-v]');
  if (b) changeSetting(b.dataset.v);
});
panel.addEventListener('change', function (e) { changeSetting(e.target.dataset.v, e.target.value); });
apply();
window.VTstart = route;
})();
