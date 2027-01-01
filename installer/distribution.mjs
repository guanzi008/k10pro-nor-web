// SPDX-License-Identifier: MIT
// Only data comes from the release server. All JS, USB and flash logic stays local.
import {release as bundledRelease,profiles as bundledProfiles} from './release.mjs?v=sync114';
import bundled49 from './catalog.mjs?v=sync114';
import bundled53 from './8.01.53/catalog.mjs?v=sync114';
import {identify} from './boot.mjs?v=sync114';
import {readModule,appHash} from './client.mjs?v=sync114';
import floor from './distribution-version.mjs?v=sync114';

const base='https://k10.mm.md/';
const hash=value=>typeof value==='string' && /^[a-f0-9]{64}$/.test(value);
const uint=n=>Number.isInteger(n)&&n>=0&&n<=0xffffffff;
const validList=v=>Array.isArray(v)&&v.length<=2048&&v.every(uint);
const validSectors=v=>Array.isArray(v)&&[2,3].includes(v.length)&&v.every(validList);
const check=ok=>{if(!ok)throw Error('发布包校验失败');};
const sha=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),
  n=>n.toString(16).padStart(2,'0')).join('');
function validateIndex(index){
  check(index?.schema===1 && Number.isSafeInteger(index.revision) && index.revision>=floor.revision &&
    hash(index.sha) && (index.revision!==floor.revision || index.sha===floor.sha) &&
    Number.isInteger(index.bytes) && index.bytes>0 && index.bytes<=8*1024*1024);
}
const parse=data=>JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(data));
async function download(path,limit,timeout){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);
  try{
    const response=await fetch(base+path,{cache:'no-store',redirect:'error',credentials:'omit',
      referrerPolicy:'no-referrer',signal:controller.signal});
    if(!response.ok)throw Error('发布站暂时不可用');
    const reader=response.body.getReader(), data=new Uint8Array(limit);
    let length=0;
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      if(length+value.length>limit){controller.abort();throw Error('发布包过大');}
      data.set(value,length);length+=value.length;
    }
    return data.subarray(0,length);
  }finally{clearTimeout(timer);}
}

export async function verifyBundle(index,bytes){
  validateIndex(index);
  check(bytes.byteLength===index.bytes && await sha(bytes)===index.sha);
  const {schema,release,profiles,catalogs,previews,files}=parse(bytes);
  check(schema===1 && Object.keys(release).length===Object.keys(bundledRelease).length &&
    Object.keys(profiles).length===Object.keys(bundledProfiles).length && Object.keys(catalogs).length===2);
  const data=new Map();
  const get=(key,len)=>{
    const file=data.get(key);
    check(file && file.length===len);
    return file;
  };
  check(Object.keys(files).length<=1024);
  for(const [key,text] of Object.entries(files)){
    check(hash(key)&&typeof text==='string'&&text.length<=1024*1024);
    const file=Uint8Array.from(atob(text),c=>c.charCodeAt(0));
    check(await sha(file)===key);
    data.set(key,file);
  }
  for(const [kind,local] of Object.entries(bundledRelease)){
    const item=release[kind];
    check(item?.version===local.version && item.stack===local.stack && item.size===local.size &&
      hash(item.cps)&&hash(item.sha));
    if(!kind.startsWith('main')){
      check(item.cps===local.cps && item.sha===local.sha);
      continue;
    }
    check((await identify(get(item.cps,item.size+18),release)).kind===kind);
  }
  for(const [kind,local] of Object.entries(bundledProfiles)){
    const p=profiles[kind];
    for(const field of ['version','protocol','abi','prefix'])check(p?.[field]===local[field]);
    check(p.bytes>0 && p.bytes<=4096 && p.bytes%(p.control?256:257)===0);
    get(p.asset,p.bytes);
    if(local.previousSectors)check(validList(p.previousSectors));
    check(!!p.control===!!local.control && !!p.aprsText===!!local.aprsText);
    check(!!p.flight===!!local.flight);
    check(!!p.detail===!!local.detail);
    check(!!p.routes===!!local.routes);
    if(p.routes){
      check(p.routes.bytes===32768);
      get(p.routes.asset,p.routes.bytes);
    }
    if(p.detail){
      check(p.detail.bytes===16384);
      get(p.detail.asset,p.detail.bytes);
    }
    if(p.flight){
      check(p.flight.bytes===8192);
      get(p.flight.asset,p.flight.bytes);
    }
    if(p.aprsText){
      check(p.aprsText.bytes===local.aprsText.bytes);
      get(p.aprsText.asset,p.aprsText.bytes);
    }
    if(p.control){
      check(p.control.bytes===local.control.bytes && uint(p.olderSystem) &&
        Array.isArray(p.previousControls) && p.previousControls.length<=128);
      for(const c of [p.control,...p.previousControls]){
        check([8192,12288].includes(c.bytes) && c.previousSectors.length*4096===c.bytes);
        const file=get(c.asset,c.bytes);
        if(c.system){
          check(c!==p.control && c.system.bytes===4096 && validList(c.system.previousSectors));
          get(c.system.asset,c.system.bytes);
        }
        check(validSectors(c.previousSectors));
        if(c!==p.control)check(appHash(file)===c.hash);
      }
    }
  }
  check(readModule(get('fd55d44b3acd2d21f97f5f0d043d1930bf79f267decbbaabc2ce11396817e2dc',7532)).name==='ACARS RX');
  check(readModule(get('d6511696b4bf2e6c92c35767ce994de1e954ca113d80d8f7b31305016eb14ba8',7530)).name==='ACARS RX');
  for(const sha of ['8dcd6e4e6b76350f8b9dd311057ad18b5158f0c04f35356b3f325fbc28e656f0',
                   'a7bb4b61b520f8c2b94a14079f0dc8cd7fab82628c020980042d3006fc8fe0e7']){
    check(readModule(get(sha,7514)).name==='ACARS RX');
  }
  for(const p of [profiles.main,profiles.main49]){
    const apps=catalogs[p.prefix],ids=new Set(),titles=new Set();
    check(Array.isArray(apps)&&apps.length>0&&apps.length<=256);
    for(const app of apps){
      check(typeof app.id==='string'&&/^[a-z0-9][a-z0-9_-]{0,63}$/.test(app.id)&&
        !(app.id in Object.prototype) && !ids.has(app.id) && !titles.has(app.title));
      check(['工具','发送','接收','图形','系统','游戏'].includes(app.category) &&
        [app.name,app.desc,app.keys].every(t=>typeof t==='string'&&t.length<=4096));
      ids.add(app.id);titles.add(app.title);
      const info=readModule(get(app.sha,app.bytes));
      check(info.abi===p.abi && info.name===app.title);
    }
  }
  for(const [path,key] of Object.entries(previews)){
    check(/^\.\/(8\.01\.53\/)?lcd\/[a-zA-Z0-9_-]+\.(png|gif)$/.test(path)&&data.has(key));
  }
  return {release,profiles,catalogs,previews,data};
}

