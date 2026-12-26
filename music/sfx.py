# Sounds of the battle, built from recorded metal, wood and drums and from shaped noise. Writes one long file and a table of places.
import json, os, re, sys
import numpy as np
from collections import defaultdict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from index import load, R
SR=44100; D=os.path.dirname(os.path.abspath(__file__)); I=json.load(open(D+'/index.json')); rg=np.random.default_rng(4); OUT={}
def smp(pat,k=0,ratio=1.0,T=None):
    L=sorted((o for o in I if re.search(pat,o['p'])),key=lambda o:o['p']); o=L[k%len(L)]; x,sr=load(R[o['r']]+o['p']); m=x.mean(1)[o['on']:o['end']]; m=m/(np.abs(m).max()+1e-9); st=ratio*sr/SR; n=int((len(m)-2)/st); 
    if T: n=min(n,int(T*SR))
    p=np.arange(n)*st; i=p.astype(int); f=p-i; y=m[i]*(1-f)+m[i+1]*f
    if T: y=y*np.minimum(1,(n-np.arange(n))/(0.25*n))
    return y
t_=lambda T: np.arange(int(T*SR))/SR
nz=lambda T: rg.standard_normal(int(T*SR))
def bp(x,a,b,s=.35):
    N=len(x); F=np.fft.rfft(x,N); f=np.fft.rfftfreq(N,1/SR)+1e-3; g=1/(1+(a/f)**(2/s))/(1+(f/b)**(2/s)); return np.fft.irfft(F*g,N)
def ex(T,a,d): t=t_(T); return np.minimum(1,t/max(a,1e-4))*np.exp(-np.maximum(0,t-a)/d)
def sweep(T,f0,f1,w=.5,env=None):
    # noise whose colour glides: overlapped short windows
    n=int(T*SR); h=512; o=np.zeros(n+2*h); x=nz(T+.05); 
    for k in range(0,n,h):
        u=k/n; f=f0*(f1/f0)**u; seg=x[k:k+2*h]; 
        if len(seg)<2*h: seg=np.pad(seg,(0,2*h-len(seg)))
        F=np.fft.rfft(seg); q=np.fft.rfftfreq(2*h,1/SR)+1; F*=np.exp(-(np.log2(q/f)/w)**2); o[k:k+2*h]+=np.fft.irfft(F)*np.hanning(2*h)
    y=o[:n]; y/=np.abs(y).max()+1e-9; return y*(env if env is not None else np.sin(np.pi*np.minimum(1,t_(T)/T))**1.3)
def tone(f,T,d,h=(1,),a=.002,vib=0):
    t=t_(T); y=np.zeros(len(t)); 
    for i,g in enumerate(h): y+=g*np.sin(2*np.pi*f*(i+1)*t+vib*np.sin(2*np.pi*6*t))*np.exp(-t/(d/(1+.5*i)))
    return y*np.minimum(1,t/a)
def drop(f0,f1,T,d): t=t_(T); f=f1+(f0-f1)*np.exp(-t/.05); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/d)
def mix(*L):
    n=max(int(o*SR)+len(x) for o,g,x in L); y=np.zeros(n)
    for o,g,x in L: k=int(o*SR); y[k:k+len(x)]+=g*x
    return y
def room(y,T=.5,g=.18):
    ir=nz(T)*np.exp(-t_(T)/(T/5)); ir=bp(ir,200,5000); ir/=np.sqrt((ir**2).sum()); N=len(y)+len(ir); return np.pad(y,(0,len(ir)))+g*np.fft.irfft(np.fft.rfft(y,N)*np.fft.rfft(ir,N),N)
