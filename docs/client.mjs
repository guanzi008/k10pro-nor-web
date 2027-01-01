// SPDX-License-Identifier: MIT
import { encodeFrame, encodeMessage, FrameStreamParser } from './protocol/frame.mjs';

const request = 0x4b80;
const response = 0x4b81;
const options = {wireMode: 'xor', responseChecksum: 'placeholder'};
const errors = ['成功', '应用格式或校验不符', '应用写入暂不可用，请松开 PTT 并退出正在运行的应用',
  '目标槽位有其他数据', '目标槽内容已变动，请刷新', 'NOR 写入或读回失败', '需要 4 MiB NOR'];
const view = data => new DataView(data.buffer, data.byteOffset, data.byteLength);
const appABI = Object.freeze({4:1,6:2,7:2,8:2,9:2,10:2,11:2,12:2,13:2,14:2,15:2,16:2,17:2,18:2,19:2,20:2,21:2});
const upperErase = version => version >= 9 ? 48 : 40;
export function appHash(data) {
  let hash = 0x811c9dc5;
  for (const byte of data) hash = Math.imul(hash ^ byte, 0x01000193);
  return hash >>> 0;
}

function readHeader(data) {
  if (!(data instanceof Uint8Array) || data.length < 32)
    throw new Error('请选择本上位机支持的 .k10app 文件');
  const dv = view(data);
  const code = dv.getUint16(6, true);
  const entry = dv.getUint16(8, true);
  const fixups = dv.getUint16(10, true);
  const name = data.subarray(16, 32);
  const end = name.indexOf(0);
  const length = 32 + code + 2 * fixups;
  if (dv.getUint32(0, true) !== 0x4130314b || ![1,2].includes(dv.getUint16(4, true)) || length > 352 ||
      code % 2 || code < 2 || !(entry & 1) || entry >= code ||
      end < 1 || name[15] || name.subarray(0, end).some(byte => byte < 32 || byte > 126))
    throw new Error('应用格式不符');
  const title = new TextDecoder().decode(name.subarray(0, end));
  return {abi: dv.getUint16(4,true), name: title, header: data.slice(0, 32), code, entry, fixups, length, checksum: dv.getUint32(12, true)};
}

export function readModule(data) {
  const info = readHeader(data);
  if (data[30] === 126 && data[29] === 0) {
    const tail = data.subarray(info.length);
    const image = tail.slice(12);
    if (tail.length < 13 || view(tail).getUint32(0,true) !== 0x3130584b || image.length > 7168 ||
        view(tail).getUint32(4,true) !== image.length || appHash(image) !== view(tail).getUint32(8,true))
      throw new Error("扩展应用校验不符");
    for (let offset=3072;offset<image.length;offset+=4096) {
      const sector=image.subarray(offset,offset+4096);
      if (sector.length!==4096) throw new Error("扩展扇区不完整");
      const dv=view(sector), length=dv.getUint32(4,true);
      if (dv.getUint32(0,true)!==0x3830584b || !length || length>4080 ||
          dv.getUint32(12,true)!==(offset-3072)/4096 ||
          dv.getUint32(8,true)!==appHash(sector.subarray(16,16+length)))
        throw new Error("扩展扇区校验不符");
    }
    const base = data.slice(0, info.length);
    if (appHash(base.subarray(32)) !== info.checksum) throw new Error("引导校验不符");
    return {...info,data,base,image};
  }
  if (data.length !== info.length || appHash(data.subarray(32)) !== info.checksum)
    throw new Error('应用校验不符');
  const dv = view(data), {code, fixups} = info;
  let previous = -1;
  for (let index = 0; index < fixups; ++index) {
    const at = dv.getUint16(32 + code + index * 2, true);
    if (at <= previous || at % 4 || at + 4 > code || dv.getUint32(32 + at, true) >= code)
      throw new Error('应用地址表无效');
    previous = at;
  }
  return {...info, data};
}

const wait = ms => new Promise(resolve=>setTimeout(resolve,ms));
async function timed(promise,ms,message,code){
  let timer;
  try{
    return await Promise.race([promise,new Promise((_,reject)=>{
      timer=setTimeout(()=>reject(Object.assign(new Error(message),{code})),ms);
    })]);
  }finally{clearTimeout(timer);}
}

