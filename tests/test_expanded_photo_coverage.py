"""All published recipes must have four distinct preparation photos and a final image."""
import copy
import json
import unittest
from pathlib import Path
from unittest.mock import patch
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'scripts'))
from validate_recipe_photos import load_photos


class ExpandedPhotoCoverageTests(unittest.TestCase):
    def setUp(self):
        self.source=json.loads((ROOT/'content/recipes.json').read_text(encoding='utf-8'))
        self.photos=json.loads((ROOT/'content/recipe-photos.json').read_text(encoding='utf-8'))

    def test_every_recipe_has_four_distinct_photos_and_final_result(self):
        self.assertEqual(set(self.photos['recipes']), {r['id'] for r in self.source['recipes']})
        for recipe in self.source['recipes']:
            rid=recipe['id']
            with self.subTest(recipe=rid):
                entries=self.photos['recipes'][rid]
                paths={self.photos['assets'][key]['src'] for entry in entries for key in entry['photos']}
                self.assertGreaterEqual(len(paths),4)
                self.assertTrue(any(entry['step']==len(recipe['steps']) and entry['photos'] for entry in entries))
        load_photos(self.source)

    def test_validator_rejects_incomplete_coverage(self):
        recipe=next(r for r in self.source['recipes'] if len(r['steps'])>1)
        rid=recipe['id']
        final_step=len(recipe['steps'])
        def single_photo(entries):
            entry=next(e for e in entries if e['photos'])
            return [dict(entry,photos=entry['photos'][:1])]
        def without_final_photo(entries):
            final=next(e for e in entries if e['step']==final_step)
            remaining=[e for e in entries if e['step']!=final_step]
            if remaining:
                remaining[0]['photos'].extend(final['photos'])
            else:
                remaining=[dict(final,step=1)]
            return remaining
        for change,message in [(single_photo,'mínimo de quatro'),(without_final_photo,'última etapa')]:
            manifest=copy.deepcopy(self.photos)
            manifest['recipes'][rid]=change(manifest['recipes'][rid])
            original_read=Path.read_text
            def read(path,*args,**kwargs):
                if path==ROOT/'content/recipe-photos.json':
                    return json.dumps(manifest)
                return original_read(path,*args,**kwargs)
            with self.subTest(message=message), patch.object(Path,'read_text',read):
                with self.assertRaisesRegex(AssertionError,message):
                    load_photos(self.source)

if __name__=='__main__':
    unittest.main()
