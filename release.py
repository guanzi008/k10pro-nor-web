"""Generate the pinned Pages release from the verified sibling firmware build."""
import hashlib
import json
from pathlib import Path
import sys

root = Path(__file__).resolve().parent
sys.path.insert(0, str(root.parent / 'firmware'))
from stock import SHA, OUT
from tools.fwtool import XOR_TABLE, unpack_firmware

def digest(data):
    return hashlib.sha256(data).hexdigest()

base = (OUT/'stock.raw').read_bytes()
stock = Path(sys.argv[1]).read_bytes()
assert digest(stock) == SHA and unpack_firmware(stock).raw == base
release = {'stock':dict(cps=SHA,sha=digest(base),size=len(base))}
key,stem = 'main','main'
cps = (OUT/(stem+'-CPS.bin')).read_bytes()
raw = unpack_firmware(cps).raw
assert raw == (OUT/(stem+'.raw')).read_bytes()
replay = json.loads((OUT/(stem+'-bl.json')).read_text())
assert replay['installed_images_match'] and all(
    row['application_readback_matches'] and row['resident_bootloader_and_identity_unchanged']
    for row in replay['transports'])
assert digest(cps)+'  '+stem+'-CPS.bin' in (OUT/'SHA256SUMS').read_text()
release[key] = dict(cps=digest(cps),sha=digest(raw),size=len(raw))
folder = root/"docs"/"firmware"
folder.mkdir(exist_ok=True)
(folder/(digest(cps)+".bin")).write_bytes(cps)
icons = (OUT/'icons-300000.bin').read_bytes()
assert len(icons)==514 and icons==base[0x1f0d4-0x2000:0x1f2d6-0x2000]
resources=root/'docs/resources'
resources.mkdir(exist_ok=True)
(resources/(digest(icons)+'.bin')).write_bytes(icons)
(root/'docs/release.mjs').write_text('export const iconSha = "'+digest(icons)+'";\nexport const xorKey = "'+XOR_TABLE.hex()+'";\nexport const release = '+json.dumps(release,indent=2)+';\n')