export class AppInstaller {
  constructor(transport) {
    this.transport = transport;
    this.sequence = 0;
    this.inventory = null;
    this.conflicts = new Set();
    this.parser = new FrameStreamParser({...options, direction: 'response'});
  }

  async exchange(operation,slot,data){
    const sequence=this.sequence=this.sequence%65535+1;
    const payload=new Uint8Array(4+data.length);
    payload.set([operation,slot]);
    view(payload).setUint16(2,sequence,true);
    payload.set(data,4);
    const frame=encodeFrame(encodeMessage(request,payload),options);
    const serial=this.transport.kind==='serial';
    const size=serial?64:frame.length;
    for(let offset=0;offset<frame.length;){
      if(offset)await wait(5);
      // The stock USB CDC receiver needs a short packet at the end. If the
      // last 64 bytes would fill a packet, send its final byte separately.
      const remaining=frame.length-offset;
      const count=serial&&remaining===size?size-1:Math.min(size,remaining);
      await timed(this.transport.write(frame.subarray(offset,offset+count)),4500,
        '串口写入超时','WRITE_TIMEOUT');
      offset+=count;
    }
    const deadline=Date.now()+(this.ackTimeout??4500);
    for(;;){
      // Never start a second reader after an ACK timeout. A late response
      // can satisfy this read, but only the active sequence is accepted.
      if(!this.reading)this.reading=this.transport.read();
      const received=await timed(this.reading,Math.max(1,deadline-Date.now()),
        '等待手台回执超时','ACK_TIMEOUT');
      this.reading=null;
      if(received===null)throw Error('串口已断开');
      for(const packet of this.parser.push(received)){
        const reply=packet.payload;
        if(packet.command!==response || reply.length<8 || reply[0]!==operation ||
           reply[1]!==slot || view(reply).getUint16(2,true)!==sequence)continue;
        if(!appABI[reply[5]] || view(reply).getUint16(6,true)!==16)
          throw Error('手台应用协议版本不匹配');
        if(this.version!=null && this.version!==reply[5])throw Error('固件版本变动，请重新连接');
        this.version=reply[5];
        if(reply[4]){
          const err=new Error(errors[reply[4]]??`操作失败 (${reply[4]})`);
          Object.assign(err,{status:reply[4],operation,slot});
          if(err.status===3 && operation>=1 && operation<=31)this.conflicts.add(slot);
          throw err;
        }
        if(this.transport.kind==='serial' && operation>=1 && operation<upperErase(this.version))await wait(20);
        return reply.slice(8);
      }
      if(Date.now()>=deadline)throw Object.assign(Error('等待手台回执超时'),{code:'ACK_TIMEOUT'});
    }
  }

  async command(operation,slot=0,data=new Uint8Array(),onRetry){
    if(this.pending)throw Error('请等待当前操作完成');
    if(!Number.isInteger(slot)||slot<0||slot>=16)throw Error('应用槽位无效');
    this.pending=true;
    let checking=false;
    try{
      // The ARM handler checks the expected slot hash before every page.
      // Never replay delete or erase, and never repeat a pending port write.
      const resourcePage=(this.version>=14 && (operation===49 || operation===50)) ||
        ([15,17,19,21].includes(this.version) && (operation===51 || operation===52));
      const canRetry=resourcePage || operation===0 || operation===254 || operation===255 ||
        (operation>=1 && operation<upperErase(this.version) && operation!==3);
      for(let attempt=0;;){
        try{
          if(checking){
            const actual=await this.exchange(0,slot,new Uint8Array());
            const desired=data.subarray(4,36);
            if(actual.length===32 && desired.length===32 && actual.every((v,i)=>v===desired[i]))
              return new Uint8Array();
            if((actual.length?readHeader(actual).checksum:0)!==view(data).getUint32(0,true))
              throw Object.assign(Error(errors[4]),{status:4});
            checking=false;
          }
          return await this.exchange(operation,slot,data);
        }catch(e){
          if(e.code!=='ACK_TIMEOUT' || !canRetry || attempt>=2)throw e;
          if(operation===1||operation===2)checking=true;
          this.parser.reset();
          attempt++;
          onRetry?.(attempt);
          await wait(100*attempt);
        }
      }
    }catch(error){
      if(!error.status){
        try{await this.transport.close();}catch{}
      }
      throw error;
    }finally{this.pending=false;}
  }

