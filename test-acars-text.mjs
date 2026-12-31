import assert from 'node:assert/strict';
import {interpret,labels,airportCount} from './docs/acars.mjs';
import db from './docs/airports.mjs';
function check(input,...values){
  const rows=interpret(input).flat().join(' ');
  for(const value of values)assert(rows.includes(value),input+' -> '+rows+' lacks '+value);
}
assert.equal(airportCount,285);
for(const row of db.split('\n')){
  const [icao,iata,name]=row.split(' ');
  check(icao,iata,name);
  check(iata,icao,name);
}
for(const [key,label] of Object.entries(labels))check(key,label);
check('Q1 ZBAA15001525170517150000ZSPD','北京首都','上海浦东','23:00','23:25','次日 01:05','次日 01:15');
check('QP ZUTFZBAD1620','成都天府','北京大兴','次日 00:20');
check('QQ ZSSSZGGG0000','起飞','08:00');
check('Q2 ZGSZ0515','深圳宝安','预计到达','13:15');
check('17 ETA 2359,ZBAA,ZSPD','次日 07:59','上海浦东');
assert.equal(interpret('17 ETA 2359,ZBAA,ZSPD').filter(([tag])=>tag==='预计到达').length,1);
check('20 POSN31235E121405,,083010,350,ABCD,084010','北纬31.39167°','东经121.67500°','16:30:10','10668 米','ABCD','16:40:10');
check('H1 #DFB/ETA 08:30Z/FOB 1000 LB/ALT 35000FT/GS 432KT/WD 285/TAT -26C/MACH .78',
  '#DFB','16:30','0.454 吨（原值 1000 磅）','10668 米','800.1 千米/小时','285°','-26 摄氏度','0.78');
check('H1 /POS N31.123 E121.133/WIND 270/45KT','北纬31.123°','270°','45 节');
check('METAR ZSPD 291600Z 03005G09MPS 5000 -RA SCT020 M08/M14 Q1018 NOSIG',
  '上海浦东','次日 00:00','18 千米/小时','阵风','5000 米','小雨','2000 英尺','-8 °C / -14 °C','1018 百帕','无显著变化');
check('2.B12345 H11 M01ACA1234GATE A12 ETA 0830Z','下行','B12345','CA1234','中国国际航空','M01A','登机口','A12','北京 16:30');
check('2.B12345\x15Q0A\x02HELLO\x17','上行','链路测试','还有后续块');
check('FOB 3000/ETA 1630','原报未注明单位','未标时区');
check('SA','沙','链路状态');
assert.deepEqual(interpret('IN THE AIR ON TIME'),[]);
assert(!JSON.stringify(interpret('GS432')).includes('天津航空'));
for(const bad of ['Q1 ZBAD','ETA 9999Z','Q2 ZGGG2361','20 POSN99999E181010,,123456,350']){
  assert(!JSON.stringify(interpret(bad)).includes('UTC '));
}
const slash='POS290724/N 30.532/E115.117/98800/A5064';
const report16='101438,22605,1110,   7.4,N 30.402 E115.368';
const eu='2.B12345 161 M70AEU2773'+report16;
for(const sample of [eu,eu.match(/.{1,20}/g).join('\n'),eu.replace(' 161 ','\x15161\x02')+'\x03']){
  check(sample,'成都航空','EU2773','M70A','18:14:38','北纬30.402°','东经115.368°','6890 米（原值 22605 英尺）','19:10','7.4（原报未注明单位）');
}
check(report16,'18:14:38','东经115.368°');
check('16 164020,30000,2305, 42,S 15.400,W 050.678','次日 00:40:20','南纬15.400°','西经050.678°','次日 07:05');
check('16 EU2773/29DEC26 10:14:38,22605,1110, 7.4,N 30.402 E115.368','29DEC26','EU2773','18:14:38');
check('16 101438,22605,1110,7410,N3024.12 E11522.08','北纬30.40200°','东经115.36800°','第 4 项原值');
check('16 1014,22605,7410,N 302400,E1152136','北纬30.40000°','东经115.36000°','18:14');
check('16 /N 30.402/E115.368/22605/2912/1014/07400/1110/','12 月 29 日','18:14','19:10','07400');
check('16 N 30.402/E115.368','北纬30.402°','东经115.368°');
check('16 N 30.402,E115.368,22605,1, 30','6890 米','1, 30');
check('16 TEST1,N 30.402,E115.368,22605,0100,1110,090\\TS101438,291226','TEST1','18:14:38','19:10','291226');
check('16 POSA1N30402E115368,ABCD,101438,226,EFGH,103500,,01,02,03,04','30.402°','115.368°','EFGH','22600 英尺');
check('16 (2ABCDN30240E115216ZBAAZSPD-/A(Z','30.40000°','115.36000°','北京首都','上海浦东');
check('16 POS02 EU2773/30291014ZBAAZSPD\r\nN30240E115216,22605,101438,+12,-20,36,125,1110,-500,182,0.730,-27,7.4',
  '30.40000°','115.36000°','北京首都','上海浦东','19:10','-500 英尺/分','0.73','-27 摄氏度');
