import {acarsTools} from './acars.mjs?v=11';
import {lbjTools} from './lbj.mjs?v=ext1';
import {migrationPlan} from './migration.mjs?v=apps53';
import { exportForm } from "./pager.mjs";
import {profiles} from './release.mjs?v=cache15';
import history49 from './catalog.mjs?v=cache15';
import latest53 from './8.01.53/catalog.mjs?v=cache15';
import { AppInstaller, appHash, readModule } from './client.mjs?v=cache15';
import { WebSerialTransport } from './protocol/transports.mjs?v=serial2';

const $=id=>document.getElementById(id);
const icons={
  'sat-pass':'M9 4l11 11-5 5L4 9z M6 7L3 4l2-2 3 3 M17 17l3 3 M15 3a7 7 0 0 1 6 6 M3 14a7 7 0 0 0 7 7 M7 14a3 3 0 0 0 3 3',
  gnsstest:'M3 20h18 M5 17v-4 M10 17V9 M15 17V6 M20 17V3 M3 4a7 7 0 0 1 5 5 M3 8l1 1',
  acarsrx:'M12 2q2 0 2 4v3l8 5v2l-8-2v4l3 2v2l-5-1-5 1v-2l3-2v-4l-8 2v-2l8-5V6q0-4 2-4Z',
  aisrx:'M3 15l9-4 9 4-3 5H6z M6 13V7h12v6 M12 7V2 M8 4h8 M2 22h20',
  gpsinfo:'M12 1v4 M12 19v4 M1 12h4 M19 12h4 M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16 M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6',
  ovital:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  'ble-report':'M7 7l10 10-5 5V2l5 5-10 10',
  pocsagrx:'M3 7h18v13H3z M6 10h12v4H6z M7 17h2 M15 17h2 M5 7V3',
  olafi_sms:'M3 4h18v13H9l-5 4v-4H3z M7 9h10 M7 12h6',
  olafi_mdc:'M2 12h3l2-8 3 16 3-12 3 8 2-4h4',
  channelbook:'M5 3h15v18H5z M3 7h4 M3 12h4 M3 17h4 M11 8h5 M11 12h5',
  notepad:'M3 21l2-7L17 2l5 5-12 12z M14 5l5 5',
  qrmap:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h3v3h4v4h-7z',
  cube3d:'M12 2l10 5v10l-10 5-10-5V7z M2 7l10 5 10-5 M12 12v10',
  radio:'M12 10v11 M7 21h10 M8 6q-5 4 0 8 M16 6q5 4 0 8 M5 3q-8 7 0 14 M19 3q8 7 0 14',
  clock:'M12 5a8 8 0 1 1 0 16 8 8 0 0 1 0-16 M12 9v4l4 2 M10 2h4',
  game:'M7 6h10q4 0 5 11-1 5-6-1H8q-5 6-6 1Q3 6 7 6 M6 11h4 M8 9v4 M15 12h.2 M18 10h.2',
  chip:'M5 5h14v14H5z M9 9h6v6H9z M9 2v3 M15 2v3 M9 19v3 M15 19v3 M2 9h3 M2 15h3 M19 9h3 M19 15h3'
};
const styles={发送:['#a24a18','#ffebdf','radio'],接收:['#006850','#def4e9','radio'],工具:['#375ab0','#eaf0ff','clock'],系统:['#465a64','#edf0f2','chip'],图形:['#74489a','#f2eafa','cube3d'],游戏:['#995217','#fff0de','game']};
let transport,installer,slots=[],filter='全部',busy=false;
const catalogs={main53Protocol18:latest53,main53Protocol19:latest53,main53Protocol16:latest53,main53Protocol17:latest53,main53Protocol14:latest53,main53Protocol15:latest53,mainWorkbench:latest53,main:latest53,main53Protocol13:latest53,main53Protocol12:latest53,main53Protocol11:latest53,main53Protocol10:latest53,
  main53Protocol9:latest53,main53Protocol8:latest53,main53Protocol7:latest53,
  main53Legacy:latest53.filter(app=>app.id!=='ble-report'),main49:history49};
