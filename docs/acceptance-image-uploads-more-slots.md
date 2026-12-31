# 图片上传矩阵：新增三个真实槽位

- 候选版本：Worker `7.28.73` / Studio `8.54.73`。
- 环境：本地预览、Chrome 159.0.8154.113、1440×1000、真实 filechooser → 裁剪弹窗 → `#cropApply` → 确认 → 刷新。
- 使用同一有效 square PNG 夹具 `ticket-square-fixture.png`；此前 07 `heroImage` 真实上传裁剪已通过。

## 结果

| 模板 | 槽位 | 入口 | 结果 |
|---|---|---|---|
| 07 | `participation.0.image` 活动宣传图 | 首页内容 → 今天玩什么 → 自由茶话 → ＋ 上传 | 弹窗打开，裁剪确定后写为 `data:image/webp;base64,UklGRlK…`，57,147 字符，刷新后完全保留，0错误 |
| 07 | `venueMap.image` 场地图 | 首页内容 → 场地 → ＋ 上传 | WebP 57,767 字符，刷新后保留，0错误 |
| 03 | `booths.0.products.0.image` 制品图片 | 摊位页 → 制品 8 → 星空画集 → 制品图片 ＋ 上传 | WebP 57,147 字符，刷新后保留，0错误 |

- 三次均出现裁剪弹窗并成功应用；`#imageCropDialog` 正常关闭。
- Console error/pageerror：0。
- 三个槽位的上传按钮分别来自条目 inspector 的 `[data-media-path]`、场地图 inspector，以及产品 inspector 的 `[data-direct-product-image]`，说明不同入口都走通。

## 尚未覆盖

- 01/02/04/05/06/08 的全部代表图片槽位（主视觉以外）。
- 上传后实时画布/刷新前预览是否立即出现图片（本轮只比对落库＋刷新后的 state；未看画布图是否更新）。
- 取消裁剪保持原图、再裁替换、删除图片再撤销。
- 多张场地图轮播、透明/超宽/超长上传到不同裁剪比例（透明等已用状态写入测过）。
- 真实多图上传、同时上传、上传中关闭弹窗/断网。
- 生产云端存储、分享/ZIP/备份里的图片一致性。
