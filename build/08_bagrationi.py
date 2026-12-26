"""Parse Teimuraz Bagrationi's commentary (ed. G. Imedashvili, Tbilisi 1960) into notes and attach each to a stanza + word."""
import json,re,difflib,collections
V=json.load(open('bag_lines.json')); L=[[(0,t) for t in V.get(str(i),[])] for i in range(366)]
start=next(i for i,p in enumerate(L) if any(re.match(r'^1/1$|^1$',t.strip()) for x,t in p[:12]) and i>34) if 0 else 36
# locate text section: first page with N/M headers
hd=re.compile(r'^\W*(\d{1,4})\s*/\s*(\d{1,4})\W*$')
pg=[i for i,p in enumerate(L) if any(hd.match(t.strip()) for x,t in p)]
print('pages with headers',pg[0]+1,pg[-1]+1,len(pg))
notes=[];cur=None;heads=[];buf=None
def push():
    global buf
    if buf and cur: notes.append(buf)
    buf=None
allh=[]
for i in range(pg[0],pg[-1]+1):
    ls=[t.strip() for x,t in L[i]]
    folio=None
    for t in ls[-3:]:
        if re.fullmatch(r'\D{0,2}\d{1,3}\D{0,2}',t): folio=t
    for t in ls:
        m=hd.match(t)
        if m: push(); cur=(int(m.group(1)),int(m.group(2))); allh.append((cur,i+1)); continue
        if re.fullmatch(r'\W*\d{1,3}\W*',t) or len(t)<2: continue
        m=re.match(r'^([1-4])\s*[.,]?\s*(?=[ა-ჰ„«])(.*)',t)
        if m: push(); buf={'h':cur,'pg':i+1,'line':int(m.group(1)),'t':m.group(2)}
        elif buf:
            buf['t']=(re.sub(r'[-–—]+$','',buf['t'])+t) if re.search(r'[ა-ჰ][-–—]+$',buf['t']) else buf['t']+' '+t
        elif cur: buf={'h':cur,'pg':i+1,'line':0,'t':t}
push()
print('stanza headers',len(allh),'notes',len(notes)); print('bad order',[(a,b) for (a,b) in zip(allh,allh[1:]) if not (0<b[0][0]-a[0][0]<40)][:25])
D=re.compile(r'\s*[-–—“”"]*\s*[–—]{1,3}[-–—“”"]*\s*')
n2=0
for n in notes:
    p=D.split(n['t'],1)
    n['w'],n['d']=(p[0],p[1]) if len(p)==2 else (None,n['t'])
    n2+=p.__len__()==2
print('with headword',n2,'def len',sorted(len(n['d']) for n in notes)[::len(notes)//10])
json.dump(notes,open('bag_raw.json','w'),ensure_ascii=False,indent=0); print(allh[:5],allh[-5:])
