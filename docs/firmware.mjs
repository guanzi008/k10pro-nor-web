import { identify,prepare,flash,BLOCK } from './boot.mjs';
import { release } from './release.mjs';
import { WebSerialTransport } from './protocol/transports.mjs';

const $=id=>document.getElementById(id);
const modes=Array.from(document.querySelectorAll('[name=mode]'));
const names={stock:'原厂中文 8.01.49',install:'图标资源安装工具',main:'NOR 主固件 · 8 KiB 插件槽'};
const notes={
  install:'写入后还要正常开机，长按 8 让工具检查并写入图标。仅支持 JEDEC 68 40 16。目标为 NOR 0x300000 扇区。',
  main:'需要已安装本版图标。若已使用相同图标资源，更新时只需写入本步骤。',
  stock:'恢复原厂应用程序。不会还原图标、插件、信道和校准数据。'
};
let source,image,busy=false,generation=0;
const target=()=>modes.find(m=>m.checked).value;
function status(text,error=false){
  $('status').textContent=text;
  $('status').classList.toggle('error',error);
}
function render(){
  $('file').disabled=busy;
  $('modes').disabled=busy||!source;
  for(const m of modes) m.disabled=!!source && source.kind!=='stock' && m.value!==source.kind;
  $('iconsLabel').hidden=target()!=='main';
  $('explain').textContent=notes[target()];
  $('confirm').disabled=$('icons').disabled=busy;
  $('start').disabled=busy || !image || image.kind!==target() || !$('confirm').checked ||
      (target()==='main' && !$('icons').checked);
  $('start').textContent=busy?'正在升级，请勿断开':'连接并'+(target()==='stock'?'恢复原厂':'安装');
  $('hashBox').hidden=!image;
  $('hash').textContent=image?release[image.kind].sha:'';
}
async function choose(file){
  const token=++generation;
  image=null;
  $('confirm').checked=$('icons').checked=false;
  $('bar').value=0;
  $('next').hidden=true;
  if(file)source=null;
  render();
  try{
    if(file){
      $('filename').textContent=file.name;
      if(file.size>479*BLOCK+18)throw Error('文件过大，不能使用整片备份。');
      status('正在校验文件…');
      const decoded=await identify(new Uint8Array(await file.arrayBuffer()));
      if(token!==generation)return;
      source=decoded;
      modes.find(m=>m.value===(decoded.kind==='stock'?'install':decoded.kind)).checked=true;
      $('filename').textContent=file.name+' · 已验证 '+names[source.kind];
    }
    const prepared=await prepare(source,target());
    if(token!==generation)return;
    image=prepared;
    status(names[image.kind]+' 已校验，共 '+Math.ceil(image.raw.length/BLOCK)+' 块。');
  }catch(e){if(token===generation)status(e.message,true);}
  render();
}
$('file').onchange=e=>{
  const file=e.target.files[0];
  e.target.value='';
  if(file&&!busy)choose(file);
};
$('modes').onchange=()=>choose();
$('confirm').onchange=$('icons').onchange=render;
$('start').onclick=()=>{
  $('title').textContent='确认写入'+names[image.kind]+'？';
  $('summary').textContent='选择串口后将检查 BL 8.01.10 并自动开始擦写。引导版本不能单独证明机型，请再次核对设备。';
  $('modal').showModal();
};
$('cancel').onclick=()=>$('modal').close();
function guard(event){event.preventDefault();event.returnValue='';}
$('write').onclick=async()=>{
  $('modal').close();
  if(busy||$('start').disabled)return;
  if(!navigator.serial){status('请用支持 Web Serial 的桌面版 Chrome 或 Edge 打开。',true);return;}
  busy=true;render();
  $('bar').value=0;
  $('next').hidden=true;
  let port,started=false;
  window.addEventListener('beforeunload',guard);
  try{
    status('请选择升级串口…');
    port=await WebSerialTransport.request({baudRate:38400});
    status('等待 BL 8.01.10 升级就绪帧…');
    await flash(port,image,(current,total)=>{
      started=true;
      $('bar').max=total;
      $('bar').value=current;
      status(current?'引导程序已确认 '+current+' / '+total+' 块':'已识别 BL 8.01.10，开始写入，请勿断开。');
    });
    const after={
      install:'正常开机，长按 8，确认 ICONS OK 后选择第二步并重新进入升级模式。',
      main:'等待正常开机后，返回插件中心连接手台。',
      stock:'等待原厂程序启动。'
    };
    status('全部 '+$('bar').max+' 块已获确认。'+after[image.kind]);
    $('next').hidden=image.kind!=='main';
  }catch(e){
    const detail=e.name==='NotFoundError'?'已取消选择串口。':e.message;
    status(detail+(started?' 升级未确认完成。请检查供电与连接，重新进入升级模式后从头写入。':' 尚未写入程序块。'),true);
  }finally{
    await port?.close();
    window.removeEventListener('beforeunload',guard);
    $('confirm').checked=false;
    busy=false;render();
  }
};
$("filename").textContent="等待选择文件";
render();
