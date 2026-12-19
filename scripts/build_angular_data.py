"""Build public, domain-specific JSON for Angular; never export the editorial queue."""
import json
import shutil
from pathlib import Path
from build_dataset import assemble
from validate_dataset import validate
ROOT=Path(__file__).resolve().parents[1]
def build(destination):
    source=assemble()
    errors=validate(source)
    if errors:
        raise ValueError('\n'.join(errors))
    destination.mkdir(parents=True,exist_ok=True)
    for name, keys in {'site':['siteName','generatedAt'],'recipes':['recipes'],'school':['techniques'],'discovery':['workshops','videos'],'curation':['curatedDiscoveries']}.items():
        (destination/(name+'.json')).write_text(json.dumps({key:source[key] for key in keys},ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
if __name__=='__main__':
    public=ROOT/'angular/public'
    build(public/'data')
    (public/'assets').mkdir(parents=True,exist_ok=True)
    for path in [* (ROOT/'assets').glob('*.svg'), ROOT/'assets/styles.css']:
        shutil.copy2(path,public/'assets'/path.name)
    for name in ('manifest.webmanifest','robots.txt'):
        shutil.copy2(ROOT/name,public/name)
