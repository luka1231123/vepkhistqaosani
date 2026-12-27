"""Builds site/data/*.js from the checked sources in work/. Run from work/:  python3 ../build/20_site.py"""
import json,re,os,glob,collections,csv
W='.'; OUT='../site/data'; os.makedirs(OUT,exist_ok=True)
J=lambda f,d=None: json.load(open(f)) if os.path.exists(f) else d
C=J('ka_final.json'); Q=J('en_q.json'); A={int(k):v for k,v in J('align_final.json').items()}
S={s['n']:s for c in C for s in c['s']}
fx=J('pair_fixes.json',{})
for k,v in fx.get('pairs',{}).items(): A[int(k)]=v
for t in fx.get('text',[]):
    l=S[t['n']]['l']; i=t['line']-1
    if t['wrong'] in l[i]: l[i]=l[i].replace(t['wrong'],t['right'],1)
    else: print('text fix not applied',t)
l=S[190]['l']; l[2]=l[2].replace('„ვაითუ','„ვა თუ')
# Wardrop's nine "a" quatrains (189a, 190a ...) stood at the end of their neighbours
for w,n in {189:195,190:198,218:227,248:258,253:264,947:977,1021:1052,1252:1284,1278:1311}.items():
    q=Q[str(w)]; m=re.search(r'\s*\b%d\s*\(?_a_\)?\.?\s*'%w,q['t']); assert m and not A[n],(w,n)
    a,b=q['t'][:m.start()],q['t'][m.end():]; ks=[int(x) for x in re.findall('⟦(\\d+)⟧',b)]; f=q['f']
    Q[f'{w}a']={'t':re.sub('⟦(\\d+)⟧',lambda x:'⟦%d⟧'%(ks.index(int(x.group(1)))+1),b),'f':[f[k-1] for k in ks]}
    q['t']=a; q['f']=[f[int(x)-1] for x in re.findall('⟦(\\d+)⟧',a)]; q['t']=re.sub('⟦(\\d+)⟧',lambda x,c=iter(range(1,99)):'⟦%d⟧'%next(c),a)
    A[n]=f'{w}a'
u=[v for v in A.values() if v]; assert len(u)==len(set(u)),[x for x,c in collections.Counter(u).items() if c>1]
NEW={int(a):b for a,b in (l.rstrip('\n').split('|',1) for l in open('text/en_new.txt') if '|' in l)}
inv={v:k for k,v in A.items() if v}
geo=lambda w:re.sub(r'[^ა-ჰ]','',w)
def curl(t):
    t=re.sub(r'(^|[\s(\[—_“‘])"',r'\1“',t); t=t.replace('"','”')
    t=re.sub(r"(^|[\s(\[—_“])'(?=\w)",r'\1‘',t); return t.replace("'",'’')
# ---------- notes -------------------------------------------------------------
notes=collections.defaultdict(list); st=collections.Counter(); seen=set()
def locate(n,word,line):
    want=[geo(x) for x in word.split() if geo(x)]
    if not want: return None
    order=([line-1] if 1<=line<=4 else [])+[i for i in range(4) if i!=line-1]
    for li in order:
        ws=[geo(x) for x in S[n]['l'][li].split()]
        idx=[i for i,x in enumerate(ws) if x]
        for a in range(len(ws)):
            j=a;k=0
            while j<len(ws) and k<len(want):
                if not ws[j]: j+=1; continue
                if ws[j]!=want[k]: break
                j+=1;k+=1
            if k==len(want): return li,a,j-1
        if len(want)==1:
            for a,x in enumerate(ws):
                if len(want[0])>3 and want[0] in x: return li,a,a
    return None
# One source id can cover several words or lines. Publish only the passages
# selected for the reader, keeping their transcriptions in notes/out_*.jsonl.
selected={}
with open('text/bagrationi.tsv',encoding='utf-8') as source:
    for row in csv.DictReader(source,delimiter='\t'):
        ref=(int(row['id']),int(row['stanza']),int(row['line']),row['word'])
        modern=row['modern'].strip()
        if not modern or ref in selected:
            raise ValueError(f'Empty or duplicate Bagrationi note: {ref}')
        selected[ref]=modern
