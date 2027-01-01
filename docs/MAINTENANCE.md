# OnlyEvent 维护入口（当前事实，2026-12-29）

## 权威文档

- 工程行为与修改边界：`AGENTS.md`；模块依赖：`ARCHITECTURE.md`；协作与提交：`CONTRIBUTING.md`。
- 日常维护与数据边界：本文件；部署/回滚：`docs/cloudflare-worker-deploy.md`；环境状态：`docs/ENVIRONMENTS.md`。
- UI/CSS 修复流程：`docs/UI-FIX-SOP.md`；模板参考：`docs/template-references.md`；模块依赖：`DEPENDENCIES.md`。
- 常规修改记录由 Git 保存；一次性审查报告、阶段性 `round-*` 文档不进入正式源码。文档与实际实现冲突时以当前源码和上述权威入口为准。

## 内置模板与清理边界

八套内置模板的完整 ID、编辑器加载器和预览路径以 `studio/templates/template-manifest.js` 为准。
后台同步注册在 `registry.js`，显示信息在 `template-catalogue.js`，均位于同一目录。三者的 ID 集合必须一致。
项目根目录的旧设计清单已经移除。扩展注册接口保留，扩展不计入内置模板数量。

- 编辑器使用 `lazy-registry.js`，预览使用 `preview-registry.js`。改动适配器时同步核对导出的游客运行时。
- 社群入口通过 `kind` 声明用途，未声明时使用 `general`。不得通过链接 ID 或显示名称推断用途。
- 启动阶段可读取 `document.documentElement.dataset.oeBoot`。旧的启动事件及查询函数已移除。
- 在依赖已安装的仓库根目录运行 `node cloud/scripts/sync-web.mjs` 重新生成游客包和云端静态文件。不要手改生成文件。
- 用 Chromium 对照八套模板的编辑、独立预览与社群入口，检查桌面 1440 和手机 390 的加载结果及 Console。

## 1. 系统边界

- `studio/`：编辑器、游客运行时、共享模板渲染契约（正式前端）。
- `admin/`：主办方后台工作台（项目、统计、报名/征集管理）。
- `cloud/src/`：Worker API、D1/R2 存储、发布/归档、资源与统计（正式后端）。
- `cloud/db/migrations/`：唯一正式迁移线，当前为冻结的 `0018_v1_baseline.sql` + `0019_media_model_foundation.sql` + `0020_unified_media_boundary.sql`，Worker 要求版本 20；旧 v0 迁移和旧发布/ staging 工具已归档到仓库外 `OnlyEvent-archive/2026-12-28-v0-retired/`，不再维护双轨；`cloud/schema.sql` 是 latest fresh schema 镜像。
- `experiments/`：尚未接线原型；正式源码禁止 import（`npm run boundary:check`）。
- 完整可编辑项目备份客户端 ZIP 初版已实现，格式/恢复边界/大型项目限制见 `docs/editable-project-backup-design-2026-12-26.md`；大型逐资源 IndexedDB 恢复仍未实现。
- 当前生产状态与回退见 `docs/ENVIRONMENTS.md`。

依赖方向：templates → shared/renderer；studio/visitor → shared；cloud services → media/projects/sites repositories；experiments → production public APIs only。

## 2. 常用验证

```powershell
cd quality
npm run boundary:check
npm run architecture; npm run typecheck; npm run contract; npm run unit
npx playwright test --workers=1 --retries=0 ./tests/<related>.spec.mjs
npm run smoke:shards                  # Chromium 全量，发布候选/合并
# 双模式全量：先默认，再 $env:OE_PAGE_ONLY_DEFAULT='1' 再跑
cd ..\cloud; npm test                 # Worker API/migrations/self-test
```

当前基线（2026-12-26 本轮之前）：Chromium 默认-off/on 各471 passed；Firefox/WebKit 核心+迟到恢复各7；unit284。后续以最新提交验证为准，不把旧数字当新提交结果。

