# 源码交付与本地测试凭证

## 正式源码包

```powershell
node scripts/package-source.mjs --out dist/onlyevent-source.zip
```

脚本只读取当前 Git 已跟踪文件（`git ls-files`），不打包工作目录中的未跟踪文件，并附带 `SOURCE_MANIFEST.json`（commit、每个文件的 bytes 与 SHA-256）。默认输出到被忽略的 `dist/`。

白名单排除：

- `.git/`、`node_modules/`、`.wrangler/`、`dist/`、`.cache/`、`coverage/`
- `test-results/`、`quality/test-results/`、`playwright-report/`、`quality/visual-review/`
- 生成产物 `cloud/web/`
- `.env*`、`.dev.vars*`、`*.log`、`*.sqlite*`、`*.sql.backup`、`d1-backup-*.sql`
- `*.zip`、`staging-*-body.json`、`staging-*-response.txt`

正式迁移 `cloud/migrations/*.sql` 与源码、构建脚本、必要测试仍保留。

## 测试环境凭证处理记录（2026-12-26/27）

- `git ls-files test-results playwright-report .wrangler cloud/web` 无输出；`git log --all -- test-results/*` 无历史提交。
- 已通过 staging `/api/account/delete` 删除本次专用 smoke 账号并撤销会话；随后同一 token 调 `/api/me` 返回 401。
- 已删除本地 `/test-results/staging-*` 临时文件（60 个，包含注册请求/响应、账号文件、D1 备份、日志与测试输出），未修改历史提交。
- **若这些临时文件曾通过其他压缩包/聊天/网盘外传：** 测试账号已删除，但若曾复用同一密码，请在原服务修改；数据库备份若含其他敏感数据，按你的数据处置流程删除/隔离。
- 源码包/日志/备份均不应放入 Git；根 `.gitignore` 保留 `/test-results/`、`*.log`、`*.sql.backup`、`cloud/web/` 等规则，新增加 `dist/`。
