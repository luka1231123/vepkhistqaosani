"""Align 1662 Georgian stanzas with Wardrop's 1576 quatrains (monotonic dynamic programming).
Evidence: names, a bilingual keyword list, and the Georgian words Wardrop quotes in her footnotes."""
import json,re,math,collections,difflib
C=json.load(open('ka_final.json')); KA=[(s['n'],' '.join(s['l'])) for c in C for s in c['s']]
Q={int(k):v for k,v in json.load(open('en_q.json')).items()}; EN=[(n,Q[n]['t'],Q[n]['f']) for n in sorted(Q)]
LEX="""ტარიელ|ტარიას:tariel|taria;ავთანდილ:avtandil;ფრიდონ:pridon;ნურადინ:nuradin;ასმათ:asmat;ფატმან:patman;უსენ:usen;თინათინ:tinatin;ნესტან:nestan;დარეჯან:darejan;როსტ[ევა]*ნ:rosten|rostevan|rostan;შერმადინ:shermadin;ფარსადან:parsadan;რამაზ:ramaz;სარიდან:saridan;ხვარაზმ:khvarazm;დავარ:davar;ქაჯ:kaj;ინდო:indi|hindoo;ხატა:khata;არაბ:arab;გულანშარო:gulanshar;მულღაზანზარ:mulghazanzar;ამირბარ:amirbar;სპარს:persi;თურქ:turk;ეგვიპტ|მისრ:egypt|misr;ბაღდად:ba[gh]+dad;სოგრატ:sograt;რუსთ:rustv|rustav;ღმერთ|ღმრთ|უფალ|უფლ:god|lord|creator;ლომ:lion;მზე|მზის:sun;მთვარ:moon;ვარდ:rose;ბულბულ:nightingale;ცრემლ:tear|wept|weep;ტირ:weep|wept|tear|cry|cried;მეფე|მეფის|მეფეთ:king|monarch|sovereign;ცხენ:horse|steed|mounted;ტაიჭ:steed|horse;წიგნ|უსტარ:letter|book|wrote|epistle;ხრმალ|ხრმლ:sword;შუბ:lance|spear;ისარ|ისრ:arrow;მშვილდ:bow;ფარ[ის ]:shield;ვეფხ:panther;ირემ|ირმ:deer|stag;თხა|თხის:goat;ნადირ:hunt|chase|game|beast;ზღვა|ზღვის|ზღვათ:sea;ნავ[იის]:ship|boat;ხომალდ:ship|vessel|galley;ქალაქ:city|town;ციხე|ციხის:castle|fortress;ქვაბ:cave;კლდე:rock|crag;მთა[ს ]:mountain|hill;ველ[სითა ]:field|plain;მინდორ|მინდვრ:plain|field;წყალ|წყლ:water|stream;ცეცხლ:fire|flame;სახმილ:furnace|fire|flame;დანა|დანის:knife;გველ:serpent|snake|dragon;ვაზირ:vizier;მონა[ს ]|მონის|მონათ|მონებ:slave|servant;ვაჭარ|სავაჭრ|ვაჭრ:merchant|trad|wares;ქარავან:caravan;ტახტ:throne|couch;გვირგვინ:crown;ბროლ:crystal;გიშერ|გიშრ:jet;ლალ[ისა]:ruby|rubies;ბადახშ|ბალახშ:ruby|rubies|badakhshan;ძოწ:coral|ruby;მარგალიტ:pearl;ოქრო:gold;ვერცხლ:silver;ალვ:aloe|poplar|cypress;სარო|ნაძვ:cypress|fir|tree;ყორ[ნა]:raven;ტახ[ისა ]:boar;ღვინო|ღვინ:wine|drink;პურობ|ნადიმ:feast|banquet;ბარბით|ჩანგ|ჩაღან:harp|lute|minstrel;მგოსან:minstrel;ბუკ|ტაბლაკ|ნობ[სა]:trumpet|drum;ლაშქარ|ლაშქრ|სპა:army|armies|host|troop|soldier|warrior;ომ[ისა ]:battle|fight|war;მტერ|მტრ:enem|foe;მოყვარ|მოყვრ:friend|lover;მიჯნურ:lover|love;სიყვარულ:love;ქორწილ:wedding|marriage;სიძე|სასიძ:bridegroom|son-in-law;ქალ[ისა ]:maid|woman|lady|damsel;დედოფალ|დედოფლ:queen;მამა[სო ]|მამის:father;დედა|დედის:mother;ძმა|ძმის|ძმათ|ძმობ:brother;დაო|დისა|დად:sister;შვილ:son|child;ყრმა:child|boy|youth;ბერ[იდ] :old|aged;ბრძენ|ბრძნ:wise|sage;ექიმ|მკურნალ|აქიმ:physician|doctor;წამალ|წამლ:medicine|cure|drug|balm;სიკვდილ|მკვდარ|მოკვდ:death|die|dead|slay;სისხლ:blood;გულ[სი ]:heart;თვალ:eye|gem|stone;თმა|თმის|თმათ:hair|tress;ბეჭედ|ბეჭდ:ring;რიდე:veil;სამკლავ:armlet;საჩუქარ|ძღვენ|ძღვნ:gift|present;ზარდახშ|კიდობ:chest|coffer;ანდერძ:testament|will ;ლოცვ|ილოც:pray|prayer;ეშმა|დევ[ისთ]:devil|demon|devi;ვარსკვლავ:star;მნათობ:luminar|light|star|planet;ცა[სთ ]|ცათ:heaven|sky;ედემ|სამოთხ:eden|paradise;ჯოჯოხეთ:hell;სოფელ|სოფლ|საწუთრო:world|fate|life;ბედ[ისმ ]|ეტლ:fate|fortune|lot;ღამე|ღამის:night;დილა|დღის|ცისკარ:morn|dawn|day;სამ[სიდა ]:three|third;ორ[ისნთ ]:two|both;ას[ისთჯ ]:hundred;ათას:thousand;წელ[ისი]|წლ:year;თვე|თვის :month;მღერ:sing|sang|song|sport|play;ბურთ:ball;სიცილ|იცინ:laugh|smile;ტყე:forest|wood|thicket;ხე[სნ ]|ხის:tree;წვიმ:rain;თოვლ:snow;ქარ[ისნ]:wind;ყინ|ზრვ|დაზრ:frost|froz|freez|cold;ოქმ|მოციქულ:messenger|envoy;კარავ|კარვ:tent;ჯოგ|რემ:herd|drove;სარკმ|ფანჯ:window;მათრახ:whip;აბჯარ|ჯაჭვ:armour|mail|coat;მუზარად|ჩაბალახ:helmet|headgear;ქურდ|პარვ|იპარ:steal|stole|secret;ზანგ|შავ:black|negro;სიზმარ:dream;ცოლ:wife;ქმარ|ქმრ:husband;დიაც:woman|women;ტახტ:throne;სასახლ|სრა[სის]:palace;გვირაბ:tunnel|passage|gate;საბელ|თოკ:rope|cord;ურჩ:disobedien;ხმელეთ|ხმელთ:land|earth|dry;უშენო|შორს:without thee|afar|far;სვინიდ|ფიც:oath|swor|vow|promise;მართალ|სამართ:just|right|law|truth;სირცხვ:shame|asham;უმეცარ|უგბილ|შმაგ:mad|ignoran|fool;ვალ[ისა]:debt;ფას:price;ჭკუა|ცნობ:mind|sense|reason|conscious;ბნედ|დაბნ:faint|swoon;სასთაულ|საწოლ|სარეც:bed|couch|chamber;სტუმ|მასპინძ:guest|host;პატიჟ|ჭირ:woe|grief|trouble|suffer|affliction;სმა|სვამ|სვეს|სმიდ:drink|drank;ჭამ:eat|ate|food;ხორც:meat|flesh;ცეცხლ:fire|flame|burn"""
lex=[]
for e in LEX.split(';'):
    a,b=e.strip().split(':'); lex.append((re.compile(r'(?<![ა-ჰ])(?:[ა-ჰ]{0,2})(?:'+a+')') if len(a)>6 else re.compile(r'(?<![ა-ჰ])(?:'+a+')'),re.compile(r'\b(?:'+b+')',re.I)))
