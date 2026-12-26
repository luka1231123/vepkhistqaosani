"""Wardrop 1912: numbered quatrains + footnotes from the Wikisource page scans."""
import json,re,html,collections
E=json.load(open('en.json')); T=''
for p,x in E.items():
    if not x: continue
    x=re.sub(r'<noinclude>.*?</noinclude>','',x,flags=re.S); T+=x.rstrip('\n')+'\n'
T=T[T.find('{{anchor|Q1}}'):]
T=re.sub(r'<section[^>]*/?>','',T); T=T.replace('{{nop}}','')
T=re.sub(r'\{\{hws\|([^|}]*)\|([^|}]*)\}\}\s*\{\{hwe\|[^}]*\}\}',r'\2',T); T=re.sub(r'\{\{hws\|[^|}]*\|([^|}]*)\}\}',r'\1',T); T=re.sub(r'\{\{hwe\|[^}]*\}\}','',T)
T=re.sub(r'\{\{anchor\|[^}]*\}\}','',T); T=re.sub(r"\{\{(' ?\"|\" ?'|'|\")\}\}",lambda m:m.group(1).replace(' ',''),T)
T=re.sub(r'\{\{(?:hi|sc|smaller|larger|x-larger|greek|sup|x-sm|center or HI|left margin)\|([^{}]*)\}\}',lambda m:m.group(1).split('|')[-1],T)
heads=[]; 
def grab(m): heads.append((m.start(),m.group(0))); return '\n\n@@H%d\n\n'%(len(heads)-1)
refs=[]
def ref(m): refs.append(m.group(1)); return '⟦%d⟧'%(len(refs)-1)
T=re.sub(r'<ref[^>/]*>(.*?)</ref>',ref,T,flags=re.S)
T=re.sub(r'\{\{c\|(?:[^{}]|\{\{[^{}]*\}\})*\}\}',grab,T)
for a,b in ((109,169),(698,693),(1138,1133),(1281,1231),(1874,1374)):  # misprinted numbers
    i0=T.find('\n%d.'%(b+1)) if 0 else None
    prev=re.search(r'\n\s*%d\.'%(b-1),T).end(); m=re.compile(r'\n\s*%d\. '%a).search(T,prev); T=T[:m.start()]+'\n%d. '%b+T[m.end():]
T=T[:T.find('⟦',T.find('Mose Khoneli praised Amiran'))+0] if 0 else T
# sequential split
pos=[];n=1;i=0
while True:
    m=re.compile(r'(?:(?<=\n)|^)[\s]*'+str(n)+r'\.\s*(?=\S)').search(T,i) or None
    if not m or (pos and m.start()-i>9000):
        m2=re.compile(r'(?:(?<=\n)|^)[\s]*'+str(n+1)+r'\.\s*(?=\S)').search(T,i)
        if m2 and m2.start()-i<9000: print('gap at',n); n+=1; continue
        print('stop at',n); break
    pos.append((n,m.start(),m.end())); i=m.end(); n+=1
Q={}
def clean(x):
    x=re.sub(r"\{\{hyphenated word[^|]*\|([^{}|]*)\|([^{}|]*)[^{}]*\}\}",r'\2',x)
    x=re.sub(r"\[\[[^\]|]*#Q?\d+\|(\d+)\]\]",r'⟨\1⟩',x); x=re.sub(r"\[\[[^\]|]*\|([^\]]*)\]\]",r'\1',x); x=re.sub(r'\[\[([^\]]*)\]\]',r'\1',x); x=re.sub(r'\{\{[^{}|]*\|?([^{}]*)\}\}',r'\1',x)
    x=re.sub(r"'{2,5}",'_',x); x=re.sub(r'<br ?/?>',' ',x); x=re.sub(r'</?p>',' ',x); x=html.unescape(re.sub(r'<[^>]+>','',x)); return re.sub(r'\s+',' ',x).strip()
for k,(n,a,b) in enumerate(pos):
    e=pos[k+1][1] if k+1<len(pos) else len(T)
    raw=T[b:e]; h=re.findall(r'@@H(\d+)',raw); raw=re.sub(r'@@H\d+','',raw)
    fn=[]; 
    def fr(m): fn.append(clean(refs[int(m.group(1))])); return '⟦%d⟧'%len(fn)
    t=clean(re.sub(r'⟦(\d+)⟧',fr,raw)); t=re.sub(r'\s+⟦','⟦',t)
    Q[n]={'t':t,'f':fn}
Q[1576]['t']=Q[1576]['t'][:Q[1576]['t'].find(' style=')]; Q[1576]['f']=Q[1576]['f'][:2]
NAMES=[("T'hinat'hin","Tinatin"),("Avt'handil","Avtandil"),("P'hridon","Pridon"),("P'hatman","Patman"),("Asmat'h","Asmat"),("P'harsadan","Parsadan"),("T'hamara","Tamar"),("Kadjet'hi","Kajeti"),("Khatavet'hi","Khataeti"),("Khataet'hi","Khataeti"),("Rust'havelli","Rustaveli"),("Rust'haveli","Rustaveli"),("Rust'hveli","Rustveli"),("Shavt'heli","Shavteli"),("T'hmogveli","Tmogveli"),("Dilarget'h","Dilarget"),("Musht'har","Mushtar"),("Khat'hun","Khatun"),("Misret'hi","Misreti"),("Nestan-Daredjan","Nestan-Darejan"),("Daredjan","Darejan"),("Kadjis","Kajis"),("Kadj","Kaj"),("Shot'ha","Shota"),("Rust'havi","Rustavi"),("T'heimuraz","Teimuraz")]
for q in Q.values():
    q['t']=re.sub(r'(\w+)-\|\1-(\w+)\|hyph=\s*',r'\1-\2',q['t'])
    for a,b in NAMES:
        q['t']=q['t'].replace(a,b); q['f']=[f.replace(a,b) for f in q['f']]
print(len(Q),'quatrains; refs',sum(len(q['f']) for q in Q.values()))
print('last',Q[max(Q)]['t'][-600:])
print('long',[ (n,len(q['t'])) for n,q in Q.items() if len(q['t'])>620][:30]); print('leftover',collections.Counter(re.findall(r'[{}\[\]|@<>]',' '.join(q['t'] for q in Q.values()))))
json.dump(Q,open('en_q.json','w'),ensure_ascii=False,indent=0)
print('left apostrophe-h',collections.Counter(re.findall(r"\w*'h\w+",' '.join(q['t'] for q in Q.values()))))
print(Q[1576]); print(Q[821]['t'][:200]); print(Q[118])
