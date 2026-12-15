// UV-K10 Pro Chinese 8.01.49, stock BL 8.01.10. Application updates only.
import { COMMAND, FrameStreamParser, encodeFrame, encodeMessage } from './protocol/frame.mjs';
import { release, xorKey } from './release.mjs';

const fromHex = hex => Uint8Array.from(hex.match(/../g), x => parseInt(x,16));
const view = bytes => new DataView(bytes.buffer,bytes.byteOffset,bytes.length);
const ascii = bytes => new TextDecoder().decode(bytes).split('\0')[0];
const key = fromHex(xorKey);
export const BLOCK = 256;

async function sha256(data) {
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),
    b=>b.toString(16).padStart(2,'0')).join('');
}

export async function identify(bytes) {
  if (bytes.length < 8214 || bytes.length > 479*BLOCK+18)
    throw Error('文件大小不符合要求，请选择 CPS 程序包。');
  const body=bytes.subarray(0,-2);
  let crc=0;
  for (const b of body) {
    crc^=b<<8;
    for(let i=0;i<8;i++) crc=((crc<<1) ^ (crc&0x8000?0x1021:0))&65535;
  }
  if (crc!==view(bytes).getUint16(body.length,true))
    throw Error('CPS 校验失败。请检查文件完整性，不能使用裸镜像。');
  const hash=await sha256(bytes);
  const kind=Object.keys(release).find(k=>release[k].cps===hash);
  if (!kind) throw Error('文件与已验证版本不匹配，请使用原厂中文 8.01.49 发布包或本版 CPS 包。');
  const decoded=body.map((b,i)=>b^key[i%key.length]);
  if (ascii(decoded.slice(8192,8208))!=='8.01.49') throw Error('错误的 APP 版本');
  const raw=new Uint8Array(decoded.length-16);
  raw.set(decoded.subarray(0,8192));
  raw.set(decoded.subarray(8208),8192);
  await verifyImage(kind,raw);
  return {kind,raw};
}

async function verifyImage(kind,raw) {
  if (!Object.hasOwn(release,kind) || raw.length!==release[kind].size ||
      raw.length>479*BLOCK || view(raw).getUint32(0,true)!==0x20003f20 ||
      view(raw).getUint32(4,true)!==0x080020d5 || await sha256(raw)!==release[kind].sha)
    throw Error('镜像校验失败，已停止操作。');
}

export async function prepare(source,target) {
  if (!source || !Object.hasOwn(release,target) || (source.kind!=='stock' && target!==source.kind))
    throw Error('请选择与当前步骤匹配的程序包。');
  const raw=new Uint8Array(release[target].size);
  raw.set(source.raw);
  if (source.kind!==target)
    for (const [offset,hex] of release[target].changes) raw.set(fromHex(hex),offset);
  await verifyImage(target,raw);
  return {kind:target,raw};
}

function timed(promise,ms,message) {
  let timer;
  const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(message)),ms);});
  return Promise.race([promise,timeout]).finally(()=>clearTimeout(timer));
}

export async function flash(transport,image,progress) {
  const raw=image.raw.slice();
  await verifyImage(image.kind,raw);
  const parser=new FrameStreamParser({direction:'response',wireMode:'xor',
    responseChecksum:'crc16-x25-or-placeholder',maxFrameLength:72});
  const send=(command,payload,length)=>timed(transport.write(encodeFrame(
    encodeMessage(command,payload,length),{wireMode:'xor'})),5000,'写入串口超时');
  async function receive(match,ms,message) {
    const end=performance.now()+ms;
    for (;;) {
      const left=end-performance.now();
      if(left<=0) throw Error(message);
      const chunk=await timed(transport.read(),left,message);
      if(chunk===null) throw Error('串口已断开');
      for(const frame of parser.push(chunk)) if(match(frame)) return;
    }
  }
  await receive(({command,payload})=>{
    if(command!==COMMAND.BOOT_READY || payload.length!==32) return false;
    if(ascii(payload.subarray(16))!=='8.01.10') throw Error('引导版本不匹配，仅支持 BL 8.01.10。');
    return true;
  },12000,'没有收到升级就绪帧。请按住 PTT 开机进入升级模式，再选择正确串口。');
  const version=new Uint8Array(16);
  version.set(new TextEncoder().encode('8.01.49'));
  await send(COMMAND.BOOT_CONNECT,version,24);
  await new Promise(resolve=>setTimeout(resolve,150));
  const total=Math.ceil(raw.length/BLOCK);
  const seq=1+crypto.getRandomValues(new Uint32Array(1))[0]%0x7ffffffe;
  progress(0,total);
  for(let i=0;i<total;i++){
    const packet=new Uint8Array(12+BLOCK);
    const dv=view(packet);
    dv.setUint32(0,seq,true);
    dv.setUint16(4,i,true);
    dv.setUint16(6,total,true);
    dv.setUint16(8,BLOCK,true);
    packet.set(raw.subarray(i*BLOCK,(i+1)*BLOCK),12);
    await send(COMMAND.BOOT_WRITE,packet,272);
    await receive(({command,payload})=>{
      if(command!==COMMAND.BOOT_ACK || payload.length!==8) return false;
      const ack=view(payload);
      if(ack.getUint32(0,true)!==seq || ack.getUint16(4,true)!==i) return false;
      if(payload[6]) throw Error('引导程序拒绝第 '+(i+1)+' 块，状态 '+payload[6]+'。');
      return true;
    },i===0?8500:4000,'第 '+(i+1)+' 块未获确认。');
    progress(i+1,total);
  }
}
