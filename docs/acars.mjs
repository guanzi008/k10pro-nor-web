// SPDX-License-Identifier: MIT
// Local reference and text decoder. Never contacts the receiver or a server.
import airportRows from './airports.mjs?v=2';

const airports=new Map();
for(const row of airportRows.split('\n')){
  const [icao,iata,name]=row.split(' ');
  for(const key of [icao,iata])airports.set(key,name+'（'+icao+' / '+iata+'）');
}
export const airportCount=airports.size/2;
const airlines={O3:'顺丰航空',CA:'中国国际航空',CZ:'中国南方航空',MU:'中国东方航空',HU:'海南航空','3U':'四川航空',
  MF:'厦门航空',ZH:'深圳航空',SC:'山东航空',FM:'上海航空',KN:'中国联合航空','9C':'春秋航空',
  HO:'吉祥航空',GS:'天津航空',EU:'成都航空',JD:'首都航空',G5:'华夏航空',NS:'河北航空',
  BK:'奥凯航空',KY:'昆明航空','8L':'祥鹏航空',PN:'西部航空',GJ:'长龙航空',QW:'青岛航空',
  Y8:'金鹏航空',GX:'北部湾航空',DR:'瑞丽航空',AQ:'九元航空',TV:'西藏航空',OQ:'重庆航空',
  VJ:'越捷航空',VN:'越南航空',TG:'泰国国际航空',SQ:'新加坡航空',MH:'马来西亚航空',AK:'亚洲航空',
  EK:'阿联酋航空',QR:'卡塔尔航空',KE:'大韩航空',OZ:'韩亚航空',NH:'全日空',JL:'日本航空',
  CX:'国泰航空',HX:'香港航空',NX:'澳门航空',BR:'长荣航空',CI:'中华航空'};
export const labels={
  Q0:'链路测试',Q1:'起降时刻汇总',Q2:'预计到达',Q3:'校时',Q7:'延误',QA:'滑出',QB:'起飞',QC:'落地',QD:'滑入',
  QE:'滑出和油量',QF:'航班动态',QG:'返回机位',QH:'推出',QK:'落地',QL:'到达机位',QM:'到达',QN:'备降',
  QP:'滑出',QQ:'起飞',QR:'落地',QS:'滑入',QT:'离开和进入机位',SA:'链路状态',H1:'机载终端数据',
  '51':'校时','52':'校时','57':'位置报告','5R':'位置报告','5Z':'航司自定义','5D':'机场通播请求',
  '5U':'天气请求','7A':'发动机报告','80':'机组电文',A3:'离场许可',B3:'离场许可请求',A5:'位置请求',
  A9:'机场自动通播',B9:'机场自动通播请求',B5:'位置报告',M1:'起飞报告',M2:'到达报告',M3:'返回机位',M4:'返航',
  A6:'空管数据链',AA:'空管数据链',B6:'空管数据链',BA:'空管数据链'
};
const places={DEP:'始发机场',ORIG:'始发机场',FROM:'始发机场',ARR:'到达机场',DEST:'目的机场',TO:'目的机场',
  DS:'目的机场',ADEP:'始发机场',ADES:'目的机场',ALTN:'备降机场',DIV:'改降机场'};
const times={ETA:'预计到达',ETD:'预计离开',ATA:'实际到达',ATD:'实际离开',STA:'计划到达',STD:'计划离开',
  EET:'预计耗时',OUT:'滑出机位',OFF:'离地起飞',ON:'接地落地',IN:'滑入机位',RTN:'返回机位',UTC:'报告时刻',
  ETOT:'预计起飞',ELDT:'预计落地',EOBT:'预计撤轮挡',AOBT:'实际撤轮挡',CTOT:'计算起飞时刻',ATOT:'实际起飞',ALDT:'实际落地'};
const fields={FL:'飞行高度层',ALT:'高度',FALT:'最终高度',CFL:'许可高度层',RFL:'申请高度层',
  FOB:'机载剩余油量',FUEL:'燃油量',FPOB:'机载燃油量',FF:'燃油流量',FOD:'预计到达油量',
  GW:'飞机总重',TOW:'起飞重量',ZFW:'无燃油重量',LW:'着陆重量',PAX:'旅客人数',POB:'机上人数',
  WD:'风向',WS:'风速',WIND:'风向及风速',TAT:'总温',SAT:'静温',OAT:'外界气温',TEMP:'温度',
  GS:'地速',IAS:'指示空速',TAS:'真空速',CAS:'校正空速',MACH:'马赫数',HDG:'航向',TRK:'航迹角',VS:'垂直速度',
  LAT:'纬度',LON:'经度',LONG:'经度',POS:'位置',FIX:'定位点',NEXT:'下一航路点',WPT:'航路点',
  GATE:'登机口',STAND:'停机位',RWY:'跑道',SID:'标准仪表离场程序',STAR:'标准仪表进场程序',FREQ:'频率',
  QNH:'修正海平面气压',QFE:'场面气压',VIS:'能见度',RVR:'跑道视程',TA:'过渡高度',TL:'过渡高度层',
  REG:'飞机注册号',FLT:'航班号',FLIGHT:'航班号',ACFT:'航空器',TYPE:'机型',SQ:'应答机编码',SQUAWK:'应答机编码'};
const services={ATIS:'机场自动通播', 'D-ATIS':'数据链机场自动通播',DCL:'起飞前数字放行',CPDLC:'管制员与飞行员数据链通信',
  'ADS-C':'合同式自动相关监视',METAR:'机场例行天气报告',SPECI:'机场特殊天气报告',TAF:'机场预报',SIGMET:'重要气象情报',
  VOLMET:'航路气象广播',NOTAM:'航行通告',WX:'天气',ETB:'分块结束，还有后续块',ETX:'报文结束',DN:'下行，飞机发往地面',UP:'上行，地面发往飞机'};
const units={L:'升',LTR:'升',LITRE:'升',LITRES:'升',GAL:'加仑',USGAL:'美制加仑',T:'吨',MT:'吨',TONNE:'吨',TONNES:'吨',TPH:'吨/小时',KG:'千克',KGS:'千克',LB:'磅',LBS:'磅',FT:'英尺',M:'米',KM:'千米',NM:'海里',KT:'节',KTS:'节',
  MPS:'米/秒',KMH:'千米/小时',HPA:'百帕',MB:'毫巴',C:'摄氏度',F:'华氏度',DEG:'度',MHZ:'兆赫',KHZ:'千赫',
  INHG:'英寸汞柱',KPA:'千帕',KPH:'千米/小时',KGH:'千克/小时',PPH:'磅/小时',FPM:'英尺/分'};
