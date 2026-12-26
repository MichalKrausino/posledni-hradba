# Looks at every sample once: length, where it begins, how loud it is and which note it really plays. Writes music/index.json.
import json, os, re, sys, wave
import numpy as np
from concurrent.futures import ProcessPoolExecutor
R={'v':'/home/claude/VSCO-2-CE/','c':'/home/claude/lib/VCSL/'}
PC={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def load(p):
    b=open(p,'rb').read(); i=12; fmt=None; d=None
    while i+8<=len(b):
        k=b[i:i+4]; n=int.from_bytes(b[i+4:i+8],'little')
        if k==b'fmt ': fmt=b[i+8:i+8+n]
        if k==b'data': d=b[i+8:i+8+n]
        i+=8+n+(n&1)
    tag=int.from_bytes(fmt[0:2],'little'); ch=int.from_bytes(fmt[2:4],'little'); sr=int.from_bytes(fmt[4:8],'little'); bits=int.from_bytes(fmt[14:16],'little')
    if tag==0xFFFE: tag=int.from_bytes(fmt[24:26],'little')
    if bits==16: a=np.frombuffer(d[:len(d)//2*2],'<i2').astype(np.float32)/32768
    elif bits==24: q=np.frombuffer(d[:len(d)//3*3],np.uint8).reshape(-1,3); a=((q[:,0].astype(np.int32)<<8)|(q[:,1].astype(np.int32)<<16)|(q[:,2].astype(np.int32)<<24)).astype(np.float32)/2147483648
    elif tag==3: a=np.frombuffer(d,'<f4').astype(np.float32)
    else: a=np.frombuffer(d,'<i4').astype(np.float32)/2147483648
    return a[:len(a)//ch*ch].reshape(-1,ch),sr
def pitch(x,sr,guess):
    # autocorrelation near the note in the file name, both octave conventions
    n=min(len(x),int(sr*1.2)); s=x[int(n*0.25):n]; s=s-s.mean(); N=1<<int(np.ceil(np.log2(len(s)*2))); F=np.fft.rfft(s*np.hanning(len(s)),N); ac=np.fft.irfft(np.abs(F)**2); best=None
    S=np.abs(np.fft.rfft(s*np.hanning(len(s)),N*2)); fr=lambda f:int(round(f*N*2/sr))
    for g in guess:
        f0=440*2**((g-69)/12); lo,hi=sr/(f0*2**(0.7/12)),sr/(f0*2**(-0.7/12)); a,b=int(lo),int(hi)+2
        if b>=len(ac)//2 or a<4: continue
        k=a+int(np.argmax(ac[a:b])); v=ac[k]/ac[0]
        if 0<k<len(ac)-1: y0,y1,y2=ac[k-1],ac[k],ac[k+1]; k=k+0.5*(y0-y2)/(y0-2*y1+y2+1e-12)
        f=sr/k; e=sum(S[max(0,fr(f*h)-3):fr(f*h)+4].max() for h in (1,2,3) if fr(f*h)+4<len(S)); odd=sum(S[max(0,fr(f*h)-3):fr(f*h)+4].max() for h in (0.5,1.5) if fr(f*h)>3)
        q=v-0.6*odd/(e+1e-9)
        if best is None or q>best[0]: best=(q,69+12*np.log2(f/440),g)
    return best
def one(a):
    root,p=a; x,sr=load(R[root]+p); m=x.mean(1); pk=float(np.abs(m).max()) or 1e-6; on=int(np.argmax(np.abs(m)>pk*0.035)); on=max(0,on-int(sr*0.006)); w=m[on:on+int(sr*1.2)]; rms=float(np.sqrt((w**2).mean())+1e-9); tail=np.abs(m[on:]); env=np.maximum.accumulate(tail[::-1])[::-1]; end=on+int(np.argmax(env<pk*0.012)) if (env<pk*0.012).any() else len(m); o={'r':root,'p':p,'sr':sr,'ch':x.shape[1],'on':on,'end':end,'n':len(m),'pk':pk,'rms':rms}
    q=re.findall(r'(?:^|[_ ])([A-G])(#?)(\d)(?=[_. ])',os.path.basename(p))
    if q:
        l,s,oc=q[-1]; base=PC[l]+(1 if s else 0)+12*int(oc); b=pitch(m[on:],sr,[base+12,base+24]); 
        if b: o['m']=round(float(b[1]),3); o['g']=int(b[2]-base)//12; o['q']=round(float(b[0]),3)
    return o
if __name__=='__main__':
    L=[]; 
    for r in R:
        for d,_,f in os.walk(R[r]):
            if '.git' in d: continue
            L+=[(r,os.path.relpath(os.path.join(d,n),R[r])) for n in f if n.endswith('.wav')]
    with ProcessPoolExecutor(2) as ex: out=list(ex.map(one,L,chunksize=8))
    json.dump(out,open(os.path.join(os.path.dirname(__file__),'index.json'),'w')); print(len(out)); from collections import defaultdict; g=defaultdict(list)
    for o in out: g[os.path.dirname(o['p'])].append(o)
    for k in sorted(g): q=g[k]; ms=[o for o in q if 'm' in o]; print(k[:62].ljust(62),len(q),q[0]['sr'],q[0]['ch'],'len %.1f'%np.mean([(o['end']-o['on'])/o['sr'] for o in q]), ('oct '+','.join(str(z) for z in sorted(set(o['g'] for o in ms)))+' range %.0f-%.0f'%(min(o['m'] for o in ms),max(o['m'] for o in ms))+' dev %.2f'%np.mean([abs(o['m']-round(o['m'])) for o in ms])) if ms else '')
