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
  skip: ['ტექსტზე გადასვლა', 'Skip to the text'], menu: ['მენიუ', 'Menu'], contents: ['სარჩევი', 'Contents'],
  words: ['ლექსიკონი', 'Glossary'], people: ['პირნი', 'People'], roads: ['გზები', 'Journeys'], pictures: ['სურათები', 'Pictures'],
  marks: ['სანიშნეები', 'Bookmarks'], search: ['ძებნა', 'Search'], view: ['ხედი', 'View'], about: ['გამოცემის შესახებ', 'About this edition'],
  para: ['თანამედროვე პერიფრაზი', 'Modern Georgian paraphrase'], sum: ['თავის შინაარსი', 'Summary of the chapter'], an: ['ანალიზი', 'Analysis'], srcs: ['გამოყენებული ლიტერატურა', 'Works used'], face: ['პოემის შრიფტი', 'Typeface of the poem'],
  size: ['ასოს ზომა', 'Text size'], showen: ['ინგლისური თარგმანი', 'English translation'], allnotes: ['ყველა განმარტება ღიად', 'Show every note'],
  rh: ['რითმა ცალკე სვეტად', 'Rhyme in its own column'], night: ['ღამის ფერები', 'Night colours'], ui: ['მენიუს ენა', 'Menu language'],
  on: ['ჩართულია', 'On'], off: ['გამორთულია', 'Off'], begin: ['კითხვის დაწყება', 'Begin reading'],
  resume: ['გაგრძელება, სტროფი ', 'Continue at stanza '], mark: ['ჩანიშვნა', 'Bookmark'], unmark: ['სანიშნის მოხსნა', 'Remove bookmark'],
  link: ['ბმულის კოპირება', 'Copy link'], copied: ['დაკოპირდა', 'Copied'], prev: ['წინა თავი', 'Previous chapter'], next: ['შემდეგი თავი', 'Next chapter'],
  stanza: ['სტროფი', 'Stanza'], src: ['თეიმურაზ ბაგრატიონი, გვ. ', 'Teimuraz Bagrationi, p. '], seen: ['განმარტება სტროფიდან ', 'Note from stanza '],
  wn: ['უორდროპის შენიშვნა ', 'Wardrop’s note '], whole: ['შენიშვნა მთელ სტროფზე', 'Note on the whole stanza'],
  find: ['სიტყვა, ფრაზა ან სტროფის ნომერი', 'Word, phrase or stanza number'],
  findhint: ['ეძებეთ ქართულად ან ინგლისურად.', 'Search in Georgian or English.'], loading: ['იტვირთება', 'Loading'],
  none: ['ვერაფერი მოიძებნა.', 'Nothing found.'], found: ['ნაპოვნია: ', 'Found: '], first200: [' (ნაჩვენებია პირველი 200)', ' (first 200 shown)'],
  nomarks: ['ჯერ არაფერი ჩაგინიშნავთ. შეეხეთ სტროფის ნომერს და აირჩიეთ „ჩანიშვნა“.', 'No bookmarks yet. Tap a stanza number and choose “Bookmark”.'],
  own: ['საიტის თარგმანი', 'this site’s translation'], source: ['წყარო', 'Source'], first: ['პირველად: სტროფი ', 'First seen: stanza '],
  inch: ['თავები: ', 'Chapters: '], told: ['მონათხრობი', 'told in flashback'], missing: ['ასეთი გვერდი არ არის.', 'There is no such page.'],
  fail: ['ტექსტი ვერ ჩაიტვირთა. განაახლეთ გვერდი.', 'The text did not load. Refresh the page.']
};
var view = store.get('view', {});
if (view.size === undefined) view.size = 1;
if (view.en === undefined) view.en = true;
if (view.rh === undefined) view.rh = true;
if (view.para === undefined) view.para = true;
var L = view.ui === 'en' ? 1 : 0;
function t(k) { return T[k][L]; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function two(a, sep) { return esc(a[0]) + (a[1] ? (sep || ' ') + '<span lang="en">' + esc(a[1]) + '</span>' : ''); }

/* ---------- loading ---------- */
var pend = {};
function load(src) {
  return pend[src] || (pend[src] = new Promise(function (ok, no) {
    var s = document.createElement('script'); s.src = 'data/' + src + '.js';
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
    else (s.x || []).forEach(function (x) { if (x[0] === li && x[1] === wi) { cls += ' x'; at = ' data-x="' + x[2] + '.' + x[3] + '"'; } });
    if (at) at += ' role="button" tabindex="0"';
    var txt = esc(w);
    if (s.r && wi === last) { var p = splitRhyme(w, s.r); if (p[1]) txt = esc(p[0]) + '<span class="r">' + esc(p[1]) + '</span>'; }
    return '<span class="' + cls + '"' + at + '>' + txt + '</span>';
  });
  return '<span class="h">' + out.slice(0, cut).join(' ') + '</span> <span class="h">' + out.slice(cut).join(' ') + '</span>';
}
function enHTML(s) {
  if (!s.e) return '';
  var h = esc(s.e).replace(/_([^_]+)_/g, '<i>$1</i>').replace(/⟦(\d+)⟧/g, '<sup><button type="button" data-f="$1" aria-label="' + esc(t('wn')) + '$1">$1</button></sup>');
  return '<p class="en" lang="en">' + h + (s.w === 0 ? ' <span class="own">(' + esc(T.own[1]) + ')</span>' : '') + '</p>';
}
function footHTML(f) {
  return esc(f).replace(/_([^_]+)_/g, '<i>$1</i>').replace(/\{(\d+):(\d*)\}/g, function (m, w, n) { return n ? '<a href="#/' + n + '">' + n + '</a>' : w; });
}
function stanzaHTML(s) {
  var marks = store.get('marks', {}), whole = (s.g || []).some(function (g) { return !g.p; });
  return '<section class="st' + (marks[s.n] ? ' marked' : '') + '" id="s' + s.n + '" data-n="' + s.n + '">' +
    '<div class="num"><button type="button" class="n" aria-label="' + esc(t('stanza')) + ' ' + s.n + '">' + s.n + '</button>' +
    (whole ? '<button type="button" class="whole" title="' + esc(t('whole')) + '" aria-label="' + esc(t('whole')) + '">*</button>' : '') + '</div>' +
    '<div class="v">' + s.l.map(function (_, i) { var f = s.t && s.t[i][view.face || 0]; return '<p class="l"' + (f ? ' style="--ls:' + f[0] + 'em;--fs:' + f[1] + '"' : '') + '>' + lineHTML(s, i) + '</p>'; }).join('') + '</div>' +
    '<div class="side"><aside class="sch" aria-live="polite"></aside>' + (s.p ? '<p class="para" lang="ka">' + esc(s.p) + '</p>' : '') + '</div>' + enHTML(s) + '</section>';
}
function noteHTML(w, ka, en, cite) {
  return '<div class="note"><b>' + esc(w) + '</b>' + (ka ? '<p>' + esc(ka) + '</p>' : '') + (en ? '<p lang="en">' + esc(en) + '</p>' : '') + '<cite>' + cite + '</cite></div>';
}
function gNote(s, i) { var g = s.g[i]; return noteHTML(g.w || t('whole'), g.ka, g.en, esc(t('src')) + g.pg); }
var cur = [];                         // stanzas of the open chapter
function data(el) { var n = +el.closest('.st').dataset.n; return cur.filter(function (s) { return s.n === n; })[0]; }
var narrow = window.matchMedia('(max-width:1060px)');

function closeNote(st) { $('.sch', st).innerHTML = ''; $$('.on', st).forEach(function (e) { e.classList.remove('on'); e.removeAttribute('aria-expanded'); }); }
function placeNote(st, el, html) {
  var a = $('.sch', st), line = el && el.closest('.l');
  if (narrow.matches) { if (line) line.after(a); else (el.closest('.en') || $('.v', st)).after(a); }
  else $('.side', st).prepend(a);
  a.innerHTML = html;
}
function openWord(el) {
  var st = el.closest('.st'), was = el.classList.contains('on'), s = data(el);
  if (view.all) return;
  $$('.st').forEach(function (x) { if ($('.note', x)) closeNote(x); });
  if (was) return;
  if (el.dataset.g) {
    var ids = el.dataset.g.split(',').map(Number);
    $$('[data-g]', st).forEach(function (w) { if (w.dataset.g.split(',').some(function (i) { return ids.indexOf(+i) >= 0; })) w.classList.add('on'); });
    placeNote(st, el, ids.map(function (i) { return gNote(s, i); }).join(''));
  } else {
    var k = el.dataset.x; el.classList.add('on');
    load('words').then(function () {
      var r = VT.ref[k], n = k.split('.')[0];
      placeNote(st, el, noteHTML(r[3], r[0], r[1], esc(t('seen')) + '<a href="#/' + n + '">' + n + '</a>. ' + esc(t('src')) + r[2]));
    });
  }
  el.setAttribute('aria-expanded', 'true');
}
function showAll() {
  $$('.st').forEach(function (st) {
    closeNote(st); var s = data(st);
    if (view.all && s.g) { $('.side', st).prepend($('.sch', st)); $('.sch', st).innerHTML = s.g.map(function (g, i) { return gNote(s, i); }).join(''); }
  });
}
main.addEventListener('click', function (e) {
  var el = e.target.closest('[data-g],[data-x],[data-f],.n,.whole,[data-act]'); if (!el) return;
  var st = el.closest('.st');
  if (el.dataset.g || el.dataset.x) openWord(el);
  else if (el.dataset.f) {
    var s = data(el), i = +el.dataset.f, open = el.classList.contains('on'); closeNote(st);
    if (!open) { placeNote(st, el, '<div class="note"><p lang="en">' + footHTML(s.f[i - 1]) + '</p><cite>' + esc(t('wn')) + i + '</cite></div>'); el.classList.add('on'); }
  } else if (el.classList.contains('whole')) {
    var d = data(el), has = $('.note', st); closeNote(st);
    if (!has) placeNote(st, $('.v', st), d.g.map(function (g, i) { return g.p ? '' : gNote(d, i); }).join(''));
  } else if (el.classList.contains('n')) {
    var a = $('.act', st);
    if (a) a.remove(); else {
      $$('.act').forEach(function (x) { x.remove(); });
      var div = document.createElement('div'), mk = store.get('marks', {}); div.className = 'act';
      div.innerHTML = '<button type="button" data-act="mark">' + esc(t(mk[st.dataset.n] ? 'unmark' : 'mark')) + '</button><button type="button" data-act="link">' + esc(t('link')) + '</button>';
      ($('.en', st) || $('.v', st)).after(div);
    }
  } else if (el.dataset.act === 'mark') {
    var m = store.get('marks', {}), n = st.dataset.n; if (m[n]) delete m[n]; else m[n] = Date.now();
    store.set('marks', m); st.classList.toggle('marked', !!m[n]); $('.act', st).remove();
  } else if (el.dataset.act === 'link') {
    var u = location.href.split('#')[0] + '#/' + st.dataset.n, done = function () { el.textContent = t('copied'); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(u).then(done);
    else { var ta = document.createElement('textarea'); ta.value = u; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (x) {} ta.remove(); }
  }
});
main.addEventListener('keydown', function (e) {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-g],[data-x]')) { e.preventDefault(); openWord(e.target); }
});

/* ---------- pages ---------- */
var keep = false;
function setPage(html, title) {
  main.innerHTML = html; document.title = (title ? title + ' · ' : '') + 'ვეფხისტყაოსანი';
  header.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); if (!keep) { $('#view').hidden = true; viewb.setAttribute('aria-expanded', 'false'); }
}
function headHTML(ka, en, extra) {
  return '<div class="head"><div class="band"></div><h1>' + esc(ka) + '</h1>' + (en ? '<p lang="en">' + esc(en) + '</p>' : '') + (extra || '') + '</div>';
}
function tocHTML() {
  return '<ol class="toc">' + VT.chapters.map(function (c) {
    return '<li><span>' + c.a + '</span><a href="#/' + c.a + '">' + esc(c.ka) + (c.en ? '<em lang="en">' + esc(c.en) + '</em>' : '') + '</a></li>';
  }).join('') + '</ol>';
}
function figHTML(p, link) {
  var img = '<img loading="lazy" src="img/pic/' + p.file + '" width="' + p.w + '" height="' + p.h + '" alt="' + esc(p.ka) + '">';
  return '<figure>' + (link ? '<a href="#/' + p.n + '">' + img + '</a>' : img) + '<figcaption>' + esc(p.ka) + '<br><span lang="en">' + esc(p.en) + '</span><small>' +
    esc(L ? p.artist_en : p.artist_ka) + '. <a href="' + esc(p.source) + '">' + esc(t('source')) + '</a></small></figcaption></figure>';
}
function refs(x) { return esc(x).replace(/\[(\d+)(?:([–-])(\d+))?\]/g, function (m, a, d, b) { return '<a class="ref" href="#/' + a + '">' + a + (b ? '–' + b : '') + '</a>'; }); }
function sumHTML(a) { return a && a.sum_ka ? '<details class="sum"><summary>' + esc(t('sum')) + '</summary><p>' + refs(a.sum_ka) + '</p><p lang="en">' + refs(a.sum_en) + '</p></details>' : ''; }
function anHTML(a) {
  if (!a || !a.an_ka || !a.an_ka.length) return '';
  var P = function (l) { return function (x) { return '<p' + l + '>' + refs(x) + '</p>'; }; };
  return '<section class="ana"><h2>' + esc(T.an[0]) + '</h2>' + a.an_ka.map(P('')).join('') + '<div class="aen">' + (a.an_en || []).map(P(' lang="en"')).join('') + '</div>' +
    (a.src && a.src.length ? '<h3>' + esc(t('srcs')) + '</h3><ul>' + a.src.map(function (x) { return '<li><a href="' + esc(x.u) + '">' + esc(x.t) + '</a></li>'; }).join('') + '</ul>' : '') + '</section>';
}
var pages = {};
pages.title = function () {
  var at = store.get('at', 0), pic = VT.cover;
  setPage('<div class="title"><i class="t"></i><i class="b"></i><i class="lt"></i><i class="rt"></i><h1>ვეფხის ტყაოსანი</h1><p class="by">შოთა რუსთაველი</p>' +
    '<p>ქართული ტექსტი თეიმურაზ ბაგრატიონის განმარტებებითა და ინგლისური თარგმანით</p><p lang="en">The Knight in the Panther’s Skin, in Georgian and English, with the notes of Teimuraz Bagrationi</p>' +
    '<div class="go"><a href="#/1">' + esc(t('begin')) + '</a>' + (at > 1 ? '<a href="#/' + at + '">' + esc(t('resume')) + at + '</a>' : '') + '</div></div>' +
    (pic ? figHTML(pic) : '') + '<div class="head"><h2>' + esc(t('contents')) + '</h2></div>' + tocHTML());
};
pages.contents = function () { setPage(headHTML('სარჩევი', 'Contents') + tocHTML(), t('contents')); };
pages.read = function (n) {
  var c = chOf(n);
  if (!c) return setPage('<div class="plain"><p>' + esc(t('missing')) + '</p></div>');
  return chapter(c.k).then(function (st) {
    if (!cur.length || cur[0].n !== c.a || !$('.st')) {
      cur = st;
      var P = VT.chapters[c.k - 1], N = VT.chapters[c.k + 1], pic = {};
      VT.pics.forEach(function (p) { (pic[p.n] = pic[p.n] || []).push(p); });
      setPage(headHTML(c.ka, c.en, c.at[0] ? '<p>' + esc(c.at[0]) + '</p>' : '') + sumHTML(VT.an[c.k]) +
        st.map(function (s) { return stanzaHTML(s) + (pic[s.n] || []).map(function (p) { return figHTML(p); }).join(''); }).join('') +
        anHTML(VT.an[c.k]) + '<div class="clouds"></div><div class="turn">' + (P ? '<a href="#/' + P.a + '"><span>' + esc(t('prev')) + '</span><b>' + esc(P.ka) + '</b></a>' : '') +
        (N ? '<a href="#/' + N.a + '"><span>' + esc(t('next')) + '</span><b>' + esc(N.ka) + '</b></a>' : '') + '</div>', c.ka);
      if (view.all) showAll();
    }
    if (n === c.a) window.scrollTo(0, 0); else $('#s' + n).scrollIntoView();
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
  if (q) run(); else inp.focus();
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
    var by = {}; VT.gloss.forEach(function (g) { var c = g[0][0]; (by[c] = by[c] || []).push(g); });
    var abc = Object.keys(by).sort(); letter = letter ? decodeURIComponent(letter) : abc[0];
    var pre = L ? 'Teimuraz Bagrationi explained these words of the poem in the first half of the 19th century. The number leads to the stanza.' : 'პოემის ეს სიტყვები თეიმურაზ ბაგრატიონმა განმარტა XIX საუკუნის პირველ ნახევარში. ნომერი სტროფზე გადაგიყვანთ.';
    setPage(headHTML('ლექსიკონი', 'Glossary') + '<div class="plain"><p>' + esc(pre) + '</p><div class="abc">' + abc.map(function (c) { return '<button type="button" aria-pressed="' + (c === letter) + '">' + c + '</button>'; }).join('') + '</div><dl class="gl">' +
      (by[letter] || []).map(function (g) { return '<dt>' + esc(g[0]) + ' <small><a href="#/' + g[1] + '">' + g[1] + '</a></small></dt><dd>' + esc(g[2]) + '<span lang="en">' + esc(g[3]) + '</span></dd>'; }).join('') + '</dl></div>', t('words'));
    $('.abc').addEventListener('click', function (e) { if (e.target.matches('button')) location.hash = '#/words/' + encodeURIComponent(e.target.textContent); });
  });
};
pages.pictures = function () {
  setPage(headHTML('სურათები', 'Pictures') + '<div class="gal">' + VT.pics.slice().sort(function (a, b) { return a.n - b.n; }).map(function (p) { return figHTML(p, true); }).join('') + '</div>', t('pictures'));
};
pages.people = function (id) { setPage(headHTML('მოქმედი პირნი', 'The people of the poem') + VT.peopleHTML(L, esc, t), t('people')); if (id && $('#p-' + id)) $('#p-' + id).scrollIntoView(); };
pages.roads = function (who) { setPage(headHTML('გზები', 'Journeys') + VT.roadsHTML(who || 'avtandil', L, esc, t), t('roads')); };
pages.about = function () { setPage(headHTML('გამოცემის შესახებ', 'About this edition') + '<div class="plain">' + VT.aboutHTML + '</div>', t('about')); };

function fail() { main.innerHTML = '<div class="plain"><p>' + esc(t('fail')) + '</p></div>'; }
function route() {
  var h = location.hash.replace(/^#\/?/, ''), p = h.split('/'), r;
  $$('nav a').forEach(function (a) { if (a.getAttribute('href') === '#/' + p[0]) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (h === 'main') return;
  if (!/^\d+$/.test(p[0])) cur = [];
  if (!h) r = pages.title(); else if (/^\d+$/.test(p[0])) r = pages.read(+p[0]);
  else if (pages[p[0]] && p[0] !== 'read' && p[0] !== 'title') r = pages[p[0]](p[1]); else r = setPage('<div class="plain"><p>' + esc(t('missing')) + '</p></div>');
  if (!/^\d+$/.test(p[0]) && !p[1]) window.scrollTo(0, 0);
  if (r && r.catch) r.catch(function (e) { if (window.console) console.error(e); fail(); });
}
window.addEventListener('hashchange', route);

/* remember the place */
var tick;
window.addEventListener('scroll', function () {
  if (tick || !cur.length) return;
  tick = setTimeout(function () { tick = 0; var a = $$('.st').filter(function (x) { return x.getBoundingClientRect().bottom > 90; })[0]; if (a) store.set('at', +a.dataset.n); }, 400);
}, { passive: true });
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') { $$('.st').forEach(function (s) { if (!view.all && $('.note', s)) closeNote(s); }); $('#view').hidden = true; viewb.setAttribute('aria-expanded', 'false'); }
  if (e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA/.test(e.target.tagName) || !cur.length) return;
  var k = chOf(cur[0].n).k, c = e.key === 'ArrowRight' ? VT.chapters[k + 1] : e.key === 'ArrowLeft' ? VT.chapters[k - 1] : null;
  if (c) location.hash = '#/' + c.a;
});

/* ---------- header and view settings ---------- */
var header = $('header'), menu = $('.menu'), viewb = $('#viewb');
menu.addEventListener('click', function () { menu.setAttribute('aria-expanded', header.classList.toggle('open')); });
viewb.addEventListener('click', function () { var v = $('#view'); v.hidden = !v.hidden; viewb.setAttribute('aria-expanded', !v.hidden); });
function apply() {
  root.style.setProperty('--size', view.size); root.classList.toggle('night', !!view.night); root.classList.toggle('noen', !view.en); root.classList.toggle('rh', !!view.rh); root.classList.toggle('nopara', !view.para); root.dataset.face = view.face || 0;
  L = view.ui === 'en' ? 1 : 0; root.lang = L ? 'en' : 'ka'; $$('[data-t]').forEach(function (e) { e.textContent = t(e.dataset.t); });
  var tog = function (k, l) { return '<div class="row"><span>' + esc(t(l)) + '</span><button type="button" data-v="' + k + '" aria-pressed="' + !!view[k] + '" aria-label="' + esc(t(l)) + '">' + esc(t(view[k] ? 'on' : 'off')) + '</button></div>'; };
  $('#view').innerHTML = '<div class="row step"><span>' + esc(t('size')) + '</span><span><button type="button" data-v="-" aria-label="−">−</button><button type="button" data-v="+" aria-label="+">+</button></span></div>' +
    tog('para', 'para') + tog('en', 'showen') + tog('all', 'allnotes') + tog('rh', 'rh') + tog('night', 'night') + '<div class="row"><span>' + esc(t('face')) + '</span><button type="button" data-v="face">' + ['წიგნური', 'ხელნაწერი', 'სადა'][view.face || 0] + '</button></div>' +
    '<div class="row"><span>' + esc(t('ui')) + '</span><button type="button" data-v="ui">' + (L ? 'ქართული' : '<span lang="en">English</span>') + '</button></div>';
  store.set('view', view);
}
$('#view').addEventListener('click', function (e) {
  var b = e.target.closest('[data-v]'); if (!b) return; var k = b.dataset.v;
  if (k === '+' || k === '-') view.size = Math.min(1.6, Math.max(.8, Math.round((view.size + (k === '+' ? .1 : -.1)) * 10) / 10));
  else if (k === 'face') view.face = ((view.face || 0) + 1) % 3;
  else if (k === 'ui') { view.ui = L ? 'ka' : 'en'; }
  else view[k] = !view[k];
  apply();
  if (k === 'all') showAll();
  if (k === 'ui' || k === 'face') { keep = true; setTimeout(function () { keep = false; }, 800); var y = window.scrollY, was = cur.length && store.get('at', 1); cur = []; main.innerHTML = ''; if (was) { pages.read(was); } else route(); window.scrollTo(0, y); }
  var f = $('#view [data-v="' + k + '"]'); $('#view').hidden = false; viewb.setAttribute('aria-expanded', 'true'); if (f) f.focus();
});
apply();
window.VTstart = route;
})();
