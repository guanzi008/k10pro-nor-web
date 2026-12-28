// SPDX-License-Identifier: MIT
// Both installers start from their own local USB bridge. Wire the same
// data source into the generated pages, without downloading web code.
import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const here=dirname(fileURLToPath(import.meta.url));
const src=resolve(here,'../docs');
export async function prepare(output){
  const read=name=>readFile(resolve(output,name),'utf8');
  const save=(name,text)=>writeFile(resolve(output,name),text);
  const index=JSON.parse(await readFile(resolve(src,'distribution.json')));
  await save('distribution-version.mjs','export default '+JSON.stringify(index)+';\n');
  for(const name of ['source.mjs','distribution.mjs'])await copyFile(resolve(here,name),resolve(output,name));
  for(const name of ['app.mjs','boot.mjs','firmware.mjs','mobile.mjs','index.html']){
    const text=(await read(name)).replace(/((?:boot|firmware|release|client|mobile|app|device)\.mjs|mobile\.css)(?:\?v=[\w.-]+)?(?=['"])/g,'$1?v=sync106');
    await save(name,text);
  }
  const replace=(str,pattern,replacement)=>{
    const next=str.replace(pattern,()=>replacement);
    if(next===str)throw Error('Installer source has changed: '+pattern);
    return next;
  };
  let app=await read('app.mjs');
  app=replace(app,/import \{profiles\}.*\nimport history49 .*\nimport latest53 .*\n/,
    "import {profiles,history49,latest53,readFile,pluginUrl,previewUrl,enableRefresh} from './source.mjs?v=sync106';\n");
  app=replace(app,/return profile\.prefix\+'examples\/'.*;/,
    "return pluginUrl(app,profile.prefix+'examples/'+app.id+'.k10app?v='+app.sha);");
  app=replace(app,/  const response=await fetch\('\.\/resources\/[\s\S]*?const data=new Uint8Array\(await response.arrayBuffer\(\)\);/,
    "  const data=await readFile(asset,'./resources/'+asset+'.bin');");
  app=app.replace(/img.src=(.*lcd\/.*);/g,'img.src=previewUrl($1);');
  app=replace(app,"const query=new URLSearchParams(location.search);",
    "enableRefresh(()=>busy || !!transport || !!$('fw-main').disabled);\nconst query=new URLSearchParams(location.search);");
  app=replace(app,"render();\n\nif(location.hash==='#lcd')",
    "try{const target=sessionStorage.getItem('installer-target');sessionStorage.removeItem('installer-target');if(Object.hasOwn(versionHelp,target))selectTarget(target);}catch{}\nrender();\n\nif(location.hash==='#lcd')");
  await save('app.mjs',app);
  let fw=await read('firmware.mjs');
  fw=replace(fw,/import \{release\} from .*;/,"import {release,readFile} from './source.mjs?v=sync106';");
  fw=replace(fw,/        const response=await fetch\('\.\/firmware\/[\s\S]*?data=await response.arrayBuffer\(\);/,
    "        data=await readFile(release[kind].cps,'./firmware/'+release[kind].cps+'.bin');");
  fw=replace(fw,'await identify(new Uint8Array(data))','await identify(new Uint8Array(data),release)');
  fw=replace(fw,'      });\n      const extended=image.kind','      },release);\n      const extended=image.kind');
  await save('firmware.mjs',fw.replaceAll('内置固件','固件').replaceAll('在线固件','固件'));
  const css=await read('mobile.css');
  if(!css.includes('.release-bar'))await save('mobile.css',css+'\n.mobile .release-bar{display:flex;gap:10px;align-items:center;justify-content:space-between;max-width:700px;margin:0 auto 9px;color:var(--dim);font-size:13px}\n.mobile .release-bar button{flex:none;color:var(--blue);padding:6px 10px}\n');
}
