const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
(async()=>{
 const root=process.argv[2]||'https://guanzi008.github.io/k10pro-nor-web/';
 const browser=await chromium.launch({args:['--no-sandbox']});
 try {
   for(const width of [375,1280]){
     const page=await browser.newPage({viewport:{width,height:850}});
     const errors=[];
     page.on('pageerror',e=>errors.push(e.message));
     await page.goto(root);
     await page.fill('#search','奥维助手');
     assert.equal(await page.locator('.card').count(),1);
     const link=page.locator('.card .helper-download');
     await link.scrollIntoViewIfNeeded();
     assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
     const [download]=await Promise.all([page.waitForEvent('download'),link.click()]);
     const name=download.suggestedFilename();
     assert.match(name,/^K10-Ovital-[0-9.]+\.apk$/);
     const bytes=fs.readFileSync(await download.path());
     assert.deepEqual(bytes,fs.readFileSync(path.join(__dirname,'docs','downloads',name)));
     const hash=crypto.createHash('sha256').update(bytes).digest('hex');
     await page.locator('.card .more').first().click();
     await page.locator('#details .helper-row button').click();
     assert((await page.innerText('#details')).includes(hash));
     await page.keyboard.press('Escape');
     await page.goto(root.split('#')[0]+'#ovital-android');
     await page.reload();
     await page.waitForSelector('#modal[open] .helper-download');
     assert.equal(await page.locator('#buttons .helper-download').getAttribute('download'),name);
     assert(await page.locator('#modal').evaluate(el=>el.scrollWidth<=el.clientWidth));
     assert.deepEqual(errors,[]);
     console.log(width,name,hash);
     await page.close();
   }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
