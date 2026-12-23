"""Validate Angular-only editorial taxonomy and optional learning guides."""
from pathlib import Path
import json
import re

ROOT=Path(__file__).resolve().parents[1]
def load(source):
    data=json.loads((ROOT/'content/recipe-learning.json').read_text(encoding='utf-8'))
    recipes={r['id']:r for r in source['recipes']}
    lessons={t['id'] for t in source['techniques']}
    cats={c['id']:c for c in data['categories']}
    assert len(cats)==len(data['categories']), 'Duplicate category'
    for c in cats.values():
        assert c['label'] and len(c['subcategories'])==len(set(c['subcategories'])), 'Invalid categories'
    assert set(data['classification'])==set(recipes), 'Classify each published recipe exactly once'
    for id, item in data['classification'].items():
        assert item['category'] in cats and item['subcategory'] in cats[item['category']]['subcategories'], id
        assert len(item['lessons'])==len(set(item['lessons'])) and set(item['lessons'])<=lessons, id
    for id, guides in data['guides'].items():
        assert id in recipes, id
        steps=set()
        for guide in guides:
            step=guide['step']
            assert type(step) is int and 1<=step<=len(recipes[id]['steps']) and step not in steps, id
            steps.add(step)
            assert all(isinstance(guide.get(k),str) and guide[k].strip() for k in ('point','mistake','correction')), id
            if 'media' in guide:
                media=guide['media']
                assert media['type'] in ('image','video'), id
                ext='webp' if media['type']=='image' else 'mp4'
                assert re.fullmatch(r'assets/recipe-guides/[a-z0-9-]+\.'+ext,media['src']), id
                f=ROOT/media['src']
                assert f.is_file() and 0 < f.stat().st_size <= (100_000 if ext=='webp' else 500_000), id
                assert all(isinstance(media.get(k),str) and media[k].strip() for k in ('alt','credit','rights')), id
                if ext=='mp4': assert media.get('transcript','').strip(), id
    return data
