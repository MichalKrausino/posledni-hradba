# Balances the music, adds the overlap that makes loops seamless and packs everything for the phone. python3 tools/audio.py [render]
import json, os, re, subprocess, sys
import numpy as np
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); sys.path.insert(0,R+'/music'); from index import load
W='/tmp/hudba'; A=R+'/assets/'
if 'render' in sys.argv: subprocess.run(['g++','-O3','-march=native','-ffast-math','-std=c++17','-o',R+'/dist/render',R+'/music/render.cpp','-lpthread'],check=True); subprocess.run(['python3',R+'/music/score.py',W],check=True); subprocess.run(['python3',R+'/music/sfx.py',W],check=True)
def lufs(x,sr):
    save('/tmp/_l.wav',x,sr); o=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i','/tmp/_l.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr; return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',o)[-1])
def save(p,x,sr):
    b=x.astype('<f4').tobytes(); h=b'RIFF'+(36+len(b)).to_bytes(4,'little')+b'WAVEfmt '+(16).to_bytes(4,'little')+(3).to_bytes(2,'little')+x.shape[1].to_bytes(2,'little')+sr.to_bytes(4,'little')+(sr*x.shape[1]*4).to_bytes(4,'little')+(x.shape[1]*4).to_bytes(2,'little')+(32).to_bytes(2,'little')+b'data'+len(b).to_bytes(4,'little'); open(p,'wb').write(h+b)
PRE,POST=1.0,1.2; T={}
def enc(name,x,sr,gain,loop,kb):
    n=len(x); L=n/sr
    if loop: a,b=int(PRE*sr),int(POST*sr); x=np.concatenate([x[-a:],x,x[:b]])
    save('/tmp/_e.wav',x,sr); subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/_e.wav','-af',f'treble=g=3.5:f=3200:w=0.7,equalizer=f=280:t=q:w=0.9:g=-1.5,volume={gain:.2f}dB,alimiter=limit=0.89:attack=4:release=80:level=false','-c:a','aac','-b:a',f'{kb}k','-ar','44100','-movflags','+faststart',A+name+'.m4a'],check=True); T[name]=[round(L,5),1 if loop else 0]; print(name.ljust(9),'%.1f s'%L,'gain %.1f'%gain,os.path.getsize(A+name+'.m4a')//1024,'kB')
for n,tg,kb in (('titul',-18.5,96),('den',-20.5,88),('boss',-15.5,96)): x,sr=load(f'{W}/{n}.wav'); enc(n,x,sr,tg-lufs(x,sr),True,kb)
S=[load(f'{W}/noc{i}.wav') for i in (1,2,3)]; g=-15.5-lufs(sum(s[0] for s in S),S[0][1]); [enc(f'noc{i+1}',s[0],s[1],g+(1.5 if i==0 else 0),True,72) for i,s in enumerate(S)]
for n,tg in (('soumrak',-17.5),('svitani',-17),('vyhra',-15.5),('prohra',-17.5)): x,sr=load(f'{W}/{n}.wav'); enc(n,x,sr,tg-lufs(x,sr),False,96)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',W+'/zvuky.wav','-c:a','aac','-b:a','72k','-movflags','+faststart',A+'zvuky.m4a'],check=True); Z=json.load(open(W+'/zvuky.json')); open(R+'/src/audio/table.ts','w').write('// Written by tools/audio.py: lengths of the music, places of the sounds in zvuky.m4a.\nexport const TUNES: Record<string, [number, number]> = '+json.dumps(T)+f';\nexport const LOOP_AT = {PRE/2};\nexport const SOUNDS: Record<string, [number, number]> = '+json.dumps(Z)+';\n'); print('zvuky',os.path.getsize(A+'zvuky.m4a')//1024,'kB')
