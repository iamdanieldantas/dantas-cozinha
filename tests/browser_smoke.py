"""Smoke tests desktop/mobile baseados nos dados reais, sem números fixos."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import os
import json
import sys
from functools import partial
from urllib.parse import unquote
from pathlib import Path
import threading
from urllib.parse import quote

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
os.chdir(ROOT)


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def run(angular=False):
    directory = ROOT / 'angular/dist/browser' if angular else ROOT
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(directory)))
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    base = f"http://127.0.0.1:{server.server_port}/index.html"
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(headless=True, args=["--no-sandbox"], executable_path=os.environ.get("PLAYWRIGHT_CHROMIUM_EXECUTABLE") or None)
            errors = []
            desktop = browser.new_page(viewport={"width": 1440, "height": 900})
            desktop.on("pageerror", lambda err: errors.append(str(err)))
            desktop.route("https://**/*", lambda route: route.abort())
            def go(page, url):
                page.goto(url, wait_until="domcontentloaded")
                if angular:
                    section = unquote(url.split("#")[-1]).lstrip("/").split("/")[0] if "#" in url else "inicio"
                    page.locator(f'[data-view="{section}"]').wait_for()
            go(desktop, base + "#receitas")
            desktop.locator("#recipe-list .recipe-card").first.wait_for()
            data = (json.loads((ROOT / "content/recipes.json").read_text()) | json.loads((ROOT / "content/school.json").read_text()) | json.loads((ROOT / "content/curation.json").read_text()) | json.loads((ROOT / "content/discovery.json").read_text())) if angular else desktop.evaluate("window.DANTAS_DATA")
            recipes = data["recipes"]
            discoveries = data["curatedDiscoveries"]
            techniques = data["techniques"]
            assert recipes, "O catálogo de receitas está vazio"
            assert techniques, "A Escola está vazia"

            if angular:
                go(desktop, base + "#inicio")
            assert desktop.locator("#home-recipes .recipe-card").count() == min(3, len(recipes))
            if angular:
                go(desktop, base + "#receitas")
            assert desktop.locator("#recipe-list .recipe-card").count() == len(recipes)
            assert desktop.locator("#recipe-list .curated-card").count() == 0
            latest_recipe = sorted(recipes, key=lambda item: item.get("createdAt", ""), reverse=True)[0]
            assert latest_recipe["title"] in desktop.locator("#recipe-list .recipe-card").first.inner_text()
            assert desktop.locator("#curation-list .curation-card").count() == len(discoveries)
            assert desktop.locator("#curation-list .curation-card a[href^='https://']").count() == len(discoveries)
            assert desktop.locator("#curation-list .curation-ingredients li").count() == sum(
                len(item["mainIngredients"]) for item in discoveries
            ), "Ingredientes da curadoria não correspondem aos dados"
            assert desktop.locator("#curation-list .detail-steps").count() == 0

            example = recipes[0]
            search = example["title"].split()[0]
            desktop.locator("#recipe-search").fill(search)
            assert desktop.locator("#recipe-list .recipe-card").count() >= 1
            desktop.locator("#recipe-search").fill("")
            desktop.locator(
                f"#recipe-list button.inline-link[data-recipe='{example['id']}']"
            ).click()
            desktop.locator('[data-view="receita"]').wait_for()
            assert desktop.locator('[data-view="receita"]').is_visible()
            assert desktop.locator("#recipe-detail h1").inner_text() == example["title"]
            assert desktop.locator("#ingredients-list .ingredient-entry").count() == len(example["ingredients"])
            assert desktop.locator("#recipe-detail .detail-steps li").count() == len(example["steps"])
            servings = int(example["servings"])
            assert desktop.locator("#serving-number").inner_text() == str(servings)
            desktop.locator("#serving-plus").click()
            expect(desktop.locator("#serving-number")).to_have_text(str(min(40, servings + 1)))
            desktop.locator("#recipe-note").fill("Teste de persistência e navegação.")
            desktop.locator(".detail-back").click()
            desktop.locator('[data-view="receitas"]').wait_for()
            assert desktop.locator('[data-view="receitas"]').is_visible()
            go(desktop, base + "#receita/" + quote(example["id"]))
            assert desktop.locator("#recipe-detail h1").inner_text() == example["title"]
            expect(desktop.locator("#recipe-note")).to_have_value("Teste de persistência e navegação.")

            go(desktop, base + "#inicio")
            assert desktop.locator("#home-learning-progress").inner_text()
            go(desktop, base + "#buscar")
            desktop.locator("#unified-search").fill(example["title"].split()[0])
            assert desktop.locator("#unified-results .unified-result").count() >= 1
            # Search must open the standalone lesson, not the former inline accordion.
            desktop.locator('[data-search-kind="aulas"]').click()
            desktop.locator("#unified-search").fill(techniques[0]["title"])
            result = desktop.locator(f'[data-unified-open="{techniques[0]["id"]}"][data-unified-type="aula"]')
            result.wait_for()
            result.click()
            desktop.locator("#school-lesson-detail h1").wait_for()
            assert desktop.locator('[data-view="aula"]').is_visible()
            assert desktop.locator("#school-lesson-detail h1").inner_text() == techniques[0]["title"]
            assert desktop.evaluate("location.hash").replace("#/", "#", 1) == "#aula/" + techniques[0]["id"]
            go(desktop, base + "#tecnicas")
            assert desktop.locator("#school-progress-bar").get_attribute("aria-valuenow") is not None
            categories = list(dict.fromkeys(item["category"] for item in techniques))
            assert desktop.locator("#school-filters .school-module-card").count() == len(categories)
            assert desktop.locator("#tech-grid .school-lesson-link").count() == 0
            assert desktop.locator('#school-filters [data-school-category="todas"]').count() == 1
            covers = desktop.locator("#school-filters .school-module-card img").all()
            assert len(covers) == len(categories)
            for cover in covers:
                cover.evaluate("img => img.loading = 'eager'")
                cover.evaluate("img => img.decode()")
                assert cover.evaluate("img => img.naturalWidth") > 0
            desktop.locator("#school-filters .school-module-card").first.click()
            desktop.locator("#tech-grid .school-lesson-link").first.wait_for()
            assert desktop.locator("#tech-grid .school-lesson-link").count() == sum(
                item["category"] == categories[0] for item in techniques)
            assert desktop.locator("#school-filters .school-module-toolbar a").count() == 1
            assert desktop.locator('#school-filters [data-school-category="modulos"].school-return-primary').count() == 1
            assert not desktop.locator("#school-next-lesson").is_visible()
            assert desktop.locator(".school-module-return").count() == 0
            desktop.locator("#tech-grid .school-lesson-link").first.click()
            desktop.locator("#school-lesson-detail h1").wait_for()
            assert desktop.locator('[data-view="aula"]').is_visible()
            assert desktop.locator("#school-lesson-detail h1").inner_text() == techniques[0]["title"]
            assert desktop.locator("#school-lesson-detail .tech-lesson").count() >= 3
            desktop.locator("[data-lesson-complete]").click()
            expect(desktop.locator("[data-lesson-complete]")).to_have_attribute("aria-pressed", "true")
            desktop.reload(wait_until="domcontentloaded")
            desktop.locator("[data-lesson-complete]").wait_for()
            expect(desktop.locator("[data-lesson-complete]")).to_have_attribute("aria-pressed", "true")
            desktop.locator("[data-lesson-complete]").click()
            desktop.go_back(wait_until="domcontentloaded")
            desktop.locator("#tech-grid .school-lesson-link").first.wait_for()
            assert desktop.locator("#tech-grid .school-lesson-link").count() == sum(
                item["category"] == categories[0] for item in techniques)
            desktop.locator('[data-school-category="modulos"]').click()
            desktop.locator("#school-filters .school-module-card").first.wait_for()
            # All lessons use the same hierarchy and sibling actions at both ends.
            for lesson in techniques:
                go(desktop, base + "#aula/" + lesson["id"])
                expect(desktop.locator("#school-lesson-detail h1")).to_have_text(lesson["title"])
                # Check the lesson's real image sequence and decode every local asset.
                blocks=[b for s in lesson["lesson"] for b in s.get("blocks",[])] + lesson.get("contentBlocks",[])
                expected_images=[b for b in blocks if b["type"]=="image"]
                assert len({b["src"] for b in expected_images})>=2
                images=desktop.locator("#school-lesson-detail .school-image img")
                expect(images).to_have_count(len(expected_images))
                for i, block in enumerate(expected_images):
                    image=images.nth(i)
                    expect(image).to_have_attribute("src",block["src"])
                    expect(image).to_have_attribute("alt",block["alt"])
                    expect(image).to_have_attribute("loading","lazy")
                    image.evaluate("img => img.loading = 'eager'")
                    image.evaluate("img => img.decode()")
                    assert image.evaluate("img => img.naturalWidth")>0,block["src"]
                    expect(image).to_be_visible()
                top = desktop.locator('[data-school-nav="top"]')
                bottom = desktop.locator('[data-school-nav="bottom"]')
                assert top.count() == bottom.count() == 1
                assert top.inner_text() == bottom.inner_text()
                module_lessons = [item for item in techniques if item["category"] == lesson["category"]]
                index = next(i for i, item in enumerate(module_lessons) if item["id"] == lesson["id"])
                for nav in (top, bottom):
                    assert nav.locator("[data-school-prev]").count() == int(index > 0)
                    assert nav.locator("[data-school-next]").count() == int(index < len(module_lessons) - 1)
                    assert nav.locator(".school-nav-dropdown, .school-breadcrumb, details").count() == 0
                    assert nav.locator('a[href="#tecnicas"],a[href="#/tecnicas"]').count() == 0
                    parent = nav.locator("[data-school-parent].school-return-primary")
                    assert parent.count() == 1
                    assert parent.get_attribute("href").replace("#/", "#", 1).startswith("#tecnicas/modulo/")
                    assert parent.evaluate("el => getComputedStyle(el).backgroundColor") != "rgba(0, 0, 0, 0)"
                    for sibling in nav.locator(".school-nav-siblings a").all():
                        assert sibling.evaluate("el => getComputedStyle(el).backgroundColor") == "rgba(0, 0, 0, 0)"
                        assert sibling.evaluate("el => getComputedStyle(el).borderTopStyle") == "solid"
                bottom.locator("[data-school-parent]").click()
                desktop.locator("#tech-grid .school-lesson-link").first.wait_for()
                assert desktop.locator("#tech-grid .school-lesson-link").count() == len(module_lessons)
                assert desktop.locator("#school-filters .school-module-toolbar a").count() == 1
                assert not desktop.locator("#school-next-lesson").is_visible()
                desktop.locator('#school-filters [data-school-category="modulos"]').click()
                desktop.locator("#school-filters .school-module-card").first.wait_for()
            desktop.locator("#school-search").fill(techniques[-1]["title"])
            assert desktop.locator("#tech-grid .school-lesson-link").count() >= 1
            desktop.locator("#school-search").fill("")
            desktop.locator("#school-next-lesson").click()
            desktop.locator("#school-lesson-detail h1").wait_for()
            go(desktop, base + "#tecnicas/todas")
            desktop.locator("#tech-grid .school-lesson-link").first.wait_for()
            assert desktop.locator("#tech-grid .school-lesson-link").count() == len(techniques)
            for topic in ("Antipasto, entrada, couvert e aperitivo",
                          "Contaminação direta dos alimentos",
                          "Contaminação cruzada: direta e indireta"):
                lesson = desktop.locator("#tech-grid .school-lesson-link").filter(has_text=topic)
                assert lesson.count() == 1, "Aula essencial ausente: " + topic
                lesson.click()
                desktop.locator("#school-lesson-detail h1").wait_for()
                assert desktop.locator("#school-lesson-detail h1").inner_text() == topic
                go(desktop, base + "#tecnicas/todas")
                desktop.locator("#tech-grid .school-lesson-link").first.wait_for()

            go(desktop, base + "#aula/escola-facas-cortes")
            visual_lesson = desktop.locator("#escola-escola-facas-cortes")
            visual_lesson.wait_for()
            for image in visual_lesson.locator("img[src^='assets/school-']").all():
                image.evaluate("img => img.loading = 'eager'")
                image.evaluate("img => img.decode()")
                assert image.evaluate("img => img.naturalWidth") > 0
            go(desktop, base + "#aula/escola-molhos-derivados")
            family_lesson = desktop.locator("#escola-escola-molhos-derivados")
            family_lesson.wait_for()
            family = family_lesson.locator("[data-school-family]").filter(has_text="Holandês")
            expect(family).to_have_attribute("aria-expanded", "false")
            family.click()
            expect(family).to_have_attribute("aria-expanded", "true")
            expect(family_lesson.get_by_text("Béarnaise", exact=True).first).to_be_visible()
            other = family_lesson.locator("[data-school-family]").first
            other.click()
            expect(other).to_have_attribute("aria-expanded", "true")
            expect(family).to_have_attribute("aria-expanded", "false")
            other.click()
            expect(other).to_have_attribute("aria-expanded", "false")

            mobile = browser.new_page(
                viewport={"width": 390, "height": 844}, device_scale_factor=1,
                is_mobile=True, has_touch=True
            )
            mobile.on("pageerror", lambda err: errors.append("mobile: " + str(err)))
            mobile.route("https://**/*", lambda route: route.abort())
            go(mobile, base + "#receitas")
            assert mobile.locator("#recipe-list .recipe-card").count() == len(recipes)
            assert mobile.locator("#recipe-list .curated-card").count() == 0
            assert mobile.locator("#curation-list .curation-card").count() == len(discoveries)
            go(mobile, base + "#workshops")
            expected = sum(not w.get("eventDate") or w["eventDate"] >= mobile.evaluate("new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'})") for w in data["workshops"]) if angular else mobile.evaluate("""() => {
              const ymd = new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'});
              return window.DANTAS_DATA.workshops.filter(w => !w.eventDate || w.eventDate >= ymd).length;
            }""")
            assert mobile.locator("#workshop-list .workshop-card").count() == expected, (
                "Oficinas visíveis divergem da filtragem de datas"
            )
            go(mobile, base + "#receitas")
            mobile.locator(
                f"#recipe-list button.inline-link[data-recipe='{example['id']}']"
            ).click()
            mobile.locator("#recipe-detail h1").wait_for()
            assert mobile.locator("#recipe-detail h1").inner_text() == example["title"]
            assert mobile.locator("#ingredients-list .ingredient-entry").count() == len(example["ingredients"])
            assert mobile.locator("#recipe-detail .detail-steps li").count() == len(example["steps"])
            assert mobile.locator("#recipe-detail").is_visible()
            go(mobile, base + "#tecnicas")
            assert mobile.locator("#school-filters .school-module-card").count() == len(categories)
            mobile.locator("#school-filters .school-module-card").first.click()
            mobile.locator("#tech-grid .school-lesson-link").first.wait_for()
            assert mobile.locator("#tech-grid .school-lesson-link").count() == sum(
                item["category"] == categories[0] for item in techniques)
            mobile.locator("#tech-grid .school-lesson-link").first.click()
            mobile.locator("#school-lesson-detail h1").wait_for()
            assert mobile.locator('[data-view="aula"]').is_visible()
            assert mobile.evaluate("document.documentElement.scrollWidth <= innerWidth")
            top = mobile.locator('[data-school-nav="top"]')
            bottom = mobile.locator('[data-school-nav="bottom"]')
            assert top.inner_text() == bottom.inner_text()
            for nav in (top, bottom):
                assert nav.locator(".school-nav-dropdown, .school-breadcrumb, details").count() == 0
                assert nav.locator('a[href="#tecnicas"],a[href="#/tecnicas"]').count() == 0
                assert nav.locator("[data-school-parent].school-return-primary").count() == 1
            assert mobile.evaluate("document.documentElement.scrollWidth <= innerWidth")
            bottom.locator("[data-school-parent]").click()
            mobile.locator("#tech-grid .school-lesson-link").first.wait_for()
            assert mobile.locator("#school-filters .school-module-toolbar a").count() == 1
            assert not mobile.locator("#school-next-lesson").is_visible()
            mobile.locator('#school-filters [data-school-category="modulos"]').click()
            mobile.locator("#school-filters .school-module-card").first.wait_for()
            assert mobile.locator("#school-filters .school-module-card").count() == len(categories)
            assert not errors, "Erros JavaScript: " + repr(errors)
            print("SMOKE OK: desktop/mobile, curadoria, receitas completas, notas, Escola e oficinas")
            browser.close()
    finally:
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    run("--angular" in sys.argv)
