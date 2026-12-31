// Local catalog and download verification. No physical serial port is opened.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {readFileSync}=require('node:fs');
const {createHash}=require('node:crypto');
(async()=>{
 const root=process.argv[2]||'http://127.0.0.1:18751/';
 const browser=await chromium.launch({args:['--no-sandbox']});
 try{
  for(const width of [320,412,1280]){
   const page=await browser.newPage({viewport:{width,height:840}});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.setDefaultTimeout(12000);
   await page.goto(root+'#acarsrx');
   await page.waitForSelector('#modal[open]');
   assert.match(await page.innerText('#heading'),/ACARS 航空报文/);
   await page.click('.acars-keys summary');
   assert.match(await page.innerText('.acars-keys'),/按 4 不跳页/);
   assert.match(await page.innerText('.acars-keys'),/再按 0 才清空/);
   assert.doesNotMatch(await page.innerText('#details'),/换频清空/);
   assert(await page.locator('#modal').evaluate(m=>m.scrollWidth<=m.clientWidth+1));
   const tool=page.locator('.acars-tools');
   await tool.locator('textarea').fill('2.B-6012 110 M73AMU9196POS  CAS 253,LAT N 31.175,LON E112.603,ALT 35074,FOB 14000,UTC 071630,PD ----.--,WD 259,WS  164,TAT - 18');
   for(const term of ['MU9196','北纬31.175°','东经112.603°','10690.6 米','468.6 千米/小时','303.7 千米/小时','-18 摄氏度','北京 15:16:30','无数据'])
     assert((await tool.innerText()).includes(term),term);
   assert(await page.locator('#modal').evaluate(m=>m.scrollWidth<=m.clientWidth+1));
   await tool.getByText('通播请求',{exact:true}).click();
   for(const term of ['O37225','鄂州花湖','进场通播请求','5196 · 通过'])assert((await tool.innerText()).includes(term));
   await tool.getByText('顺丰位置报',{exact:true}).click();
   for(const term of ['O36863','次日 02:42','1244.8 米','7.493 吨'])assert((await tool.innerText()).includes(term));
   await tool.getByText('航班位置报',{exact:true}).click();
   for(const phrase of ['VJ5018','越捷航空','胡志明市','北京大兴','30.80111°','113.96194°','次日 00:51','0.768'])
     assert((await tool.innerText()).includes(phrase),phrase);
   assert(await page.locator('#modal').evaluate(m=>m.scrollWidth<=m.clientWidth+1));
   await tool.getByText('位置报 16',{exact:true}).click();
   for(const phrase of ['EU2773','成都航空','18:14:38','北纬30.402°','东经115.368°','6890 米','19:10','7.4'])assert((await tool.innerText()).includes(phrase));
   assert(await page.locator('#modal').evaluate(m=>m.scrollWidth<=m.clientWidth+1));
   await tool.getByText('位置报 17',{exact:true}).click();
   for(const phrase of ['15:24','北纬30.532°','东经115.117°','98800/A5064','余油（推定）','44.815 吨','1543.5 米'])assert((await tool.innerText()).includes(phrase));
   assert(await page.locator('#modal').evaluate(m=>m.scrollWidth<=m.clientWidth+1));
   await tool.getByText('位置报含风温',{exact:true}).click();
   for(const phrase of ['274.5°','-45 摄氏度','次日 01:24:36'])assert((await tool.innerText()).includes(phrase));
   assert(await page.locator('#modal').evaluate(m=>m.scrollWidth<=m.clientWidth+1));
   await tool.getByText('起降',{exact:true}).click();
   assert.match(await tool.innerText(),/上海浦东/);
   assert.match(await tool.innerText(),/次日 01:05/);
   await tool.getByText('公制换算',{exact:true}).click();
   for(const term of ['10083.1 米','7.493 吨','800.1 千米/小时','-5.1 米/秒','2.200 吨/小时'])assert((await tool.innerText()).includes(term));
   assert(await page.locator('#modal').evaluate(m=>m.scrollWidth<=m.clientWidth+1));
   await tool.getByText('气象',{exact:true}).click();
   assert.match(await tool.innerText(),/1018 百帕/);
   await tool.locator('textarea').fill('ZBAD');
   assert.match(await tool.innerText(),/北京大兴/);
   await page.click('#modal .close');
   for(const [kind,version,abi] of [['main49','8.01.49',1],['main','8.01.53',2],['mainWorkbenchDirect','8.01.53',2]]){
    await page.selectOption('#fw-version',kind);
    await page.getByRole('button',{name:'接收',exact:true}).click();
    await page.fill('#search','acars');
    const cards=page.locator('#cards .card');
    assert.equal(await cards.count(),1);
    await cards.getByText('预览与用法').click();
    assert.match(await page.innerText('#heading'),new RegExp(version));
    const tabs=page.locator('.bp-tabs button');
    assert.equal(await tabs.count(),abi===1?19:41);
    for(const tab of await tabs.all()){
     await tab.click();
     await page.waitForFunction(()=>document.querySelector('#details img')?.naturalWidth===128);
     assert.equal(await page.locator('#details img').evaluate(i=>i.naturalHeight),64);
     assert(await page.locator('#modal').evaluate(m=>m.scrollWidth<=m.clientWidth+1));
    }
    const [download]=await Promise.all([page.waitForEvent('download'),page.click('#buttons .primary')]);
    const bytes=readFileSync(await download.path());
    assert.equal(bytes.readUInt16LE(4),abi);
    const folder=abi===1?'./docs/':'./docs/8.01.53/';
    const list=(await import(folder+'catalog.mjs')).default;
    const entry=list.find(a=>a.id==='acarsrx');
    assert.equal(bytes.length,entry.bytes);
    assert.equal(createHash('sha256').update(bytes).digest('hex'),entry.sha);
    assert.deepEqual(errors,[]);
   }
   console.log(width,'ACARS, 19/41 previews, 49/53 versioned downloads OK');
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