const knowledge={...places,...times,...fields,...services,...units};
const dictionary=new Map(Object.entries(knowledge));
function localTime(hm){
  if(!/^([01]\d|2[0-3])[0-5]\d([0-5]\d)?$/.test(hm))return null;
  const h=Number(hm.slice(0,2))+8;
  const show=k=>String(k).padStart(2,'0')+':'+hm.slice(2,4)+(hm.length===6?':'+hm.slice(4):'');
  return '北京 '+(h>=24?'次日 ':'')+show(h%24)+'（UTC '+show(h-8)+'）';
}
// SI conversions are display-only. Preserve the received number for review.
const metric=(v,k)=>Math.sign(v)*Math.round(Math.abs(v*k)*10)/10;
function tonnes(kg){
  if(kg!==0 && Math.abs(kg)<.5)return kg<0?'>-0.001':'<0.001';
  return (Math.sign(kg)*Math.round(Math.abs(kg))/1000).toFixed(3);
}
const unitGroups=[
  ['ALT FALT TA FL CFL RFL TL VIS RVR','FT M KM NM'],
  ['FUEL FPOB FOB FOD GW TOW ZFW LW','KG KGS LB LBS T MT TONNE TONNES'],
  ['FF','PPH KGH TPH'],
  ['GS IAS TAS CAS WS WIND','KT KTS KMH KPH MPS'],
  ['VS','MPS FPM'],
  ['WD HDG TRK','DEG'],
  ['QNH QFE','KPA HPA MB INHG'],
  ['SAT TAT OAT TEMP','F C'],
  ['FREQ','KHZ MHZ']
];
const accepted=new Map(unitGroups.flatMap(([tags,list])=>tags.split(' ').map(tag=>[tag,list.split(' ')])));
function amount(tag,value){
  if((/^(FL|RFL|CFL|TL)$/.test(tag)||/^(ALT|FALT|TA)$/.test(tag)&&value.startsWith('FL'))&&/^(?:FL)?\d{2,3}$/.test(value)){
    const feet=Number(value.replace('FL',''))*100;
    return metric(feet,.3048)+' 米（标准气压高度，FL'+value.replace('FL','')+'，'+feet+' 英尺）';
  }
  const m=/^([+-]?\d{1,7}(?:\.\d+)?)([A-Z]*)$/.exec(value);
  if(!m)return value;
  const n=Number(m[1]),unit=m[2];
  if(['FUEL','FOB','FPOB','FOD'].includes(tag)&&['L','LTR','LITRE','LITRES','GAL','USGAL'].includes(unit))
    return m[1]+' '+units[unit]+'（未给出燃油密度，保留体积）';
  if(unit && !accepted.get(tag)?.includes(unit))return value+'（单位与字段不匹配或未知）';
  if(['HDG','TRK','WD'].includes(tag))return n>=0&&n<=360?n+'°':m[1]+'（角度超出范围）';
  if(!unit){
    if(['QNH','QFE'].includes(tag)&&n>=800&&n<=1100)return n+' 百帕';
    if(['MACH','PAX','POB'].includes(tag))return m[1];
    return m[1]+'（原报未注明单位）';
  }
  const original=m[1]+' '+units[unit];
  const shown=(v,u)=>v+' '+u+'（原值 '+original+'）';
  if(['KG','KGS','LB','LBS','KGH','PPH'].includes(unit)){
    const kg=n*(['LB','LBS','PPH'].includes(unit) ? 0.45359237 : 1);
    return shown(tonnes(kg),tag==='FF'?'吨/小时':'吨');
  }
  if(unit==='F')return shown(metric(n-32,5/9),'摄氏度');
  if(['ALT','FALT','TA','CFL','RFL','FL','TL','RVR'].includes(tag)){
    if(unit==='KM'||unit==='NM')return shown(metric(n,unit==='KM'?1000:1852),'米');
  }
  if(tag==='VS'&&unit==='MPS')return original;
  const convert={KT:[1.852,'千米/小时'],KTS:[1.852,'千米/小时'],FT:[.3048,'米'],NM:[1.852,'千米'],
    MPS:[3.6,'千米/小时'],INHG:[33.86389,'百帕'],KPA:[10,'百帕'],MB:[1,'百帕'],FPM:[.3048/60,'米/秒']}[unit];
  return convert?shown(metric(n,convert[0]),convert[1]):original;
}
function weather(text,add){
  const obs=/\b(METAR|SPECI|TAF)(?:\s+(?:COR|AMD))?\s+([A-Z]{4})\s+(\d\d)(\d{4})Z\b/.exec(text);
  if(!obs)return;
  add('机场',airports.get(obs[2])||obs[2]);
  if(localTime(obs[4])&&+obs[3]>=1&&+obs[3]<=31)add('发布时刻',obs[3]+' 日 UTC 基准 · '+localTime(obs[4]));
  const trends={NOSIG:'无显著变化',BECMG:'逐渐转变',TEMPO:'短时变化',CAVOK:'能见度至少 10 千米，云和天气符合良好条件',
    NSC:'无重要云',SKC:'晴空',AUTO:'自动观测',VRB:'风向不定'};
  const phenomena={RA:'雨',SN:'雪',SH:'阵性',FG:'雾',BR:'轻雾',HZ:'霾',TS:'雷暴',DZ:'毛毛雨',FZ:'冻',GR:'冰雹',DU:'浮尘',SA:'沙',DS:'尘暴',SS:'沙暴',SQ:'飑',FU:'烟',BC:'碎片状',MI:'浅',VC:'附近'};
  let vis=false;
  for(const word of text.slice(obs.index+obs[0].length).split(/[\s=]+/)){
    if(word==='RMK')break;
    let m;
    if(trends[word])add(word,trends[word]);
    else if((m=/^(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?(KT|MPS)$/.exec(word))){
      add('地面风',(m[1]==='VRB'?'风向不定':m[1]==='000'&&+m[2]===0?'静风':m[1]+'°')+' · '+amount('WS',m[2]+m[4]));
      if(m[3])add('阵风',amount('WS',m[3]+m[4]));
      vis=true;
    }else if(vis&&/^\d{4}$/.test(word)){
      add('主导能见度',word==='9999'?'至少 10 千米':word==='0000'?'小于 50 米':+word+' 米');
      vis=false;
    }else if((m=/^R(\d\d[LRC]?)\/([MP]?)(\d{4})[UDN]?$/.exec(word))){
      add('跑道 '+m[1]+' 视程',({M:'小于 ',P:'大于 '}[m[2]]||'')+Number(m[3])+' 米');
    }else if((m=/^(FEW|SCT|BKN|OVC|VV)(\d{3})(CB|TCU)?$/.exec(word))){
      add(({FEW:'少云',SCT:'疏云',BKN:'多云',OVC:'阴天',VV:'垂直能见度'})[m[1]],amount('ALT',m[2]*100+'FT')+({CB:' · 积雨云',TCU:' · 浓积云'}[m[3]]||''));
    }else if((m=/^(M?\d\d)\/(M?\d\d)$/.exec(word)))add('气温 / 露点',m.slice(1).map(v=>+v.replace('M','-')+' °C').join(' / '));
    else if((m=/^Q(\d{4})$/.exec(word)))add(fields.QNH,+m[1]+' 百帕');
    else if(/^[-+]?(?:[A-Z]{2}){1,3}$/.test(word)){
      const codes=word.match(/[A-Z]{2}/g);
      if(codes.every(c=>phenomena[c]))add('天气',({'-':'小','+':'强'}[word[0]]||'')+codes.map(c=>phenomena[c]).join(''));
    }
  }
}

function operational(label,text,add){
  const event=(key,t)=>{if(localTime(t))add(key,localTime(t))};
  const place=(key,c)=>add(key,airports.get(c)||c);
  const route=(a,b)=>{place('始发',a);place('目的',b)};
  let m;
  if(label==='Q1'&&(m=/^([A-Z]{4})([\d -]{16}).{4}([A-Z]{4})/.exec(text))){
    route(m[1],m[3]);
    ['滑出','起飞','落地','滑入'].forEach((title,i)=>event(title,m[2].slice(4*i,4*i+4)));
  }else if(/^Q[P-T]$/.test(label)&&(m=/^([A-Z]{4})([A-Z]{4})(\d{4})(\d{4})?/.exec(text))){
    route(m[1],m[2]);
    event(label==='QT'?'滑出':labels[label],m[3]);
    if(label==='QT'&&m[4])event('滑入',m[4]);
  }else if(/^Q[2A-HK]$/.test(label)&&(m=/^([A-Z]{4})(\d{4})([A-Z]{4}|\d{4})?/.exec(text))){
    place('机场',m[1]);
    event(({QE:'滑出',QF:'起飞',QG:'滑出',QH:'滑出'})[label]||labels[label],m[2]);
    if(label==='QG'&&m[3])event('返回机位',m[3]);
    if(/^Q[EFK]$/.test(label)&&/^[A-Z]{4}$/.test(m[3]))place('目的',m[3]);
  }else if(label==='QN'&&(m=/^.{4}([A-Z]{4})(\d{4})/.exec(text))){
    place('改降机场',m[1]);event('预计到达',m[2]);
  }else if(/^(12|1G|83)$/.test(label)&&(m=/^([A-Z]{4}),([A-Z]{4})/.exec(text)))route(m[1],m[2]);
  else if(label==='15'&&(m=/^FST01([A-Z]{4})([A-Z]{4})/.exec(text)))route(m[1],m[2]);
  else if(label==='17'&&(m=/^ETA (\d{4}),([A-Z]{4}),([A-Z]{4})/.exec(text))){
    route(m[2],m[3]);event('预计到达',m[1]);
    return m[0].length;
  }
}
function airport(v){
  return airports.get(v)||(/^[ZVR][A-Z]{3}$/.test(v)?v:'');
}
const byLength=(a,b)=>b.length-a.length;
const pattern=new RegExp('(?:^|[^A-Z0-9])('+Object.keys({...places,...fields,...times}).sort(byLength).join('|')+
  ')(?:[ \\t:=]+|(?=[+\\-0-9]))([+-]?[A-Z0-9.]+(?:[ \\t]+(?:'+Object.keys(units).sort(byLength).join('|')+')\\b)?)','g');
// A radio RAW or MSG display wraps at 20 columns, even inside the
// flight number or coordinate. Do not remove actual free-text newlines.
function unwrap(text){
  const lines=text.replace(/\r\n?/g,'\n').split('\n');
  return lines.length>1&&lines.slice(0,-1).every(line=>line.length===20)?lines.join(''):text;
}

const axisName={N:'北纬',S:'南纬',E:'东经',W:'西经'};
// Coordinates that include a decimal point can be degrees OR minutes.
// Packed numbers are only decoded when a specific layout gives their scale.
function coordinate(hemisphere,digits,mode='decimal'){
  const lat=/^[NS]$/.test(hemisphere);
  const width=lat?2:3;
  const limit=lat?90:180;
  if(!axisName[hemisphere])return null;
  if(mode==='decimal'&&/^\d{1,3}\.\d{1,7}$/.test(digits)&&+digits<=limit)
    return axisName[hemisphere]+digits+'°';
  if(mode==='thousandths'&&/^\d+$/.test(digits)&&digits.length===width+3&&+digits<=limit*1000)
    return axisName[hemisphere]+(+digits/1000).toFixed(3)+'°';
  let deg,min,sec=0;
  if(mode==='dms'&&/^\d+$/.test(digits)&&digits.length===width+4){
    deg=+digits.slice(0,width);min=+digits.slice(width,width+2);sec=+digits.slice(-2);
  }else if(mode==='minutes'&&/^\d+\.\d+$/.test(digits)&&digits.indexOf('.')===width+2){
    deg=+digits.slice(0,width);min=+digits.slice(width);
  }else if(mode==='tenths'&&/^\d+$/.test(digits)&&digits.length===width+3){
    deg=+digits.slice(0,width);min=+digits.slice(width)/10;
  }else return null;
  const v=deg+min/60+sec/3600;
  if(min>=60||sec>=60||v>limit)return null;
  return axisName[hemisphere]+v.toFixed(5)+'°';
}

// Tokenize tagged coordinates without touching the fixed-width ACARS header.
// A missing hemisphere is only meaningful with a signed, named axis.
function taggedAxis(value,lat){
  const v=value.trim().replace(/\s*°$/,'');
  if(/^\d{1,3}\.\d{1,7}$/.test(v) && +v<=(lat?90:180))
    return v+'°（方向未标）';
  const m=/^(?:([NSEW+-])\s*(\d+\.\d{1,7})|(\d+\.\d{1,7})\s*([NSEW]))$/.exec(v);
  if(!m)return null;
  const dir=lat?'NS':'EW';
  const h=(m[1]||m[4]).replace('+',dir[0]).replace('-',dir[1]);
  if(!dir.includes(h))return null;
  const digits=m[2]||m[3];
  const mode=digits.indexOf('.')===(lat?4:5)?'minutes':'decimal';
  return coordinate(h,digits,mode);
}

function taggedPositions(text,add){
  // Only use tagged pairs or two explicit hemispheres for unclassified
  // reports. Bare five/six digit pairs have incompatible airline scales.
  const tags=/\b(LAT(?:ITUDE)?|LON(?:G(?:ITUDE)?)?)[\s:=]*([NSEW+-]\s*\d+\.\d{1,7}|\d+\.\d{1,7}(?:\s*[NSEW])?)(?:°)?(?=$|[\s,;/])/g;
  let named=false;
  for(const [,tag,v] of text.matchAll(tags)){
    named=true;
    const lat=tag.startsWith('LAT'), value=taggedAxis(v,lat);
    if(value)add(lat?'纬度':'经度',value);
    else add('坐标原值',tag+' '+v+'（方向或范围无效）');
  }
  if(named)return;
  const pair=/(?:^|[\s/,;]|\bPOS\s*)([NS]\s*\d{1,4}\.\d{1,7})[\s/,;]*([EW]\s*\d{1,5}\.\d{1,7})(?=$|[\s/,;])/g;
  for(const [,a,b] of text.matchAll(pair)){
    const x=taggedAxis(a,true),y=taggedAxis(b,false);
    if(x&&y){add('纬度',x);add('经度',y)}
    else add('坐标原值',a+' / '+b+'（超出范围）');
  }
}

// Labels 11 and 14 also carry unrelated traffic. Recognise the layout,
// then validate each field independently. Never infer units from the flight ID.
function taggedReport(label,text,add){
  const prefix=/^(POS\s*CAS(?=[\s:=+\d])|PRESENT\s+POSITION\s+REPORT\b|POS(?=[\s,;/]))/.exec(text);
  if(!prefix)return false;
  const full=prefix[1].startsWith('PRESENT');
  const source=text.slice(full?prefix[0].length:3);
  const tag=/(?:^|[,;/\s])(LATITUDE|LONGITUDE|LONG|LAT|LON|CAS|ALT|UTC|FOB|ETA|DMY|PD|WD|WS|TAT|SAT|GS|TAS|IAS|HDG|TRK|MACH)(?=[\s:=+\-\d]|[NSEW]\s*\d)[\s:=]*/g;
  const matches=[...source.matchAll(tag)];
  if(!matches.some(m=>/^LAT|^LON/.test(m[1])))return false;
  const keys=new Set(matches.map(m=>m[1]));
  const signature=['CAS','LAT','ALT','UTC','WD','WS','TAT'].every(k=>keys.has(k)) &&
    (keys.has('LON')||keys.has('LONG'));
  const typed=full?label==='14'||!label&&keys.has('DMY'):
    label==='11'&&keys.has('CAS')||!label&&signature;
  const kind=full?'PRESENT POSITION REPORT':typed?'POS CAS':'位置报告';
  add('报文格式',kind+(label?' · '+label:''));
  const unknown=v=>{if(v.trim())add('附项原值',v.trim())};
  unknown(source.slice(0,matches[0].index).replace(/^[,;/\s]+/,''));
  for(const [index,m] of matches.entries()){
    const k=m[1],start=m.index+m[0].length;
    const [part,...tail]=source.slice(start,matches[index+1]?.index).split(/[,;]|\/(?![HS]\b)/);
    const v=part.trim(),num=v.replace(/^([+-])\s+/,'$1');
    const raw=()=>add(k+' 原值',v||'空缺');
    if(/^LAT|^LON/.test(k)){
      const lat=k.startsWith('LAT'),axis=taggedAxis(v,lat);
      if(axis)add(lat?'纬度':'经度',axis);else raw();
    }else if(k==='UTC'||k==='ETA'){
      const time=localTime(v.replace(/Z$/,'').replaceAll(':',''));
      if(time)add(times[k],time);else raw();
    }else if(k==='DMY'&&/^\d{6}$/.test(v)&&+v.slice(2,4)>=1&&+v.slice(2,4)<=12&&
      +v.slice(0,2)>=1&&+v.slice(0,2)<=new Date(Date.UTC(2000+ +v.slice(4),+v.slice(2,4),0)).getUTCDate())
      add('日期UTC','20'+v.slice(4)+'-'+v.slice(2,4)+'-'+v.slice(0,2));
    else if(k==='PD'&&/^-+\.-+$/.test(v))add('PD','无数据（'+v+'）');
    else if(k==='WD'&&/^[+-]?\d{1,3}$/.test(num)&&+num>=-180&&+num<=360)add('风向',(+num+360)%360+'°');
    else if(k==='ALT' && /^FL\d{2,3}$/.test(num))add(fields.ALT,amount(k,num));
    else if(fields[k] && /^[+-]?\d+(?:\.\d+)?(?:\s*[A-Z]+)?$/.test(num)){
      const bare=/^[+-]?\d+$/.test(num);
      let key=k,value=num.replace(/\s/g,'');
      if(typed&&bare){
        if(k==='ALT'&&full&&/^\d{2,3}$/.test(num))key='FL';
        else if(k==='ALT'&&!full&&/^-?\d{1,5}$/.test(num))value+='FT';
        else if((k==='CAS'||k==='WS'&&!full)&&/^\d{1,3}$/.test(num))value+='KT';
        else if(k==='TAT'&&/^[+-]?\d{1,2}$/.test(num))value+='C';
      }
      add(fields[key],amount(key,value));
    }else raw();
    tail.forEach(unknown);
  }
  return true;
}

function position16(text,add,tag){
  const put=(lat,lon,kind)=>{
    if(!lat||!lon)return false;
    add(tag?'标签 '+tag:'报文类型','位置报告 · '+kind);
    add('纬度',lat);add('经度',lon);
    return true;
  };
  const at=(m,kind,mode='decimal')=>put(coordinate(m[1],m[2],mode),coordinate(m[3],m[4],mode),kind);
  const utc=t=>{if(localTime(t))add('报告时刻',localTime(t));else if(t)add('时刻原值',t)};
  const eta=t=>{if(localTime(t))add('预计到达',localTime(t));else if(t)add('预计到达原值',t)};
  const alt=v=>{if(/^-?\d{1,5}$/.test(v))add('高度',amount('ALT',v+'FT'));else if(v)add('高度原值',v)};
  const rest=v=>{if(v)add('其他原值',v)};
  const route=(a,b)=>{add('始发',airport(a)||a);add('目的',airport(b)||b)};
  const calendar=(year,month,day)=>{
    if(!(+month>=1&&+month<=12&&+day>=1&&+day<=new Date(Date.UTC(2000+Number(year),+month,0)).getUTCDate()))return '';
    return '20'+year+' 年 '+month+' 月 '+day+' 日';
  };
  const parts=text.split(',').map(v=>v.trim());
  const [clock,height,arrival,fuel]=parts;
  let m;
  const lead=/^([A-Z0-9]{2,8})\/(\d{2}[A-Z]{3}\d\d) (\d\d):(\d\d):(\d\d)$/.exec(clock);
  const t=lead?lead.slice(3).join(''):clock;
  if(lead){
    const date=lead[2],month='JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ').indexOf(date.slice(2,5))+1;
    if(!calendar(date.slice(-2),month,date.slice(0,2)))return false;
  }
  if(parts.length>=5 && /^(?:\d{4}|\d{6})$/.test(t) && localTime(t) &&
     /^(?:-?\d{1,5}|-*)$/.test(height) && /^(?:\d{4}|-*)$/.test(arrival) &&
     /^(?:\d{1,6}(?:\.\d{1,3})?|-*)$/.test(fuel)){
    const axes=parts.slice(4).join(',');
    m=/^([NS])\s*(\d{1,2}\.\d{1,7})(?:\s+|,|\/)([EW])\s*(\d{1,3}\.\d{1,7})(?:\/([A-Z0-9]{2,8}))?(?:,([^,]*))?$/.exec(axes);
    if(!m)m=/^([NS])(\d{4}\.\d{1,5})[ ,]([EW])(\d{5}\.\d{1,5})$/.exec(axes);
    if(m){
      const dm=m[2].indexOf('.')===4;
      if(!at(m,dm?'度分坐标':'时间与高度',dm?'minutes':'decimal'))return false;
      if(lead){add('航班号',lead[1]);add('日期原值',lead[2])}
      utc(t);alt(height);eta(arrival);
      if(fuel)add(dm||fuel.includes('-')?'第 4 项原值':'余油（推定）',fuel+'（原报未注明单位）');
      if(m[5])add('航班号',m[5]);
      rest(m[6]);
      return true;
    }
  }
  if(!tag)return false;
  // POS02 uses tenths of minutes. A superficially similar POSA1 group
  // uses thousandths of a degree.
  m=/^POS02\s+([A-Z0-9]{2,8})\/(\d{2})(\d{2})(\d{4})([A-Z]{4})([A-Z]{4})\s+([NS])(\d{5})([EW])(\d{6})$/.exec(clock);
  if(m&&parts.length===13&&+m[3]>=1&&+m[3]<=31&&localTime(m[4])&&localTime(parts[2])&&
     parts[2].length===6&&/^-?\d{1,5}$/.test(height)&&at(m.slice(6),'POS02','tenths')){
    add('航班号',m[1]);route(m[5],m[6]);add('报头时刻',m[3]+' 日 UTC 基准 · '+localTime(m[4]));
    utc(parts[2]);alt(height);eta(parts[7]);
    if(/^[+-]?\d{1,5}$/.test(parts[8]))add(fields.VS,amount('VS',parts[8]+'FPM'));
    if(/^\d?\.\d{3}$/.test(parts[10]))add('马赫数',String(+parts[10]));
    if(/^[+-]?\d{1,2}$/.test(parts[11]))add(fields.SAT,amount('SAT',parts[11]+'C'));
    rest([m[2],...parts.slice(3,7),parts[9],parts[12]].join(','));return true;
  }
  m=/^(\d{6})\/AUTPOS\/LLD\s*([NS])\s*(\d{6})\s*([EW])\s*(\d{7})(?=\s|\/|$)/.exec(text);
  if(m&&at(m.slice(1),'AUTPOS','dms')){
    const segments=text.slice(m[0].length).trim().split('/').filter(Boolean);
    for(const segment of segments){
      const f=/^([A-Z]{3})\s+(\S+)$/.exec(segment.trim());
      if(!f){rest(segment);continue}
      const [,k,v]=f;
      if(/^\*+$/.test(v)){add(fields[k]||k,'原报未提供');continue}
      if(k==='TIM'&&v.length===6)utc(v);
      else if(k==='DAT'&&/^\d{6}$/.test(v))add('报告日期',calendar(v.slice(0,2),v.slice(2,4),v.slice(4))||v+'（无效）');
      else if(k==='ALT')alt(v);
      else if(k==='WND'&&/^\d{6}$/.test(v)&&+v.slice(0,3)<=360){
        add(fields.WD,amount('WD',v.slice(0,3)));add(fields.WS,amount('WS',v.slice(3)+'KT'));
      }else if(k==='CRZ'&&/^\d{3,4}$/.test(v))add('巡航马赫数',String(+v/1000));
      else if(k==='TAS'&&/^\d{1,4}$/.test(v))add(fields.TAS,amount(k,v+'KT'));
      else if(k==='FOB'&&/^\d+$/.test(v))add(fields.FOB,amount(k,v));
      else if((k==='SAT'||k==='TAT')&&/^[+-]?\d{1,4}$/.test(v)&&Math.abs(+v)<=99)add(fields[k],amount(k,+v+'C'));
      else rest(segment.trim());
    }
    rest(m[1]);return true;
  }
  if(/^\/P\d+\s/.test(text)){
    let points=0;
    for(const segment of text.slice(1).split(/\/(?=P\d+\s)/)){
      const row=/^(P\d+)\s+(\d{4}),\s*([NS])\s*(\d{1,2}\.\d+),\s*([EW])\s*(\d{1,3}\.\d+),\s*(-?\d{1,5}),\s*(\S+)$/.exec(segment.trim());
      const lat=row&&coordinate(row[3],row[4]),lon=row&&coordinate(row[5],row[6]);
      if(!row||!lat||!lon||!localTime(row[2])){rest(segment);continue}
      if(!points++)add('标签 16','多点位置报告');
      add(row[1]+' 时刻',localTime(row[2]));
      add(row[1]+' 位置',lat+' · '+lon);
      add(row[1]+' 高度',amount('ALT',row[7]+'FT'));
      add(row[1]+' 末项原值',row[8]);
    }
    return points>0;
  }
  m=/^(\d{4}),\s*(-?\d{1,5}),\s*(\d+),([NS])\s*(\d{6}),([EW])\s*(\d{1,7})$/.exec(text);
  if(m&&localTime(m[1])&&put(coordinate(m[4],m[5],'dms'),coordinate(m[6],m[7].padStart(7,'0'),'dms'),'度分秒坐标')){
    utc(m[1]);alt(m[2]);rest(m[3]);return true;
  }
  m=/^\/([NS+-])\s*(\d{1,2}\.\d+)\/([EW+-])\s*(\d{1,3}\.\d+)\/(\d{1,5})\/(\d\d)(\d\d)\/(\d{4})\/(\d*)\/(\d{4})\/?$/.exec(text);
  if(m&&+m[6]>0&&+m[7]>0&&+m[7]<=12&&+m[6]<=new Date(Date.UTC(2000,+m[7],0)).getUTCDate()&&localTime(m[8])){
    m[1]=m[1].replace('+','N').replace('-','S');
    m[3]=m[3].replace('+','E').replace('-','W');
    if(!at(m,'斜杠分隔'))return false;
    add('报告日期',m[7]+' 月 '+m[6]+' 日');utc(m[8]);alt(m[5]);eta(m[10]);rest(m[9]);return true;
  }
  m=/^([NS])\s*(\d{1,2}\.\d+)[, /]+([EW])\s*(\d{1,3}\.\d+)(?:,\s*(-?\d{1,5})(?:,(.*))?)?$/.exec(text);
  if(m&&at(m,'坐标在前')){if(m[5])alt(m[5]);rest(m[6]);return true}
  m=/^([A-Z0-9-]{2,10})\s*,([NS])\s*(\d{1,2}\.\d+),([EW])\s*(\d{1,3}\.\d+),\s*(\d{1,5}),\s*(\d+),(\d{4}),\s*(\d+)\\TS(\d{6}),(\d{6})$/.exec(text);
  if(m&&localTime(m[10])&&at(m.slice(1),'航路点')){
    add('航路点',m[1]);alt(m[6]);eta(m[8]);utc(m[10]);add('日期原值（日月年）',m[11]);rest(m[7]+','+m[9]);return true;
  }
  m=/^POSA1\s*([NS])\s*(\d{4,5})\s*([EW])\s*(\d{4,6})\s*,/.exec(text);
  if(m&&parts.length===11&&localTime(parts[2])&&localTime(parts[5])&&/^\d{3}$/.test(parts[3])&&
     put(coordinate(m[1],m[2].padStart(5,'0'),'thousandths'),coordinate(m[3],m[4].padStart(6,'0'),'thousandths'),'POSA1')){
    add('航路点',parts[1]+' · '+localTime(parts[2]));add(fields.FL,amount('FL',parts[3]));
    add('下一航路点',parts[4]+' · '+localTime(parts[5]));rest(parts.slice(6).join(','));return true;
  }
  m=/^\(2(.{4})([NS])\s*(\d{4,5})([EW])\s*(\d{4,6})([A-Z]{8}|-.{1,10}?)\s*-?\/([A-Z])\(Z$/.exec(text);
  if(m&&put(coordinate(m[2],m[3].padStart(5,'0'),'tenths'),coordinate(m[4],m[5].padStart(6,'0'),'tenths'),'航线')){
    if(m[6][0]==='-')add('航路点',m[6].slice(1).match(/.{1,5}/g).join(' / '));
    else for(const [k,v] of [['始发',m[6].slice(0,4)],['目的',m[6].slice(4)]])add(k,airport(v)||v);
    rest(m[1]+' /'+m[7]);return true;
  }
  return false;
}
// Some label 17 aircraft use ten fields with an explicit date. In that
// layout the first six digits are HHMMSS, never the DDHHMM of a POS report.
function csvPosition(text,add){
  const parts=text.split(',').map(v=>v.trim());
  if(parts.length!==10)return false;
  const [utc,feet,eta,unknown,lat,lon,date,wd,ws,temp]=parts;
  const day=/^(\d\d)([A-Z]{3})(\d\d)$/.exec(date);
  const ns=/^([NS])\s*(\d{1,2}\.\d+)$/.exec(lat),ew=/^([EW])\s*(\d{1,3}\.\d+)$/.exec(lon);
  if(!day||!ns||!ew||+ns[2]>90||+ew[2]>180||utc.length!==6||!localTime(utc)||
     !/^-?\d{1,5}$/.test(feet)||!/^\d{4}$/.test(eta)||!/^\d{0,6}$/.test(unknown)||
     !/^\d{1,5}$/.test(wd)||!/^\d{1,3}$/.test(ws)||!/^[-+]?\s*\d{1,2}$/.test(temp))return false;
  const month='JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ').indexOf(day[2]);
  const year=2000+Number(day[3]);
  if(month<0||+day[1]<1||+day[1]>new Date(Date.UTC(year,month+1,0)).getUTCDate())return false;
  add('标签 17','位置报告（逗号分隔）');
  add('报告时刻',year+' 年 '+(month+1)+' 月 '+day[1]+' 日 UTC 基准 · '+localTime(utc));
  add('纬度',axisName[ns[1]]+ns[2]+'°');
  add('经度',axisName[ew[1]]+ew[2]+'°');
  add(fields.ALT,amount('ALT',feet+'FT'));
  add(times.ETA,localTime(eta)||eta+'（时间原值）');
  if(unknown)add('第 4 项原值',unknown);
  if(wd.length>=4 && +wd<=36000 && +ws<300){
    add(fields.WD,+wd/100+'°');
    add(fields.WS,amount('WS',ws+'KT'));
  }else add('风向风速原值',wd+' / '+ws);
  add(fields.SAT,amount('SAT',temp.replace(/\s/g,'')+'C'));
  return true;
}
function decodePosition(text,add,context){
  // Distinguish POS DDHHMM/... from POSN...,,HHMMSS. Treat only the
  // decimal-coordinate pattern as degrees.
  const m=/^\/?POS\s*(?:(\d{2})(\d{4})\s*[/,]\s*)?([NS])\s*(\d{1,2}\.\d{1,7})\s*[/, ]?\s*([EW])\s*(\d{1,3}\.\d{1,7})(?=$|[\s/,;])/.exec(text);
  if(!m){
    const partial=/^\/?POS\s*(\d{2})(\d{4})\s*[/,]\s*(.*)/.exec(text);
    if(!partial)return false;
    const [,date,clock,other]=partial;
    const time=localTime(clock);
    if(+date>=1&&+date<=31&&time)add('报告时刻',date+' 日 UTC 基准 · '+time);
    else add('时间原值',date+clock+'（日或时分无效）');
    for(const part of other.split(/[/,]/)){
      const a=/^\s*([NSEW])\s*(\d{1,3}\.\d{1,7})\s*$/.exec(part);
      const lat=a&&/^[NS]$/.test(a[1]);
      if(a&&Number(a[2])<=(lat?90:180))add(lat?'纬度':'经度',axisName[a[1]]+a[2]+'°');
      else if(part.trim())add('未识别原值',part.trim());
    }
    return true;
  }
  const [,day,hm,ns,lat,ew,lon]=m;
  if(day){
    const time=localTime(hm);
    if(+day>=1&&+day<=31&&time)add('报告时刻',day+' 日 UTC 基准 · '+time);
    else add('时间原值',day+hm+'（日或时分无效）');
  }
  if(+lat<=90 && +lon<=180){
    add('纬度',axisName[ns]+lat+'°');
    add('经度',axisName[ew]+lon+'°');
  }else add('坐标原值',ns+lat+' / '+ew+lon+'（超出范围）');
  const tail=text.slice(m[0].length);
  // An airline-specific hypothesis, not units specified by ARINC 618.
  // Require both field separators, the whole suffix, and a valid timestamp.
  const pair=/^\/(\d{5})\/A(\d{4,5})(?:\/M\s*(\d{3}))?$/.exec(tail);
  if(context&&pair&&day&&+day>=1&&+day<=31&&localTime(hm)&&+lat<90&&+lon<180&&
     /^[^/,]+\/[^/,]+\/[^/,]+$/.test(m[0])){
    if(context==='O3'){
      add('余油（推定）',amount('FOB',pair[1]+'LB'));
      add('高度（推定）',amount('ALT',pair[2]+'FT'));
      if(pair[3])add('马赫数（推定）','0.'+pair[3]);
      add('单位依据','原报未标单位。按字段顺序和同类样报推算，尚无航司字段表确认。');
    }else add('单位提示','缺少航班号，无法判断油量和高度单位。请粘贴包含报头的 RAW 原文。');
  }
  const other=tail.replace(/^[\s/,;]+/,'');
  if(other)add('后续原值',other);
  return true;
}

// A label identifies a service. It does not determine the airline's layout.
// Parse structured slash reports before the general free-text field scanner.
function flightReport(body,label,flight,registration,add){
  const header=/^(?:([A-Z0-9]{4})\s+)?(POSRPT|INRANG|DEPDLY|OUTRP|OFFRP|ONRP|INRP|SUMMRY|FUELRP)\b\s*\/?\s*([A-Z0-9]{1,8})\s*\/(?:ORGDATE(\d{4})\/)?(?:(\d{2})\s+)?([A-Z]{4})\s*\/\s*([A-Z]{4})(?=\s|\/|$)/.exec(body);
  if(!header)return false;
  const [,code,type,num,org,day,dep,dest]=header;
  const types={POSRPT:'位置报告',INRANG:'进近报告',DEPDLY:'离场延误',OUTRP:'滑出报告',
    OFFRP:'起飞报告',ONRP:'落地报告',INRP:'滑入报告',SUMMRY:'航班汇总',FUELRP:'燃油报告'};
  const tail=body.slice(header[0].length).trim()
    .replace(/(\d)\s*(KM\/H|M\/S|FT\/MIN|KGS?\/HR?|LBS?\/HR?)(?=\s*(?:\/|$))/g,
      (_,v,u)=>v+({'M/S':'MPS','KM/H':'KMH','FT/MIN':'FPM'}[u]||(u.startsWith('KG')?'KGH':'PPH')))
    .split('/').map(v=>v.trim());
  const reg=tail.shift().replace(/^\.+/,'');
  const id=flight||num;
  add('航班号',id);
  if(airlines[id.slice(0,2)]&&/^[A-Z0-9]{2}\d{1,4}[A-Z]?$/.test(id))add('航空公司',airlines[id.slice(0,2)]);
  if(!flight&&/^\d+$/.test(num))add('航班说明','正文只有数字，需粘贴 RAW 报头确认航司前缀');
  if(flight&&flight!==num&&flight.slice(2).replace(/^0+/,'')!==num.replace(/^0+/,''))
    add('航班号不一致','报头 '+flight+'，正文 '+num);
  add('始发机场',airports.get(dep)||dep);
  add('目的机场',airports.get(dest)||dest);
  add(label?'标签 '+label:'报文类型',types[type]+'（'+type+'）');
  if(day)add('报头日号',+day>0&&+day<=31?day+' 日':day+'（无效）');
  if(code)add('报头代码',code);
  if(org)add('ORGDATE 原值',org);
  if(reg){
    const r=/^([A-Z0-9-]{3,8})(?:\s+(.*))?$/.exec(reg);
    if(r){
      add(registration&&registration!==r[1]?'正文机号':'飞机注册号',r[1]);
      if(r[2])add('报头附项',r[2]);
    }else add('报头附项',reg);
  }
  for(const part of tail){
    if(!part)continue;
    let m=/^POS\s*([NS])\s*(\d+(?:\.\d+)?)[\s,]*([EW])\s*(\d+(?:\.\d+)?)$/.exec(part);
    if(m){
      const [,ns,a,ew,b]=m;
      let mode;
      if(/^\d{6}$/.test(a)&&/^\d{7}$/.test(b))mode='dms';
      else if(/^\d{5}$/.test(a)&&/^\d{6}$/.test(b))mode='thousandths';
      else if(a.indexOf('.')===4&&b.indexOf('.')===5)mode='minutes';
      else if(/^\d{1,2}\.\d+$/.test(a)&&/^\d{1,3}\.\d+$/.test(b))mode='decimal';
      const lat=mode&&coordinate(ns,a,mode),lon=mode&&coordinate(ew,b,mode);
      if(lat&&lon){
        const display=(n,v)=>mode==='dms'?v.slice(0,2)+n.slice(0,-4)+'°'+n.slice(-4,-2)+'′'+n.slice(-2)+'″（'+v.slice(2)+'）':v;
        add('纬度',display(a,lat));add('经度',display(b,lon));
      }else add('坐标原值',part);
      continue;
    }
    m=/^([A-Z]{2,6})[ :=]*(.*)$/.exec(part);
    if(!m){add('附加原值',part);continue}
    const [,key,original]=m;
    const val=original.replace(/\s/g,'');
    if(!val||/^[*-]+$/.test(val)){add(fields[key]||times[key]||key,'原报未提供');continue}
    if(times[key]&&key!=='EET'){
      const clock=val.replace(/Z$/,'').replaceAll(':','');
      add(times[key],localTime(clock)||original+'（时刻原值）');
    }else if((key==='ALT'||key==='FL')&&/^[+-]?\d{4,5}$/.test(val)){
      add('报告高度',amount('ALT',Number(val)+'FT'));
    }else if(key==='FL'&&/^\d{2,3}$/.test(val)){
      add(fields.FL,amount('FL',val));
    }else if(key==='MCH'||key==='MACH'){
      const mach=/^0?[1-9]\d\d$/.test(val)?Number(val)/1000:/^0?\.\d{2,3}$/.test(val)?Number(val):0;
      add(mach?'马赫数':'马赫原值',mach?'M '+mach.toFixed(3)+'（当地声速的 '+metric(mach,100)+'%）':val);
    }else if(key==='WYP'||key==='NWYP'||key==='NEXT'){
      add(key==='WYP'?'当前航路点':'下一航路点',original);
    }else if(['TAS','GS','SPD','CAS','IAS','WS'].includes(key)&&/^\d{1,3}$/.test(val)){
      const k=key==='SPD'?'GS':key;add(fields[k],amount(k,val+'KT'));
    }else if(['TAT','SAT','OAT'].includes(key)&&/^[+-]?\d{1,2}$/.test(val)){
      add(fields[key],amount(key,val+'C'));
    }else if(['WND','WIND'].includes(key)&&(m=/^(\d{3})[,-]?(\d{2,3})$/.exec(val))){
      add(fields.WD,amount('WD',m[1]));add(fields.WS,amount('WS',m[2]+'KT'));
    }else if(fields[key]&&/^[+-]?\d/.test(val))add(fields[key],amount(key,val));
    else add('附加原值',part);
  }
  return true;
}

// A622 text service CRC covers the application ID and slash payload only.
// Preserve case, line endings and spaces for checking, including padded IATA.
function crc622(s){
  let crc=0xffff;
  for(let i=0;i<s.length;i++){
    crc^=s.charCodeAt(i)<<8;
    for(let j=0;j<8;j++)crc=(crc<<1)^((crc&0x8000)?0x1021:0);
  }
  return ((~crc)&65535).toString(16).toUpperCase().padStart(4,'0');
}
function terminalReport(body,label,down,add){
  const m=/^(?:#DFB\s*)?(?:\/?([A-Z0-9]{3,8})\.)?(TI2|DC1|OC1|FS1|AFN)\/([\s\S]+)$/i.exec(body);
  if(!m)return false;
  const station=m[1]?.toUpperCase(),app=m[2].toUpperCase(),data=m[3];
  const type={A:'进场',D:'离场',C:'综合',E:'航路',ARR:'进场',DEP:'离场',COM:'综合',ENR:'航路'};
  const applications={TI2:'数据链自动终端情报 D-ATIS',DC1:'离场放行',OC1:'洋区放行',FS1:'飞行系统报文',AFN:'空管设施通知'};
  if(label)add('标签 '+label,labels[label]||applications[app]);
  if(station)add('地面地址',station);
  add('应用标识',app+' · '+applications[app]);
  const sent=/[0-9A-F]{4}$/i.test(data)?data.slice(-4).toUpperCase():'';
  const expected=crc622(m[2]+'/'+data.slice(0,-4));
  const fixed=app==='TI2' && /^\d{3}[A-Z]{3}[ A-Z][A-Z][0-9A-F]{4}$/i.test(data);
  const hasCrc=sent && (sent===expected || fixed);
  if(hasCrc)add('应用校验',sent===expected?sent+' · 通过':sent+' · 不符，计算值 '+expected+'，请核对原文');
  else add('应用校验','未确认，原文保留');
  const v=(hasCrc?data.slice(0,-4):data).trim().toUpperCase();
  const req=/^(\d{3})([A-Z]{4}|[A-Z]{3} )([A-Z])$/.exec(v);
  if(app==='TI2' && req && down!==false && (!label||label==='B9'||label==='H1')){
    const [,width,code,kind]=req;
    add('请求类型',type[kind]?type[kind]+'通播请求（'+kind+'）':'类型原值 '+kind);
    add('请求机场',airports.get(code.trim())||code.trim());
    add('航电标识',width+(+width?' · 每行 '+Number(width)+' 个字符':' · 未指定行宽'));
    add('说明','飞机向地面索取通播，报文未提供实际天气、起飞地或完整航线。');
    return true;
  }
  if(app==='TI2'){
    const atis=/^([A-Z]{3,4})\s+(?:(ARR|DEP|ENR|COM)\s+)?(?:D-)?ATIS\b(?:\s+(ARR|DEP|ENR|COM))?(?:\s+INFO(?:RMATION)?)?(?:\s+([A-Z])\b)?/.exec(v);
    if(atis){
      const [,code,kind,alt,letter]=atis;
      add('通播机场',airports.get(code)||code);
      if(type[kind||alt])add('通播类型',type[kind||alt]);
      if(letter)add('通播代号',letter);
    }
    for(const [,hm] of v.matchAll(/\b(\d{4})Z\b/g))add('通报时刻',localTime(hm)||hm+'Z');
    for(const [,rwy] of v.matchAll(/\b(?:RWY|RUNWAY)\s*((?:0[1-9]|[12]\d|3[0-6])[LRC]?)\b/g))add('跑道',rwy);
    for(const [,dir,speed,gust,unit] of v.matchAll(/\bWIND\s+(\d{3}|VRB)\s*\/?\s*(\d{2,3})(?:G(\d{2,3}))?\s*(KT|MPS)\b/g)){
      add('风向',dir==='VRB'?'风向不定':amount('WD',dir));
      add('风速',amount('WS',speed+unit));
      if(gust)add('阵风',amount('WS',gust+unit));
    }
    for(const [,q,unit] of v.matchAll(/\bQNH\s*(\d{3,4}(?:\.\d+)?)\s*(HPA|INHG)?/g))add('修正气压',amount('QNH',q+(unit||'')));
    for(const [,t,r] of v.matchAll(/\bT(M?\d{1,2})\s+DP(M?\d{1,2})\b/g)){
      add('气温',t.replace('M','-')+' 摄氏度');add('露点',r.replace('M','-')+' 摄氏度');
    }
    weather(v,add);
  }
  add('应用正文',v||data);
  return true;
}

// Airline-specific layouts use an exact field count and signatures, never a
// carrier prefix alone. Keep unassigned numeric fields available for review.
function transit(label,text,add){
  let t=text.replace(/^#(?:[A-Z0-9]{2}B|[A-Z]B)\s*/,'').replace(/^\/[A-Z0-9]{7}\.(?=POS)/,'');
  // Keep blanks in the other fixed-width fields, e.g. APR V03.
  t=t.replace(/^POS\s*([NS])\s*(\d{5})\s*([EW])\s*(\d{6})\s*(?=,)/,'POS$1$2$3$4');
  const f=t.split(',').map(v=>v.trim());
  const clock=(key,v)=>add(key,localTime(v)||v);
  const mark=(kind)=>add('报文格式',kind+' · '+label);
  const port=v=>/^[A-Z]{4}$/.test(v);
  const route=(a,b)=>{add('始发',airports.get(a)||a);add('目的',airports.get(b)||b)};
  const valid=(y,m,d)=>m>=1&&m<=12&&d>=1&&d<=new Date(Date.UTC(y,m,0)).getUTCDate();
  const dated=s=>{
    const m=/^(\d{2})([A-Z]{3})(\d{2})$/.exec(s);
    if(!m)return false;
    const mo='JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ').indexOf(m[2])+1;
    return valid(2000+Number(m[3]),mo,+m[1]);
  };
  const number=(key,n,u)=>add(fields[key],amount(key,n+u));
  const raw=(i,v)=>{if(v)add('第 '+(i+1)+' 项原值',v)};
  const coords=(a,b,scale='decimal')=>{
    const axis=(v,dir)=>{
      const m=/^([NSEW+-])\s*(\d+(?:\.\d+)?)$/.exec(v);
      if(!m)return null;
      const h=m[1].replace('+',dir[0]).replace('-',dir[1]);
      return dir.includes(h)&&coordinate(h,m[2].replace(/^0+(?=\d)/,'')||'0',scale);
    };
    const x=axis(a,'NS'),y=axis(b,'EW');
    if(!x||!y)return false;
    add('纬度',x);add('经度',y);return true;
  };
  const wind=(d,s)=>{
    if(/^\d{1,5}$/.test(d)&&+d<=36000&&/^\d{1,3}$/.test(s)&&+s<300){
      add('风向',+d/100+'°');number('WS',s,'KT');
    }else add('风原值',d+' / '+s);
  };
  if(taggedReport(label,t,add))return true;
  if(label==='18' && f[0]==='POX'){
    if(f.length===18&&!f[17])f.pop();
    if(f.length!==17||!dated(f[2])||!/^\d{6}$/.test(f[3])||!localTime(f[3])||!port(f[4])||!port(f[5])||
       !/^\d{3}$/.test(f[8])||!coords(f[6],f[7]))return false;
    mark('POX');add('正文航班号',f[1]);add('日期UTC',f[2]);clock('报告时刻',f[3]);route(f[4],f[5]);
    number('FL',f[8],'');clock(times.ETA,f[15]);
    if(/^[1-9]\d{2}$/.test(f[10]))add('马赫数','0.'+f[10]);else raw(10,f[10]);
    if(/^[+-]?\d{1,2}(\.\d+)?$/.test(f[14]))number('SAT',f[14],'C');else raw(14,f[14]);
    for(const i of [9,11,12,13,16])raw(i,f[i]);return true;
  }
  if((label==='21'&&t.startsWith('POS')&&f.length===9)||(label==='22'&&f.length===11)||
     (label==='12'&&t.startsWith('POS')&&f.length===12)){
    const v=f[0].replace(/^POS/,'').replace(/\s/g,'');
    const m=(label==='21'?/^([NS])(\d{1,2}\.\d{3})([EW])(\d{1,3}\.\d{3})$/:/^([NS])(0?\d{6})([EW])(\d{6,7})$/).exec(v);
    if(!m||!localTime(f[2])||!/^\d{1,5}$/.test(f[3]))return false;
    const x=coordinate(m[1],label==='21'?m[2]:m[2].slice(-6),label==='21'?'decimal':'dms');
    const y=coordinate(m[3],label==='21'?m[4]:m[4].padStart(7,'0'),label==='21'?'decimal':'dms');
    if(!x||!y)return false;
    mark('位置报告');add('纬度',x);add('经度',y);clock('报告时刻',f[2]);
    number('ALT',+f[3]*(label==='12'?10:1),'FT');
    if(label==='12'){
      if(/^FOB\s*\d+$/.test(f[7]))number('FOB',f[7].slice(3).trim(),'');else raw(7,f[7]);
      if(/^ETA\s*\d{4,6}$/.test(f[8]))clock(times.ETA,f[8].slice(3).trim());else raw(8,f[8]);
      route(f[9],f[10]);for(const i of [1,4,5,6,11])raw(i,f[i]);
    }else{
      const short=label==='21',i=short?1:9,j=short?6:7;
      if(/^\d{1,3}$/.test(f[i])&&+f[i]<=360)add('航向',+f[i]+'°');else raw(i,f[i]);
      if(/^[M+-]?\s*\d{1,2}$/.test(f[j]))number('SAT',f[j].replace(/\s/g,'').replace('M','-'),'C');else raw(j,f[j]);
      if(short){
        wind(f[4],f[5]);clock(times.ETA,f[7]);add('目的',airport(f[8])||f[8]);
      }else{
        const w=f[8].split(/\s+/);
        if(w.length===2)wind(...w);else raw(8,f[8]);
        for(const i of [1,4,5,6,10])raw(i,f[i]);
      }
    }
    return true;
  }
  if(label==='27'&&t.startsWith('POS01')){
    const m=/^POS01([A-Z0-9]{3,8})\s*\/(\d\d)(\d\d)(\d{4})([A-Z]{4})([A-Z]{4})\s+FUEL\s*(\d{1,6})\s+TEMP\s*([-+]?\s*\d{1,2})\s+WDIR\s*(\d{1,5})\s+WSPD\s*(\d{1,3})\s+LAT\s*([NS]\s*\d{1,2}\.\d+)\s+LON\s*([EW]\s*\d{1,3}\.\d+)\s+ETA\s*(\d{4})(?:\s+([A-Z]{1,5}))?\s+ALT\s*(-?\d{1,5})$/.exec(t);
    if(!m||+m[3]<1||+m[3]>31||!localTime(m[4])||!coords(m[11],m[12]))return false;
    mark('POS01');add('正文航班号',m[1]);add('报头原值',m[2]);add('报告时刻',m[3]+' 日 UTC 基准 · '+localTime(m[4]));
    route(m[5],m[6]);number('FOB',m[7],'');number('SAT',m[8].replace(/\s/g,''),'C');wind(m[9],m[10]);
    clock(times.ETA,m[13]);add('附项',m[14]);number('ALT',m[15],'FT');return true;
  }
  if(label==='41'){
    const a=t.split('/').map(v=>v.trim());
    if(a.length===14&&!a[13])a.pop();
    if(a.length!==13||!port(a[0])||!port(a[1])||!dated(a[2])||!localTime(a[7])||!coords(a[9],a[10]))return false;
    mark('航路位置报');route(a[0],a[1]);add('日期UTC',a[2]);clock('报告时刻',a[7]);
    if(a[3]==='----'){wind(a[4],a[5]);clock(times.ETA,a[8]);}
    else for(const i of [3,4,5,8])raw(i,a[i]);
    if(/^[+-]?\s*\d{1,2}$/.test(a[6]))number('SAT',a[6].replace(/\s/g,''),'C');else raw(6,a[6]);
    if(/^-?\d{1,5}$/.test(a[11]))number('ALT',a[11],'FT');else raw(11,a[11]);
    raw(12,a[12]);return true;
  }
  if(/^(11|12|13|14|16|31|32)$/.test(label)&&/^(APR|OUT|OFF|ONE|ETA|CAR)$/.test(f[0])&&/^V\d{2}$/.test(f[1])){
    const h=/^([A-Z0-9]{2}) ?(\d{1,4}[A-Z]?) *(20\d{2})(\d{2})(\d{2}) (\d)$/.exec(f[2]);
    if(!h||!valid(+h[3],+h[4],+h[5]))return false;
    if(f[0]==='APR'&&label==='32'){
      if(f[1]==='V03'&&f.length===9&&port(f[3])&&port(f[4])&&/^\d{1,5}$/.test(f[7])){
        const a=/^([NS])0(\d{2})\.(\d{3})$/.exec(f[5]),b=/^([EW])(\d{3})\.(\d{3})$/.exec(f[6]);
        const x=a&&coordinate(a[1],a[2]+a[3],'tenths'),y=b&&coordinate(b[1],b[2]+b[3],'tenths');
        if(!x||!y)return false;
        add('纬度',x);add('经度',y);route(f[3],f[4]);number('ALT',f[7],'FT');raw(8,f[8]);
      }else if(f[1]==='V04'&&f.length===7&&/^\d[+-]\d{1,2}\.\d{3}$/.test(f[3])&&/^[+-]\d{1,3}\.\d{3}$/.test(f[4])&&
          /^\d{3}$/.test(f[5])&&/^\d{6}$/.test(f[6])&&coords(f[3].slice(1),f[4])){
        number('FL',f[5],'');raw(6,f[6]);add('纬度前缀',f[3][0]);
      }else return false;
    }else if(f[0]==='CAR' && f.length>=12 && port(f[5])&&port(f[6])&&/^[A-Z]\s+\d{4}$/.test(f[8])){
      route(f[5],f[6]);['OUT','OFF','ON','IN'].forEach((k,i)=>clock(times[k],i?f[i+8]:f[8].slice(-4)));
      add('其他原值',[...f.slice(3,5),f[7],...f.slice(12)].join(','));
    }else if(/^(OUT|OFF|ONE|ETA)$/.test(f[0])&&port(f[3])&&port(f[4])&&localTime(f[5])){
      route(f[3],f[4]);clock(times[({ONE:'ON',OFF:'OUT'})[f[0]]||f[0]],f[5]);
      if(f[0]==='OFF'){clock(times.OFF,f[6]);clock(times.ETA,f[7]);}
      add('其他原值',f.slice(f[0]==='OFF'?8:6).join(','));
    }else return false;
    mark(f[0]+' '+f[1]);add('正文航班号',h[1]+h[2]);add('航班日期',h[3]+'-'+h[4]+'-'+h[5]);add('序号',h[6]);return true;
  }
  if(label==='H1'&&t.startsWith('*POS')){
    const m=/^\*POS\s*(\d\d)(\d\d)(\d{4})([NS])(\d{4,5})([EW])(\d{5,6})(\d{5})(\S{15})$/.exec(t);
    if(!m||!valid(2000,+m[1],+m[2])||!localTime(m[3])||m[7].length!==m[5].length+1)return false;
    const fmt=v=>m[5].length===4?v+'0':v;
    const a=coordinate(m[4],fmt(m[5]),'tenths'),b=coordinate(m[6],fmt(m[7]),'tenths');
    if(!a||!b)return false;
    mark('*POS');add('日期UTC',m[1]+' 月 '+m[2]+' 日');clock('报告时刻',m[3]);add('纬度',a);add('经度',b);
    number('ALT',m[8],'FT');raw(8,m[9]);return true;
  }
  if(['H1','20','B5'].includes(label)&&/^POS[NS]\d{5}[EW]\d{6},/.test(t)){
    const [first,...suffix]=t.split('/');
    const a=first.slice(3).split(',').map(v=>v.trim());
    const x=coordinate(a[0][0],a[0].slice(1,6),'tenths'),y=coordinate(a[0][6],a[0].slice(7),'tenths');
    if(!x||!y||a.length<4||!localTime(a[2])||a[2].length!==6||!/^\d{3}$/.test(a[3])){
      add('位置报原值',t);return true;
    }
    mark('POS 度分');add('位置报告',x+' · '+y);clock('报告时刻',a[2]);number('FL',a[3],'');
    add('上一航路点',a[1]);add('航路点代码',a[4]);clock('航路点预计时间',a[5]);add('随后航路点',a[6]);
    if(a.length>=10&&a.length!==21){
      if(/^[NMP+-]?\d{1,2}$/.test(a[7]))number('SAT',a[7].replace(/^[NM]/,'-').replace(/^P/,''),'C');else raw(7,a[7]);
      if(/^\d{5,6}$/.test(a[8])&&+a[8].slice(0,3)<=360&&+a[8].slice(3)<=200){
        add('风向',+a[8].slice(0,3)+'°');number('WS',a[8].slice(3),'KT');
      }else raw(8,a[8]);
      if(label==='H1'&&!suffix.length&&/^\d{1,4}$/.test(a[9])&&+a[9]<=9000)number('FOB',+a[9]*100,'LB');else raw(9,a[9]);
      if(/^\d{1,3}$/.test(a[10])&&+a[10]<=700)number('GS',a[10],'KT');else raw(10,a[10]);
      for(const i of [11,12])if(/^\d{1,3}K$/.test(a[i]))number(i===11?'TAS':'IAS',a[i].slice(0,-1),'KT');else raw(i,a[i]);
      add('其他原值',a.slice(13).join(','));
    }else add('其他原值',a.slice(7).join(','));
    add('斜杠附项',suffix.join('/'));return true;
  }
  return false;
}

export function interpret(source){
  const original=unwrap(source.slice(0,2048).trim());
  const text=original.toUpperCase();
  const rows=[],seen=new Set();
  const add=(name,value)=>{
    if(!value||seen.has(name+' '+value))return;
    rows.push([name,value]);seen.add(name+' '+value);
  };
  if(!text)return rows;
  if(text==='Z')add('时间后缀','协调世界时 UTC，北京时间快 8 小时');
  if(airports.has(text))add('机场',airports.get(text));
  if(airlines[text])add('航司代码',airlines[text]);
  if(dictionary.has(text))add('字段或单位',dictionary.get(text));
  if(text==='SA')add('天气现象','沙');
  if(text==='M')add('气温前缀','负温度，例如 M04 表示零下 4 °C');
  let body=text,label='',flight='';
  const raw=/^([A-Z0-9])([A-Z0-9.-]{7})([A-Z0-9 \x15])([A-Z0-9]{2}|_[\x7F D])([A-Z0-9])(?:\x02| )([\s\S]*)$/.exec(text);
  const framed=raw&&(text[12]==='\x02'||/^[.B]/.test(raw[2])||raw[3]==='\x15'||raw[2].includes('-')||/^\d$/.test(raw[1])&&/^[A-Z]\d{2}[A-Z]/.test(raw[6]));
  if(framed){
    const down=/\d/.test(raw[5]);
    add('传输方向',down?services.DN:services.UP);
    add('飞机注册号',raw[2].replace(/^\.+/,''));
    add('模式 / 块号',raw[1]+' / '+raw[5]);
    if(/[A-Z0-9]/.test(raw[3]))add('确认块号',raw[3]);
    label=raw[4].startsWith('_')?'_d':raw[4];
    body=raw[6];
    if(down&&body.length>=10){
      add('报文序号',body.slice(0,4));
      flight=body.slice(4,10).trim();
      if(flight)add('航班号',flight);
      body=body.slice(10);
    }
  }else{
    const tag=/^(?:LABEL[ :=]+)?([A-Z0-9]{2})(?:[\s:]+|$)/.exec(text);
    if(tag&&(labels[tag[1]]||['10','11','12','13','14','15','16','17','18','1G','20','21','22','27','28','31','32','41','83'].includes(tag[1]))){
      label=tag[1];body=text.slice(tag[0].length);
    }
  }
  const more=body.endsWith('\x17');
  if(more)add('分块',services.ETB);
  body=body.replace(/[\x03\x17]$/,'').trim();
  if(airlines[flight.slice(0,2)])add('航班代码',flight+' · '+airlines[flight.slice(0,2)]);
  if(/^#DFB/.test(body)){
    add('机载子地址','#DFB');
    add('机载系统','飞行数据采集系统（DFDAU）');
    if(/^#DFB[-+]\d{6,}/.test(body))add('数据格式','定长参数串，需匹配机载报表模板');
  }
  if(!more && body){
    const start=text.lastIndexOf(body);
    if(start>=0 && terminalReport(original.slice(start,start+body.length),label,framed?/\d/.test(raw[5]):undefined,add))return rows;
  }
  if(!more&&(!framed||/\d/.test(raw[5])&&raw[6].length>=10)){
    if(transit(label,body,add))return rows;
    if(flightReport(body,label,flight,framed?raw[2].replace(/^\.+/,''):'',add))return rows;
    if((!label||label==='16')&&position16(body,add,label))return rows;
    if(label==='17'&&csvPosition(body,add))return rows;
  }
  if(more){
    add('标签 '+label,labels[label]||'分块报文');
    taggedPositions(body,add);
    add('分块原文',body);
    return rows;
  }
  if(label==='_d'||text==='_D')add('标签 _d','通用应答');
  else if(label==='17'&&/^POS(?:\s|\d|[NS]\d)/.test(body))add('标签 17','位置报告');
  else if(label==='17'&&/^ETA\b/.test(body))add('标签 17','预计到达');
  else if(label)add('标签 '+label,labels[label]||'按正文格式识别');
  if(label==='H1'&&/^#[A-Z0-9]{2}B/.test(body)){
    add('机载子地址',body.slice(0,4));body=body.slice(4).trim();
  }
  if(/^(AA|BA|A6|B6|H1)$/.test(label)&&/\.(ADS|AT1|AT2|CR1|CC1|DR1|DIS)/.test(body)){
    add('应用数据','空管编码载荷，保留原报，未解码二进制内容');
    return rows;
  }
  for(const m of text.matchAll(/(?:^|[^A-Z0-9])([A-Z0-9]{2})(\d{3,4}[A-Z]?)(?![A-Z0-9])/g)){
    if(airlines[m[1]] && !['GS','FM'].includes(m[1]))add('航班代码',m[1]+m[2]+' · '+airlines[m[1]]);
  }
  let context='';
  if(!more){
    if(!raw&&(!label||label==='17'))context='body';
    else if(label==='17'&&/^O3\d{4}$/.test(flight))context='O3';
  }
  const pos=decodePosition(body,add,context);
  if(pos&&label!=='17')add('报文类型','位置报告');
  if(!pos || /\b(?:LAT|LON)/.test(body))taggedPositions(body,add);
  for(const t of body.split(/[^A-Z-]+/))if(services[t])add('类别 '+t,services[t]);
  const consumed=operational(label,body,add)||0;
  for(const [,deg,spd,unit] of body.matchAll(/\bWIND[ :=]+(\d{3}|VRB)\/(\d{1,3})(?:\s*(MPS|KT|KTS|KMH))?\b/g)){
    add('风向',deg==='VRB'?'不定':amount('WD',deg));
    add('风速',amount('WS',spd+(unit||'')));
  }
  for(const [,tag,h,m,z] of body.matchAll(/\b([A-Z]{2,4})[ :=]*(\d{2}):(\d{2})(Z?)\b/g)){
    if(times[tag]&&tag!=='EET'&&localTime(h+m))add(times[tag],z||tag==='UTC'?localTime(h+m):h+':'+m+'（未标时区）');
  }
  weather(body,add);
  const normalized=body.slice(consumed).replace(/\b(TAT|SAT|OAT|WD|ALT)([\s:=]+)([+-])\s+(?=\d)/g,'$1$2$3').replace(/\b(FF[ :=]*\d+(?:\.\d+)?)\s*(?:T|MT)\/H(?:R)?\b/g,'$1TPH').replace(/\b(FF[ :=]*\d+(?:\.\d+)?)\s*(LBS?|KGS?)\/H(?:R)?\b/g,
    (_,v,u)=>v+(u.startsWith('LB')?'PPH':'KGH')).replace(/(\d)\s*(KM\/H|M\/S|FT\/MIN)\b/g,(_,v,u)=>v+({'M/S':'MPS','KM/H':'KMH','FT/MIN':'FPM'})[u]);
  for(const [,tag,token] of normalized.matchAll(pattern)){
    const v=token.replace(/\s/g,'');
    if(tag==='POS'&&(pos||/^\d{1,6}$/.test(v)))continue;
    if(['LAT','LON','LONG'].includes(tag)){
      if(!/^(?:[NSEW+-]\d+\.\d+|\d+\.\d+[NSEW]?)$/.test(v) && /\d/.test(v))add(tag+' 原值',v);
      continue;
    }
    if(tag==='WIND'&&/\bWIND[ :=]+(?:\d{3}|VRB)\//.test(body))continue;
    if(tag==='MACH'&&/^\.\d+$/.test(v)){add('马赫数','0'+v);continue;}
    if(places[tag])add(places[tag],airport(v));
    else if(times[tag]){
      if(tag==='EET'&&/^\d{2}[0-5]\d$/.test(v))add(times[tag],+v.slice(0,2)+' 小时 '+v.slice(2)+' 分');
      else if(localTime(v.replace(/Z$/,'')))add(times[tag],/Z$/.test(v)||tag==='UTC'?localTime(v.replace(/Z$/,'')):v+'（未标时区）');
    }else if(['GATE','STAND','RWY','REG','FLT','FLIGHT','TYPE','ACFT','SQUAWK','SQ','SID','STAR','WPT','NEXT','FIX','POS'].includes(tag)){
      if(/\d/.test(v)||['WPT','NEXT','FIX'].includes(tag))add(fields[tag],v);
    }else if(/^[+-]?\d/.test(v)||(/^(ALT|FALT|TA|FL|CFL|RFL|TL)$/.test(tag)&&/^FL\d{2,3}$/.test(v)))add(fields[tag],amount(tag,v));
  }
  for(const m of body.matchAll(/(?:^|[\s/,])([A-Z]{4})(?=$|[\s/,])/g))if(airports.has(m[1])&&!rows.some(([,v])=>v===airports.get(m[1])))add('机场',airports.get(m[1]));
  return rows;
}

export function acarsTools(){
  const make=(tag,title='')=>{const el=document.createElement(tag);el.textContent=title;return el};
  const root=make('section'),input=make('textarea'),examples=make('div'),results=make('dl');
  root.className='acars-tools';
  input.rows=3;input.maxLength=2048;input.spellcheck=false;
  input.placeholder='输入 ZSPD、FOB、FL350 或粘贴一条报文';
  input.setAttribute('aria-label','机场、字段或 ACARS 报文');
  results.setAttribute('aria-live','polite');
  function show(){
    results.replaceChildren();
    const rows=interpret(input.value);
    for(const [name,value] of rows)results.append(make('dt',name),make('dd',value));
    if(!rows.length&&input.value.trim())results.append(make('dd','未识别，请核对标签和正文。'));
  }
  for(const [label,text] of [['通播请求','2.B-221N B97 M63AO37225/ZHEC.TI2/040ZHECA5196'],
    ['顺丰位置报','2.B-220R 175 M01AO36863POS291842/N 30.603/E115.077/16520/A4084'],['位置报 16','2.B12345 161 M70AEU2773101438,22605,1110,   7.4,N 30.402 E115.368'],['位置报 17','2.B12345 176 M11AO30157POS290724/N 30.532/E115.117/98800/A5064'],
    ['航班位置报','2VN-A663 801 M01AVJ50183N01 POSRPT 5018/29 VVTS/ZBAD VN-A663  /POS N304804E1135743/ALT +33081/MCH 768/FOB 07310/ETA 1651'],
    ['东航位置报','11 POS CAS 270,LAT N 31.413,LON E120.016,ALT 35000,FOB 015839,UTC 235901,PD -125.0,WD -105,WS 075,TAT -36'],
    ['南航位置报','18 POX,CSN1234 ,30DEC26,015609,ZGGG,RCTP,N023.68,E0119.88,290, 156,702, 33.2,-104.3,049,-27.1,062209, 32800,'],
    ['位置报含风温','17 172436,32800,2105, 12500,N 30.532,E 115.117,29DEC26,27450, 32,- 45'],
    ['起降','Q1 ZBAA15001525170517150000ZSPD'],['位置','20 POSN31235E121405,,083010,350,ABCD,084010'],
    ['气象','METAR ZSPD 291600Z 03005G09MPS 5000 -RA SCT020 08/04 Q1018 NOSIG'],
    ['公制换算','H1 ALT 33081FT/FOB 16520LB/GS 432KT/VS -1000FPM/FF 2200KG/H'],
    ['航班','CA1234 DEP ZBAA DEST ZSPD ETA 0830Z FL350 GS 432KT FOB 5100KG'],['清空','']]){
    const button=make('button',label);
    button.type='button';button.onclick=()=>{input.value=text;show()};
    examples.append(button);
  }
  input.oninput=show;
  root.append(make('h3','报文译读与查码'),make('p','本地解析，支持 '+airportCount+' 个机场。可输入标签和正文，或按手台 RAW 页每行 20 字符粘贴。'),input,examples,results,
    make('p','高度用米，油量和重量用吨，速度用千米/小时，升降率用米/秒。单位未确定时保留原值。航司自定义格式、单位和时区请对照原文。航班代码不一定代表实际承运人。'));
  return root;
}
