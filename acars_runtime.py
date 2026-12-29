"""Do not publish a 53 plugin alongside an unrelated auxiliary runtime."""
import hashlib
import json

def check_runtime(plugins, docs):
    bank = (plugins / 'build/acars-runtime.bin').read_bytes()
    profiles = json.JSONDecoder().raw_decode((docs / 'release.mjs').read_text().split('export const profiles = ',1)[1])[0]
    for key in ('main','mainWorkbench'):
        sha = profiles[key]['aprsText']['asset']
        pack = (docs / 'resources' / (sha+'.bin')).read_bytes()
        if (hashlib.sha256(pack).hexdigest()!=sha or len(pack)!=32768 or
                not 0<len(bank)<=1792 or pack[0x7900:]!=bank.ljust(1792,b'\xff')):
            raise ValueError('Build and export the matching ACARS runtime before syncing the plugin')
