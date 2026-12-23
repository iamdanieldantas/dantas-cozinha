"""Verify static recipe pages and sitemap generated from editorial sources."""
from pathlib import Path
import sys
import tempfile
import unittest
import xml.etree.ElementTree as ET

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"scripts"))
from build_dataset import assemble
from build_recipe_pages import generate, BASE
from validate_recipe_photos import load_photos


class RecipePagesTests(unittest.TestCase):
    def test_generate_every_recipe_and_sitemap(self):
        with tempfile.TemporaryDirectory() as tmp:
            out=Path(tmp)
            recipes=assemble()["recipes"]
            self.assertEqual(generate(out),len(recipes))
            sitemap=ET.parse(out/"sitemap.xml").getroot()
            ns={"s":"http://www.sitemaps.org/schemas/sitemap/0.9"}
            locs=[x.text for x in sitemap.findall(".//s:loc",ns)]
            self.assertEqual(len(locs),len(recipes)+1)
            self.assertIn(BASE,locs)
            data=load_photos(assemble())
            self.assertFalse((out/"licencas-de-imagens"/"index.html").exists())
            for recipe in recipes:
                page=out/"receitas"/recipe["id"]/"index.html"
                self.assertTrue(page.is_file())
                html=page.read_text(encoding="utf-8")
                self.assertIn('application/ld+json',html)
                self.assertIn('rel="canonical"',html)
                self.assertIn('#receita/'+recipe["id"],html)
                refs=[key for step in data["recipes"][recipe["id"]] for key in step["photos"]]
                self.assertGreaterEqual(len(set(refs)),2)
                self.assertEqual(html.count('class="recipe-step-photo"'),len(refs))
                self.assertNotIn('Fonte da foto',html)
                self.assertNotIn('<summary>Fotos da etapa',html)
                self.assertNotIn('<summary>Modo de preparo',html)
                self.assertIn('<section class="panel prep-panel" aria-labelledby="prep-title">',html)
                self.assertNotIn('<details class="panel prep-panel"',html)
                self.assertNotIn('licencas-de-imagens/',html)
                self.assertNotIn('Licenças de imagens',html)
                for key in refs:
                    photo=data["assets"][key]
                    self.assertIn(photo["src"],html)
                    if photo.get("kind")=="generated":
                        self.assertIn("Imagem demonstrativa gerada por IA",html)
                    else:
                        self.assertIn(photo["license"],('Pexels','CC0 1.0','Domínio público'))
                        self.assertNotIn(photo["url"],html)
                        self.assertNotIn(photo["licenseUrl"],html)
                        self.assertNotIn(photo["author"],html)

if __name__=="__main__":
    unittest.main()
