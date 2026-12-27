// Small dependency-free CSV reader for catalogue batch entry. It never writes state itself.
export function parseCsv(text){
  const s=String(text||'').replace(/^\uFEFF/,''),rows=[];let row=[],cell='',quoted=false;
  for(let i=0;i<s.length;i++){
    const c=s[i];
    if(quoted){if(c==='"'){if(s[i+1]==='"'){cell+='"';i++}else quoted=false}else cell+=c;continue}
    if(c==='"'){quoted=true;continue}
    if(c===','){row.push(cell);cell='';continue}
    if(c==='\r'||c==='\n'){if(c==='\r'&&s[i+1]==='\n')i++;row.push(cell);if(row.some(v=>v.trim()))rows.push(row);row=[];cell='';continue}
    cell+=c;
  }
  if(quoted)throw new Error('CSV 引号没有闭合');
  row.push(cell);if(row.some(v=>v.trim()))rows.push(row);return rows;
}
const ALIASES={
  no:['no','编号','摊位号','摊位编号','摊位号码'],
  street:['street','街道','区域','街区'],
  name:['name','名称','社团名','社团名称','摊位名称','制品名称','商品名称'],
  type:['type','分类','类型','摊位分类'],
  intro:['intro','简介','介绍','说明'],
  tag:['tag','标签','制品标签'],
  price:['price','价格','售价'],
  note:['note','备注','说明']
};
const FIELDS={booths:['no','street','name','type','intro'],products:['name','tag','price','note']};
const HEADER_LABEL={no:'摊位号',street:'街道',name:'名称',type:'分类',intro:'简介',tag:'标签',price:'价格',note:'说明'};
export function templateCsv(kind){const fields=FIELDS[kind]||[];return '\uFEFF'+fields.map(k=>HEADER_LABEL[k]).join(',')+'\r\n';}
export function parseCatalogCsv(kind,text){
  const fields=FIELDS[kind];if(!fields)throw new Error('不支持的导入类型');
  let rows;try{rows=parseCsv(text)}catch(e){return {rows:[],errors:[e.message],total:0}}
  if(rows.length<2)return {rows:[],errors:['CSV 至少需要表头和一行数据'],total:0};
  const normalize=v=>String(v||'').trim().toLowerCase().replace(/[\s_-]+/g,'');
  const columns=rows[0].map(normalize),map={};
  for(const key of fields){const idx=columns.findIndex(h=>ALIASES[key].some(alias=>normalize(alias)===h));if(idx>=0)map[key]=idx}
  if(map.name===undefined)return {rows:[],errors:['缺少“名称”列。请使用 CSV 模板表头（摊位：编号,街道,名称,分类,简介；制品：名称,标签,价格,说明）'],total:rows.length-1};
  const out=[],errors=[],duplicates=new Map();
  rows.slice(1).forEach((r,i)=>{
    const line=i+2,item={};for(const k of fields)item[k]=String(r[map[k]]??'').trim();
    if(!item.name){errors.push('第 '+line+' 行：名称不能为空');return}
    if(item.name.length>120)errors.push('第 '+line+' 行：名称超过120字');
    if(item.price&&item.price.length>80)errors.push('第 '+line+' 行：价格超过80字');
    out.push({...item,line});
  });
  return {rows:out,errors,total:rows.length-1};
}
export function confirmCsvPreview(kind,parsed,{confirmFn=globalThis.confirm,alertFn=globalThis.alert}={}){
  if(parsed.errors.length){alertFn?.('CSV 有错误，未导入任何内容：\n\n'+parsed.errors.slice(0,12).join('\n')+(parsed.errors.length>12?'\n…另有 '+(parsed.errors.length-12)+' 条错误':''));return false}
  if(!parsed.rows.length){alertFn?.('没有可导入的数据行');return false}
  const names=parsed.rows.slice(0,8).map(r=>'· '+r.name+(r.no?'（'+r.no+'）':'')+(r.price?' '+r.price:'')).join('\n');
  return confirmFn?.('即将导入 '+parsed.rows.length+' 条'+(kind==='booths'?'摊位（空制品列表）':'制品')+'：\n\n'+names+(parsed.rows.length>8?'\n…其余 '+(parsed.rows.length-8)+' 条':'' )+'\n\n确认导入本次全部内容？'); 
}
