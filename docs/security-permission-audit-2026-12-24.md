# 权限、隐私与数据可见性审计（2026-12-24）

性质：源码静态审查 + 现有测试名对照；不是生产渗透测试。未修改权限政策。

## 身份与项目访问模型

- `requireUser` 用于所有 `/api/*` 私有入口（除明确公开的游客路由）。
- `projectWithAccess`：`p.user_id = user.id` 或存在 `project_members.user_id = user.id`。
- `projectFor`：从 cookie/header/默认最近项目选出 owner 或 collaborator 可访问的项目；部分写入口在之后再做显式 owner 检查。
- `ownedProject`：只允许 `p.user_id = user.id`，不接受 collaborator。
- `addProjectMember` 仅 owner；`removeProjectMember` 允许 owner 或本人退出。

## 当前分组

### owner 或 collaborator（projectFor / projectWithAccess）

- 读写项目 config 与 reset
- 图片上传
- site list / system links（读取）；versions 列表读取；collaborator 可读当前发布状态
- members list；被移除成员自己的退出

### 仅 owner（ownedProject 或 projectFor 后显式 owner 校验）

- signup 管理与 entries 查询/状态修改/删除
- collect 管理与 entries 查询/状态修改/删除
- questions 管理
- 项目统计 `projectStats`
- 网站创建/更新/发布（`publish.js`: `project.user_id !== user.id` → 403）
- site stages 更新（`stages.js` owner 校验）
- site rollback / delete（`manage.js` owner 校验）

## 需要产品确认的发现（未改代码）

1. **角色能力边界需文档化**：名为 `role=editor` 的协作者可以读写项目草稿与上传图片，但不能发布/回滚/删除网站，也不能访问报名/征集/提问管理与统计。当前实现看起来是在保护发布与报名敏感操作；需要产品确认这就是正式 matrix。
2. **权限测试覆盖**：已有“a collaborator opens the organizer template and existing activity content”等浏览器证据；新 49A API 测试确认 collaborator 发布返回 403；`51A` API 回归进一步固定当前矩阵：collab 可 GET/PUT config、上传图片、读 members / sites 列表，对 stats/questions/collect/signups 返回 404，publish 返回 403，添加成员返回 403。
3. **公开接口**：
   - `/api/signup/:token`、`/api/collect/:token`、`/api/ask/:token` 由随机 token 公开；
   - public info 只返回活动名/表单定义，不返回 entries/联系人；
   - entries 读取需项目访问（当前 signup/collect 为 owner-only）。
4. **游客快照**：`visitorSnapshot` 已有对象级裁剪，排除 templateAppearance 与未知嵌套字段；原始项目不被修改。该边界有单元/浏览器测试证据。
5. **日志与错误信息**：本轮只做源码级检查，未完成所有生产日志脱敏验证；不能声称生产日志无 PII。需要后续独立 observability 审计。
6. **成员离开权限**：`removeProjectMember` owner移除/本人退出路径存在；移除后 projectFor 不再查到该项目，但缓存/已发布页面不受影响的验证仍待补。

## 建议

- 先由产品确认 owner / collaborator 对 config、publish、signup、collect、stats、members 的权限矩阵；
- 再把 matrix 变成 API 正反测试（403 for non-member、allowed for editor if intended）；
- 不改现有 DB 字段、公开 API、保留期或自动删除策略；
- 生产环境密钥、备份权限与日志保留作为独立上线前专项。
