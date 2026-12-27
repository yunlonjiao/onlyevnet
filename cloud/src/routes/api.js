import { json } from '../core/http.js';
import { requireUser, logout, exchangeLegacySession, retireLegacySession } from '../auth/session.js';
import { register, login, recoverAccount, rotateRecoveryCode, changePassword, deleteAccount } from '../auth/account.js';
import { registerEmail, verifyEmail, requestEmailReset, resetEmailPassword, updateAccountEmail, resendVerificationEmail } from '../auth/email-account.js';
import { accountStatus, sessionInfo } from '../auth/status.js';
import { listProjects } from '../projects/list.js';
import { createProject, duplicateProject, openProject, deleteProject, restoreProject } from '../projects/lifecycle.js';
import { purgeProject } from '../projects/purge.js';
import { getConfig, putConfig } from '../projects/config.js';
import { listProjectMembers, addProjectMember, removeProjectMember } from '../projects/members.js';
import { uploadImage } from '../media/upload.js';
import { createSite, updateSite } from '../sites/publish.js';
import { listSiteVersions, rollbackSite, deleteSite } from '../sites/manage.js';
import { putSiteStages } from '../sites/stages.js';
import { listSites, systemLinks } from '../sites/list.js';
import { collectOverview, collectManage, collectEntryUpdate, collectInfo, collectImage, collectSubmit } from '../forms/collect.js';
import { signupList, signupCreate, signupUpdate, signupEntries, signupEntryUpdate, signupInfo, signupSubmit } from '../forms/signup.js';
import { askPublic, askSubmit, askOverview, askManage, askQuestionUpdate } from '../forms/questions.js';
import { projectStats, trackClick } from '../stats.js';
import { listFeedback, sendFeedback, accountOverview } from '../overview.js';
import { downloadSiteArchive } from '../archive/site-download.js';
import { uploadAssetVariant } from '../media/asset-variants.js';
import { healthResponse } from '../core/schema.js';

async function currentUser(req, env) {
  const {id, username, email, emailVerified, pendingEmail} = await requireUser(req, env);
  return json({ok:true, user:{id, username, email:email || '', emailVerified:!!emailVerified, pendingEmail:pendingEmail || ''}});
}

const endpoints = new Map(Object.entries({
  '/api/health': {GET: (req, env) => healthResponse(env, new URL(req.url), {app:true})},
  '/api/track': {POST:trackClick},
  '/api/account/status': {GET:accountStatus},
  '/api/account/register': {POST:register},
  '/api/auth/register': {POST:register},
  '/api/account/register-email': {POST:registerEmail},
  '/api/account/verify-email': {POST:verifyEmail},
  '/api/account/verify-email/resend': {POST:resendVerificationEmail},
  '/api/account/email': {POST:updateAccountEmail},
  '/api/account/request-reset': {POST:requestEmailReset},
  '/api/account/reset-password': {POST:resetEmailPassword},
  '/api/account/login': {POST:login},
  '/api/auth/login': {POST:login},
  '/api/account/recover': {POST:recoverAccount},
  '/api/account/recovery-code': {POST:rotateRecoveryCode},
  '/api/account/password': {POST:changePassword},
  '/api/account/delete': {POST:deleteAccount},
  '/api/logout': {POST:logout},
  '/api/session/exchange': {POST:exchangeLegacySession},
  '/api/session/retire-legacy': {POST:retireLegacySession},
  '/api/auth/logout': {POST:logout},
  '/api/me': {GET:currentUser},
  '/api/session': {GET:sessionInfo},
  '/api/projects': {GET:listProjects, POST:createProject},
  '/api/projects/trash': {GET:(req, env) => listProjects(req, env, true)},
  '/api/overview': {GET:accountOverview},
  '/api/feedback': {GET:listFeedback, POST:sendFeedback},
  '/api/config': {GET:getConfig, PUT:putConfig},
  // Legacy alias. Same signed-in project and session as /api/config.
  '/api/public/config': {GET:getConfig},
  '/api/upload': {POST:uploadImage},
  '/api/system/links': {GET:systemLinks},
  '/api/sites': {GET:listSites, POST:createSite}
}));

