import { ApiError } from '../core/errors.js';
import { json } from '../core/http.js';
import { now, id } from '../core/ids.js';
import { signupInsertStatement, insertSignupForm } from './submissions.js';
import { bodyJson } from '../core/validation.js';
import { ownedProject } from '../projects/access.js';
import { rateLimit, clientIp } from '../auth/rate-limit.js';
import { collectText } from './text.js';
import { savePublicFormImage } from './public-upload.js';
import { planSignupMediaObjectReferences } from '../media/model.js';

/* ---- sign-up forms ---- */
const SIGNUP_MAX_FORMS=8,SIGNUP_MAX_ENTRIES=500,SIGNUP_MAX_FIELDS=8,SIGNUP_KINDS=new Set(['cos','photographer','volunteer','custom']);
const FIELD_KEY=/^f[A-Za-z0-9_-]{1,40}$/;
function newFieldKey(){return 'f'+crypto.randomUUID().replace(/-/g,'').slice(0,12)}
/**
 * Normalise a form config. Field keys are permanent ids: editing a form keeps
 * every existing key and gives a new question a fresh key. `previous` is
 * omitted only when creating a form, which keeps the original f1..fN names.
 */
function cleanSignupConfig(c,previous=null){
  c=c&&typeof c==='object'?c:{};
  const fields=[];
  const incoming=Array.isArray(c.fields)?c.fields.slice(0,SIGNUP_MAX_FIELDS):[];
  for(const f of incoming){
    const label=collectText(f?.label,30);if(!label)continue;
    const raw=typeof f?.key==='string'&&FIELD_KEY.test(f.key)?f.key:'';
    let key=raw && (!previous||previous.some(x=>x.key===raw)) && !fields.some(x=>x.key===raw)?raw:'';
    if(!key)key=previous?newFieldKey():'f'+(fields.length+1);
    while(fields.some(x=>x.key===key))key=newFieldKey();
    const image=f?.image===true;
    fields.push({key,label,required:!!f.required,long:image?false:!!f.long,image});
  }
  const admissionLimit=c.admissionLimit??null;
  if(admissionLimit!==null&&(!Number.isInteger(admissionLimit)||admissionLimit<1||admissionLimit>SIGNUP_MAX_ENTRIES))
    throw new ApiError(400,'INVALID_ADMISSION_LIMIT','录取名额应为 1 到 '+SIGNUP_MAX_ENTRIES+' 的整数，留空不限');
  return {admissionLimit,allowWaitlist:c.allowWaitlist===true,title:collectText(c.title,40)||'报名',intro:collectText(c.intro,200),fields};
}
const signupView=r=>{let config={};try{config=JSON.parse(r.config_json)}catch{}return {id:r.id,kind:r.kind,token:r.token,open:!!r.open,revision:Number(r.revision)||0,config}};
async function ownedSignup(env,pid,fid){return env.DB.prepare('SELECT * FROM signup_forms WHERE id=? AND project_id=?').bind(fid,pid).first()}
export async function signupList(req,env,pid){
  await ownedProject(req,env,pid);
  const {results=[]} = await env.DB.prepare(
    "SELECT f.*, COUNT(e.id) AS total, SUM(e.status='pending') AS pending, SUM(e.status='approved') AS approved " +
    "FROM signup_forms f LEFT JOIN signup_entries e ON e.form_id=f.id " +
    "WHERE f.project_id=? GROUP BY f.id ORDER BY f.created_at"
  ).bind(pid).all();
  const out = results.map(row => ({
    ...signupView(row), capacity:SIGNUP_MAX_ENTRIES, approved:Number(row.approved)||0, pending:Number(row.pending) || 0, total:Number(row.total)
  }));
  return json({ok:true,forms:out});
}
export async function signupCreate(req,env,pid){
  await ownedProject(req,env,pid);
  const b=await bodyJson(req),kind=SIGNUP_KINDS.has(b.kind)?b.kind:'custom';
  const config=cleanSignupConfig(b.config);
  if(!config.fields.length)return json({ok:false,error:'至少要有一个填写项'},400);
  const inserted=await insertSignupForm(env.DB,pid,kind,config,SIGNUP_MAX_FORMS);
  if(!inserted)return json({ok:false,error:'一个活动最多 '+SIGNUP_MAX_FORMS+' 个报名表'},400);
  const fid=inserted.id;
  return json({ok:true,form:signupView(await ownedSignup(env,pid,fid))},201);
}
export async function signupUpdate(req,env,pid,fid){
  await ownedProject(req,env,pid);
  const form=await ownedSignup(env,pid,fid);if(!form)return json({ok:false,error:'没有找到这个报名表'},404);
  if(req.method==='DELETE'){
    await env.DB.batch([
      env.DB.prepare("DELETE FROM media_object_references WHERE project_id=? AND scope='collect' AND scope_id IN (SELECT id FROM signup_entries WHERE form_id=?)").bind(pid,fid),
      env.DB.prepare('DELETE FROM signup_forms WHERE id=?').bind(fid)
    ]);
    return json({ok:true});
  }
  const b=await bodyJson(req);
  const current=signupView(form).config;
  let config=current;
  if(b.config!==undefined){
    config=cleanSignupConfig({...current,...b.config},Array.isArray(current.fields)?current.fields:[]);
    if(!config.fields.length)return json({ok:false,error:'至少要有一个填写项'},400);
  }
  const configJson=JSON.stringify(config);
  const changed=configJson!==JSON.stringify(current)?1:0;
  const open=b.open===undefined?null:(b.open?1:0);
  const revision=Number(form.revision)||0;
  const conflict=()=>json({ok:false,code:'FORM_CHANGED',error:'报名表已被修改，请刷新后重新编辑。'},409);
  if(b.revision!==undefined&&b.revision!==revision)return conflict();
  const limit=config.admissionLimit??null;
  // Config and the open switch commit in one UPDATE. A rejected admission limit
  // leaves the switch and the revision untouched as well.
  const saved=await env.DB.prepare(
    "UPDATE signup_forms SET config_json=?,open=COALESCE(?,open),revision=revision+? WHERE id=? AND revision=? AND "+
    "(? IS NULL OR (SELECT COUNT(*) FROM signup_entries WHERE form_id=? AND status='approved')<=?) RETURNING id"
  ).bind(configJson,open,changed,fid,revision,limit,fid,limit).first();
  if(!saved && (await ownedSignup(env,pid,fid))?.revision!==revision)return conflict();
  if(!saved)return json({ok:false,error:'名额不能低于已录取人数'},409);
  return json({ok:true,form:signupView(await ownedSignup(env,pid,fid))});
}
export async function signupEntries(req,env,pid,fid){
  await ownedProject(req,env,pid);
  if(!await ownedSignup(env,pid,fid))return json({ok:false,error:'没有找到这个报名表'},404);
  const {results=[]}=await env.DB.prepare('SELECT id,data_json,status,created_at FROM signup_entries WHERE form_id=? ORDER BY created_at DESC LIMIT 500').bind(fid).all();
  return json({ok:true,entries:results.map(r=>{let data={};try{data=JSON.parse(r.data_json)}catch{}return {id:r.id,status:r.status,createdAt:r.created_at,answers:data.answers||[],fields:Array.isArray(data.fields)?data.fields:[],waitlisted:!!data.waitlisted}})});
}
export async function signupEntryUpdate(req,env,pid,fid,eid){
  await ownedProject(req,env,pid);
  if(!await ownedSignup(env,pid,fid))return json({ok:false,error:'没有找到这个报名表'},404);
  const row=await env.DB.prepare('SELECT id FROM signup_entries WHERE id=? AND form_id=?').bind(eid,fid).first();
  if(!row)return json({ok:false,error:'没有找到这条报名'},404);
  if(req.method==='DELETE'){
    await env.DB.batch([
      env.DB.prepare("DELETE FROM media_object_references WHERE project_id=? AND scope='collect' AND scope_id=?").bind(pid,eid),
      env.DB.prepare('DELETE FROM signup_entries WHERE id=? AND form_id=?').bind(eid,fid)
    ]);
    return json({ok:true});
  }
  const status=String((await bodyJson(req)).status||'');
  if(!['pending','approved','rejected','cancelled'].includes(status))return json({ok:false,error:'状态不对'},400);
  const updated=await env.DB.prepare(
    "UPDATE signup_entries SET status=? WHERE id=? AND form_id=? AND "+
    "(?<>'approved' OR status='approved' OR "+
    "(SELECT COUNT(*) FROM signup_entries WHERE form_id=? AND status='approved') < "+
    "(SELECT COALESCE(json_extract(config_json,'$.admissionLimit'),?) FROM signup_forms WHERE id=?)) RETURNING id"
  ).bind(status,eid,fid,status,fid,SIGNUP_MAX_ENTRIES,fid).first();
  if(!updated)return json({ok:false,error:'录取名额已满'},409);
  return json({ok:true});
}
async function signupPublicForm(env,token){
  return env.DB.prepare('SELECT f.*,(SELECT COUNT(*) FROM signup_entries WHERE form_id=f.id) AS total,(SELECT COUNT(*) FROM signup_entries WHERE form_id=f.id AND status=\'approved\') AS approved,p.name AS project_name FROM signup_forms f JOIN projects p ON p.id=f.project_id LEFT JOIN project_state s ON s.project_id=p.id WHERE f.token=? AND s.deleted_at IS NULL').bind(token).first();
}
export async function signupInfo(req,env,token){
  const f=await signupPublicForm(env,token);if(!f)return json({ok:false,error:'这个报名链接无效'},404);
  const v=signupView(f);
  return json({ok:true,open:v.open,revision:v.revision,capacityFull:f.total>=SIGNUP_MAX_ENTRIES,
    admissionFull:v.config.admissionLimit!=null&&f.approved>=v.config.admissionLimit,
    allowWaitlist:!!v.config.allowWaitlist,eventName:f.project_name,title:v.config.title,intro:v.config.intro,fields:v.config.fields.map(x=>({key:x.key,label:x.label,required:x.required,long:x.long,image:!!x.image}))},200,{'cache-control':'no-store'});
}
export async function signupImage(req,env,token){
  const f=await signupPublicForm(env,token);if(!f)return json({ok:false,error:'这个报名链接无效'},404);
  if(!f.open)return json({ok:false,error:'报名已经关闭'},403);
  if(!signupView(f).config.fields?.some(field=>field.image))return json({ok:false,error:'这个报名表没有图片上传项'},400);
  if(f.total>=SIGNUP_MAX_ENTRIES)return json({ok:false,error:'报名表已达到提交上限'},429);
  await rateLimit(env,'signup-img:'+clientIp(req),100,3600);
  await rateLimit(env,'signup-img-form:'+f.project_id,600,86400);
  const saved=await savePublicFormImage(req,env,{projectId:f.project_id,folder:'signup'});
  if(saved.error)return saved.error;
  return json({ok:true,url:saved.url},201);
}
export async function signupSubmit(req,env,token){
  await rateLimit(env,'signup:'+clientIp(req),20,3600);
  const f=await signupPublicForm(env,token);if(!f)return json({ok:false,error:'这个报名链接无效'},404);
  const findExisting=async key=>env.DB.prepare("SELECT id,status,data_json,json_extract(data_json,'$.waitlisted') AS waitlisted FROM signup_entries WHERE form_id=? AND json_extract(data_json,'$.requestId')=?").bind(f.id,key).first();
  const confirmExisting=(existing,values)=>{let data={};try{data=JSON.parse(existing.data_json)}catch{}const saved=new Map((data.answers||[]).map(answer=>[answer.fieldId,answer.value])),incoming=new Map(Object.entries(values||{}).map(([key,value])=>[key,collectText(value,500)]));for(const key of new Set([...saved.keys(),...incoming.keys()]))if((saved.get(key)||'')!==(incoming.get(key)||''))return json({ok:false,code:'IDEMPOTENCY_KEY_REUSED',error:'这个提交编号已被另一份不同的填写内容使用，请重新提交新的报名。'},409);return json({ok:true,duplicate:true,waitlisted:!!existing.waitlisted},200)};
  const headerKey=String(req.headers.get('idempotency-key')||'').trim().slice(0,120);
  if(headerKey){const existing=await findExisting(headerKey);if(existing)return confirmExisting(existing,(await bodyJson(req)).values||{})}
  if(!f.open)return json({ok:false,error:'报名已经关闭'},403);
  const body=await bodyJson(req);
  const requestKey=headerKey||String(body.requestId||'').trim().slice(0,120);
  if(requestKey&&!headerKey){const existing=await findExisting(requestKey);if(existing)return confirmExisting(existing,body.values||{})}
  // The page sends the revision it rendered. A config change in between must
  // not be interpreted as the old questions in new positions.
  if(Number(body.revision)!==Number(f.revision))
    return json({ok:false,code:'FORM_CHANGED',error:'报名表刚刚有更新，请刷新页面后重新确认填写内容。',revision:Number(f.revision)||0},409);
  const config=signupView(f).config,values=body.values||{},answers=[];
  const imageUrl=value=>{
    const text=String(value??'').trim(),prefix='/media/uploads/signup/'+f.project_id+'/';
    return text.startsWith(prefix)&&/^[a-zA-Z0-9_\/.-]+$/.test(text)?text:'';
  };
  for(const field of config.fields){
    let value=field.image?imageUrl(values[field.key]):collectText(values[field.key],field.long?500:100);
    if(field.required&&!value)return json({ok:false,error:(field.image?'请上传：':'请填写：')+field.label},400);
    if(field.image&&String(values[field.key]??'').trim()&&!value)return json({ok:false,error:'图片地址无效：'+field.label},400);
    answers.push({fieldId:field.key,label:field.label,value});
  }
  const snapshot={answers,fields:config.fields.map(field=>({id:field.key,label:field.label,image:!!field.image})),...(requestKey?{requestId:requestKey}:{})};
  const entryId=id('se'),createdAt=now();
  const [inserted]=await env.DB.batch([
    signupInsertStatement(env.DB,entryId,f.id,snapshot,SIGNUP_MAX_ENTRIES,Number(f.revision)||0,requestKey),
    ...planSignupMediaObjectReferences(env,{projectId:f.project_id,entryId,data:snapshot,createdAt,guard:{sql:'EXISTS (SELECT 1 FROM signup_entries WHERE id=? AND form_id=?)',params:[entryId,f.id]}})
  ]);
  const row=inserted?.results?.[0];
  if(!row){
    if(requestKey){const existing=await env.DB.prepare("SELECT id,status,json_extract(data_json,'$.waitlisted') AS waitlisted FROM signup_entries WHERE form_id=? AND json_extract(data_json,'$.requestId')=?").bind(f.id,requestKey).first();if(existing)return json({ok:true,duplicate:true,waitlisted:!!existing.waitlisted},200)}
    const current=await signupPublicForm(env,token);
    if(!current)return json({ok:false,error:'这个报名链接无效'},404);
    if(Number(current.revision)!==Number(f.revision))
      return json({ok:false,code:'FORM_CHANGED',error:'报名表刚刚有更新，请刷新页面后重新确认填写内容。',revision:Number(current.revision)||0},409);
    if(!current.open)return json({ok:false,error:'报名已经关闭'},403);
    if(current.total<SIGNUP_MAX_ENTRIES)return json({ok:false,error:'录取名额已满'},409);
    return json({ok:false,error:'报名表已达到提交上限，请联系主办方'},429);
  }
  return json({ok:true,waitlisted:!!row.waitlisted},201);
}
