"""Publish dual-ABI AIS or LBJ packages without replacing other legacy entries."""
import hashlib,json,shutil,sys
from pathlib import Path
root=Path(__file__).resolve().parent
plugins=root.parent/'plugins'
apps={
    'aisrx': ('AIS RX',['aisrx','ais-report']),
    'lbj-rx': ('LBJ RX',['lbj-rx','lbj-live','lbj-report','lbj-weak','lbj-raw','lbj-old','lbj-pause']),
}
key=sys.argv[1] if len(sys.argv)>1 else 'aisrx'
title,shots=apps[key]
catalog=(root/'catalog.txt').read_text().splitlines()
index=next(i for i,line in enumerate(catalog) if line.startswith(key+'|'))
_,category,name,desc,keys=catalog[index].split('|')
for prefix,src,abi in [('8.01.53',plugins/f'host/examples/{key}.k10app',2),('',plugins/f'build/{key}-49.k10app',1)]:
    folder=root/'docs'/prefix
    data=src.read_bytes()
    assert data[:6]==b'K10A'+bytes([abi,0]) and data[16:32].split(b'\0')[0].decode()==title
    path=folder/'catalog.mjs'
    rows=json.loads(path.read_text().split('export default ')[1].rstrip(';\n'))
    rows=[r for r in rows if r['id']!=key]
    rows.insert(index,dict(id=key,category=category,name=name,title=title,desc=desc,keys=keys,
                           bytes=len(data),sha=hashlib.sha256(data).hexdigest()))
    path.write_text('export default '+json.dumps(rows,ensure_ascii=False,indent=2)+';\n')
    shutil.copyfile(src,folder/f'examples/{key}.k10app')
    for stem in shots:
        shot=root.parent/'firmware/build'/('main' if abi==2 else 'main49')/(stem+'.png')
        if shot.exists():shutil.copyfile(shot,folder/'lcd'/shot.name)
