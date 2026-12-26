#!/bin/sh
# Bake all models into assets/. Unchanged ones come from cache/.
cd "$(dirname "$0")"
g++ -O3 -march=native -ffast-math -fopenmp -std=c++17 -w -o bake main.cpp /home/claude/lib/libart.a && ./bake || exit 1
python3 - <<'P'
from PIL import Image
import gzip, os
Image.MAX_IMAGE_PIXELS = None
c = Image.open('/tmp/barva.ppm'); c.save('../assets/barva.webp', quality=86, method=4)
n = Image.open('/tmp/normala.ppm').resize((2048, 2048), Image.BOX); r, g, b = n.split()
s = Image.new('L', (2048, 6144)); s.paste(r, (0, 0)); s.paste(g, (0, 2048)); s.paste(b, (0, 4096)); s.save('../assets/normala.webp', quality=84, method=4)
d = open('../assets/svet.raw', 'rb').read(); open('../assets/svet.bin', 'wb').write(gzip.compress(d, 9)); os.remove('../assets/svet.raw')
print({f: os.path.getsize('../assets/' + f) // 1024 for f in os.listdir('../assets')})
P