check('16 292773/AUTPOS/LLD N302400 E1152136\r\n/ALT 22605/SAT -035/WND 189040/TAT -012/TAS 450/CRZ 734/FOB 007400/DAT 261229/TIM 101438',
  '30.40000°','115.36000°','18:14:38','-35 摄氏度','189°','40 节','0.734','2026 年 12 月 29 日','007400（原报未注明单位）');
check('16 /P1 1014,N 30.402,E115.368, 22605,74/P2 1016,N 30.422,E115.380, 23700,73',
  'P1 位置','P2 位置','18:14','18:16','22605 英尺','23700 英尺','30.422°');
assert(!JSON.stringify(interpret('16 EU2773/31FEB26 10:14:38,22605,1110, 7.4,N 30.402 E115.368')).includes('22605 英尺'));
for(const input of [eu+'\x17',eu.replace('161 ','16A '),eu.replace('101438','241438'),eu.replace('30.402','95.402'),
  eu.replace('115.368','181.368'),eu.replace('115.368','115.'),eu.replace('161 ','201 '),
  '16 101438,22605,1110,7410,N3074.12 E11522.08','16 1014,22605,7410,N 302460,E1152136']){
  assert(!interpret(input).some(([k,v])=>v.includes('22605 英尺')||k.includes('推定')),input);
}
const origin='2.B12345\x15176\x02M11AO30157';
for(const s of [origin+slash+'\x03',origin+slash,(origin+slash).match(/.{1,20}/g).join('\n')]){
  check(s,'顺丰航空','余油（推定）','44.815 吨（原值 98800 磅）','高度（推定）','1543.5 米（原值 5064 英尺）','98800/A5064');
}
check('17 '+slash,'缺少航班号','RAW');
check(origin+slash+'/M 734','马赫数（推定）','0.734');
for(const bad of [slash,'17 '+slash,origin+slash+'\x17',origin.replace('176','17A')+slash,
  origin.replace('176','206')+slash,origin.replace('O30157','CA1234')+slash,origin.replace('O30157','O3AB12')+slash,
  ...['292424','000724','310860'].map(t=>origin+slash.replace('290724',t)),
  ...['/N 91.222/E115.117','/N 30.532/E181.000','/N 30.532/N 10.500','/N 30.532,E115.117'].map(c=>origin+'POS290724'+c+'/98800/A5064'),
  ...['KG','/','/M 7','/BAD'].map(t=>origin+slash+t)]){
  assert(!JSON.stringify(interpret(bad)).includes('（推定）'),bad);
}
const csv='17 172436,32800,2105, 12500,N 30.532,E 115.117,29DEC26,27450, 32,- 45';
check(csv,'2026 年 12 月 29 日','次日 01:24:36','UTC 17:24:36','北纬30.532°','东经115.117°','9997.4 米（原值 32800 英尺）',
  '预计到达','次日 05:05','第 4 项原值 12500','274.5°','59.3 千米/小时（原值 32 节）','静温 -45 摄氏度');