## 3. 数据模型要点

- `projects`：项目配置JSON；`project_state`：发布/回收站状态；`sites/site_versions`：发布站点与历史页面对象。
- 旧媒体：`project_media`、`page_media`、`media_release`、`document_media` 仍负责上传引用与延迟释放。
- 新 Asset（Additive，`ASSET_REGISTRY=1` 才接线）：`assets`（项目内contentHash唯一）、`asset_variants`（assetId+width+format+version）、`asset_references`（draft/published/version scope）。正式仓储 `cloud/src/media/assets.js`，引用扫描 `asset-references.js`；未与旧清理自动合并前不要启用生产 flag。
- 变体：当前正式入口只接受480 WebP；浏览器生成480质量仍有画稿评审阻断；图片卡/灯箱/离线归档已知道如何取变体/原图。

## 4. 模板与运营

- 模板开发见 `docs/template-references.md` 与 `docs/TEMPLATE_GUIDE` 规则；八套模板美术、动画与编辑能力不因资源/架构改动改变。
- 发布：`cloud/src/sites/publish.js`；历史/回滚：`history.js/manage.js`；归档：`cloud/src/archive/site-archive.js` + `zip.js`；命令行写入/verify/restore：`quality/scripts/offline-archive-directory.mjs`。
- 运维探针：`cloud/scripts/health-probe.mjs`（只读 GET /health）；告警/值班/内容治理/保留政策仍待产品审核，未启用。
- 媒体只读核对：`cd cloud; npm run media:audit -- --db <D1 SQLite快照>`，说明见 `docs/media-lifecycle-audit-cli.md`；只输出报告，不执行删除。

## 5. 恢复与数据独立

- 离线网站：公开 HTML + 原图 + manifest/SHA-256；主办方后端“下载离线网站”走 `/api/projects/:id/archive` ZIP。
- 离线归档本地写/验/恢复：不对非空目录覆盖；缺失媒体失败；篡改检测；仅公开HTML/引用媒体，不含私有报名数据。
- Cloud D1/R2 恢复、staging ST01–ST20、Worker 回滚尚未执行；只存在于 `docs/round68-cloudflare-staging-plan.md` 与 staging 模板/预检脚本。无授权不得部署或修改生产。
- 自动删除、配额、休眠、收费、内容限制均未启用；生命周期/60天休眠需单独审批。

## 6. 长期决策与当前产品状态

- 保持：共享目录 controller/卡片渲染、page-only 默认开启且保留显式完整 DOM 回退（待 staging/真机验收后再评估删除）、模板自治、原图灯箱、项目备份 JSON、离线网站 ZIP、统计 CSV（已有数据）。
- 新增产品能力：后台卡片“下载离线网站”、统计页“下载统计报告”、项目卡“复制”、上传受控 Asset/480变体接线。
- 报名表支持单选图片上传字段：公开页上传到 `uploads/signup/<projectId>/`，媒体引用与报名提交同批写入，后台查看缩略图；删除报名或报名表时释放引用。平台反馈仅 `admin` 账号可见（用户名大小写不敏感判断，前后端一致）。
- 新上传图片统一由浏览器转换为 WebP 后再入库（Studio 主站上传、社团收集、报名图片）；Worker 上传边界只接收 WebP。已有 PNG/JPEG/GIF 历史对象保持原样，不自动迁移。
- 不作为当前重点：继续堆测试/性能探针/虚拟列表/框架迁移/全仓微调。正常修改保留相关回归。
- 2027-01-01 验收冻结于 Worker `7.28.97` / Studio `8.54.97`：当前产品决策、待修问题、实际验收结果及已接受限制统一以 [验收四清单](acceptance-README.md) 为准；旧版“产品缺口”段落已不再作为状态来源。冻结后暂停集中修改，准备首批真人测试；任何新规则先文档评审。
