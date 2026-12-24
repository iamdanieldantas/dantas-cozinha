"""Editorial contract for the modular Escola content and discovery UI."""
import json
from pathlib import Path
import re
import unittest

ROOT=Path(__file__).resolve().parents[1]

class SchoolEditorialTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        raw=(ROOT/"assets/data.js").read_text(encoding="utf-8")
        cls.data=json.loads(re.sub(r";\s*$","",re.sub(r"^window\.DANTAS_DATA\s*=\s*","",raw)))

    def test_each_lesson_has_appropriate_optional_learning_resource(self):
        lessons=self.data["techniques"]
        self.assertTrue(lessons)
        allowed={"bullets","steps","callout","image","workflow","orgchart","glossary","family"}
        for lesson in lessons:
            with self.subTest(lesson=lesson["id"]):
                blocks=lesson.get("contentBlocks",[])
                self.assertGreaterEqual(len(blocks),1)
                for block in blocks:
                    self.assertIn(block["type"],allowed)
                    if block["type"] in {"bullets","steps","workflow","orgchart","glossary","family"}:
                        self.assertTrue(block.get("items"))
                    if block["type"]=="image":
                        self.assertTrue(block.get("alt") and block.get("src"))
                        if block["src"].startswith("assets/school-"):
                            self.assertTrue((ROOT/block["src"]).is_file())
                    if block["type"]=="family":
                        for item in block["items"]:
                            self.assertTrue(item.get("term") and item.get("definition") and item.get("children"))
                            for child in item["children"]:
                                self.assertTrue(child.get("name") and child.get("detail"))

    def test_all_lessons_have_distinct_local_images(self):
        manifest=json.loads((ROOT/"content/recipe-photos.json").read_text(encoding="utf-8"))["assets"]
        known={photo["src"]:photo for photo in manifest.values()}
        for lesson in self.data["techniques"]:
            with self.subTest(lesson=lesson["id"]):
                sections=[b for section in lesson["lesson"] for b in section.get("blocks",[]) if b["type"]=="image"]
                images=sections+[b for b in lesson.get("contentBlocks",[]) if b["type"]=="image"]
                self.assertTrue(sections)
                self.assertGreaterEqual(len({b["src"] for b in images}),2)
                for b in images:
                    self.assertTrue(b.get("alt") and b.get("caption"))
                    src=b["src"]
                    self.assertRegex(src,r"^(?:assets/school-[a-z-]+\.svg|assets/recipe-photos/[a-z0-9]+\.webp)$")
                    self.assertTrue((ROOT/src).is_file(),src)
                    if src.endswith(".webp"):
                        self.assertIn(src,known)
                        self.assertEqual(b.get("kind")=="generated",known[src].get("kind")=="generated")
                        if known[src].get("kind")!="generated":
                            self.assertIn(known[src]["license"],("Pexels","CC0 1.0","Domínio público"))
                    else:
                        self.assertLessEqual((ROOT/src).stat().st_size,100_000)

    def test_school_search_and_filter_controls_present(self):
        html=(ROOT/"index.html").read_text(encoding="utf-8")
        app=(ROOT/"assets/app.js").read_text(encoding="utf-8")
        for marker in ['id="school-search"','id="school-filters"','id="school-count"']:
            self.assertIn(marker,html)
        self.assertIn("renderSchoolFilters",app)
        self.assertIn("selectedSchoolSearch",app)
        self.assertIn("school-deep-dive",app)

if __name__=="__main__":
    unittest.main()