// One record contains the whole validated set. A failed transaction or
// interrupted download cannot replace just part of the previous release.
function storage(write){
  return new Promise((resolve,reject)=>{
    let expired=false;
    const timer=setTimeout(()=>{expired=true;reject(Error('缓存超时'));},1800);
    const open=indexedDB.open('k10pro-nor-installer',1);
    open.onupgradeneeded=()=>open.result.createObjectStore('snapshots');
    open.onerror=()=>{clearTimeout(timer);reject(open.error);};
    open.onsuccess=()=>{
      const db=open.result;
      if(expired){db.close();return;}
      const tx=db.transaction('snapshots',write?'readwrite':'readonly');
      const store=tx.objectStore('snapshots'),read=store.get('active');
      read.onsuccess=()=>{
        if(write && !(read.result?.index?.revision>write.index.revision))store.put(write,'active');
      };
      tx.oncomplete=()=>{clearTimeout(timer);db.close();resolve(read.result);};
      tx.onabort=()=>{clearTimeout(timer);db.close();reject(tx.error);};
    };
  });
}

const builtin={release:bundledRelease,profiles:bundledProfiles,catalogs:{'./':bundled49,'./8.01.53/':bundled53}};
export async function chooseRelease(progress){
  const local=storage().catch(()=>null);
  try{
    const index=parse(await download('distribution.json?t='+Date.now(),2048,4000));
    validateIndex(index);
    const saved=await local;
    if(saved?.index?.revision>index.revision){
      try{return {set:await verifyBundle(saved.index,saved.bytes),source:'缓存',index:saved.index,error:Error('在线版本较旧')};}
      catch{/* Invalid cached revision cannot veto the online release. */}
    }
    if(saved?.index?.sha===index.sha){
      try{return {set:await verifyBundle(index,saved.bytes),source:'在线',index};}
      catch{/* Discard unreadable cache and fetch a fresh copy. */}
    }
    progress('正在下载并校验固件、资源和应用…');
    const bytes=await download('distribution/'+index.sha+'.json',index.bytes,12000);
    const set=await verifyBundle(index,bytes);
    const persisted=await storage({index,bytes}).then(()=>true,()=>false);
    return {set,source:persisted?'在线':'在线（未缓存）',index};
  }catch(error){
    const saved=await local;
    if(saved)try{
      return {set:await verifyBundle(saved.index,saved.bytes),source:'缓存',index:saved.index,error};
    }catch{/* Damaged cache. Use only the complete local snapshot. */}
    return {set:builtin,source:'内置',index:floor,error};
  }
}
