"""Generate the pinned Pages release from the verified sibling firmware build."""
import hashlib
import json
import os
from pathlib import Path
import struct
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
release = {'stock':dict(cps=SHA,sha=digest(base),size=len(base),
                        stack=struct.unpack_from('<I',base)[0])}
folder = root/"docs"/"firmware"
folder.mkdir(exist_ok=True)

def verified_file(build, filename):
    data = (build/filename).read_bytes()
    assert digest(data)+'  '+filename in (build/'SHA256SUMS').read_text().splitlines(), filename
    return data

def export_firmware(build, kind, stem):
    cps = verified_file(build, stem+'-CPS.bin')
    raw = unpack_firmware(cps).raw
    assert raw == (build/(stem+'.raw')).read_bytes()
    replay = json.loads((build/(stem+'-bl.json')).read_text())
    assert replay['installed_images_match'] and all(
        row['application_readback_matches'] and row['resident_bootloader_and_identity_unchanged']
        for row in replay['transports'])
    release[kind] = dict(cps=digest(cps),sha=digest(raw),size=len(raw),version='8.01.53',
                         stack=struct.unpack_from('<I',raw)[0])
    (folder/(digest(cps)+'.bin')).write_bytes(cps)

release['stock']['version'] = '8.01.53'
workbench = OUT/'companion'
for stem, kind in (('main','mainWorkbench'), ('mainDirect','mainWorkbenchDirect')):
    export_firmware(OUT, stem, stem)
    export_firmware(workbench, kind, stem)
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
protocol10_asset = '53e0b2560a366e0ed299df213bc8343952d8c7c385b54e05bee8e3bdfc00a89f'
protocol10_system = (resources/(protocol10_asset+'.bin')).read_bytes()
assert digest(protocol10_system) == protocol10_asset
protocol11_asset = 'ae759751d8b1569e8a5749428bc6ce2e1de60e7884b0a76e8553aa2eb72649d5'
protocol11_system = (resources/(protocol11_asset+'.bin')).read_bytes()
assert digest(protocol11_system) == protocol11_asset
protocol12_asset = '210eea31614889a581056450eeb2c36e9835c6890b33b153d094fa4c1cfd04f7'
protocol12_system = (resources/(protocol12_asset+'.bin')).read_bytes()
assert digest(protocol12_system) == protocol12_asset
protocol13_asset = '6b21587a345e9eacc6f4d5439cc0a5fda28e73e99d3011d498881fb082d2cc27'
protocol13_system = (resources/(protocol13_asset+'.bin')).read_bytes()
assert digest(protocol13_system) == protocol13_asset
def old_system(sha):
    data = (resources/(sha+'.bin')).read_bytes()
    assert digest(data) == sha
    return data

packs = {
    'mainWorkbench': (21, verified_file(workbench, 'system.bin')),
    'main': (20, system),
    'main53Protocol19': (19, old_system('afafd84cb48530e57482c61654781cd28e6c448b30f573fe1af4492a3a02f9c3')),
    'main53Protocol18': (18, old_system('39c380262c9e6a378543032314dc690b391202d072c9516101f5e1d6fd0b65a0')),
    'main53Protocol17': (17, old_system('a0ed329dee4b18deabedd94b0ba3f1fa31e0433650cad0de2be65b5fbb933223')),
    'main53Protocol16': (16, old_system('3fb7328973b9bc574a1f6253e603c106a1d967cbe02f6100ddc9f73e330831a1')),
    'main53Protocol15': (15, old_system('a2de4a2ce2b129236422cc8a14d466767ab8c304220a921e99463509bf043704')),
    'main53Protocol14': (14, old_system('749a17177b11217d0b4afdb89665cd5c388872c198805e89886d5b2ba48e1edb')),
    'main53Protocol13': (13, protocol13_system),
    'main53Protocol12': (12, protocol12_system),
    'main53Protocol11': (11, protocol11_system),
    'main53Protocol10': (10, protocol10_system),
    'main53Protocol9': (9, protocol9_system),
    'main53Protocol8': (8, protocol8_system),
    'main53Protocol7': (7, prior_system),
    'main53Legacy': (6, previous53),
}
fingerprints = {key: sector_fingerprint(pack) for key, (_, pack) in packs.items()}
# Keep a known migration source for the first published workbench build.
# Its system sector can be present even if installation stopped partway.
older_workbench_asset = 'c7ccccfabb1a7f60533d86197699385159702ece678982c279b1c73fca977232'
older_workbench_system = (resources/(older_workbench_asset+'.bin')).read_bytes()
assert digest(older_workbench_system) == older_workbench_asset and len(older_workbench_system) == 4096
older_control_asset = 'c65f451c936cf3f36aa159874d2703d2aafc5da441b46a7cd08d9f0314c166cf'
older_control = (resources/(older_control_asset+'.bin')).read_bytes()
assert digest(older_control) == older_control_asset and len(older_control) == 8192