for f in sorted(glob.glob('notes/out_*.jsonl')):
    for ln in open(f):
        if not ln.strip(): continue
        x=json.loads(ln)
        if x.get('drop') or not x.get('ka') or x['id'] in (1614,): st['dropped']+=1; continue
        ref=(x['id'],x['n'],x['line'],x['word'])
        if ref not in selected: st['omitted']+=1; continue
        if x['n']==1569: x['word']=x['word'].replace('მოველად','მთოველად')
        ka=re.sub(r'\s+',' ',x['ka']).strip(); en=curl(re.sub(r'\s+',' ',x.get('en','')).strip())
        key=(x['n'],x.get('word',''),ka)
        if key in seen: st['dup']+=1; continue
        seen.add(key)
        p=locate(x['n'],x.get('word',''),x.get('line') or 0)
        if x.get('word') and not p: st['word not found']+=1; print('?',x['id'],x['n'],x['word'])
        notes[x['n']].append(dict(p=list(p) if p else None,w=x.get('word',''),modern=selected.pop(ref),ka=ka,en=en,pg=x['pg'])); st['kept']+=1
if selected: raise ValueError(f'Unmatched Bagrationi notes: {list(selected)}')
# Bagrationi comments on individual passages. Never transfer those comments
# between stanzas. Only explicitly listed dictionary forms can travel.
forms={}
editorial=set()   # old words Shanidze's dictionary leaves out
for name in ('shanidze','archaic'):
    with open(f'text/{name}.tsv',encoding='utf-8') as source:
        for row in csv.DictReader(source,delimiter='\t'):
            for word in row['forms'].split():
                # word@12,30 holds only in those stanzas.
                word,_,only=word.partition('@')
                for key in [(word,int(n)) for n in only.split(',')] if only else [word]:
                    if key in forms: raise ValueError(f'Duplicate form: {key}')
                    forms[key]=[row['headword'],row['sense']]
                    if name=='archaic': editorial.add(key)
hits=collections.Counter()
for n,stanza in S.items():
    singles={tuple(g['p']):g for g in notes.get(n,[]) if g['p'] and g['p'][1]==g['p'][2]}
    for li,line in enumerate(stanza['l']):
        tokens=[w.strip('„“,.;:!?–-()') for w in line.split()]
        for i,w in enumerate(tokens):
            key=(w,n) if (w,n) in forms else w
            if key not in forms: continue
            pos=(li,i,i)
            g=singles.get(pos)
            if g is None:
                g=dict(p=list(pos),w=w)
                notes[n].append(g)
            g['d']=forms[key]
            if key in editorial: g['ed']=1
            if tokens[i:i+2]==['მართ','ოდენ']:
                g['d']=['მართ','მართ ოდენ — მხოლოდ']
            hits[key]+=1
if forms.keys()-hits.keys(): raise ValueError('Unmatched forms: '+str(forms.keys()-hits.keys()))
for gs in notes.values():
    gs.sort(key=lambda g:(not g.get('d'),g['p'] or [9,0,0]))
print('Bagrationi',dict(st),'Shanidze',len(hits),'forms,',sum(hits.values()),'occurrences')
# ---------- rhyme --------------------------------------------------------------
def rhyme(ls):
    w=[geo(l) for l in ls]; i=0
    while i<min(map(len,w)) and len({x[-1-i] for x in w})==1: i+=1
    last=[geo(l.split()[-1]) or geo(l.split()[-2]) for l in ls]; i=min(i,min(map(len,last)))
    tail=w[0][len(w[0])-i:] if i else ''
    return i if sum(c in 'აეიოუ' for c in tail)>=1 and i>=2 and min(map(len,last))-i>=2 else 0
# ---------- line widths: long lines are set a little tighter, short ones looser, as a scribe would
from fontTools.ttLib import TTFont
def _load(f):
    f=TTFont('../site/fonts/'+f); return f.getBestCmap(),f['hmtx'],f['head'].unitsPerEm
