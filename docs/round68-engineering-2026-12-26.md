# Round68 正式工程环境进展（2026-12-26）

范围：只做本地/隔离工程整理与验证，**未创建 Cloudflare 资源、未部署、未修改生产 D1/R2、生产 page-only 仍关闭**。

## A01 实验代码边界审计与迁移

`quality/scripts/check-experiment-boundary.mjs`（`npm run boundary:check`）扫描正式 `studio/`、`cloud/src/`、`cloud/web/`：

- 正式源码禁止 import `experiments/`；正式目录禁止 `*-prototype.js`；
- `studio/visitor/visitor-runtime.generated.js`、`studio/visitor/generated/` 禁止出现原型导出符号；
- 本次迁移前审查：4个原型只被 `quality/tests`、`quality/scripts`、`cloud/scripts` 的测量/测试引用，未进入 Worker或visitor runtime 生产入口；
- 迁移：`asset-model-prototype.js`、`dedupe-prototype.js`、`image-thumbnail-prototype.js` → `experiments/media/`；`stats-lowcost-prototype.js` → `experiments/backend/`，并更新脚本/测试相对 import；
- 审计结果：`tools/experiment-boundary-audit.json`（967 production files、4 experiment files、0 violations）。`experiments/README.md` 说明转正规则。
- `image-use-contract.js` 仍属正式前端契约（正式代码使用）；测量脚本继续留在 `quality/`，因为它们是持续回归工具而非产品依赖。

## Staging 配置/隔离预检（未授权资源）

- 新增 `cloud/wrangler.staging.jsonc`：Worker `onlyevent-staging`、D1 `onlyevent-staging-db`（placeholder id）、R2 `onlyevent-staging-sites`、`BASE_DOMAIN=staging.onlyevent.cn`、独立 preview origin、`crons: []`；所有值未指向生产资源。
- `cloud/scripts/staging-preflight.mjs` 只读检查 worker名、D1 id/name、R2 bucket、base domain、allowed origins、cron、vars 不含 secret-like 名称、binding名不混用；输出 `tools/staging-isolation-preflight.json`。模板 placeholder 状态下 `ok:true, provisioned:false`；`--require-provisioned` 会拒绝 placeholder，避免误部署。
- `cloud/staging/acceptance-matrix.json` 列 ST01–ST20，全部如实标注 `automated:false`（未部署/未授权）；没有假装跑过真实云端验收。
- 真实资源创建、D1/R2隔离验证、ST01–ST20实跑、恢复演练仍需用户单独授权与 staging 凭据。

## 单份480缩略图方案证据

`quality/scripts/compare-single-480.mjs` → `tools/single-480-cost-probe.json`（本地合成数据，非正式生产账单）：

| 方案 | 10,000唯一引用对象 | 存储 | 相对原图 |
|---|---:|---:|---:|
| 仅原图 | 10,000 | 880,555,000B | 基准 |
| 原图+400 | 20,000 | 948,975,000B | +7.77% |
| 原图+单份480 | 20,000 | 960,830,000B | +9.12% |
| 原图+480+800 | 30,000 | 1,097,865,000B | +24.68% |

480相对400在4张真实尺寸夹具的字节增加约17.3%（2000×3000单规格实测+19.2%）；Pillow PSNR 480略优于400。浏览器canvas生成在400/480的透明线稿/细字/线稿质量仍明显低于Pillow基线，480并非已经解决质量问题。**建议正式候选收敛为“原图 + 单份480 WebP”，先作为待实现方案；在质量通过前不接上传、不持久化变体。**

## 测试分层

已新增 `docs/testing-strategy.md`，区分提交级静态/单元、相关核心浏览器、Chromium全量、双模式全量、Firefox/WebKit核心、大型性能、弱网/图片探针、真机、staging/恢复演练；`npm run boundary:check` 已接入 `npm run check` 前置。

## 最新双模式完整回归

- 最新工作树（含 experiments 迁移、staging 模板/守卫、测试分层文档，无生产行为改动）Chromium `--workers=1 --retries=0` 四片：默认-off **122 + 116 + 117 + 116 = 471 passed / 0 failed**；`OE_PAGE_ONLY_DEFAULT=1` **122 + 116 + 117 + 116 = 471 passed / 0 failed**。
- 验证包含本轮前新增的跨浏览器/迟到恢复等测试文件；`retries=0`，未用重试掩盖失败。
- 最终门禁：`boundary:check`（967 production files/0 violations）、architecture、css:ratchet、dup:check、核心 typecheck、contract、unit **258 passed / 0 failed**；迁移后 cloud lowcosttest **2 passed**（原型导入 no production path）。
- Firefox/WebKit核心+迟到恢复此前各7 passed，未在本轮重跑，且仍为本地桌面引擎，不等同 Android/iPhone/微信/QQ。
- 本轮仍未进行真实 Cloudflare 创建/部署、真实账单/缓存/并发/恢复演练；staging ST01–ST20 仍全部待授权执行。`experiments` 迁移没有删除历史归档报告。