check(csv.replace('29DEC26','29FEB24'),'2024 年 2 月 29 日');
check(csv.replace('27450','270'),'风向风速原值','270 / 32');
check(csv.replace('2105','2500'),'时间原值');
for(const invalid of [csv+'\x17',csv.replace('17 ','20 '),csv.replace('29DEC26','29FEB26'),
    csv.replace('172436','240001'),csv.replace('115.117','185.117'),csv.slice(0,-4)]){
  assert(!JSON.stringify(interpret(invalid)).includes('32800 英尺'),invalid);
}
check('ALT FL320/SAT -40 F/FF 1000 LB/H/FF 2200KG/HR/QNH 29.92 INHG/GS 100 KM/H/WS 30 M/S/HDG 999/VS -1000 FPM',
  '32000 英尺','9753.6 米','-40 摄氏度','0.454 吨/小时（原值 1000 磅/小时）','2.200 吨/小时（原值 2200 千克/小时）','1013.2 百帕','100 千米/小时',
  '108 千米/小时','角度超出范围','-5.1 米/秒');
check('ALT 350/FOB 4500/GS 300/WD 070','350（原报未注明单位）','4500（原报未注明单位）','300（原报未注明单位）','70°');
check('WIND 270/50 KTS','270°','92.6 千米/小时（原值 50 节）');
for(const bad of ['ALT 320KM/H','FOB 100KT','HDG 150LB','VS 1200KG','FF 4000FT','SAT 30M']){
  check(bad,'单位与字段不匹配或未知');
  assert(!JSON.stringify(interpret(bad)).includes('≈'));
}
for(const input of [slash,'17 '+slash,'H1 #DFB'+slash,'2.B12345 176 M11ACA1234'+slash,
          ('2.B12345 176 M11ACA1234'+slash).match(/.{1,20}/g).join('\n')]){
  check(input,'位置报告','北京 15:24','UTC 07:24','北纬30.532°','东经115.117°','98800/A5064');
  assert(!interpret(input).some(([name,v])=>name==='位置'&&v==='290724'));
}
check('17 POS312359/S 08.125/W 003.044','次日 07:59','南纬08.125°','西经003.044°');
check('17 POS041216/N  3.234/E102.727/46240/A26846/M 734','20:16','东经102.727°','46240/A26846/M 734');
check('17 POS 010000,N 0.000,E 000.000','北京 08:00','北纬0.000°');
check('17 POS292495/N 30.532/E115.117','无效','北纬30.532°');
check('17 POS290724/N 91.532/E185.117','超出范围');
check('2.B00001G_ 5 S82AMU0001','通用应答','MU0001');
assert.deepEqual(interpret('POS290724'),[]);
check('2.B12345 176 M11AO30\n157POS290724/N 30.53\n2/E115.117/98800/A50\n64','O30157','顺丰航空','北京 15:24','北纬30.532°','东经115.117°');
check('17 POS290724/N 30.532/E115.','北纬30.532°','北京 15:24','未识别原值','E115.');
check('17 POS290724/S 08.127/W003.102/FOB 3100KG','南纬08.127°','西经003.102°','3.100 吨（原值 3100 千克）');
assert(!JSON.stringify(interpret('17 ETA 0830Z')).includes('位置报告'));
assert(!JSON.stringify(interpret('17 POS290724/N 30.532/E115.')).includes('东经'));

