"""Exercise the two desktop documents embedded in Windows."""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

samples=json.loads(Path('Resources/keys.json').read_text())
name='Lúcia <a> & "João"'
errors=[]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    ctx=browser.new_context(permissions=['clipboard-read','clipboard-write'])
    def start(app):
        w=ctx.new_page()
        w.set_default_timeout(4200)
        w.on('pageerror',lambda e:errors.append(str(e)))
        w.goto(Path('out',app+'.html').resolve().as_uri())
        w.wait_for_selector('#splash',state='detached')
        return w
    def button(a):
        return w.locator('[data-act="'+a+'"]').first
    def click(a):
        button(a).click()
    def run():
        click('run')
        expect(button('run')).to_be_enabled()
    def load(f):
        with w.expect_file_chooser() as ev:
            click('load')
        ev.value.set_files(f)
    def export():
        with w.expect_download() as ev:
            click('save')
        f=ev.value
        return dict(name=f.suggested_filename,mimeType='application/octet-stream',buffer=f.path().read_bytes())
    def layout():
        for width in (344,510,645,801,992,1400):
            w.set_viewport_size(dict(width=width,height=545))
            assert w.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,w.title(),w.locator('h1').inner_text())
        w.set_viewport_size(dict(width=1030,height=740))
    w=start('Inspector')
    assert not w.locator('#key').count()
    run()
    expect(w.locator('#error')).to_contain_text('nome')
    w.fill('#user',name)
    for s in samples+samples[:1]:
        run()
        expect(w.locator('#output')).to_have_text(s)
        expect(w.locator('.owner')).to_have_text(name)
    layout()
    click('copy')
    expect(w.locator('#notice')).to_contain_text('copiado')
    assert w.evaluate('navigator.clipboard.readText()')==samples[0]
    file=export()
    assert json.loads(file['buffer'])==dict(type='KBS-DEMO',version=2,user=name,key=samples[0])
    Path('out/transfer.key').write_bytes(file['buffer'])
    w.evaluate('window.chrome ||= {};window.chrome.webview={postMessage:data=>window.sent=data}')
    w.keyboard.press('Control+s')
    assert w.evaluate('sent')=='save\nDemo01.key\n'+file['buffer'].decode()
    w.fill('#user','Novo')
    assert not button('copy').count()
    click('clear')
    load(file)
    expect(w.locator('.owner')).to_have_text(name)
    w.keyboard.press('Control+h')
    w.fill('#filter','br1l')
    assert w.locator('.record').count()==1
    w.fill('#filter','lúcia')
    assert w.locator('.record').count()==5
    click('del0')
    assert w.locator('.record').count()==4
    click('use0')
    expect(w.locator('#output')).to_have_text(samples[3])
    click('log')
    click('erase')
    click('cancel')
    assert w.locator('.record').count()==5
    click('erase')
    click('confirm')
    assert not w.locator('.record').count()
    w.keyboard.press("Control+,")
    w.select_option('#theme','dark')
    w.select_option('#lang','en')
    for option in ('contrast','motion','large'):
        w.click('#'+option)
    w.close()
    w=start('Inspector')
    assert set(w.locator('body').get_attribute('class').split())==set("Inspector dark contrast still large".split())
    expect(w.locator('h1')).to_have_text('Generate code')
    w.fill('#user','A'*80)
    w.press('#user','Enter')
    expect(w.locator('#output')).to_have_text(samples[1])
    layout()
    for a in ['log','info','settings']:
        click(a)
        layout()
    w.select_option('#theme','light')
    assert 'dark' not in w.locator('body').get_attribute('class')
    click('defaults')
    click('confirm')
    expect(w.locator('#lang')).to_have_value('pt')
    w.emulate_media(color_scheme='dark')
    w.wait_for_function("document.body.classList.contains('dark')")
    w.keyboard.press('Escape')
    w.close()
    print('Inspector OK')
    w=start('Activate')
    w.fill('#user',name)
    for s,part in [('A1','Complete'),('AB/CD','barras'),('A%','letras'),('A'*21,'20'),('AAA-BBBB','formato'),('Z'*20,'exemplos')]:
        w.fill('#key',s)
        run()
        expect(w.locator('#error')).to_contain_text(part)
    click('paste')
    expect(w.locator('#key')).to_have_value(samples[0])
    w.fill('#key','')
    w.locator('#key').press_sequentially(samples[2].lower().replace('-',''))
    expect(w.locator('#key')).to_have_value(samples[2])
    click('clear')
    for filename,data,detail in [('bad.txt',file['buffer'],'incompatível'),('a.key',b'{','incompatível'),
        ('b.key',file['buffer'].replace(b'"version": 2',b'"version": 1'),'1.0'),
        ('a.key',b'a'*8193,'8 KiB'),('c.key',b'\xff','incompatível'),
        ('a.key',file['buffer'].replace(b'KBS1',b'AAAA'),'exemplos')]:
        load(dict(name=filename,buffer=data,mimeType='application/octet-stream'))
        expect(w.locator('#error')).to_contain_text(detail)
    if Path('out/java.key').exists():
        load('out/java.key')
        expect(w.locator('#source')).to_have_text('java.key')
        expect(w.locator('#user')).to_have_value(name)
    load(file)
    expect(w.locator('#source')).to_have_text('Demo01.key')
    expect(w.locator('#user')).to_have_value(name)
    expect(w.locator('#key')).to_have_value(samples[0])
    ctx.set_offline(True)
    run()
    expect(w.locator('.status')).to_contain_text('Licença ativa')
    assert export()['buffer']==file['buffer']
    w.close()
    w=start('Activate')
    expect(w.locator('.owner')).to_have_text(name)
    click('reset')
    click('confirm')
    expect(w.locator('.status')).to_contain_text('Inativa')
    w.fill('#user','Gerson')
    for i,k in enumerate(samples,1):
        load('out/Demo0%d.key'%i)
        expect(w.locator('#key')).to_have_value(k)
        expect(w.locator('#user')).to_have_value('Gerson')
    click('Online')
    run()
    expect(w.locator('#error')).to_contain_text('Sem rede')
    ctx.set_offline(False)
    expect(w.locator('.network')).to_contain_text('Disponível')
    click('outage')
    run()
    expect(w.locator('#error')).to_contain_text('indisponível')
    expect(w.locator('.status')).to_contain_text('Inativa')
    click('outage')
    click('run')
    for n in [1,2,3]:
        expect(w.locator('.done')).to_have_count(n)
    expect(button('run')).to_be_enabled()
    expect(w.locator('.status')).to_contain_text('Licença ativa')
    click('settings')
    w.click('#large')
    w.keyboard.press('Escape')
    layout()
    click('Offline')
    assert not w.locator('.network').count()
    click('log')
    w.fill('#filter','Gerson')
    assert w.locator('.record').count()==3
    w.close()
    browser.close()
    assert not errors,errors
    print("Activate OK")
