from pathlib import Path
import json,base64,re

r=Path('Resources')
keys=json.loads((r/'keys.json').read_text())
assert len(set(keys))==len(keys)==4
out=Path('out')
out.mkdir(exist_ok=True)
for i,key in enumerate(keys,1):
    assert re.fullmatch(r'[A-Z0-9]{4}(-[A-Z0-9]{4}){4}',key)
    (out/f'Demo0{i}.key').write_text(json.dumps(dict(type='KBS-DEMO',version=2,user='',key=key),indent=2)+'\n')
for app in ('Inspector','Activate'):
    html=Path('Windows/template.html').read_text()
    parts={'APP':app,'LOGO':base64.b64encode((r/(app+'.png')).read_bytes()).decode(),
        'CSS':Path('Windows/style.css').read_text(),'JS':Path('Windows/app.js').read_text(),'SAMPLES':json.dumps(keys)}
    for name,value in parts.items():
        html=html.replace('{{'+name+'}}',value)
    (out/(app+'.html')).write_text(html)
