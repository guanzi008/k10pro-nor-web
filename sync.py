"""Export only the reviewed app list, protocol client and license files."""
import hashlib
import json
import shutil
from pathlib import Path

root=Path(__file__).resolve().parent
src=root.parent/'plugins'
dest=root/'docs'
host=src/'host'
lcd=dest/'lcd'
lcd.mkdir(exist_ok=True)
screens=root.parent/'firmware/build/after'
for shot in screens.glob('bp*.png'):
    shutil.copyfile(shot,lcd/shot.name)
for key in ['menu-full','menu-sparse','lists','tools','graphics','pause','lbj-report','pager-review','ov-kiss','ov-gps','ov-test','ov-disabled','gps-stats','gps-search','gps-off']:
    shutil.copyfile(screens/(key+'.png'),lcd/(key+'.png'))
items=[]
for row in (root/'catalog.txt').read_text().splitlines():
    stem,category,name,description,keys=row.split('|')
    path=host/'examples'/(stem+'.k10app')
    data=path.read_bytes()
    assert data[:4]==b'K10A'
    title=data[16:32].split(b'\0')[0].decode()
    items.append(dict(id=stem,category=category,name=name,title=title,desc=description,
                      keys=keys,bytes=len(data),sha=hashlib.sha256(data).hexdigest()))
    shutil.copyfile(screens/(stem+'.png'),lcd/(stem+'.png'))
    shutil.copyfile(path,dest/'examples'/path.name)
assert len({a['title'] for a in items})==len(items)
for f in ['client.mjs','protocol/frame.mjs','protocol/transports.mjs']:
    shutil.copyfile(host/f,dest/f)
for f in ['LICENSE','NOTICE','lib/DOPPLER-LICENSE','lib/qr.inc']:
    shutil.copyfile(src/'ports'/f,dest/'licenses'/(Path(f).name+'.txt'))
(dest/'catalog.mjs').write_text('export default '+json.dumps(items,ensure_ascii=False,indent=2)+';\n')
print(len(items),'plugins')
