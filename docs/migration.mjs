// Reuse logical slot numbers, never execute or copy another ABI's code.
export function migrationPlan(records,slots,catalog,available){
  const taken=new Set(slots.flatMap((s,i)=>s?[i]:[]));
  const names=new Set(slots.filter(Boolean).map(s=>s.name));
  const rows=[];
  for(const [source,record] of records.entries()){
    if(!record)continue;
    const app=catalog.find(a=>a.title===record.name);
    const row={source,app,title:record.name,index:-1,reason:''};
    if(!app)row.reason='没有对应版本';
    else if(names.has(app.title))row.reason='已安装或重复';
    else names.add(app.title);
    rows.push(row);
  }
  // Reserve exact matches first so a displaced app cannot take another's slot.
  function assign(row,i){
    if(i<0 || taken.has(i) || !available(i,row.app.bytes>3584))return false;
    row.index=i;
    taken.add(i);
    return true;
  }
  for(const row of rows)if(!row.reason)assign(row,row.source);
  for(const row of rows.filter(r=>!r.reason && r.index<0).sort((a,b)=>b.app.bytes-a.app.bytes)){
    if(!slots.some((_,i)=>assign(row,i)))row.reason='没有可用槽';
  }
  return rows;
}
