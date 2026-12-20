import {lbjTools} from './lbj.mjs?v=ext1';
import {migrationPlan} from './migration.mjs?v=apps53';
import { exportForm } from "./pager.mjs";
import {profiles} from './release.mjs?v=kiss-frame-boundary1';
import history49 from './catalog.mjs?v=ble1';
import latest53 from './8.01.53/catalog.mjs?v=kiss-frame-boundary1';
import { AppInstaller, readModule } from './client.mjs?v=kiss-frame-boundary1';
import { WebSerialTransport } from './protocol/transports.mjs';

const $=id=>document.getElementById(id);
const icons={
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
const catalogs={main:latest53,main53Protocol7:latest53,main53Legacy:latest53.filter(app=>app.id!=='ble-report'),main49:history49};
let profile=profiles.main,catalog=latest53;
const profileKey=kind=>kind==='mainDirect'?'main':kind;
function selectCatalog(kind){
  kind=profileKey(kind);
  if(!Object.hasOwn(catalogs,kind))throw Error('不支持此固件的插件版本');
  profile=profiles[kind];
  catalog=catalogs[kind];
  $('selected-version').textContent=profile.version+' NOR';
  filter='全部';
}
function selectTarget(kind){
  $('fw-version').value=kind;
  if(!ready())selectCatalog(kind);
  $('scroll-preview').hidden=profileKey(kind)!=='main';
  $('version-help').textContent=kind==='mainDirect'?'直接按数字输入频率或信道号，按 # 再按数字使用快捷键。长按 8 进入应用。与标准版共用插件和图标。':kind==='main'?'按 # 再按数字输入频率或信道号。中文信道名滚动 · APRS 信道 A/B。首次使用请写入图标和运行库。':'保留原有应用槽和图标。历史版不支持新增的 APRS 信道 A/B。';
}
function moduleUrl(app){
  if(!catalog.includes(app) && !catalog.some(a=>a.id===app.id && a.sha===app.sha))throw Error('目录已切换，请重新选择插件');
  return profile.prefix+'examples/'+app.id+'.k10app?v='+app.sha;
}
const ready=()=>transport?.opened && slots.length===16;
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
function guide(){
  modal('安装指南',[
    '1. 选择中文 NOR 版本。8.01.53 和历史版 8.01.49 使用独立的资源与应用槽。已连接时可直接选择目标固件切换。首次安装先刷主固件，正常开机进入主屏，点击“连接并写入 NOR 资源”。Olafi .app 不能直接安装。',
    '2. 正常开机，退出应用，使用 USB-C 数据线连接电脑。已有扩展固件可点“已刷过，去连接”。请按当前固件版本安装资源。',
    '3. 在目录中选择应用，点击安装。请保持连接直到写入和回读完成。设备上的相同标题会提示更新。',
    '4. 长按 8，方向键选择，MENU 启动，按一次 EXIT 返回主屏。',
    '未连接时可以直接下载 .k10app。串口操作在浏览器内完成，本站不上传设备数据。'
  ]);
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
  if(!ready())return null;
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
  status('已连接，可以安装或更新应用。');
}
async function connect(){
  if(!navigator.serial)throw Error('当前浏览器不支持 Web Serial，请使用桌面 Chrome 或 Edge。');
  const link=transport=await WebSerialTransport.request();
  installer=new AppInstaller(transport);
  status('检查扩展固件并读取应用槽…');
  try{
    await installer.command(255);
    const detected=Object.keys(profiles).find(k=>profiles[k].protocol===installer.version);
    await refresh();
    // Never overwrite an explicit flash target with the device's current ABI.
    selectCatalog(detected);
  }catch(e){
    await link.close();
    if(transport!==link || e.code==='DISCONNECTED' || e.name==='NetworkError')
      throw Error('读取手台时 USB 连接已断开，请重新连接。');
    slots=[];
    throw Error('未识别到 8 KiB NOR 扩展固件。'+e.message);
  }
}
// Ordinary APP protocol only. Never open a BL session for assets.
async function installIcons(){
  const output=$('nor-status');
  output.hidden=false;
  output.textContent='请正常开机回到主屏，选择机身 USB-C 串口。';
  try{
    if(!ready()) await connect();
    const {asset:iconSha,bytes,protocol,previousSectors}=profile;
    if(installer.version!==protocol)throw Error('固件版本不匹配');
    output.textContent='正在校验 '+profile.version+' 的 NOR 资源…';
    const response=await fetch('./resources/'+iconSha+'.bin',{signal:AbortSignal.timeout(20000)});
    if(!response.ok) throw Error('图标资源下载失败');
    const data=new Uint8Array(await response.arrayBuffer());
    const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),
      v=>v.toString(16).padStart(2,'0')).join('');
    if(data.length!==bytes || sha!==iconSha) throw Error('图标资源校验失败，未写入。');
    for(let i=0;i<bytes/257;i++){
      output.textContent='写入并回读 '+profile.version+' 资源 '+(i+1)+' / '+bytes/257+'…';
      const chunk=new Uint8Array(261);
      chunk.set(data.subarray(i*257,(i+1)*257),4);
      try{
        await installer.command(32+i,0,chunk);
      }catch(error){
        if(i!==0 || error.status!==3)throw error;
        output.textContent='检查上一版 NOR 运行库…';
        if(!await installer.migrateSystemResources(previousSectors))throw error;
        await installer.command(32,0,chunk);
      }
    }
    installer.resourcesReady=true;
    output.textContent='本版 NOR 资源已核对完成。可以直接安装插件，无需重启。';
    status('本版资源已就绪 · 手台保持连接');
  }catch(e){
    output.textContent='资源安装未完成，请确认已刷入新版主固件，正常开机后重试。';
    if(e.message==='目标槽位有其他数据')throw Error('资源扇区已有其他数据，已停止写入。');
    throw e;
  }
}
async function disconnect(){
  $('nor-status').hidden=true;
  const old=transport;
  transport=installer=null;slots=[];
  selectCatalog($('fw-version').value);
  status('已断开连接。');
  await old?.close();
}
function download(app){
  const link=document.createElement('a');link.href=moduleUrl(app);link.download=app.id+'-'+profile.version+'.k10app';link.click();
}
function preview(key,label){
  const figure=node('figure','','lcd');
  const img=node('img','');
  img.src=(key.startsWith('old-')?'./':profile.prefix)+'lcd/'+key+'.png?v=kiss-delivery1';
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
  'lbj-rx':[['lbj-rx','待机'],['lbj-live','监听中'],['lbj-report','基础报文'],['lbj-paired','完整车次'],['lbj-detail','机车线路'],['lbj-position','列车位置'],['lbj-time','广播时间'],['lbj-range','距离方位'],['lbj-codes','原始编号'],['lbj-alone','未配对'],['lbj-weak','双位纠错'],['lbj-raw','数字原文'],['lbj-old','旧报'],['lbj-pause','已暂停']],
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
  const shots=screenSets[app.id];
  let frame=preview(shots[0][0],shots[0][1]+' · 128 × 64 仿真');
  for(const [key,title] of shots){
    const tab=button(title,()=>{
      const next=preview(key,title+' · 128 × 64 仿真');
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
  if(app.id==='lbj-rx')$('details').append(lbjTools());
  if(app.id==='pocsagtx')$('details').append(exportForm());
}
// Step 1 is the default on every page load. An already-flashed radio can
// skip ahead. Only a successful port handshake and slot scan unlock step 3.
let prepared=false;
function wizard(){
  const connected=ready();
  const step=connected?3:prepared?2:1;
  document.querySelectorAll('.steps li').forEach((li,i)=>{
    if(i+1===step) li.setAttribute('aria-current','step');
    else li.removeAttribute('aria-current');
    li.classList.toggle('done',i+1<step);
    li.querySelector('span').textContent=i+1<step?'✓':i+1;
  });
  $('first').hidden=$('prep').hidden=step!==1;
  $('manage').hidden=$('connection').hidden=step===1;
  const switching=step!==1;
  $('switch-panel').hidden=!switching;
  const options=$('flash-options'), flash=$('fw-main');
  if(switching && options.parentElement!==$('switch-actions')){
    $('switch-actions').append(options,flash);
  }else if(!switching && options.parentElement!==$('first')){
    $('version-help').before(options);
    $('first-actions').prepend(flash);
  }
  const kind=$('fw-version').value;
  const target=profiles[profileKey(kind)].version;
  flash.textContent=!connected?'在线刷写主固件':kind==='mainDirect'?'刷写 8.01.53 数字直输版':
    (target===profile.version?'重装 ':'切换到 ')+target;
  $('switch-hint').textContent=connected
    ? '当前手台 '+profile.version+'。可直接选择其他版本刷写，插件目录仍匹配当前手台。'
    : '切换版本无需先恢复原厂。请按住 PTT 开机进入升级模式。';
  $('skip').disabled=$('back').disabled=busy;
  $('browse').hidden=!connected;
  $('step-title').textContent=connected?'选择要安装的应用':'正常开机，连接手台';
  const resources=profile.abi===2?'图标和运行库':'图标';
  $('step-help').textContent=connected?'在下方目录选择应用，核对槽位后确认安装。安装期间请保持连接。':'松开 PTT，正常开机回到主屏，再选择 USB-C 串口。连接后自动识别版本。首次使用本版请写入'+resources+'。';
  $('connect').textContent=connected?'断开连接':'已装资源，直接连接';
  $('nor-icons').textContent=(connected?'写入 NOR ':'连接并写入 NOR ')+resources;
  $('nor-icons').classList.toggle('primary',!connected);
  $('back').textContent=connected?'断开并返回固件安装':'← 返回固件安装';
}
function toStep(second){
  prepared=second;render();
  $('firmware').scrollIntoView({block:'start'});
}
$('skip').onclick=()=>toStep(true);
$('back').onclick=()=>run(async()=>{
  if(transport)await disconnect();
  toStep(false);
});
function needDevice(app,local){
  const first=!prepared;
  modal(first?'首次使用请先安装固件':'请先连接手台',
    first?['原厂固件无法安装应用。请先刷写 NOR 扩展固件，正常开机后写入对应资源。']:
      ['请正常开机并回到主屏。首次使用本版请先写入对应资源，已装对应资源可直接连接。'],
    first?'前往固件安装':'前往连接手台',()=>toStep(!first));
  $('buttons').insertBefore(button('已装固件和资源，直接连接',()=>{
    $('modal').close();
    prepared=true;
    run(connect).then(ok=>{
      if(!ok)return;
      if(app.title)install(local?app:catalog.find(a=>a.id===app.id),local);
      else toStep(true);
    });
  }),$('buttons').lastElementChild);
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
async function checkedModule(app,local){
    let bytes=local;
    if(!bytes){
      const res=await fetch(moduleUrl(app),{cache:'no-store',signal:AbortSignal.timeout(20000)});
      if(!res.ok)throw Error('下载失败，请检查网络。');
      bytes=new Uint8Array(await res.arrayBuffer());

      const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
      if(sha!==app.sha)throw Error('文件与目录校验值不一致，请重新加载页面。');
    }
    const mod=readModule(bytes);
    if(mod.name!==app.title)throw Error('应用标题不匹配');
    if(mod.abi!==profile.abi)throw Error('插件版本不匹配');
    return mod;
}
async function transfer(app,local,index,op,ensureResources=false){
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
    if(!ready()||client!==installer)throw Error('设备已断开，请重新连接。');
    if(ensureResources && !client.resourcesReady){
      transferStage('核对 NOR 资源');
      await installIcons();
      if(!ready()||client!==installer)throw Error('设备已断开，请重新连接。');
    }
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
  run(()=>transfer(app,null,index,'覆盖安装',legacy)).finally(()=>window.scrollTo({top:y,behavior:'instant'}));
}
function install(app,local){
  if(!app)return modal('此版本暂无该插件',['请重新选择应用。']);
  if(local && readModule(local).abi!==profile.abi)return modal('插件版本不匹配',['当前目录为 '+profile.version+'，请下载对应版本的插件。']);
  if(!ready()){needDevice(app,local);return;}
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
    await installer.remove(index,old);await refresh();status('已删除 '+old.name);
  }),'danger');
}
function render(){
  const connected=ready(),used=slots.filter(Boolean).length;
  for (const id of ['nor-icons','fw-main','fw-file']) $(id).disabled=busy;
  $('lcd-review').disabled=busy;
  $('clear-upper').disabled=busy||!connected;
  if(!connected)$('maintenance').open=false;
  $('fw-version').disabled=busy;
  $('catalog-version').textContent=(connected?'已识别手台 · ':'当前目录 · ')+profile.version+' NOR  ·  '+(connected?'已匹配本机插件':'连接后按手台版本自动切换');

  wizard();
  $('device').textContent=connected?'K10 Pro · '+profile.version:'未连接手台';
  $('led').className=connected?'on':'';
  $('used').textContent=connected?used+' / 16 已用':'16 个应用槽';
  const blocked=[];
  $('slots').replaceChildren(...Array.from({length:16},(_,i)=>{
    const reserved=connected && !slots[i] && !installer.available(i);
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
  $('refresh').disabled=busy||!connected;
  $('connect').disabled=$('local').disabled=$('guide').disabled=busy;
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
  if(!apps.length)cards.append(node('p',filter==='已安装'&&!connected?'连接后可查看已安装的应用。':'没有符合条件的应用。'));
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
        ()=>overwrite(prior.app,prior.index,true),'overwrite',prior.index<0));
    }else if(a.index!=null){
      if(a.id)bottom.append(button('覆盖安装',()=>overwrite(a,a.index,false),'overwrite'));
      bottom.append(button('删除',()=>remove(a.index),'danger'));
    }else bottom.append(button(slots.some(s=>s?.name===a.title)?'更新':'安装',()=>install(a)));
    card.append(top,node('p',a.desc));
    if(a.id==='ovital')card.append(helperRow());
    card.append(bottom);cards.append(card);
  }
  $('cards').replaceChildren(cards);
}
function confirmClear(){
  const client=installer;
  if(!ready() || ![6,7,8].includes(client.version) || !client.inventory){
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
    if(input.value!=='清空'||!ready()||client!==installer)return;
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
  $('nor-status').hidden=true;
  previousInstall=beforeFlash=null;
  client.resourcesReady=false;
  let done=0;
  try{
    await client.clearUpper((n,total)=>{
      done=n;
      transferStage('已核对扇区',n,total);
    },controller.signal);
    stop.hidden=true;
    await refresh();
    if(slots.some(Boolean)||installer.inventory?.some(s=>!s.empty||s.legacy))throw Error('清空后的应用槽检查未通过');
    finishTransfer(true,'上半区已清空。请点击“写入 NOR 图标和运行库”，再安装应用。');
    status('已清空，请重新写入本版资源。');
  }catch(e){
    if(ready()&&client===installer)await refresh().catch(()=>{slots=[];});
    if(!transport?.opened)slots=[];
    finishTransfer(false,e.message+'。已确认 '+done+' / 512 个扇区。请检查连接并重新核对，已擦除的数据不会恢复。');
  }finally{
    stop.hidden=true;stop.onclick=null;
    window.removeEventListener('beforeunload',guardTransfer);
  }
}
$('clear-upper').onclick=confirmClear;
$('nor-icons').onclick=()=>run(installIcons);
$('guide').onclick=guide;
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
$('connect').onclick=()=>run(ready()?disconnect:connect);
$('refresh').onclick=()=>run(refresh);
$('search').oninput=render;
$('local').onclick=()=>ready()?$('file').click():install({});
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
    $('nor-status').hidden=true;
    slots=[];transport=installer=null;
    // Cancel pending reads and release the browser's port locks even when idle.
    void link.close();
    if($('modal').open)$('modal').close();
    selectCatalog($('fw-version').value);
    status('手台已断开。');render();
  }
});

import { setupFirmware } from './firmware.mjs?v=kiss-frame-boundary1';
setupFirmware(async () => {
  if (busy) throw Error('请等待插件操作结束。');
  const current=ready()?profile.version:null;
  beforeFlash=current?{version:current,records:slots.slice()}:null;
  if (transport) await disconnect();
  render();
  return current;
},kind=>{
  previousInstall=kind.startsWith('main')?beforeFlash:null;
  selectTarget(kind.startsWith('main')?kind:kind.endsWith('49')?'main49':'main');
  toStep(kind.startsWith('main'));
});
$('fw-version').onchange=()=>{selectTarget($('fw-version').value);render();};
selectTarget(new URLSearchParams(location.search).get('layout')==='direct'?'mainDirect':'main');
render();

if(location.hash==='#lcd')compare();
else if(location.hash==='#ovital-android')helperInfo();
else {
  const selected=catalog.find(app=>app.id===location.hash.slice(1));
  if(selected)info(selected);
}
