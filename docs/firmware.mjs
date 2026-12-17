import {identify,flash,BLOCK} from './boot.mjs?v=direct1';
import {release} from './release.mjs?v=direct1';
import {WebSerialTransport} from './protocol/transports.mjs';

const $=key=>document.getElementById('fw-'+key);
const dialog=document.getElementById('flasher');
const notes={
  mainDirect:'主屏短按数字直接输入，按 # 再按数字调用快捷键。长按 8 进入应用。可直接复用 8.01.53 的图标、运行库和插件。',
  main:'标准版按 # 再按数字输入。已有 8.01.53 资源和插件可继续使用。首次升级后，正常开机连接手台即可在“已安装”中覆盖安装旧应用。',
  main49:'OVK1 历史版使用原有图标与应用槽，仅支持 8.01.49 插件。回退前请检查 APRS 信道，旧版不识别新增的信道 A/B。',
  stock:'将使用本地原厂发布包恢复 APP，外置 NOR 不变。原厂固件不支持插件。'
};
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
  $('name').textContent=(kind.startsWith('main')?'安装 NOR 主固件 ':'恢复原厂中文 ')+release[kind].version+(kind==='mainDirect'?' · 数字直输版':kind==='main'?' · 标准版':'');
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
    $('error').textContent='';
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
        $('source').textContent='原连接为 '+source+'，应用串口已释放。请关机并按住 PTT 重新开机，再选升级串口。';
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
  $('main').onclick=()=>open($('version').value);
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
      const extended=image.kind.startsWith('main');
      const after=extended?'正常开机回到主屏，请连接并写入 NOR 图标'+(image.kind==='main49'?'。':'和运行库。已有 8.01.53 资源可直接连接。'):'等待原厂程序启动。';
      message('全部 '+$('progress').max+' 块已获确认。'+after);
      onComplete(image.kind);
      $('close').textContent=extended?'下一步 · 连接手台':'完成';
      $('write').hidden=true;
      image=null;
    }catch(e){
      const detail=e.name==='NotFoundError'?'已取消选择串口。':e.message;
      message(detail+(started?' 升级未确认完成，请检查供电和连接，重新进入升级模式后从头写入。':' 尚未写入程序块。'),true);
    }finally{
      try {await port?.close();} catch { /* device may have already rebooted */ }
      window.removeEventListener('beforeunload',guard);
      $('confirm').checked=false;
      $('write').textContent='选择串口并写入';
      writing=false;render();
    }
  };
}
