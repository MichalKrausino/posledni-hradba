# Cuts the typefaces to the letters Czech needs and writes the font rules. Result: dist/web/fonts.css and four small files.
import os, subprocess
P='/home/claude/pk/node_modules/@fontsource/'; O='dist/web/'; os.makedirs(O, exist_ok=True); css=[]
from fontTools.merge import Merger
from fontTools.ttLib import TTFont
from fontTools import subset
CH=''.join(chr(c) for c in range(0x20,0x7f))+'áčďéěíňóřšťúůýžÁČĎÉĚÍŇÓŘŠŤÚŮÝŽäöüß„“‚‘–—…·×→←★•°\u00a0'
for fam,dirn,ws in (('Grenze Gotisch','grenze-gotisch',(600,)),('Alegreya Sans','alegreya-sans',(500,700,800))):
    for w in ws:
        tmp=[]
        for s in ('latin','latin-ext'):
            f=TTFont(f'{P}{dirn}/files/{dirn}-{s}-{w}-normal.woff2'); f.flavor=None; t=f'/tmp/{dirn}-{s}-{w}.ttf'; f.save(t); tmp.append(t)
        out=[]
        for t,name in zip(tmp,('a','b')):
            o=subset.Options(); o.flavor='woff2'; o.layout_features=['kern','liga','lnum','tnum','ccmp','mark','mkmk','locl']; o.drop_tables+=['DSIG']; f=subset.load_font(t,o); have=set(f.getBestCmap()); q=subset.Subsetter(o); u=[ord(c) for c in CH if ord(c) in have]; q.populate(unicodes=u); q.subset(f); n=f'{dirn}-{w}-{name}.woff2'; subset.save_font(f,O+n,o); rng=','.join(f'U+{c:X}' for c in sorted(u)); css.append(f"@font-face{{font-family:'{fam}';font-weight:{w};font-display:block;src:url({n}) format('woff2');unicode-range:{rng}}}")
open(O+'fonts.css','w').write('\n'.join(css)); print(len(css), sum(os.path.getsize(O+f) for f in os.listdir(O) if f.endswith('woff2'))//1024,'kB')
