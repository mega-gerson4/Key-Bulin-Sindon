"""Assemble exactly six release assets after running the package checks."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import shutil, hashlib, json
import subprocess,sys

subprocess.run([sys.executable,'Tests/packages.py'],check=True)
out=Path('out')
release=out/'release'
release.mkdir(exist_ok=True)
for platform,ext in [('Windows','exe'),('Android','apk')]:
    files=[out/f'KeyBulinSindon_{app}.{ext}' for app in ('Activate','Inspector')]
    target=release/f'KeyBulinSindon-{platform}.zip'
    with ZipFile(target,'w',compression=ZIP_DEFLATED,compresslevel=9) as archive:
        for f in files:
            archive.write(f,arcname=f.name)
    with ZipFile(target) as archive:
        assert archive.namelist()==[f.name for f in files]
        assert all(archive.read(f.name)==f.read_bytes() for f in files)
for i,key in enumerate(json.loads(Path('Resources/keys.json').read_text()),1):
    path=out/f'Demo0{i}.key'
    assert json.loads(path.read_text())==dict(type="KBS-DEMO",version=2,user="",key=key)
    shutil.copyfile(path,release/path.name)
assert len(list(release.iterdir()))==6
for f in sorted(release.iterdir()):
    print(hashlib.sha256(f.read_bytes()).hexdigest(),f.name)
