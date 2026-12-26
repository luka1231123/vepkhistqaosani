import json,re,runpy,io,contextlib
with contextlib.redirect_stdout(io.StringIO()): g=runpy.run_path('../build/07_align.py')
KA,EN,score=g['KA'],g['EN'],g['score']; ki={n:i for i,(n,_) in enumerate(KA)}; ei={n:j for j,(n,_,_) in enumerate(EN)}
A={int(k):v[0] for k,v in json.load(open('align.json')).items()}   # rewritten by 07_align: reapply prologue below
for k,v in {23:8,24:9,25:10,26:None,27:11,28:12,29:13,30:14,31:30,333:311}.items(): A[k]=v
import sys
prev=0
for n in sorted(A):
    e=A[n]; prev=e or prev
    s=score(ki[n],ei[e]) if e else 0
    if n<32: continue
    if e is None or s<2.2:
        c=sorted(((score(ki[n],ei[m]),m) for m in range(max(1,prev-4),min(1576,prev+5))),reverse=True)[:2]
        if c[0][1]!=e and c[0][0]>1.2: print(f"{n} now {e} ({s:.1f}) cand {[(m,round(x,1)) for x,m in c]}")
json.dump({str(k):v for k,v in A.items()},open('align1.json','w'))
