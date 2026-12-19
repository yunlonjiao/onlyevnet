import { ApiError } from '../core/errors.js';
import { json } from '../core/http.js';
import { insertSignup, insertSignupForm } from './submissions.js';
import { bodyJson } from '../core/validation.js';
import { ownedProject } from '../projects/access.js';
import { rateLimit, clientIp } from '../auth/rate-limit.js';
import { collectText } from './text.js';

/* ---- sign-up forms ---- */
const SIGNUP_MAX_FORMS=8,SIGNUP_MAX_ENTRIES=500,SIGNUP_MAX_FIELDS=8,SIGNUP_KINDS=new Set(['cos','photographer','volunteer','custom']);
function cleanSignupConfig(c){
  c=c&&typeof c==='object'?c:{};
  const fields=[];
  for(const f of (Array.isArray(c.fields)?c.fields:[]).slice(0,SIGNUP_MAX_FIELDS)){
    const label=collectText(f?.label,30);if(!label)continue;
    fields.push({key:'f'+(fields.length+1),label,required:!!f.required,long:!!f.long});
  }
  const admissionLimit=c.admissionLimit??null;
  if(admissionLimit!==null&&(!Number.isInteger(admissionLimit)||admissionLimit<1||admissionLimit>SIGNUP_MAX_ENTRIES))
    throw new ApiError(400,'INVALID_ADMISSION_LIMIT','录取名额应为 1 到 '+SIGNUP_MAX_ENTRIES+' 的整数，留空不限');
  return {admissionLimit,allowWaitlist:c.allowWaitlist===true,title:collectText(c.title,40)||'报名',intro:collectText(c.intro,200),fields};
}
const signupView=r=>{let config={};try{config=JSON.parse(r.config_json)}catch{}return {id:r.id,kind:r.kind,token:r.token,open:!!r.open,config}};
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
  if(req.method==='DELETE'){await env.DB.prepare('DELETE FROM signup_forms WHERE id=?').bind(fid).run();return json({ok:true})}
  const b=await bodyJson(req);
  if(b.config!==undefined){
    const config=cleanSignupConfig({...signupView(form).config,...b.config});
    if(!config.fields.length)return json({ok:false,error:'至少要有一个填写项'},400);
    const saved=await env.DB.prepare(
      "UPDATE signup_forms SET config_json=? WHERE id=? AND (? IS NULL OR "+
      "(SELECT COUNT(*) FROM signup_entries WHERE form_id=? AND status='approved')<=?) RETURNING id"
    ).bind(JSON.stringify(config),fid,config.admissionLimit,fid,config.admissionLimit).first();
    if(!saved)return json({ok:false,error:'名额不能低于已录取人数'},409);
  }
  if(b.open!==undefined)await env.DB.prepare('UPDATE signup_forms SET open=? WHERE id=?').bind(b.open?1:0,fid).run();
  return json({ok:true,form:signupView(await ownedSignup(env,pid,fid))});
}
export async function signupEntries(req,env,pid,fid){
  await ownedProject(req,env,pid);
  if(!await ownedSignup(env,pid,fid))return json({ok:false,error:'没有找到这个报名表'},404);
  const {results=[]}=await env.DB.prepare('SELECT id,data_json,status,created_at FROM signup_entries WHERE form_id=? ORDER BY created_at DESC LIMIT 500').bind(fid).all();
  return json({ok:true,entries:results.map(r=>{let data={};try{data=JSON.parse(r.data_json)}catch{}return {id:r.id,status:r.status,createdAt:r.created_at,answers:data.answers||[]}})});
}
export async function signupEntryUpdate(req,env,pid,fid,eid){
  await ownedProject(req,env,pid);
  if(!await ownedSignup(env,pid,fid))return json({ok:false,error:'没有找到这个报名表'},404);
  const row=await env.DB.prepare('SELECT id FROM signup_entries WHERE id=? AND form_id=?').bind(eid,fid).first();
  if(!row)return json({ok:false,error:'没有找到这条报名'},404);
  if(req.method==='DELETE'){await env.DB.prepare('DELETE FROM signup_entries WHERE id=?').bind(eid).run();return json({ok:true})}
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
  return json({ok:true,open:v.open,capacityFull:f.total>=SIGNUP_MAX_ENTRIES,
    admissionFull:v.config.admissionLimit!=null&&f.approved>=v.config.admissionLimit,
    allowWaitlist:!!v.config.allowWaitlist,eventName:f.project_name,title:v.config.title,intro:v.config.intro,fields:v.config.fields.map(x=>({key:x.key,label:x.label,required:x.required,long:x.long}))},200,{'cache-control':'no-store'});
}
export async function signupSubmit(req,env,token){
  await rateLimit(env,'signup:'+clientIp(req),20,3600);
  const f=await signupPublicForm(env,token);if(!f)return json({ok:false,error:'这个报名链接无效'},404);
  if(!f.open)return json({ok:false,error:'报名已经关闭'},403);
  const config=signupView(f).config,values=(await bodyJson(req)).values||{},answers=[];
  for(const field of config.fields){
    const value=collectText(values[field.key],field.long?500:100);
    if(field.required&&!value)return json({ok:false,error:'请填写：'+field.label},400);
    answers.push({label:field.label,value});
  }
  const inserted=await insertSignup(env.DB,f.id,answers,SIGNUP_MAX_ENTRIES);
  if(!inserted){
    const current=await signupPublicForm(env,token);
    if(!current?.open)return json({ok:false,error:'报名已经关闭'},403);
    if(current.total<SIGNUP_MAX_ENTRIES)return json({ok:false,error:'录取名额已满'},409);
    return json({ok:false,error:'报名表已达到提交上限，请联系主办方'},429);
  }
  return json({ok:true,waitlisted:!!inserted.waitlisted},201);
}
