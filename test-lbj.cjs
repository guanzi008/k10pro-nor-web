const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:375,height:810}});
  page.setDefaultTimeout(10000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  let requests=0;
  page.on('request',r=>{if(r.url().includes('search.12306.cn'))requests++;});
  await page.goto((process.argv[2]||'http://127.0.0.1:19373/')+'#lbj-rx');
  await page.waitForSelector('.lbj-tools');
  const byName=name=>page.getByRole('button',{name,exact:true});
  assert.equal(await page.locator('.bp-tabs button').count(),14);
  for(const label of ['机车线路','列车位置','广播时间','距离方位','原始编号','未配对']){
    await byName(label).click();
    await page.locator('.bp-preview img').evaluate(async img=>{await img.decode();if(img.naturalWidth!==128)throw Error('LCD');});
  }
  const labels=page.locator('.lbj-tools output');
  await page.getByLabel('机车代码和编号').fill('2420-0051');
  await byName('查配属').click();
  await page.waitForFunction(()=>document.querySelector('.lbj-tools output').textContent.includes('北京机务段'));
  assert.match(await labels.first().textContent(),/HXD3D-0051/);
  await page.getByLabel('乘车日期').fill('2026-12-19');
  await page.getByLabel('查询车次').fill('g0001');
  assert.equal(requests,0);
  await byName('查始发终到').click();
  await page.waitForFunction(()=>document.querySelectorAll('.lbj-tools output')[2].textContent.length>7);
  assert.equal(await labels.last().textContent(),'北京南 → 上海虹桥');
  await page.getByLabel('乘车日期').fill('2020-01-01');
  await byName('查始发终到').click();
  await page.waitForFunction(()=>document.querySelectorAll('.lbj-tools output')[2].textContent.includes('没有该日'));
  assert.equal(requests,0);
  assert(await page.locator('#modal').evaluate(m=>m.scrollWidth<=m.clientWidth));
  assert.deepEqual(errors,[]);
  console.log('LBJ mobile preview, depot lookup, local GTFS lookup and exact-date filtering OK');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
