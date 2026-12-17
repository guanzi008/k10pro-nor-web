"""Export both ABI builds, preserving the historical catalog."""
import hashlib,json,shutil
from pathlib import Path
root=Path(__file__).resolve().parent
plugins=root.parent/'plugins'
key,category,name,desc,keys=next(s for s in (root/'catalog.txt').read_text().splitlines() if s.startswith('aisrx|')).split('|')
for prefix,src,abi in [('8.01.53',plugins/'host/examples/aisrx.k10app',2),('',plugins/'build/aisrx-49.k10app',1)]:
    folder=root/'docs'/prefix
    data=src.read_bytes()
    assert data[:6]==b'K10A'+bytes([abi,0]) and data[16:23]==b'AIS RX\0'
    path=folder/'catalog.mjs'
    rows=json.loads(path.read_text().split('export default ')[1].rstrip(';\n'))
    rows=[r for r in rows if r['id']!=key]
    rows.insert(2,dict(id=key,category=category,name=name,title='AIS RX',desc=desc,keys=keys,
                       bytes=len(data),sha=hashlib.sha256(data).hexdigest()))
    path.write_text('export default '+json.dumps(rows,ensure_ascii=False,indent=2)+';\n')
    shutil.copyfile(src,folder/'examples/aisrx.k10app')
    for stem in ['aisrx','ais-report']:
        shot=root.parent/'firmware/build'/('main' if abi==2 else 'main49')/(stem+'.png')
        if shot.exists():shutil.copyfile(shot,folder/'lcd'/shot.name)
