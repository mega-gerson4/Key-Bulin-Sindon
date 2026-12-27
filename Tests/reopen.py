from playwright.sync_api import sync_playwright
from tempfile import TemporaryDirectory
from pathlib import Path
import os
with sync_playwright() as p, TemporaryDirectory() as profile:
    for reopen in (False,True):
        ctx=p.chromium.launch_persistent_context(profile,executable_path=os.getenv('CHROMIUM') or None,viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        for app in ('Activate','Inspector'):
            tab=ctx.new_page()
            tab.goto(Path('Web',app+'.html').resolve().as_uri())
            tab.wait_for_selector('#splash',state='detached')
            if not reopen:
                tab.locator('[data-a=sample2]').tap()
                if app=='Activate':tab.fill('#username','KBS')
                tab.locator('[data-a=run]').tap()
                tab.wait_for_selector('#feedback.success')
                tab.locator('.mobile [data-a=prefs]').tap()
                tab.select_option('#theme','dark')
                tab.select_option('#lang','en')
            else:
                assert tab.locator('body.dark').count()==1
                assert tab.locator('html').get_attribute('lang')=='en'
                if app=='Activate':assert tab.locator('.license .good').count()
                tab.locator('.bottom [data-a=history]').tap()
                assert tab.locator('.record').count()==1
                print(app,'reopened OK')
        ctx.close()