const f80='3N01 POSRPT 5018/29 VVTS/ZBAD VN-A663  /POS N304804E1135743/ALT +33081/MCH 768/FOB 07310/ETA 1651';
const raw80='2VN-A663 801 M01AVJ5018'+f80;
for(const msg of [raw80,raw80.match(/.{1,20}/g).join('\n'),raw80.replace(' 801 ','\x15801\x02')+'\x03']){
  check(msg,'VJ5018','越捷航空','位置报告','VN-A663','胡志明市新山一','北京大兴','29 日','3N01',
    '北纬30°48′04″','30.80111°','东经113°57′43″','113.96194°','10083.1 米（原值 33081 英尺）',
    'M 0.768','07310（原报未注明单位）','次日 00:51','UTC 16:51');
}
check(f80.match(/.{1,20}/g).join('\n'),'航班号 5018','需粘贴 RAW','07310');
assert(!JSON.stringify(interpret(f80)).includes('越捷航空'));
check(raw80.replace('VJ5018','VJ5001'),'航班号不一致','正文 5018');
for(const [kind,name] of Object.entries({INRANG:'进近',DEPDLY:'延误',OUTRP:'滑出',OFFRP:'起飞',ONRP:'落地',INRP:'滑入',SUMMRY:'汇总',FUELRP:'燃油'})){
  check(raw80.replace('POSRPT',kind),name,'北京大兴');
}
check(raw80.replace('N304804E1135743','S3048.0 W11357.0'),'南纬30.80000°','西经113.95000°');
check(raw80.replace('N304804E1135743','N30.801,E113.962'),'北纬30.801°','东经113.962°');
check(raw80.replace('N304804E1135743','N30801E113962'),'北纬30.801°','东经113.962°');
check(raw80.replace('1651','2460').replace('304804','306004'),'坐标原值','时刻原值');
check(raw80+'/TAS 440/GS 451/WND 230045/SAT -48/XABC XYZ','440 节','451 节','230°','45 节','-48 摄氏度','XABC XYZ');
check(raw80.replace('07310','7310KG'),'7.310 吨（原值 7310 千克）');
assert(!JSON.stringify(interpret(raw80+'\x17')).includes('马赫数'));

const zhec='2.B-221N B97 M63AO37225/ZHEC.TI2/040ZHECA5196';
const ehuPos='2.B-220R 175 M01AO36863POS291842/N 30.603/E115.077/16520/A4084';
for(const text of [zhec,zhec.match(/.{1,20}/g).join('\n'),zhec.replace(' B97 ','\x15B97\x02')+'\x03']){
  check(text,'B-221N','M63A','O37225','顺丰航空','进场通播请求','ZHEC / EHU','鄂州花湖','5196 · 通过','040 · 每行 40');
}
check(ehuPos.match(/.{1,20}/g).join('\n'),'B-220R','O36863','顺丰航空','次日 02:42','29 日 UTC','北纬30.603°','东经115.077°','16520 磅','7.493 吨（原值 16520 磅）','4084 英尺','1244.8 米');
check('B9 TI2/024MCI AA09B','进场通播请求','机场 MCI','A09B · 通过');
check('/SPLATYA.TI2/040ZBAAD','离场通播请求','北京首都','未确认');
check('/ZHEC.TI2/040ZHECA5197','不符','计算值 5196');
check('/ABC.TI2/024ZBADZ','类型原值 Z','北京大兴');
check('/XYZ.TI2/000VHHHE','航路通播请求','未指定行宽');
check('A9 /ZHEC.TI2/ZHEC ARR ATIS G 1843Z RWY 01L WIND 090/06KT QNH 1022HPA T23 DP18',
      '通播机场','通播代号 G','次日 02:43','跑道 01L','风向 90°','6 节','1022 百帕','23 摄氏度','18 摄氏度');
for(const bad of [zhec+'\x17',zhec.replace('B97','B9A'),zhec.replace('040','X40'),zhec.slice(0,-5)]){
  assert(!JSON.stringify(interpret(bad)).includes('进场通播请求'),bad);
}

check('H1 FOB 1300 L/FUEL 270GAL','1300 升','270 加仑','未给出燃油密度');
check('FUEL 15.6MT/FOB 0KG/FF 1000 KGS/H/FF 1000LBS/HR/GW 145000KG/TOW 70000LBS',
  '15.6 吨','0.000 吨','1.000 吨/小时','0.454 吨/小时','145.000 吨','31.751 吨');
