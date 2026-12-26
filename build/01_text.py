"""Collect Rustaveli's verse (public domain) into ka_text.json: chapters -> stanzas -> 4 lines."""
import re,glob,html,json
out=[];
for f in sorted(glob.glob('/tmp/vt/prep/*_*.html')):
    k=int(f.split('/')[-1][:2])
    if k>64: continue
    t=open(f,encoding='utf-8').read()
    a=t[t.find('<article'):]; a=a[:a.find('</article>')]
    title=re.search(r'aria-label="ვეფხისტყაოსანი — (.*?) — ორიგინალი',a); title=title.group(1) if title else ''
    st=[];cur=None
    for v in re.findall(r'<span class="poem-verse.*?(?=<span class="poem-verse|</div>|$)',a,flags=re.S):
        m=re.search(r'data-stanza-number="(\d+)"',v)
        if m: cur={'n':int(m.group(1)),'l':[]}; st.append(cur)
        x=html.unescape(re.sub(r'<[^>]+>','',v)); x=re.sub(r'\s+',' ',x).strip()
        if x:
            if cur is None: cur={'n':0,'l':[]}; st.append(cur)
            cur['l'].append(x)
    out.append({'k':k,'title':html.unescape(title),'s':st})
json.dump(out,open('ka_text.json','w'),ensure_ascii=False,indent=0)
n=[s['n'] for c in out for s in c['s']]
print(len(out),'stanzas',len(n),'max',max(n),'missing',sorted(set(range(1,max(n)+1))-set(n))[:30],'dup',len(n)-len(set(n)))
for c in out:
    bad=[(s['n'],len(s['l'])) for s in c['s'] if len(s['l'])!=4]
    print(c['k'],c['title'][:60],c['s'][0]['n'] if c['s'] else None,len(c['s']),bad[:6])
