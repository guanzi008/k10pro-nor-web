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
 const browser=await chromium.launch({args:['--no-sandbox']});
 try{
 const p=await browser.newPage({viewport:{width:1280,height:930}});
 p.setDefaultTimeout(15000);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 let mode,seq,blocks,raw,connects,version,appProtocol=0;
 let partialApp=Buffer.alloc(0),resource,oldSector,resourcesWritten=0,eraseCount=0;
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
     const eraseOp=appProtocol>=9?48:40;
     if(result[0]===eraseOp){
       assert([7,8,9,10,11,12].includes(appProtocol));
       assert.equal(body.readUInt32LE(8),0x4e500304);
       const expected=body.readUInt32LE(12);
       assert.notEqual(expected,0);
       if(expected!==oldSector)result[4]=4;
       else {oldSector=0;eraseCount++;}
     }
     if(result[0]>=32 && result[0]<eraseOp){
       const index=result[0]-32;
       if(oldSector)result[4]=3;
       else{
         assert.equal(index,resourcesWritten++);
         assert.deepEqual(body.subarray(12,-2),resource.subarray(index*257,(index+1)*257));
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
     return {open:async()=>{window.serialOpen=true;if(!window.normalMode)push(await window.readyFrame());},setSignals:async()=>{},close:async()=>{window.serialOpen=false;},
       readable:new ReadableStream({start(c){input=c;}}),
       writable:new WritableStream({write:async bytes=>push(await window.writeFrame(Array.from(bytes)))})};
   };
   Object.defineProperty(navigator,'serial',{value:serial});
 });
 await p.goto(url);
 const home=p.url();
 await p.waitForSelector('#fw-main:enabled');
 const cps=p.getByRole('link',{name:'在线写频',exact:true});
 assert.equal(await cps.getAttribute('href'),'https://guanzi008.github.io/k10pro-cps-web/');
 assert.equal(await cps.getAttribute('target'),'_blank');
 assert.doesNotMatch(await p.locator('body').innerText(),/\bBL\b|8\.01\.10|实验版本|尚未实机验证/);
 await p.route('**/firmware/*.bin',route=>route.fulfill({body:Buffer.alloc(120830,1)}),{times:1});
 await p.click('#fw-main');
 await p.waitForSelector('#fw-state.error');
 assert(await p.isDisabled('#fw-write'));
 await p.click('#fw-close');
 await p.screenshot({path:resolve(build,'firmware-web.png')});
 await p.setViewportSize({width:375,height:810});
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.setViewportSize({width:1280,height:930});
 for(const [scenario,target] of [['wrong','main'],['reject','main'],['disconnect','main'],['ok','main'],['ok','mainDirect'],['ok','stock'],['ok','main49'],['ok','stock49']]){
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
   }else raw=readFileSync(resolve(build,stem+'.raw'));
   const switching=mode==='ok' && extended;
   if(switching){
     appProtocol=old||target==='mainDirect'?6:4;
     await p.evaluate(()=>window.normalMode=true);
     await p.click('#skip');
     await p.click('#connect');
     await p.waitForSelector('#led.on');
     assert((await p.textContent('#catalog-version')).includes(appProtocol===6?'8.01.53':'8.01.49'));
   }
   if(!extended)await p.setInputFiles('#fw-file',file);
   else{
     await p.selectOption('#fw-version',target);
     if(switching)assert.equal(await p.textContent('#fw-main'),target==='mainDirect'?'刷写 8.01.53 数字直输版':'切换到 '+version);
     await p.click('#fw-main');
   }
   await p.waitForFunction(()=>document.querySelector('#fw-state').textContent.includes('校验通过'));
   assert((await p.textContent('#fw-name')).includes(version));
   if(target==='mainDirect'){
     assert.match(await p.textContent('#fw-name'),/数字直输版/);
     assert.match(await p.textContent('#fw-note'),/#/);
   }
   if(switching){
     await p.waitForFunction(()=>window.serialOpen===false);
     assert((await p.textContent('#fw-source')).includes(appProtocol===6?'8.01.53':'8.01.49'));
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
   if(mode==='ok' && extended)assert.match(status,/写入 NOR 图标/);
   console.log(scenario,target,blocks,status);
   await p.click('#fw-close');
   assert.equal(p.url(),home);
   if(mode==='ok' && extended){
     assert(await p.isVisible('#connect'));
     assert((await p.textContent('#catalog-version')).includes(version));
     assert.equal(await p.inputValue('#fw-version'),target);
     await p.click('#back');
   }
   assert(await p.isVisible('#fw-main'));
 }
 for(const name of ['main','mainDirect']){
   await p.setInputFiles('#fw-file',resolve(build,name+'-CPS.bin'));
   await p.waitForFunction(()=>document.querySelector('#fw-state').textContent.includes('校验通过'));
   await p.click('#fw-close');
 }
 const {profiles}=await import('./docs/release.mjs');
 const mainSector=Buffer.alloc(4096,255);
 readFileSync(resolve(__dirname,'docs/resources',profiles.main.asset+'.bin')).copy(mainSector);
 const previousSector=Buffer.alloc(4096,255);
 readFileSync(resolve(__dirname,'docs/resources',profiles.main53Protocol9.asset+'.bin')).copy(previousSector);
 const priorFullFrameSector=Buffer.alloc(4096,255);
 readFileSync(resolve(__dirname,'docs/resources',profiles.main53Protocol10.asset+'.bin')).copy(priorFullFrameSector);
 const priorDmaSector=Buffer.alloc(4096,255);
 readFileSync(resolve(__dirname,'docs/resources',profiles.main53Protocol11.asset+'.bin')).copy(priorDmaSector);
 const {appHash,readModule}=await import('./docs/client.mjs');
 for(const [protocol,initialSector,accepted] of [
   [6,0,true],[7,0,true],[8,0x12345678,false],[8,0x512f3236,true],[8,0xf831e67c,true],
   [7,appHash(mainSector),true],[8,appHash(mainSector),true],
   [9,0,true],[9,0x9f49f8fc,true],[9,appHash(mainSector),true],[9,0x12345678,false],
   [10,0,true],[10,appHash(previousSector),true],[10,appHash(mainSector),true],[10,0x12345678,false],
   [11,0,true],[11,appHash(priorFullFrameSector),true],[11,appHash(mainSector),true],[11,0x12345678,false],
   [12,0,true],[12,appHash(priorDmaSector),true],[12,0x12345678,false],
 ]){
   appProtocol=protocol;oldSector=initialSector;resourcesWritten=eraseCount=0;
   const profile=Object.values(profiles).find(item=>item.protocol===protocol);
   resource=readFileSync(resolve(__dirname,'docs/resources',profile.asset+'.bin'));
   await p.evaluate(()=>window.normalMode=true);
   await p.click('#skip');
   await p.click('#connect');
   await p.waitForSelector('#led.on');
   assert.equal(await p.getByRole('heading',{name:'蓝牙上报',exact:true}).count(),protocol>=7?1:0);
   await p.click('#nor-icons');
   if(accepted){
     await p.waitForFunction(()=>document.querySelector('#nor-status').textContent.includes('核对完成'));
     assert.equal(resourcesWritten,resource.length/257);
     assert.equal(eraseCount,initialSector?1:0);
   }else{
     await p.waitForFunction(()=>document.querySelector('#heading').textContent==='操作未完成');
     assert.equal(resourcesWritten,0);
     assert.equal(eraseCount,0);
     await p.locator('#buttons').getByRole('button',{name:'关闭'}).click();
   }
   await p.click('#connect'); // Disconnect the application port between profiles.
   await p.click('#back');
   console.log('resource profile',protocol,initialSector.toString(16),resourcesWritten,eraseCount);
 }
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
 ]){
   if(plugin===current && protocol===7){
     await p.unroute(catalogRoute);
     await p.unroute(pluginRoute);
     await p.reload();
   }
   appProtocol=protocol;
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
   await p.click('#skip');
   await p.click('#connect');
   await p.waitForSelector('#led.on');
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
   await p.click('#back');
   console.log('BLE Report overwrite on protocol',protocol,'slot 13,',pages+1,'blocks',
     shortTail?'archived 192-byte request':'current package');
 }
 assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