/** @type {Array<[RegExp, Record<string, Function>]>} */
const resourceRoutes = [
  [/^\/api\/signup\/([a-f0-9]+)$/, {GET:signupInfo, POST:signupSubmit}],
  [/^\/api\/ask\/([a-zA-Z0-9_-]+)$/, {GET:askPublic, POST:askSubmit}],
  [/^\/api\/collect\/([a-f0-9]+)$/, {GET:collectInfo, POST:collectSubmit}],
  [/^\/api\/collect\/([a-f0-9]+)\/image$/, {POST:collectImage}],
  [/^\/api\/projects\/([^/]+)\/stats$/, {GET:projectStats}],
  [/^\/api\/projects\/([^/]+)\/signups$/, {GET:signupList, POST:signupCreate}],
  [/^\/api\/projects\/([^/]+)\/signups\/([^/]+)$/, {POST:signupUpdate, DELETE:signupUpdate}],
  [/^\/api\/projects\/([^/]+)\/signups\/([^/]+)\/entries$/, {GET:signupEntries}],
  [/^\/api\/projects\/([^/]+)\/signups\/([^/]+)\/entries\/([^/]+)$/, {POST:signupEntryUpdate, DELETE:signupEntryUpdate}],
  [/^\/api\/projects\/([^/]+)\/questions$/, {GET:askOverview, POST:askManage}],
  [/^\/api\/projects\/([^/]+)\/questions\/([^/]+)$/, {POST:askQuestionUpdate, DELETE:askQuestionUpdate}],
  [/^\/api\/projects\/([^/]+)\/collect$/, {GET:collectOverview, POST:collectManage}],
  [/^\/api\/projects\/([^/]+)\/collect\/entries\/([^/]+)$/, {POST:collectEntryUpdate, DELETE:collectEntryUpdate}],
  [/^\/api\/projects\/([^/]+)\/open$/, {POST:openProject}],
  [/^\/api\/projects\/([^/]+)\/duplicate$/, {POST:duplicateProject}],
  [/^\/api\/projects\/([^/]+)\/restore$/, {POST:restoreProject}],
  [/^\/api\/projects\/([^/]+)\/purge$/, {DELETE:purgeProject}],
  [/^\/api\/projects\/([^/]+)\/archive$/, {GET:downloadSiteArchive}],
  [/^\/api\/projects\/([^/]+)\/assets\/([^/]+)\/variants$/, {POST:uploadAssetVariant}],
  [/^\/api\/projects\/([^/]+)\/members$/, {GET:listProjectMembers, POST:addProjectMember}],
  [/^\/api\/projects\/([^/]+)\/members\/([^/]+)$/, {DELETE:removeProjectMember}],
  [/^\/api\/projects\/([^/]+)$/, {DELETE:deleteProject}],
  [/^\/api\/sites\/([^/]+)\/stages$/, {PUT:putSiteStages}],
  [/^\/api\/sites\/([^/]+)\/versions$/, {GET:listSiteVersions}],
  [/^\/api\/sites\/([^/]+)\/rollback\/([^/]+)$/, {POST:rollbackSite}],
  [/^\/api\/sites\/([^/]+)$/, {PUT:updateSite, DELETE:deleteSite}]
];

export async function handleApi(req, env, path) {
  const direct = endpoints.get(path)?.[req.method];
  if (direct) return direct(req, env);
  for (const [pattern, methods] of resourceRoutes) {
    const handler = methods[req.method];
    const match = handler && pattern.exec(path);
    if (match) return handler(req, env, ...match.slice(1).map(decodeURIComponent));
  }
  return json({ok:false, code:'NOT_FOUND', message:'API 不存在', error:'API 不存在'}, 404);
}
