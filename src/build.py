# coding: utf-8
from pathlib import Path
import zipfile
src=Path(__file__).resolve().parent
home=src.parent
def get(name): return (src/name).read_text(encoding='utf8')
s=get('page.html')
for k in ('crown','pavel','vine'):
    s=s.replace('@@'+k.upper()+'@@',get(k+'.svg').strip())
s=s.replace('/*STYLE*/',get('style.css'))
s=s.replace('/*LOGIC*/','\n'.join(get(f+'.js') for f in ('rules','lines','game')))
(home/'index.html').write_bytes(s.encode('utf8'))
with zipfile.ZipFile(home.parent/'Mamenka.zip','w',compression=zipfile.ZIP_DEFLATED) as z:
    for p in [home/'index.html',home/'README.txt']+sorted(src.glob('*.*')):
        z.write(p,p.relative_to(home).as_posix())
print('OK',len(s))