def partial_workbench_sectors(pack):
    return [sector_fingerprint(pack[:offset]) for offset in range(256, len(pack)+1, 256)]

old21 = old_system('e9a71afab9eb012ca949138fe41489afac36f2641f0969f86d45e56433bf16a4')
older_workbench_sectors = partial_workbench_sectors(older_workbench_system)+partial_workbench_sectors(old21)
profiles = {}
for key, (protocol, pack) in packs.items():
    profile = dict(version='8.01.53', protocol=protocol, abi=2,
                   asset=digest(pack), bytes=len(pack), prefix='./8.01.53/')
    if protocol >= 7:
        profile['previousSectors'] = [
            value for name, value in fingerprints.items() if name != key
        ] + [0xf831e67c] + older_workbench_sectors
    profiles[key] = profile
text = verified_file(OUT, 'aprs-text.bin')
assert len(text) == 32768
text_asset = digest(text)
(resources/(text_asset+'.bin')).write_bytes(text)
profiles['main']['aprsText'] = dict(asset=text_asset, bytes=len(text))
workbench_system = packs['mainWorkbench'][1]
workbench_assets = verified_file(workbench, 'companion.bin')
workbench_text = verified_file(workbench, 'aprs-text.bin')
assert len(workbench_system) == 4096 and workbench_system.startswith(icons)
assert len(workbench_assets) == 12288 and len(workbench_text) == 32768
(resources/(digest(workbench_system)+'.bin')).write_bytes(workbench_system)
(resources/(digest(workbench_assets)+'.bin')).write_bytes(workbench_assets)
(resources/(digest(workbench_text)+'.bin')).write_bytes(workbench_text)
profiles['mainWorkbench']['control'] = dict(asset=digest(workbench_assets), bytes=len(workbench_assets))
previous_controls = []
for asset in ('3f949a01bd5e74b916aab738f27a4fd373c49a30d3fcc575c28ab907b14da8f1',
              '22ae2d7bcbfeaae07630e4daa82080e95efb66e4d24f3281e83a31901784e51f',
              'af80e159419f87999ec56fe127cb3423f8c37569e486e28881f1086a4d84f600',
              '2c317abaef68444acb6783fc670006b4ae36b67080c56a14025fcfe86e6209a4',
              '74c8428e3f6c0a97586870363e4e611dd6c688d1768919a5e162978b7a4ae191',
              'fb296a3a789d10ae1ceea87e88e8a900534861841fe0a5ef295c40584b4d07d0',
              '11adc85e749d49699c031cf35b6064ae35e27e0896b2e240ff25152e98886c48',
              'db1fdd3aa94825427609a18aea3fb656996a900b8c6f1c9883a0d496ae3e2b12',
              '86353718809acde788c8b2cc452e4ca357ea2048a58e5288197a87aeae7e5cb4',
              'da7378b6b67b9dac7a2f4d528a1f39bbe54c66ef78887fcdeb6f8ea95d1a8c86',
              'a168f3d4c99e6199c2e842d0139b1607a803cd2d8cbec7b653c84ca7d1dff497',
              '49fb815ca3fb7e607351812d973bbc0c1bbf2519752071dba7e36c7a32566aa9'):
    data = (resources/(asset+'.bin')).read_bytes()
    assert digest(data) == asset and len(data) == 8192
    previous_controls.append(data)


