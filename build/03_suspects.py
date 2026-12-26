import json,re,difflib,collections
C=json.load(open('ka_text.json')); M=json.load(open('collate.json'))
def norm(l): return re.sub(r'[^ა-ჰ ]','',re.sub(r'[-–—]',' ',l)).split()
ours=collections.Counter(w for c in C for s in c['s'] for l in s['l'] for w in norm(l))
def solid(l): return ''.join(norm(l))
out=[]
for c in C:
  for s in c['s']:
    for li,l in enumerate(s['l']):
        v=M[f"{s['n']}.{li}"]; ws={k:x[1] for k,x in v.items() if x[0]>.78}
        for w in norm(l):
            if len(w)<3 and w not in('ე','დ','უ'): continue
            # attested in the same line of any witness (even inside a compound)?
            if any(w in solid(x) for x in ws.values()): continue
            alt={k:difflib.get_close_matches(w,norm(x),1,.55) for k,x in ws.items()}
            alt={k:a[0] for k,a in alt.items() if a}
            if not alt: out.append((s['n'],li+1,w,'?','' )); continue
            cnt=collections.Counter(alt.values()); a,n=cnt.most_common(1)[0]
            d=difflib.SequenceMatcher(None,w,a).ratio()
            out.append((s['n'],li+1,w,a,'/'.join(k[0] for k in alt if alt[k]==a)+('' if len(cnt)==1 else ' | '+','.join(sorted(set(alt.values())-{a})))))
json.dump(out,open('suspects.json','w'),ensure_ascii=False)
print(len(out))