check('FOB 7500.5KG/FOB 5000 LBS/FOD 250KG/ZFW 61000KG/LW 55000KG', '7.501 吨', '2.268 吨','0.250 吨','61.000 吨','55.000 吨');
check('ALT -500FT/FALT 1000M/TA 10KM/TL FL350/GS 490 KTS/VS 3 M/S/VS -500 FT/MIN',
  '-152.4 米','1000 米','10000 米','10668 米','907.5 千米/小时','3 米/秒','-2.5 米/秒');
check(raw80.replace('07310','5000LBS')+'/GS 150KM/H/TAS 220KT','2.268 吨','150 千米/小时','407.4 千米/小时');
for(const f of ['FOB 7310','FOB 20L','FOB 500GAL','FUEL 150FT','FOB 100KTS',raw80,eu]){
  assert(!JSON.stringify(interpret(f)).includes(' 吨'),f);
}
check('11 POS CAS 270,LAT N 31.413,LON E120.016,ALT 35000,FOB 015839,UTC 235901,PD -125.0,WD -105,WS 075,TAT -36','北纬31.413','东经120.016','10668 米','255°','07:59:01','015839（原报未注明单位）');
check('14 PRESENT POSITION REPORT\r\nDMY 301226,UTC 055933,LAT N30.567,LON E104.125,CAS 273,WD -102,WS 108,ALT 350,FOB 15000,ETA 0700','2026-12-30','10668 米','13:59:33','15:00');
check('18 POX,CSN1234 ,30DEC26,015609,ZGGG,RCTP,N023.68,E0119.88,290, 156,702, 33.2,-104.3,049,-27.1,062209, 32800,','CSN1234','北纬23.68','东经119.88','8839.2 米','0.702','14:22:09');
check('41 RKSI/VVDN/30DEC26/----/27053/ 44/- 49/1323/1511/N 21.570/E119.281/38002/45400/','风向 270.53','11583 米','21:23','23:11');
check('32 APR,V03,CX 123 20261230 1,VHHH,ZSPD,N030.028,E119.507,34001, 545','北纬30.04667°','东经119.84500°','10363.5 米','上海浦东');
check('32 APR,V04,CX 123 20261230 1,0+30.841,+114.784,370,009500','北纬30.841','11277.6 米','2026-12-30');
check('12 OFF,V02,CX 123 20261230 1,VHHH,ZSPD,2044,2104,2311, 1175','04:44','05:04','07:11');
check('H1 #M1BPOSN31235E121405,ABCDE,083010,350,EFG,084010,HIJ,N42,19689,40,544,450K,250K','北纬31.39167','东经121.67500','1.814 吨','196°','1007.5 千米/小时','833.4 千米/小时','463 千米/小时');
check('H1 *POS12300830N3123E1214035000ABCDEFGHIJKLMNO','31.38333°','121.66667°','10668 米');
for(const bad of ['20 POSN31235E121805,,083010,350,ABCD,084010','20 POSN31235E121405,,236060,350','H1 POSN90001E121405,,083010,350,ABCD']){
  assert(!interpret(bad).some(([k])=>k==='位置报告'||k==='纬度'),bad);
}
check('21 POSN 31.511E121.433, 98,110800,23961,25820, 65,-23,114212,ZSPD','东经121.433','258.2°','120.4 千米/小时','上海浦东');
check('22 N 311024E1210010,-------,194936,30418, ,      , ,M 42,27335  42, 107,','北纬31.17333','东经121.00278','-42 摄氏度','273.35°','107°');
check('12 POSN 311024E1210010,-------,1244,1446,,-  4,23249  12,FOB   73,ETA 1303,ZBAA,ZSPD,','北纬31.17333','4407.4 米','21:03','北京首都');
check('27 POS01CSN1234/02160818ZGGGZBAA FUEL 153 TEMP -37 WDIR 21038 WSPD 050 LATN 29.630 LONE113.221 ETA0912 TUR ALT 33003','CSN1234','广州白云','16:18','17:12','210.38°','-37 摄氏度','北纬29.630');