def control_migrations(target, *sources):
    sectors = []
    for offset in range(0,len(target),4096):
        known = []
        for pack in sources:
            old_sector = pack[offset:offset+4096]
            if old_sector and old_sector != target[offset:offset+4096]:
                known.extend(reversed(partial_workbench_sectors(old_sector)))
        sectors.append(list(dict.fromkeys(known)))
    return sectors

# The first public 12 KiB controller uses the same system as the current
# release. Keep it selectable by hash when connecting before a reflash.
prior12 = '7aecc55c51f8a484dcabe07ede461f4b5bb4671828fd6d37e19d02c8a3a692e1'
controller14 = (resources/(prior12+'.bin')).read_bytes()
assert digest(controller14)==prior12 and len(controller14)==12288
previous_controls.append(controller14)
# First local 12 KiB package. Only its complete sector fingerprints
# are needed for migration to the final PTT release fix.
preview_sectors = [970324800, 151443841, 1786858897]
all_controls = [workbench_assets, *previous_controls, older_control]
profiles['mainWorkbench']['control']['previousSectors'] = control_migrations(workbench_assets, *all_controls)
for i,previous in enumerate(preview_sectors):
    if previous != sector_fingerprint(workbench_assets[4096*i:4096*(i+1)]):
        profiles['mainWorkbench']['control']['previousSectors'][i].append(previous)
profiles['mainWorkbench']['previousControls'] = [
    dict(asset=digest(data), bytes=len(data), hash=sector_fingerprint(data),
         system=dict(asset=digest(old21),bytes=len(old21),previousSectors=partial_workbench_sectors(workbench_system)) if len(data)==8192 else None,
         previousSectors=control_migrations(data, *all_controls))
    for data in previous_controls
]
profiles['mainWorkbench']['aprsText'] = dict(asset=digest(workbench_text), bytes=len(workbench_text))
profiles['mainWorkbench']['olderSystem'] = sector_fingerprint(older_workbench_system)
flight = verified_file(OUT, 'acars-flight.bin')
assert len(flight)==8192 and flight==verified_file(workbench, 'acars-flight.bin')
(resources/(digest(flight)+'.bin')).write_bytes(flight)
for new,old in [('main','main53Protocol14'),('mainWorkbench','main53Protocol15')]:
    for field in ('control','previousControls','olderSystem','aprsText'):
        if field in profiles[new]:
            profiles[old][field]=profiles[new][field]
    profiles[new]['flight']=dict(asset=digest(flight),bytes=len(flight))
detail=verified_file(OUT,'acars-detail.bin')
assert len(detail)==16384 and detail==verified_file(workbench,'acars-detail.bin')
(resources/(digest(detail)+'.bin')).write_bytes(detail)
for new,old in [('main','main53Protocol16'),('mainWorkbench','main53Protocol17')]:
    for field in ('control','previousControls','olderSystem','aprsText','flight'):
        if field in profiles[new]:
            profiles[old][field]=profiles[new][field]
    profiles[new]['detail']=dict(asset=digest(detail),bytes=len(detail))
routes=verified_file(OUT,'acars-routes.bin')
assert len(routes)==32768 and routes==verified_file(workbench,'acars-routes.bin')
(resources/(digest(routes)+'.bin')).write_bytes(routes)
for new,old in [('main','main53Protocol18'),('mainWorkbench','main53Protocol19')]:
    for field in ('control','previousControls','olderSystem','aprsText','flight','detail'):
        if field in profiles[new]:profiles[old][field]=profiles[new][field]
    profiles[new]['routes']=dict(asset=digest(routes),bytes=len(routes))
profiles['main49'] = dict(version='8.01.49', protocol=4, abi=1,
                          asset=digest(icons), bytes=len(icons), prefix='./')
with (root/'docs'/'release.mjs').open('w') as f:
    for var,obj in [('profiles',profiles),('xorKey',XOR_TABLE.hex()),('release',release)]:
        f.write('export const '+var+' = '+json.dumps(obj,indent=2)+';\n')

from distribution import build as export_distribution
export_distribution()
