"""Recipe editorial contract and audit coverage."""
import sys
from pathlib import Path
import unittest

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"scripts"))
from audit_recipes import load_recipes, inspect_recipe, report


class RecipeEditorialTests(unittest.TestCase):
    def test_recipe_ingredients_and_preparation_are_complete(self):
        recipes=load_recipes()
        self.assertTrue(recipes)
        for recipe in recipes:
            with self.subTest(recipe=recipe["id"]):
                issues=inspect_recipe(recipe)
                self.assertFalse([x for x in issues if "ingrediente" in x or "preparo ausente" in x or "rendimento inválido" in x],issues)

    def test_audit_includes_all_recipes(self):
        recipes=load_recipes()
        markdown=report()
        for recipe in recipes:
            self.assertIn(recipe["title"],markdown)

    def test_recipe_page_does_not_display_image_provenance(self):
        app=(ROOT/"assets/app.js").read_text(encoding="utf-8")
        self.assertNotIn("function imageAttribution",app)
        self.assertNotIn("imageAttribution(r)",app)
        footer=(ROOT/"angular/src/app/layout/site-footer/site-footer.component.html").read_text(encoding="utf-8")
        self.assertNotIn("licencas-de-imagens",footer)

    def test_image_rights_remain_in_editorial_source(self):
        import json
        data=json.loads((ROOT/"content/recipe-photos.json").read_text(encoding="utf-8"))
        for photo in data["assets"].values():
            if photo.get("kind")!="generated":
                self.assertIn(photo["license"],("Pexels","CC0 1.0","Domínio público"))
                self.assertTrue(photo["author"])
                self.assertTrue(photo["url"].startswith("https://"))
                self.assertTrue(photo["licenseUrl"].startswith("https://"))

if __name__=="__main__":
    unittest.main()
