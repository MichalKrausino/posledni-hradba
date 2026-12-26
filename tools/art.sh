#!/bin/sh
# Ground, sprites and models into assets/
cd "$(dirname "$0")/../art" && g++ -O3 -march=native -ffast-math -w -o ground ground.cpp && ./ground && g++ -O3 -march=native -ffast-math -w -o fxp fxp.cpp && ./fxp && python3 - <<'P'
from PIL import Image
n = "trava louka hvozd hlina cesta skala dlazba snih popel lava jeskyne mozaika pisek".split()
c = Image.new('RGB', (512, 512 * len(n))); h = Image.new('L', c.size)
for i, k in enumerate(n): c.paste(Image.open(f'/tmp/g_{k}.ppm'), (0, 512 * i)); h.paste(Image.open(f'/tmp/g_{k}_h.pgm'), (0, 512 * i))
c.save('../assets/zem.webp', quality=84, method=5); h.save('../assets/zem_h.webp', quality=70, method=5); Image.open('/tmp/fx.ppm').save('../assets/fx.webp', quality=90, method=5)
P
