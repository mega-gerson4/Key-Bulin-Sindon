from pathlib import Path
from zipfile import ZipFile
import os, subprocess, pefile
tools=Path(os.environ['BUILD_TOOLS'])
for name in ['Activate','Inspector']:
    html=Path('Web',name+'.html').read_bytes()
    stem='KeyBulinSindon_'+name
    exe=Path('Windows',stem+'.exe')
    pe=pefile.PE(str(exe))
    assert pe.FILE_HEADER.Machine==0x8664 and pe.OPTIONAL_HEADER.Subsystem==2
    res={e.id:e.directory.entries for e in pe.DIRECTORY_ENTRY_RESOURCE.entries}
    assert {3,10,14,16,24}.issubset(res)
    def resource(i):
        part=next(e for e in res[10] if e.id==i).directory.entries[0].data.struct
        return pe.get_data(part.OffsetToData,part.Size)
    assert resource(201)==html
    loader=pefile.PE(data=resource(202))
    assert loader.FILE_HEADER.Machine==0x8664
    assert b'CreateCoreWebView2EnvironmentWithOptions' in [s.name for s in loader.DIRECTORY_ENTRY_EXPORT.symbols]
    apk=Path('Android',stem+'.apk')
    with ZipFile(apk) as z:
        assert z.testzip() is None
        assert z.read('assets/index.html')==html
        assert z.read('classes.dex').startswith(b'dex\n')
    subprocess.run([tools/'apksigner','verify',apk],check=True)
    subprocess.run([tools/'zipalign','-c','4',apk],check=True)
    meta=subprocess.check_output([tools/'aapt2','dump','badging',apk]).decode()
    assert f"name='app.kbs.{name.lower()}'" in meta and "versionName='1.0.0'" in meta
    assert "minSdkVersion:'26'" in meta and "targetSdkVersion:'35'" in meta
    assert "launchable-activity: name='app.kbs.Main'" in meta and "application-icon-" in meta
    assert "android.permission.INTERNET" not in meta
    assert ("android.permission.ACCESS_NETWORK_STATE" in meta)==(name=='Activate')
    print(name,'PE + APK OK')
