// SPDX-License-Identifier: MIT
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {createServer} from 'node:http';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
const {chromium}=await import(process.env.K10_PLAYWRIGHT?pathToFileURL(process.env.K10_PLAYWRIGHT):'playwright');
const index=JSON.parse(await readFile('docs/distribution.json'));
const raw=await readFile('docs/distribution/'+index.sha+'.json');
const bundle=JSON.parse(raw);
const sha=value=>createHash('sha256').update(value).digest('hex');
assert.equal(sha(raw),index.sha);
assert.equal(raw.length,index.bytes);
const browser=await chromium.launch({args:['--no-sandbox']});
try{
 for(const target of ['../companion/android/app/src/main/assets/installer','../workbench-web/docs/installer']){
  const root=resolve(target);const site=target.includes('workbench-web')?resolve(root,'..'):root;
  const {verifyBundle}=await import(pathToFileURL(resolve(root,'distribution.mjs')));
  await verifyBundle(index,raw);
  const change=(adjust)=>{
    const copy=structuredClone(bundle);
    adjust(copy);
    const bytes=Buffer.from(JSON.stringify(copy));
    return [{...index,revision:index.revision+1,sha:sha(bytes),bytes:bytes.length},bytes];
  };
  for(const mutation of [
    b=>b.files[b.release.mainWorkbench.cps]='AA==',
    b=>b.catalogs['./']=b.catalogs['./8.01.53/'],
    b=>b.catalogs['./'][0].id='../evil',
    b=>b.profiles.main49.protocol=15,
    b=>b.profiles.mainWorkbench.control.bytes=4096,
    b=>delete b.files[b.profiles.mainWorkbench.aprsText.asset],
    b=>delete b.files[b.profiles.main.flight.asset],
    b=>delete b.files[b.profiles.main.detail.asset],
    b=>b.profiles.mainWorkbench.detail.bytes=4096,
    b=>b.profiles.mainWorkbench.flight.bytes=4096,
    b=>b.release.mainWorkbench.sha=b.release.main.sha,
  ])await assert.rejects(verifyBundle(...change(mutation)));
  const server=createServer(async(req,res)=>{
    const path=resolve(site,'.'+new URL(req.url,'http://localhost').pathname);
    try{
      if(!path.startsWith(site+'/'))throw Error();
      const data=await readFile(path);
      res.writeHead(200,{'content-type':({mjs:'application/javascript',html:'text/html',css:'text/css',png:'image/png',svg:'image/svg+xml'})[path.split('.').pop()]||'application/octet-stream'});
      res.end(data);
    }catch{res.writeHead(404);res.end();}
  });
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  try{
    const page=await browser.newPage({viewport:{width:320,height:670}});
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    page.setDefaultTimeout(9500);
    await page.addInitScript(()=>{
      const host={tab:()=>document.body.dataset.tab||'fw',canOpen:()=>true,version:()=> 'test',link(){},busy(){},action(){},log(){}};
      window.K10Installer=window.workbenchInstaller=host;
    });
    let offline=true,broken=false,hits=0,rev=index,payload=raw;
    await page.route('https://k10.mm.md/**',async route=>{
      if(offline)return route.abort();
      const path=new URL(route.request().url()).pathname;
      const isIndex=path==='/distribution.json';
      if(!isIndex){assert.equal(path,'/distribution/'+rev.sha+'.json');hits++;}
      return route.fulfill({headers:{'access-control-allow-origin':'*'},contentType:'application/json',
        body:isIndex?JSON.stringify(rev):broken?payload.subarray(0,-1):payload});
    });
    const url='http://127.0.0.1:'+server.address().port+(site===root?'':'/installer')+'/index.html?edition=workbench&tab=fw';
    const load=async (label,manual=false)=>{
      if(manual){
        await Promise.all([page.waitForEvent('load'),page.click('#release-refresh')]);
      }else await page.goto(url);
      await page.waitForFunction(()=>typeof window.showTab==='function');
      await page.evaluate(()=>window.showTab('fw'));
      const bar=await page.textContent('#release-source');
      assert.ok(bar.startsWith(label),label+' '+bar);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      await page.click('#fw-main');
      await page.waitForFunction(()=>document.getElementById('fw-state').textContent.includes('校验通过'));
      assert(await page.isDisabled('#release-refresh'));
      await page.click('#fw-close');
      await page.evaluate(()=>window.showTab('slots'));
      await page.waitForSelector('#cards .card');
    };
    await load('内置');
    offline=false;
    await load('在线');
    assert.equal(hits,1);
    await load('在线',true);
    assert.equal(hits,1);
    [rev,payload]=change(b=>{b.catalogs['./8.01.53/'][0].name='新版本应用';});
    broken=true;
    await load('缓存');
    assert(!(await page.textContent('#cards')).includes('新版本应用'));
    broken=false;
    await load('在线');
    assert((await page.textContent('#cards')).includes('新版本应用'));
    offline=true;
    await load('缓存');
    assert((await page.textContent('#cards')).includes('新版本应用'));
    await page.evaluate(()=>window.showTab('fw'));
    await page.selectOption('#fw-version','main49');
    await page.evaluate(()=>window.showTab('slots'));
    assert(!(await page.textContent('#cards')).includes('新版本应用'));
    assert.equal(await page.locator('#cards .card').count(),bundle.catalogs['./'].length);
    assert.deepEqual(errors,[]);
    await page.close();
    console.log(target,'OK: integrity, offline, cache, manual refresh, atomic update, interrupted download, 49/53 selection');
  }finally{server.close();}
 }
}finally{await browser.close();}
