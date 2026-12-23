"""Generate the central image attribution register, outside the recipe UI."""
from html import escape
from pathlib import Path
from urllib.parse import unquote, urlparse


def _link(url, label):
    if isinstance(url, str) and urlparse(url).scheme == "https" and urlparse(url).netloc:
        return f'<a href="{escape(url, quote=True)}" rel="noopener noreferrer">{escape(label)}</a>'
    return escape(label)


def generate_image_licenses(destination: Path, recipes, data):
    sections = []
    for recipe in recipes:
        slug = recipe["id"]
        entries = []
        # Keep the full credit for covers subject to an attribution condition.
        license_url = recipe.get("imageLicenseUrl") or ""
        if "creativecommons.org/licenses/by" in license_url:
            credit = recipe.get("imageCredit") or ""
            entries.append(
                f'<li><strong>Capa:</strong> {escape(credit)} · '
                f'{_link(recipe.get("imageSourceUrl"), "Original")} · '
                f'{_link(license_url, "Licença")}</li>'
            )
        for step in data["recipes"][slug]:
            for key in step["photos"]:
                photo = data["assets"][key]
                if photo.get("kind") == "generated" or not photo.get("license", "").startswith("CC BY"):
                    continue
                original = unquote(urlparse(photo["url"]).path.rsplit("/", 1)[-1]).removeprefix("File:").replace("_", " ")
                entries.append(
                    f'<li><strong>Etapa {step["step"]} — {escape(photo["caption"])}:</strong> '
                    f'{escape(photo["author"])} · {_link(photo["url"], original)} · '
                    f'{_link(photo["licenseUrl"], photo["license"])} · Redimensionada para web.</li>'
                )
        if entries:
            sections.append(f'<section id="{escape(slug, quote=True)}"><h2>{escape(recipe["title"])}</h2><ul>{"".join(entries)}</ul></section>')
    out = destination / "licencas-de-imagens" / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Licenças de imagens • Dantas Cozinha</title>
<style>body{{background:#faf6ef;color:#33342d;font:16px/1.65 system-ui,sans-serif;margin:0}}main{{max-width:850px;margin:auto;padding:24px 16px 56px}}h1,h2{{color:#2e4838;font-family:Georgia,serif;line-height:1.25}}h2{{font-size:22px}}a{{color:#91472f;overflow-wrap:anywhere}}section{{border-top:1px solid #e9e3d9;padding:12px 0}}li{{margin-bottom:10px}}a:focus-visible{{outline:3px solid #91472f;outline-offset:3px}}</style>
</head><body><main><a href="../">← Dantas Cozinha</a><h1>Licenças de imagens</h1>
<p>Créditos das fotografias com atribuição obrigatória, organizados por receita e etapa. Imagens demonstrativas geradas por IA têm identificação na própria receita e não representam testes culinários.</p>
{"".join(sections)}</main></body></html>""", encoding="utf-8")
