# 偶发失败测试台账（2026-12-25 建）

原则：不靠增大超时、增加自动重试、删除等待条件或跳过手机媒体测试掩盖失败。每个条目记录首次/复现、对象、单测与分片结果、归因；未完成归因继续观察。

| 测试 | 首次失败环境 | 次数 | 实际等待对象 | 单测/重复 | 分片/归因 |
|---|---|---:|---|---|---|
| `phone-layout.spec.mjs:605` on a phone entry KV shows remove instead of crop when set | 本地 Chromium 390×844，Round64 最终态 `098008be` 前后，`--retries=0` 单 worker 分片 | 1 | 打开 animation 后 `#mNativeApp [data-kv-image-remove="kvMobile"]` 变可见；入口媒体/动画完成时序 | 单独1次通过、`--repeat-each=5` 5/5 通过；后续 shard2 重跑120通过 | 未改该测试；复测稳定，倾向测试等待时序（入口动画状态/媒体面板挂载），不是产品功能回退；继续保留 |
| `design-distinct.spec.mjs:78` desktop media inspectors only show the desktop upload | 本地桌面 1440×900，Round64 分片复跑，`--retries=0` | 1 | `#pageContentNav button` 后 `.inspector-body [data-kv-image]` 出现；点击动画页/内容按钮后的首内容面板 | 单独通过、`--repeat-each=5` 5/5 通过；后续 shard1 重跑120通过 | 未改测试；媒体初始化/页面切换时序可疑，未确认产品问题；保留 |
| `template-04-catalogue.spec.mjs:228` 04 venue map crops at the catalogue page ratio | 本地桌面，Round64 首轮 shard3，`--retries=0` | 1 | `[data-page-tool="map"]` 点击后 `#replaceImage` 出现；画册页工具/图片检查器挂载 | 单独通过、`--repeat-each=3` 3/3 通过；后续 shard3 重跑114通过 | 未改测试；疑似页面加载/工具面板时序，继续观察 |

重复验证命令环境：Windows 本地 Chromium，`--workers=1 --retries=0 --repeat-each=…`。本轮未观测到 page-only 专属的媒体失败；以上三例均在默认非 gated 路径也可出现，与历史记录一致。
