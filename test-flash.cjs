// Browser test with a simulated serial port. No system device is opened.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {resolve}=require('node:path');
const {createHash}=require('node:crypto');
const build=resolve(process.env.K10_FIRMWARE_BUILD||resolve(__dirname,'../firmware/build'));
const stock=resolve(process.argv[2]);
const url=process.argv[3]||'http://127.0.0.1:18194/';
const key=Buffer.from('166c14e62e910d402135d5401303e980','hex');
const xor=data=>Buffer.from(data.map((x,i)=>x^key[i%key.length]));
function crc(body){
  let x=65535;
  for(const b of body){x^=b;for(let k=0;k<8;k++)x=x&1?(x>>1)^0x8408:x>>1;}
  return x^65535;
}
function reply(cmd,payload){
  const data=Buffer.alloc(payload.length+6);
  data.writeUInt16LE(cmd);data.writeUInt16LE(payload.length,2);
  payload.copy(data,4);data.writeUInt16LE(65535,data.length-2);
  return [...Buffer.from([171,205,data.length-2,0]),...xor(data),220,186];
}
(async()=>{
 const {profiles,release}=await import('./docs/release.mjs');
 const {appHash,readModule}=await import('./docs/client.mjs');
 const assets=Object.fromEntries(Object.values(profiles).map(profile=>[profile.protocol,
   readFileSync(resolve(__dirname,'docs/resources',profile.asset+'.bin'))]));
 const textProfile=profiles.main.aprsText;
 const textAsset=textProfile&&readFileSync(resolve(__dirname,'docs/resources',textProfile.asset+'.bin'));
 const controlAsset=readFileSync(resolve(__dirname,'docs/resources',profiles.mainWorkbench.control.asset+'.bin'));
 const previousControls=profiles.mainWorkbench.previousControls.map(({asset})=>readFileSync(resolve(__dirname,'docs/resources',asset+'.bin')));
 const sharedControl=previousControls.find(data=>createHash('sha256').update(data).digest('hex').startsWith('af80e159419f'));
 assert(sharedControl);
 let targetControl=controlAsset;
 const firstControl=readFileSync(resolve(__dirname,'docs/resources','c65f451c936cf3f36aa159874d2703d2aafc5da441b46a7cd08d9f0314c166cf.bin'));
 const completeSector=protocol=>appHash(Buffer.concat([assets[protocol],Buffer.alloc(4096-assets[protocol].length,255)]));
 const browser=await chromium.launch({args:['--no-sandbox']});
 try{
 const p=await browser.newPage({viewport:{width:1280,height:930}});
 p.setDefaultTimeout(15000);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 let mode,seq,blocks,raw,connects,version,appProtocol=0;
 const radioControl=()=>[15,17,19].includes(appProtocol)?sharedControl:targetControl;
 let partialApp=Buffer.alloc(0),oldSector,installedBlocks=0,resourcesWritten=0,eraseCount=0,resourceRequests=0;
 const flightAsset=readFileSync(resolve(__dirname,'docs/resources',profiles.main.flight.asset+'.bin'));
 const routesAsset=readFileSync(resolve(__dirname,'docs/resources',profiles.main.routes.asset+'.bin'));
 let routesNor=Buffer.alloc(32768,255),routeWrites=0;
 const detailAsset=readFileSync(resolve(__dirname,'docs/resources',profiles.main.detail.asset+'.bin'));
 let detailNor=Buffer.alloc(16384,255),detailWrites=0;
 let flightNor=Buffer.alloc(8192,255),flightWrites=0;
 let textNor=Buffer.alloc(32768,255),textReads=0,textWrites=0;
 let controlNor=Buffer.alloc(12288,255),controlWrites=0,reportedSystem;
 let systemNor,systemWrites,erasedFingerprints,erasedControl;
 const forced=[];
 let approved=null;
 async function decideResource(sector,write=false){
   await p.waitForSelector('#modal[open] #buttons .danger');
   assert.match(await p.textContent('#heading'),/区域有其他数据/);
   assert((await p.textContent('#details')).includes('0x'+(sector*4096).toString(16).toUpperCase()));
   if(write)approved=0x4e500000+sector;
   await p.getByRole('button',{name:write?'强制写入':'保留数据',exact:true}).click();
 }
 function resourceState(sector=0,blocks=0){
   oldSector=sector;
   installedBlocks=blocks;
   resourcesWritten=eraseCount=resourceRequests=0;
   systemNor=Buffer.alloc(4096,255);
   const previous=Object.keys(assets).find(version=>completeSector(version)===sector);
   if(previous)assets[previous].copy(systemNor);
   else if(sector)systemNor.fill(0);
   if([15,17,19,21].includes(appProtocol) && blocks)assets[appProtocol].copy(systemNor,0,0,blocks*256);
   systemWrites=0;
   erasedFingerprints=[];
   erasedControl=[];
 }
 let updating=null;
 await p.exposeFunction('readyFrame',()=>{
   const version=Buffer.alloc(32);
   version.write(mode==='wrong'?'8.02.10':'8.01.10',16);
   return reply(0x2c0,version);
 });
 await p.exposeFunction('writeFrame',arr=>{
   let packet=Buffer.from(arr);
   if(appProtocol){
     partialApp=Buffer.concat([partialApp,packet]);
     if(updating)updating.fragments.push(packet.length);
     if(partialApp.length<4 || partialApp.length<partialApp.readUInt16LE(2)+8)return [];
     // A full last USB packet leaves the radio waiting for a short packet.
     assert(packet.length<64,'Application request did not end with a short USB packet');
     packet=partialApp;
     partialApp=Buffer.alloc(0);
   }
   const body=xor(packet.subarray(4,-2));
   assert.equal(packet.readUInt16LE(),0xcdab);
   assert.equal(packet.readUInt16LE(2),packet.length-8);
   assert.equal(packet.readUInt16LE(packet.length-2),0xbadc);
   assert.equal(body.readUInt16LE(body.length-2),crc(body.subarray(0,-2)));
   const cmd=body.readUInt16LE();
   if(appProtocol){
     assert.equal(cmd,0x4b80);
     const result=Buffer.alloc(8);
     body.copy(result,0,4,8);
     let attachment=Buffer.alloc(0);
     if(result[0]===254)result[4]=1; // prior OVK2 lacks slot inspection
     if(result[0]===255 && [15,17,19,21].includes(appProtocol)){
       attachment=Buffer.alloc(8);
       attachment.writeUInt32LE(reportedSystem??appHash(assets[appProtocol]));
       attachment.writeUInt32LE(appHash(radioControl()),4);
     }
     const eraseOp=appProtocol>=9?48:40;
     if(result[0]===eraseOp){
       assert([7,8,9,10,11,12,13,14,15,16,17,18,19,20,21].includes(appProtocol));
       const address=body.readUInt32LE(8);
       const expected=body.readUInt32LE(12);
       if(!expected){
         assert.equal(address,approved);
         approved=null;
         forced.push(address);
         if(address===0x4e500304){systemNor.fill(255);oldSector=0;installedBlocks=0;}
         else if(address>=0x4e500305 && address<0x4e50030d){
           const offset=(address-0x4e500305)*4096;
           textNor.fill(255,offset,offset+4096);
         }else if(address>=0x4e500336 && address<=0x4e50033d){
           const offset=(address-0x4e500336)*4096;
           routesNor.fill(255,offset,offset+4096);
         }else if(address===0x4e500335){
           detailNor.fill(255,12288);
         }else if(address===0x4e500331){
           flightNor.fill(255,4096);
         }else{
           assert([0x4e50030d,0x4e50030e,0x4e50030f].includes(address));
           const offset=(address-0x4e50030d)*4096;
           controlNor.fill(255,offset,offset+4096);
         }
       }else if(address!==0x4e500304){
         assert([15,17,19,21].includes(appProtocol));
         const offset=(address-0x4e50030d)*4096;
         const sector=controlNor.subarray(offset,offset+4096);
         if(expected!==appHash(sector))result[4]=4;
         else {sector.fill(255);erasedControl.push(address);}
       }else if(expected!==([15,17,19,21].includes(appProtocol)?appHash(systemNor):oldSector))result[4]=4;
       else {oldSector=0;systemNor.fill(255);eraseCount++;erasedFingerprints.push(expected);}
     }
     if(result[0]>=32 && result[0]<eraseOp){
       const index=result[0]-32;
       const resource=assets[appProtocol];
       resourceRequests++;
       const size=[15,17,19,21].includes(appProtocol)?256:257;
       const incoming=body.subarray(12,-2);
       assert(index<resource.length/size);
       assert.deepEqual(incoming,resource.subarray(index*size,(index+1)*size));
       if([15,17,19,21].includes(appProtocol)){
         const page=systemNor.subarray(index*size,(index+1)*size);
         if(page.some((byte,i)=>(byte&incoming[i])!==incoming[i]))result[4]=3;
         else if(!page.equals(incoming)){incoming.copy(page);systemWrites++;}
       }else if(oldSector || index>installedBlocks)result[4]=3;
       else if(index===installedBlocks){
         installedBlocks++;
         resourcesWritten++;
       }
     }
     if(result[0]===49 || result[0]===50){
       assert([14,15,16,17,18,19,20,21].includes(appProtocol));
       const flight=result[1]>=14;
       const routes=result[1]===12;
       if(routes)assert(appProtocol>=20);
       const detail=result[1]>=8 && result[1]<12;
       if(detail)assert(appProtocol>=18);
       if(flight)assert(appProtocol>=16);
       const offset=(result[1]-(routes?12:flight?14:detail?8:0))*4096+body.readUInt32LE(8);
       const nor=routes?routesNor:flight?flightNor:detail?detailNor:textNor;
       assert.equal(offset%256,0);
       assert(offset+256<=nor.length);
       const page=nor.subarray(offset,offset+256);
       if(result[0]===49){
         attachment=Buffer.alloc(4);
         attachment.writeUInt32LE(appHash(page));
         textReads++;
       }else{
         const next=body.subarray(12,-2);
         assert.deepEqual(next,(routes?routesAsset:flight?flightAsset:detail?detailAsset:textAsset).subarray(offset,offset+256));
         if(page.some((byte,i)=>(byte&next[i])!==next[i]))result[4]=3;
         else {next.copy(page);if(routes)routeWrites++;else if(flight)flightWrites++;else if(detail)detailWrites++;else textWrites++;}
       }
     }
     if(result[0]===51 || result[0]===52){
       assert([15,17,19,21].includes(appProtocol));
       const offset=result[1]*4096+body.readUInt32LE(8);
       assert.equal(offset%256,0);
       assert(offset+256<=radioControl().length);
       const page=controlNor.subarray(offset,offset+256);
       if(result[0]===51){
         attachment=Buffer.alloc(4);
         attachment.writeUInt32LE(appHash(page));
       }else{
         const next=body.subarray(12,-2);
         assert.deepEqual(next,radioControl().subarray(offset,offset+256));
         if(page.some((byte,i)=>(byte&next[i])!==next[i]))result[4]=3;
         else {next.copy(page);controlWrites++;}
       }
     }
     if(updating){
       const op=result[0],slot=result[1];
       if(op===0 && slot===12)attachment=Buffer.from(updating.header);
       if(op===2){
         assert.equal(slot,12);
         assert.equal(body.readUInt32LE(8),updating.oldChecksum);
         assert.deepEqual(body.subarray(12,-2),Buffer.from(updating.plugin.base));
         Buffer.from(updating.plugin.base).copy(updating.sector);
         updating.header=Buffer.from(updating.plugin.header);
       }
       if(op>=4 && op<=15){
         assert.equal(slot,12);
         assert.equal(body.readUInt32LE(8),updating.plugin.checksum);
         const offset=(op-4)*256;
         const page=body.subarray(12,-2);
         assert.deepEqual(page,Buffer.from(updating.plugin.image.subarray(offset,offset+256)));
         page.copy(updating.sector,512+offset);
         updating.written.push(op);
       }
       if(op===15 && updating.shortTail){
         assert.equal(packet.length,192);
         assert.deepEqual(updating.fragments,[64,64,63,1]);
       }
       updating.fragments=[];
     }
     result[5]=appProtocol;
     result.writeUInt16LE(16,6);
     return reply(0x4b81,Buffer.concat([result,attachment]));
   }
   if(cmd===0x2d8){
     assert.equal(body.length,22);
     assert.equal(body.readUInt16LE(2),24);
     assert.equal(body.toString('ascii',4,11),version);
     connects++;return [];
   }
   assert.equal(connects,1);
   assert.equal(cmd,0x2c1);assert.equal(body.readUInt16LE(2),272);
   const index=body.readUInt16LE(8);
   assert.equal(index,blocks);
   if(!blocks)seq=body.readUInt32LE(4);
   assert.equal(body.readUInt32LE(4),seq);
   assert.equal(body.readUInt16LE(10),Math.ceil(raw.length/256));
   assert.equal(body.readUInt32LE(12),256);
   const expected=Buffer.alloc(256);
   raw.copy(expected,0,index*256,(index+1)*256);
   assert.deepEqual(body.subarray(16,-2),expected);
   blocks++;
   if(mode==='disconnect')return null;
   const ack=Buffer.alloc(8);
   ack.writeUInt32LE(seq);ack.writeUInt16LE(index,4);ack[6]=mode==='reject'?1:0;
   return reply(0x2c2,ack);
 });
 await p.addInitScript(()=>{
   const serial=new EventTarget();
   serial.requestPort=async()=>{
     if(window.serialOpen)throw Error('串口未释放');
     let input;
     function push(bytes){
       if(!bytes)return input.close();
       if(bytes.length){input.enqueue(Uint8Array.from(bytes.slice(0,3)));input.enqueue(Uint8Array.from(bytes.slice(3)));}
     }
     // This device opens and carries data, but its driver rejects modem controls.
     return {
       open:async()=>{
         if(window.failOpen)throw new DOMException('Failed to open serial port.', 'NetworkError');
         window.serialOpen=true;
         if(!window.normalMode)push(await window.readyFrame());
       },
       setSignals:async()=>{
         window.deniedSignals=(window.deniedSignals??0)+1;
         throw new DOMException("Failed to execute 'setSignals' on 'SerialPort': Failed to set control signals.", 'NetworkError');
       },
       close:async()=>{
         if(window.delayClose)await new Promise(resolve=>setTimeout(resolve,300));
         window.serialOpen=false;
         if(window.delayClose)await window.captureClose();
       },
       readable:new ReadableStream({start(c){input=c;}}),
       writable:new WritableStream({write:async bytes=>push(await window.writeFrame(Array.from(bytes)))})};
   };
   Object.defineProperty(navigator,'serial',{value:serial});
 });
 await p.goto(url);
 const home=p.url();
 for (const selector of ['#workbench-link','#workbench-apk','#workbench-ipa','#workbench-sim'])
   assert(await p.isVisible(selector),selector);
 assert.match(await p.getAttribute('#workbench-apk','href'),/\/download\/v([\d.]+)\/K10Pro-Companion-\1\.apk$/);
 assert.match(await p.getAttribute('#workbench-ipa','href'),/\/download\/ios-v([\d.]+)\/K10Pro-Companion-\1-unsigned\.ipa$/);
 assert.equal(await p.getAttribute('#workbench-sim','href'),'https://guanzi008.github.io/k10pro-nor-companion/');
 await p.waitForSelector('#fw-main:enabled');
 assert.equal(await p.locator('#firmware').getByRole('button',{name:'安装固件',exact:true}).count(),1);
 assert.equal(await p.getByRole('button',{name:'连接手台',exact:true}).count(),1);
 const cps=p.getByRole('link',{name:'在线写频',exact:true});
 assert.equal(await cps.getAttribute('href'),'https://guanzi008.github.io/k10pro-cps-web/');
 assert.equal(await cps.getAttribute('target'),'_blank');
 assert.doesNotMatch(await p.locator('body').innerText(),/\bBL\b|8\.01\.10|实验版本|尚未实机验证/);
 await p.evaluate(()=>window.failOpen=true);
 await p.click('#connect');
 await p.waitForSelector('#modal[open]');
 assert.match(await p.textContent('#details'),/无法打开串口/);
 assert(await p.isHidden('#inventory'));
 await p.keyboard.press('Escape');
 await p.click('#fw-main');
 await p.waitForFunction(()=>document.querySelector('#fw-state').textContent.includes('校验通过'));
 await p.check('#fw-confirm');
 await p.click('#fw-write');
 await p.waitForFunction(()=>document.querySelector('#fw-state').textContent.includes('无法打开升级串口'));
 assert.match(await p.textContent('#fw-state'),/尚未写入固件/);
 await p.click('#fw-close');
 await p.evaluate(()=>window.failOpen=false);
 await p.route('**/firmware/*.bin',route=>route.fulfill({body:Buffer.alloc(120830,1)}),{times:1});
 await p.click('#fw-main');
 await p.waitForSelector('#fw-state.error');
 assert(await p.isDisabled('#fw-write'));
 await p.click('#fw-close');
 await p.screenshot({path:resolve(build,'firmware-web.png')});
 await p.setViewportSize({width:375,height:810});
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert(await p.locator('#fw-file').isHidden());
 await p.click('#watch-guide');
 const guide=p.locator('#guide-dialog');
 await guide.waitFor();
 const video=guide.locator('video');
 const media=await video.evaluate(async video=>{
   await video.play();
   return {width:video.videoWidth,height:video.videoHeight,duration:video.duration};
 });
 assert(media.width>0 && media.height>0 && media.duration>=30);
 assert(await guide.evaluate(el=>el.scrollWidth<=el.clientWidth));
 await p.keyboard.press('Escape');
 await p.waitForFunction(()=>document.querySelector('#guide-video').paused);
 await p.setViewportSize({width:1280,height:930});
 for(const [scenario,target] of [['wrong','main'],['reject','main'],['disconnect','main'],['ok','main'],['ok','mainDirect'],
   ['ok','mainWorkbench'],['ok','mainWorkbenchDirect'],['ok','stock'],['ok','main49'],['ok','stock49']]){
   mode=scenario;connects=blocks=0;
   const old=target.endsWith('49'), extended=target.startsWith('main');
   version=old?'8.01.49':'8.01.53';
   const stem=extended?target:'stock';
   const file=old?resolve(process.argv[4]):stock;
   if(old){
     const data=readFileSync(extended?resolve(__dirname,'docs/firmware/19f2220a8f74124045cc9e56b6d49985e8c609bbfe5ce0afb3aec25ecdc1557e.bin'):file);
     const {xorKey}=await import('./docs/release.mjs');
     const table=Buffer.from(xorKey,'hex');
     const body=data.subarray(0,-2).map((b,i)=>b^table[i%128]);
     raw=Buffer.concat([body.subarray(0,8192),body.subarray(8208)]);
   }else if(target.startsWith('mainWorkbench'))
     raw=readFileSync(resolve(build,'companion',target.endsWith('Direct')?'mainDirect.raw':'main.raw'));
   else raw=readFileSync(resolve(build,stem+'.raw'));
   const switching=mode==='ok' && extended;
   if(switching){
     appProtocol=old?15:target.startsWith('mainWorkbench')?14:target==='mainDirect'?6:4;
     resourceState(0,assets[appProtocol].length/([15,17,19,21].includes(appProtocol)?256:257));
     await p.evaluate(()=>window.normalMode=true);
     await p.click('#connect');
     await p.waitForSelector('#led.on, #modal[open]',{timeout:60000});
     if(await p.isVisible('#modal'))throw Error(await p.textContent('#details'));
     assert((await p.textContent('#catalog-version')).includes(appProtocol===4?'8.01.49':'8.01.53'));
   }
   await p.selectOption('#fw-version',extended?target:'local');
   if(!extended){
     const choose=p.waitForEvent('filechooser');
     await p.click('#fw-main');
     await (await choose).setFiles(file);
   }else await p.click('#fw-main');
   await p.waitForFunction(()=>document.querySelector('#fw-state').textContent.includes('校验通过'));
   assert((await p.textContent('#fw-name')).includes(version));
   if(target.endsWith('Direct')){
     assert.match(await p.textContent('#fw-name'),/数字直输版/);
     assert.match(await p.textContent('#fw-note'),/#/);
   }
   if(switching){
     await p.waitForFunction(()=>window.serialOpen===false);
     assert((await p.textContent('#fw-source')).includes(appProtocol===4?'8.01.49':'8.01.53'));
     appProtocol=0;
     await p.evaluate(()=>window.normalMode=false);
   }
   assert.equal(p.url(),home);
   assert(await p.isDisabled('#fw-write'));
   if(extended){
     assert.equal(await p.locator('#flasher input[type=checkbox]').count(),1);
     assert.doesNotMatch(await p.innerText('#flasher'),/ICONS OK/);
   }
   assert.doesNotMatch(await p.innerText('#flasher'),/\bBL\b|8\.01\.10|实验版本|尚未实机验证/);
   await p.check('#fw-confirm');
   assert(await p.isEnabled('#fw-write'));
   assert.equal(connects,0);
   await p.click('#fw-write');
   await p.waitForFunction(()=>!document.querySelector('#fw-confirm').checked);
   const status=await p.textContent('#fw-state');
   assert.doesNotMatch(status,/\bBL\b|8\.01\.10/);
   if(mode==='wrong'){assert.match(status,/引导程序不受支持/);assert.equal(connects,0);assert.equal(blocks,0);}
   else if(mode==='ok'){assert.match(status,/固件写入完成/);assert.equal(blocks,Math.ceil(raw.length/256));}
   else {assert.match(status,mode==='reject'?/拒绝/:/断开/);assert.equal(blocks,1);}
   if(mode==='ok' && extended)assert.doesNotMatch(status,/ICONS OK/);
   if(mode==='ok' && extended)assert.match(status,/自动检查资源/);
   console.log(scenario,target,blocks,status);
   await p.click('#fw-close');
   assert.equal(p.url(),home);
   if(mode==='ok' && extended){
     assert(await p.isVisible('#connect'));
     assert((await p.textContent('#catalog-version')).includes(version));
     assert.equal(await p.inputValue('#fw-version'),target);
   }
   assert(await p.isVisible('#fw-main'));
 }
 for(const name of ['main','mainDirect','mainWorkbench','mainWorkbenchDirect']){
   await p.selectOption('#fw-version','local');
   const choose=p.waitForEvent('filechooser');
   await p.click('#fw-main');
   await (await choose).setFiles(resolve(__dirname,'docs/firmware',release[name].cps+'.bin'));
   await p.waitForFunction(()=>document.querySelector('#fw-state').textContent.includes('校验通过'));
   await p.click('#fw-close');
 }
 for(const [protocol,initialSector,accepted,initialBlocks=0] of [
   [4,0,true],[4,0,true,1],[4,0,true,2],[4,0x12345678,false],
   [6,0,true],[7,0,true],[8,0x12345678,false],[8,0x512f3236,true],[8,0xf831e67c,true],
   [7,completeSector(12),true],[8,completeSector(12),true],
   [9,0,true],[9,completeSector(10),true],[9,completeSector(12),true],[9,0x12345678,false],
   [10,0,true],[10,completeSector(9),true],[10,completeSector(12),true],[10,0x12345678,false],
   [11,0,true],[11,completeSector(10),true],[11,completeSector(12),true],[11,0x12345678,false],
   [12,0,true],[12,completeSector(11),true],[12,0x12345678,false],[12,0,true,5],[12,0,true,13],[12,0,true,14],
   ...(assets[13] ? [[13,0,true],[13,completeSector(12),true],[12,completeSector(13),true],
                    [13,0x12345678,false],[13,0,true,13],[13,0,true,14]] : []),
   ...(assets[14] ? [[14,completeSector(13),true],[14,0,true,14],[14,0,true,15],
                    [13,completeSector(14),true],[14,completeSector(15),true]] : []),
 ]){
   appProtocol=protocol;
   resourceState(initialSector,initialBlocks);
   await p.evaluate(()=>window.normalMode=true);
   await p.click('#connect');
   if(!accepted && protocol>=6)await decideResource(0x304);
   await p.waitForSelector('#led.on');
   assert.equal(await p.getByRole('heading',{name:'卫星离线跟频',exact:true}).count(),0);
   assert.equal(await p.getByRole('heading',{name:'蓝牙上报',exact:true}).count(),protocol>=7?1:0);
   if(accepted){
     const total=assets[protocol].length/257;
     assert.match(await p.textContent('#status'),/资源已就绪/);
     assert(await p.isVisible('#browse'));
     assert.equal(resourcesWritten,total-initialBlocks);
     assert.equal(eraseCount,initialSector?1:0);
     if(initialBlocks>=total-1)assert.equal(resourceRequests,1);
   }else{
     assert.match(await p.textContent('#status'),/有其他数据，已保留/);
     assert(await p.isHidden('#browse'));
     assert(await p.locator('#cards').getByRole('button',{name:'安装',exact:true}).first().isDisabled());
     assert.equal(resourcesWritten,0);
     assert.equal(eraseCount,0);
   }
   await p.click('#connect'); // Disconnect the application port between profiles.
   console.log('resource profile',protocol,initialSector.toString(16),resourcesWritten,eraseCount);
 }
 await p.selectOption('#fw-version','mainWorkbench');
 await p.fill('#search','');
 assert.equal(await p.getByRole('heading',{name:'卫星离线跟频',exact:true}).count(),1);
 assert(await p.isVisible('#workbench-link'));
 firstControl.copy(controlNor);
 controlWrites=0;
 const connectWorkbench=async()=>{
   appProtocol=21;
   await p.evaluate(()=>window.normalMode=true);
   await p.click('#connect');
   await p.waitForSelector('#led.on, #modal[open]',{timeout:60000});
 };
 // Future resource families are exercised separately below.
 const savedFlight=Buffer.from(flightNor),savedDetail=Buffer.from(detailNor),savedRoutes=Buffer.from(routesNor);
 flightAsset.copy(flightNor);detailAsset.copy(detailNor);routesAsset.copy(routesNor);
 resourceState(completeSector(14));
 reportedSystem=profiles.mainWorkbench.olderSystem;
 await connectWorkbench();
 assert.match(await p.textContent('#details'),/早期工作台固件/);
 assert.equal(resourceRequests+eraseCount+controlWrites,0);
 await p.keyboard.press('Escape');
 reportedSystem=(appHash(assets[21])^1)>>>0;
 await connectWorkbench();
 assert.match(await p.textContent('#details'),/NOR 资源与手台当前的工作台固件不匹配/);
 assert.equal(resourceRequests+eraseCount+controlWrites,0);
 await p.keyboard.press('Escape');
 reportedSystem=undefined;
 await connectWorkbench();
 assert.match(await p.textContent('#device'),/工作台版/);
 assert.match(await p.textContent('#status'),/资源已就绪/);
 assert.equal(resourceRequests>16,true);
 assert.deepEqual(erasedFingerprints,[completeSector(14)]);
 assert.deepEqual(systemNor,assets[21]);
 assert.deepEqual(controlNor,controlAsset);
 assert.deepEqual(erasedControl,profiles.mainWorkbench.control.previousSectors
   .flatMap((values,index)=>index<2 && values.length?[0x4e50030d+index]:[]));
 assert(controlWrites>0);
 // Navigation must wait for completion of the browser's native port close.
 let released=false;
 await p.exposeFunction('captureClose',()=>{released=true;});
 await p.evaluate(()=>window.delayClose=true);
 const targetUrl='https://guanzi008.github.io/k10pro-workbench-web/?v=115';
 await p.route(targetUrl,route=>route.fulfill({contentType:'text/html',body:'<title>USB handoff</title>'}));
 assert.equal(await p.textContent('#workbench-link'),'断开并打开网页工作台');
 await p.click('#workbench-link');
 await p.waitForURL(targetUrl);
 assert(released);
 await p.goto(home);
 await p.waitForSelector('#fw-main:enabled');
 await p.selectOption('#fw-version','mainWorkbench');
 console.log('installer USB release before navigation OK');

 resourceState(completeSector(21));
 controlWrites=0;
 await connectWorkbench();
 assert.match(await p.textContent('#status'),/资源已就绪/);
 assert.equal(resourceRequests,16);
 assert.equal(systemWrites+eraseCount+controlWrites,0);
 await p.click('#connect');
 for(const target of [...previousControls,previousControls[0],controlAsset]){
   targetControl=target;
   const old=target.length===8192;
   const legacy=readFileSync(resolve(__dirname,'docs/resources',profiles.mainWorkbench.previousControls[0].system.asset+'.bin'));
   const currentSystem=assets[21];
   if(old)assets[21]=legacy;
   resourceState(completeSector(21));
   controlWrites=0;
   await connectWorkbench();
   assert.match(await p.textContent('#status'),/资源已就绪/);
   assert.equal(systemWrites+eraseCount,0);
   assert.deepEqual(controlNor.subarray(0,targetControl.length),targetControl);
   assert.equal(await p.getByRole('heading',{name:'卫星离线跟频',exact:true}).count(),old?0:1);
   assets[21]=currentSystem;
   assert(controlWrites>0);
   await p.click('#connect');
 }
 controlWrites=0;
 const controlBackup=Buffer.from(controlNor);
 controlNor.fill(0);
 resourceState(completeSector(21));
 await connectWorkbench();
 await decideResource(0x30d);
 await p.waitForSelector('#led.on');
 assert.match(await p.textContent('#status'),/蓝牙控制资源区有其他数据/);
 assert(await p.isVisible('#browse'));
 assert.equal(controlWrites+eraseCount+erasedControl.length,0);
 await p.click('#connect');
 controlNor=controlBackup;

 resourceState(0x12345678);
 await connectWorkbench();
 await p.waitForSelector('#modal[open] #buttons .danger');
 await p.keyboard.press('Escape');
 await p.waitForSelector('#led.on');
 assert.match(await p.textContent('#status'),/资源区有其他数据/);
 assert.equal(systemWrites+eraseCount,0);
 await p.click('#connect');
 assert.deepEqual(forced,[]);
 controlNor=Buffer.from(controlAsset);
 controlNor.fill(0,4096,8192);
 resourceState(0x12345678);
 await connectWorkbench();
 await decideResource(0x304,true);
 await decideResource(0x30e,true);
 await p.waitForSelector('#led.on');
 assert.deepEqual(forced,[0x4e500304,0x4e50030e]);
 assert.deepEqual(systemNor,assets[21]);
 assert.deepEqual(controlNor,controlAsset);
 assert.match(await p.textContent('#status'),/资源已就绪/);
 await p.click('#connect');
 savedFlight.copy(flightNor);savedDetail.copy(detailNor);savedRoutes.copy(routesNor);
 console.log('workbench resource identity, migration, idempotent reconnect and occupied NOR checks OK');
 if(textAsset){
   assert.deepEqual(textNor,textAsset);
   assert(textReads>=128 && textWrites>0 && textWrites<=128);
   // The old 32 KiB runtime only differs in the last seven pages.
   textNor=Buffer.from(textAsset);
   textNor.fill(255,0x7900);
   textReads=textWrites=0;
   appProtocol=14;
   resourceState(0,assets[14].length/257);
   textNor[0x7fff]=0;
   await p.click('#connect');
   await decideResource(0x30c);
   await p.waitForSelector('#led.on');
   assert.equal(textWrites,0);
   assert.equal(textNor[0x7fff],0);
   await p.click('#connect');
   textNor[0x7fff]=255;
   await p.click('#connect');
   await p.waitForSelector('#led.on');
   assert.equal(textWrites,7);
   assert.deepEqual(textNor,textAsset);
   await p.click('#connect');
   textWrites=0;
   await p.click('#connect');
   await p.waitForSelector('#led.on');
   assert.equal(textWrites,0);
   await p.click('#connect');
   console.log('ACARS runtime filled 7 empty pages, no writes on reconnect');
   textReads=textWrites=0;
   textNor=Buffer.from(textAsset);
   textNor[0]=0;
   appProtocol=14;
   resourceState(0,assets[14].length/257);
   await p.click('#connect');
   await decideResource(0x305);
   await p.waitForSelector('#led.on');
   assert.match(await p.textContent('#status'),/APRS 中文资源区有其他数据/);
   assert.equal(textWrites,0);
   assert(await p.isVisible('#browse'));
   await p.fill('#search','acars');
   await p.locator('#cards .card').getByText('预览与用法').click();
   assert.match(await p.innerText('#details'),/独立版/);
   assert.equal(await p.locator('.bp-tabs button').count(),19);
   const [standalone]=await Promise.all([p.waitForEvent('download'),p.click('#buttons .primary')]);
   assert.deepEqual(readFileSync(await standalone.path()),readFileSync(resolve(__dirname,'docs/8.01.53/compat/acarsrx.k10app')));
   assert(!(await p.isVisible('#modal')));
   await p.fill('#search','');
   await p.click('#connect');
   await p.click('#connect');
   await decideResource(0x305,true);
   await p.waitForSelector('#led.on');
   assert.deepEqual(forced,[0x4e500304,0x4e50030e,0x4e500305]);
   assert.deepEqual(textNor,textAsset);
   await p.click('#connect');
   console.log('APRS Chinese resource installed, skipped on reconnect, conflict preserved');
 }
 // Unknown data in the last page must block even the very first write.
 flightNor[8191]=0;
 appProtocol=16;
 resourceState(completeSector(14));
 await p.click('#connect');
 await decideResource(0x331);
 await p.waitForSelector('#led.on');
 assert.equal(flightWrites,0);
 assert.equal(flightNor[8191],0);
 await p.fill('#search','acars');
 await p.locator('#cards .card').getByText('预览与用法').click();
 assert.match(await p.innerText('#details'),/兼容版/);
 const [v6]=await Promise.all([p.waitForEvent('download'),p.click('#buttons .primary')]);
 assert.deepEqual(readFileSync(await v6.path()),readFileSync(resolve(__dirname,'docs/8.01.53/compat/acarsrx-v6.k10app')));
 await p.fill('#search','');
 await p.click('#connect');
 await p.click('#connect');
 await decideResource(0x331,true);
 await p.waitForSelector('#led.on');
 assert.deepEqual(flightNor,flightAsset);
 assert(flightWrites>0);
 await p.click('#connect');
 flightWrites=0;
 appProtocol=17;
 resourceState(completeSector(15));
 await p.click('#connect');
 await p.waitForSelector('#led.on');
 assert.deepEqual(systemNor,assets[17]);
 assert.deepEqual(controlNor.subarray(0,8192),sharedControl);
 assert.equal(flightWrites,0);
 await p.click('#connect');
 console.log('Flight runtime 14 to 16, 15 to 17, conflict, compat download, reconnect OK');
 detailNor[16383]=0;
 appProtocol=18;
 resourceState(completeSector(16));
 await p.click('#connect');
 await decideResource(0x335);
 await p.waitForSelector('#led.on');
 assert.equal(detailWrites,0);
 assert.equal(detailNor[16383],0);
 await p.fill('#search','acars');
 await p.locator('#cards .card').getByText('预览与用法').click();
 assert.equal(await p.locator('.bp-tabs button').count(),25);
 const [v7]=await Promise.all([p.waitForEvent('download'),p.click('#buttons .primary')]);
 assert.deepEqual(readFileSync(await v7.path()),readFileSync(resolve(__dirname,'docs/8.01.53/compat/acarsrx-v7.k10app')));
 await p.fill('#search','');
 await p.click('#connect');
 await p.click('#connect');
 await decideResource(0x335,true);
 await p.waitForSelector('#led.on');
 assert.deepEqual(detailNor,detailAsset);
 assert(detailWrites>0);
 await p.click('#connect');
 detailWrites=0;
 appProtocol=19;
 resourceState(completeSector(17));
 await p.click('#connect');
 await p.waitForSelector('#led.on');
 assert.deepEqual(systemNor,assets[19]);
 assert.deepEqual(controlNor.subarray(0,8192),sharedControl);
 assert.equal(detailWrites+flightWrites,0);
 await p.click('#connect');
 console.log('ACARS 16 → 18 and 17 → 19, v7 fallback and reconnect OK');
 // Old firmware must never receive an app with missing code banks.
 assert.equal(routeWrites,0);
 appProtocol=20;
 resourceState(completeSector(18));
 routesNor[4096*7+83]=0;
 await p.click('#connect');
 await decideResource(0x33d);
 await p.waitForSelector('#led.on');
 assert.equal(routeWrites,0);
 await p.fill('#search','acars');
 await p.locator('#cards .card').getByText('预览与用法').click();
 const [v9]=await Promise.all([p.waitForEvent('download'),p.click('#buttons .primary')]);
 assert.deepEqual(readFileSync(await v9.path()),readFileSync(resolve(__dirname,'docs/8.01.53/compat/acarsrx-v9.k10app')));
 await p.fill('#search','');
 await p.click('#connect');
 await p.click('#connect');
 await decideResource(0x33d,true);
 await p.waitForSelector('#led.on');
 assert.deepEqual(routesNor,routesAsset);
 assert(routeWrites>0);
 await p.click('#connect');
 routeWrites=0;appProtocol=21;
 resourceState(completeSector(19));
 await p.click('#connect');
 await p.waitForSelector('#led.on');
 assert.deepEqual(systemNor,assets[21]);
 assert.deepEqual(controlNor,controlAsset);
 assert.equal(await p.getByRole('heading',{name:'卫星离线跟频',exact:true}).count(),1);
 assert.equal(routeWrites,0);
 await p.click('#connect');
 // RX 11 adds sixteen pages in the erased tail of the RX 10 package.
 const oldRoutes=readFileSync(resolve(__dirname,'docs/resources/98deaa9edeefe57befb20eea1473d893179eba915c6bc26ae291ec1ce9fa6246.bin'));
 oldRoutes.copy(routesNor);
 await p.click('#connect');
 await p.waitForSelector('#led.on');
 assert.deepEqual(routesNor,routesAsset);
 assert.equal(routeWrites,16);
 await p.click('#connect');
 console.log('ACARS routes 18/19 → 20/21, RX 10 → 11, v9 fallback and reconnect OK');
 // Replay the released package that exposed the 192-byte request.
 const packagePath='docs/8.01.53/examples/ble-report.k10app';
 const fixture=require('node:child_process').execFileSync('git',['show','1627262:'+packagePath],{cwd:__dirname});
 const previous=readModule(fixture);
 const fixtureSha=createHash('sha256').update(fixture).digest('hex');
 assert.equal(previous.image.length,2988);
 const current=readModule(readFileSync(resolve(__dirname,packagePath)));
 assert.notEqual(current.checksum,previous.checksum);
 const catalogRoute='**/8.01.53/catalog.mjs?*';
 const pluginRoute='**/8.01.53/examples/ble-report.k10app?*';
 await p.route(catalogRoute,async route=>{
   const response=await route.fetch();
   const manifest=await response.text();
   const items=JSON.parse(manifest.trim().slice(15,-1));
   const item=items.find(row=>row.id==='ble-report');
   Object.assign(item,{bytes:fixture.length,sha:fixtureSha});
   await route.fulfill({response,headers:{...response.headers(),'cache-control':'no-store'},
     body:'export default '+JSON.stringify(items)+';'});
 });
 await p.route(pluginRoute,route=>route.fulfill({body:fixture}));
 await p.reload();
 for(const [protocol,plugin,shortTail] of [
   [7,previous,true],[8,previous,true],[7,current,false],[8,current,false],[9,current,false],[10,current,false],
   [11,current,false],[12,current,false],
   ...(assets[13] ? [[13,current,false]] : []),
   ...(assets[14] ? [[14,current,false]] : []),
   [15,current,false],[16,current,false],[17,current,false],[18,current,false],[19,current,false],[20,current,false],[21,current,false],
 ]){
   if(plugin===current && protocol===7){
     await p.unroute(catalogRoute);
     await p.unroute(pluginRoute);
     await p.reload();
   }
   appProtocol=protocol;
   resourceState(0,assets[protocol].length/([15,17,19,21].includes(protocol)?256:257));
   const header=Buffer.from(previous.header);
   const oldChecksum=shortTail?(previous.checksum^1)>>>0:previous.checksum;
   header.writeUInt32LE(oldChecksum,12);
   const sector=Buffer.alloc(4096,255);
   Buffer.from(previous.base).copy(sector);
   header.copy(sector);
   Buffer.from(previous.image).copy(sector,512);
   const settings=Buffer.from('5aa5','hex');
   settings.copy(sector,3584);
   updating={header,oldChecksum,plugin,sector,shortTail,fragments:[],written:[]};
   await p.evaluate(()=>window.normalMode=true);
   await p.click('#connect');
   await p.waitForSelector('#led.on, #modal[open]');
   assert(await p.isVisible('#led.on'),await p.textContent('#status'));
   await p.getByRole('button',{name:'已安装 1',exact:true}).click();
   const card=p.locator('#cards .card').filter({has:p.getByRole('heading',{name:'蓝牙上报',exact:true})});
   await card.getByRole('button',{name:'覆盖安装',exact:true}).click();
   await p.waitForSelector('#transfer-close:visible');
   assert.equal(await p.textContent('#transfer-stage'),'覆盖安装成功',await p.textContent('#transfer-note'));
   const pages=Math.ceil(plugin.image.length/256);
   assert.deepEqual(updating.written,Array.from({length:pages},(_,i)=>4+i));
   assert.deepEqual(sector.subarray(0,plugin.base.length),Buffer.from(plugin.base));
   assert.deepEqual(sector.subarray(512,512+plugin.image.length),Buffer.from(plugin.image));
   assert.deepEqual(sector.subarray(3584),Buffer.concat([settings,Buffer.alloc(510,255)]));
   await p.click('#transfer-close');
   await p.click('#connect');
   console.log('BLE Report overwrite on protocol',protocol,'slot 13,',pages+1,'blocks',
     shortTail?'archived 192-byte request':'current package');
   assert(await p.isHidden('#inventory'));
 }
 assert((await p.evaluate(()=>window.deniedSignals))>0);
 assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
