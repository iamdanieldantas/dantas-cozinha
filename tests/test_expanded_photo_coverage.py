"""Prevent regressions in expanded visual coverage during the editorial migration."""
import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
# Existing editorial backlog only; new recipes must satisfy the full target.
PENDING_MINIMUM = {
    "curadoria-bruschetta-de-tomate": 3,
    "curadoria-salada-caprese-classica": 3,
    "curadoria-guacamole": 3,
    "curadoria-salada-de-grao-de-bico-com-frango-no-pote": 3,
    "curadoria-risoto-de-funghi": 3,
    "curadoria-escondidinho-de-mandioca-com-carne-seca": 3,
    "curadoria-bolo-de-cenoura-com-cobertura-de-chocolate": 3,
    "curadoria-brigadeiro": 2,
    "curadoria-pudim-de-leite": 2,
    "curadoria-bolo-classico-de-chocolate": 3,
    "curadoria-cookie-brownie": 3,
    "curadoria-pao-de-queijo": 2,
    "curadoria-macarrao-molho-tomate-pressao": 2,
    "curadoria-brownie-chocolate-queijo-flavio-federico": 3,
    "curadoria-bolo-de-fuba": 3,
    "aula-cantinho-mini-burger": 3,
    "aula-cantinho-prime-rib": 2,
    "aula-cantinho-cookie-skillet": 3,
    "adaptacao-brownie-forma-20x30": 3,
    "selecao-2026-11-09-bolo-cenoura-especiarias": 3,
    "torta-basca-cremosa": 3
}
PENDING_LAST = set([
    "curadoria-salada-de-grao-de-bico-com-frango-no-pote",
    "curadoria-cookie-brownie",
    "curadoria-brownie-chocolate-queijo-flavio-federico",
    "aula-cantinho-prime-rib",
    "aula-cantinho-cookie-skillet"
])

class ExpandedPhotoCoverageTests(unittest.TestCase):
    def test_photo_coverage_does_not_regress(self):
        recipes = json.loads((ROOT / 'content/recipes.json').read_text(encoding='utf-8'))['recipes']
        photos = json.loads((ROOT / 'content/recipe-photos.json').read_text(encoding='utf-8'))
        for recipe in recipes:
            rid = recipe['id']
            with self.subTest(recipe=rid):
                entries = photos['recipes'][rid]
                keys = {key for entry in entries for key in entry['photos']}
                self.assertGreaterEqual(len(keys), PENDING_MINIMUM.get(rid, 4))
                if rid not in PENDING_LAST:
                    self.assertTrue(any(entry['step'] == len(recipe['steps']) and entry['photos'] for entry in entries))

if __name__ == '__main__':
    unittest.main()