  async read(slot) {
    const data = await this.command(0, slot);
    if (!data.length) return null;
    if (data.length !== 32) throw new Error('槽位回复长度不符');
    const record=readHeader(data);
    this.checkVersion(record);
    return record;
  }

  // Protocol 6 before the boot fix rejects this optional read-only operation.
  async inspect(slot) {
    const data=await this.command(254,slot);
    if(data.length!==8 && data.length!==40)throw Error('应用槽检查回复长度不符');
    const dv=view(data),blank=0x34e76dc5;
    const info={empty:dv.getUint32(0,true)===blank,
      extra:[blank,0].includes(dv.getUint32(4,true)),legacy:null};
    if(data.length===40){
      try{
        const old=readHeader(data.slice(8));
        if(old.abi===1)info.legacy=old;
      }catch{ /* Unknown legacy metadata is never used as a write target. */ }
    }
    return info;
  }

  async inspectAll(){
    if(appABI[this.version]!==2)return null;
    const info=[];
    for(let i=0;i<16;i++){
      try{info.push(await this.inspect(i));}
      catch(e){
        if(i===0 && e.status===1)return null;
        throw e;
      }
    }
    this.conflicts.clear();
    return info;
  }

  available(slot,needsExtra=true){
    const state=this.inventory?.[slot];
    return !this.conflicts.has(slot) && (!state || (state.empty && (!needsExtra || state.extra)));
  }

  async list() {
    const slots = [];
    for (let index = 0; index < 16; ++index) slots.push(await this.read(index));
    this.inventory=await this.inspectAll();
    return slots;
  }

  checkVersion(module){
    if(module.abi!==appABI[this.version]) throw Error("插件与已连接的固件版本不匹配，请从对应目录重新下载");
  }

  async installAutomatic(module, slots) {
    let index = slots.findIndex(record => record?.name === module.name);
    const updating = index >= 0;
    if (!updating) index = slots.findIndex((s,i)=>!s && this.available(i,module.image?.length>3072));
    if (index < 0) throw new Error('应用容量已满，请先删除一个应用');
    return {...await this.install(index, module, slots[index]), updating};
  }

  async install(slot, module, previous, progress) {
    const checked = readModule(module.data);
    if (!Number.isInteger(slot) || slot < 0 || slot >= 16) throw new Error('应用槽位无效');
    const target = await this.read(slot);
    this.checkVersion(checked);
    if ((target?.checksum ?? 0) !== (previous?.checksum ?? 0)) throw new Error(errors[4]);
    if(this.inventory){
      const info=await this.inspect(slot);
      if((!target && !info.empty) || (checked.image?.length>3072 && !info.extra)){
        this.inventory[slot]=info;
        throw Error('第 '+(slot+1)+' 槽有其他数据，已停止写入，请刷新后重试');
      }
    }
    return this.writeRecord(slot, checked, target, progress);
  }

  async writeRecord(slot, checked, previous, progress) {
    this.checkVersion(checked);
    if(checked.name==='BLE Report' && this.version<7)throw Error('蓝牙上报需要新版 8.01.53 主固件');
    // One record plus the extended pages. Count only acknowledged writes.
    const total = 1 + Math.ceil((checked.image?.length ?? 0) / 256);
    let confirmed = 0;
    progress?.('write',confirmed,total);
    if (checked.image) await this.command(255,slot);
    const data = new Uint8Array(4 + (checked.base ?? checked.data).length);
    view(data).setUint32(0, previous?.checksum ?? 0, true);
    data.set(checked.base ?? checked.data, 4);
    const retry=n=>progress?.('retry',confirmed,total,n);
    await this.command(this.version >= 3 ? 2 : 1, slot, data,retry);
    progress?.('write',++confirmed,total);
    if (checked.image) {
      for (let i=0;i<checked.image.length;i+=256) {
        const bytes = checked.image.subarray(i,i+256);
        const part = new Uint8Array(4+bytes.length);
        view(part).setUint32(0,checked.checksum,true);
        part.set(bytes,4);
        await this.command(4+i/256,slot,part,retry);
        progress?.('write',++confirmed,total);
      }
    }
    progress?.('verify',confirmed,total);
    const result = await this.read(slot);
    if (!result || !checked.header.every((value, index) => value === result.header[index]))
      throw new Error('写入后槽位校验不符');
    if(this.inventory)this.inventory[slot].empty=false;
    return {...result, slot};
  }

