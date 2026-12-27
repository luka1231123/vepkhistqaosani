import json,os,re
s=open('extra.src.js').read(); W='../work/'
pics=json.load(open(W+'pics.json')) if os.path.exists(W+'pics.json') else []
XY={'arabia':[165,330],'border_city':[250,232],'cave':[400,415],'mulghazanzar':[418,212],'gulansharo':[770,196],'kajeti':[868,300],'india':[660,452],'khataeti':[838,455],'khvarazm':[300,110],'egypt':[95,520],'baghdad':[215,440],'sea':[600,120],'cousins':[822,72]}
KIND={}
if os.path.exists(W+'places.json'):
    pl=json.load(open(W+'places.json'))['places']; m={}
    for p in pl:
        e=p['en'].lower()+' '+(p['id'] if p['id'] in('sea','cousins') else ''); k=p['id'] if p['id'] in('sea','cousins') else next((k for k,rx in dict(border_city='avtandil|border',arabia='arabia',cave='cave|devi',mulghazanzar='mulgh',gulansharo='gulan',kajeti='kaj',india='india',khataeti='khata',khvarazm='khvar',egypt='egypt|misr',baghdad='baghdad',sea='^the sea|^sea',cousins='cousin').items() if re.search(rx,e)),None)
        if k and k not in m.values(): m[p['id']]=k
    KIND={p:'small' for p,k in m.items() if k in('baghdad','egypt','border_city','khvarazm','cousins')}; KIND.update({p:'fortress' for p,k in m.items() if k=='kajeti'}); XY={p:XY[k] for p,k in m.items()}
    print('placed',m,'not on map',[p['id'] for p in pl if p['id'] not in m])
own=sum(1 for f in __import__('glob').glob('../site/data/ch*.js') for _ in re.findall(r'"w":0[,}]',open(f).read()))
about=[open(f'about.{l}.html').read().replace('@OWN@',str(own)).replace('\n','') for l in ('ka','en')]
cover=next((p for p in pics if p['file']=='t04.jpg'),None)
s=s.replace('/*XY*/{}',json.dumps(XY)).replace('/*KIND*/{}',json.dumps(KIND)).replace("/*ABOUT*/''",json.dumps(about,ensure_ascii=False)).replace('/*COVER*/null',json.dumps(cover,ensure_ascii=False))
open('../site/extra.js','w').write(s); print('own translations',own)
