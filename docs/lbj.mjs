// Display-only lookups. The radio does not upload received reports.
const create=(tag,text='')=>{
  const el=document.createElement(tag);
  el.textContent=text;
  return el;
};
const trainNames={G:'高速动车组',C:'城际动车组',D:'动车组',K:'快速',T:'特快',Z:'直达特快',S:'市郊',Y:'旅游列车'};
export function locomotive(value,db){
  const parts=/^(.+?)[-－ ]+(\d{1,4})$/.exec(value.trim().toUpperCase());
  if(!parts)return '请输入车型和编号，例如 2420-0051。';
  const code=parts[1],serial=Number(parts[2]);
  const model=/^\d{3,4}$/.test(code)?db.types[code.slice(0,3)]:code;
  if(!model)return '未收录该车型代码。';
  const matches=new Set(db.rows.filter(([type,lo,hi,name])=>type===model && serial>=lo && serial<=hi && name).map(r=>r[3]));
  return model+'-'+parts[2].padStart(4,'0')+' · '+([...matches].join(' / ')||'无配属记录');
}
export function lbjTools(){
  const box=create('section');
  box.className='lbj-tools';
  const title=create('h3','机车配属参考');
  const loco=create('input'), result=create('output');
  loco.placeholder='车型及编号，如 2420-0051';
  loco.setAttribute('aria-label','机车代码和编号');
  loco.maxLength=28;
  loco.oninput=()=>{result.textContent='';};
  const local=create('button','查配属');
  local.type='button';
  local.onclick=async()=>{
    try{
      const r=await fetch('./lbj-data.json?v=ext1');
      if(!r.ok)throw Error();
      result.textContent=locomotive(loco.value,await r.json());
    }catch{result.textContent='资料加载失败，请重试。';}
  };
  const info=create('small','输入手台第 6 页的代码和编号。历史资料可能与当前配属不同。');
  const source=create('a','数据来源与许可');
  source.href='https://github.com/guanzi008/k10pro-nor-plugins/tree/main/data/lbj';source.target='_blank';info.append(' ',source);
  const train=create('input'),date=create('input'),kind=create('output'),route=create('output');
  train.placeholder='完整车次，如 G1';
  train.setAttribute('aria-label','查询车次');
  train.maxLength=7;
  date.type='date';
  date.setAttribute('aria-label','乘车日期');
  date.value=new Date(Date.now()+28800000).toISOString().slice(0,10);
  const online=create('button','查始发终到');
  online.type='button';
  const row=(...children)=>{const r=create('div');r.append(...children);return r;};
  const official=create('a','12306 官网核对');
  official.href='https://kyfw.12306.cn/otn/queryTrainInfo/init';official.target='_blank';official.rel='noreferrer';
  let serial=0;
  const normalized=()=>train.value.trim().toUpperCase().replace(/^([A-Z]{0,2})0+(?=\d)/,'$1');
  train.oninput=date.oninput=()=>{
    serial++;route.textContent='';
    kind.textContent=trainNames[normalized()[0]]||'';
  };
  online.onclick=async()=>{
    const key=normalized(),day=date.value.replaceAll('-',''),job=++serial;
    if(!/^[A-Z]{0,2}\d{1,5}$/.test(key)||!/^\d{8}$/.test(day)){
      route.textContent='请输入完整车次并选择日期。';return;
    }
    route.textContent='正在查询…';
    try{
      const res=await fetch('./lbj-routes.json?v=20261218');
      if(!res.ok)throw Error();
      const db=await res.json();
      if(job!==serial)return;
      const hits=(db.routes[key]||[]).filter(([id])=>db.dates[id]?.includes(day));
      route.textContent=[...new Set(hits.map(([,from,to])=>from+' → '+to))].join(' / ')||'资料中没有该日对应车次，请到官网核对。';
    }catch{if(job===serial)route.textContent='查询暂不可用，请到 12306 官网核对。';}
  };
  const notice=create('small','仅在浏览器内匹配，不上传车次。非实时，货运和部分客运车次可能缺失。');
  const gtfs=create('a','2026-12-18 时刻表 · Jeremy Gao');
  gtfs.href='https://github.com/wensimehrp/chinese-railway-gtfs/releases/tag/gtfs-20261218-083251';
  gtfs.target='_blank';
  const license=create('a','CC BY 4.0');
  license.href='https://creativecommons.org/licenses/by/4.0/';license.target='_blank';
  notice.append(' ',gtfs,'，提取并整理首末站，',license,'。',official);
  box.append(title,row(loco,local),result,info,create('h3','车次与日期'),row(train,date),kind,online,route,notice);
  return box;
}
