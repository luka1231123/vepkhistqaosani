/* People, journeys and the About page. Built from build/extra.src.js + work/*.json */
(function () {
'use strict';
var LAND = { arabia: ['არაბეთი', 'Arabia'], india: ['ინდოეთი', 'India'], khataeti: ['ხატაეთი', 'Khataeti'], khvarazm: ['ხვარაზმი', 'Khvarazm'], mulghazanzar: ['მულღაზანზარი', 'Mulghazanzar'], gulansharo: ['გულანშარო', 'Gulansharo'], kajeti: ['ქაჯეთი', 'Kajeti'] };
var REST = ['სხვანი', 'Others'];
function person(id) { return VT.people.filter(function (p) { return p.id === id; })[0]; }

/* ---------- who is who ---------- */
var AT = { sograt: [70, 60, 48], rostevan: [250, 60, 58], tinatin: [80, 225, 58], avtandil: [330, 225, 66], shermadin: [230, 390, 56], pridon: [470, 390, 100], tariel: [610, 225, 56], saridan: [540, 60, 50], nestan: [900, 225, 96], parsadan: [790, 60, 56], india_queen: [985, 60, 78], davar: [1080, 390, 42], asmat: [740, 390, 40], patman: [905, 390, 44] };
var TIE = [['rostevan', 'tinatin', 'მამა', 'father'], ['tinatin', 'avtandil', 'მიჯნურნი', 'in love', 1], ['avtandil', 'tariel', 'ძმადნაფიცნი', 'sworn brothers', 2], ['avtandil', 'pridon', '', '', 2], ['tariel', 'pridon', '', '', 2], ['tariel', 'nestan', 'მიჯნურნი', 'in love', 1],
  ['saridan', 'tariel', 'მამა', 'father'], ['parsadan', 'nestan', 'მშობლები', 'parents'], ['india_queen', 'nestan', '', ''], ['asmat', 'nestan', 'მოახლე', 'attendant'], ['asmat', 'tariel', 'დობილი', 'like a sister'], ['shermadin', 'avtandil', 'ერთგული ყმა', 'loyal vassal'], ['sograt', 'rostevan', 'ვაზირი', 'vizier'], ['davar', 'nestan', 'მამიდა', 'aunt'], ['patman', 'nestan', 'შემწე', 'helper']];
function chart(L, esc) {
  var o = '<svg viewBox="0 0 1130 430" role="img" aria-label="' + (L ? 'Chart of the main people and their ties' : 'მთავარი პირნი და მათი კავშირები') + '">';
  TIE.forEach(function (e) {
    var a = AT[e[0]], b = AT[e[1]]; if (!a || !b || !person(e[0]) || !person(e[1])) return;
    var hor = a[1] === b[1], x1 = a[0], y1 = a[1], x2 = b[0], y2 = b[1];
    if (hor) { var w = x2 > x1 ? 1 : -1; x1 += w * a[2]; x2 -= w * b[2]; } else { var v = y2 > y1 ? 1 : -1; y1 += v * (v > 0 ? 34 : 24); y2 -= v * (v > 0 ? 24 : 34); }
    var c = e[4] === 1 ? 'var(--red)' : e[4] === 2 ? 'var(--gold-d)' : 'var(--ink-2)', sw = e[4] ? 2.4 : 1.1;
    if (e[4] === 1) o += '<path d="M' + x1 + ' ' + (y1 - 3) + 'H' + x2 + 'M' + x1 + ' ' + (y1 + 3) + 'H' + x2 + '" stroke="' + c + '" stroke-width="1.5" fill="none"/>';
    else o += '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" stroke="' + c + '" stroke-width="' + sw + '" fill="none"/>';
    if (e[2]) { var mx = (x1 + x2) / 2, my = (y1 + y2) / 2; o += hor ? '<text x="' + mx + '" y="' + (my - 9) + '" font-size="15" text-anchor="middle">' + esc(e[2 + L]) + '</text>' : '<text x="' + (mx + 8) + '" y="' + (my + 4) + '" font-size="15" style="paint-order:stroke;stroke:var(--paper);stroke-width:5px">' + esc(e[2 + L]) + '</text>'; }
  });
  Object.keys(AT).forEach(function (id) {
    var p = person(id); if (!p) return; var big = /^(tariel|avtandil|nestan|tinatin|pridon)$/.test(id);
    o += '<a href="#/people/' + id + '"><text x="' + AT[id][0] + '" y="' + (AT[id][1] + 2) + '" text-anchor="middle" style="font-family:Gorda,Algeti,serif' + (big ? ';fill:var(--red)' : '') + '" font-size="' + (big ? 26 : 21) + '">' + esc(p.ka) + '</text><text class="en" x="' + AT[id][0] + '" y="' + (AT[id][1] + 25) + '" text-anchor="middle" font-size="15">' + esc(p.en) + '</text></a>';
  });
  return '<div class="chart">' + o + '</svg></div>';
}
VT.peopleHTML = function (L, esc, t) {
  var lands = Object.keys(LAND).concat(''), h = chart(L, esc);
  lands.forEach(function (l) {
    var ps = VT.people.filter(function (p) { return l ? p.land === l : !LAND[p.land]; }); if (!ps.length) return;
    var name = LAND[l] || REST;
    h += '<section class="land"><h2>' + esc(name[0]) + ' <span lang="en" style="font:italic 1.05rem Caslon,serif">' + esc(name[1]) + '</span></h2>' + ps.map(function (p) {
      var rel = (p.rel || []).map(function (r) { var q = person(r.to); return q ? esc(r[L ? 'en' : 'ka']) + ': <a href="#/people/' + q.id + '">' + esc(q[L ? 'en' : 'ka']) + '</a>' : ''; }).filter(Boolean).join('; ');
      return '<div class="who" id="p-' + p.id + '"><h3>' + esc(p.ka) + '<span lang="en">' + esc(p.en) + '</span></h3><div><p>' + esc(p.role_ka) + '</p><p lang="en">' + esc(p.role_en) + '</p>' + (rel ? '<p><small>' + rel + '</small></p>' : '') +
        '<small>' + esc(t('first')) + '<a href="#/' + p.first + '">' + p.first + '</a>' + ((p.key || []).filter(function (n) { return n !== p.first; }).length ? ' · ' + (L ? 'see also ' : 'იხ. აგრეთვე ') + p.key.filter(function (n) { return n !== p.first; }).map(function (n) { return '<a href="#/' + n + '">' + n + '</a>'; }).join(', ') : '') + '</small></div></div>';
    }).join('') + '</section>';
  });
  return h;
};

/* ---------- journeys ---------- */
var XY = /*XY*/{};
var SHORT = { border: ['ავთანდილის ქალაქი', 'Avtandil’s city'], egypt: ['ეგვიპტე', 'Egypt'], cousins: ['ბიძაშვილთა ქალაქი', 'The cousins’ city'], cave: ['ქვაბი', 'The cave'], kajeti: ['ქაჯეთი', 'Kajeti'] };
var KIND = /*KIND*/{};
function castle(x, y, c) { return '<g transform="translate(' + x + ' ' + y + ')" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"><path d="M-21 0V-17h6v-5h4v5h4V-31l7-9 7 9V-17h4v-5h4v5h6V0Z" fill="' + c + '"/><path d="M-5 0V-8a5 5 0 0 1 10 0V0Z" fill="var(--paper)"/><path d="M-7 -31H7M0 -40V-49l9 3-9 3" fill="none"/></g>'; }
function cave(x, y) { return '<g transform="translate(' + x + ' ' + y + ')" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"><path d="M-34 0L-26 -19L-17 -23L-9 -38L3 -33L12 -41L24 -22L30 -17L36 0Z" fill="#8a8272"/><path d="M-11 0C-13 -21 13 -23 12 0Z" fill="var(--ink)"/><path d="M-26 -19L-20 -9M3 -33L-2 -26M24 -22L19 -12" fill="none"/></g>'; }
function crag(x, y) { return '<g transform="translate(' + x + ' ' + (y - 22) + ')"><path d="M-36 24L-25 -1L-16 4L0 -4L15 3L25 -2L37 24Z" fill="#8a8272" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round" transform="translate(0 0)"/></g>' + castle(x, y - 23, '#5b5148'); }
function ship(x, y) { return '<g transform="translate(' + x + ' ' + y + ')" stroke="var(--ink)" stroke-width="1.2" stroke-linejoin="round"><path d="M-20 -7Q0 3 21 -9L15 4Q0 9 -14 4Z" fill="#b5622d"/><path d="M0 0V-31M0 -30Q15 -22 13 -8L0 -6Z" fill="var(--paper)"/></g>'; }
var COL = { avtandil: '#a5271e', tariel: '#2f6b46', nestan: '#7a3f86', three: '#b5622d' };
var WHO = { avtandil: ['ავთანდილი', 'Avtandil'], tariel: ['ტარიელი', 'Tariel'], nestan: ['ნესტან-დარეჯანი', 'Nestan-Darejan'], three: ['სამივე ერთად', 'The three together'] };
VT.roadsHTML = function (who, L, esc, t) {
  if (!WHO[who]) who = 'avtandil';
  var P = VT.places.places, legs = VT.places.legs.filter(function (l) { return l.who === who && XY[l.from] && XY[l.to]; });
  var o = '<svg viewBox="0 0 960 600" role="img" aria-label="' + (L ? 'Schematic map of the journeys' : 'მოგზაურობათა სქემატური რუკა') + '"><rect x="1" y="1" width="958" height="598" fill="var(--paper-2)" stroke="var(--rule)"/>';
  o += '<path d="M430 2C420 60 470 90 452 140C440 180 482 196 474 232C468 268 520 280 540 318C560 356 612 372 660 356C706 342 700 300 724 268C742 240 716 206 736 172C752 142 800 130 806 84C810 50 796 24 800 2Z" fill="#6d8fae" stroke="var(--ink)" stroke-width="1.5"/>';
  for (var i = 0; i < 26; i++) { var wx = 492 + (i * 67) % 250, wy = 34 + (i * 41) % 290; if (wx < 476 + wy * .22 || wx > 770 - wy * .28 || wy > 318) continue; o += '<path d="M' + wx + ' ' + wy + 'q5 -5 10 0t10 0t10 0" fill="none" stroke="var(--paper)" stroke-width="1.1" opacity=".75"/>'; }
  o += ship(610, 196) + '<text x="610" y="' + 250 + '" text-anchor="middle" font-size="17" style="font-family:Gorda;fill:#1b2f49">ზღვა</text>';
  [[330, 470], [362, 486], [520, 520], [120, 180], [150, 196], [890, 470]].forEach(function (m) { o += '<path d="M' + (m[0] - 20) + ' ' + m[1] + 'L' + m[0] + ' ' + (m[1] - 25) + 'L' + (m[0] + 21) + ' ' + m[1] + 'M' + m[0] + ' ' + (m[1] - 25) + 'L' + (m[0] + 4) + ' ' + (m[1] - 9) + '" fill="none" stroke="var(--ink-2)" stroke-width="1.2"/>'; });
  var seen = {}, dots = '';
  legs.forEach(function (l, i) {
    var pts = [l.from].concat(l.via || [], l.to).filter(function (p) { return XY[p]; });
    for (var j = 1; j < pts.length; j++) {
      var a = XY[pts[j - 1]], b = XY[pts[j]], k = [pts[j - 1], pts[j]].sort().join(), n = seen[k] = (seen[k] || 0) + 1, dx = b[0] - a[0], dy = b[1] - a[1], d = Math.sqrt(dx * dx + dy * dy) || 1, s = pts[j - 1] < pts[j] ? 1 : -1, off = s * (n % 2 ? 1 : -1) * (16 + 17 * Math.floor(n / 2) + (n > 1 ? 6 : 0));
      var ax = a[0] + dx / d * 16, ay = a[1] + 6 + dy / d * 12, bx = b[0] - dx / d * 24, by = b[1] + 6 - dy / d * 16, cx = (a[0] + b[0]) / 2 - dy / d * off * 2, cy = (a[1] + b[1]) / 2 + dx / d * off * 2 + 6;
      o += '<path d="M' + ax + ' ' + ay + 'Q' + cx + ' ' + cy + ' ' + bx + ' ' + by + '" fill="none" stroke="' + COL[who] + '" stroke-width="2.4"' + (l.told ? ' stroke-dasharray="7 5"' : '') + ' marker-end="url(#ar)"/>';
      if (j === Math.ceil((pts.length - 1) / 2)) { var q = [.42, .58, .3, .7][i % 4], z = 1 - q, mx = z * z * ax + 2 * z * q * cx + q * q * bx, my = z * z * ay + 2 * z * q * cy + q * q * by; dots += '<a href="#/' + l.stanzas[0] + '"><circle cx="' + mx + '" cy="' + my + '" r="11" fill="var(--paper)" stroke="' + COL[who] + '" stroke-width="1.6"/><text x="' + mx + '" y="' + (my + 4.5) + '" text-anchor="middle" font-size="13" style="font-family:Caslon">' + (i + 1) + '</text></a>'; }
    }
  });
  P.forEach(function (p) {
    var c = XY[p.id]; if (!c || p.kind === 'sea') return; var k = KIND[p.id] || p.kind;
    o += k === 'cave' ? cave(c[0], c[1]) : k === 'fortress' ? crag(c[0], c[1]) : k === 'small' ? '<circle cx="' + c[0] + '" cy="' + (c[1] - 5) + '" r="4.5" fill="var(--ink)"/>' : castle(c[0], c[1], { arabia: '#b5622d', india: '#2f6b46', gulansharo: '#34527b', mulghazanzar: '#c29a4c', khataeti: '#8d4a5a' }[p.id] || '#9a927f');
    var ly = c[1] + 21; o += '<text x="' + c[0] + '" y="' + ly + '" text-anchor="middle" font-size="18" style="font-family:Gorda;paint-order:stroke;stroke:var(--paper-2);stroke-width:4px">' + esc(SHORT[p.id] ? SHORT[p.id][0] : p.ka) + '</text><text class="en" x="' + c[0] + '" y="' + (ly + 18) + '" text-anchor="middle" font-size="12.5" style="paint-order:stroke;stroke:var(--paper-2);stroke-width:3px">' + esc(SHORT[p.id] ? SHORT[p.id][1] : p.en) + '</text>';
  });
  o += dots + '<defs><marker id="ar" viewBox="0 0 8 8" refX="5" refY="4" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0 0L8 4L0 8Z" fill="' + COL[who] + '"/></marker></defs></svg>';
  return '<p style="text-align:center;margin-top:-1.6rem">' + (L ? 'This map is schematic. The poem names these lands but does not say exactly where they lie.' : 'რუკა სქემატურია: პოემა ამ ქვეყნებს ასახელებს, მაგრამ მათ ზუსტ ადგილს არ გვეუბნება.') + '</p>' +
    '<div class="trav" role="group">' + Object.keys(WHO).filter(function (w) { return VT.places.legs.some(function (l) { return l.who === w; }); }).map(function (w) { return '<a href="#/roads/' + w + '"' + (w === who ? ' aria-current="true"' : '') + ' style="--c:' + COL[w] + '">' + esc(WHO[w][L]) + '</a>'; }).join('') + '</div><div class="chart">' + o + '</div>' +
    '<ol class="legs">' + legs.map(function (l, i) { return '<li><b>' + (i + 1) + '</b><span>' + esc(l.ka) + (l.told ? ' <small>(' + esc(t('told')) + ')</small>' : '') + ' <small><a href="#/' + l.stanzas[0] + '">' + l.stanzas[0] + '–' + l.stanzas[1] + '</a></small><br><span lang="en">' + esc(l.en) + '</span></span></li>'; }).join('') + '</ol>' +
    '<section class="land"><h2>' + (L ? 'The places' : 'ადგილები') + '</h2>' + P.map(function (p) { return '<div class="who"><h3>' + esc(p.ka) + '<span lang="en">' + esc(p.en) + '</span></h3><div><p>' + esc(p.about_ka) + '</p><p lang="en">' + esc(p.about_en) + '</p><small>' + esc(t('first')) + '<a href="#/' + p.first + '">' + p.first + '</a></small></div></div>'; }).join('') + '</section>';
};
VT.aboutHTML = /*ABOUT*/'';
VT.cover = /*COVER*/null;
VTstart();
})();