kf=[{i for i,(a,b) in enumerate(lex) if a.search(t+' ')} for n,t in KA]; ef=[{i for i,(a,b) in enumerate(lex) if b.search(t)} for n,t,f in EN]
dk=collections.Counter(i for f in kf for i in f); de=collections.Counter(i for f in ef for i in f)
W=[math.log(1+1600/(1+max(dk[i],de[i]))) for i in range(len(lex))]
# transliteration skeletons
G=dict(zip('აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ',['','b','g','d','','v','z','t','','k','l','m','n','','p','j','r','s','t','','p','k','g','k','x','x','c','c','c','x','h','j','']))
def gs(w): return re.sub(r'(.)\1',r'\1',''.join(G.get(c,'') for c in w))
def ls(w):
    w=w.lower().replace("'h",'').replace("'",'')
    for a,b in (('tch','x'),('dch','x'),('tz','c'),('ts','c'),('dz','c'),('dj','j'),('zh','j'),('sh','x'),('ch','x'),('kh','h'),('gh','g'),('q','k'),('c ','k')): w=w.replace(a,b.upper())
    w=re.sub('c(?![a-z]*$^)','k',w).lower(); return re.sub(r'(.)\1',r'\1',re.sub('[aeiouyhw](?<!h)','',w))
kw=[{gs(w) for w in re.findall('[ა-ჰ]+',t)} for n,t in KA]
fw=[]
for n,t,f in EN:
    s=set()
    for x in f:
        for it in re.findall(r"_([^_]+)_",x)[:3]:
            for w in re.findall(r"[A-Za-z']{4,}",it):
                g=ls(w)
                if len(g)>=3: s.add(g)
    fw.append(s)
