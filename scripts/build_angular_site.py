"""Generate and validate the Angular Pages artifact from canonical content."""
from pathlib import Path
import gzip
import hashlib
import json
import shutil
import subprocess
import sys
from build_angular_data import build
from build_recipe_pages import generate

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / 'angular'
OUT = APP / 'dist/browser'

def transfer(path):
    return len(gzip.compress(path.read_bytes(), compresslevel=9, mtime=0))

def audit(out):
    # Existing legacy budgets are unchanged; Angular adds a separate framework
    # budget and measures both initial assets and the entire public JSON corpus.
    datasets = list((out/'data').glob('*.json'))
    assert {p.stem for p in datasets} == {'site','recipes','school','discovery','curation','recipe-learning'}
    data_size = sum(map(transfer,datasets))
    initial = sum(transfer(p) for p in [*(out.glob('main-*.js')),*(out.glob('styles-*.css'))])
    lazy = sum(transfer(p) for p in out.glob('chunk-*.js'))
    if not initial or not lazy:
        raise ValueError('Missing initial or lazy Angular chunks')
    print(f'Angular shell: {initial}/92000 gzip bytes; lazy chunks: {lazy}/28000; public data: {data_size}/45000')
    if initial>92000 or lazy>28000 or data_size>45000:
        raise ValueError('Angular transfer budget exceeded')
    for p in datasets:
        payload=json.loads(p.read_text(encoding='utf-8'))
        if any(k in payload for k in ('curatedQueue','releaseHistory','curationPolicy')):
            raise ValueError(f'Internal editorial metadata leaked into {p.name}')
    # Preparation photos and per-recipe metadata are loaded only when a detail opens.
    for p in (out/'data/recipe-photos').glob('*.json'):
        if transfer(p)>3000:
            raise ValueError(f'Per-recipe photo metadata budget exceeded: {p.name}')
    if (out/'assets/data.js').exists() or (out/'assets/app.js').exists():
        raise ValueError('Legacy monolithic bundle is not a public Angular asset')

def service_worker(out):
    shell = ['index.html','manifest.webmanifest',
             *sorted(p.name for p in out.glob('*.js')),
             *sorted(p.name for p in out.glob('*.css')),
             *sorted(p.relative_to(out).as_posix() for p in (out/'data').glob('*.json')),
             *sorted(p.relative_to(out).as_posix() for p in (out/'assets').glob('*.svg'))]
    signature=hashlib.sha256(b''.join((out/p).read_bytes() for p in shell)).hexdigest()[:16]
    template=(APP/'src/sw.template.js').read_text(encoding='utf-8')
    (out/'sw.js').write_text(template.replace('__CACHE_VERSION__',signature).replace('__PUBLIC_SHELL__',json.dumps(['./',*shell])),encoding='utf-8')

def main():
    subprocess.run([sys.executable,str(ROOT/'scripts/build_angular_data.py')],check=True)
    subprocess.run(['npm','run','build'],cwd=APP,check=True)
    generate(OUT)
    service_worker(OUT)
    (OUT/'.nojekyll').touch()
    audit(OUT)
    print(f'Angular Pages artifact: {OUT.relative_to(ROOT)}')
if __name__=='__main__':
    main()