# Face indices are saved in vt.view. Match the size-adjust values in style.css.
FACES=[('serifm.woff2',.875),('gorda.woff2',1.02),('algeti.woff2',1),
       ('DM-Archium.woff2',.86),('DM-Ilia-UNI.woff2',1.40)]
_F=[(_load(f),k) for f,k in FACES]
def fit1(l,r,F):
    (c,h,u),k=F; w=k*sum(h[c.get(ord(ch),c[32])][0] for ch in l)/u+(.36 if r else 0); M=24.2; n=len(l)
    if w>M:
        ls=max(-.024,(M-w)/n); w2=w+ls*n; return [round(ls,4),1 if w2<=M else round(M/w2,3)]
    if w<20.5: return [round(min(.035,(20.5-w)/n),4),1]
    return 0
def fit(l,r): return [fit1(l,r,F) for F in _F]
if 1:
    import statistics
    for (f,_),F in zip(FACES,_F): c,h,u=F[0]; print(f,'median line',round(F[1]*statistics.median(sum(h[c.get(ord(ch),c[32])][0] for ch in l)/u for s in S.values() for l in s['l']),2))
# ---------- english ------------------------------------------------------------
def en(t): return curl(t.replace(' ⟦','⟦'))
def fnote(f):
    f=re.sub(r'⟨(\d+)⟩',lambda m:'{%s:%s}'%(m.group(1),inv.get(int(m.group(1)),'')),f); return curl(f)
def deep(o,k=''):
    if isinstance(o,dict): return {a:deep(b,a) for a,b in o.items()}
    if isinstance(o,list): return [deep(b,k) for b in o]
    return curl(o) if isinstance(o,str) and k.endswith('en') else o
PA={}
with open('../paraphrases.md',encoding='utf-8') as source:
    for line in source:
        if not line.strip() or line.startswith('#'): continue
        match=re.fullmatch(r'\*\*(\d+)\.\*\*\s+(.+)',line.strip())
        if not match or int(match[1]) in PA:
            raise ValueError('Invalid or duplicate paraphrase '+line[:20])
        PA[int(match[1])]=match[2]
if set(PA)!=set(S): raise ValueError('Paraphrase numbers do not match stanzas')
AN={x['k']:x for f in glob.glob('text/an_*.json') for x in J(f,[])}
# Printed pages 11 and 15 each follow a pair of unnumbered illustrations.
def scan(page):
    return page + 2*(page>=11) + 2*(page>=15)
studies=J('text/studies.json')
readings={}
with open('text/readings.tsv',encoding='utf-8') as source:
    for row in csv.DictReader(source,delimiter='\t'):
        k=int(row['chapter'])
        pages=[int(n) for n in row['page'].split('–')]
        if k in readings or not 4<=pages[0]<=pages[-1]<=21:
            raise ValueError('Invalid chapter or page '+str(k))
        ids=row['studies'].split(',') if row['studies'] else []
        readings[k]=dict(ka=row['ka'],en=row['en'],printPage=row['page'],
                         pdfPage='–'.join(str(scan(n)) for n in pages),
                         src=[studies[key] for key in ids])
        AN.setdefault(k,{'k':k})['reading']=readings[k]
