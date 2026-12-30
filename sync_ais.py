"""Sync an app built for both firmware versions."""
import hashlib,json,shutil,sys
from pathlib import Path
root=Path(__file__).resolve().parent
plugins=root.parent/'plugins'
apps={
    'acarsrx': ('ACARS RX',['acarsrx','acars-wait','acars-msg','acars-fields','acars-units','acars-route','acars-times','acars-body','acars-raw','acars-up','acars-page','acars-pause','acars-retune','acars-clear','acars-empty','acars-pos','acars-id','acars-extra','acars-posraw']),
    'gnsstest': ('GNSS Test',['gnsstest','gnss-signal','gnss-sky','gnss-pass','gnss-bars','gnss-chip','gnss-terminal','gnss-mode','gnss-cold']),
    'ovital': ('Ovital',['ov-kiss','ov-gps','ov-test','ov-disabled']),
    'aisrx': ('AIS RX',['aisrx','ais-report']),
    'lbj-rx': ('LBJ RX',['lbj-rx','lbj-live','lbj-report','lbj-weak','lbj-raw','lbj-old','lbj-pause','lbj-paired','lbj-detail','lbj-position','lbj-time','lbj-range','lbj-codes','lbj-alone']),
    'railrx': ('RAILRX',['railrx','railrx-lbj','railrx-tdcs','railrx-consist','railrx-station','railrx-signal']),
}
key=sys.argv[1] if len(sys.argv)>1 else 'aisrx'
title,shots=apps[key]
catalog=(root/'catalog.txt').read_text().splitlines()
index=next(i for i,line in enumerate(catalog) if line.startswith(key+'|'))
for prefix,src,abi in [('8.01.53',plugins/f'host/examples/{key}.k10app',2),('',plugins/f'build/{key}-49.k10app',1)]:
    folder=root/'docs'/prefix
    _,category,name,desc,keys=catalog[index].split('|')
    data=src.read_bytes()
    assert data[:6]==b'K10A'+bytes([abi,0]) and data[16:32].split(b'\0')[0].decode()==title
    if key=='ovital' and abi==1:
        desc=desc.replace('OVK2','OVK1')
    if key=='acarsrx' and abi==2:
        from acars_runtime import check_runtime
        check_runtime(plugins,root/'docs')
    if key=='acarsrx' and abi==1:
        keys=keys.replace('问号表示单位为推定','有问号的磅和 ft（英尺）是推定单位')
        desc='单频接收 VHF AM-MSK。位置报首页显示北京时间和经纬度，部分顺丰位置报还能看余油和高度，问号表示单位由报文格式推定。换频保留记录，翻页时新报文不打断阅读。仅接收，不支持 VDL Mode 2。'
    path=folder/'catalog.mjs'
    rows=json.loads(path.read_text().split('export default ')[1].rstrip(';\n'))
    position=next((i for i,row in enumerate(rows) if row['id']==key),index)
    rows=[r for r in rows if r['id']!=key]
    rows.insert(position,dict(id=key,category=category,name=name,title=title,desc=desc,keys=keys,
                           bytes=len(data),sha=hashlib.sha256(data).hexdigest()))
    path.write_text('export default '+json.dumps(rows,ensure_ascii=False,indent=2)+';\n')
    shutil.copyfile(src,folder/f'examples/{key}.k10app')
    extra=['acars-atis','acars-atisid','acars-atisapp','acars-atiscrc','acars-sfpos','acars-sfid','acars-sfalt','acars-sfutc','acars-runway','acars-weather','acars-posa1','acars-waypoint','acars-autpos','acars-autalt','acars-flight','acars-coords','acars-eta','acars-airframe','acars-time16','acars-alt16'] if key=='acarsrx' and abi==2 else []
    if key=='acarsrx' and abi==2:
        # Compatibility packages keep the old startup/idle key legends.
        for src,dest in [('acarsrx','acars-bt-home'),('acars-wait','acars-bt-wait'),
                         ('acars-east','acars-east'),('acars-east-wind','acars-east-wind')]:
            shutil.copyfile(root.parent/'firmware/build/main'/(src+'.png'),folder/'lcd'/(dest+'.png'))
        shots=[s for s in shots if s not in ('acarsrx','acars-wait')]
    for stem in shots+extra:
        shot=root.parent/'firmware/build'/('main' if abi==2 else 'main49')/(stem+'.png')
        if key=='ovital' and abi==2:
            shot=root.parent/'firmware/build/after'/(stem+'.png')
        if key in ('gnsstest','acarsrx') and not shot.exists(): raise FileNotFoundError(shot)
        if shot.exists():shutil.copyfile(shot,folder/'lcd'/shot.name)

if key=='acarsrx':
    shutil.copyfile(plugins/'ports/NOTICE',root/'docs/licenses/NOTICE.txt')

if key=='lbj-rx':
    import csv
    data_root=plugins/'data/lbj'
    def csvrows(name):
        with (data_root/name).open(encoding='utf8') as f:
            return list(csv.reader(f))
    types=dict(csvrows('loco_type_info.csv'))
    rows=[[r[0],int(r[1]),int(r[2]),r[3]] for r in csvrows('loco_info.csv')]
    assert len(types)==143 and len(rows)==430
    (root/'docs/lbj-data.json').write_text(json.dumps(dict(types=types,rows=rows),ensure_ascii=False,indent=1)+'\n')
    shutil.copytree(data_root,root/'docs/licenses/lbj',dirs_exist_ok=True)

from distribution import build as export_distribution
export_distribution()
