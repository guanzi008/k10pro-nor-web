import {identify,flash,BLOCK} from './boot.mjs?v=2';
import {release} from './release.mjs';
import {WebSerialTransport} from './protocol/transports.mjs';

const $=key=>document.getElementById('fw-'+key);
const dialog=document.getElementById('flasher');
const names={stock:'恢复原厂中文 8.01.49',install:'安装图标工具',main:'安装 NOR 主固件'};
const notes={
  install:'刷写后需正常开机，长按 8 安装图标。出现 ICONS OK 后才能继续第二步。工具检查 JEDEC 68 40 16 及 NOR 0x300000 扇区。',
  main:'安装 8 KiB 插件槽主程序。首次使用须先完成图标安装。',
  stock:'将使用本地原厂发布包恢复 APP，外置 NOR 不变。'
};
let image=null,writing=false,request=0;
function message(text,error=false){
  $('state').textContent=text;
  $('state').classList.toggle('error',error);
}
function render(){
  $('close').disabled=$('icons').disabled=$('confirm').disabled=writing;
  $('write').disabled=writing||!image||!$('confirm').checked||
      (image.kind==='main'&&!$('icons').checked);
}
function guard(e){e.preventDefault();e.returnValue='';}
function target(kind){
  $('name').textContent=names[kind];
  $('note').textContent=notes[kind];
  $('icons-label').hidden=kind!=='main';
  $('hash').textContent=release[kind].sha;
}
export function setupFirmware(releaseSerial){
  async function open(kind,file){
    if(writing)return;
    const id=++request;
    image=null;
    $('confirm').checked=$('icons').checked=false;
    $('progress').hidden=true;
    $('close').textContent='取消';
    $('write').hidden=false;
    $('write').textContent='选择串口并写入';
    $('error').textContent='';
    if(kind)target(kind);
    else{
      $('name').textContent='校验本地固件';$('note').textContent=file.name;
      $('icons-label').hidden=true;$('hash').textContent='';
    }
    message(file?'正在校验本地文件…':'正在下载并校验在线固件…');
    render();
    dialog.showModal();
    try{
      await releaseSerial();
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
  $('install').onclick=()=>open('install');
  $('main').onclick=()=>open('main');
  $('file').onchange=e=>{
    const file=e.target.files[0];
    e.target.value='';
    if(file)open(null,file);
  };
  $('icons').onchange=$('confirm').onchange=render;
  dialog.oncancel=e=>{if(writing)e.preventDefault();};
  $('close').onclick=()=>{if(!writing)dialog.close();};
  $('write').onclick=async()=>{
    if(writing||$('write').disabled||!image)return;
    if(!navigator.serial){message('请使用支持 Web Serial 的桌面 Chrome 或 Edge。',true);return;}
    writing=true;
    render();
    $('write').textContent='写入中，请勿断开';
    $('progress').hidden=true;
    let port,started=false;
    window.addEventListener('beforeunload',guard);
    try{
      message('请选择升级串口…');
      port=await WebSerialTransport.request({baudRate:38400});
      message('等待 BL 8.01.10 升级就绪帧…');
      await flash(port,image,(current,total)=>{
        started=true;
        $('progress').hidden=false;
        $('progress').max=total;
        $('progress').value=current;
        message(current?'引导程序已确认 '+current+' / '+total+' 块':'已识别 BL 8.01.10，开始写入，请勿断开。');
      });
      const after={
        install:'请正常开机，长按 8，确认 ICONS OK 后再进入升级模式，点击首页的“② 安装主固件”。',
        main:'正常开机后，点击首页的“连接手台”安装插件。',
        stock:'等待原厂程序启动。'
      };
      message('全部 '+$('progress').max+' 块已获确认。'+after[image.kind]);
      $('close').textContent='完成';
      $('write').hidden=true;
      image=null;
    }catch(e){
      const detail=e.name==='NotFoundError'?'已取消选择串口。':e.message;
      message(detail+(started?' 升级未确认完成，请检查供电和连接，重新进入升级模式后从头写入。':' 尚未写入程序块。'),true);
    }finally{
      await port?.close();
      window.removeEventListener('beforeunload',guard);
      $('confirm').checked=false;
      $('write').textContent='选择串口并写入';
      writing=false;render();
    }
  };
}