if readings.keys()!={c['k'] for c in C}: raise ValueError('Missing chapter comparison')
print('paraphrases',len(PA),'missing',[n for n in S if n not in PA][:12],'analysis',len(AN))
chm=J('chapters.json',[]); chm={c['k']:c for c in chm}
quotes=J('text/guide_quotes.json')
from stanza_notes import collect
commentary=collect(C,S)
from interlinear import attach
attach(C,notes)
if not set(map(int,quotes))<=set(S): raise ValueError('Unknown excerpt stanza')
meta=[]
index=[]
for c in C:
    k=c['k']; out=[]
    for s in c['s']:
        n=s['n']; o=dict(n=n,l=s['l'],r=rhyme(s['l'])); ft=[fit(l,o['r']) for l in s['l']]
        if any(any(x) for x in ft): o['t']=ft
        m=A.get(n)
        if m: q=Q[str(m)]; o['e']=en(q['t']); o['w']=m; o['f']=[fnote(f) for f in q['f']]
        elif n in NEW: o['e']=curl(NEW[n]); o['w']=0
        else: print('no English',n)
        if n in PA: o['p']=PA[n]
        if notes.get(n): o['g']=notes[n]
        if str(n) in quotes: o['quote']=quotes[str(n)]
        # Refer to existing explanations by index so there is one copy per passage.
        selected_ids=[i for i,g in enumerate(o.get('g',[])) if g.get('modern')]
        if selected_ids: commentary.setdefault(n,{})['bagrationi']=selected_ids
        if n in commentary: o['commentary']=commentary[n]
        # The source index can be browsed without downloading every chapter.
        keys=list(commentary.get(n,{}))
        if o.get('quote'): keys.append('quote')
        if o.get('f'): keys.append('wardrop')
        if keys: index.append([n,keys,s['l'][0]])
        out.append(o)
    open(f'{OUT}/ch{k:02d}.js','w').write('VT.add(%d,%s,%s)'%(k,json.dumps(out,ensure_ascii=False,separators=(',',':')),json.dumps(deep(AN.get(k)),ensure_ascii=False,separators=(',',':'))))
    mm=chm.get(k,{}); meta.append(dict(k=k,ka=c['title'],en=mm.get('title_en',''),a=c['s'][0]['n'],b=c['s'][-1]['n'],at=[mm.get('at_ka',''),mm.get('at_en','')],pl=mm.get('places',[]),g=[mm.get('gist_ka',''),mm.get('gist_en','')]))
# Reuse the same record shape for the glossary and the word dialogue.
# Keep all local commentary but list each standalone dictionary form once.
glx=[]
displayed=set()
for n in sorted(notes):
    for g in notes[n]:
        if not g['p'] or g['p'][1]!=g['p'][2]: continue
        li,i,_=g['p']
        w=S[n]['l'][li].split()[i].strip('„“,.;:!?–-()')
        key=(w,tuple(g.get('d',[])))
        if not g.get('ka') and key in displayed: continue
        displayed.add(key)
        glx.append(dict(g,w=w,n=n,p=None))
        glx[-1].pop("inline",None)
glx.sort(key=lambda g:(geo(g['w']),g['n']))
pics=[p for p in J('pics.json',[]) if p.get('n') and p.get('confidence')!='low']
D=dict(noteIndex=index,chapters=meta,pics=pics,people=J('people.json',[]),places=J('places.json',{'places':[],'legs':[]}))
open(f'{OUT}/meta.js','w').write('Object.assign(VT,'+json.dumps(deep(D),ensure_ascii=False,separators=(',',':'))+')')
open(f'{OUT}/gloss.js','w').write('VT.gloss='+json.dumps(glx,ensure_ascii=False,separators=(',',':'))+';')
# ---------- the same stanza in other editions ----------------------------------
def table(f):
    with open('text/'+f,encoding='utf-8') as source: return list(csv.DictReader(source,delimiter='\t'))
old={int(r['stanza_site']):int(r['stanza_1951']) for r in table('stanza_map_1951.tsv')}
old[179]=174   # the 1951 edition has the same four lines in another order
other={int(r['stanza']):r for r in table('numbers.tsv')}
if set(other)!=set(S): raise ValueError('numbers.tsv does not match stanzas')
rows=[[n,old.get(n,0)]+[int(other[n][k] or 0) for k in ('academic1988','natadze2011','vakhtang1712','avalishvili','shervashidze2013','manuscripts')]+[A.get(n) or 0] for n in sorted(S)]
open(f'{OUT}/numbers.js','w').write('VT.numbers='+json.dumps(rows,separators=(',',':'))+';')
print('chapters',len(meta),'stanzas',len(S),'glossary',len(glx),'pics',len(pics),'size KB',sum(os.path.getsize(f) for f in glob.glob(OUT+'/*'))//1024)
