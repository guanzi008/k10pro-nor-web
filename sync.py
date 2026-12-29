"""Export only the reviewed app list, protocol client and license files."""
import hashlib
import json
import os
import shutil
from pathlib import Path

root=Path(__file__).resolve().parent
src=Path(os.environ.get('K10_PLUGINS_ROOT', str(root.parent/'plugins')))
dest=root/'docs'
host=src/'host'
target=dest/'8.01.53'
(target/'examples').mkdir(parents=True,exist_ok=True)
lcd=target/'lcd'
lcd.mkdir(exist_ok=True)
firmware_build=Path(os.environ.get('K10_FIRMWARE_ROOT', str(root.parent/'firmware')))/'build'
screens=firmware_build/'after'
for shot in screens.glob('bp*.png'):
    shutil.copyfile(shot,lcd/shot.name)
for key in ['menu-full','menu-sparse','lists','tools','graphics','pause','lbj-report','pager-review','ov-kiss','ov-gps','ov-test','ov-disabled','ble-stock','ble-kiss','ble-gps','ble-stats','gps-stats','gps-search','gps-off']:
    shutil.copyfile(screens/(key+'.png'),lcd/(key+'.png'))
shutil.copyfile(screens.parent/'scroll53.gif',lcd/'scroll53.gif')
items=[]
for row in (root/'catalog.txt').read_text().splitlines():
    stem,category,name,description,keys=row.split('|')
    path=host/'examples'/(stem+'.k10app')
    data=path.read_bytes()
    assert data[:6]==b'K10A\x02\x00'
    title=data[16:32].split(b'\0')[0].decode()
    items.append(dict(id=stem,category=category,name=name,title=title,desc=description,
                      keys=keys,bytes=len(data),sha=hashlib.sha256(data).hexdigest()))
    preview=screens/(stem+'.png')
    if stem=='gnsstest':
        for image in (firmware_build/'main').glob('gnss-*.png'):
            shutil.copyfile(image,lcd/image.name)
    if stem=='acarsrx':
        from acars_runtime import check_runtime
        check_runtime(src,dest)
        for image in (firmware_build/'main').glob('acars-*.png'):
            shutil.copyfile(image,lcd/image.name)
    if stem in ('railrx','gnsstest','acarsrx'):
        replay=firmware_build/'main'/preview.name
        preview=replay if replay.is_file() else lcd/preview.name
    if preview!=lcd/preview.name:
        shutil.copyfile(preview,lcd/preview.name)
    shutil.copyfile(path,target/'examples'/path.name)
assert len({a['title'] for a in items})==len(items)
for f in ['client.mjs','protocol/frame.mjs','protocol/transports.mjs']:
    shutil.copyfile(host/f,dest/f)
for f in ['LICENSE','NOTICE','lib/DOPPLER-LICENSE','lib/qr.inc']:
    shutil.copyfile(src/'ports'/f,dest/'licenses'/(Path(f).name+'.txt'))
(target/'catalog.mjs').write_text('export default '+json.dumps(items,ensure_ascii=False,indent=2)+';\n')
print(len(items),'plugins')

from distribution import build as export_distribution
export_distribution()
