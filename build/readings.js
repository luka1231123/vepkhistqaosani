// node build/readings.js [last chapter, inclusive]. Reads built chapters only.
'use strict';
const {readFileSync, writeFileSync} = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
process.chdir(path.join(__dirname, '..'));
const all = [];
global.VT = {add(k,rows) {rows.forEach(s => all.push({...s,k}));}};
require('../site/data/meta.js');
require('../site/techniques.js');
require('../site/imagery.js');
for (const c of VT.chapters) require('../site/data/ch'+String(c.k).padStart(2,'0')+'.js');
const notes = readFileSync('work/text/close_reading.tsv','utf8').trim().split(/\r?\n/).filter(x=>x && !x.startsWith('#'));
const through = Number(process.argv[2] || notes.filter(x=>x.startsWith('@')).at(-1).slice(1));
assert(VT.chapters[through] && through >= 2);
const rows=[], images=[], triples=new Map(), pairs=new Map(), lines=[];
const letters = x => Array.from(x.matchAll(/[ა-ჶ]+/g), m=>({word:m[0],pos:m.index}));
const group = (map,key,item) => {if(!map.has(key)) map.set(key,[]); map.get(key).push(item);};
const vowel = /[აეიოუ]/;
const slice = (line,tokens,i,j) => line.slice(tokens[i].pos,tokens[j].pos+tokens[j].word.length);
for (const s of all) {
  assert(s.n === lines.length+1);
  lines.push(s.l.map((text,i)=>{
    const tokens=letters(text);
    const keys=Object.keys(VT.motifs).filter(key=>VT.imageWords(text,key).length);
    const loc=[s.n,i+1];
    if(keys.length) images.push([...loc, text, keys]);
    for(let a=0;a<keys.length;a++) for(const b of keys.slice(a+1)) group(pairs, keys[a]+' '+b, loc);
    for(let a=0;a<=tokens.length-3;a++) {
      const phrase=tokens.slice(a,a+3).map(t=>t.word).join(' ');
      group(triples, phrase, [...loc,a]);
    }
    return {tokens,text,keys};
  }));
}
const counts = new Map();
function add(s,line,key,phrase,kind,info,...refs) {
  const id = s.n+'.'+line+' '+key;
  assert(VT.devices[key], id);
  assert(phrase && s.l[line-1]?.split(phrase).length===2, 'Check phrase '+id+' '+phrase);
  assert(!counts.get(s.n)?.includes(key), 'Duplicate '+id);
  if(!counts.has(s.n))counts.set(s.n,[]);
  counts.get(s.n).push(key);
  rows.push([s.n,line,key,phrase,kind,info,...refs]);
}
// Manually selected sources use the exact lemma, never a moving word index.
for(const note of notes) {
  if(note.startsWith('@')) continue;
  const [where,key,ka,en,...refs]=note.split('\t');
  const [n,anchor]=where.split(/[.:]/), s=all[+n-1];
  assert(s && s.k>=2,where);
  if(s.k>through) continue;
  if(where.includes(':')) {
    const matches=(s.commentary?.bagrationi||[]).map(i=>s.g[i]).filter(g=>g.w===anchor);
    assert(matches.length===1 && matches[0].en, where);
    const g=matches[0], line=g.p ? g.p[0]+1 : +ka;
    const text=s.l[line-1];
    const phrase=anchor && text.split(anchor).length===2 ? anchor : text;
    add(s,line,key,phrase,'source',null,'b:'+anchor);
  }else if(ka==='study'){
    assert(s.commentary?.study,where);
    add(s,+anchor,key,s.l[anchor-1],'source',null,'study');
  }else{
    assert(ka && en,where);
    add(s,+anchor,key,s.l[anchor-1],'editor',[ka,en],...refs);
  }
}
for (const s of all.filter(x=>x.k>=2 && x.k<=through)) {
  const n=s.n, choices=[];
  const offer=(weight,i,key,phrase,info) => {
    if(!counts.get(n)?.includes(key) && s.l[i].split(phrase).length===2)
      choices.push({weight,i,key,phrase,info});
  };
  const verses=lines[n-1];
  for(const [i,{tokens:ts,text,keys}] of verses.entries()){
    const words=ts.map(t=>t.word), start=new Map(), repeats=new Map();
    for(const [a,x] of words.entries()){
      if(x.length>=3 && !vowel.test(x[0])) group(start,x[0],a);
      if(x.length>=3 || ['არ','ან','ნუ','რა','მე','ვინ'].includes(x))group(repeats,x,a);
      if(a+3>words.length) continue;
      const triple=words.slice(a,a+3).join(' ');
      for(const [other,j,b] of triples.get(triple)){
        if(other===n || triple.length<13)continue;
        const parallel=lines[other-1][j-1];
        let size=3;
        while(a+size<ts.length && words[a+size]===parallel.tokens[b+size]?.word)size++;
        const phrase=slice(text,ts,a,a+size-1);
        offer(38+size*4+Math.min(phrase.length,38)/5,i,'echo',phrase,
          [other,j,parallel.text,slice(parallel.text,parallel.tokens,b,b+size-1)]);
      }
    }
    for(const [word,at] of repeats){
      if(at.length<2 || (word.length<3 && at.length<3))continue;
      offer(52+at.length*4+word.length,i,'repetition',slice(text,ts,at[0],at.at(-1)),[word,at]);
    }
    for(const [letter,at] of start){
      if(new Set(at.map(a=>words[a])).size<3)continue;
      const span=at.at(-1)-at[0]+1;
      if(at.length===3 && span>5)continue;
      offer(18+at.length*4-span,i,'sound',slice(text,ts,at[0],at.at(-1)),[letter,at]);
    }
    if(keys.length>=2){
      // Compare recurrences of the same pair, even across distant chapters.
      for(let a=0;a<keys.length;a++)for (const b of keys.slice(a+1)) {
        const pair=[keys[a],b], parallels=pairs.get(pair.join(' ')).filter(x=>x[0]!==n);
        if(!parallels.length)continue;
        const [other,j]=parallels.find(x=>x[0]>n)||parallels[0];
        offer(78+keys.length,i,'motif',text,[pair,other,j,all[other-1].l[j-1]]);
      }
    }
    if(i && words[0]?.length>=3 && words[0]===verses[i-1].tokens[0].word){
      offer(70,i,'repetition',text,[words[0],[],verses[i-1].text]);
    }
  }
  if(s.r>=6) {
    const ends=s.l.map(x=>x.split(' ').at(-1).replace(/[^ა-ჶ]/g,''));
    const r=ends[0].slice(-s.r);
    if(ends.every(x=>x.endsWith(r)) && new Set(ends).size>=3)
      offer(62,0,'rhyme',s.l[0].split(' ').at(-1),[r,ends]);
  }
  // Prefer a strong parallel or conspicuous repetition to a weaker sound
  // pattern. Avoid covering an already well annotated stanza with controls.
  for(const c of choices.sort((a,b)=>b.weight-a.weight)){
    const have=counts.get(n)||[];
    if(have.length>=2 || (have.length && c.weight<30) || have.includes(c.key))continue;
    const link=s.commentary?.language?.line===c.i+1?['language']:[];
    add(s,c.i+1,c.key,c.phrase,'pattern',c.info,...link);
  }
}
rows.sort((a,b)=>a[0]-b[0]);
for(const c of VT.chapters.slice(2,through+1))assert(rows.some(r=>r[0]>=c.a&&r[0]<=c.b),'Chapter '+c.k);
const out='// Generated by build/readings.js through chapter '+through+'\nVT.addReadings([\n'+rows.map(r=>JSON.stringify(r)).join(',\n')+'\n]);\n';
writeFileSync('site/data/readings.js',out);
writeFileSync('site/data/images.js','// Generated from the complete poem by build/readings.js\nVT.images=[\n'+images.map(r=>JSON.stringify(r)).join(',\n')+'\n];\n');
console.log('Through',through,'+',rows.length,'on',counts.size,'stanzas.',images.length,'image lines');
console.log(Object.fromEntries([...new Set(rows.map(r=>r[2]))].map(key=>[key,rows.filter(r=>r[2]===key).length])));
