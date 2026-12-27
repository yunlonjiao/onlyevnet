# 报名重试结果确认与内容冲突（2026-12-27）

- `signupSubmit` 在表单关闭/版本变更检查之前，先按 `Idempotency-Key` 查询原报名；相同内容重试返回 `200 {ok:true,duplicate:true,waitlisted}`，即使原表单随后关闭或 revision 改变仍可确认首次成功。
- 相同 key 但 values 与已保存答案不一致时返回 `409 IDEMPOTENCY_KEY_REUSED`，不会静默当作同一次成功。
- 新 key 的报名仍严格受关闭/名额/revision 规则约束；正常多次报名政策不变。
- 原数据库条件 INSERT 保持，顺序/并发原子写入不依赖先查后写；追加 migration `0015_submission_idempotency_indexes.sql` 对 signup/collect 的 `(form/project id, json_extract(data_json,'$.requestId'))` 建部分表达式索引（旧无 requestId 行不占索引），查询仍用原表达式。**索引未在真实 D1 应用/未做 EXPLAIN 或大数据压测。**
- 回归 `submission-idempotency.test.mjs` 覆盖关闭后确认、不同内容冲突、新 key 关闭拒绝；`public-form-errors.test.mjs` 的 VM 环境补浏览器 crypto。完整 unit 298 passed。
