import {identify,flash,BLOCK} from './boot.mjs?v=usbptt61';
import {release} from './release.mjs?v=usbptt61';
import {WebSerialTransport} from './protocol/transports.mjs?v=serial2';

const $=key=>document.getElementById('fw-'+key);
const dialog=document.getElementById('flasher');
const notes={
  mainWorkbenchDirect:'支持 USB 和蓝牙读屏、按键和按住 PTT 讲话。主屏数字键直接输入，按 # 后再按数字使用快捷键。',
  mainWorkbench:'支持 USB 和蓝牙读屏、按键和按住 PTT 讲话。主屏按 # 后再按数字输入频率或信道号。',
  mainDirect:'在主屏直接按数字输入，按 # 后再按数字使用快捷键。',
  main:'在主屏按 # 后再按数字输入频率或信道号。',
  main49:'使用 8.01.49 的插件和图标。回退前检查 APRS 信道，旧版不识别 APRS 信道 A/B。',
  stock:'恢复原厂固件，保留外置 NOR 中的应用数据。'
};
const editions={mainWorkbench:' · 工作台标准版',mainWorkbenchDirect:' · 工作台数字直输版',
  main:' · 标准版',mainDirect:' · 数字直输版'};
let image=null,writing=false,request=0;
function message(text,error=false){
  $('state').textContent=text;
  $('state').classList.toggle('error',error);
}
function render(){
  $('close').disabled=$('confirm').disabled=writing;
  $('write').disabled=writing||!image||!$('confirm').checked;
}
function guard(e){e.preventDefault();e.returnValue='';}
function target(kind){
  $('name').textContent=(kind.startsWith('main')?'安装 NOR 主固件 ':'恢复原厂中文 ')+
    release[kind].version+(editions[kind]??'');
  $('note').textContent=notes[kind]??notes.stock;
  $('hash').textContent=release[kind].sha;
}
export function setupFirmware(releaseSerial,onComplete){
  async function open(kind,file){
    if(writing)return;
    const id=++request;
    image=null;
    $('confirm').checked=false;
    $('progress').hidden=true;
    $('close').textContent='取消';
    $('write').hidden=false;
    $('write').textContent='选择串口并写入';
    $('source').hidden=true;
    if(kind)target(kind);
    else{
      $('name').textContent='校验本地固件';$('note').textContent=file.name;
      $('hash').textContent='';
    }
    message(file?'正在校验本地文件…':'正在下载并校验在线固件…');
    render();
    dialog.showModal();
    try{
      const source=await releaseSerial();
      if(id!==request||!dialog.open)return;
      if(source){
        $('source').hidden=false;
        $('source').textContent='已断开 '+source+' 手台的串口。请关机，按住 PTT 开机后重新选择串口。';
      }
      let data;
      if(file){
        if(file.size>479*BLOCK+18)throw Error('文件过大，不能使用整片备份。');
        data=await file.arrayBuffer();
      }else{
        const response=await fetch('./firmware/'+release[kind].cps+'.bin',
          {signal:AbortSignal.timeout(20000)});
        if(!response.ok)throw Error('下载失败，请检查网络后重试。');
        data=await response.arrayBuffer();
      }
      const verified=await identify(new Uint8Array(data));
      if(id!==request||!dialog.open)return;
      if(kind && verified.kind!==kind)throw Error('下载内容与目标固件不匹配。');
      image=verified;
      target(image.kind);
      message((file?'本地文件':'在线固件')+'校验通过 · '+Math.ceil(image.raw.length/BLOCK)+' 块');
      render();
    }catch(e){
      if(id===request)message(e.message,true);
    }
  }
  $('main').onclick=()=>{
    const kind=$('version').value;
    if(kind==='local')$('file').click();
    else open(kind);
  };
  $('file').onchange=e=>{
    const file=e.target.files[0];
    e.target.value='';
    if(file)open(null,file);
  };
  $('confirm').onchange=render;
  dialog.oncancel=e=>{if(writing)e.preventDefault();};
  $('close').onclick=()=>{if(!writing)dialog.close();};
  $('write').onclick=async()=>{
    if(writing||$('write').disabled||!image)return;
    if(!navigator.serial){message('请使用支持 Web Serial 的桌面 Chrome 或 Edge。',true);return;}
    writing=true;
    render();
    $('write').textContent='写入中，请勿断开';
    $('progress').hidden=true;
    let port,opened=false,started=false;
    window.addEventListener('beforeunload',guard);
    try{
      message('请选择升级串口…');
      port=await WebSerialTransport.request({baudRate:38400});
      opened=true;
      message('等待手台进入升级模式…');
      await flash(port,image,(current,total)=>{
        started=true;
        $('progress').hidden=false;
        $('progress').max=total;
        $('progress').value=current;
        message(current?'已写入 '+current+' / '+total+' 块':'开始写入，请保持连接。');
      });
      const extended=image.kind.startsWith('main');
      const after=extended?'正常开机回到主屏后，点「连接手台」，网页会自动检查资源。':'等待手台启动。';
      message('固件写入完成。'+after);
      onComplete(image.kind);
      $('close').textContent='完成';
      $('write').hidden=true;
      image=null;
    }catch(e){
      let detail=e.message;
      if(e.name==='NotFoundError')detail='已取消选择串口。';
      else if(!started && e.code==='DISCONNECTED')detail='升级串口已断开。请检查 USB，再按住 PTT 开机并重新选择串口。';
      else if(e.name==='NetworkError' && !opened)detail='无法打开升级串口。请检查 USB 连接，并关闭占用串口的软件。';
      message(detail+(started?' 请检查供电和 USB 连接，再进入升级模式重新刷写。':' 尚未写入固件。'),true);
    }finally{
      try {await port?.close();} catch { /* device may have already rebooted */ }
      window.removeEventListener('beforeunload',guard);
      $('confirm').checked=false;
      $('write').textContent='选择串口并写入';
      writing=false;render();
    }
  };
}
