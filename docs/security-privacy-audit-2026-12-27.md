# OnlyEvent 安全与隐私专项审查（只读初查）

日期：2026-12-27。范围：Cloudflare Worker 源码、权限函数、公开/私有输出链路、备份与源码包。**未做渗透测试、未验证真实生产数据、未新增限制或修改权限。**

## 已确认的防护

- **项目访问**：`projects/access.js#projectWithAccess` 要求所有者或 `project_members` 记录；列表按 owner/member 过滤；删除回收站(PURGE)、永久删除项目、成员增删均 owner-only；复制项目 owner-only。移除协作者后每次请求重新查成员表，无 D1 角色缓存。
- **协作者当前职责**：`role='editor'` 但有 `projectFor` 的路径可修改配置、上传、发布/更新/回滚站点；成员管理 owner-only。是否允许协作者下线/回滚站点属于权限模型选择，当前代码未细分。
- **公开与私人业务**：signup/collect 管理、报名列表、统计使用 owner-only `ownedProject`；公开报名/征集只返回表定义与少量计数，不返回报名记录数组；`signupEntries`/`collectOverview` 的答案需所有者权限。
- **公开离线网站/完整项目包**：公开离线 ZIP只读当前发布页面+被引用媒体；可编辑项目 ZIP读取项目配置+引用图片，默认不含 `publication` 发布凭证/密码/session；不打包报名/征集条目。源码包只读 Git 跟踪白名单，已排除 test-results、备份和 .env。
- **会话**：Bearer 或 HttpOnly/Secure/SameSite cookie；数据库仅存 token 的 SHA-256，带 expires_at；登出按 hash 删除；过期会话读取时清除。
- **日志**：structuredLog 白名单字段，不接收 headers/body/password/token；requestId 可追踪；错误详情无堆栈入日志。
- **上传/媒体键**：媒体 key 路径校验并 nosniff；资产 variants 内容摘要版本化；上传有 rate limit、类型/大小校验。collect 图片 key 限定为当前项目前缀。

## 发现与建议（需产品/安全审核后再改）

### SEC-01 P1：草稿图片与未公开附件可被任何人凭 URL 访问

- 证据：`media/upload.js#serveMedia` 仅校验 key 形如 `uploads/...` 或 `variants/...`，随后直接读取 R2 返回；不检查站点是否发布、项目 memo。
- 影响：报名/征集/编辑器上传但尚未发布、已删除仍待回收、或项目私密草稿的图片知道 URL 即可下载；不可猜 UUID 是唯一保护，不是访问控制。URL 可能经浏览器历史、日志、分享误发泄露。
- 建议：未发布图片走 authenticated owner/member route 或短期签名 URL；公开页面只允许引用已发布站点媒体；保留公开图片 CDN 缓存。此修改会影响图片URL/缓存/备份，需单独批准，不在本轮改。
- 不需立即改：已发布公开图片缓存本来就是公开数据。

### SEC-02 P1：协作者权限边界未业务化/界面提示不足

- 证据：`projects/access.js#projectFor` 所有 owner/member 均可走 `/api/config`、上传、`sites/publish.js`、`sites/manage.js` 的更新/回滚/deleteSite；forms/stats/成员只 owner。
- 影响：邀请“协作编辑”的人实际上可发布/删除站点，但可能以为是可编辑成员；若被移除，后续API访问即失效（好），此前已下载配置/图片无法撤回（本地缓存固有）。
- 建议：明确正式角色矩阵：editor是否可发布/回滚/下线、是否能读报名私人数据；前端协作者面板写明能力；涉及权限收紧需审核，不在本轮改。

### SEC-03 P1：完整 D1 SQL 备份含密码哈希、邮箱与私人表单数据

- 证据：staging `d1 export` 包含 users.password_hash/salt/email、projects JSON、signup/collect 数据；本次文件已存放在忽略目录，未提交 Git；staging smoke 账号已删除。
- 建议：备份只存受控加密存储/限制权限，传输加密，保留期/销毁记录，禁止进源码包或聊天；D1管理账号 MFA。备份恢复库也需隔离，不用于一般开发。
- 源码包白名单已阻止 `test-results/*`，需每次正式交付前跑脚本+清单核对。

### SEC-04 P2：登录限流读取后写入不是原子固定窗口

- 证据：`auth/rate-limit.js` 先 SELECT 再 INSERT/UPDATE；并发请求可能读到同一计数一起放行；count 更新非条件。配合密码哈希成本仍能防常规爆破，但极限并发计数可能少记。
- 建议：D1 UPSERT RETURNING count 原子计数或唯一窗口表；应先基准测试再改，不做未经度量的加重限制。

### SEC-05 P2：部分写操作仅靠 Origin/same-site 校验

- 证据：entry.js 对非GET API检查 Origin/referer，缺失来源可继续；Bearer localStorage token若经XSS可被使用。CSP允许unsafe-inline/第三方insights；大量模板内联脚本/样式是产品需要。
- 建议：下一阶段做脚本注入/XSS专项审查，特别检查用户可控 HTML（自定义文本、链接、分享图URL）进入公开渲染/属性时转义；不要在未复核模板内联结构前贸然更改CSP。

### SEC-06 P2：私人报名/征集数据导出与操作审计

- 证据：管理页面按 owner 查询 entries；当前数据无对外返回，但导出报告/CSV及操作日志未发现统一脱敏/审计记录（本轮仅代码初查）。
- 建议：定义导出含哪些字段、文件保护、管理员操作审计；无需自建大型系统，可先用现有平台日志+导出提示。

## 未覆盖事项

- 未做真实 D1/R2 数据权限测试、XSS/CSRF/SSRF/文件上传畸形样本 fuzzing、真实 Cloudflare WAF/速率配置、生产账号权限枚举。
- 未验证生产是否开启审计日志/费用告警/备份加密；staging 当前未确认费用。
- 本报告是初审清单，不构成上线安全认证；建议正式推广前安排独立安全复核并验证修复。

## 建议优先审批

1. SEC-01 草稿媒体访问模型（安全影响最大）
2. SEC-02 协作者能力矩阵与界面文案
3. SEC-03 备份加密/保留流程
4. SEC-04 原子限流实现
