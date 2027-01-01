# 全量验收：原件最终多图片（2张）完整项目包导出/导入恢复（.89）

- 2027-01-01；线上 Worker `7.28.89` / Studio `8.54.89`；test账号仅剩的原项目 `prj_448d530…`（已发布）。本轮无代码改动。
- 此前0.78只验证1张主图的完整包导入；本轮用当前原件已含的收集D两张图片做多图导出/导入，补强图片数组内多处data URL上传。

## 导出 ZIP

- admin点「下载完整项目包」下载 `onlyevent-editable-projects-2027-01-01.zip` 到临时备份（保存名 `final-original-with-collect-images.zip`）：23,245 bytes，magic 504b0304。
- 解压到临时目录，ZIP文件：
  - `manifest.json`
  - `project.json`（20,266 bytes；sha256 `c1fdb42007ffe504…`）
  - `media/uploads/collect/prj_448d530…/cdb6a311-1ec7-46b3-9a05-491623ae51e0.webp`（520 bytes；sha256 `ffa0aafc2485bb8e…`）——D社团logo
  - `media/uploads/collect/prj_448d530…/d1aee8fc-fff3-412d-bc00-b0a029e6b03c.webp`（520 bytes；sha256 `1b26cd8ed01dceb9…`）——D制品「图片徽章」图
- manifest `format=onlyevent-editable-project-archive, version=1, records=1`；每个文件byte长度、sha256实算=manifest；project.json同时含上述两个media引用。两媒体各520bytes image/webp。

## 真实导入（带2图片）

- 同一admin上传最终ZIP：confirm「从完整项目包导入 1 个可编辑项目？…」→ alert「已恢复 1 个项目（2 个图片资源已内嵌）…」；localStorage项目数1→2，DOM卡1→2。
- 同context reload后cards2；接着自动创建新remote `prj_e394bd01477f4542a1164366bc6ae955`（name test验收-20270101-标题规则）。网络记录：`201 POST /api/upload`×2，projects/config PUT正常。
- 轮询新项目云端config直到两处图片都变正常URL：
  - D booth logo：`https://onlyevent.cn/media/uploads/usr_e83600c64afb433985eab958f6e18db1/516efc7f-ee85-4378-99d5-5fe200fa7d25.webp`
  - D products[0].image：`https://onlyevent.cn/media/uploads/usr_e83600c64afb433985eab958f6e18db1/758c2acd-ab3a-4fd4-8250-346d063b0874.webp`
  - config `hasData=false`（无data:image残留）；eventName/projectName/brandName均恢复。
- 两URL直接GET：各200、content-type image/webp、body520 bytes；与归档里的两张图片各自对应。console warning/error空，pageerror0。
- 清理：新copy DELETE→purge均200；GET projects回1仅原件`prj_448…`；localStorage保留项目也回1。原件及公开站未改动。

## 仍未完成边界

- 验证了同一归档中1条项目记录的2张图片；未测多项目多图、更多图片槽位/GIF/png/jpeg内嵌（当前网络上传统一转WebP）、损坏/超大/安全限制、导入后真正重新发布的页面显示。全量目标仍active，未标完成。
