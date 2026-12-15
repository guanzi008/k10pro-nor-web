import assert from 'node:assert/strict';
import {waveform,words} from './docs/pager.mjs';
import {execFileSync} from 'node:child_process';
const script=`
import sys,json
sys.path.insert(0,'../plugins/ports')
from reference import batches
print(json.dumps(batches([tuple(json.loads(sys.argv[1]))])))
`;
for(const [ric,fn,msg,wire] of [[123456,0,'12345','12345'],[123463,3,'HELLO','HELLO'],[123463,3,'A你好B','A\x0eDc:C\x0fB']]){
  const encoded=words(ric,fn,msg);
  const expected=JSON.parse(execFileSync(process.env.PY || 'python3',['-c',script,JSON.stringify([ric,fn,wire])]));
  assert.deepEqual(encoded.slice(18),expected);
  for(const rate of [512,1200,2400]){
    const wav=waveform(ric,fn,msg,rate);
    const hz=new DataView(wav.buffer).getUint32(24,true);
    const samples=new Int16Array(wav.buffer,44);
    assert.equal(samples.length,encoded.length*32*hz/rate);
    let offset=0;
    for(const w of encoded)for(let i=31;i>=0;i--)
      for(let j=0;j<hz/rate;j++)assert.equal(samples[offset++],(w>>>i)&1?-20000:20000);
  }
}
console.log('POCSAG test vectors: numeric, ASCII, Chinese and 512/1200/2400 WAV OK');
