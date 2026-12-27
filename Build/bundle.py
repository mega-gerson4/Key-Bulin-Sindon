from pathlib import Path
import base64,math,struct,wave
def url(path,mime):
    return 'data:'+mime+';base64,'+base64.b64encode(Path(path).read_bytes()).decode()
for i,app in enumerate(['Activate','Inspector']):
    audio=f'Assets/Sounds/{app}.wav'
    with wave.open(audio,'wb') as f:
        f.setparams((1,2,22050,0,'NONE','NONE'))
        for j in range(3969):
            t=j/22050
            v=8500*math.sin(math.tau*(740+i*190)*t)*min(1,t*450)*math.exp(-32*t)
            f.writeframesraw(struct.pack('<h',int(v)))
    shared=Path('Source/Shared')
    html=(shared/'layout.html').read_text()
    parts=dict(APP=app,ART=url(f'Assets/Images/{app}.webp','image/webp'),
        LOGO=url(f'Assets/Icons/{app}.png','image/png'),SOUND=url(audio,'audio/wav'),
        CSS=(shared/'style.css').read_text(),CORE=(shared/'core.js').read_text(),
        LEVELS=Path(f'Source/{app}/levels.js').read_text(),UI=(shared/'ui.js').read_text())
    for name,v in parts.items(): html=html.replace('{{'+name+'}}',v)
    Path('Web').mkdir(exist_ok=True)
    Path('Web',app+'.html').write_text(html)