sat=lambda y,k=1.6: np.tanh(y*k)/np.tanh(k)
def put(n,y,lv=.8,fade=.03): y=y/(np.abs(y).max()+1e-9)*lv; k=int(fade*SR); y[-k:]*=np.linspace(1,0,k); OUT[n]=y.astype(np.float32)
AN='Struck Idiophones/Anvil'; BR='Brake Drum'; WB='Woodblock'; CL='Woodblock'; TR='triangle/1'; HC='Hand Chimes'; HP='Strings/Harp'; BD='drums/bass/bdrum_fff'; GM='giant/mallet'; TL='tenor_lower/tenor_f'
# interface
put('tuk',mix((0,1,smp(WB+'.*pp',0,.8,.09)),(0,.5,drop(300,160,.06,.02))),.42); put('list',mix((0,1,sweep(.16,700,2200,.7)),(.09,.7,smp(WB+'.*pp',1,.6,.1))),.34); put('ano',room(mix((0,1,smp(HC+'.*_D5',0,1,.5)),(.07,.9,smp(HC+'.*_A4',0,2,.7))),.5,.2),.46); put('ne',mix((0,1,drop(180,95,.18,.06)),(0,.35,bp(nz(.1),200,900)*ex(.1,.002,.03)),(.09,.7,drop(150,80,.16,.05))),.5)
put('zpet',mix((0,1,sweep(.18,1800,600,.6)),(.08,.8,smp(WB+'.*pp',2,.55,.1))),.38); W=lambda k,r=1: smp(WB+'.*_f',k,r,.12); put('stavba',room(mix((0,1,W(0,.55)),(0,.8,drop(210,85,.2,.06)),(.13,.9,W(1,.5)),(.13,.7,drop(190,80,.2,.06)),(.27,1,W(0,.46)),(.27,.9,drop(170,70,.25,.08))),.3,.16),.66); put('kov',room(mix((0,1,smp(AN+'.*Hit1_v3',0,1,.6)),(.2,.8,smp(AN+'.*Hit2_v3',0,1.06,.7))),.6,.2),.55)
C=lambda r: smp('Finger Cymbals',0,r,.35); put('zlato',mix((0,.8,C(1.7)),(.05,1,C(2.1)),(.1,.8,C(1.9)),(.16,1,C(2.4))),.40); g=[smp(HP+'/KSHarp_'+n,0,r,1.4) for n,r in (('D4',1),('F4',1),('A4',1),('C5',1),('D4',2),('F4',2),('A4',2),('D6',1))]; put('dar',room(mix(*[(i*.055,.5+.06*i,x) for i,x in enumerate(g)],(.42,.6,smp(HC+'.*_D5',0,1,1.2))),.8,.25),.6)
put('uzel',room(mix((0,1,smp(GM,0,.7,.6)),(0,.6,smp(HC+'.*_D4',0,1,1.5)),(.06,.6,smp(HC+'.*_A4',0,1,1.5)),(.12,.6,smp(HC+'.*_D5',0,1,1.5)),(0,.35,sweep(.5,300,3000,.8))),.8,.25),.62); H=lambda n,T,r=1: smp('F Horn/sus/MOHorn_sus_'+n+'_v3',0,r,T); put('uroven',room(mix((0,.55,H('D2',.9)),(0,.5,H('A2',.9)),(.18,.6,H('D2',1.1,1.335)),(.18,.5,H('A2',1.1,1.335)),*[(i*.05,.42,x) for i,x in enumerate(g)],(0,.5,smp(BD,0,.9,.6))),.9,.25),.66)
put('roh',room(mix((0,.8,H('D2',.42)),(0,.7,H('A2',.42)),(.4,1,H('A2',1.2)),(.4,.7,H('D2',1.2,2))),1.0,.3),.72); put('rohzpet',room(mix((0,.8,H('A2',.35)),(.33,1,H('D2',.9))),1.0,.3),.6)
# blades and blows
for i in range(3): put(f'svih{i+1}',sweep(.22+.02*i,900+200*i,3400-300*i,.55,ex(.22+.02*i,.07,.05)),.34)
for i in range(3): put(f'rana{i+1}',mix((0,.7,smp(BR+'.*Hammer.*v[12]',i,1.7+.12*i,.22)),(0,1,drop(230-20*i,70,.2,.06)),(0,.8,bp(nz(.12),500,3800)*ex(.12,.001,.028))),.60)
for i in range(3): put(f'kladivo{i+1}',room(mix((0,.8,smp(AN+'.*_v3',i,.72+.05*i,.4)),(0,1.2,drop(170,48,.32,.11)),(0,.8,bp(nz(.16),200,2400)*ex(.16,.001,.04))),.35,.16),.72)
for i in range(4): put(f'sek{i+1}',mix((0,.8,smp(BR+'.*Hammer.*v1',i,2.1+.2*i,.12)),(0,.7,bp(nz(.08),900,5200)*ex(.08,.001,.018)),(0,.5,drop(260,110,.1,.03))),.34)
for i in range(3): put(f'zasek{i+1}',mix((0,1,bp(nz(.13),180,1700)*ex(.13,.001,.035)),(0,.9,drop(200-15*i,75,.16,.05))),.36)
# bows, machines, runes
P=lambda n,r,T=.22: smp('Violin Section/Pizz.*'+n,0,r,T) if any('Violin Section/Pizz' in o['p'] for o in I) else smp('Viola Section/pizz.*'+n,0,r,T)
for i in range(3): put(f'sip{i+1}',mix((0,.8,P('A3|G3',1.15+.1*i,.13)),(0,.6,smp(WB+'.*pp',i,1.3,.04)),(.01,.7,sweep(.17,2600,1100,.5,ex(.17,.012,.05)))),.32)
put('sipka',mix((0,1,smp('Cello Section/pizzT.*C1',0,.8,.4)),(0,.9,W(0,.38)),(0,.8,drop(150,60,.22,.07)),(.02,.6,sweep(.26,1800,700,.6,ex(.26,.02,.08)))),.60); put('vrh',mix((0,1,W(1,.3)),(0,.9,drop(120,52,.3,.1)),(.04,.7,sweep(.4,300,900,.7,ex(.4,.1,.12))),(.02,.4,smp('Slapstick.*rr1',0,.6,.15))),.60)
put('runa',mix((0,.7,smp(HC+'.*_A4',0,1.5,.35)),(0,.5,tone(1320,.3,.08,(1,.4,.2),vib=2)),(0,.5,sweep(.22,3200,1400,.4,ex(.22,.01,.06)))),.36); put('runa2',mix((0,.7,smp(HC+'.*_D5',0,1.5,.35)),(0,.5,tone(1760,.3,.07,(1,.4,.2),vib=2)),(0,.5,sweep(.2,3800,1700,.4,ex(.2,.01,.05)))),.34)
put('dopad',room(mix((0,1.2,drop(110,38,.5,.16)),(0,.9,bp(nz(.4),90,900)*ex(.4,.002,.09)),(.05,.4,bp(nz(.5),700,3500)*ex(.5,.02,.12)*(rg.random(int(.5*SR))>.6))),.5,.18),.80); put('vybuch',room(sat(mix((0,1.3,drop(120,30,.9,.26)),(0,1.3,bp(nz(.9),60,1400)*ex(.9,.003,.18)),(0,.6,bp(nz(.4),1200,7000)*ex(.4,.001,.05)),(0,.7,smp(BD,0,.6,.8)),(.1,.35,bp(nz(.8),1500,5000)*ex(.8,.05,.2)*(rg.random(int(.8*SR))>.985)*6)),1.8),.7,.2),.88)
fl=lambda T: bp(nz(T),120,1600)*(1+.6*bp(nz(T),2,18)/.05*.01)*1.0
put('ohen',mix((0,1,sweep(.45,420,1500,1.1,ex(.45,.05,.14))),(0,.8,bp(nz(.4),90,500)*ex(.4,.02,.12))),.58); put('plamen',mix((0,1,bp(nz(.62),160,1900)*np.minimum(1,np.minimum(t_(.62)/.1,(.62-t_(.62))/.2))*(1+.5*np.sin(2*np.pi*23*t_(.62)+2*np.sin(2*np.pi*7*t_(.62))))),(0,.6,bp(nz(.62),60,240)*np.minimum(1,np.minimum(t_(.62)/.1,(.62-t_(.62))/.2)))),.40)
G=lambda k,r,T=.8: smp('Wine Glasses',k,r,T); tri=lambda r,T=.4: smp(TR,2,r,T); put('mraz',room(mix((0,.6,tri(1.4)),(.03,.6,tri(1.9)),(.07,.5,tri(2.3)),(.02,.4,tri(1.1,.6)),(0,.8,sweep(.6,5200,1600,.7,ex(.6,.02,.17))),(0,.8,drop(260,70,.3,.1))),.7,.25),.62)
t=t_(.32); z=np.sign(np.sin(2*np.pi*88*t+3*np.sin(2*np.pi*31*t)))*np.exp(-t/.07); put('blesk',mix((0,.6,bp(z,300,6000)),(0,1,bp(nz(.32),1500,9000)*np.exp(-t/.05)*(rg.random(len(t))>.35))),.42); put('hrom',room(sat(mix((0,1,bp(nz(.25),900,8000)*ex(.25,.001,.05)),(.02,1.6,bp(nz(2.4),35,300)*ex(2.4,.03,.6)*(1+.6*np.sin(2*np.pi*5*t_(2.4)))),(0,.8,drop(90,30,1,.3)))),1,.25),.9)
put('kovadlina',room(sat(mix((0,1,smp(AN+'.*Hit1_v3',0,.42,1.2)),(0,.7,smp(AN+'.*Hit3_v3',0,.55,1.1)),(0,1.5,drop(130,28,1.2,.35)),(0,1,bp(nz(.8),60,1200)*ex(.8,.002,.16)),(0,.8,smp(BD,1,.55,1))),1.5),1.1,.28),.95); put('padak',sweep(.95,3000,300,.5,np.linspace(.05,1,int(.95*SR))**2),.5); put('krok',room(mix((0,.8,smp(HC+'.*_A4',0,1.3,.6)[::-1]),(.3,.9,sweep(.35,900,4200,.6,ex(.35,.08,.09))),(.52,.6,smp(HC+'.*_D5',0,1.3,.6)),(.5,.8,drop(300,90,.25,.08))),.6,.25),.52)
put('stit',room(mix((0,1,smp(BR+'.*Hammer.*v3',0,.7,.8)),(0,1,drop(160,60,.35,.12)),(.02,.5,smp(HC+'.*_D3',0,1,1.2))),.6,.22),.68); put('zastava',room(mix((0,1.1,smp(GM,1,.8,.6)),(.12,.6,sweep(.3,300,900,.8)),(.3,.9,smp(GM,2,.75,.6)),(.1,.45,H('D2',.8)),(.1,.45,H('A2',.8))),.6,.2),.68); put('vichr',sweep(.34,700,2100,.6,np.sin(np.pi*t_(.34)/.34)**2),.42); put('vypad',mix((0,1,sweep(.34,500,3600,.7,ex(.34,.12,.07))),(0,.6,drop(210,80,.2,.07))),.55)
put('stin',room(mix((0,1,sweep(.6,2400,300,.8,ex(.6,.2,.13))),(0,.5,tone(147,.7,.3,(1,.5,.3)))),.6,.3),.42); put('polozit',mix((0,.8,smp(BR+'.*Hammer.*v1',2,1.4,.1)),(.09,.8,smp(BR+'.*Hammer.*v1',3,1.7,.1)),(.02,.5,W(0,.8))),.40); put('sklaplo',room(mix((0,1,smp(BR+'.*Hammer.*v3',1,1.35,.4)),(0,.9,smp('Slapstick.*rr2',0,1.1,.2)),(0,.7,drop(200,70,.2,.06))),.3,.15),.66); put('uder',room(sat(mix((0,1.4,drop(120,32,.8,.22)),(0,1,bp(nz(.6),60,1000)*ex(.6,.002,.12)),(0,.6,smp(AN+'.*Hit2_v3',0,.5,.7)),(.06,.4,bp(nz(.6),900,4000)*ex(.6,.03,.14)*(rg.random(int(.6*SR))>.7))),1.4),.6,.2),.88); put('rozzhav',room(mix((0,1,sweep(.8,250,1600,1,ex(.8,.25,.2))),(0,.7,smp(AN+'.*Hit3_v3',0,.8,.8)),(.1,.35,H('D2',.9))),.6,.2),.62); put('tanec',room(mix(*[(i*.05,.7,sweep(.14,1200+300*i,4600,.5,ex(.14,.05,.03))) for i in range(5)],(0,.5,smp(BR+'.*Bowed',0,1.6,.7))),.5,.2),.5)
# beasts: a throat made of filtered buzz
def growl(T,f0,f1,fm,rough,d):
    t=t_(T); f=f0*(f1/f0)**(t/T)*(1+.05*np.sin(2*np.pi*rough*t)+.03*bp(nz(T),3,30)/.02*.2); ph=2*np.pi*np.cumsum(f)/SR; s=((ph/(2*np.pi))%1)*2-1; s=s*(1+.7*np.sin(2*np.pi*rough*t)); y=sum(bp(s,a*.8,a*1.25)*g for a,g in fm)+.25*bp(nz(T),500,3000)*np.abs(s); return y*np.minimum(1,t/.03)*np.exp(-np.maximum(0,t-d)/(T/6))
