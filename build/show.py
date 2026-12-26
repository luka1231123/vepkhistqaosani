import json,sys,re
a,b=int(sys.argv[1]),int(sys.argv[2]); w=int(sys.argv[3]) if len(sys.argv)>3 else 170
C=json.load(open('ka_final.json')); Q=json.load(open('en_q.json')); A=json.load(open('align.json'))
for c in C:
    for i,s in enumerate(c['s']):
        n=s['n']
        if a<=n<=b:
            if i==0: print('##',c['title'])
            m,sc=A[str(n)]
            e=re.sub('⟦\d+⟧','',Q[str(m)]['t']) if m else '—'
            print(f"{n} {' / '.join(s['l'])} ‖{m or ''}{'?' if m and sc<1.5 else ''} {e[:w]}")
