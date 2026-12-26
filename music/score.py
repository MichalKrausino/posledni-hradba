# The score of the game: one theme in many coats. Writes events for render.cpp. python3 music/score.py outdir [names]
import json, os, random, re, subprocess, sys
from collections import defaultdict
D=os.path.dirname(os.path.abspath(__file__)); R={'v':'/home/claude/VSCO-2-CE/','c':'/home/claude/lib/VCSL/'}; I=json.load(open(D+'/index.json'))
G=defaultdict(list)
for o in I: G[os.path.dirname(o['p'])].append(o)
def pitched(d, pat='.'):
    L=[o for o in G[d] if re.search(pat,os.path.basename(o['p'])) and 'm' in o]; g=sorted(o['g'] for o in L); oc=g[len(g)//2]; out=[]
    for o in L:
        q=re.findall(r'(?:^|[_ ])([A-G])(#?)(\d)(?=[_. ])',os.path.basename(o['p']))[-1]; base={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}[q[0]]+(1 if q[1] else 0)+12*(int(q[2])+oc); dv=o['m']-base; dv=dv if abs(dv)<0.65 else 0; out.append({**o,'n':base+dv})
    return out
S='Strings/'; B='Brass/'
def layers(d, *pats): return [pitched(d,p) for p in pats]
P='VSCO 1 Percussion/'; FH='Membranophones/Struck Membranophones/Frame Drum'
def hits(d, pat): return [o for o in G[d] if re.search(pat,os.path.basename(o['p']))]
# name: (layers soft..loud, gain, pan, send, attack, release, lowpass)
INS={
 'housle': (layers(S+'Solo Violin/Arco Vib','_p\\.','_f\\.'),.50,.12,.50,.05,.16,0), 'vln': (layers(S+'Violin Section/susVib','_v1','_v2'),.42,-.30,.42,.10,.22,0), 'vla': (layers(S+'Viola Section/susvib','_v1','_v2'),.44,.16,.40,.10,.22,0), 'vcl': (layers(S+'Cello Section/susvib','_v1','_v3'),.50,.28,.36,.09,.22,0), 'cb': (layers(S+'Solo Contrabass/SusVib','_v1','_v3'),.52,.20,.22,.08,.2,900),
 'vlns': (layers(S+'Violin Section/Spic','_v1','_v2'),.44,-.30,.30,.002,.10,0), 'vlas': (layers(S+'Viola Section/spic','_v1','_v2'),.46,.14,.28,.002,.10,0), 'vcls': (layers(S+'Cello Section/spic','_v1','_v2'),.52,.26,.26,.002,.12,0), 'cbs': (layers(S+'Solo Contrabass/Spic','_v1','_v[23]'),.50,.18,.16,.002,.14,1400), 'vlnt': (layers(S+'Violin Section/Trem','_v1|_p|.','_v[23]|.'),.34,-.28,.42,.12,.25,0), 'vclt': (layers(S+'Cello Section/trem','_v1|.','_v[23]|.'),.40,.26,.36,.12,.25,0), 'vclp': (layers(S+'Cello Section/pizzT','v1','v[23]'),.46,.24,.28,.001,.35,0), 'vlap': (layers(S+'Viola Section/pizz','v1','v[23]'),.46,.05,.30,.001,.35,0),
 'roh': (layers(B+'F Horn/sus','_v1','_v3'),.46,-.18,.52,.05,.22,0), 'rohs': (layers(B+'F Horn/stac','_v1','_v[23]'),.44,-.18,.42,.003,.12,0), 'poz': (layers(B+'Tenor Trombone/sus','_v1','_v3'),.42,.10,.44,.04,.18,0), 'pozs': (layers(B+'Tenor Trombone/stac','v1','v[23]'),.44,.10,.34,.002,.10,0), 'tuba': (layers(B+'Tuba/sus','_v1','_v3'),.46,.06,.34,.04,.18,0), 'tubas': (layers(B+'Tuba/stac','v1','v[23]'),.46,.06,.28,.002,.10,0), 'trub': (layers(B+'Trumpet/sus','_v1','_v3'),.30,-.08,.52,.03,.16,0),
 'fletna': (layers('Woodwinds/Flute/susvib','.'),.36,-.10,.50,.05,.16,0), 'zobc': (layers('Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib','.'),.34,-.06,.48,.03,.14,0), 'fagot': (layers('Woodwinds/Bassoon/sus','v1','v[23]'),.38,.10,.40,.04,.16,0), 'harfa': (layers(S+'Harp','.'),.44,-.24,.42,.001,.7,0), 'lharfa': (layers('Chordophones/Composite Chordophones/Folk Harp','_v2','_v3'),.42,-.20,.36,.001,.7,0), 'zvonky': (layers('Idiophones/Struck Idiophones/Hand Chimes','.'),.24,.30,.55,.001,.9,0), 'zvon': (layers('Idiophones/Struck Idiophones/Tubular Bells 1','_pp|_p_','_f'),.30,.0,.55,.001,1.2,0),
}
DR={ # drums: (samples, gain, pan, send, tune)
 'obr': (hits(P+'drums/other/ethnic/giant/mallet','_(f|ff)_'),.62,-.06,.34,-2), 'obrm': (hits(P+'drums/other/ethnic/giant/hand','_(f|mp)_'),.55,-.06,.30,-2), 'hul': (hits(P+'drums/other/ethnic/giant/sticks','_(f|fff|mf)_'),.50,.14,.30,-1), 'buben': (hits(P+'drums/bass','^bdrum_(ff|fff|f)_'),.72,0,.26,-1), 'bubent': (hits(P+'drums/bass','^bdrum_(mp|p)_'),.60,0,.26,-1), 'tenor': (hits(P+'drums/tenor/tenor_lower','_(f|ff|fff)_'),.46,-.26,.28,-2), 'tenorv': (hits(P+'drums/tenor/tenor_higher','_(f|ff|fff)_'),.42,.28,.28,-2), 'ram': (hits(FH,'L_Hit_v3'),.50,.10,.26,0), 'ramt': (hits(FH,'L_HitMuted_v3'),.40,.14,.20,0), 'rams': (hits(FH,'S_Hit_v3'),.34,.22,.22,0), 'drevo': (hits(P+'varWood/log_drum','_mp_'),.30,.30,.26,0), 'gong': (hits(P+'varMetal/Gong','gong_hit_(f|ff|mf)\\.'),.50,0,.40,-3), 'cin': (hits(P+'varMetal/Cymbals/susp','softmall_ff|hardmall_f\\.'),.36,-.2,.40,0), 'cinr': (hits(P+'varMetal/Cymbals/susp','softmall_roll3_ff|roll2_cresc'),.40,-.2,.40,0), 'kov': (hits('Idiophones/Struck Idiophones/Anvil','_v[23]_'),.26,.24,.40,0), 'chras': (hits('Idiophones/Struck Idiophones/Shaker, Small','ShakerDouble'),.16,.34,.20,0),
}
TIM={1:41.46,2:47.6,3:49.5,4:52.45}; TH=lambda k,v: [o for o in G['Percussion/Timpani'] if f'Timpani{k}_Hit_{v}' in o['p']]; TR=lambda k: [o for o in G['Percussion/Timpani/Rolls'] if f'Timpani{k}_Roll_v5' in o['p']]
CH={'m':(0,3,7),'':(0,4,7),'sus4':(0,5,7),'sus2':(0,2,7),'m7':(0,3,7,10),'7':(0,4,7,10),'5':(0,7),'dim':(0,3,6)}; NN={'C':0,'C#':1,'D':2,'Eb':3,'E':4,'F':5,'F#':6,'G':7,'Ab':8,'A':9,'Bb':10,'B':11}
def chord(c):
    b=None
    if '/' in c: c,b=c.split('/')
    m=re.match(r'([A-G][b#]?)(.*)',c); r=NN[m[1]]; return r,[ (r+x)%12 for x in CH[m[2]]],NN[b] if b else r
class Song:
    def __init__(s,name,bpm,beats,length,loop=True,stems=1,rt=2.3,tail=5,seed=1,damp=.45): s.name=name; s.q=60/bpm; s.b=beats; s.len=length*beats*s.q if length>0 else -length; s.loop=loop; s.ns=stems; s.rt=rt; s.tail=tail; s.damp=damp; s.E=[]; s.F={}; s.r=random.Random(seed); s.rr=defaultdict(int); s.st=0; s.v=1.0
    def file(s,o):
        k=R[o['r']]+o['p']; return s.F.setdefault(k,len(s.F))
    def at(s,bar,beat): return (bar*s.b+beat)*s.q
    def add(s,o,t,dur,ratio,g,pan,send,att,rel,sw=0,lp=0): s.E.append((s.st,s.file(o),t,dur,ratio,g,pan,send,att,rel,sw,o['on'],o['end'],lp))
    def n(s,ins,bar,beat,dur,m,vel=.7,sw=0,leg=1.0,pan=None):
        L,g,p,se,at,re_,lp=INS[ins]; i=min(len(L)-1,int(vel*len(L)*.999)); q=L[i] or L[0]; best=min(abs(o['n']-m) for o in q); c=[o for o in q if abs(o['n']-m)<best+.3]; k=(ins,round(m)); o=c[s.rr[k]%len(c)]; s.rr[k]+=1; norm=(.055/max(.004,o['rms']))**.82; s.add(o,s.at(bar,beat)+s.r.uniform(-.007,.009),dur*s.q*leg,2**((m-o['n'])/12),g*norm*(.35+.85*vel)*s.v*s.r.uniform(.94,1.04),p if pan is None else pan,se,at,re_,sw,lp)
    def d(s,k,bar,beat,vel=.8,tune=0,send=None):
        L,g,p,se,tn=DR[k]; 
        if not L: raise Exception(k)
        o=L[s.rr[k]%len(L)]; s.rr[k]+=1; norm=(.35/max(.02,o['pk']))**.85; s.add(o,s.at(bar,beat)+s.r.uniform(-.005,.006),9,2**((tn+tune)/12),g*norm*(.2+.9*vel)*s.v*s.r.uniform(.92,1.05),p,se if send is None else send,.0005,.3)
    def tim(s,bar,beat,m,vel=.8):
        k=min(TIM,key=lambda z:abs(TIM[z]-m)); L=TH(k,'v4') or TH(k,'v3'); o=L[s.rr['t']%len(L)]; s.rr['t']+=1; s.add(o,s.at(bar,beat),6,2**((m-TIM[k])/12),.55*(.3/max(.02,o['pk']))**.9*(.2+.9*vel)*s.v,.04,.34,.0005,.4)
    def roll(s,bar,beat,dur,m,vel=.7,sw=1.5):
        k=min(TIM,key=lambda z:abs(TIM[z]-m)); o=TR(k)[0]; s.add(o,s.at(bar,beat),dur*s.q,2**((m-TIM[k])/12),.36*(.2/max(.02,o['pk']))**.9*vel*s.v,.04,.36,.35,.2,sw)
    def voices(s,ins,chords,lo,hi,k,per,vel=.5,start=0,sw=.12):
        # close voicings that move as little as they can
        prev=None
        for i,c in enumerate(chords):
            r,t,b=chord(c); pool=[m for m in range(lo,hi+1) if m%12 in t]; 
            if prev is None: mid=(lo+hi)/2; cur=sorted(sorted(pool,key=lambda m:abs(m-mid))[:k])
            else:
                cur=[]; 
                for p in prev: q=sorted((m for m in pool if m not in cur),key=lambda m:abs(m-p)); cur.append(q[0])
                miss=[x for x in t if x not in [m%12 for m in cur]]
                if miss:
                    w=[m for m in pool if m%12==miss[0]]; j=min(range(k),key=lambda j:min(abs(m-cur[j]) for m in w) if [m%12 for m in cur].count(cur[j]%12)>1 or k<=len(t) else 99); cur[j]=min(w,key=lambda m:abs(m-cur[j]))
                cur=sorted(set(cur))
                while len(cur)<k: q=[m for m in pool if m not in cur]; cur.append(min(q,key=lambda m:abs(m-(lo+hi)/2))); cur.sort()
            for m in cur: s.n(ins,start+i*per/s.b,0,per,m,vel,sw,1.02)
            prev=cur
    def bass(s,ins,chords,lo,per,vel=.6,start=0,oct2=None):
        for i,c in enumerate(chords):
            r,t,b=chord(c); m=lo+(b-lo)%12; s.n(ins,start+i*per/s.b,0,per,m,vel,.05,1.0)
            if oct2: s.n(oct2,start+i*per/s.b,0,per,m+12,vel*.8,.05,1.0)
    def mel(s,ins,notes,start,tr=0,vel=.7,leg=1.0,sw=.1):
        for bar,beat,dur,m in notes: s.n(ins,start+bar,beat,dur,m+tr,min(1,vel*(1.08 if beat==0 else 1)*(1+.05*((m-65)/12))),sw if dur>1 else 0,leg)
    def write(s,out):
        p=f'{out}/{s.name}.txt'; f=open(p,'w'); f.write(f'H {s.len} {int(s.loop)} {s.ns} {s.tail} {s.rt} {s.damp}\n'); [f.write('F '+k+'\n') for k in s.F]; [f.write('N '+' '.join(str(round(x,6)) for x in e)+'\n') for e in s.E]; f.close(); subprocess.run([D+'/../dist/render',p,f'{out}/{s.name}'],check=True)
# ── the theme ──
A=[(0,0,1.5,62),(0,1.5,.5,65),(0,2,2,69),(1,0,1,67),(1,1,.5,65),(1,1.5,.5,64),(1,2,2,65),(2,0,1.5,62),(2,1.5,.5,65),(2,2,2,72),(3,0,3,69),(4,0,1.5,70),(4,1.5,.5,69),(4,2,1,67),(4,3,1,65),(5,0,1,64),(5,1,.5,65),(5,1.5,.5,67),(5,2,2,69),(6,0,1.5,74),(6,1.5,.5,72),(6,2,1,69),(6,3,1,67),(7,0,3.4,69)]
Ac=['Dm','Bb','F','Am','Gm','C','Bb','A']
Bm=[(0,0,1.5,65),(0,1.5,.5,67),(0,2,2,69),(1,0,1.5,72),(1,1.5,.5,70),(1,2,2,69),(2,0,1,70),(2,1,1,69),(2,2,1,67),(2,3,1,65),(3,0,2,64),(3,2,2,69),(4,0,2,74),(4,2,2,77),(5,0,1.5,76),(5,1.5,.5,74),(5,2,2,72),(6,0,1,74),(6,1,.5,72),(6,1.5,.5,70),(6,2,1,69),(6,3,1,67),(7,0,1.5,69),(7,1.5,.5,73),(7,2,2,74)]
Bc=['F','C','Gm','A','Bb','C','Gm','A','Dm']
def arp(s,ins,c,bar,vel,lo=50,pat=(0,2,3,4,5,4,3,2),step=.5):
    r,t,b=chord(c); base=lo+(r-lo)%12; ton=sorted(x-r if x>=r else x-r+12 for x in t); scale=[base+o*12+q for o in range(3) for q in ton]; 
    for i,k in enumerate(pat): s.n(ins,bar,i*step,step*2.2,scale[min(k,len(scale)-1)],vel*(1.12 if i%4==0 else .92))
def titul():
    s=Song('titul',72,4,24,rt=2.8,seed=3); ch=['Dm','Dm','Bb','Am']+Ac+['F','C','Gm','A','Bb','C','Gm','Dm']+['Bb','C','Dm','Dm']
    for i,c in enumerate(ch): arp(s,'lharfa',c,i,.42 if i<4 or i>19 else .5,pat=(0,2,3,4,5,4,3,2) if i%2==0 else (0,1,3,4,6,4,3,1))
    s.v=.9; s.voices('vla',ch,53,69,2,4,.40); s.v=.8; s.voices('vln',ch[4:20],62,77,2,4,.42,start=4); s.v=1; s.bass('vcl',ch,36,4,.48); s.bass('cb',ch[4:20],28,4,.5,start=4)
    s.mel('housle',A,4,0,.62); s.mel('roh',Bm,12,-12,.60); s.v=.8; s.mel('vcl',Bm,12,-12,.5); s.v=.75; s.mel('vln',[(b,t,d,m) for b,t,d,m in Bm if b>=4],12,0,.66); s.v=1
    s.mel('zobc',[x for x in A if x[0]<4],20,0,.5)
    for i in range(24):
        if i<4 or i>=20: s.d('obrm',i,0,.30); s.d('obrm',i,2.5,.18)
        else: s.d('bubent',i,0,.5); s.d('obrm',i,2,.32); s.d('ram',i,3.5,.22)
        if 12<=i<20: s.d('obr',i,0,.42); s.d('tenor',i,3,.22); s.d('tenor',i,3.5,.30)
    s.roll(11,1,3,45,.5); s.tim(12,0,41,.6); s.tim(16,0,46,.6); s.roll(19,2,2,50,.35); s.d('gong',0,0,.20); s.d('cinr',11,.4,.35); s.d('cin',12,0,.32); s.d('cin',16,0,.3); return s
def den():
    s=Song('den',194,6,32,rt=2.0,seed=5); ch=(['F','C','Dm','Bb','F','C','Bb','C']+['Dm','Am','Bb','F','Gm','Dm','Bb','C'])*2
    for i,c in enumerate(ch):
        arp(s,'lharfa',c,i,.46,pat=(0,2,4,3,4,2) if i%2==0 else (0,2,3,5,3,2),step=1); r,t,b=chord(c); lo=36+(r-36)%12; s.n('vclp',i,0,3,lo+(12 if lo<41 else 0),.5); s.n('vlap',i,3,2,48+(t[2]-48)%12,.36); s.n('vlap',i,5,1,48+(t[1]-48)%12,.30); s.d('ramt',i,0,.34); s.d('rams',i,3,.18); s.d('chras',i,2,.4); s.d('chras',i,5,.5)
        if i%4==3: s.d('ramt',i,4,.22); s.d('ramt',i,5,.28)
    M1=[(0,0,3,69),(0,3,2,72),(0,5,1,69),(1,0,3,67),(1,3,3,64),(2,0,3,65),(2,3,2,69),(2,5,1,72),(3,0,5,74),(4,0,3,72),(4,3,2,69),(4,5,1,65),(5,0,3,67),(5,3,3,64),(6,0,2,65),(6,2,1,67),(6,3,3,70),(7,0,5,67)]; M2=[(0,0,3,74),(0,3,2,72),(0,5,1,69),(1,0,4,72),(1,4,2,69),(2,0,3,70),(2,3,2,69),(2,5,1,67),(3,0,5,69),(4,0,2,70),(4,2,1,72),(4,3,3,74),(5,0,3,69),(5,3,3,65),(6,0,2,67),(6,2,1,65),(6,3,3,62),(7,0,5,64)]
    s.mel('zobc',M1,0,0,.52); s.mel('zobc',M2,8,0,.55); s.mel('fletna',M1,16,12,.50); s.v=.7; s.mel('housle',M1,16,0,.45); s.v=1; s.mel('fletna',M2,24,0,.56); s.v=.8; s.mel('vcl',[(b,0,6,{'Dm':62,'Am':60,'Bb':58,'F':57,'Gm':58,'C':60}[ch[b+8]]) for b in range(8)],24,0,.42); s.v=.62; s.voices('vla',ch[8:],53,67,2,6,.32,start=8); s.voices('vln',ch[16:],60,74,2,6,.32,start=16); s.v=1; s.bass('cb',ch[8:],28,6,.34,start=8); return s
NCH=Ac+['F','C','Gm','A','Bb','C','Gm','Dm']+Ac
def noc():
    s=Song('noc',112,4,24,stems=3,rt=1.9,seed=7); ch=NCH
    # 1: waiting in the dark
    s.st=0
    for i,c in enumerate(ch):
        r,t,b=chord(c); lo=28+(r-28)%12
        for k in range(8): s.n('cbs',i,k*.5,.5,lo,.62 if k in (0,3,6) else .34); s.n('vcls',i,k*.5,.5,lo+12,.5 if k in (0,3,6) else .26)
        s.d('bubent',i,0,.75); s.d('obrm',i,1.5,.42); s.d('obrm',i,3,.50)
        if i%2: s.d('ram',i,3.5,.26); s.d('drevo',i,2.75,.4)
        s.n('vclt',i,0,4,lo+12+(7 if i%2==0 else 0),.34,.1)
    s.v=.8; s.voices('vla',ch,50,65,2,4,.34); s.v=1; s.mel('fagot',[(i,0,3.7,{'Dm':50,'Bb':53,'F':53,'Am':52,'Gm':50,'C':52,'A':52}[c]) for i,c in enumerate(ch) if i%2==0 or i%8==7],0,0,.44)
    # 2: they are here
    s.st=1
    for i,c in enumerate(ch):
        r,t,b=chord(c); lo=48+(r-48)%12; th=lo+((t[1]-r)%12); fi=lo+7; pat=[lo,lo,fi,lo,th,lo,fi,th] if i%2==0 else [lo,fi,lo,th,lo,fi,th,fi]
        for k in range(16): m=pat[k//2] if k%2==0 else lo; s.n('vlas',i,k*.25,.25,m,.62 if k%4==0 else .40 if k%2==0 else .24)
        for k in range(8): s.n('vlns',i,k*.5,.5,pat[k]+12,.58 if k in (0,3,6) else .34)
        for k,v in ((0,.95),(1.5,.6),(2.5,.7),(3.25,.5)): s.d('obr',i,k,v)
        for k in range(8): s.d('hul',i,k*.5,.62 if k in (2,6) else .22)
        s.d('tenor',i,.75,.36); s.d('tenorv',i,1.75,.38); s.d('tenor',i,2.75,.40); s.d('tenorv',i,3.5,.46); s.d('tenorv',i,3.75,.52)
        lb=28+(r-28)%12+12; s.n('tubas',i,0,.6,lb,.72); s.n('pozs',i,1.5,.5,lb+12,.58); s.n('pozs',i,3,.5,lb+12,.62)
        if i%4==3: [s.d('tenor' if k%2 else 'tenorv',i,2+k*.25,.4+.07*k) for k in range(8)]
    # 3: the theme as a march
    s.st=2; M=[(b*1,t,d*.96,m) for b,t,d,m in A]; s.mel('roh',M,0,-12,.86); s.mel('poz',[(b,t,d,m) for b,t,d,m in M],0,-12,.58); s.v=.9; s.mel('trub',[(b,t,d,m) for b,t,d,m in Bm],8,0,.60); s.mel('roh',Bm,8,-12,.84); s.v=1; s.mel('roh',M,16,-12,.9); s.v=.9; s.mel('trub',M,16,0,.62); s.mel('vln',M,16,12,.8); s.v=1
    c3=ch
    for i,c in enumerate(c3):
        r,t,b=chord(c); lo=28+(r-28)%12; s.n('tuba',i,0,3.8,lo+12,.66,.1); s.n('cb',i,0,3.9,lo,.6); s.tim(i,0,40+(r-40)%12,.8); s.tim(i,2.5,40+(r-40)%12,.45); s.d('buben',i,0,.8); s.d('buben',i,2,.55)
        for m in (lo+24,lo+24+((t[1]-r)%12),lo+31): s.n('vlnt',i,0,3.9,m+(12 if m<55 else 0),.55,.1)
        if i%8==0: s.d('cin',i,0,.6)
        if i%8==7: s.d('cinr',i,0,.42); s.roll(i,1,3,45,.6)
    return s
def boss():
    s=Song('boss',138,4,32,rt=1.7,seed=9); ch=['Dm','Dm','Eb','Dm','Dm','Dm','Bb','A']*2+['Gm','Gm','Dm','Dm','Eb','Eb','A','A']+['Dm','Dm','Eb','Dm','Bb','Gm','A','A']
    for i,c in enumerate(ch):
        r,t,b=chord(c); lo=28+(r-28)%12; hi=48+(r-48)%12
        for k in range(16): s.n('vlas' if k%2 else 'vcls',i,k*.25,.25,(hi if k%2 else hi-12)+(1 if k in (7,15) else 0),.6 if k%4==0 else .36)
        for k in range(8): s.n('cbs',i,k*.5,.5,lo,.72 if k%2==0 else .45); s.d('hul',i,k*.5,.7 if k in (2,6) else .3)
        for k,v in ((0,1),(.75,.62),(1.5,.8),(2,.7),(2.75,.65),(3.5,.85)): s.d('obr',i,k,v)
        s.d('buben',i,0,.95); s.d('buben',i,2,.7); s.tim(i,0,40+(r-40)%12,.85); s.tim(i,1.5,40+(r-40)%12,.5)
        for k in (.25,1.25,2.25,3,3.25,3.75): s.d('tenor' if k<2 else 'tenorv',i,k,.42)
        if i%8==0: s.d('cin',i,0,.7); s.d('gong',i,0,.55)
        if i%2==0: s.d('kov',i,1,.55); s.d('kov',i,3,.4)
        for k in range(8): s.n('vlns',i,k*.5,.5,hi+12+(0 if k%2==0 else (t[1]-r)%12),.66 if k in (0,3,6) else .4)
    mo=[(0,0,1.4,38),(0,1.5,.5,38),(0,2,1,41),(0,3,1,39),(1,0,2.6,38),(1,3,.5,36),(1,3.5,.5,38)]; 
    for b in (0,4,8,12,24): s.mel('poz',mo,b,12,.9); s.mel('tuba',mo,b,0,.85); s.v=.9; s.mel('roh',mo,b,12,.85); s.v=1
    for b,m in ((2,51),(3,50),(6,58),(7,57),(10,51),(11,50),(14,58),(15,57),(26,51),(27,50),(28,58),(29,55),(30,57),(31,57)): s.n('roh',b,0,3.8,m,.9,.2); s.n('poz',b,0,3.8,m-12,.8,.2); s.n('tuba',b,0,3.8,m-24 if m-24>=29 else m-12,.7)
    T=[(0,0,2,67),(0,2,2,70),(1,0,3,74),(1,3,1,72),(2,0,2,69),(2,2,2,65),(3,0,3.8,62),(4,0,2,63),(4,2,2,67),(5,0,3,70),(5,3,1,72),(6,0,3.8,73),(7,0,3.8,69)]; s.mel('roh',T,16,-12,.92); s.v=.9; s.mel('trub',T,16,0,.7); s.mel('vln',T,16,12,.85); s.v=1; s.roll(15,0,4,45,.7); s.roll(31,0,4,45,.8); s.d('cinr',15,0,.5); s.d('cinr',31,0,.5); return s
def soumrak():
    s=Song('soumrak',66,4,-7.5,loop=False,tail=3.5,rt=3,seed=2); s.d('gong',0,0,.40); s.n('roh',0,.3,1.1,50,.7); s.n('roh',0,1.4,4.2,57,.82,.25); s.v=.8; s.n('poz',0,1.4,4.2,45,.5,.3); s.v=1; s.n('cb',0,0,6.4,26+12,.5,.2); s.n('vclt',0,0,6.4,50,.45,.6); s.roll(0,2.4,4,50,.55,2.2); s.d('bubent',0,0,.7); s.d('obr',1,2.6,.8); s.d('buben',1,2.6,.8); return s
def svitani():
    s=Song('svitani',84,4,-8.6,loop=False,tail=4,rt=2.9,seed=4)
    for i,(c,t) in enumerate((('Bb',0),('C',2),('F',4))):
        r,q,b=chord(c); d=2 if i<2 else 5; s.n('vcl',0,t,d,36+(r-36)%12+(12 if r<5 else 0),.5,.2); s.n('cb',0,t,d,28+(r-28)%12,.5)
        for m in q: s.n('vla',0,t,d,53+(m-53)%12,.44,.2); s.n('vln',0,t,d,65+(m-65)%12,.46,.25)
    s.mel('roh',[(0,0,1.5,53),(0,1.5,.5,55),(0,2,1.4,60),(0,3.4,.6,62),(1,0,4.6,60)],0,0,.72); s.mel('fletna',[(1,1,.5,77),(1,1.5,.5,79),(1,2,3,81)],0,0,.5)
    for k,m in enumerate((53,57,60,65,69,72,77,81,84,89)): s.n('harfa',0,3.4+k*.09,3,m,.52)
    s.d('cinr',0,1.2,.22); s.tim(1,0,41,.55); return s
def vyhra():
    s=Song('vyhra',92,4,-14,loop=False,tail=5,rt=2.9,seed=6); tr=lambda L:[(b,t,d,{65:66,72:73,70:71,67:67}.get(m,m)) for b,t,d,m in L]; M=tr([x for x in A if x[0]<3])+[(3,0,1,74),(3,1,1,76),(3,2,6,78)]
    s.mel('trub',M,0,0,.72); s.mel('roh',M,0,-12,.9); s.v=.85; s.mel('poz',M,0,-12,.7); s.v=1; s.mel('vln',M,0,12,.8)
    for i,c in enumerate(('D','G','D','A')):
        r,q,b=chord(c); d=4 if i<3 else 2; s.n('tuba',i,0,d,29+(r-29)%12,.8); s.n('cb',i,0,d,28+(r-28)%12,.7); s.tim(i,0,41+(r-41)%12,.9); s.d('buben',i,0,.8); s.d('obr',i,2,.6)
        for m in q: s.n('vla',i,0,d,53+(m-53)%12,.6); s.n('vlnt',i,0,d,62+(m-62)%12,.6)
        for k in (2.5,3,3.5): s.d('tenor',i,k,.45)
    for m in (38,50,57,62,66,69): s.n('vcl' if m<55 else 'vla' if m<63 else 'vln',3,2,6,m,.75,-.2)
    s.n('tuba',3,2,6,38,.85); s.n('poz',3,2,6,57,.75); s.roll(3,2,5,50,.7,.2); s.d('cin',0,0,.6); s.d('cin',3,2,.9); s.d('gong',3,2,.5); s.d('buben',3,2,1)
    for k,m in enumerate((50,54,57,62,66,69,74,78,81,86)): s.n('harfa',3,2+k*.1,4,m,.6)
    return s
def prohra():
    s=Song('prohra',58,4,-11,loop=False,tail=5,rt=3.2,seed=8); s.d('buben',0,0,1); s.d('gong',0,0,.6); 
    for i,(c,t,d) in enumerate((('Dm',0,2),('Gm',2,2),('Dm',4,4.5))):
        r,q,b=chord(c); s.n('cb',0,t,d,28+(r-28)%12,.5); s.n('vcl',0,t,d,36+(r-36)%12,.5,-.2)
        for m in q[:2]: s.n('vla',0,t,d,50+(m-50)%12,.42,-.2)
    s.mel('housle',[(0,0,1.5,69),(0,1.5,.5,65),(0,2,1,67),(0,3,1,64),(1,0,4,62)],0,0,.6); s.v=.8; s.mel('fagot',[(0,0,1.5,57),(0,1.5,.5,53),(0,2,1,55),(0,3,1,52),(1,0,4,50)],0,0,.5); s.v=1; s.roll(0,0,2,50,.5,-.7); s.tim(1,0,50-12+3,.4); return s
ALL={'titul':titul,'den':den,'noc':noc,'boss':boss,'soumrak':soumrak,'svitani':svitani,'vyhra':vyhra,'prohra':prohra}
if __name__=='__main__':
    out=sys.argv[1]; os.makedirs(out,exist_ok=True)
    for k in sys.argv[2:] or ALL: ALL[k]().write(out)
