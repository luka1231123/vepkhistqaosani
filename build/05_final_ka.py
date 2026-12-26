import json,re
C=json.load(open('ka_fixed.json')); S={s['n']:s for c in C for s in c['s']}
syl=lambda x:len(re.findall('[აეიოუ]',x))
for s in S.values():
    L=[]
    for i,l in enumerate(s['l']):
        l=re.sub(r'^\(?[აბგდ]\)\s*','',l)
        if i==3 and syl(l)==17: l=re.sub(r'^და\s+','',l)
        if i==3 and syl(l)==17: l=re.sub(r'^დ(?=ატარიელ)','',l)
        l=re.sub(r'^დ\s+','',l)
        L.append(l)
    s['l']=L
P="""88.1 „ვინა არის>„ვინ არის;103.2 არცა ჰკრა>არცაღა ჰკრა;132.3 დამამხოცა-ცა>დამამხოცა;136.4 და კოკობი>კოკობი;136.4 უფურჭვნელი>დაუფურჭვნელი;137.4  მაქვს>;208.1 სამნი მეაბჯრენია>სამნივე მეაბჯრენია;234.4 და მას ყრმასა>მას ყმასა;320.4 ვითა ძმამან მშობელმან>ვითა ძმამან და მშობელმან;650.3 მო-ვე-მოერწყო>მოერწყო;698.2 რული, ფერ-ნამკრთალი>მინდორს რული, ფერ-ნამკრთალი;726.3 მიდამოდა-ა>მიდამოდა;740.4 დაებადა-ა>დაებადა;942.3 არ მთრვალურად და არ>არ მთრვალურად, არ;1089.2 ზოგჯერიუხმის>ზოგჯერ უხმის;1133.2 ავავსენით და ავივსენით>ავავსენით, ავივსენით;1169.4 ჩეენ>ჩვენ;1169.4 ვერ ვაჭამეთ>ვაჭამეთ;1223.1 „ეშორვა>„მომეშორვა;1303.1 მქმნელი!>მქმნელია!;1395.4 ვჰპოეებთ>ვჰპოებთ;1401.3 არ არ>არ;1406.4 სხვებრ>სხვაებრ;1448.4 სვიანმცაა-ა>სვიანმცაა;1449.4 შორი-შორი-შორ>შორი-შორ;1452.4 მოხლეთა>მოახლეთა;1460.3 არ-სიძვირითა-ა>არ-სიძვირითა;1465.4 რასათვისმცა-მცა>რასათვისმცა;1474.3 მოქვს>მოაქვს;1500.1 ბრძენ დივნოს>ბრძენი დივნოს;1556.2 შემიყრიხართ>შემიყრივართ;1558.4 პირსა მზისა>პირისა მზისა;1574.1 ბროლისა ვარდითა>ბროლისა ვარდთა;1607.1 მოხსენეს>მოახსენეს;1625.1 იცნეს ტარიელ>იცნეს ტარიელი;1629.3 მოქცია>მოაქცია;1642.3 ღმრთმან>ღმერთმან;1650.4 გაგვა. მიგელის>გაგვა, მიგელის;1395.4 მას ადრე>ადრე;851.3 ბრჭალითა>ბრჭლითა"""
for e in P.split(';'):
    k,r=e.split(' ',1); a,b=r.split('>'); n,l=map(int,k.split('.'))
    if a not in S[n]['l'][l-1]: print('MISS',e,'|',S[n]['l'][l-1]); continue
    S[n]['l'][l-1]=S[n]['l'][l-1].replace(a,b,1)
C[0]['title']='დასაწყისი'; C[64]['title']='დასასრული'
for c in C: c['title']=re.sub(r'^აქა ','',c['title']).replace('წასლვა','წასლვა')
bad=[(s['n'],i+1,syl(l),l) for s in S.values() for i,l in enumerate(s['l']) if syl(l)!=16 and s['n']!=779]
print(len(bad)); [print(b) for b in bad]
odd=sorted({ch for s in S.values() for l in s['l'] for ch in l if not re.match(r'[ა-ჰ ,.;:!?\-„“]',ch)}); print('odd chars',odd)
for s in S.values(): s['l']=[re.sub(r' - ',' – ',re.sub(r'^- ','– ',re.sub(r',? -$',' –',l))) for l in s['l']]
json.dump(C,open('ka_final.json','w'),ensure_ascii=False,indent=0)
# rhyme check: shared ending of 4 lines
def rh(ls):
    w=[re.sub('[^ა-ჰ]','',l) for l in ls]; i=0
    while i<min(map(len,w)) and len({x[-1-i] for x in w})==1: i+=1
    return w[0][len(w[0])-i:] if i else ''
r=[(s['n'],rh(s['l'])) for s in S.values()]
print('no shared rhyme:',[n for n,x in r if len(x)<2])
# last manual corrections
S[136]['l'][3]='კოკობი და უფურჭვნელი ვარდი დაგხვდე დაუმჭნარი.'
S[234]['l'][3]=S[234]['l'][3].replace('ყრმასა','ყმასა')
S[1169]['l'][3]=S[1169]['l'][3].replace('ვერა ვაჭამეთ','ვერა ვერ ვაჭამეთ')
S[1395]['l'][3]='მას '+S[1395]['l'][3]
S[1556]['l'][1]=S[1556]['l'][1].replace('ეტყვისა: „შემიყრივართ','ეტყვის: „შემიყრიხართ')
S[1662]['l'][3]='ტარიელ – მისსა რუსთველსა, მისთვის ცრემლ-შეუშრომელსა.'
for s in S.values(): s['l']=[l.replace('ჲ','ი') if s['n'] not in () else l for l in s['l']]
print('--odd'); [print(s['n'],l) for s in S.values() for l in s['l'] if '"' in l or '/' in l]
print('--605',S[605]['l'])
bad=[(s['n'],syl(l),l) for s in S.values() for l in s['l'] if syl(l)!=16 and s['n']!=779]; print('metre fails',bad)
json.dump(C,open('ka_final.json','w'),ensure_ascii=False,indent=0)
S[240]['l']=[l.replace('/','') for l in S[240]['l']]; S[1335]['l']=[l.replace('?"','?“') for l in S[1335]['l']]
json.dump(C,open('ka_final.json','w'),ensure_ascii=False,indent=0)
S[1]['l'][1]=S[1]['l'][1].replace('ზეგარდმოთ','ზეგარდმო'); S[1]['l'][3]=S[1]['l'][3].rstrip('.')+'.'
json.dump(C,open('ka_final.json','w'),ensure_ascii=False,indent=0)
