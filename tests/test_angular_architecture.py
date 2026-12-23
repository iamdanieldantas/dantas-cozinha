"""Executable architecture boundaries for the Angular feature-first frontend."""
import re
import unittest
from pathlib import Path

APP = Path(__file__).resolve().parents[1] / "angular/src/app"
IMPORT = re.compile(r"""(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)['"]([^'"]+)['"]""")
ALIAS = {"@core/": "core/", "@features/": "features/", "@shared/": "shared/", "@layout/": "layout/"}

def resolve(source, spec):
    if spec.startswith("."):
        target = source.parent / spec
    else:
        prefix = next((p for p in ALIAS if spec.startswith(p)), None)
        if prefix is None:
            return None
        target = APP / ALIAS[prefix] / spec[len(prefix):]
    target = target.resolve()
    if not target.suffix == ".ts":
        target = Path(str(target) + ".ts")
    return target

class AngularArchitectureTests(unittest.TestCase):
    def setUp(self):
        self.files = sorted(APP.rglob("*.ts"))
        self.graph = {p.resolve(): set() for p in self.files}

    def test_feature_first_layout_and_colocated_templates(self):
        self.assertEqual({p.name for p in APP.glob("*.ts")}, {"app.config.ts", "app.routes.ts"})
        for path in self.files:
            parts = path.relative_to(APP).parts
            if path.name.endswith((".page.ts", ".component.ts")):
                html = path.with_suffix(".html")
                self.assertTrue(html.is_file(), path)
                self.assertIn(f"templateUrl:", path.read_text())
                self.assertIn(html.name, path.read_text())
                self.assertEqual(path.parent.name, path.name.split(".")[0])
            if parts[0] == "features" and "pages" in parts:
                self.assertTrue(path.name.endswith(".page.ts"), path)
            if parts[0] == "features" and "domain" in parts:
                self.assertNotIn("@angular/", path.read_text(), path)

    def test_dependencies_resolve_and_obey_boundaries(self):
        for source in self.files:
            origin = source.relative_to(APP).parts
            for spec in IMPORT.findall(source.read_text()):
                target = resolve(source, spec)
                if target is None:
                    continue
                self.assertTrue(target.is_file(), f"{source}: {spec}")
                dest = target.relative_to(APP).parts
                self.graph[source.resolve()].add(target)
                if origin[0] == "shared":
                    self.assertEqual(dest[0], "shared", source)
                if origin[0] == "core":
                    self.assertIn(dest[0], ("core", "shared"), source)
                if origin[0] == "features":
                    self.assertNotEqual(dest[0], "layout", source)
                    if len(dest) > 2 and dest[0] == "features":
                        if dest[2] == "pages":
                            entry = {"recipes": "recipe-pages.ts", "school": "school-pages.ts", "discovery": "discovery-pages.ts"}
                            self.assertEqual(origin, ("features", dest[1], entry.get(dest[1])), f"Page-to-page dependency: {source}")
                            self.assertEqual(dest[1], origin[1], "Lazy entry must only export its own pages")
                    if origin[2] == "domain":
                        self.assertTrue(dest[0] == "shared" or (dest[0] == "features" and dest[2] == "domain"), source)
                    if origin[2] == "data-access":
                        self.assertTrue(dest[0] in ("core", "shared") or (dest[0] == "features" and dest[2] in ("domain", "data-access")), source)
                if origin[0] == "layout" and dest[0] == "features":
                    self.assertIn(dest[2], ("data-access", "domain"), source)
        visiting, visited = set(), set()
        def walk(node):
            self.assertNotIn(node, visiting, f"Circular dependency: {node}")
            if node in visited:
                return
            visiting.add(node)
            for child in self.graph[node]:
                walk(child)
            visiting.remove(node)
            visited.add(node)
        for node in self.graph:
            walk(node)

    def test_browser_data_and_storage_are_centralized(self):
        for path in self.files:
            relative=path.relative_to(APP).as_posix()
            content=path.read_text()
            if re.search(r"\blocalStorage\b", content):
                self.assertTrue(relative.startswith(("core/storage/", "core/privacy/")), relative)
            if re.search(r"\bfetch\s*\(", content):
                self.assertEqual(relative, "core/data/public-data-loader.service.ts")
        routes=(APP/"app.routes.ts").read_text()
        self.assertIn("loadComponent", routes)
        self.assertNotRegex(routes, r"\bcomponent\s*:")