const mu='2.B-6012 110 M73AMU9196POS  CAS 253,LAT N 31.175,LON E112.603,ALT 35074,FOB 14000,UTC 071630,PD ----.--,WD 259,WS  164,TAT - 18';
const coords11=['北纬31.175°','东经112.603°'];
const east11=[...coords11,'10690.6 米','468.6 千米/小时','303.7 千米/小时','259°','-18 摄氏度','北京 15:16:30','无数据','14000（原报未注明单位）'];
check(mu,'MU9196','M73A','B-6012','中国东方航空',...east11);
for(const flight of ['MU9196','CA1234','CZ0921','3U5036','NH0421','ZZ2104']){
  for(const gap of [' ', '  ', '\r\n', '\t','   ']){
    const body=mu.slice(23).replace(/ +/g,gap);
    for(const sample of ['11 '+body,'11\n'+body,'2.B-6012\x15110\x02M73A'+flight+body+'\x03']){
      check(sample,...east11);
      const rows=interpret(sample);
      for(const field of ['纬度','经度','报告时刻','高度','风速','总温','校正空速'])
        assert.equal(rows.filter(([k])=>k===field).length,1,field+' '+JSON.stringify(rows));
    }
  }
}
check(mu.match(/.{1,20}/g).join('\n'),...east11);
check(mu.slice(23),...east11);
check('H1 LAT N 31.175/LONG E 112.603',...coords11);
check('B5 LAT:31.175N, LON=112.603E',...coords11);
check('5Z LAT=+31.175; LONG=+112.603',...coords11);
check('ZZ LAT N 31.175 LON E 112.603 TAT - 18C',...coords11,'-18 摄氏度');
check('H1 LAT S 3110.500 / LON W11236.180','南纬31.17500°','西经112.60300°');
check('H1 LAT N 90.000 LON W 180.000','北纬90.000°','西经180.000°');
check('14 PRESENT   POSITION\nREPORT UTC 055933,LAT N 31.175,LONG E112.603,ALT 350',...coords11,'10668 米');
check(mu.replace('UTC 071630','UTC ----').replace('WD 259','XQ ABC'),...coords11,'10690.6 米','XQ ABC','UTC 原值');
check(mu.replace('FOB 14000','FOB 14000 LB'),...coords11,'6.350 吨');
check('11 POS CAS 230, LAT N 31.175, LON E112.603, ALT 3000 M, UTC 10:03:51, TAT - 01 C',...coords11,'3000 米','18:03:51');
check('11 POS CAS 250,LAT N 91.175,LON E112.603,ALT 35074','LAT 原值','东经112.603°','10690.6 米');
check('11 POS CAS 250,LAT N 31.175,LON E112.603,UTC 072030,LAT S 10.200',...coords11,'南纬10.200°');
check('11 POS CAS 250,LAT N 31.175,LON E112.603,ALT 35074,UTC 071630\x17',...coords11,'分块');
check('20 POS  N 31235 E 121405,,083010,350,ABCD,084010','北纬31.39167°','东经121.67500°');
for(const invalid of ['H1 LAT E 31.175/LON N112.603','H1 LAT N 91.175/LON E180.001',
    'H1 LAT N3160.99/LON E11260.000','H1 LAT N 31.17.5 LON E112.603.X',
    'H1 LAT N 12345 LON E112603', 'H1 #DFB-14221231260723030668264-19-01260722\x17']){
  assert(!interpret(invalid).some(([k,v])=>/北纬|南纬|东经|西经/.test(v)),invalid);
}
check('2.B12345 H10 D01AMU2087#DFB-14221231260723030668264-19-01260722\x17','MU2087','飞行数据采集系统','分块','定长参数串');
check('ZZ LAT 31.175/LON 112.603','31.175°（方向未标）','112.603°（方向未标）');
check('11 POS CAS 260,LAT N31.175,LON E112.603,ALT FL350,UTC 001234','10668 米','08:12:34');
check('H1 LAT S31.175 LON W112.603','南纬31.175°','西经112.603°');
check('H1 LAT 31175 LON 112603','LAT 原值','31175','LON 原值','112603');
console.log(airportCount,'airports,',Object.keys(labels).length,'labels, ACARS operational, position, weather and fallback checks passed');
