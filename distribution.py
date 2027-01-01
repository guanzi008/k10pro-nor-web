"""Export the immutable, data-only installer snapshot consumed by the two workbenches."""
from pathlib import Path
import base64
import hashlib
import json
import re

ROOT = Path(__file__).resolve().parent / 'docs'


def digest(data):
    return hashlib.sha256(data).hexdigest()


def encode(data):
    return json.dumps(data, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode()


def build():
    decoder = json.JSONDecoder()
    text = (ROOT / 'release.mjs').read_text()
    def constant(name):
        return decoder.raw_decode(text.split('export const '+name+' = ', 1)[1])[0]

    release, profiles = constant('release'), constant('profiles')
    files, catalogs, previews = {}, {}, {}
    def include(path, key=None, size=None):
        data = (ROOT / path).read_bytes()
        if (key and digest(data) != key) or (size and size != len(data)):
            raise ValueError('Mismatched installer asset '+str(path))
        files[digest(data)] = base64.b64encode(data).decode('ascii')
        return digest(data)

    for kind, row in release.items():
        if kind.startswith('main'):
            include('firmware/'+row['cps']+'.bin', row['cps'], row['size']+18)
    for row in profiles.values():
        for res in [row, row.get('control'), row.get('aprsText'), row.get('flight'), row.get('detail'),row.get('routes'), *row.get('previousControls', [])]:
            if res:
                if res.get('system'):
                    sys=res['system']
                    include('resources/'+sys['asset']+'.bin',sys['asset'],sys['bytes'])
                include('resources/'+res['asset']+'.bin', res['asset'], res.get('bytes',8192))
    for name in ('acarsrx','acarsrx-v6','acarsrx-v7','acarsrx-v9'):
        include('8.01.53/compat/'+name+'.k10app')
    for prefix in ('./','./8.01.53/'):
        folder = ROOT / prefix
        apps = decoder.raw_decode((folder/'catalog.mjs').read_text().split('export default ',1)[1])[0]
        catalogs[prefix] = apps
        for app in apps:
            if not re.fullmatch('[a-z0-9_-]+',app['id']):
                raise ValueError('Invalid app id')
            include(prefix+'examples/'+app['id']+'.k10app',app['sha'],app['bytes'])
        for path in (folder/'lcd').iterdir():
            if path.suffix in ('.png','.gif'):
                previews[prefix+'lcd/'+path.name]=include(path)
    data=encode(dict(schema=1,release=release,profiles=profiles,catalogs=catalogs,previews=previews,files=files))
    key=digest(data)
    index=ROOT/'distribution.json'
    old=json.loads(index.read_text()) if index.exists() else {}
    revision=old.get('revision',0)+int(old.get('sha')!=key)
    out=ROOT/'distribution'
    out.mkdir(exist_ok=True)
    payload=out/(key+'.json')
    payload.write_bytes(data)
    index.write_bytes(encode(dict(schema=1,revision=revision,sha=key,bytes=len(data)))+b'\n')
    # The last version remains usable from clients' own verified cache.
    for path in out.glob('*.json'):
        if path!=payload and re.fullmatch('[a-f0-9]{64}',path.stem):
            path.unlink()
    print('Distribution',revision,key,len(data),'bytes',len(files),'files')


if __name__ == '__main__':
    build()
