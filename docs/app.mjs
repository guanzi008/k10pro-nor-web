import { exportForm } from "./pager.mjs";
import {iconSha} from './release.mjs?v=lcd1';
import catalog from './catalog.mjs?v=bp-tune1';
import { AppInstaller, readModule } from './client.mjs';
import { WebSerialTransport } from './protocol/transports.mjs';

const $=id=>document.getElementById(id);
const icons={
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
const ready=()=>transport?.opened && slots.length===16;
function node(tag,text,cls=''){
  const el=document.createElement(tag); el.className=cls; el.textContent=text; return el;
}
function button(label,action,cls=''){
  const el=node('button',label,cls);el.onclick=action;el.disabled=busy;return el;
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
    '1. 确认手台运行中文 8.01.49 NOR 扩展固件，并支持 8 KiB 应用槽。首次安装先刷主固件，正常开机进入主屏，点击“② 写入 NOR 图标”。Olafi .app 不能直接安装。',
    '2. 正常开机，退出应用，使用 USB-C 数据线连接电脑。在桌面 Chrome 或 Edge 中点击连接手台，选择对应的串口。',
    '3. 在目录中选择应用，点击安装。请保持连接直到写入和回读完成。设备上的相同标题会提示更新。',
    '4. 长按 8，方向键选择，MENU 启动，按一次 EXIT 返回主屏。',
    '未连接时可以直接下载 .k10app。串口操作在浏览器内完成，本站不上传设备数据。'
  ]);
}
async function run(fn){
  if(busy)return;
  busy=true;render();
  try{await fn();}
  catch(e){
    if(!transport?.opened)slots=[];
    status(e.name==='NotFoundError'?'已取消选择串口':e.message,true);
    if(e.name!=='NotFoundError'){
      busy=false;
      modal('操作未完成',[e.message,'请检查固件版本和 USB 连接，回到主屏再试。']);
    }
  }finally{busy=false;render();}
}
async function refresh(){
  status('读取 16 个应用槽…');slots=await installer.list();status('已连接，可以安装或更新应用。');
}
async function connect(){
  if(!navigator.serial)throw Error('当前浏览器不支持 Web Serial，请使用桌面 Chrome 或 Edge。');
  transport=await WebSerialTransport.request();
  installer=new AppInstaller(transport);
  try{
    await installer.command(255);
    await refresh();
  }catch(e){await transport.close();slots=[];throw Error('未识别到 8 KiB NOR 扩展固件。'+e.message);}
}
// Ordinary APP protocol only. Never open a BL session for assets.
async function installIcons(){
  const output=$('nor-status');
  output.hidden=false;
  output.textContent='请正常开机回到主屏，选择机身 USB-C 串口。';
  try{
    if(!ready()) await connect();
    output.textContent='正在校验 514 字节图标资源…';
    const response=await fetch('./resources/'+iconSha+'.bin',{signal:AbortSignal.timeout(20000)});
    if(!response.ok) throw Error('图标资源下载失败');
    const data=new Uint8Array(await response.arrayBuffer());
    const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),
      v=>v.toString(16).padStart(2,'0')).join('');
    if(data.length!==514 || sha!==iconSha) throw Error('图标资源校验失败，未写入。');
    for(let i=0;i<2;i++){
      output.textContent='写入并回读 NOR 图标 '+(i+1)+' / 2…';
      const chunk=new Uint8Array(261);
      chunk.set(data.subarray(i*257,(i+1)*257),4);
      await installer.command(32+i,0,chunk);
    }
    output.textContent='NOR 图标已核对完成。可以直接安装插件，无需重启。';
    status('图标已就绪 · 手台保持连接');
  }catch(e){
    output.textContent='图标安装未完成，请确认已刷入新版主固件，正常开机后重试。';
    if(e.message==='目标槽位有其他数据')throw Error('图标扇区已有其他数据，已停止写入。');
    throw e;
  }
}
async function disconnect(){
  $('nor-status').hidden=true;
  await transport?.close();transport=installer=null;slots=[];status('已断开连接。');
}
function download(app){
  const link=document.createElement('a');link.href='./examples/'+app.id+'.k10app?v='+app.sha;link.download=app.id+'.k10app';link.click();
}
function preview(key,label){
  const figure=node('figure','','lcd');
  const img=node('img','');
  img.src='./lcd/'+key+'.png?v=bp-tune1';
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
const bpShots = {
  pocsagtx:[['bp-start','传呼号'],['bp-tune','独立选频'],['bp-freq','频率输入'],['bp-address','号码输入'],['bp-digits','数字编辑'],
    ['bp-review','发送预览'],['bp-confirm','授权确认'],['bp-refused','发射受限'],
    ['bp-timeout','发射超时'],['bp-complete','发射完成']],
  pocsagrx:[['bp-ready','待接收'],['bp-num','数字传呼'],['bp-cn','中文传呼'],['bp-en','英文传呼']]
};
function bpPreview(app){
  const box=node('div','','bp-preview');
  const tabs=node('div','','bp-tabs');
  const shots=bpShots[app.id];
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
function info(app){
  modal(app.name,[app.desc,app.keys,app.title+' · '+app.bytes+' B','SHA-256 '+app.sha],'下载插件',()=>download(app));
  $('details').prepend(bpShots[app.id]?bpPreview(app):preview(app.id,'128 × 64 · 手台屏幕仿真'));
  if(app.id==='pocsagtx')$('details').append(exportForm());
  if(app.id==='lbj-rx')$('details').append(preview('lbj-report','归档录波码字解码仿真 · 非实机接收'));
}
function install(app,local){
  if(!ready()){
    modal('请先连接手台',['连接支持 8 KiB 应用槽的 NOR 扩展固件，读取槽位后再安装。'],'连接手台',()=>run(connect));return;
  }
  const old=slots.findIndex(s=>s?.name===app.title);
  if(old<0 && !slots.includes(null))return modal('槽位已满',['请先在已安装列表中删除一个应用。']);
  const index=old>=0?old:slots.indexOf(null);
  const op=old>=0?'更新':'安装';
  modal(op+app.name,['将写入第 '+(index+1)+' 槽。'+(old>=0?'原插件会被覆盖。':''),local?'本地文件以原生代码运行，仅安装可信来源的插件。':app.keys],
    '确认'+op,()=>run(async()=>{
      status('校验文件…');
      let bytes=local;
      if(!bytes){
        const res=await fetch('./examples/'+app.id+'.k10app?v='+app.sha,{cache:'no-store'});
        if(!res.ok)throw Error('下载失败');
        bytes=new Uint8Array(await res.arrayBuffer());
        const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
        if(sha!==app.sha)throw Error('文件与目录校验值不一致，请重新加载页面。');
      }
      const mod=readModule(bytes);
      if(mod.name!==app.title)throw Error('应用标题不匹配');
      status('正在写入 '+app.title+'，请保持连接…');
      await installer.install(index,mod,slots[index]);
      await refresh();status(app.title+' '+op+'成功。');
    }));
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
  $('connect').textContent=connected?'断开连接':'连接手台';
  $('device').textContent=connected?'K10 Pro 已连接':'未连接手台';
  $('led').className=connected?'on':'';
  $('used').textContent=connected?used+' / 16 已用':'16 个应用槽';
  $('slots').replaceChildren(...Array.from({length:16},(_,i)=>node('span','',slots[i]?'used':'')));
  $('refresh').disabled=busy||!connected;
  $('connect').disabled=$('local').disabled=$('guide').disabled=busy;
  const mine=slots.flatMap((s,i)=>s?[{...(catalog.find(a=>a.title===s.name)??{category:'系统',title:s.name,name:s.name,desc:'本地应用'}),index:i}]:[]);
  const groups=['全部',...Object.keys(styles),'已安装'];
  $('filters').replaceChildren(...groups.map(g=>button(g+(g==='已安装'?' '+used:''),()=>{filter=g;render();},filter===g?'active':'')));
  const term=$('search').value.toLowerCase().trim();
  const apps=(filter==='已安装'?mine:catalog).filter(a=>(filter==='全部'||filter==='已安装'||a.category===filter)&&[a.name,a.title,a.desc,a.id].join(' ').toLowerCase().includes(term));
  $('total').textContent=apps.length;
  const cards=$('cards');cards.replaceChildren();
  if(!apps.length)cards.append(node('p',filter==='已安装'&&!connected?'连接后可查看已安装的应用。':'没有符合条件的应用。'));
  for(const a of apps){
    const card=node('article','','card'),top=node('div','','title'),icon=node('span',''),head=node('div','');
    const [ink,tint,fallback]=styles[a.category];
    icon.style.cssText='--ink:'+ink+';--tint:'+tint;
    icon.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(icons[a.id]??icons[fallback])+'"/></svg>';
    head.append(node('h3',a.name),node('small',a.title+(a.index!=null?' · 槽 '+(a.index+1):' · '+a.bytes+' B')));
    top.append(icon,head);
    const bottom=node('div','','bottom');
    if(a.id)bottom.append(button('预览与用法',()=>info(a),'more'),button('下载',()=>download(a),'more'));
    bottom.append(node('i',''));
    if(a.index!=null)bottom.append(button('删除',()=>remove(a.index),'danger'));
    else bottom.append(button(mine.some(m=>m.title===a.title)?'更新':'安装',()=>install(a)));
    card.append(top,node('p',a.desc),bottom);cards.append(card);
  }
}
$('nor-icons').onclick=()=>run(installIcons);
$('guide').onclick=guide;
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
  if(transport?.port===e.target){$('nor-status').hidden=true;slots=[];transport=null;status('手台已断开。');render();}
});

import { setupFirmware } from './firmware.mjs?v=lcd1';
setupFirmware(async () => {
  if (busy) throw Error('请等待插件操作结束。');
  if (transport) await disconnect();
});
render();

if(location.hash==='#lcd')compare();
else {
  const selected=catalog.find(app=>app.id===location.hash.slice(1));
  if(selected)info(selected);
}