for i,(f,T) in enumerate(((170,.28),(210,.24),(140,.32),(190,.26))): put(f'smrt{i+1}',mix((0,1,growl(T,f,f*.55,((620,1),(1150,.6),(2300,.2)),28,.05)),(.03,.9,drop(170,60,.2,.06)),(.05,.5,bp(nz(.2),200,1400)*ex(.2,.004,.05))),.36)
for i,(f,T) in enumerate(((330,.22),(410,.2))): put(f'smrth{i+1}',mix((0,1,growl(T,f*1.4,f*.7,((1300,1),(2600,.7),(4200,.3)),44,.03)),(.02,.6,bp(nz(.2),600,3000)*ex(.2,.003,.04))),.30)
put('smrtv',room(mix((0,1,growl(.8,95,45,((380,1),(760,.7),(1500,.25)),19,.25)),(.35,1.3,drop(110,34,.6,.18)),(.35,.8,bp(nz(.5),70,800)*ex(.5,.004,.12))),.5,.18),.72); put('rev',room(sat(mix((0,1,growl(1.7,85,120,((420,1),(820,.8),(1700,.4)),23,.9)),(0,.7,growl(1.7,43,60,((300,1),(600,.6)),17,.9)),(0,.4,smp('Didgeridoo.*Bark1',0,.6,.6))),1.6),1.2,.3),.88); put('drak',room(sat(mix((0,1,growl(2.1,150,62,((520,1),(1050,.9),(2400,.6),(3600,.3)),31,1.1)),(0,.8,growl(2.1,74,40,((300,1),(640,.6)),21,1.1)),(0,.5,sweep(2,900,2600,1,ex(2,.5,.5)))),1.7),1.4,.32),.92)
crum=lambda T,k: sum((lambda o,x: np.pad(x,(int(o*SR),max(0,int(T*SR)-int(o*SR)-len(x))))[:int(T*SR)])(rg.random()*T*.6,bp(nz(.12),150+rg.random()*500,1500+rg.random()*2500)*ex(.12,.002,.03)*(.4+rg.random()*.6)) for _ in range(k))
put('zriceni',room(mix((0,1,crum(1.1,26)),(0,1.1,drop(100,35,.8,.25)),(0,.8,bp(nz(1),60,700)*ex(1,.01,.25))),.6,.2),.84); put('zriceniv',room(sat(mix((0,1,crum(1.9,60)),(0,1.3,drop(90,27,1.3,.4)),(.3,.9,drop(80,30,1,.3)),(0,1,bp(nz(1.8),45,600)*ex(1.8,.02,.45))),1.3),1,.25),.95)
for i in range(2): put(f'bourani{i+1}',mix((0,1,W(i,.42)),(0,.9,drop(170,65,.2,.06)),(.01,.5,crum(.25,4))),.44)
put('hrabe',bp(nz(.7),45,420)*np.sin(np.pi*t_(.7)/.7)**1.2*(1+.6*np.sin(2*np.pi*13*t_(.7))),.42); put('korist',room(mix((0,.8,W(0,.6)),(.1,.6,C(1.6)),(.15,.7,C(2)),(.2,.6,C(1.8)),(.27,.7,C(2.3)),*[(.12+i*.05,.45,x) for i,x in enumerate(g[2:7])]),.6,.22),.60); put('padl',room(mix((0,1.2,smp(BD,0,.6,1)),(0,.5,H('D2',1.2,.75)),(0,.5,H('D2',1.2,.795))),1,.3),.75); put('nabito',mix((0,1,smp(HC+'.*_D5',0,2,.18)),(.04,.6,smp(HC+'.*_A4',0,4,.16))),.17); put('varuj',mix((0,1,sweep(.7,150,620,.8,np.linspace(.1,1,int(.7*SR))**1.6)),(0,.5,tone(98,.7,.5,(1,.6,.4)))),.40)
put('boss',room(mix((0,1,smp('Gong/gong/gong_hit_ff\\.|Gong.*gong_hit_ff\\.',0,.6,3)),(.1,.8,H('D2',2,.5)),(.1,.6,H('D2',2,.75)),(0,1,smp(BD,1,.6,1)),(.8,1,smp(BD,0,.6,1))),1.4,.3),.92)
# air of the land
def bird(f,n,T): 
    y=np.zeros(int(T*SR)); 
    for k in range(n): d=.07+rg.random()*.06; o=int((k*(T/n)*.8+rg.random()*.03)*SR); t=t_(d); q=np.sin(2*np.pi*np.cumsum(f*(1+.18*np.sin(np.pi*t/d+rg.random())+.06*np.sin(2*np.pi*30*t)))/SR)*np.sin(np.pi*t/d)**1.5; y[o:o+len(q)]+=q[:len(y)-o]*(.5+.5*rg.random())
    return y