def fm(j,i):
    r=0
    for g in fw[j]:
        if g in kw[i]: r+=1
        elif len(g)>=4 and any(k.startswith(g) or (len(k)>=4 and g.startswith(k)) for k in kw[i]): r+=.8
    return min(r,3)
LK=[len(t) for n,t in KA]; LE=[len(t) for n,t,f in EN]
def score(i,j):
    a,b=kf[i],ef[j]; inter=sum(W[x] for x in a&b); ua=sum(W[x] for x in a)+sum(W[x] for x in b)
    return (2*inter/ua if ua else 0)*4+inter*.18+fm(j,i)*2.2-0.9
N,M=len(KA),len(EN); INF=-1e9; B=130
import array
D=[[INF]*(M+1) for _ in range(N+1)]; P=[bytearray(M+1) for _ in range(N+1)]; SC={}
D[0][0]=0
for i in range(N+1):
    c=i*M/N
    for j in range(max(0,int(c-B)),min(M,int(c+B))+1):
        if i==0 and j==0: continue
        b=INF;p=0
        if i and j and D[i-1][j-1]>INF/2:
            s=score(i-1,j-1); SC[(i-1,j-1)]=s
            if D[i-1][j-1]+s>b: b=D[i-1][j-1]+s;p=1
        if i and D[i-1][j]-0.9>b: b=D[i-1][j]-0.9;p=2
        if j and D[i][j-1]-2.2>b: b=D[i][j-1]-2.2;p=3
        D[i][j]=b;P[i][j]=p
i,j=N,M;A={};uE=[]
while i or j:
    p=P[i][j]
    if p==1: A[KA[i-1][0]]=(EN[j-1][0],round(SC[(i-1,j-1)],2)); i-=1;j-=1
    elif p==2: A[KA[i-1][0]]=(None,0); i-=1
    else: uE.append(EN[j-1][0]); j-=1
json.dump({str(k):A[k] for k in sorted(A)},open('align.json','w'))
un=[k for k in sorted(A) if A[k][0] is None]
print('unmatched KA',len(un),un); print('unmatched EN',sorted(uE))
sc=[A[k][1] for k in A if A[k][0]]; print('mean',sum(sc)/len(sc),'low',sum(s<1 for s in sc))
off=None
for k in sorted(A):
    if A[k][0]:
        o=k-A[k][0]
        if o!=off: print(f'{k}->{A[k][0]} (off {o})',end='  '); off=o
