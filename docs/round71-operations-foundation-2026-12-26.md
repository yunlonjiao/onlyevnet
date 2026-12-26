# Round71 运营与监控基础（2026-12-26）

范围：本轮只补只读健康探针与运营待审事项；**未创建监控服务、未配置通知/账单告警、未部署、未执行恢复、未实施内容治理处罚或保留政策**。

## 已实现的只读探针

`cloud/scripts/health-probe.mjs`：

- `probeHealth(baseUrl,{timeoutMs,expectedVersion,expectedBaseDomain})` 只发 `GET /health`，不写 D1/R2、不清缓存、不重试。
- 记录 HTTP状态、耗时、version、baseDomain、time、错误；支持期望版本/域名匹配，失败时 CLI 非0退出。
- CLI：`node cloud/scripts/health-probe.mjs --url <https://host> --expect-version <v> --expect-domain <base>`；不会打印 token/secret。
- 验证：`quality/tests/health-probe.test.mjs` 2 passed：只发 GET /health、匹配/不匹配版本、HTTP503报告；`probeHealth` 使用 `AbortSignal.timeout` 防止挂起。

## 建议的运营告警/演练指标（待审核，不启用）

| 项目 | 建议采集 | 阈值/动作需产品/维护者确认 |
|---|---|---|
| 可用性 | `/health` 状态、耗时、版本 | 连续 N 次失败通知维护者；版本与发布记录匹配 |
| 发布 | 发布错误率、降级 warning（引用/清理/缓存清理） | 发布后自动 smoke 与回滚判断需审批 |
| Worker/D1/R2 | 错误率、D1读写、R2 GET/PUT、CPU | 以 staging 基线与预算为准，不把本地估算当账单 |
| 恢复演练 | D1备份/R2 manifest/校验结果 | 重大部署前及固定周期；当前只文档，未演练 |
| 隐私 | 日志字段最小化、token/邮箱/密码脱敏 | 需安全复审；本轮health探针不采集个人信息 |

## 内容治理与长期保留（尚未实现，须用户审核）

`docs/content-governance-history-policy-design-2026-12-24.md`、`lifecycle-retention-policy-audit-2026-12-24.md` 已有方案。建议下一轮单独列出举报/申诉/处理时限/证据保留/删除恢复/休眠历史保留规则的决策表；**任何自动下线、封禁、用户限制、配额、休眠或收费都不得未经明确批准启用**。

## 未验证/未完成

- 未连接真实 staging/生产 URL 运行探针
- 未配置 Cloudflare analytics、通知渠道、值班表、告警阈值或自动回滚
- 未做数据库/R2恢复演练、未演练Worker回滚
- 内容治理、长期保存政策仍为待审核文档，无新代码/规则生效
