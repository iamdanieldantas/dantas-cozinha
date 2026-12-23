"""Validate preparation imagery, provenance and minimum recipe coverage."""
import json
import re
from pathlib import Path
from urllib.parse import urlparse
ROOT=Path(__file__).resolve().parents[1]

def load_photos(source):
    data=json.loads((ROOT/'content/recipe-photos.json').read_text(encoding='utf-8'))
    recipes={r['id']:r for r in source['recipes']}
    assert set(data['recipes'])==set(recipes), 'Missing recipe photo audit'
    assets=data['assets']
    for id,photo in assets.items():
        assert re.fullmatch(r'assets/recipe-photos/[a-z0-9]+\.webp', photo['src']), id
        f=ROOT/photo['src']
        assert f.is_file() and 0<f.stat().st_size<=100_000, id
        assert f.read_bytes()[:4]==b'RIFF' and f.read_bytes()[8:12]==b'WEBP', id
        assert all(photo.get(k) for k in ('caption','width','height')), id
        assert all(type(photo[k]) is int and photo[k]>0 for k in ('width','height')), id
        if photo.get('kind')=='generated':
            assert photo.get('origin') and not any(photo.get(k) for k in ('author','license','url','licenseUrl')),id
        else:
            assert photo.get('kind') in (None,'photo'),id
            assert all(photo.get(k) for k in ('author','license','url','licenseUrl')),id
            assert photo['license'] in ('CC BY 2.0','CC BY-SA 2.0','CC BY-SA 3.0','CC BY-SA 4.0','CC0 1.0','Domínio público'),id
            assert urlparse(photo['url']).scheme=='https' and urlparse(photo['url']).hostname=='commons.wikimedia.org',id
            assert urlparse(photo['licenseUrl']).scheme=='https',id
    used=set()
    for id,entries in data['recipes'].items():
        steps=set(); recipe_assets=set()
        for e in entries:
            step=e['step']; ids=e['photos']
            assert type(step) is int and 1<=step<=len(recipes[id]['steps']) and step not in steps,id
            assert e['target'].strip(),id
            assert len(ids)==len(set(ids)) and set(ids)<=set(assets) and not (recipe_assets&set(ids)),id
            steps.add(step); recipe_assets.update(ids)
        assert len(recipe_assets)>=2, f'{id}: mínimo de duas imagens de preparo distintas'
        used.update(recipe_assets)
        assert sum((ROOT/assets[x]['src']).stat().st_size for x in recipe_assets)<=500_000,id
    assert used==set(assets),'Unused photo asset'
    return data
