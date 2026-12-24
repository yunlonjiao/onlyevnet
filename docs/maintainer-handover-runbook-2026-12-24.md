# 61B 维护者交接与低人工运营清单（2026-12-24）

## 最小定期检查

| 频率 | 检查 |
|---|---|
| 每次有效提交 | 本地质量门禁；`git push` 到 feature 分支；查看 GitHub Actions |
| 每次发布候选 | `quality npm run check`、`cloud npm test`；记录 commit/Worker version/DB migration 级别 |
| 每周/每月（待建立自动监控） | Cloudflare Worker 错误率、D1/R2 用量、缓存命中率、备份是否成功、反馈 inbox |
| 大版本前 | staging 全链路、D1/R2 备份恢复演练、回滚演练 |

## 交接必需但不应入 Git 的信息

- Cloudflare 账号所有权/2FA 恢复方式
- Worker/D1/R2 的账号、资源名、数据库 ID、备份位置
- 域名注册商与 DNS 管理权限
- GitHub 仓库/分支保护/组织权限
- 生产/测试密钥的 secret store 位置与轮换责任
- 财务/免费额度阈值及告警接收人

不要在文档或 issue 写密码、token、恢复码、用户报名正文。

## 发布/恢复入口

- 架构与数据入口：`docs/README.md`
- GitHub 分支节奏：`docs/github-delivery-workflow-2026-12-24.md`
- 代码恢复 tag：`checkpoint-2026-12-24-r47a`（后续发布需新建 tag）
- staging/发布/回滚 runbook：`docs/staging-release-rollback-plan-2026-12-24.md`
- 数据库迁移说明：`cloud/migrations/README.md`
- CI 状态：`.github/workflows/onlyevent-quality.yml`

## 单人离开一段时间时的最低保障

- 已发布 HTML 尽量由边缘缓存/静态对象保留；inactive 政策需产品确认是否调整
- D1 备份定时在独立位置保存；R2 媒体生命周期与恢复需真实演练
- 域名/账号续期与 2FA 恢复码交给可信继任者
- 明确平台暂停维护时的公告与项目导出方式

## 尚未自动化

- 无运营控制台（当前用 Cloudflare dashboard / CLI / 本地脚本）
- 无持续上线后性能/错误告警
- 无 form/feedback 工单系统
- 无定期恢复演练自动任务
- 未完成跨浏览器与真机验收
