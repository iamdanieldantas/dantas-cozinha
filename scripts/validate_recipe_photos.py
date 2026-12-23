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
    for recipe in recipes.values():
        license_url=recipe.get('imageLicenseUrl') or ''
        host=urlparse(recipe.get('image','')).hostname
        assert 'creativecommons.org/licenses/by' not in license_url, f"{recipe['id']}: capa exige atribuição"
        assert host in ('images.pexels.com','images.unsplash.com') or license_url.startswith('https://creativecommons.org/publicdomain/'), f"{recipe['id']}: licença da capa deve permitir uso sem atribuição"
    assets=data['assets']
    assert len({photo['src'] for photo in assets.values()})==len(assets), 'Duplicate image paths'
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
            assert photo['license'] in ('Pexels','CC0 1.0','Domínio público'), f'{id}: licença com atribuição não pode ser publicada nesta interface'
            assert urlparse(photo['url']).scheme=='https' and urlparse(photo['licenseUrl']).scheme=='https',id
            if photo['license']=='Pexels':
                pid=photo.get('stockId')
                assert type(pid) is int and pid>0,id
                assert urlparse(photo['url']).hostname=='www.pexels.com' and photo['url'].rstrip('/').endswith('-'+str(pid)),id
                assert photo['licenseUrl']=='https://www.pexels.com/license/' and photo['src']==f'assets/recipe-photos/stock{pid}.webp',id
            else:
                assert urlparse(photo['url']).hostname=='commons.wikimedia.org',id
    used=set()
    for id,entries in data['recipes'].items():
        steps=set(); recipe_assets=set()
        for e in entries:
            step=e['step']; ids=e['photos']
            assert type(step) is int and 1<=step<=len(recipes[id]['steps']) and step not in steps,id
            assert e['target'].strip(),id
            assert len(ids)==len(set(ids)) and set(ids)<=set(assets) and not (recipe_assets&set(ids)),id
            steps.add(step); recipe_assets.update(ids)
        assert len(recipe_assets)>=4, f'{id}: mínimo de quatro imagens de preparo distintas'
        assert any(e['step']==len(recipes[id]['steps']) and e['photos'] for e in entries), f'{id}: imagem do resultado final obrigatória na última etapa'
        used.update(recipe_assets)
        assert sum((ROOT/assets[x]['src']).stat().st_size for x in recipe_assets)<=500_000,id
    assert used==set(assets),'Unused photo asset'
    return data
