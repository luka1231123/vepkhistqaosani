"""Match every reader stanza to its number in other editions: work/text/numbers.tsv.
Run from work/:  python3 ../build/11_numbers.py SRC
SRC holds the text of http://saunje.nekeri.net/rustaveli/versions/vt-{sch,aca,vax,ava,dip,all}.html,
saved as sch.txt and so on. Each stanza there is headed "number in all manuscripts – number in the edition".
Stanzas are matched by their verse; the first number only settles near-identical stanzas."""
import collections,json,re,sys
geo=lambda s:re.sub('[^ა-ჰ]','',s.translate(str.maketrans('ჴჳჱჲ','ხვეი')))
grams=lambda t:{t[i:i+4] for i in range(len(t)-3)}
def load(v):
    out=[]
    for l in open(f'{sys.argv[1]}/{v}.txt',encoding='utf-8').read().split('\n'):
        l=l.strip()
        if 'PrimaryPale' in l or l.startswith(('<<','!!','/***')): break
        m=re.fullmatch(r'\.?(\d+)(?:\s*[–-]+\s*-?\d+(?: \(\d+\))?)?\.?',l)
        if m: out.append([int(m[1]),''])
        elif out: out[-1][1]+=geo(l)
    return out                      # position + 1 is the number: the printed heads have typing errors
S={s['n']:grams(geo(''.join(s['l']))) for c in json.load(open('ka_final.json')) for s in c['s']}
COL=dict(sch='natadze2011',aca='academic1988',vax='vakhtang1712',ava='avalishvili',dip='shervashidze2013',all='manuscripts')
COUNT=dict(sch=1662,aca=1666,vax=1587,ava=2029,dip=1543,all=2329)
R={}; corpus={}
for v in COL:
    E=load(v); assert len(E)==COUNT[v],(v,len(E))
    g=[grams(t) for _,t in E]; inv=collections.defaultdict(list); R[v]={}
    for i,x in enumerate(g):
        for q in x: inv[q].append(i)
    for n,a in S.items():
        c=collections.Counter(i for q in a for i in inv.get(q,()))
        near=[(s,i) for s,i in ((2*k/(len(a)+len(g[i])),i) for i,k in c.most_common(6)) if s>.45]
        if not near: continue       # the edition does not have this stanza
        i=max(near,key=lambda x:(E[x[1]][0]==corpus.get(n),x[0]))[1]; R[v][n]=i+1
        if v=='sch': corpus[n]=E[i][0]
    assert len(set(R[v].values()))==len(R[v]),v
with open('text/numbers.tsv','w',encoding='utf-8') as f:
    f.write('\t'.join(['stanza',*COL.values()])+'\n')
    for n in sorted(S): f.write('\t'.join(str(x) for x in [n]+[R[v].get(n,'') for v in COL])+'\n')
print({COL[v]:len(m) for v,m in R.items()})
