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
                page.add_init_script("if(!sessionStorage.getItem('metrics-test')){localStorage.setItem('dantas-cozinha-local-metrics-consent','yes');localStorage.setItem('dantas-cozinha-local-metrics-v1','{}');sessionStorage.setItem('metrics-test','1')}")
                page.goto(base+'#receita/'+recipe['id'])
                expect(page.locator('#recipe-detail h1')).to_have_text(recipe['title'])
                expect(page.locator('#recipe-note')).to_have_value('nota antiga')
                expect(page.locator('#recipe-detail-fav')).to_have_text('♥ Salvo')
                expect(page.locator('#cooking-minutes')).to_have_count(0)
                expect(page.locator('.recipe-content-status')).to_have_count(0)
                expect(page.locator('.recipe-version')).to_have_count(0)
                expect(page.locator('.detail-ingredients')).to_have_attribute('open','')
                page.locator('.detail-ingredients summary').click()
                expect(page.locator('#ingredients-list')).to_be_hidden()
                page.locator('.detail-ingredients summary').click()
                expect(page.locator('#ingredients-list')).to_be_visible()
                expect(page.locator('section.detail-steps')).to_be_visible()
                expect(page.locator('.detail-steps > summary')).to_have_count(0)
                expect(page.locator('.detail-steps ol')).to_be_visible()
                page.locator('.detail-ingredients summary').click()
                expect(page.locator('.detail-steps ol')).to_be_visible()
                page.locator('.detail-ingredients summary').click()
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
                expect(page.locator('#local-metrics-consent')).to_have_count(0)
                expect(page.locator('#local-metrics-clear')).to_have_count(0)
                page.goto(base+'#receitas')
                expect(page.locator('#recipe-list')).to_be_visible()
                assert page.evaluate("localStorage.getItem('dantas-cozinha-local-metrics-consent')") is None
                assert page.evaluate("localStorage.getItem('dantas-cozinha-local-metrics-v1')") is None
                # The internal indexable page and the interactive route remain reachable.
                page.goto(base+'receitas/'+recipe['id']+'/')
                expect(page.locator('h1')).to_have_text(recipe['title'])
                assert page.locator('a').filter(has_text='Abrir versão interativa').count()==1
                page.goto(base+'#receitas')
                expect(page.locator('#recipe-list')).to_be_visible()
                # New taxonomy, combined filters and keyboard-accessible searchable dropdown.
                page.locator('#clear-recipe-filters').click()
                expect(page.locator('#recipe-list .recipe-card')).to_have_count(len(json.loads((ROOT/'content/recipes.json').read_text())['recipes']))
                expect(page.locator("#recipe-filters .category-row")).to_have_count(3)
                expect(page.locator("#category-sobremesa")).to_have_attribute("aria-expanded","false")
                assert page.locator("#category-entrada").bounding_box()["y"] < page.locator("#category-principal").bounding_box()["y"] < page.locator("#category-sobremesa").bounding_box()["y"]
                # Menu derives options from existing classification; no empty groups.
                taxonomy=json.loads((ROOT/'content/recipe-learning.json').read_text())
                for category in taxonomy['categories']:
                    cid=category['id']
                    trigger=page.locator(f'#category-{cid}')
                    trigger.click()
                    # The panel stays in the DOM for its closing animation. An
                    # option count alone does not prove the click was rendered.
                    expect(trigger).to_have_attribute('aria-expanded','true')
                    panel=page.locator(f'#category-{cid}-options')
                    search=panel.locator('input')
                    expect(panel).to_have_attribute('aria-hidden','false')
                    expect(search).to_be_focused()
                    expected={label for item in taxonomy['classification'].values() if item['category']==cid for label in [item['subcategory'],*item.get('additionalSubcategories',[])]}
                    options=panel.locator('.select-options button')
                    expect(options).to_have_count(1+len(expected))
                    assert set(options.all_text_contents()[1:])==expected,cid
                    expect(page.locator('#recipe-filters .select-trigger[aria-expanded="true"]')).to_have_count(1)
                    search.press('Escape')
                    expect(trigger).to_have_attribute('aria-expanded','false')
                    expect(trigger).to_be_focused()
                    expect(panel).to_have_attribute('inert','')
                # Switching directly between categories also closes the prior
                # dropdown, even while its CSS exit transition is running.
                entry=page.locator('#category-entrada')
                principal=page.locator('#category-principal')
                entry.click()
                expect(entry).to_have_attribute('aria-expanded','true')
                expect(page.locator('#category-entrada-options input')).to_be_focused()
                principal.click()
                expect(principal).to_have_attribute('aria-expanded','true')
                expect(entry).to_have_attribute('aria-expanded','false')
                expect(page.locator('#category-entrada-options')).to_have_attribute('inert','')
                expect(page.locator('#recipe-filters .select-trigger[aria-expanded="true"]')).to_have_count(1)
                entry.click()
                expect(entry).to_have_attribute('aria-expanded','true')
                expect(principal).to_have_attribute('aria-expanded','false')
                page.get_by_role('searchbox',name='Pesquisar entrada').fill('paes')
                expect(page.locator('#category-entrada-options button')).to_have_text('Pães')
                page.locator('#category-entrada-options button').click()
                bread={rid for rid,x in taxonomy['classification'].items() if x['category']=='entrada' and 'Pães' in [x['subcategory'],*x.get('additionalSubcategories',[])]}
                expect(page.locator('#recipe-list .recipe-card')).to_have_count(len(bread))
                page.locator('#clear-recipe-filters').click()
                page.locator("#category-sobremesa").click()
                search=page.get_by_role('searchbox',name='Pesquisar sobremesa')
                expect(search).to_be_focused()
                labels=page.locator('#category-sobremesa-options .select-options button').all_text_contents()
                assert labels[0].strip()=='Todas as receitas'
                assert labels[1:]==sorted(labels[1:],key=lambda x:__import__('unicodedata').normalize('NFD',x).casefold())
                search.fill('cookies')
                expect(page.locator('#category-sobremesa-options button')).to_have_count(1)
                search.press('ArrowDown')
                page.keyboard.press('Enter')
                expect(page.locator('#category-sobremesa')).to_have_attribute('aria-expanded','false')
                expect(page.locator('#category-sobremesa')).to_contain_text('Cookies')
                page.locator('.extra-filters summary').click()
                page.locator('#difficulty-filter').select_option('facil')
                expect(page.locator('[data-filter="sobremesa"]')).to_have_class(__import__('re').compile('selected'))
                expect(page.locator('#difficulty-filter')).to_have_value('facil')
                page.locator('#time-filter').select_option('30')
                expect(page.locator('#difficulty-filter')).to_have_value('facil')
                expect(page.locator('#time-filter')).to_have_value('30')
                expect(page.locator('#category-sobremesa')).to_contain_text('Cookies')
                cookie=next(r for r in json.loads((ROOT/'content/recipes.json').read_text())['recipes'] if r['id']=='curadoria-cookie-com-gotas-de-chocolate')
                expect(page.locator('#recipe-list .recipe-card')).to_have_count(1)
                expect(page.locator('#recipe-list .recipe-card')).to_contain_text(cookie['title'])
                expect(page.locator('#ingredient-filter')).to_have_count(0)
                expect(page.locator('#technique-filter')).to_have_count(0)
                page.locator('#recipe-search').fill('bicarbonato de sodio')
                expect(page.locator('#recipe-list .recipe-card')).to_have_count(1)
                page.locator('#recipe-list button.inline-link').click()
                expect(page.locator('.step-guide')).to_have_count(5)
                manifest=json.loads((ROOT/'content/recipe-photos.json').read_text())
                cookie_photos=[manifest['assets'][key] for entry in manifest['recipes'][cookie['id']] for key in entry['photos']]
                assert len(cookie_photos)>=4
                expect(page.locator('.step-photo-list img')).to_have_count(len(cookie_photos))
                expect(page.locator('.step-photo-list img').first).to_have_attribute('loading','lazy')
                expect(page.locator('details.step-photo-list')).to_have_count(0)
                expect(page.locator('.step-photo-list summary')).to_have_count(0)
                expect(page.locator('.step-photo-list img').first).to_be_visible()
                expect(page.locator('details:has(.step-photo-list img)')).to_have_count(0)
                page.locator('.step-guide summary').first.click()
                expect(page.locator('.step-photo-list img').first).to_be_visible()
                page.locator('.step-guide summary').first.click()
                expect(page.locator('.step-guide video')).to_have_count(0)
                expect(page.locator('.step-photo-list figcaption a')).to_have_count(0)
                expect(page.locator('.step-photo-list .generated-label')).to_have_count(sum(photo.get('kind')=='generated' for photo in cookie_photos))
                expect(page.locator('.detail-photo figcaption')).to_have_count(0)
                expect(page.locator('a.image-rights-link, a[href*="licencas-de-imagens"]')).to_have_count(0)
                assert not (ROOT/'angular/dist/browser/licencas-de-imagens/index.html').exists()
                expect(page.locator('.detail-source a[href*="aula/tec-5"]')).to_be_visible()
                # Verify local media bytes and navigation under the Pages base path.
                media=page.locator('.step-photo-list img').first
                media.scroll_into_view_if_needed()
                page.wait_for_function("document.querySelector('.step-photo-list img').naturalWidth > 0")
                for photo in cookie_photos:
                    assert page.request.get(base+photo['src']).ok
                # The step number must not reserve a blank left column or hide photos.
                for width in (320,390,768,1280):
                    page.set_viewport_size({'width':width,'height':844})
                    li=page.locator('.detail-steps ol li').filter(has=page.locator('.step-photo-list')).first
                    photo=li.locator('img').first
                    guide=li.locator('.step-photo-list')
                    step_box, image_box, guide_box=li.bounding_box(),photo.bounding_box(),guide.bounding_box()
                    assert step_box and image_box and guide_box
                    assert abs(step_box['x']-guide_box['x'])<=2,(width,step_box,guide_box)
                    assert abs(step_box['x']-image_box['x'])<=2,(width,step_box,image_box)
                    assert image_box['width']>=step_box['width']*.95,(width,step_box,image_box)
                    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
                # Verify the exact manifest sequence, including generated and stock
                # photos, without fixing the editorial photo count in the test.
                caprese_id='curadoria-salada-caprese-classica'
                caprese_photos=[manifest['assets'][key] for entry in manifest['recipes'][caprese_id] for key in entry['photos']]
                assert len(caprese_photos)>=4
                page.goto(base+'#receita/'+caprese_id)
                images=page.locator('.step-photo-list img')
                expect(images).to_have_count(len(caprese_photos))
                expect(page.locator('.step-photo-list .generated-label')).to_have_count(sum(photo.get('kind')=='generated' for photo in caprese_photos))
                for index,photo in enumerate(caprese_photos):
                    image=images.nth(index)
                    expect(image).to_have_attribute('src',photo['src'])
                    expect(image).to_have_attribute('alt',photo['caption'])
                    expect(image).to_have_attribute('loading','lazy')
                    image.scroll_into_view_if_needed()
                    expect(image).to_be_visible()
                    page.wait_for_function(
                        "(src) => Array.from(document.querySelectorAll('.step-photo-list img')).some(img => img.getAttribute('src') === src && img.complete && img.naturalWidth > 0)",
                        arg=photo['src'])
                    assert page.request.get(base+photo['src']).ok,photo['src']
                expect(page.locator('details:has(.step-photo-list img)')).to_have_count(0)
                expect(page.locator('.step-photo-list figcaption a')).to_have_count(0)
                page.goto(base+'#receita/'+cookie['id'])
                page.locator('.detail-source a[href*="aula/tec-5"]').click()
                expect(page.locator('[data-lesson-complete]')).to_be_visible()
                page.goto(base+'#receitas')
                page.locator('#clear-recipe-filters').click()
                # Mobile: dropdown remains inside viewport without horizontal overflow.
                page.set_viewport_size({'width':390,'height':844})
                # Mobile nav motion, accessibility and keyboard dismissal.
                toggle=page.locator('#mobile-toggle')
                toggle.click()
                expect(toggle).to_have_attribute('aria-expanded','true')
                expect(page.locator('#main-nav')).to_be_visible()
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                page.locator('#main-nav [data-page="receitas"]').focus()
                page.keyboard.press('Escape')
                expect(toggle).to_have_attribute('aria-expanded','false')
                expect(toggle).to_be_focused()
                expect(page.locator('#main-nav')).to_be_hidden()
                page.emulate_media(reduced_motion='reduce')
                toggle.click()
                assert page.locator('#main-nav').evaluate("(el) => getComputedStyle(el).transitionDuration")== '0s'
                toggle.click()
                assert page.locator('#recipe-list .recipe-card').first.evaluate("(el)=>getComputedStyle(el).animationName")=='none'
                page.emulate_media(reduced_motion='no-preference')
                page.locator('#category-sobremesa').click()
                box=page.locator('#category-sobremesa-options').bounding_box()
                assert box and box['x']>=0 and box['x']+box['width']<=391,box
                page.locator('#category-sobremesa-options input').fill('tortas')
                page.locator('#category-sobremesa-options button').click()
                expect(page.locator('#category-sobremesa')).to_contain_text('Tortas')
                page.locator('#category-entrada').click()
                page.locator('#category-entrada-options button').first.click()
                expect(page.locator('#category-sobremesa')).to_have_text(__import__('re').compile('Sobremesa'))
                page.locator('#clear-recipe-filters').click()
                page.set_viewport_size({'width':1280,'height':720})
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
