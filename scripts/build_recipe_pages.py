"""Generate standalone, crawlable recipe pages in the Pages build directory."""
from __future__ import annotations

import argparse
from html import escape
import json
from pathlib import Path
import re
from urllib.parse import quote, urlparse
from xml.etree.ElementTree import Element, SubElement, ElementTree

from build_dataset import assemble
from validate_recipe_photos import load_photos
from build_image_licenses import generate_image_licenses

BASE = "https://iamdanieldantas.github.io/dantas-cozinha/"


def generate(destination: Path) -> int:
    source = assemble()
    recipes = source["recipes"]
    photo_data = load_photos(source)
    destination.mkdir(parents=True, exist_ok=True)
    sitemap = Element("urlset", {"xmlns": "http://www.sitemaps.org/schemas/sitemap/0.9"})
    for url in [BASE]:
        SubElement(SubElement(sitemap, "url"), "loc").text = url
    seen = set()
    for recipe in recipes:
        slug = recipe["id"]
        if not isinstance(slug, str) or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug):
            raise ValueError(f"Unsafe recipe id: {slug!r}")
        if slug in seen:
            raise ValueError(f"Duplicate recipe id: {slug}")
        seen.add(slug)
        url = BASE + "receitas/" + quote(slug) + "/"
        title = escape(recipe["title"])
        description = escape(recipe.get("description") or "Receita do Dantas Cozinha")
        ingredients = []
        for item in recipe.get("ingredients", []):
            if isinstance(item, str):
                ingredients.append(item)
            else:
                qty = item.get("quantity", "")
                unit = item.get("unit", "")
                name = item.get("name", "")
                ingredients.append(" ".join(str(x) for x in (qty, unit, name) if x is not None and x != ""))
        steps = [str(step) for step in recipe.get("steps", [])]
        if not ingredients or not steps:
            raise ValueError(f"Incomplete recipe: {slug}")
        photo_steps = {entry["step"]: entry["photos"] for entry in photo_data["recipes"][slug]}
        def step_photos(number):
            entries = photo_steps.get(number, [])
            if not entries:
                return ""
            images=[]
            for photo_id in entries:
                photo=photo_data["assets"][photo_id]
                src="../../"+escape(photo["src"],quote=True)
                caption=escape(photo["caption"])
                label = '<small class="generated-label">Imagem demonstrativa gerada por IA</small>' if photo.get("kind") == "generated" else ""
                images.append(f'<figure class="recipe-step-photo"><img src="{src}" alt="{caption}" width="{photo["width"]}" height="{photo["height"]}" loading="lazy" decoding="async"><figcaption>{caption}{label}</figcaption></figure>')
            return '<div class="step-photo-list">' + "".join(images) + '</div>'
        instructions = "".join("<li><span>" + escape(step) + "</span>" + step_photos(i) + "</li>" for i,step in enumerate(steps,1))
        ingredient_html = "".join("<li>" + escape(item) + "</li>" for item in ingredients)
        app_url = BASE + "#receita/" + quote(slug)
        image_url = recipe.get("image", "")
        parsed_image = urlparse(image_url) if isinstance(image_url, str) else None
        image_html = ""
        if parsed_image and parsed_image.scheme == "https" and parsed_image.netloc:
            image_html = f'<figure class="recipe-hero"><img src="{escape(image_url, quote=True)}" alt="{title}" loading="eager"></figure>'
        source_url = recipe.get("sourceUrl", "")
        parsed_source = urlparse(source_url) if isinstance(source_url, str) else None
        source_link = (f'<details><summary>Fonte da receita</summary><p><a href="{escape(source_url, quote=True)}" rel="noopener noreferrer">{escape(recipe.get("source") or "Fonte original")}</a></p></details>' if parsed_source and parsed_source.scheme == "https" and parsed_source.netloc else "")
        # Only include attributes supported by the editorial dataset; no ratings or fabricated imagery.
        schema = {
            "@context": "https://schema.org",
            "@type": "Recipe",
            "name": recipe["title"],
            "description": recipe.get("description", ""),
            "inLanguage": "pt-BR",
            "recipeIngredient": ingredients,
            "recipeInstructions": [{"@type": "HowToStep", "text": step} for step in steps],
            "url": url,
        }
        if isinstance(recipe.get("servings"), (int, float)) and recipe["servings"] > 0:
            schema["recipeYield"] = str(recipe["servings"]) + " porções"
        if isinstance(recipe.get("minutes"), (int, float)) and recipe["minutes"] > 0:
            schema["totalTime"] = "PT" + str(int(recipe["minutes"])) + "M"
        structured = json.dumps(schema, ensure_ascii=False).replace("<", "\\u003c")
        page = f"""<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} • Dantas Cozinha</title><meta name="description" content="{description}">
<link rel="canonical" href="{url}"><meta property="og:type" content="article">
<meta property="og:title" content="{title} • Dantas Cozinha"><meta property="og:description" content="{description}">
<meta property="og:url" content="{url}"><meta name="twitter:card" content="summary">
<script type="application/ld+json">{structured}</script>
<style>body{{margin:0;background:#faf6ef;color:#33342d;font:16px/1.75 system-ui,sans-serif}}main{{max-width:780px;margin:0 auto;padding:32px 22px 70px}}h1,h2{{font-family:Georgia,serif;color:#2e4838;line-height:1.2}}h1{{font-size:clamp(34px,5vw,54px)}}a{{color:#a54d2f}}.brand{{font-weight:750;color:#2e4838}}.intro{{font-size:18px}}.panel{{background:#fffdf8;border:1px solid #e9e3d9;border-radius:18px;padding:24px;margin:25px 0}}.recipe-hero{{margin:24px 0}}.recipe-hero img{{display:block;width:100%;height:auto;border-radius:16px}}.recipe-hero figcaption,.recipe-step-photo figcaption{{font-size:13px;color:#68685f;margin-top:8px}}.recipe-step-photo{{margin:12px 0}}.recipe-step-photo img{{display:block;width:100%;height:auto;border-radius:10px}}.step-photo-list{{display:grid;gap:12px;margin-top:14px}}.recipe-step-photo{{margin:0}}.generated-label{{display:block;color:#68685f;font-size:12px}}.prep-panel ol{{list-style:none;counter-reset:step;padding:0}}.prep-panel ol>li{{padding-bottom:20px;margin-bottom:20px;border-bottom:1px solid #e9e3d9;overflow-wrap:anywhere}}.prep-panel ol>li::before{{counter-increment:step;content:counter(step);display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;margin:0 9px 3px 0;background:#e7ecdf;color:#2e4838;font-weight:700;vertical-align:middle}}@media(max-width:660px){{main{{padding:20px 10px 50px}}.panel{{padding:16px 12px}}}}summary{{cursor:pointer;font-weight:650;color:#2e4838}}li{{margin-bottom:9px}}a:focus-visible{{outline:3px solid #a54d2f;outline-offset:3px}}</style>
</head><body><main><nav aria-label="Navegação"><a class="brand" href="{BASE}">Dantas Cozinha</a> / Receitas</nav>
<article><h1>{title}</h1><p class="intro">{description}</p>{image_html}
<p>Rendimento: {escape(str(recipe.get("servingsLabel") or str(recipe.get("servings", "Não informado")) + " porções"))}</p>
<details class="panel" open><summary>Ingredientes</summary><ul>{ingredient_html}</ul></details>
<section class="panel prep-panel" aria-labelledby="prep-title"><h2 id="prep-title">Modo de preparo</h2><ol>{instructions}</ol></section>
<p><a href="{app_url}">Abrir versão interativa: ajustar porções, salvar favoritos e planejar</a></p>
{source_link}</article><footer><small><a href="../../licencas-de-imagens/">Licenças de imagens</a></small></footer></main></body></html>"""
        target = destination / "receitas" / slug / "index.html"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(page, encoding="utf-8")
        SubElement(SubElement(sitemap, "url"), "loc").text = url
    generate_image_licenses(destination, recipes, photo_data)
    ElementTree(sitemap).write(destination / "sitemap.xml", encoding="utf-8", xml_declaration=True)
    return len(seen)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    count = generate(args.out)
    print(f"Generated {count} recipe pages and sitemap at {args.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
