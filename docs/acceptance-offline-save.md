# 反向操作：离线期间编辑与恢复联网

- 候选版本：Worker `7.28.74` / Studio `8.54.74`。
- 环境：本地预览、Chrome 159.0.8154.113、1440×1000、07-tea-party，无登录/云同步。

## 实测

1. 正常加载 07 桌面并等 1.8s。
2. Playwright `context.setOffline(true)`；读取 `navigator.onLine === false`。
3. 在离线状态改画布活动名「离线编辑测试」→ 等 700ms：
   - IndexedDB `eventName` = 离线编辑测试
   - 保存状态「已保存」
   - Console error / pageerror = 0
4. `context.setOffline(false)`，正常刷新：
   - state 仍为「离线编辑测试」，状态「已保存」，0错误。

## 说明与边界

- 本轮只覆盖**已加载页面**下的本地 IndexedDB 草稿保存，且预览无登录/云端同步。
- 未覆盖登录后的云端同步、离线队列/重试/冲突、登录过期、长时间离线、离线重新载入页面（本地静态服务器离线会直接失败，不受应用控制）。
- 未验证网络恢复后云端同步是否成功，不能把本地保存成功当成云端已同步。
