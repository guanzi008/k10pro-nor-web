"""Generate the pinned Pages release from the verified sibling firmware build."""
import hashlib
import json
import os
from pathlib import Path
import sys

root = Path(__file__).resolve().parent
sys.path.insert(0, os.environ.get('K10_FIRMWARE_ROOT', str(root.parent / 'firmware')))
from stock import SHA, OUT
from tools.fwtool import XOR_TABLE, unpack_firmware

def digest(data):
    return hashlib.sha256(data).hexdigest()

def sector_fingerprint(data):
    value = 0x811c9dc5
    for byte in data.ljust(4096, b'\xff'):
        value = ((value ^ byte) * 0x01000193) & 0xffffffff
    return value

base = (OUT/'stock.raw').read_bytes()
stock = Path(sys.argv[1]).read_bytes()
assert digest(stock) == SHA and unpack_firmware(stock).raw == base
release = {'stock':dict(cps=SHA,sha=digest(base),size=len(base))}
folder = root/"docs"/"firmware"
folder.mkdir(exist_ok=True)
for stem in ('main','mainDirect'):
    cps = (OUT/(stem+'-CPS.bin')).read_bytes()
    raw = unpack_firmware(cps).raw
    assert raw == (OUT/(stem+'.raw')).read_bytes()
    replay = json.loads((OUT/(stem+'-bl.json')).read_text())
    assert replay['installed_images_match'] and all(
        row['application_readback_matches'] and row['resident_bootloader_and_identity_unchanged']
        for row in replay['transports'])
    assert digest(cps)+'  '+stem+'-CPS.bin' in (OUT/'SHA256SUMS').read_text()
    release[stem] = dict(cps=digest(cps),sha=digest(raw),size=len(raw))
    (folder/(digest(cps)+".bin")).write_bytes(cps)
for item in release.values(): item['version']='8.01.53'
legacy=json.loads((root/'legacy49.json').read_text())
for name,info in legacy.items(): release[name+'49']=info
old=legacy['main']['cps']
assert digest((folder/(old+'.bin')).read_bytes())==old
icons = (OUT/'icons-300000.bin').read_bytes()
assert len(icons)==514 and icons==base[0x1f284-0x2000:0x1f486-0x2000]
resources=root/'docs/resources'
resources.mkdir(exist_ok=True)
(resources/(digest(icons)+'.bin')).write_bytes(icons)
system=(OUT/'system.bin').read_bytes()
assert system.startswith(icons) and len(system)%257==0 and len(system)<=4096
(resources/(digest(system)+'.bin')).write_bytes(system)
legacy53 = 'c06c4caec90de4f115e8c945df7f6699383f69b0e56d285d09250e351def11a2'
previous53 = (resources/(legacy53+'.bin')).read_bytes()
assert digest(previous53) == legacy53
prior53 = '3cd3e2ed1d61a1ed1b06576c529cce1041a4149c3f48b229db09f2aab07d422a'
prior_system = (resources/(prior53+'.bin')).read_bytes()
assert digest(prior_system) == prior53
protocol8_asset = 'ee7d118463261f56ab9b7067150a5d70d2afb66092ba6b63bf4a346519a69a82'
protocol8_system = (resources/(protocol8_asset+'.bin')).read_bytes()
assert digest(protocol8_system) == protocol8_asset
protocol9_asset = 'c86ce58aca55d4bf71eaefce666a55c7f88b9a3cedbb4d59d3c2142515e9b44e'
protocol9_system = (resources/(protocol9_asset+'.bin')).read_bytes()
assert digest(protocol9_system) == protocol9_asset
historical_sectors = [sector_fingerprint(pack) for pack in (protocol9_system, protocol8_system, prior_system, previous53)]
historical_sectors.append(0xf831e67c)
current_sector = sector_fingerprint(system)
profiles={
 'main':dict(version='8.01.53',protocol=10,abi=2,asset=digest(system),bytes=len(system),prefix='./8.01.53/',
             previousSectors=historical_sectors),
 'main53Protocol9':dict(version='8.01.53',protocol=9,abi=2,asset=protocol9_asset,bytes=len(protocol9_system),prefix='./8.01.53/',
                        previousSectors=[current_sector,*historical_sectors[1:]]),
 'main53Protocol8':dict(version='8.01.53',protocol=8,abi=2,asset=protocol8_asset,bytes=len(protocol8_system),prefix='./8.01.53/',
                        previousSectors=[current_sector,historical_sectors[0],*historical_sectors[2:]]),
 'main53Protocol7':dict(version='8.01.53',protocol=7,abi=2,asset=prior53,bytes=len(prior_system),prefix='./8.01.53/',
                        previousSectors=[current_sector,*historical_sectors[:2],*historical_sectors[3:]]),
 'main53Legacy':dict(version='8.01.53',protocol=6,abi=2,asset=legacy53,bytes=len(previous53),prefix='./8.01.53/'),
 'main49':dict(version='8.01.49',protocol=4,abi=1,asset=digest(icons),bytes=len(icons),prefix='./')
}
with (root/'docs'/'release.mjs').open('w') as f:
    for var,obj in [('profiles',profiles),('xorKey',XOR_TABLE.hex()),('release',release)]:
        f.write('export const '+var+' = '+json.dumps(obj,indent=2)+';\n')
