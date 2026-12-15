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
for key,stem in [('install','01-install'),('main','02-main')]:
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
(root/'docs/release.mjs').write_text('export const xorKey = "'+XOR_TABLE.hex()+'";\nexport const release = '+json.dumps(release,indent=2)+';\n')