// Protocols 6–13 predate the paged shared runtime. Keep their original
// ABI 2 standalone decoder and resolve it by the same title during migration.
const standaloneAcars={
  ...latest53.find(app=>app.id==='acarsrx'),
  bytes:7514,sha:'a7bb4b61b520f8c2b94a14079f0dc8cd7fab82628c020980042d3006fc8fe0e7',
  desc:'独立版，适用于未安装共享运行库的 8.01.53。支持 POS 日时分位置报。16 号时间开头的位置报可在下方粘贴 RAW 译读。'
};
const positionAcars={
  ...standaloneAcars,sha:'8dcd6e4e6b76350f8b9dd311057ad18b5158f0c04f35356b3f325fbc28e656f0',
  desc:'兼容版，支持 16 和 17 号位置报。要在手台上查看 POSRPT 航线和坐标，请先更新 8.01.53 主固件并连接安装资源。'
};
const flightAcars={
  ...standaloneAcars,bytes:7530,sha:'d6511696b4bf2e6c92c35767ce994de1e954ca113d80d8f7b31305016eb14ba8',
  desc:'航班位置报兼容版。需要机场通播、气象与扩展位置报时，请更新 8.01.53 主固件并连接安装资源。'
};
const metricAcars={
  ...standaloneAcars,bytes:7532,sha:'fd55d44b3acd2d21f97f5f0d043d1930bf79f267decbbaabc2ce11396817e2dc',
  desc:'ACARS RX 9，公制摘要版。手台蓝牙上报需要 8.01.53 新版固件和航空译读资源。'
};
function useMetricAcars(){
  catalog=catalog.map(item=>item.id==='acarsrx'?metricAcars:item);
}
function useFlightAcars(){
  catalog=catalog.map(item=>item.id==='acarsrx'?flightAcars:item);
}
function usePositionAcars(){
  catalog=catalog.map(item=>item.id==='acarsrx'?positionAcars:item);
}
function useStandaloneAcars(){
  catalog=catalog.map(item=>item.id==='acarsrx'?standaloneAcars:item);
}
let profile=profiles.main,catalog=latest53;
const profileKey=kind=>({mainWorkbenchDirect:'mainWorkbench',mainDirect:'main',local:'main'})[kind]??kind;
const firmwareName=profile=>profile.version+(profile.control?' 工作台版':'');
function selectCatalog(kind){
  kind=profileKey(kind);
  if(!Object.hasOwn(catalogs,kind))throw Error('不支持此固件的插件版本');
  profile=profiles[kind];
  catalog=catalogs[kind];
  if(kind!=='mainWorkbench')catalog=catalog.filter(app=>app.id!=='sat-pass');
  if(profile.abi===2 && !profile.aprsText)useStandaloneAcars();
  else if(profile.aprsText && !profile.flight)usePositionAcars();
  else if(profile.flight && !profile.detail)useFlightAcars();
  else if(profile.detail && !profile.routes)useMetricAcars();
  filter='全部';
}
const versionHelp={
  mainWorkbench:'支持离线卫星通联、SSTV 缓存、USB 和蓝牙镜像。按 # 后输入频率或信道号。',
  mainWorkbenchDirect:'支持离线卫星通联、SSTV 缓存、USB 和蓝牙镜像。数字键直接输入频率或信道号，按 # 后使用快捷键。',
  main:'支持 APRS 中文收件。主屏按 # 再按数字输入频率或信道号。',
  mainDirect:'支持 APRS 中文收件。主屏直接输入频率或信道号，按 # 再按数字使用快捷键。',
  main49:'配套使用 8.01.49 的应用。旧版不支持 APRS 信道 A/B。',
  local:'点「安装固件」后选择已有的扩展固件或中文原厂 .bin 文件。'
};
function selectTarget(kind){
  $('fw-version').value=kind;
  if(!connected())selectCatalog(kind);
  $('scroll-preview').hidden=!['mainWorkbench','main'].includes(profileKey(kind));
  $('version-help').textContent=versionHelp[kind];
}
function moduleUrl(app){
  if(!catalog.includes(app) && !catalog.some(a=>a.id===app.id && a.sha===app.sha))throw Error('目录已切换，请重新选择插件');
  const path=app.sha===metricAcars.sha?'compat/acarsrx-v9':app.sha===flightAcars.sha?'compat/acarsrx-v7':app.sha===positionAcars.sha?'compat/acarsrx-v6':app.sha===standaloneAcars.sha?'compat/acarsrx':'examples/'+app.id;
  return profile.prefix+path+'.k10app?v='+app.sha;
}
const connected=()=>transport?.opened && slots.length===16;
const ready=()=>connected() && installer.resourcesReady;
function node(tag,text,cls=''){
  const el=document.createElement(tag); el.className=cls; el.textContent=text; return el;
}
function button(label,action,cls='',disabled=false){
  const el=node('button',label,cls);el.onclick=action;el.disabled=busy||disabled;return el;
}
function status(text,error=false){
  $('status').textContent=text;$('status').classList.toggle('error',error);
}
function modal(title,lines,action,handler,cls='primary'){
  $('heading').textContent=title;
  $('details').replaceChildren(...lines.map(t=>node('p',t)));
  $('buttons').replaceChildren(button('关闭',()=>$('modal').close()));
  if(action)$('buttons').append(button(action,()=>{$('modal').close();handler();},cls));
  $('modal').showModal();
}
async function run(fn){
  if(busy)return;
  busy=true;render();
  try{await fn();return true;}
  catch(e){
    if(!transport?.opened)slots=[];
    status(e.name==='NotFoundError'?'已取消选择串口':e.message,true);
    if(e.name!=='NotFoundError'){
      busy=false;
      modal('操作未完成',[e.message,'请检查固件版本和 USB 连接，回到主屏再试。']);
    }
  }finally{busy=false;render();}
}
// Keep only the immediately preceding connection in this page, not in browser storage.
let beforeFlash=null, previousInstall=null;
function migration(){
  if(!connected())return null;
  if(installer.inventory)return {version:'8.01.49',records:installer.inventory.map(s=>s.legacy)};
  if(previousInstall && previousInstall.version!==profile.version)return previousInstall;
  return null;
}
function planned(){
  const source=migration();
  return source?migrationPlan(source.records,slots,catalog,(i,extra)=>installer.available(i,extra)):[];
}
async function refresh(){
  const client=installer;
  status('读取 16 个应用槽…');
  const records=await client.list();
  if(client!==installer || !client.transport.opened)throw Error('手台已断开，请重新连接。');
  slots=records;
  const conflicts=[client.detailConflict?'航空扩展区':'',client.flightConflict?'航空报文资源区':'',client.workbenchConflict?'蓝牙控制资源区':'',client.aprsTextConflict?'APRS 中文资源区':''].filter(Boolean);
  if(client.resourcesReady && conflicts.length)status('应用资源已就绪。'+conflicts.join('、')+'有其他数据，已保留。',true);
  else if(client.resourcesReady && client.previousWorkbench)status('当前工作台资源已就绪。使用新版网页工作台请先更新工作台固件。');
  else if(client.resourcesReady)status('资源已就绪，可以安装或更新应用。');
  else status('资源区有其他数据，已保留。'+(client.inventory?'可在「存储维护」中查看清空选项。':''),true);
}
function confirmResource(client,name,sector){
  const first=sector*4096;
  const hex=value=>'0x'+value.toString(16).toUpperCase();
  return new Promise(resolve=>{
    const dialog=$('modal');
    let yes=false;
    $('heading').textContent=name+'区域有其他数据';
    $('details').replaceChildren(
      node('p','是否强制写入'+name+'？'),
      node('p','将擦除并重写 '+hex(first)+'–'+hex(first+4095)+'（4 KiB）。此处原有的第三方数据会丢失。'),
      node('p','不会清空整个 NOR，也不会擦除原厂信道、设置或应用槽。'));
    const cancel=node('button','保留数据'), replace=node('button','强制写入','danger');
    cancel.type=replace.type='button';
    cancel.onclick=()=>dialog.close();
    replace.onclick=()=>{yes=true;dialog.close();};
    $('buttons').replaceChildren(cancel,replace);
    dialog.addEventListener('close',()=>resolve(yes && installer===client && client.transport.opened),{once:true});
    dialog.showModal();
    cancel.focus();
  });
}

async function installWithConfirmation(client,name,base,count,write){
  const retried=new Set();
  for(;;){
    try{await write();return true;}
    catch(e){
      if(e.status!==3 || !Number.isInteger(e.slot) || e.slot<0 || e.slot>=count)throw e;
      const sector=base+e.slot;
      if(retried.has(sector))throw Error(name+'写入后校验失败，请重新连接。');
      if(!await confirmResource(client,name,sector))return false;
      retried.add(sector);
      status('正在覆盖'+name+'，请保持连接…');
      await client.replaceResourceSector(sector);
    }
  }
}

