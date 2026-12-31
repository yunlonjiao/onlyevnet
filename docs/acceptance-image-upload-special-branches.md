# 图片上传矩阵：03 bannerOnly 与 04 bookHeroCrop 特殊分支

- 候选版本：Worker `7.28.74` / Studio `8.54.74`。
- 环境：本地预览、Chrome 159.0.8154.113、1440×1000、真实 filechooser→裁剪→确定→刷新。
- 使用同一有效 square PNG；此前普通主视觉路径（07）及07活动图/场地图、03制品图已测。

| 模板 | 入口 | 上传后状态 | 刷新后 | 说明 |
|---|---|---|---|---|
| 03 | 首页内容→横幅→＋上传 (`data-banner-image="heroImage"`) | hero 19975 / mobile 70351；iframe 2个 computed background 出现 data:image | 保留同样长度 | bannerOnly 路径；`#imageCropDialog` 关闭，inspector变「横幅/移除」 |
| 04 | 首页内容→封面图→＋上传 (`#replaceImage`) | hero 54859 / mobile 91111；封面 computed background 出现 data:image | 保留同样长度 | bookHeroCrop 路径；应用后按设计打开「入场动画／封面图」inspector，显示封面 KV（5:7）/移除 |

- 两个上传弹窗均正常打开并应用；Console error / pageerror 0。
- 两模板上传后均自动生成 mobile 裁切；04 的封面可见背景更新（frame文本只有94字符是画册封面本身内容少）。

## 未覆盖

- 这两条分支的上传取消/移除/撤销重做与坏图（坏图统一在07普通路径验证过，共用解码入口）。
- 03、04 手机视口和其它图片槽位。
- 01/02/05/06/08 的代表图片槽位（普通主视觉路径与07共用，但未逐模板上传证实）。
