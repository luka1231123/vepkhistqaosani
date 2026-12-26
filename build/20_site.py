"""Builds site/data/*.js from the checked sources in work/. Run from work/:  python3 ../build/20_site.py"""
import json,re,os,glob,collections,html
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
for f in sorted(glob.glob('notes/out_*.jsonl')):
    for ln in open(f):
        if not ln.strip(): continue
        x=json.loads(ln)
        if x.get('drop') or not x.get('ka') or x['id'] in (1614,): st['dropped']+=1; continue
        if x['n']==1569: x['word']=x['word'].replace('მოველად','მთოველად')
        ka=re.sub(r'\s+',' ',x['ka']).strip(); en=curl(re.sub(r'\s+',' ',x.get('en','')).strip())
        key=(x['n'],x.get('word',''),ka)
        if key in seen: st['dup']+=1; continue
        seen.add(key)
        p=locate(x['n'],x.get('word',''),x.get('line') or 0)
        if x.get('word') and not p: st['word not found']+=1; print('?',x['id'],x['n'],x['word'])
        notes[x['n']].append(dict(p=list(p) if p else None,w=x.get('word',''),ka=ka,en=en,pg=x['pg'])); st['kept']+=1
for n in notes: notes[n].sort(key=lambda g:(g['p'] or [9,0,0]))
print('notes',dict(st),'stanzas',len(notes))
# the same word form explained elsewhere
form={}
for n in sorted(notes):
    for i,g in enumerate(notes[n]):
        if g['p'] and g['p'][1]==g['p'][2] and len(g['ka'])<170:
            w=geo(S[n]['l'][g['p'][0]].split()[g['p'][1]])
            if len(w)>3: form.setdefault(w,(n,i))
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
for f in glob.glob('text/p_*.txt'):
    for l in open(f):
        if '|' in l: a,b=l.strip().split('|',1); PA[int(a)]=b.strip()
AN={x['k']:x for f in glob.glob('text/an_*.json') for x in J(f,[])}
print('paraphrases',len(PA),'missing',[n for n in S if n not in PA][:12],'analysis',len(AN))
chm=J('chapters.json',[]); chm={c['k']:c for c in chm}
meta=[]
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
        cov={(g['p'][0],i) for g in notes.get(n,[]) if g['p'] for i in range(g['p'][1],g['p'][2]+1)}
        x=[]
        for li,l in enumerate(s['l']):
            for wi,w in enumerate(l.split()):
                r=form.get(geo(w))
                if r and (li,wi) not in cov and r[0]!=n: x.append([li,wi,r[0],r[1]])
        if x: o['x']=x
        out.append(o)
    open(f'{OUT}/ch{k:02d}.js','w').write('VT.add(%d,%s,%s)'%(k,json.dumps(out,ensure_ascii=False,separators=(',',':')),json.dumps(deep(AN.get(k)),ensure_ascii=False,separators=(',',':'))))
    mm=chm.get(k,{}); meta.append(dict(k=k,ka=c['title'],en=mm.get('title_en',''),a=c['s'][0]['n'],b=c['s'][-1]['n'],at=[mm.get('at_ka',''),mm.get('at_en','')],pl=mm.get('places',[]),g=[mm.get('gist_ka',''),mm.get('gist_en','')]))
# words referred to from other stanzas travel with the page as a small table
ref={f'{n}.{i}':[notes[n][i]['ka'],notes[n][i]['en'],notes[n][i]['pg'],notes[n][i]['w']] for (n,i) in form.values()}
gl=sorted(([S[n]['l'][g['p'][0]].split()[g['p'][1]].strip('„“,.;:!?–-()'),n,i] for n in notes for i,g in enumerate(notes[n]) if g['p'] and g['p'][1]==g['p'][2]),key=lambda x:(geo(x[0]),x[1]))
glx=[[w,n,notes[n][i]['ka'],notes[n][i]['en'],notes[n][i]['pg']] for w,n,i in gl]
pics=[p for p in J('pics.json',[]) if p.get('n') and p.get('confidence')!='low']
D=dict(chapters=meta,pics=pics,people=J('people.json',[]),places=J('places.json',{'places':[],'legs':[]}))
open(f'{OUT}/meta.js','w').write('Object.assign(VT,'+json.dumps(deep(D),ensure_ascii=False,separators=(',',':'))+')')
open(f'{OUT}/words.js','w').write('VT.ref='+json.dumps(ref,ensure_ascii=False,separators=(',',':'))+';')
open(f'{OUT}/gloss.js','w').write('VT.gloss='+json.dumps(glx,ensure_ascii=False,separators=(',',':'))+';')
print('chapters',len(meta),'stanzas',len(S),'glossary',len(glx),'cross refs',len(ref),'pics',len(pics),'size KB',sum(os.path.getsize(f) for f in glob.glob(OUT+'/*'))//1024)
