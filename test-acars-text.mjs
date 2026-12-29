import assert from 'node:assert/strict';
import {interpret,labels,airportCount} from './docs/acars.mjs';
import db from './docs/airports.mjs';
function check(input,...values){
  const rows=interpret(input).flat().join(' ');
  for(const value of values)assert(rows.includes(value),input+' -> '+rows+' lacks '+value);
}
assert.equal(airportCount,270);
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
check('20 POSN31235E121805,,083010,350,ABCD,084010','北纬31.235°','东经121.805°','16:30:10','10668 米','ABCD','16:40:10');
check('H1 #DFB/ETA 08:30Z/FOB 1000 LB/ALT 35000FT/GS 432KT/WD 285/TAT -26C/MACH .78',
  '#DFB','16:30','453.6 千克','10668 米','800.1 千米/小时','285°','-26 摄氏度','0.78');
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
check('17 POS290724/S 08.127/W003.102/FOB 3100KG','南纬08.127°','西经003.102°','3100 千克');
assert(!JSON.stringify(interpret('17 ETA 0830Z')).includes('位置报告'));
assert(!JSON.stringify(interpret('17 POS290724/N 30.532/E115.')).includes('东经'));
console.log(airportCount,'airports,',Object.keys(labels).length,'labels, ACARS operational, position, weather and fallback checks passed');
