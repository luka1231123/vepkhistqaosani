import json,re,html,difflib,collections
C=json.load(open('ka_text.json')); S=[s for c in C for s in c['s']]
def norm(l): return re.sub(r'[^ა-ჰ ]','',re.sub(r'[-–—]',' ',l)).split()
# witnesses
W={}
wk=[]
for t,x in json.load(open('ka.json')):
    if not x: continue
    x=re.sub(r'\{\{.*?\n\}\}','',x,flags=re.S)
    if 'ამბავი როსტევან' in t:
        w=re.sub(r'\s+',' ',x[x.find('}}')+2:]); wk.append(('flow',w)); continue
    for l in x.split('\n'):
        l=re.sub(r'^\s*\d+\s*','',l).strip()
        if len(norm(l))>=2: wk.append(('l',l))
W['wiki']=[l for k,l in wk if k=='l']
for v in('dip','vax'):
    t=open(f'/tmp/vt/src/{v}.html','rb').read().decode('utf-8','replace')
    ls=[]
    for a,c in re.findall(r'<div title="(\d\d - [^"]+)"[^>]*>\s*<pre>(.*?)</pre>',t,flags=re.S):
        for l in html.unescape(c).split('\n'):
            l=re.sub("[/']{2,}",'',l)
            if len(norm(l))>=2: ls.append(l.replace('ჳ','ვ').replace('ჴ','ხ'))
    W[v]=ls
print({k:len(v) for k,v in W.items()})
idx={}
for k,ls in W.items():
    d=collections.defaultdict(set)
    for i,l in enumerate(ls):
        n=''.join(norm(l))
        for j in range(len(n)-3): d[n[j:j+4]].add(i)
    idx[k]=d
def best(k,l):
    n=''.join(norm(l)); c=collections.Counter()
    for j in range(len(n)-3):
        for i in idx[k].get(n[j:j+4],()): c[i]+=1
    b=None
    for i,_ in c.most_common(3):
        r=difflib.SequenceMatcher(None,n,''.join(norm(W[k][i]))).ratio()
        if b is None or r>b[0]: b=(r,W[k][i])
    return b
flow=' '.join(norm(' '.join(x for k,x in wk if k=='flow')))
rep=[];M={}
for s in S:
    for li,l in enumerate(s['l']):
        m={k:best(k,l) for k in W}; M[f"{s['n']}.{li}"]={k:(round(b[0],3),b[1]) for k,b in m.items() if b}
json.dump(M,open('collate.json','w'),ensure_ascii=False)
for k in W: print(k,'lines matched >.8:',sum(1 for v in M.values() if k in v and v[k][0]>.8),'exact',sum(1 for v in M.values() if k in v and v[k][0]==1))
# words where every good witness disagrees with ours
vocab=collections.Counter(w for l in W['wiki']+W['dip'] for w in norm(l)); vocab.update(flow.split())
n=0
for s in S:
    for li,l in enumerate(s['l']):
        v=M[f"{s['n']}.{li}"]; ws=[x[1] for k,x in v.items() if x[0]>.8 and k!='vax']
        for w in norm(l):
            if w not in vocab:
                alt=[]
                for x in ws:
                    g=difflib.get_close_matches(w,norm(x),1,.6); alt+=g
                if len(set(alt))==1 and len(alt)==len(ws) and alt: rep.append((s['n'],li+1,w,alt[0],len(ws)))
print(len(rep))
two=[r for r in rep if r[4]==2]; one=[r for r in rep if r[4]==1]
print('TWO witnesses',len(two)); print(' ; '.join(f'{a}.{b} {c}>{d}' for a,b,c,d,e in two))
print('ONE',len(one)); print(' ; '.join(f'{a}.{b} {c}>{d}' for a,b,c,d,e in one))
