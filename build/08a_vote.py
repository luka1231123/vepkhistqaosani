"""Vote between three recognition passes of the 1960 scan, word by word, using a lexicon as tie-breaker."""
import json,re,difflib,collections
old=json.load(open('/tmp/vt/g1960/lines.json')); R=json.load(open('/tmp/vt/g1960/ocr2.json'))
geo=lambda w:re.sub(r'[^ა-ჶ]','',w)
def lines(t): return [re.sub(r'\s+',' ',l).strip() for l in t.split('\n') if l.strip()]
lex=collections.Counter()
for f in ('ka_final.json',):
    for c in json.load(open(f)):
        for s in c['s']:
            for l in s['l']: lex.update(geo(w) for w in re.split(r'[\s-]+',l))
for t,x in json.load(open('ka.json')):
    if x: lex.update(geo(w) for w in re.split(r'[\s-]+',x))
P={}
for i in range(40,327):
    a=[t for x,t in old[i]]; P[i]=[a,lines(R[f'{i}.240']),lines(R[f'{i}.400'])]
    s=[collections.Counter(geo(w) for l in v for w in l.split()) for v in P[i]]
    for w in s[1]:
        if w in s[2] or w in s[0]: lex[w]+=1
def toks(ls): return [w for l in ls for w in l.split()+['\n']]
def pick(ws):
    c=collections.Counter(ws); w,n=c.most_common(1)[0]
    if n>=2: return w
    k=sorted(ws,key=lambda w:-(lex[geo(w)] if len(geo(w))>1 else 0)); return k[0] if lex[geo(k[0])] else ws[1]
OUT={};st=collections.Counter()
for i,v in P.items():
    B=toks(v[1]); cand=[[w] for w in B]
    for o in (0,2):
        T=toks(v[o]); sm=difflib.SequenceMatcher(None,B,T,autojunk=False)
        for tag,a1,a2,b1,b2 in sm.get_opcodes():
            if tag=='equal' or (tag=='replace' and a2-a1==b2-b1):
                for k in range(a2-a1): cand[a1+k].append(T[b1+k])
    res=[]
    for w,c in zip(B,cand):
        if w=='\n': res.append('\n'); continue
        c=[x for x in c if x!='\n']; p=pick(c+[w]*(3-len(c)) if len(c)<3 else [c[1],c[0],c[2]]); st['same' if p==w else 'changed']+=1; res.append(p)
    OUT[i]=[l.strip() for l in ' '.join(res).split('\n') if l.strip()]
json.dump(OUT,open('bag_lines.json','w'),ensure_ascii=False); json.dump(lex,open('lex.json','w'),ensure_ascii=False)
print(st,len(lex)); print('\n'.join(OUT[60][:20]))
