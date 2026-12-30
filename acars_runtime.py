"""Do not publish a 53 plugin alongside an unrelated auxiliary runtime."""
import hashlib
import json

def check_runtime(plugins, docs):
    bank = (plugins / 'build/acars-runtime.bin').read_bytes()
    profiles = json.JSONDecoder().raw_decode((docs / 'release.mjs').read_text().split('export const profiles = ',1)[1])[0]
    for key in ('main','mainWorkbench'):
        asset=profiles[key]['detail']['asset']
        routes=(plugins/'build/acars-routes.bin').read_bytes()
        if len(routes)!=32768 or hashlib.sha256(routes).hexdigest()!=profiles[key]['routes']['asset']:
            raise ValueError('ACARS routes mismatch')
        detail=(plugins/'build/acars-detail.bin').read_bytes()
        if len(detail)!=16384 or hashlib.sha256(detail).hexdigest()!=asset or (docs/'resources'/(asset+'.bin')).read_bytes()!=detail:
            raise ValueError('ACARS extension mismatch')
        flight = (plugins/'build/acars-flight.bin').read_bytes()
        asset = profiles[key]['flight']['asset']
        if (len(flight)!=8192 or hashlib.sha256(flight).hexdigest()!=asset or
                (docs/'resources'/(asset+'.bin')).read_bytes()!=flight):
            raise ValueError('ACARS flight parser and dictionary mismatch')
        sha = profiles[key]['aprsText']['asset']
        pack = (docs / 'resources' / (sha+'.bin')).read_bytes()
        if (hashlib.sha256(pack).hexdigest()!=sha or len(pack)!=32768 or
                not 0<len(bank)<=1792 or pack[0x7900:]!=bank.ljust(1792,b'\xff')):
            raise ValueError('Build and export the matching ACARS runtime before syncing the plugin')
