"""Draws the two ornaments used on the site.
 margin.svg  – after the painted margins of manuscript H-2074 (17th c.)
 band.svg    – after the type ornament of the 1712 Tbilisi title page"""
import math,random
random.seed(1712)
H=1180; W=250
GOLD='#d8cba6'; DK='#8f8a6c'; RED='#a8322a'
out=[]
def P(d,fill=GOLD,sw=1.1,st=DK,extra=''): return f'<path d="{d}" fill="{fill}" stroke="{st}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round" {extra}/>'
def leaf(x,y,a,l,w,bend=.18):
    c,s=math.cos(a),math.sin(a); T=lambda u,v:(x+u*c-v*s,y+u*s+v*c)
    b=l*bend; p=[T(0,0),T(l*.28,-w+b*.3),T(l*.72,-w*.75+b),T(l,b),T(l*.70,w*.55+b*.9),T(l*.26,w*.7+b*.2)]
    m=[T(l*.12,b*.05),T(l*.5,b*.45),T(l*.86,b*.92)]
    f=lambda q:f'{q[0]:.1f} {q[1]:.1f}'
    return P(f'M{f(p[0])}C{f(p[1])} {f(p[2])} {f(p[3])}C{f(p[4])} {f(p[5])} {f(p[0])}Z')+f'<path d="M{f(m[0])}Q{f(m[1])} {f(m[2])}" fill="none" stroke="{DK}" stroke-width=".8"/>'
def flower(x,y,r,rot):
    o=''
    for k in range(5):
        a=rot+k*2*math.pi/5; c,s=math.cos(a),math.sin(a); rr=r*random.uniform(.92,1.08)
        T=lambda u,v:f'{x+u*c-v*s:.1f} {y+u*s+v*c:.1f}'
        o+=P(f'M{T(rr*.18,0)}C{T(rr*.35,-rr*.55)} {T(rr*.95,-rr*.5)} {T(rr*.98,-rr*.10)}Q{T(rr*.86,0)} {T(rr*.98,rr*.10)}C{T(rr*.95,rr*.5)} {T(rr*.35,rr*.55)} {T(rr*.18,0)}Z')
        o+=f'<path d="M{T(rr*.34,0)}L{T(rr*.66,0)}" stroke="{DK}" stroke-width=".8"/>'
    return o+f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r*.21:.1f}" fill="{RED}" stroke="{DK}" stroke-width=".8"/>'
def bud(x,y,a,l):
    c,s=math.cos(a),math.sin(a); T=lambda u,v:f'{x+u*c-v*s:.1f} {y+u*s+v*c:.1f}'
    return P(f'M{T(0,0)}C{T(l*.2,-l*.5)} {T(l*.8,-l*.45)} {T(l,0)}C{T(l*.8,l*.45)} {T(l*.2,l*.5)} {T(0,0)}Z')+P(f'M{T(0,0)}Q{T(l*.45,-l*.12)} {T(l*.55,-l*.42)}M{T(0,0)}Q{T(l*.45,l*.12)} {T(l*.55,l*.42)}','none',.8)
