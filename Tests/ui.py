"""Run from repository root with Playwright and a local Chromium installation."""
import os, json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

demo=json.loads(Path('Demo-Keys/Demo01.key').read_text())['key']
def test(b,app):
    activate=app=='Activate'
    ctx=b.new_context(viewport=dict(width=1190,height=845),color_scheme='light',accept_downloads=True)
    errors=[]
    def launch():
        p=ctx.new_page()
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(4000)
        p.goto(Path('Web',app+'.html').resolve().as_uri())
        p.wait_for_selector('#splash',state='detached')
        return p
    p=launch()
    def click(a):p.locator('[data-a="'+a+'"]:visible').first.click()
    def verify(s):expect(p.locator('#feedback')).to_contain_text(s,timeout=3000)
    def size(w,h):
        p.set_viewport_size(dict(width=w,height=h))
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(app,w)
    k=p.locator('#key')
    assert p.locator('main').is_visible()
    if activate:
        click('run');verify('nome')
        p.fill('#username','Ana <a> & 🌊')
    k.fill('ABC');click('run');verify('Complete')
    k.fill('ABC-');verify('A a Z')
    k.fill('12/3456');verify('barra')
    k.fill('B'*21);verify('20 letras')
    k.fill('Q'*20);click('run');verify('quatro exemplos')
    k.fill('');k.press_sequentially(demo.replace('/','').lower())
    expect(k).to_have_value(demo)
    k.press('Backspace');expect(k).to_have_value(demo[:-1]);k.press('1')
    expect(k).to_have_value(demo)
    k.fill('');k.press_sequentially(demo);expect(k).to_have_value(demo)
    p.set_input_files('#file',dict(name='wrong.key',mimeType='application/octet-stream',buffer=b'{}'))
    verify('incompatível')
    for i in range(1,5):
        f=Path('Demo-Keys',f'Demo0{i}.key')
        p.set_input_files('#file',f);expect(k).to_have_value(json.loads(f.read_text())['key'])
        expect(p.locator('#source')).to_have_text(f.name)
    click('sample0');expect(k).to_have_value(demo)
    if not activate:
        assert p.locator('.groups code').all_text_contents()==demo.split('/')
        assert p.locator('.metrics b').all_text_contents()==[str(sum(c.isalpha() for c in demo)),str(sum(c.isdigit() for c in demo)),'24']
        ctx.grant_permissions(['clipboard-read','clipboard-write'])
        click('copy');assert p.evaluate('navigator.clipboard.readText()')==demo
    ctx.set_offline(True)
    click('run');expect(p.locator('dialog')).to_be_visible();verify('concluída')
    if activate:
        expect(p.locator('.license p')).to_contain_text('Ana <a> & 🌊')
        click('Online');click('run');verify('indisponível')
        ctx.set_offline(False)
        expect(p.locator('.service')).to_contain_text('disponível')
        click('down');click('run');verify('indisponível')
        click('down');click('run');verify('concluída')
        click('Offline')
    else:ctx.set_offline(False)
    # Test the download fallback, then the two native bridges with JS doubles.
    p.evaluate('window.showSaveFilePicker=undefined')
    with p.expect_download() as d:click('export')
    body=d.value.path().read_text();out=json.loads(body)
    assert out['key']==demo
    assert out['user']==('Ana <a> & 🌊' if activate else '')
    p.evaluate('window.KBS={save:(n,s)=>window.data=[n,s],dark:()=>false,connected:()=>true}')
    click('export');assert p.evaluate('data[1]')==body
    p.evaluate('delete window.KBS;window.chrome=window.chrome||{};chrome.webview={postMessage:s=>window.post=s}')
    click('export');assert p.evaluate('post')=='save\n'+d.value.suggested_filename+'\n'+body
    click('clear');expect(k).to_have_value('')
    p.set_input_files('#file',dict(name='KBS.key',mimeType='application/octet-stream',buffer=body.encode()))
    expect(k).to_have_value(demo)
    for w in [320,360,390,740,741,825,990,991,1280]:size(w,720)
    click('history');assert p.locator('.record').count()>=3
    click('reuse0');expect(k).to_have_value(demo)
    click('prefs')
    p.select_option('#theme','dark');assert p.locator('body.dark').count()
    p.select_option('#theme','light');assert not p.locator('body.dark').count()
    p.select_option('#theme','auto');p.emulate_media(color_scheme='dark');p.wait_for_selector('body.dark')
    p.select_option('#theme','dark')
    p.locator('#motion').uncheck();p.locator('#sound').uncheck()
    p.select_option('#lang','en');expect(p.locator('h1')).to_have_text('Settings')
    click('games')
    for i,answer in enumerate([1,0,2,3,1] if activate else [1,2,0,3,1]):
        if i==0:
            click('level0');p.wait_for_timeout(1250);click('answer0')
            assert int(p.locator('#time').inner_text())>=1
        click('answer'+str(answer));expect(p.locator('section .success')).to_contain_text('Correct!')
        click('next')
    expect(p.locator('h1')).to_have_text('Statistics')
    assert '1490' in p.locator('article').inner_text()
    p.close();p=launch()
    assert p.locator('body.still.dark').count()
    if activate:assert p.locator('.pill.good').count()
    size(360,760)
    click('more');click('stats');assert '1490' in p.locator('article').inner_text()
    for a in ['games','history','home','prefs']:
        click(a);size(320,640)
    assert not p.locator('#sound').is_checked()
    click('about');expect(p.locator('h1')).to_have_text('About')
    click('prefs')
    for a in ['erase','restart','defaults']:
        click(a);click('yes-'+a)
    click('history');assert p.locator('.record').count()==0
    click('games');assert '0/5' in p.locator('article').inner_text()
    click('home')
    if activate:
        click('deactivate');click('yes-deactivate')
        expect(p.locator('.pill')).to_have_text('Inativa')
    assert not errors,errors
    ctx.close()
    print(app,'OK',flush=True)

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
    print(b.version,flush=True)
    for app in ['Activate','Inspector']:test(b,app)
    b.close()
