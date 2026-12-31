# S06 同名对象、损坏图片与缺失引用首批

- 候选版本：Worker `7.28.70` / Studio `8.54.70`。
- 环境：本地预览、全新浏览器上下文、Chrome 159.0.8154.113。
- 本轮是异常数据首批；未用真实 UI 执行删除引用对象。

## 同名搜索（03，1440）

- 把两个社团都命名为 `同名社团「星屑」`，把两个制品都命名为 `同名制品「星屑」`，刷新后打开摊位目录。
- 搜索社团：可见 2 张 `.booth-directory-card`，分别是 A01、A02，两张同名不同编号。
- 切到制品页签搜索同名制品：可见 2 条，价格/社团分别不同。
- Console/pageerror：0。说明同名搜索不会因为重复名称只显示一条或崩溃。

## 损坏的 Data URL

08 桌面把 `heroImage`、`mobileHeroImage`、`participation[0].image` 设为 `data:image/png;base64,AAAA`（非法图片）后刷新：

- 写入值仍保存在草稿中；页面可用，正文长度约 798，无 `undefined`，文档无横向溢出（1180/1180）。
- Console error、pageerror：0。
- 没有崩溃，也没有发现可见错误提示；不代表能显示有效图片，资源损坏时按静默失败处理。没有检查图片 alt/兜底文案。

## 缺失引用

07 桌面把 `participation[0].guestIds` 与 `schedule[0].guestIds` 设为不存在的 `missing-guest-id`，`schedule[0].participationId` 设为 `missing-plan-id`，刷新后：

- 页面正常渲染，正文 616 字符，无 `undefined`/`null`，无 `missing-guest-id` 原始值泄露。
- Console error / pageerror：0。
- 不崩溃，也没有显示缺失对象的名称；这属于容错，不代表引用数据被清理。
- **尚未做**：通过正常 UI 删除一个被活动/日程引用的嘉宾，确认清理逻辑是否移除引用；本轮是直接写入悬空引用来测渲染容错。

## 未覆盖

- 通过 UI 删除被引用内容、撤销删除后的引用恢复。
- 上传损坏文件（非直接写 DataURL）的提示和兜底。
- 同名社团的收藏/制品跳转是否正确区分 ID。
- 04 画册内同名对象的分页展示。
