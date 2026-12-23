"""Build public, domain-specific JSON for Angular; never export the editorial queue."""
import json
import shutil
import re
from pathlib import Path
from build_dataset import assemble
from validate_dataset import validate
from validate_recipe_learning import load as load_learning
from validate_recipe_photos import load_photos
from prepare_stock_photos import prepare_all
ROOT=Path(__file__).resolve().parents[1]
def build(destination):
    source=assemble()
    errors=validate(source)
    if errors:
        raise ValueError('\n'.join(errors))
    learning=load_learning(source)
    photos=load_photos(source)
    destination.mkdir(parents=True,exist_ok=True)
    # Image rights and provenance are kept in the editorial source only.
    image_private={'imageCredit','imageSourceUrl','imageLicenseUrl','imageLicense','imageAuthor'}
    public_recipes=[{k:v for k,v in r.items() if k not in image_private} for r in source['recipes']]
    for name, keys in {'site':['siteName','generatedAt'],'recipes':['recipes'],'school':['techniques'],'discovery':['workshops','videos'],'curation':['curatedDiscoveries']}.items():
        payload={'recipes':public_recipes} if name=='recipes' else {key:source[key] for key in keys}
        (destination/(name+'.json')).write_text(json.dumps(payload,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
    (destination/'recipe-learning.json').write_text(json.dumps(learning,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
    folder=destination/'recipe-photos'
    folder.mkdir(exist_ok=True)
    for id,entries in photos['recipes'].items():
        fields=('src','caption','kind','width','height')
        media={str(e['step']):[{f:photos['assets'][key][f] for f in fields if f in photos['assets'][key]} for key in e['photos']] for e in entries if e['photos']}
        (folder/(id+'.json')).write_text(json.dumps(media,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
if __name__=='__main__':
    public=ROOT/'angular/public'
    prepare_all()
    build(public/'data')
    (public/'assets').mkdir(parents=True,exist_ok=True)
    for path in [* (ROOT/'assets').glob('*.svg'), ROOT/'assets/styles.css']:
        shutil.copy2(path,public/'assets'/path.name)
    # Exclude selectors for legacy modal and expandable lesson cards. All
    # selectors in a rule must target an obsolete element; mixed rules survive.
    legacy=r'(?<![\w-])(?:#recipe-dialog(?:-body)?|\.(?:recipe-dialog|modal-close|modal-body|modal-body-grid|modal-info|modal-photo|modal-footer|modal-header|tech-card|tech-detail|technique-lesson|tech-toggle|tech-summary|tech-number|lesson-open-label|school-breadcrumb|school-card-meta|curated-card|curated-photo|curated-source|curated-disclaimer))(?![\w-])'
    css=(ROOT/'assets/styles.css').read_text(encoding='utf-8')
    css=re.sub(r'([^{}]+)\{([^{}]*)\}',lambda m: '' if all(re.search(legacy,v) for v in m[1].split(',')) else m[0],css)
    (public/'assets/styles.css').write_text(css,encoding='utf-8')
    shutil.rmtree(public/'assets/recipe-guides',ignore_errors=True)
    shutil.rmtree(public/'assets/recipe-photos',ignore_errors=True)
    shutil.copytree(ROOT/'assets/recipe-photos',public/'assets/recipe-photos')
    for name in ('manifest.webmanifest','robots.txt'):
        shutil.copy2(ROOT/name,public/name)