  // The device validates the fixed tag and 9-bit index, checks its JEDEC
  // geometry, then reads back the complete sector. No raw addresses on wire.
  async clearUpper(progress,signal) {
    if(appABI[this.version]!==2 || !this.inventory)throw Error('当前固件不支持清空');
    const last=0x104; // 0x304000: keep the active UI until the last step
    for(let step=0;step<512;step++){
      if(signal?.aborted)throw Error('已停止');
      const i=step===511?last:step>=last?step+1:step;
      const payload=new Uint8Array(this.version>=7?8:4);
      view(payload).setUint32(0,0x4e500200+i,true);
      await this.command(upperErase(this.version),0,payload);
      progress(step+1,512);
    }
  }

  // A confirmed replacement can erase only a named resource sector.
  // Operation 48/40 verifies NOR geometry and the erased sector on the radio.
  async replaceResourceSector(sector) {
    if (!Number.isInteger(sector) || appABI[this.version]!==2 ||
        !(sector===0x304 || ([20,21].includes(this.version) && sector>=0x336 && sector<=0x33d) || ([18,19,20,21].includes(this.version) && sector>=0x332 && sector<=0x335) || ([16,17,18,19,20,21].includes(this.version) && (sector===0x330 || sector===0x331)) || (this.version>=14 && sector>=0x305 && sector<=0x30c) ||
          ([15,17,19,21].includes(this.version) && (sector===0x30d || sector===0x30e || (this.version===21 && sector===0x30f)))))
      throw Error('只能覆盖当前固件的资源扇区');
    const payload=new Uint8Array(this.version>=7?8:4);
    view(payload).setUint32(0,0x4e500000|sector,true);
    await this.command(upperErase(this.version),0,payload);
  }

  async migrateSystemResources(fingerprints) {
    if(appABI[this.version]!==2 || this.version<7 || !fingerprints?.length)return false;
    return this.migrateResourceSector(0x304,fingerprints);
  }

  async migrateWorkbenchSector(sector,fingerprints) {
    if(![15,17,19,21].includes(this.version) || (sector!==0 && sector!==1 && !(sector===2 && this.version===21)))throw Error('蓝牙控制资源区无效');
    return this.migrateResourceSector(0x30d+sector,fingerprints);
  }

  async migrateResourceSector(sector,fingerprints) {
    const payload=new Uint8Array(8);
    const fields=view(payload);
    fields.setUint32(0,0x4e500000|sector,true);
    for(const fingerprint of fingerprints){
      if(!Number.isInteger(fingerprint) || fingerprint<=0 || fingerprint>0xffffffff)
        throw Error('旧资源校验值无效');
      fields.setUint32(4,fingerprint,true);
      try{
        await this.command(upperErase(this.version),0,payload);
        return true;
      }catch(error){
        if(error.status!==4)throw error;
      }
    }
    return false;
  }

  async installFlight(data,progress) {
    if(![16,17,18,19,20,21].includes(this.version) || data.length!==8192)
      throw Error('航空报文资源与固件版本不匹配');
    await this.#aviationPages(data,progress,14);
  }

  async installDetail(data,progress){
    if(![18,19,20,21].includes(this.version) || data.length!==16384)
      throw Error('航空扩展与固件版本不匹配');
    await this.#aviationPages(data,progress,8);
  }

  async installRoutes(data,progress){
    if(![20,21].includes(this.version) || data.length!==32768)
      throw Error('航空译读和蓝牙上报与固件版本不匹配');
    await this.#aviationPages(data,progress,12);
  }

