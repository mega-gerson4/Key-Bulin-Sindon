from pathlib import Path
from zipfile import ZipFile
import os, subprocess, pefile
tools=Path(os.environ['BUILD_TOOLS'])
for name in ['Activate','Inspector']:
    html=Path('out',name+'.html').read_bytes()
    stem='KeyBulinSindon_'+name
    exe=Path('out',stem+'.exe')
    pe=pefile.PE(str(exe))
    assert pe.FILE_HEADER.Machine==0x8664 and pe.OPTIONAL_HEADER.Subsystem==2
    res={e.id:e.directory.entries for e in pe.DIRECTORY_ENTRY_RESOURCE.entries}
    assert {3,10,14,16,24}.issubset(res)
    def resource(i):
        part=next(e for e in res[10] if e.id==i).directory.entries[0].data.struct
        return pe.get_data(part.OffsetToData,part.Size)
    assert resource(201)==html
    assert resource(203)==Path('Resources/WebView2-LICENSE.txt').read_bytes()
    assert resource(204)==Path('Resources/WebView2-NOTICE.txt').read_bytes()
    assert pe.VS_FIXEDFILEINFO[0].FileVersionMS==2<<16
    fields=pe.FileInfo[0][0].StringTable[0].entries
    assert fields[b'FileVersion']==fields[b'ProductVersion']==b'2.0.0'
    loader=pefile.PE(data=resource(202))
    assert loader.FILE_HEADER.Machine==0x8664
    assert b'CreateCoreWebView2EnvironmentWithOptions' in [s.name for s in loader.DIRECTORY_ENTRY_EXPORT.symbols]
    apk=Path('out',stem+'.apk')
    with ZipFile(apk) as z:
        assert z.testzip() is None
        assert z.read('assets/keys.json')==Path('Resources/keys.json').read_bytes()
        assert b'Landroid/webkit/WebView;' not in z.read('classes.dex')
        assert z.read('classes.dex').startswith(b'dex\n')
    subprocess.run([tools/'apksigner','verify',apk],check=True)
    subprocess.run([tools/'zipalign','-c','4',apk],check=True)
    meta=subprocess.check_output([tools/'aapt2','dump','badging',apk]).decode()
    assert f"name='app.kbs.v2.{name.lower()}'" in meta and "versionName='2.0.0'" in meta
    assert "minSdkVersion:'26'" in meta and "targetSdkVersion:'35'" in meta
    assert "launchable-activity: name='app.kbs.Main'" in meta and "application-icon-" in meta
    assert "android.permission.INTERNET" not in meta
    assert ("android.permission.ACCESS_NETWORK_STATE" in meta)==(name=='Activate')
    print(name,'PE + APK OK')
