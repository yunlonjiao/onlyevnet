import { pageMediaStatements } from './page-media.js';
import { preparePage } from './page.js';
import { json, publicUrl, publicUrlParts } from '../core/http.js';
import { now, id } from '../core/ids.js';
import { bodyJson, cleanSlug, cleanText } from '../core/validation.js';
import { requireUser } from '../auth/session.js';
import { rateLimit } from '../auth/rate-limit.js';
import { projectFor } from '../projects/access.js';
import { currentProjectSite } from './access.js';
import { publicationStatements, archiveStatements, trimHistory } from './history.js';
import { ACTIVE_PROJECT_SQL } from '../projects/state.js';
import { releasePages } from './resources.js';

import { MAX_SITE_HTML_BYTES, prepareStages, stageStatements } from './stages.js';
import { RESERVED_SUBDOMAINS } from './host.js';
import { planStateAssetReferences } from '../media/asset-references.js';
import { htmlMediaObjectReferences, planMediaObjectReferencesForScope, planStageMediaObjectReferences } from '../media/model.js';
export { MAX_SITE_HTML_BYTES };

export function absoluteSocialMetadata(html,siteUrl,assetBase=siteUrl){
  const absolute=value=>{try{return new URL(value,value.startsWith('/admin/')?assetBase:siteUrl).href}catch{return value}};
  return String(html)
    .replace(/(<meta\s+(?:property|name)="(?:og:image|og:url|twitter:image)"\s+content=")([^"]*)(")/gi,(_,before,value,after)=>value&&!value.startsWith('data:')?before+absolute(value)+after:_)
    .replace(/(<link\s+rel="canonical"\s+href=")([^"]*)(")/gi,(_,before,value,after)=>before+absolute(value)+after);
}

export function createSite(req, env) {
  return publish(req, env, null);
}

export function updateSite(req, env, siteId) {
  return publish(req, env, siteId);
}

async function publish(req, env, siteId) {
  const user = await requireUser(req, env);
  await rateLimit(env, (siteId ? 'site-update:' : 'site:') + user.id, siteId ? 120 : 20, 3600);
  const project = await projectFor(req, env, user);
  if (!project) return json({ok:false,error:'请先创建活动项目'},400);
  if (project.user_id !== user.id) return json({ok:false,error:'只有活动创建者可以发布网站'},403);
  const current = await currentProjectSite(req, env, user, project);
  if (!siteId && current?.status==='paused') siteId=current.id;
  if (!siteId && current) return json({ok:false,error:'当前活动已经有发布网站，请直接更新'},409);
  if (siteId && current?.id !== siteId) return json({ok:false,code:'SITE_NOT_FOUND',error:'这个网站已经被删除或不属于当前活动'},404);

  const body = await bodyJson(req);
  if (body.version && body.version !== project.updated_at) {
    return json({ok:false,code:'CONFIG_CONFLICT',error:'生成页面期间草稿已更新，请重新发布。'},409);
  }
  const slug = current && body.slug === undefined ? current.slug : cleanSlug(body.slug);
  const title = current && body.title === undefined ? current.title : cleanText(body.title,200);
  if (slug.length < 3) return json({ok:false,error:'网址名称至少 3 个字符'},400);
  if (RESERVED_SUBDOMAINS.has(slug)) return json({ok:false,error:'该地址为平台保留名称'},400);
  if (slug !== current?.slug) {
    const taken = await env.DB.prepare('SELECT id FROM sites WHERE slug=? COLLATE NOCASE').bind(slug).first();
    if (taken) return json({ok:false,error:'这个网址已经被使用'},409);
    const alias = await env.DB.prepare('SELECT site_id FROM site_aliases WHERE old_slug=? COLLATE NOCASE').bind(slug).first();
    if (alias && alias.site_id !== siteId) return json({ok:false,error:'这个网址曾被使用，请换一个网址名称'},409);
  }

  const targetId = siteId || id('site');
  const replacePage = !current || current.status==='paused' || body.html !== undefined;
  const key = replacePage ? 'sites/' + targetId + '/' + id('page') + '.html' : current.object_key;
  let size = current?.size_bytes;
  let html = replacePage ? preparePage(String(body.html || '')) : '';
  if (replacePage) {
    if (!html.trim()) return json({ok:false,error:'网站 HTML 不能为空'},400);
    html=absoluteSocialMetadata(html,publicUrl(env,slug,req),new URL(req.url).origin);
    size = new TextEncoder().encode(html).byteLength;
    if (size > MAX_SITE_HTML_BYTES) return json({ok:false,error:'网站文件超过 25MB，请压缩图片后再发布'},413);
  }
  const stages = body.stages === undefined ? (current?.status==='paused'?[]:null) : await prepareStages(env,targetId,project,body.stages);
  // R2 writes cannot join the D1 transaction. Track every object this request
  // uploaded so a failed or rejected commit can release the unreferenced ones.
  const uploaded = [];
  if (stages && body.stages !== undefined) uploaded.push(...stages.map(stage => stage.object_key));
  try {
    if (replacePage) {
      await env.SITES.put(key,html,{
        httpMetadata:{contentType:'text/html; charset=utf-8'},
        customMetadata:{owner:user.id,slug,project:project.id}
      });
      uploaded.push(key);
    }

    const time = now();
    const siteGuard={sql:"EXISTS (SELECT 1 FROM sites WHERE id=? AND updated_at=? AND object_key=? AND status='active')",params:[targetId,time,key]};
    const archiveMeta={};
    const statements = replacePage || stages ? archiveStatements(env,current,project.id,archiveMeta) : [];
    let previousHtml='';
    if(archiveMeta.versionId&&current?.object_key){
      const previous=await env.SITES.get(current.object_key);
      if(previous)previousHtml=await previous.text();
    }
    if (current) {
      const rename = slug !== current.slug;
      if (rename) {
        statements.push(env.DB.prepare(`INSERT INTO site_aliases(old_slug,site_id,created_at)
          SELECT slug,id,? FROM sites WHERE id=? AND slug<>? AND ${ACTIVE_PROJECT_SQL}
          ON CONFLICT(old_slug) DO UPDATE SET site_id=excluded.site_id,created_at=excluded.created_at
          RETURNING old_slug`).bind(time,targetId,slug,project.id));
      }
      statements.push(
        env.DB.prepare(`UPDATE sites SET slug=COALESCE(?,slug),title=COALESCE(?,title),
          object_key=COALESCE(?,object_key),size_bytes=COALESCE(?,size_bytes),
          status='active',removed_at=NULL,last_viewed_at=?,updated_at=? WHERE id=? AND user_id=? AND ${ACTIVE_PROJECT_SQL}`)
          .bind(rename ? slug : null,title !== current.title ? title : null,
            replacePage ? key : null,replacePage ? size : null,time,time,targetId,user.id,project.id),
        env.DB.prepare('UPDATE project_sites SET updated_at=? WHERE project_id=? AND site_id=? AND ' + ACTIVE_PROJECT_SQL)
          .bind(time,project.id,targetId,project.id)
      );
    } else {
      statements.push(
        env.DB.prepare('INSERT INTO sites(id,user_id,slug,title,object_key,size_bytes,status,last_viewed_at,created_at,updated_at) ' +
          'SELECT ?,?,?,?,?,?,?,?,?,? WHERE ' + ACTIVE_PROJECT_SQL)
          .bind(targetId,user.id,slug,title,key,size,'active',time,time,time,project.id),
        env.DB.prepare('INSERT INTO project_sites(project_id,site_id,user_id,created_at,updated_at) SELECT ?,?,?,?,? WHERE ' + ACTIVE_PROJECT_SQL)
          .bind(project.id,targetId,user.id,time,time,project.id)
      );
    }
    if (replacePage) statements.push(...pageMediaStatements(env,targetId,key,html));
    if (stages) {
      statements.push(...stageStatements(env,targetId,stages,project.id));
      statements.push(...planStageMediaObjectReferences(env,{projectId:project.id,siteId:targetId,stages,createdAt:time,guard:siteGuard}));
    }
    statements.push(...await publicationStatements(env,project,targetId,publicUrlParts(env,req),time,replacePage));
    if(replacePage){
      statements.push(...planMediaObjectReferencesForScope(env,{
        projectId:project.id,scope:'published',scopeId:targetId,references:htmlMediaObjectReferences(html),createdAt:time,guard:siteGuard
      }));
    }
    if(previousHtml){
      const versionGuard={sql:'EXISTS (SELECT 1 FROM site_versions WHERE id=? AND site_id=?)',params:[archiveMeta.versionId,targetId]};
      statements.push(...planMediaObjectReferencesForScope(env,{
        projectId:project.id,scope:'version',scopeId:archiveMeta.versionId,references:htmlMediaObjectReferences(previousHtml),createdAt:time,guard:versionGuard
      }));
    }
    if(env.ASSET_REGISTRY==='1'){
      const publishedPlan=await planStateAssetReferences(env,{projectId:project.id,scope:'published',scopeId:targetId,state:JSON.parse(project.config_json),createdAt:time,guard:siteGuard});
      statements.push(...publishedPlan.statements);
      if(previousHtml){
        const versionPlan=await planStateAssetReferences(env,{projectId:project.id,scope:'version',scopeId:archiveMeta.versionId,state:{html:previousHtml},createdAt:time,guard:{sql:'EXISTS (SELECT 1 FROM site_versions WHERE id=? AND site_id=?)',params:[archiveMeta.versionId,targetId]}});
        statements.push(...versionPlan.statements);
      }
    }
    statements.push(env.DB.prepare(`SELECT slug,title,size_bytes,status,last_viewed_at,updated_at,created_at FROM sites WHERE id=? AND ${ACTIVE_PROJECT_SQL}`).bind(targetId,project.id));
    const committed = await env.DB.batch(statements);
    const saved = committed.at(-1).results[0];
    if (!saved) {
      await releasePages(env,uploaded);
      return json({ok:false,code:'PROJECT_STATE_CHANGED',error:'项目刚刚被移入回收站或已发生变化，请刷新后重试。'},409);
    }
    // The new page/version is already committed. History trimming is
    // post-commit maintenance and must not turn that success into a reported
    // publish failure; report it as degraded maintenance instead.
    const maintenance=[];
    if (current) {
      try { await trimHistory(env,targetId); }
      catch (maintenanceError) { maintenance.push('history-trim'); console.warn('[publish] history trim failed after commit',maintenanceError); }
    }
    return json({ok:true,site:{
      id:targetId, project_id:project.id, ...saved, url:publicUrl(env,saved.slug,req)
    },...(maintenance.length?{maintenance:{failed:maintenance}}:{})},current ? 200 : 201);
  } catch (error) {
    await releasePages(env,uploaded).catch(cleanupError => console.warn('[publish] release failed',cleanupError));
    throw error;
  }
}
