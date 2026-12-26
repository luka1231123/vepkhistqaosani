"""Attach Bagrationi's notes to our stanza numbers and exact words."""
import json,re,difflib,collections
N=json.load(open('bag_raw.json')); C=json.load(open('ka_final.json')); S={s['n']:s['l'] for c in C for s in c['s']}
OLD={'ჴ':'ხ','ჳ':'ვ','ჱ':'ე','ჲ':'ი'}
def nz(w):
    w=''.join(OLD.get(ch,ch) for ch in w); return re.sub('[^ა-ჰ]','',w)
def toks(l): return [nz(x) for x in re.split(r'[\s–—-]+',l) if nz(x)]
def sk(w): return re.sub('[ხკჯ]','ხ',w)   # OCR confuses the old letter hae with k/j
T={n:[toks(l) for l in L] for n,L in S.items()}; W={n:{sk(w) for l in t for w in l} for n,t in T.items()}
G=[]
for x in N:
    k=tuple(x['h'])
    if not G or G[-1][0]!=k: G.append((k,[]))
    G[-1][1].append(x)
# repair misread header numbers with the running order
sec=[g[0][1] for g in G]; fst=[g[0][0] for g in G]
def lis(a):
    import bisect
    t=[];ix=[];pr=[-1]*len(a)
    for i,v in enumerate(a):
        k=bisect.bisect_left(t,v)
        if k==len(t): t.append(v);ix.append(i)
        else: t[k]=v;ix[k]=i
        pr[i]=ix[k-1] if k else -1
    o=[];i=ix[-1]
    while i!=-1: o.append(i);i=pr[i]
    return set(o)
good=lis(sec); pred=[]
last=1
for i,v in enumerate(sec):
    if i in good: last=v
    else:
        nx=next((sec[j] for j in range(i+1,len(sec)) if j in good),last); v=(last+nx)//2
    pred.append(v)
def fz(a,b): return 1 if a==b else (.8 if len(a)>3 and difflib.SequenceMatcher(None,a,b).ratio()>.8 else 0)
def head(x):
    h=x['w'] or ''
    j=re.sub(r'\b(?:[ა-ჰ] ){2,}[ა-ჰ]\b',lambda m:m.group(0).replace(' ',''),h); return [sk(t) for t in toks(j)][:14]
def sc(g,n):
    s=0;k=0
    for x in g:
        h=head(x)
        if not h: continue
        m=sum(max((fz(a,b) for b in W[n]),default=0) for a in h)/len(h); s+=m*min(len(h),4)**.5; k+=1
    return s-.35*k-.15
B=14;ns=sorted(S);INF=-1e9
import itertools
prev={0:(0,None)};hist=[]
for i,(k,g) in enumerate(G):
    cur={}
    items=sorted(prev.items()); bi=0;best=(INF,None)
    for n in range(max(1,pred[i]-B),min(1662,pred[i]+B)+1):
        b=max(((v[0],m) for m,v in items if m<n),default=(INF,None))
        if b[1] is None: continue
        cur[n]=(b[0]+sc(g,n)-.02*abs(n-pred[i]),b[1])
    if not cur: cur={max(prev,key=lambda m:prev[m][0]):(max(v[0] for v in prev.values()),None)}
    hist.append(cur); prev=cur
n=max(prev,key=lambda m:prev[m][0]); res=[None]*len(G)
for i in range(len(G)-1,-1,-1): res[i]=n; n=hist[i][n][1] if hist[i][n][1] is not None else n
out=[];st=collections.Counter()
for (k,g),n in zip(G,res):
    good_g=sc(g,n)
    for x in g:
        h=head(x); at=None
        if h:
            cand=[]
            for li,l in enumerate(T[n]):
                ll=[sk(w) for w in l]
                for a in range(len(ll)):
                    m=0;b=a
                    for q in h:
                        f=next((c for c in range(b,min(b+3,len(ll))) if fz(q,ll[c])),None)
                        if f is not None: m+=1; b=f+1
                    if m: cand.append((m/len(h)+(.15 if li+1==x['line'] else 0),-(b-a),li,a,b))
            if cand:
                c=max(cand)
                if c[0]>=.5: at=[c[2],c[3],c[4]]
        st['word' if at else 'stanza']+=1
        out.append(dict(id=len(out),n=n,at=at,line=x['line'],w=x['w'],d=x['d'],pg=x['pg']-38,h=k,g=round(good_g,1)))
json.dump(out,open('bag_att.json','w'),ensure_ascii=False,indent=0)
print(st,'stanzas with notes',len({o['n'] for o in out}))
bad=[(k,n,round(sc(g,n),1)) for (k,g),n in zip(G,res) if sc(g,n)<0]; print('weak groups',len(bad),bad[:40])
