"""Materialize the explicitly selected Pexels photographs before build/QA.

No external requests are made by the published recipe UI for preparation photos.
Only allow fixed Pexels CDN IDs from the editorial manifest. Fail closed on
invalid format, dimensions, response size or download failure.
"""
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import struct
from urllib.request import Request, urlopen
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
MAX_BYTES = 100_000

def dimensions(raw):
    if len(raw) < 30 or raw[:4] != b'RIFF' or raw[8:12] != b'WEBP':
        raise ValueError('Expected WebP')
    chunk = raw[12:16]
    if chunk == b'VP8X':
        return (1 + int.from_bytes(raw[24:27], 'little'), 1 + int.from_bytes(raw[27:30], 'little'))
    if chunk == b'VP8 ' and raw[23:26] == b'\x9d\x01\x2a':
        w,h = struct.unpack_from('<HH', raw, 26)
        return (w & 0x3fff, h & 0x3fff)
    if chunk == b'VP8L' and raw[20] == 0x2f:
        v = int.from_bytes(raw[21:25], 'little')
        return ((v & 0x3fff)+1, ((v >> 14) & 0x3fff)+1)
    raise ValueError('Unsupported WebP frame')

def validate_bytes(raw, size):
    if not 0 < len(raw) <= MAX_BYTES or dimensions(raw) != size:
        raise ValueError('Stock photo exceeds budget or has unexpected dimensions')

def prepare(photo):
    pid=photo['stockId']
    if type(pid) is not int or pid <= 0 or photo['src'] != f'assets/recipe-photos/stock{pid}.webp':
        raise ValueError('Invalid stock image path')
    if photo.get('license') != 'Pexels' or photo.get('licenseUrl') != 'https://www.pexels.com/license/':
        raise ValueError('Unexpected stock license')
    w,h=photo['width'],photo['height']
    if type(w) is not int or type(h) is not int or not 1 <= w <= 1000 or not 1 <= h <= 1000:
        raise ValueError('Invalid stock size')
    target=ROOT/photo['src']
    if target.exists():
        validate_bytes(target.read_bytes(), (w,h))
        return
    # Pexels image CDN supports the explicit WebP format and a fixed resize.
    # Do not follow arbitrary URLs supplied in content.
    for quality in (68, 55, 42):
        url=f'https://images.pexels.com/photos/{pid}/pexels-photo-{pid}.jpeg?fm=webp&cs=tinysrgb&fit=crop&crop=entropy&w={w}&h={h}&q={quality}'
        with urlopen(Request(url,headers={'User-Agent':'DantasCozinhaAssetBuild/1.0','Accept':'image/webp'}),timeout=20) as response:
            if urlparse(response.geturl()).hostname != 'images.pexels.com':
                raise ValueError('Unexpected CDN redirect')
            raw=response.read(MAX_BYTES+1)
        if len(raw) > MAX_BYTES:
            continue
        validate_bytes(raw,(w,h))
        target.parent.mkdir(parents=True,exist_ok=True)
        tmp=target.with_suffix('.tmp')
        tmp.write_bytes(raw)
        tmp.replace(target)
        return
    raise ValueError(f'Photo {pid}: cannot meet transfer budget')

def prepare_all():
    data=json.loads((ROOT/'content/recipe-photos.json').read_text(encoding='utf-8'))
    photos=[p for p in data['assets'].values() if p.get('license')=='Pexels']
    with ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(prepare,photos))
    print(f'Stock photos verified: {len(photos)}')

if __name__=='__main__':
    prepare_all()
