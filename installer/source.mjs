// SPDX-License-Identifier: MIT
import {chooseRelease} from './distribution.mjs?v=sync115';

const tab=window.parent===window?new URLSearchParams(location.search).get('tab'):window.parent.workbenchInstaller?.tab();
if(['slots','fw','updates'].includes(tab))document.body.dataset.tab=tab;
if(tab==='fw' && new URLSearchParams(location.search).get('edition')==='workbench')
  document.getElementById('fw-version').value='mainWorkbench';
const bar=document.createElement('div');
bar.className='release-bar';
const status=document.createElement('span'),refresh=document.createElement('button');
status.id='release-source';
status.setAttribute('role','status');
refresh.textContent='同步资源';
refresh.type='button';
refresh.id='release-refresh';
refresh.disabled=true;
bar.append(status,refresh);
document.querySelector('main').prepend(bar);
const show=text=>status.textContent=text;
show('正在检查固件和应用…');
const {set,source,index,error}=await chooseRelease(show);
export const {profiles,release}=set;
export const history49=set.catalogs['./'],latest53=set.catalogs['./8.01.53/'];
const label=source+' · 资源包 '+index.revision;
show(label+(error?' · 未能同步':''));
bar.dataset.source=source;
bar.dataset.sha=index.sha;
bar.title=error?.message||'k10.mm.md';
const urls=new Map();
function fileUrl(sha,type){
  if(!urls.has(sha))urls.set(sha,URL.createObjectURL(new Blob([set.data.get(sha)],{type})));
  return urls.get(sha);
}
export function previewUrl(path){
  const sha=set.previews?.[path.split('?')[0]];
  return sha?fileUrl(sha,path.includes('.gif')?'image/gif':'image/png'):path;
}
export function pluginUrl(app,path){
  return set.data?fileUrl(app.sha,'application/octet-stream'):path;
}
export async function readFile(key,path){
  if(set.data){
    const file=set.data.get(key);
    if(!file)throw Error('当前资源包缺少所选文件，请重新同步。');
    return file.slice();
  }
  const response=await fetch(path,{signal:AbortSignal.timeout(20000)});
  if(!response.ok)throw Error('读取内置文件失败。');
  return new Uint8Array(await response.arrayBuffer());
}

// A loaded set remains pinned for the whole USB session and all dialogs.
// Reloading only the installer leaves an unrelated radio session alone.
export function enableRefresh(locked){
  const update=()=>{
    const off=!!locked() || !!document.querySelector('dialog[open]');
    if(refresh.disabled!==off)refresh.disabled=off;
  };
  new MutationObserver(update).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open','disabled']});
  refresh.onclick=()=>{
    if(locked()||document.querySelector('dialog[open]'))return;
    try{sessionStorage.setItem('installer-target',document.getElementById('fw-version').value);}catch{}
    refresh.disabled=true;
    show('正在检查固件和应用…');
    if(window.parent===window && location.hostname==='appassets.androidplatform.net'){
      window.K10Installer.action('syncResources');
      return;
    }
    if(window.parent!==window)window.parent.workbenchInstaller?.action('reloading');
    location.reload();
  };
  update();
}