async function connect(){
  if(!navigator.serial)throw Error('当前浏览器不支持 Web Serial，请使用桌面 Chrome 或 Edge。');
  prepared=true;
  wizard();
  status('请选择手台正常开机后的 USB 串口。');
  let link;
  try{link=transport=await WebSerialTransport.request();}
  catch(error){
    if(error.code==='DISCONNECTED')throw Error('串口已断开。请确认手台已开机并重新连接 USB。');
    if(error.name==='NetworkError')throw Error('无法打开串口。请检查 USB 连接，并关闭占用串口的软件。');
    throw error;
  }
  const client=installer=new AppInstaller(link);
  window.addEventListener('beforeunload',guardTransfer);
  let transferStep='识别固件版本';
  try{
    status('正在识别固件版本…');
    let identity;
    try{identity=await client.command(255);}
    catch(e){
      if(e.code==='ACK_TIMEOUT')throw Error('未识别到 NOR 扩展固件。请确认已安装扩展固件，并选择正常开机后的串口。');
      throw e;
    }
    const detected=Object.keys(profiles).find(k=>profiles[k].protocol===client.version);
    if(!detected)throw Error('当前固件没有对应的插件目录。');
    // Match the catalog to the connected ABI without changing the flash target.
    selectCatalog(detected);
    let system=await downloadResources(profile.asset,profile.bytes);
    let systemProfile=profile;
    let workbench,control;
    if(profile.control){
      const fingerprint=new DataView(identity.buffer,identity.byteOffset,identity.byteLength);
      const previous=identity.length===8 && profile.previousControls.find(
        item=>item.hash===fingerprint.getUint32(4,true));
      control=previous || profile.control;
      workbench=await downloadResources(control.asset,control.bytes);
      // Protocols 15, 17, 19 and 21 shared a control image but each
      // has its own system code. Only 21 changed the system in-place.
      if(client.version===21 && previous?.system){
        system=await downloadResources(previous.system.asset,previous.system.bytes);
        systemProfile={...profile,previousSectors:[...profile.previousSectors,...previous.system.previousSectors]};
      }
      client.previousWorkbench=control.bytes<12288;
      if(identity.length===8 && fingerprint.getUint32(0,true)===profile.olderSystem)
        throw Error('手台是早期工作台固件。请重新刷入新版工作台固件，正常开机后再连接。');
      if(identity.length!==8 || fingerprint.getUint32(0,true)!==appHash(system) ||
         fingerprint.getUint32(4,true)!==appHash(workbench))
        throw Error('NOR 资源与手台当前的工作台固件不匹配。请选用网页上的配套固件。');
    }
    transferStep='核对图标和运行库';
    client.resourcesReady=await ensureResources(client,systemProfile,system);
    if(client.resourcesReady && workbench){
      transferStep='核对蓝牙控制资源';
      status('正在核对工作台运行库…');
      client.workbenchConflict=!await installWithConfirmation(client,'工作台运行库',0x30d,workbench.length/4096,()=>
        client.installWorkbench(workbench,(n,total)=>status('正在核对工作台运行库 · '+n+' / '+total),
          control.previousSectors));
    }
    if(client.previousWorkbench || client.workbenchConflict || !client.resourcesReady)
      catalog=catalog.filter(app=>app.id!=='sat-pass');
    if(client.resourcesReady && profile.aprsText){
      transferStep='核对 APRS 中文资源';
      const {asset,bytes}=profile.aprsText;
      status('正在校验 APRS 中文和 ACARS 运行库…');
      const data=await downloadResources(asset,bytes);
      client.aprsTextConflict=!await installWithConfirmation(client,'APRS 中文资源',0x305,8,()=>
        client.installAprsText(data,(n,total)=>status('正在核对 APRS 中文和 ACARS 运行库 · '+n+' / '+total)));
    }
    if(client.resourcesReady && !client.aprsTextConflict && profile.flight){
      transferStep='核对航空报文资源';
      const data=await downloadResources(profile.flight.asset,profile.flight.bytes);
      client.flightConflict=!await installWithConfirmation(client,'航空报文资源',0x330,2,()=>
        client.installFlight(data,(step,n,total)=>status('正在'+step+'航空报文资源 · '+n+' / '+total)));
      if(client.flightConflict)usePositionAcars();
    }
    if(client.resourcesReady && !client.aprsTextConflict && !client.flightConflict && profile.detail){
      transferStep='核对航空扩展';
      const data=await downloadResources(profile.detail.asset,profile.detail.bytes);
      client.detailConflict=!await installWithConfirmation(client,'航空扩展',0x332,4,()=>
        client.installDetail(data,(step,n,total)=>status('正在'+step+'航空扩展 · '+n+' / '+total)));
      if(client.detailConflict)useFlightAcars();
    }
    if(client.resourcesReady && !client.aprsTextConflict && !client.flightConflict && !client.detailConflict && profile.routes){
      transferStep='核对航空译读和蓝牙上报';
      const data=await downloadResources(profile.routes.asset,profile.routes.bytes);
      client.routesConflict=!await installWithConfirmation(client,'航空译读',0x336,8,()=>
        client.installRoutes(data,(step,n,total)=>status('正在'+step+'航空译读 · '+n+' / '+total)));
      if(client.routesConflict)useMetricAcars();
    }
    if(client.aprsTextConflict)useStandaloneAcars();
    transferStep='读取应用槽';
    await refresh();
  }catch(e){
    const disconnected=transport!==link || e.code==='DISCONNECTED' || e.name==='NetworkError';
    if(transport===link)await disconnect();
    if(disconnected)
      throw Error('读取手台时 USB 连接已断开，请重新连接。');
    if(e.code==='ACK_TIMEOUT')throw Error(transferStep+'时，等待手台回执超时。请重新连接后继续。');
    throw e;
  }finally{window.removeEventListener('beforeunload',guardTransfer);}
}
async function downloadResources(asset,bytes){
  const response=await fetch('./resources/'+asset+'.bin',{signal:AbortSignal.timeout(20000)});
  if(!response.ok)throw Error('资源下载失败，请检查网络后重新连接。');
  const data=new Uint8Array(await response.arrayBuffer());
  const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),
    v=>v.toString(16).padStart(2,'0')).join('');
  if(data.length!==bytes || sha!==asset)throw Error('NOR 资源校验失败。');
  return data;
}
async function ensureResources(client,{version,protocol,previousSectors},data){
  status('正在核对 '+version+' 的图标和运行库…');
  const workbench=[15,17,19,21].includes(protocol);
  const chunkSize=workbench?256:257,total=data.length/chunkSize;
  const writeBlock=i=>{
    const chunk=new Uint8Array(4+chunkSize);
    chunk.set(data.subarray(i*chunkSize,(i+1)*chunkSize),4);
    return client.command(32+i,0,chunk);
  };

  // Only earlier firmware checks the entire sector using its last resource block.
  if(!workbench){
    try{
      await writeBlock(total-1);
      return true;
    }catch(e){if(e.status!==3)throw e;}
  }

  let migrated=false,forced=false;
  for(let i=0;i<total;){
    status('正在核对 NOR 图标和运行库 · '+(i+1)+' / '+total+' 块。请保持连接。');
    try{
      await writeBlock(i);
      i++;
    }catch(e){
      if(e.status!==3)throw e;
      if(!migrated && (workbench || i===0) && await client.migrateSystemResources(previousSectors)){
        migrated=true;
      }else{
        if(protocol<6)return false;
        if(forced)throw Error('图标和运行库写入后校验失败，请重新连接。');
        if(!await confirmResource(client,'图标和运行库',0x304))return false;
        await client.replaceResourceSector(0x304);
        forced=migrated=true;
      }
      i=0;
    }
  }
  return true;
}
async function disconnect(){
  const old=transport;
  transport=installer=null;slots=[];
  selectCatalog($('fw-version').value);
  status('正在释放 USB 串口…');
  const released=await old?.close();
  if(released===false)throw Error('串口尚未释放，请关闭此页面后重新连接。');
  status('已断开连接。');
}
function download(app){
  const link=document.createElement('a');link.href=moduleUrl(app);link.download=app.id+'-'+profile.version+'.k10app';link.click();
}
function preview(key,label,version='kiss-delivery1'){
  const figure=node('figure','','lcd');
  const img=node('img','');
  img.src=(key.startsWith('old-')?'./':profile.prefix)+'lcd/'+key+'.png?v='+version;
  img.alt=label;
  figure.append(img,node('figcaption',label));
  return figure;
}
function compare(){
  modal('屏幕对比',['128 × 64 仿真画面，使用相同的应用和按键。列表跳过空槽，白底黑字与反白区分选中项。']);
  for(const [key,title] of [['menu-full','应用列表'],['menu-sparse','分散安装'],['pocsagrx','传呼接收'],['olafi_sms','短信'],['notepad','输入法']]){
    const pair=node('div','','lcd-pair');
    pair.append(preview('old-'+key,title+' · 旧版'),preview(key,title+' · 新版'));
    $('details').append(pair);
  }
}
$('lcd-review').onclick=compare;
const screenSets = {
  gnsstest:[['gnsstest','开始'],['gnss-signal','星座总览'],['gnss-sky','弱信号'],['gnss-pass','开阔测试'],['gnss-bars','卫星信号'],['gnss-chip','模块信息'],['gnss-terminal','报文终端'],['gnss-mode','切换星座'],['gnss-cold','冷启动']],
  railrx:[['railrx','等待报文'],['railrx-lbj','LBJ 车次'],['railrx-tdcs','TDCS 车次'],['railrx-consist','机车与编组'],['railrx-station','站点与区段'],['railrx-signal','司机与信号']],
  'lbj-rx':[['lbj-rx','待机'],['lbj-live','监听中'],['lbj-report','基础报文'],['lbj-paired','完整车次'],['lbj-detail','机车线路'],['lbj-position','列车位置'],['lbj-time','广播时间'],['lbj-range','距离方位'],['lbj-codes','原始编号'],['lbj-alone','未配对'],['lbj-weak','双位纠错'],['lbj-raw','数字原文'],['lbj-old','旧报'],['lbj-pause','已暂停']],
  acarsrx:[['acars-pos','时间与坐标'],['acars-id','位置报头'],['acars-extra','油量与高度'],['acars-posraw','位置原文'],['acarsrx','开始'],['acars-wait','等待'],['acars-msg','航班机号'],['acars-fields','预达高度'],['acars-units','油量地速'],['acars-route','起降机场'],['acars-times','北京时间'],['acars-body','正文'],['acars-raw','原文'],['acars-up','上行报文'],['acars-page','翻页'],['acars-pause','暂停'],['acars-retune','换频保留'],['acars-clear','清空确认'],['acars-empty','无正文']],
  aisrx:[['aisrx','选择信道'],['ais-report','船舶位置示例']],
  gpsinfo:[['gpsinfo','时间与坐标'],['gps-stats','卫星与速度'],['gps-search','搜星中'],['gps-off','未开启']],
  ovital:[['ovital','等待连接'],['ov-kiss','APRS 台站'],['ov-gps','本机定位'],['ov-test','只收测试'],['ov-disabled','接收未开']],
  'ble-report':[['ble-report','模式选择'],['ble-stock','原厂 APRS'],['ble-kiss','APRS KISS'],['ble-gps','GPS 直通'],['ble-stats','运行状态']],
  pocsagtx:[['bp-start','传呼号'],['bp-tune','独立选频'],['bp-freq','频率输入'],['bp-address','号码输入'],['bp-digits','数字编辑'],
    ['bp-review','发送预览'],['bp-confirm','授权确认'],['bp-refused','发射受限'],
    ['bp-timeout','发射超时'],['bp-complete','发射完成']],
  pocsagrx:[['bp-ready','待接收'],['bp-num','数字传呼'],['bp-cn','中文传呼'],['bp-en','英文传呼']]
};
function screenPreview(app){
  const box=node('div','','bp-preview');
  const tabs=node('div','','bp-tabs');
  const radioLink=app.id==='acarsrx' && profile.routes && app.sha===latest53.find(a=>a.id==='acarsrx')?.sha;
  const baseShots=radioLink ? screenSets.acarsrx.map(([name,label])=>[
    ({'acarsrx':'acars-bt-home','acars-wait':'acars-bt-wait'})[name]??name,label
  ]) : screenSets[app.id];
  const shots=app.id==='acarsrx'&&app.sha!==standaloneAcars.sha&&profile.aprsText
    ? [...(radioLink?[['acars-east','东航位置'],['acars-east-wind','高度与风向']]:[]),
       ...(profile.detail && (app.sha===metricAcars.sha || app.sha===latest53.find(a=>a.id==='acarsrx')?.sha) ? [
        ['acars-atis','进场通播'],['acars-atisid','报头与机号'],['acars-atisapp','航电标识'],['acars-atiscrc','应用校验'],
        ['acars-sfpos','顺丰位置'],['acars-sfid','顺丰航班'],['acars-sfalt','高度与余油'],['acars-sfutc','换算与原时刻'],
        ['acars-runway','通播跑道'],['acars-weather','风速与气压'],['acars-posa1','紧凑位置'],
        ['acars-waypoint','航路点'],['acars-autpos','自动位置'],['acars-autalt','高度与静温']
      ]:[]),...(profile.flight && app.sha!==positionAcars.sha ? [['acars-flight','航班与航线'],['acars-coords','经纬度与高度'],['acars-eta','马赫数与预达'],['acars-airframe','机号与日号']] : []),['acars-time16','16 时间与坐标'],['acars-alt16','16 高度与预达'],...baseShots]
    : screenSets[app.id];
  let frame=preview(shots[0][0],shots[0][1]+' · 128 × 64 仿真',app.sha);
  for(const [key,title] of shots){
    const tab=button(title,()=>{
      const next=preview(key,title+' · 128 × 64 仿真',app.sha);
      frame.replaceWith(next);
      frame=next;
      for(const t of tabs.children)t.setAttribute('aria-pressed',String(t===tab));
    });
    tab.setAttribute('aria-pressed',String(!tabs.childElementCount));
    tabs.append(tab);
  }
  box.append(frame,tabs);
  return box;
}
const helperFile='./downloads/K10-Ovital-1.1.0.apk';
function helperDownload(){
  const link=node('a','下载奥维助手 APK','helper-download');
  link.href=helperFile;
  link.download=helperFile.split('/').pop();
  return link;
}
function helperInfo(){
  modal('K10 奥维助手',[
    'Android 8.0 及以上 · v1.1.0 · 20.5 KiB',
    '奥维已连接但没有数据，或 GPS 只收到残缺报文时，在安卓手机上运行助手。它会协商蓝牙单包长度（MTU），再重新开启数据通知。',
    '1. 在奥维连接手台，选择 FF12 服务和 FFF3 通知。看本机位置时选标准 GPS 定位设备，手台切到 GPS / NMEA。看台站时选通用 APRS 设备、KISS，手台切到 APRS / KISS。',
    '2. 打开助手，允许访问附近的设备。选中与奥维蓝牙地址相同的手台，或手动输入地址，点“开启蓝牙通知”。',
    '3. 看到“已开启通知”后返回奥维，点“定位”看本机位置，或在“好友”里选择台站。蓝牙重连后如收不到数据请重复第 2 步。若助手仍显示 MTU 23，GPS 长报文可能不完整。',
    '助手不联网，不保存坐标。监测两分钟后自动释放助手的连接。',
    'SHA-256 a9c9d78b6b9da2056e499f0be140ccfaeacbcd3a693cd044dcca6648c6979cb5'
  ]);
  $('buttons').append(helperDownload());
}
function helperRow(){
  const row=node('div','','helper-row');
  row.append(helperDownload(),button('使用说明',helperInfo));
  return row;
}
function info(app){
  modal(app.name+' · '+profile.version,[app.desc,app.keys,app.title+' · '+app.bytes+' B','SHA-256 '+app.sha],'下载插件',()=>download(app));
  $('details').prepend(screenSets[app.id]?screenPreview(app):preview(app.id,'128 × 64 · 手台屏幕仿真'));
  if(app.id==='ovital')$('details').append(helperRow());
  if(app.id==='acarsrx'){
    const guide=node('details','','acars-keys');
    guide.append(node('summary','按键、屏幕和连续收报说明'));
    for(const [key,help] of [
      ['MENU','暂停显示 STOP，保留当前页。暂停时可换频，继续后才调谐。采样或调谐失败时按 MENU 重试。'],
      ['1','SPK 表示已开启报文监听。同步成功才出声，暂停时静音。静音仍能解码。'],
      ['2 / 3 / 5','只改频率，不清记录。频率范围为 118.000–136.975 MHz，越界循环。主信道在范围内时沿用其频率。'],
      ['4','1/2 是最新一条，2/2 是另一条。切换记录后保留视图，从第一页看起。只有一条时按 4 不跳页。'],
      ['6 和 ↑ ↓','6 依次查看中文、正文 MSG、原始块 RAW。方向键在当前视图循环翻页。无正文时再按 6 看原始块。'],
      ...(app.sha!==standaloneAcars.sha&&profile.aprsText?[['16 号位置报','部分时间开头的位置报按时分秒读取，第二页显示高度、预达时间和第 4 项。余油后的问号表示含义待确认。']]:[]),
      ...(profile.flight && app.sha!==standaloneAcars.sha && app.sha!==positionAcars.sha ? [['航班报告','POSRPT 首页显示航司、航班和起降机场。按 ↓ 看度分秒坐标和高度，再翻页看马赫数、余油、北京时间和机号。余油后的 ? 表示原报没写单位。FIX 表示接收时修正过误码。']] : []),
      ...(profile.routes && app.sha===latest53.find(a=>a.id==='acarsrx')?.sha ? [
        ['7 蓝牙上报','手机工作台打开 ACARS，并保持蓝牙连接。按 7 开启或关闭。BT 表示已连接，B- 表示等待连接。默认关闭。']
      ]:[]),
      ...(profile.detail && (app.sha===metricAcars.sha || app.sha===latest53.find(a=>a.id==='acarsrx')?.sha)?[
        ['机场通播','B9 请求页显示航司、请求类型和机场。A 为进场，D 为离场，E 为航路，C 为综合。航电标识 040 表示每行 40 个字符。应用校验与接收纠错 FIX 分开显示。'],
        ['公制显示','高度用米，气压高指飞行高度层折算值。已知单位的油量和重量用吨，速度用 km/h，升降率用 m/s。原报没有注明单位或倍率不明时保留原值。'],
        ['顺丰位置报','按 ↓ 查看航班和机号，再看高度、余油及公制换算。问号表示按样报推定。北京时间的 +1 表示 UTC 日期的次日。']
      ]:[]),
      ['位置报告','收到 POS 日时分和小数坐标后，第一页显示北京时间、纬度和经度。往下翻看机号和航班。顺丰 O3 部分位置报第三页显示余油和高度。问号表示单位为推定，按 6 核对原文。'],
      ['连续收报','停在最新中文首页会跟随新报文。翻到后续页、查看正文或历史时，保留正在看的记录和最新一条，中间的报文可能被替换。按 4 选第一条再切回中文首页即可恢复跟随。'],
      ['时间与单位','标准起降时刻和四位 Z 时间显示北京时间，+1 是相对 UTC 日期的次日。其他格式请对照原文。'],
      ['0 / EXIT','按 0 后松开，再按 0 才清空记录和统计。MENU 取消确认，不会改变暂停状态。EXIT 回原信道。']
    ]){
      const row=node('p');row.append(node('strong',key+'　'),help);guide.append(row);
    }
    const keys=$('details').children[2];
    keys.after(guide,acarsTools());
  }
  if(app.id==='lbj-rx')$('details').append(lbjTools());
  if(app.id==='pocsagtx')$('details').append(exportForm());
}
let prepared=false;
function wizard(){
  const linked=connected();
  const step=ready()?3:prepared?2:1;
  document.querySelectorAll('.steps li').forEach((li,i)=>{
    if(i+1===step) li.setAttribute('aria-current','step');
    else li.removeAttribute('aria-current');
    li.classList.toggle('done',i+1<step);
    li.querySelector('span').textContent=i+1<step?'✓':i+1;
  });
  $('inventory').hidden=!linked;
  $('browse').hidden=!ready();
  $('connection-help').hidden=linked;
  $('connect').textContent=linked?'断开连接':'连接手台';
  $('connect').classList.toggle('primary',!linked);
}
function needDevice(){
  if(connected())return;
  status('安装应用前，请先连接已刷好扩展固件的手台。');
  $('connection').scrollIntoView({block:'center'});
  $('connect').focus({preventScroll:true});
}
function guardTransfer(e){e.preventDefault();e.returnValue='';}
function transferStage(stage,done=0,total=0){
  const bar=$('transfer-bar');
  $('transfer-stage').textContent=stage;
  if(total){
    bar.max=total;
    bar.value=done;
    $('transfer-count').textContent=done+' / '+total+' 块';
  }else{
    bar.removeAttribute('value');
    $('transfer-count').textContent='';
  }
}
function finishTransfer(ok,note){
  $('transfer').classList.toggle('failed',!ok);
  $('transfer-note').textContent=note;
  $('transfer-close').textContent=ok?'完成':'关闭';
  $('transfer-close').hidden=false;
  $('transfer-close').focus();
}
$('transfer').oncancel=e=>{if(busy)e.preventDefault();};
$('transfer-close').onclick=()=>$('transfer').close();
async function sha256(data){
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),v=>v.toString(16).padStart(2,'0')).join('');
}
async function checkedModule(app,local){
    let bytes=local;
    if(!bytes){
      const res=await fetch(moduleUrl(app),{cache:'no-store',signal:AbortSignal.timeout(20000)});
      if(!res.ok)throw Error('下载失败，请检查网络。');
      bytes=new Uint8Array(await res.arrayBuffer());

      const sha=await sha256(bytes);
      if(sha!==app.sha)throw Error('文件与目录校验值不一致，请重新加载页面。');
    }
    const mod=readModule(bytes);
    if(mod.name!==app.title)throw Error('应用标题不匹配');
    if(mod.abi!==profile.abi)throw Error('插件版本不匹配');
    return mod;
}
async function transfer(app,local,index,op){
  const previous=slots[index];
  const client=installer;
  const job=$('transfer');
  job.classList.remove('failed');
  $('transfer-slot').textContent='应用槽 '+(index+1)+' / 16 · '+app.title;
  $('transfer-title').textContent=op+' '+app.name;
  $('transfer-note').textContent='请保持 USB 连接，不要刷新页面或操作手台。';
  $('transfer-close').hidden=true;
  transferStage(local?'校验本地插件':'下载插件');
  job.showModal();
  window.addEventListener('beforeunload',guardTransfer);
  try{
    const mod=await checkedModule(app,local);
    if(mod.name==='ACARS RX' && mod.abi===2){
      const sha=local?await sha256(local):app.sha;
      const latest=sha===latest53.find(a=>a.id==='acarsrx')?.sha;
      const detail=latest || sha===metricAcars.sha;
      if((latest && (!profile.routes || client.routesConflict)) ||
         (detail && (!profile.detail || client.detailConflict)) ||
         ((detail || sha===flightAcars.sha) && (!profile.flight || client.flightConflict)) ||
         ((detail || sha===flightAcars.sha || sha===positionAcars.sha) && (!profile.aprsText || client.aprsTextConflict)))
        throw Error('航空运行库不匹配。连接手台后请从当前目录选择 ACARS RX。');
    }
    if(!ready()||client!==installer)throw Error('设备已断开，请重新连接。');
    transferStage('核对目标槽位');
    const result=await client.install(index,mod,previous,(phase,done,total,retry)=>{
      const label=phase==='retry'?'重试第 '+(done+1)+' 块（'+retry+'/2）'
        :phase==='write'?'写入并确认数据块':'回读校验应用头';
      transferStage(label,done,total);
    });
    // install() already verified this slot. Do not turn a later unrelated
    // slot scan failure into an unsuccessful update.
    if(client===installer && ready())slots[index]=result;
    $('transfer-bar').max=1;$('transfer-bar').value=1;
    $('transfer-stage').textContent=op+'成功';
    $('transfer-count').textContent='100%';
    status(app.title+' '+op+'成功。');
    finishTransfer(true,app.name+' · '+profile.version+' · 槽 '+(index+1));
  }catch(e){
    if(!transport?.opened)slots=[];
    const phase=$('transfer-stage').textContent;
    const count=$('transfer-count').textContent;
    $('transfer-stage').textContent=op+'未完成';
    const detail=e.status===3?'有其他数据，已保留。重新安装时会跳过此槽。':e.message;
    const reason='槽 '+(index+1)+' · '+phase+(count?' · 已确认 '+count:'')+'。'+detail+
      (e.code==='ACK_TIMEOUT'?'，请重连后核对该槽。':!client.transport.opened?'。连接已断开，请重新连接手台。':'');
    status(reason,true);
    finishTransfer(false,reason);
  }finally{
    window.removeEventListener('beforeunload',guardTransfer);
  }
}
// Existing cards install the connected firmware's package in one click.
// Never pass a legacy slot as the current record to overwrite.
function overwrite(app,index,legacy){
  if(busy || !ready() || index<0)return;
  if(legacy ? slots[index]!=null : slots[index]?.name!==app.title)return;
  const y=window.scrollY;
  run(()=>transfer(app,null,index,'覆盖安装')).finally(()=>window.scrollTo({top:y,behavior:'instant'}));
}
function install(app,local){
  if(!app)return modal('此版本暂无该插件',['请重新选择应用。']);
  if(local && readModule(local).abi!==profile.abi)return modal('插件版本不匹配',['当前目录为 '+profile.version+'，请下载对应版本的插件。']);
  if(!ready()){needDevice();return;}
  if(app.title==='Sat Pass' && !catalog.some(item=>item.id==='sat-pass'))
    return modal('需要升级工作台固件',['请安装新版 8.01.53 工作台固件，正常开机后重新连接并更新运行库。']);
  const old=slots.findIndex(s=>s?.name===app.title);
  const extra=local?readModule(local).image?.length>3072:app.bytes>3584;
  const preferred=planned().find(r=>r.title===app.title)?.index??-1;
  if(old<0 && !slots.includes(null))return modal('槽位已满',['请先在已安装列表中删除一个应用。']);
  const index=old>=0?old:preferred>=0?preferred:slots.findIndex((s,i)=>!s&&installer.available(i,extra));
  if(index<0)return modal('没有可用槽位',['未识别的扇区已保留。请刷新列表，或删除不再使用的应用。']);
  if(extra && installer.inventory?.[index]?.extra===false)
    return modal('扩展区已占用',['槽 '+(index+1)+' 的扩展区有其他数据，已保留原应用。']);
  const op=old>=0?'更新':'安装';
  const listPosition=window.scrollY;
  modal(op+app.name+' · '+profile.version,['将写入第 '+(index+1)+' 槽。'+(old>=0?'原插件会被覆盖。':''),local?'本地文件以原生代码运行，仅安装可信来源的插件。':app.keys],
    '确认'+op,()=>{
      const restore=()=>window.scrollTo({top:listPosition,behavior:'instant'});
      $('transfer').addEventListener('close',restore,{once:true});
      run(()=>transfer(app,local,index,op)).finally(restore);
      restore();
    });
}
function remove(index){
  const old=slots[index];
  modal('删除 '+old.name+'？',['第 '+(index+1)+' 槽将被释放。扩展数据区保留至下次复用。'],'确认删除',()=>run(async()=>{
    await installer.remove(index,old);
    await refresh();
    if(filter==='已安装'){
      const search=$('search');
      const item=catalog.find(app=>app.title===old.name);
      // A slot shortcut selects the installed list and fills in its title.
      if([old.name,item?.name,item?.id].includes(search.value))search.value='';
      if(!slots.some(Boolean) && !planned().length)filter='全部';
    }
    status('已删除 '+old.name);
  }),'danger');
}
function render(){
  const linked=connected(),blockedInstall=linked&&!ready(),used=slots.filter(Boolean).length;
  $('fw-main').disabled=busy;
  $('lcd-review').disabled=busy;
  $('clear-upper').disabled=busy||!linked;
  if(!linked)$('maintenance').open=false;
  $('fw-version').disabled=busy;
  $('catalog-version').textContent=(linked?'手台固件 · ':'当前目录 · ')+firmwareName(profile)+' NOR  ·  '+(linked?'已匹配本机插件':'连接后自动匹配');

  wizard();
  $('device').textContent=linked?'K10 Pro · '+firmwareName(profile):'未连接手台';
  $('workbench-link').disabled=busy;
  $('workbench-link').textContent=linked?'断开并打开网页工作台':'打开网页工作台';
  $('led').className=linked?'on':'';
  $('used').textContent=linked?used+' / 16 已用':'16 个应用槽';
  const blocked=[];
  $('slots').replaceChildren(...Array.from({length:16},(_,i)=>{
    const reserved=linked && !slots[i] && !installer.available(i);
    if(reserved)blocked.push(i+1);
    const cell=node('span','',slots[i]?'used':reserved?'reserved':'');
    cell.title='槽 '+(i+1)+' · '+(slots[i]?.name??(reserved?'其他数据':'空闲'));
    return cell;
  }));
  $('occupied').hidden=!blocked.length;
  $('occupied').textContent='槽 '+blocked.join('、')+' 有其他数据，安装时会避开冲突。';
  const source=migration();
  const legacy=new Map();
  for(const row of planned()){
    if(!legacy.has(row.title) && !slots.some(s=>s?.name===row.title))legacy.set(row.title,row);
  }
  $('refresh').disabled=busy||!linked;
  $('connect').disabled=$('guide').disabled=$('watch-guide').disabled=busy;
  $('local').disabled=busy||blockedInstall;
  const mine=slots.flatMap((s,i)=>s?[{...(catalog.find(a=>a.title===s.name)??{category:'系统',title:s.name,name:s.name,desc:'本地应用'}),index:i}]:[]);
  for(const row of legacy.values()){
    mine.push(row.app??{category:'系统',title:row.title,name:row.title,desc:'本地应用'});
  }
  mine.sort((a,b)=>(a.index??legacy.get(a.title).source)-(b.index??legacy.get(b.title).source));
  const groups=['全部',...Object.keys(styles),'已安装'];
  $('filters').replaceChildren(...groups.map(g=>button(g+(g==='已安装'?' '+mine.length:''),()=>{filter=g;render();},filter===g?'active':'')));
  const term=$('search').value.toLowerCase().trim();
  const apps=(filter==='已安装'?mine:catalog).filter(a=>(filter==='全部'||filter==='已安装'||a.category===filter)&&[a.name,a.title,a.desc,a.id,a.id==='ovital'?'奥维助手 奥维蓝牙助手 Android APK':'' ].join(' ').toLowerCase().includes(term));
  $('total').textContent=apps.length;
  const cards=document.createDocumentFragment();
  if(!apps.length)cards.append(node('p',filter==='已安装'&&!linked?'连接后可查看已安装的应用。':'没有符合条件的应用。'));
  for(const a of apps){
    const card=node('article','','card'),top=node('div','','title'),icon=node('span',''),head=node('div','');
    const [ink,tint,fallback]=styles[a.category];
    icon.style.cssText='--ink:'+ink+';--tint:'+tint;
    icon.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(icons[a.id]??icons[fallback])+'"/></svg>';
    const prior=legacy.get(a.title);
    const detail=prior ? source.version+' · 槽 '+(prior.source+1)
      : a.index!=null ? profile.version+' · 槽 '+(a.index+1) : a.bytes+' B';
    head.append(node('h3',a.name),node('small',a.title+' · '+detail));
    top.append(icon,head);
    const bottom=node('div','','bottom');
    if(a.id)bottom.append(button('预览与用法',()=>info(a),'more'),button('下载',()=>download(a),'more'));
    bottom.append(node('i',''));
    if(prior){
      if(prior.app)bottom.append(button(prior.index<0?'无可用槽':'覆盖安装',
        ()=>overwrite(prior.app,prior.index,true),'overwrite',prior.index<0||blockedInstall));
    }else if(a.index!=null){
      if(a.id)bottom.append(button('覆盖安装',()=>overwrite(a,a.index,false),'overwrite',blockedInstall));
      bottom.append(button('删除',()=>remove(a.index),'danger',blockedInstall));
    }else bottom.append(button(slots.some(s=>s?.name===a.title)?'更新':'安装',()=>install(a),'',blockedInstall));
    card.append(top,node('p',a.desc));
    if(a.id==='ovital')card.append(helperRow());
    card.append(bottom);cards.append(card);
  }
  $('cards').replaceChildren(cards);
}
function confirmClear(){
  const client=installer;
  if(!connected() || !client.inventory){
    return modal('请先更新主固件',['请更新到最新的 8.01.53 OVK2 后重新连接。']);
  }
  modal('清空 NOR 上半区？',[
    '将永久清空 0x200000–0x3FFFFF，共 512 个扇区。两版插件、图标、运行库及此范围内的第三方数据都会丢失。',
    '不会擦写下半区的原厂信道、设置和校准，也不刷主固件。请先备份，并保持供电与 USB 连接。',
    '完成后要重新写入对应版本的 NOR 资源，再安装插件。'
  ]);
  const label=node('label','确认已备份，请输入“清空”');
  const input=node('input','');
  input.id='erase-confirm';
  input.autocomplete='off';
  label.append(input);
  $('details').append(label);
  const confirm=button('确认清空 2 MiB',()=>{
    if(input.value!=='清空'||!connected()||client!==installer)return;
    $('modal').close();
    run(()=>eraseUpper(client));
  },'danger');
  confirm.disabled=true;
  input.oninput=()=>{confirm.disabled=input.value!=='清空';};
  $('buttons').append(confirm);
}
async function eraseUpper(client){
  const job=$('transfer'),stop=$('erase-stop'),controller=new AbortController();
  job.classList.remove('failed');
  $('transfer-slot').textContent='存储维护 · 0x200000–0x3FFFFF';
  $('transfer-title').textContent='清空 NOR 上半区';
  $('transfer-note').textContent='按扇区检查并回读，空白扇区直接跳过。停止不会还原已擦除的数据。';
  $('transfer-close').hidden=true;
  stop.hidden=false;stop.disabled=false;
  stop.onclick=()=>{controller.abort();stop.disabled=true;};
  transferStage('检查并清空',0,512);
  job.showModal();
  window.addEventListener('beforeunload',guardTransfer);
  previousInstall=beforeFlash=null;
  let done=0;
  try{
    await client.clearUpper((n,total)=>{
      done=n;
      transferStage('已核对扇区',n,total);
    },controller.signal);
    stop.hidden=true;
    await refresh();
    if(slots.some(Boolean)||installer.inventory?.some(s=>!s.empty||s.legacy))throw Error('清空后的应用槽检查未通过');
    await disconnect();
    finishTransfer(true,'上半区已清空。下次连接手台时会自动补装资源。');
    status('上半区已清空。重新连接即可补装资源。');
  }catch(e){
    if(client===installer)await disconnect();
    status('请重新连接手台，核对资源和应用槽。');
    finishTransfer(false,e.message+'。已确认 '+done+' / 512 个扇区。请检查连接并重新核对，已擦除的数据不会恢复。');
  }finally{
    stop.hidden=true;stop.onclick=null;
    window.removeEventListener('beforeunload',guardTransfer);
  }
}
$('clear-upper').onclick=confirmClear;
$('guide').onclick=$('watch-guide').onclick=()=>$('guide-dialog').showModal();
$('guide-dialog').onclose=()=>$('guide-video').pause();
$('scroll-preview').onclick=()=>{
  modal('中文信道名滚动 · 8.01.53',[
    '在手台选择名称或名称与频率显示模式。信道名最多读取 16 字节，可显示 8 个常用汉字。超出一行时按整字往返滚动。',
    '信道名来自原有写频数据，短名称保持静止。两行频率和指示图标保持原位。'
  ]);
  const img=node('img','','channel-preview');
  img.alt='手台 A、B 两行长信道名往返滚动的仿真画面';
  img.src=profiles.main.prefix+'lcd/scroll53.gif';
  $('details').prepend(img);
};
$('support').onclick=()=>$('support-dialog').showModal();
$('support-dialog').onclick=e=>{
  const box=e.currentTarget.getBoundingClientRect();
  if(e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom)
    e.currentTarget.close();
};
$('workbench-link').onclick=()=>run(async()=>{
  if(transport)await disconnect();
  location.assign($('workbench-link').dataset.url);
});
window.addEventListener('pagehide',()=>{
  if(transport && !busy)void disconnect().catch(()=>{});
});
$('connect').onclick=()=>run(connected()?disconnect:connect);
$('refresh').onclick=()=>run(refresh);
$('search').oninput=render;
$('local').onclick=()=>ready()?$('file').click():needDevice();
$('file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  e.target.value='';
  try{
    if(file.size>8192)throw Error('文件超过单槽容量');
    const bytes=new Uint8Array(await file.arrayBuffer()),title=readModule(bytes).name;
    install({title,name:title},bytes);
  }catch(error){modal('文件无法安装',[error.message]);}
};
navigator.serial?.addEventListener('disconnect',e=>{
  if(transport?.port===e.target){
    const link=transport;
    slots=[];transport=installer=null;
    // Cancel pending reads and release the browser's port locks even when idle.
    void link.close();
    if($('modal').open)$('modal').close();
    selectCatalog($('fw-version').value);
    status('手台已断开。');render();
  }
});

import { setupFirmware } from './firmware.mjs?v=cache15';
setupFirmware(async () => {
  if (busy) throw Error('请等待插件操作结束。');
  const current=connected()?firmwareName(profile):null;
  beforeFlash=current?{version:profile.version,records:slots.slice()}:null;
  if (transport) await disconnect();
  render();
  return current;
},kind=>{
  prepared=kind.startsWith('main');
  previousInstall=prepared?beforeFlash:null;
  selectTarget(prepared?kind:kind==='stock49'?'main49':'main');
  status(prepared?'请正常开机回到主屏，再连接手台。':'恢复原厂完成。');
  render();
});
$('fw-version').onchange=()=>{selectTarget($('fw-version').value);render();};
const query=new URLSearchParams(location.search);
selectTarget(query.get('edition')==='workbench' || location.hash==='#sat-pass'
  ? query.get('layout')==='direct'?'mainWorkbenchDirect':'mainWorkbench'
  : query.get('layout')==='direct'?'mainDirect':'main');
render();

if(location.hash==='#lcd')compare();
else if(location.hash==='#ovital-android')helperInfo();
else {
  const selected=catalog.find(app=>app.id===location.hash.slice(1));
  if(selected)info(selected);
}
