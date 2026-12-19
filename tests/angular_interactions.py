"""Additional browser regression gates covering Angular state, offline and Pages paths."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
import json
import os
import threading
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[1]

def run():
    # Serve at the same URL shape as GitHub Pages, not only at the host root.
    import tempfile
    with tempfile.TemporaryDirectory() as directory:
        link=Path(directory)/'dantas-cozinha'
        link.symlink_to(ROOT/'angular/dist/browser',target_is_directory=True)
        server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=directory))
        threading.Thread(target=server.serve_forever,daemon=True).start()
        base=f'http://127.0.0.1:{server.server_port}/dantas-cozinha/'
        try:
            with sync_playwright() as p:
                browser=p.chromium.launch(headless=True,args=['--no-sandbox'],executable_path=os.environ.get('PLAYWRIGHT_CHROMIUM_EXECUTABLE') or None)
                context=browser.new_context()
                context.route('https://**/*',lambda route:route.abort())
                page=context.new_page()
                errors=[]
                page.on('pageerror',lambda e:errors.append(str(e)))
                recipe=json.loads((ROOT/'content/recipes.json').read_text())['recipes'][0]
                lesson=json.loads((ROOT/'content/school.json').read_text())['techniques'][0]
                # Existing user data survives the change of frontend.
                page.add_init_script(f"""if(!localStorage.getItem('dantas-cozinha-v1'))localStorage.setItem('dantas-cozinha-v1',JSON.stringify({{favorites:['{recipe['id']}'],notes:{{'{recipe['id']}':'nota antiga'}},planner:{{}},shoppingChecked:{{}},completedLessons:['{lesson['id']}']}}))""")
                page.goto(base+'#receita/'+recipe['id'])
                expect(page.locator('#recipe-detail h1')).to_have_text(recipe['title'])
                expect(page.locator('#recipe-note')).to_have_value('nota antiga')
                expect(page.locator('#recipe-detail-fav')).to_have_text('♥ Salvo')
                page.locator('#cooking-minutes').fill('181')
                page.locator('#cooking-start').click()
                expect(page.locator('#cooking-status')).to_have_text('Informe de 1 a 180 minutos.')
                page.locator('#cooking-minutes').fill('1')
                page.locator('#cooking-start').click()
                expect(page.locator('#cooking-status')).to_contain_text('Restam')
                page.locator('#cooking-stop').click()
                expect(page.locator('#cooking-status')).to_have_text('Timer parado.')
                page.locator('#recipe-detail-fav').click()
                expect(page.locator('#fav-count')).to_have_text('0')
                page.locator('#recipe-detail-fav').click()
                expect(page.locator('#fav-count')).to_have_text('1')
                page.locator('#fav-shortcut').click()
                expect(page.locator('#recipe-list .recipe-card')).to_have_count(1)
                page.locator('#recipe-list [data-plan-add]').click()
                page.locator('nav [data-page="planejamento"]').click()
                expect(page.locator('#meal-0-almoco')).to_have_value(recipe['id'])
                expect(page.locator('#shopping-list .shopping-item').first).to_be_visible()
                page.locator('#shopping-list input').first.check()
                expect(page.locator('#shopping-list input').first).to_be_checked()
                with page.expect_download() as info:page.locator('#export-backup').click()
                backup=json.loads(info.value.path().read_text())
                assert backup['data']['completedLessons']==[lesson['id']]
                assert backup['data']['planner']['0-almoco']==recipe['id']
                page.locator('#import-backup').set_input_files({'name':'backup.json','mimeType':'application/json','buffer':json.dumps(backup).encode()})
                expect(page.locator('#toast')).to_contain_text('Backup importado')
                page.goto(base+'#aula/'+lesson['id'])
                expect(page.locator('[data-lesson-complete]')).to_have_attribute('aria-pressed','true')
                page.locator('#local-metrics-consent').check()
                page.goto(base+'#receitas')
                expect(page.locator('#recipe-list')).to_be_visible()
                assert page.evaluate("localStorage.getItem('dantas-cozinha-local-metrics-consent')")=='yes'
                page.locator('#local-metrics-consent').uncheck()
                assert page.evaluate("localStorage.getItem('dantas-cozinha-local-metrics-v1')") is None
                # The internal indexable page and the interactive route remain reachable.
                page.goto(base+'receitas/'+recipe['id']+'/')
                expect(page.locator('h1')).to_have_text(recipe['title'])
                assert page.locator('a').filter(has_text='Abrir versão interativa').count()==1
                page.goto(base+'#receitas')
                expect(page.locator('#recipe-list')).to_be_visible()
                # A completed service-worker installation serves all public domains offline.
                page.evaluate("navigator.serviceWorker.ready")
                page.wait_for_function("!!navigator.serviceWorker.controller",timeout=30000)
                context.set_offline(True)
                page.reload(wait_until='domcontentloaded')
                expect(page.locator('#recipe-list')).to_be_visible()
                page.goto(base+'#tecnicas')
                expect(page.locator('.school-module-grid')).to_be_visible()
                context.set_offline(False)
                assert not errors,errors
                browser.close()
                print('Angular interactions OK: legacy localStorage, backup, favorites, planner, timer, privacy, SEO, offline, Pages path')
        finally:
            server.shutdown()
            server.server_close()
if __name__=='__main__':run()
