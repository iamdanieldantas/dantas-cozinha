"""Public Angular data must match canonical sources without editorial leakage."""
import json
from pathlib import Path
import sys
import tempfile
import unittest
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'scripts'))
from build_angular_data import build
from build_dataset import assemble

class AngularDataTests(unittest.TestCase):
    def test_public_domain_projection_is_complete_and_excludes_queue(self):
        source=assemble()
        with tempfile.TemporaryDirectory() as folder:
            dest=Path(folder)
            build(dest)
            data={}
            for name in ('site','recipes','school','discovery','curation'):
                domain=json.loads((dest/(name+'.json')).read_text())
                self.assertFalse(set(data)&set(domain))
                data.update(domain)
            expected={key:source[key] for key in ('siteName','generatedAt','recipes','techniques','workshops','videos','curatedDiscoveries')}
            self.assertEqual(data,expected)
            learning=json.loads((dest/'recipe-learning.json').read_text())
            self.assertEqual(learning,json.loads((ROOT/'content/recipe-learning.json').read_text()))
            self.assertEqual(set(learning['classification']),{r['id'] for r in source['recipes']})
            self.assertEqual([c['id'] for c in learning['categories']],['entrada','principal','sobremesa'])
            photo_data=json.loads((ROOT/'content/recipe-photos.json').read_text())
            self.assertEqual(set(photo_data['recipes']),{r['id'] for r in source['recipes']})
            for r in source['recipes']:
                expected={str(e['step']):[photo_data['assets'][id] for id in e['photos']] for e in photo_data['recipes'][r['id']] if e['photos']}
                self.assertEqual(json.loads((dest/'recipe-photos'/(r['id']+'.json')).read_text()),expected)
            self.assertTrue(all('media' not in g for gs in learning['guides'].values() for g in gs))
            self.assertFalse({'curatedQueue','releaseHistory','curationPolicy'} & set(data))