  // Selector 12 uses a 32 KiB offset. Report conflicts by 4 KiB sector.
  // Check every page of a package before writing the first page.
  async #aviationPages(data,progress,first){
    const blank=appHash(new Uint8Array(256).fill(255));
    const read=async(slot,offset)=>{
      const check=await this.command(49,first===12?12:first+slot,offset);
      if(check.length!==4)throw Error('航空资源校验回复长度错误');
      return view(check).getUint32(0,true);
    };
    const pending=[];
    for(let pos=0;pos<data.length;pos+=256){
      const slot=pos>>12, offset=new Uint8Array(4);
      view(offset).setUint32(0,first===12?pos:pos%4096,true);
      const page=data.subarray(pos,pos+256), expected=appHash(page);
      const stored=await read(slot,offset);
      if(stored!==expected){
        if(stored!==blank)throw Object.assign(Error('航空报文区域有其他数据'),{status:3,slot});
        pending.push({slot,offset,page,expected});
      }
      progress?.('检查',pos/256+1,data.length/256);
    }
    let done=0;
    for(const {slot,offset,page,expected} of pending){
      const block=new Uint8Array(260);
      block.set(offset);block.set(page,4);
      try{await this.command(50,first===12?12:first+slot,block);}
      catch(e){if(e.status===3)e.slot=slot;throw e;}
      if(await read(slot,offset)!==expected)throw Error('航空报文资源写入后校验失败');
      progress?.('安装',++done,pending.length);
    }
  }

  async installAprsText(data, progress) {
    if(this.version<14 || data.length!==8*4096)throw Error('APRS 中文资源与固件版本不匹配');
    // The previous pack left these seven pages erased. Check all seven
    // before installing the first one. A compatible bit pattern alone
    // does not establish that an occupied page belongs to this package.
    const blank=appHash(new Uint8Array(256).fill(255));
    for(let pos=0x7900;pos<data.length;pos+=256){
      const offset=new Uint8Array(4);
      view(offset).setUint32(0,pos%4096,true);
      const check=await this.command(49,7,offset);
      if(check.length!==4)throw Error('NOR 资源校验回复长度错误');
      const stored=view(check).getUint32(0,true);
      if(stored!==blank && stored!==appHash(data.subarray(pos,pos+256)))
        throw Object.assign(Error('航空运行库区域有其他数据'),{status:3,slot:7});
    }
    await this.installResourcePages(data,49,progress);
  }

  async installWorkbench(data, progress, previousSectors = []) {
    if(![15,17,19,21].includes(this.version) || ![8192,12288].includes(data.length))throw Error('工作台资源与固件版本不匹配');
    await this.installResourcePages(data,51,progress,previousSectors);
  }

  async installResourcePages(data,operation,progress,previousSectors = []) {
    const pageSize=256, sectorSize=4096;
    const blankPage=new Uint8Array(pageSize).fill(255);
    const blankHash=appHash(blankPage);
    for(let start=0;start<data.length;start+=pageSize){
      const sector=Math.floor(start/sectorSize);
      const previous=previousSectors[sector];
      if(operation===51 && start%sectorSize===0 && previous?.length){
        for(let offset=0;offset<sectorSize;offset+=pageSize){
          const pointer=new Uint8Array(4);
          view(pointer).setUint32(0,offset,true);
          const check=await this.command(51,sector,pointer);
          if(check.length!==4)throw Error('NOR 资源校验回复长度错误');
          const actual=view(check).getUint32(0,true);
          const desired=appHash(data.subarray(start+offset,start+offset+pageSize));
          if(actual!==blankHash && actual!==desired){
            await this.migrateWorkbenchSector(sector,previous);
            break;
          }
        }
      }
      const page=data.subarray(start,start+pageSize);
      const expected=appHash(page);
      const offset=new Uint8Array(4);
      view(offset).setUint32(0,start%sectorSize,true);
      const check=await this.command(operation,sector,offset);
      if(check.length!==4)throw Error('NOR 资源校验回复长度错误');
      if(view(check).getUint32(0,true)!==expected){
        const block=new Uint8Array(4+pageSize);
        block.set(offset);
        block.set(page,4);
        await this.command(operation+1,sector,block);
      }
      progress?.(start/pageSize+1,data.length/pageSize);
    }
  }

  async remove(slot, previous) {
    if (!Number.isInteger(slot) || slot < 0 || slot >= 16) throw new Error('应用位置无效');
    const current = await this.read(slot);
    if (this.version < 4) throw new Error('请升级到支持删除应用的新版入口固件');
    if (!current || current.checksum !== previous.checksum) throw new Error(errors[4]);
    await this.removeRecord(slot, current);
  }

  async removeRecord(slot, record) {
    const expected = new Uint8Array(4);
    view(expected).setUint32(0, record.checksum, true);
    await this.command(3, slot, expected);
    if (await this.read(slot)) throw new Error('删除后读回失败');
  }
}