def main(y): t=2*math.pi*y/H; return W/2+52*math.sin(t)+13*math.sin(2*t+.8)
def slope(y): return math.atan2(2,main(y+1)-main(y-1))
stem=[];lv=[];fl=[]
pts=[(main(y),y) for y in range(-20,H+21,10)]
def poly(ps,w0,w1):
    L=[];R=[];n=len(ps)
    for i,(x,y) in enumerate(ps):
        q=ps[min(i+1,n-1)];p=ps[max(i-1,0)]; a=math.atan2(q[1]-p[1],q[0]-p[0])+math.pi/2; w=w0+(w1-w0)*i/(n-1)
        L.append((x+w*math.cos(a),y+w*math.sin(a)));R.append((x-w*math.cos(a),y-w*math.sin(a)))
    return P('M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in L+R[::-1])+'Z')
stem.append(poly(pts,2.2,2.2))
side=1; y=78; k=0
while y<H-95:
    x=main(y); a=slope(y)
    # side twig curling to the wider free side
    s=1 if x<W/2 else -1
    if k%2==1: s=-s
    room=(W-x if s>0 else x)-26
    L=min(118,max(46,room)); tw=[]
    for i in range(13):
        u=i/12; tw.append((x+s*L*u, y+58*u-74*u*u+10*math.sin(3*u)))
    stem.append(poly(tw,1.6,.8))
    for i in (3,5,7,9,11):
        px,py=tw[i]; qa=math.atan2(tw[i+1][1]-py,tw[i+1][0]-px)
        up=-1 if i%4==1 else 1
        lv.append(leaf(px,py,qa+up*random.uniform(.55,.85),random.uniform(32,46),random.uniform(6,8),.15*up))
    ex,ey=tw[-1]
    if k%3==2: fl.append(bud(ex,ey,math.atan2(tw[-1][1]-tw[-2][1],tw[-1][0]-tw[-2][0]),27))
    else: fl.append(flower(ex,ey,random.uniform(23,29),random.random()*6))
    # opposite single leaves on the main stem
    for dy,sg in ((26,1),(46,-1)):
        yy=y+dy; lv.append(leaf(main(yy),yy,slope(yy)+sg*s*-.75,random.uniform(38,52),random.uniform(6.5,8.5),.12*sg))
    y+=random.uniform(84,96); k+=1
# loose sprigs in the gaps, as the painter scattered them
for (px,py,a) in ((205,190,2.2),(38,300,-.6),(214,560,1.9),(40,480,.4),(196,850,-2.4),(30,720,.9),(215,1040,2.7),(120,1130,.2)):
    lv.append(leaf(px,py,a,30,6,.2)); lv.append(leaf(px,py,a+.9,24,5,-.2))
for (px,py) in ((222,395),(24,610),(208,770),(26,1090)): fl.append(flower(px,py,12,random.random()*6))
body=''.join(stem+lv+fl)
svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><g>{body}</g></svg>'
open('../site/img/margin.svg','w').write(svg)
# --- 1712 band ---------------------------------------------------------------
def cloud(m=1):
    o='M1.5 27C6 25.5 8.2 21.5 8 17.6C3.6 16.4 3.4 9.2 9 8.6C8.6 3 15.4 .2 20 3.2C23.6 4.6 25.8 7.6 27 11.4C28.2 7.6 30.4 4.6 34 3.2C38.6 .2 45.4 3 45 8.6C50.6 9.2 50.4 16.4 46 17.6C45.8 21.5 48 25.5 52.5 27'
    i='M13 21.4C15.6 24 22.2 23.4 22.6 18.8C22.8 15 17.6 13.6 15.6 16.6M41 21.4C38.4 24 31.8 23.4 31.4 18.8C31.2 15 36.4 13.6 38.4 16.6M14.6 10C16 8 18.8 8 20 10.2M39.4 10C38 8 35.2 8 34 10.2M18.6 27.2C23 25.6 31 25.6 35.4 27.2M27 12V21'
    return f'<path d="{o}" stroke-width="3.3"/><path d="{i}" stroke-width="2.5"/>'
cross='<path d="M0 -6.5V6.5M-6.5 0H6.5M-3.2 -4.4H3.2M-3.2 4.4H3.2" stroke-width="2.2"/>'
def unit(): return f'<g transform="translate(1 31.5)">{cloud()}</g><g transform="translate(1 30.5) scale(1 -1)">{cloud()}</g><g transform="translate(0 31)">{cross}</g><g transform="translate(56 31)">{cross}</g>'
def band(col): return f'<svg xmlns="http://www.w3.org/2000/svg" width="56" height="62" viewBox="0 0 56 62"><g fill="none" stroke="{col}" stroke-linecap="round" stroke-linejoin="round">{unit()}</g></svg>'
open('../site/img/band.svg','w').write(band('#221c1a')); open('../site/img/band-night.svg','w').write(band('#cfc6b0'))
half=lambda col:f'<svg xmlns="http://www.w3.org/2000/svg" width="56" height="30" viewBox="0 0 56 30"><g fill="none" stroke="{col}" stroke-linecap="round" stroke-linejoin="round" transform="translate(1 1)">{cloud()}</g></svg>'
open('../site/img/cloud.svg','w').write(half('#221c1a')); open('../site/img/cloud-night.svg','w').write(half('#cfc6b0'))
