import json,math,re
o=json.load(open('bag_att.json')); C=json.load(open('ka_final.json')); S={s['n']:s['l'] for c in C for s in c['s']}
K=6; size=math.ceil(len(o)/K); rng=[]
for k in range(K):
    part=o[k*size:(k+1)*size]; ns=[x['n'] for x in part]; t=[]; last=None
    for x in part:
        if x['n']!=last:
            last=x['n']; t.append(f"\n### stanza {last}   (book heading {x['h'][0]}/{x['h'][1]}, book page {x['pg']})"); t+= [f"  L{i+1}: {l}" for i,l in enumerate(S[last])]
        t.append(f"  [{x['id']}] p.{x['pg']} line={x['line']} head=«{x['w'] or ''}» :: {x['d'][:900]}")
    open(f'notes/in_{k+1}.txt','w').write('\n'.join(t)); rng.append((k+1,part[0]['id'],part[-1]['id'],min(ns),max(ns),len('\n'.join(t))))
print(rng)
A=json.load(open('align_final.json')); Q=json.load(open('en_q.json')); cl=lambda t:re.sub('⟦.*?⟧','',t)
with open('pairs.txt','w') as f:
    for n in range(556,1663):
        m=A[str(n)]
        f.write(f"{n} = W{m} | {S[n][0]} / {S[n][1]} | {cl(Q[str(m)]['t'])[:150]}\n" if m else f"{n} = none | {S[n][0]} / {S[n][1]}\n")
with open('poem.txt','w') as f:
    for c in C:
        f.write(f"\n## {c['k']} {c['title']} (stanzas {c['s'][0]['n']}-{c['s'][-1]['n']})\n")
        for s in c['s']:
            m=A[str(s['n'])]; f.write(f"{s['n']} {' / '.join(s['l'])}\n"+(f"   EN W{m}: {cl(Q[str(m)]['t'])}\n" if m else ''))