for i,(f,n,T) in enumerate(((3300,5,.8),(4200,7,.9),(2700,3,.7),(3700,9,1.1))): put(f'ptak{i+1}',room(bird(f,n,T),.8,.35),.13)
t=t_(1.1); put('cvrcek',np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*21*t)>0)*((t%.36)<.2)*np.minimum(1,np.minimum(t/.05,(1.1-t)/.1)),.05); put('sova',room(mix((0,1,tone(392,.35,.3,(1,.12),a=.06)*np.hanning(int(.35*SR))),(.5,1,tone(370,.7,.5,(1,.12),a=.06)*np.hanning(int(.7*SR)))),1.4,.5),.16)
v=nz(6.5); w=bp(v,120,700,.6); e=1+.6*np.interp(t_(6.5),np.linspace(0,6.5,9),[.2,.7,.1,.9,.4,.8,.2,.6,.2]); w=w*e; k=int(.5*SR); w[:k]=w[:k]*np.linspace(0,1,k)**.5+w[-k:]*np.linspace(1,0,k)**.5; w=w[:-k]; OUT['vitr']=(w/np.abs(w).max()*.20).astype(np.float32)
if __name__=='__main__':
    pos={}; L=[]; at=int(.1*SR); L.append(np.zeros(at,np.float32))
    for n,y in OUT.items(): pos[n]=[round(at/SR,4),round(len(y)/SR,4)]; L.append(y); g=int(.09*SR); L.append(np.zeros(g,np.float32)); at+=len(y)+g
    x=np.concatenate(L); import wave; w=wave.open(sys.argv[1]+'/zvuky.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes()); w.close(); json.dump(pos,open(sys.argv[1]+'/zvuky.json','w')); print(len(OUT),'sounds','%.1f s'%(len(x)/SR))
