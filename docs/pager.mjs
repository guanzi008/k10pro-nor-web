// Local baseband test vectors. No serial connection or transmission.
const SYNC=0x7cd215d8, IDLE=0x7a89c197, FS=38400;
let gb;
function gbPair(c){
  if(!gb){
    gb=new Map();
    const decoder=new TextDecoder('gb18030');
    for(let a=0xa1;a<=0xf7;a++)for(let b=0xa1;b<=0xfe;b++){
      const char=decoder.decode(Uint8Array.of(a,b));
      if(char!=='�'&&!gb.has(char))gb.set(char,[a&127,b&127]);
    }
  }
  if(!gb.has(c))throw Error('无法转换为简体中文码表的字符：'+c);
  return gb.get(c);
}
function encode(value){
  let r=value<<10;
  for(let i=30;i>=10;i--)if(r&(1<<i))r^=0x769<<(i-10);
  let w=((value<<11)|(r<<1))>>>0;
  for(let v=w;v;v&=v-1)w^=1;
  return w>>>0;
}
export function words(ric,fn,message){
  if(!Number.isInteger(ric)||ric<1||ric>2097151||(ric>>>3)===(IDLE>>>13))throw Error('请输入有效 RIC');
  if(!Number.isInteger(fn)||fn<0||fn>3||!message)throw Error('请输入正文');
  let chinese=false;
  const chars=[];
  for(const c of message){
    if(!fn){
      const index='0123456789*U -)('.indexOf(c);
      if(index<0)throw Error('数字模式不能使用该字符');
      chars.push(index);
    }else if(c>=' '&&c<='~'){
      if(chinese)chars.push(15);
      chinese=false;chars.push(c.charCodeAt(0));
    }else{
      if(!chinese)chars.push(14);
      chinese=true;chars.push(...gbPair(c));
    }
  }
  if(chinese)chars.push(15);
  const data=Array(2*(ric&7)).fill(IDLE);
  data.push(encode(((ric>>>3)<<2)|fn));
  const bits=[];
  for(const c of chars)for(let k=0;k<(fn?7:4);k++)bits.push((c>>>k)&1);
  while(bits.length%20)bits.push(fn?0:(12>>>(bits.length%4))&1);
  for(let i=0;i<bits.length;i+=20){
    let v=1;
    for(const bit of bits.slice(i,i+20))v=v*2+bit;
    data.push(encode(v));
  }
  data.push(IDLE);
  while(data.length%16)data.push(IDLE);
  const result=Array(18).fill(0xaaaaaaaa);
  for(let i=0;i<data.length;i+=16)result.push(SYNC,...data.slice(i,i+16));
  return result;
}
export function waveform(ric,fn,text,baud){
  if(![512,1200,2400].includes(baud))throw Error('速率无效');
  const packet=words(ric,fn,text);
  const size=packet.length*32*(FS/baud)*2;
  const data=new Uint8Array(44+size);
  const view=new DataView(data.buffer);
  const tag=(n,str)=>data.set(new TextEncoder().encode(str),n);
  const u16=(n,v)=>view.setUint16(n,v,true);
  const u32=(n,v)=>view.setUint32(n,v,true);
  tag(0,'RIFF');u32(4,size+36);tag(8,'WAVEfmt ');u32(16,16);u16(20,1);u16(22,1);
  u32(24,FS);u32(28,FS*2);u16(32,2);u16(34,16);tag(36,'data');u32(40,size);
  let offset=44;
  for(const word of packet)for(let i=31;i>=0;i--)
    for(let j=0;j<FS/baud;j++,offset+=2)view.setInt16(offset,(word>>>i)&1?-20000:20000,true);
  return data;
}
export function exportForm(){
  const form=document.createElement('form');
  form.className='pager';
  form.innerHTML=`<h3>离线测试波形</h3>
  <p>仅生成 38.4 kHz 单声道基带 WAV，不连接或发射。手台 TX 插件使用 1200 波特。</p>
  <label>RIC<input name="ric" type="text" inputmode="numeric" pattern="[0-9]{1,7}" required></label>
  <label>功能码<select name="fn"><option value="3">3 文本</option><option value="2">2 文本</option><option value="1">1 文本</option><option value="0">0 数字</option></select></label>
  <label>波特率<select name="baud"><option>512</option><option selected>1200</option><option>2400</option></select></label>
  <label>正文<input name="message" maxlength="32" required></label>
  <button class="primary" type="submit">导出 WAV</button><output role="status"></output>`;
  form.onsubmit=e=>{
    e.preventDefault();
    const f=new FormData(form);
    const rate=Number(f.get('baud'));
    const status=form.querySelector('output');
    try{
      const data=waveform(Number(f.get('ric')),Number(f.get('fn')),f.get('message'),rate);
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([data],{type:'audio/wav'}));
      a.download='pocsag-'+rate+'.wav';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
      status.textContent='已生成 '+rate+' 波特波形';
    }catch(err){status.textContent=err.message;}
  };
  return form;
}
