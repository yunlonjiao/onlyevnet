# OnlyEvent 当前环境状态

## Production（唯一在线环境）

- Worker：`convention-publisher`
- 正式域名：`onlyevent.cn`，活动网站使用子域名 `*.onlyevent.cn`
- D1：`onlyevent-production-v1-db`（`02c24e77-38f7-4332-806e-8c386738d809`，schema 20）
- R2：`onlyevent-production-v1-sites`
- 2026-12-29 已从提交 `4871348f` 部署 Worker `7.28.0` / Studio `8.54.0`，Worker version `552bca94-23a5-4b14-935a-f0aaf6d61da0`；部署前版本 `1e09bfc6-7c44-4541-93a1-b9322d85cc6f`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-29/d1-2026-12-29_191921.sql`
- 2026-12-29 手机端页面导航修复从提交 `01b2e426` 部署为 Worker `7.28.1` / Studio `8.54.1`，Worker version `307d8e62-8e11-4236-983b-67cc761f3e15`；回滚版本 `552bca94-23a5-4b14-935a-f0aaf6d61da0`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-29/d1-2026-12-29_194251.sql`
- 2026-12-29 购票按钮宽度对齐从提交 `891f2bef` 部署为 Worker `7.28.2` / Studio `8.54.2`，Worker version `e3dc13cb-51ff-4dcf-9abc-ec9e21c37e41`；回滚版本 `307d8e62-8e11-4236-983b-67cc761f3e15`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-29/d1-2026-12-29_201045.sql`
- 2026-12-29 制品按摊位筛选与手机卡片对齐从提交 `629c5f0f` 部署为 Worker `7.28.3` / Studio `8.54.3`，Worker version `83754ba6-648c-4e36-9a5e-894a57048b5f`；回滚版本 `e3dc13cb-51ff-4dcf-9abc-ec9e21c37e41`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-29/d1-2026-12-29_205327.sql`
- 2026-12-29 手机端添加制品按钮归位与所属摊位放大从提交 `70a5b4f1` 部署为 Worker `7.28.4` / Studio `8.54.4`，Worker version `c7dd1bd8-b1da-4fdd-99cb-b7538e05bc26`；回滚版本 `83754ba6-648c-4e36-9a5e-894a57048b5f`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-29/d1-2026-12-29_221755.sql`
- 2026-12-30 制品说明显示修复从提交 `29631491` 部署为 Worker `7.28.5` / Studio `8.54.5`，Worker version `8f78f0dd-6508-47e8-8985-5b9c792b3272`；回滚版本 `c7dd1bd8-b1da-4fdd-99cb-b7538e05bc26`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_075238.sql`
- 2026-12-30 04–08 模板遗漏字段显示修复从提交 `abe8a3c8` 部署为 Worker `7.28.6` / Studio `8.54.6`，Worker version `41769277-adb2-4772-aba5-478adbbf7216`；回滚版本 `8f78f0dd-6508-47e8-8985-5b9c792b3272`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_082548.sql`
- 2026-12-30 02 模板活动简介标题字号对齐从提交 `7a6ef995` 部署为 Worker `7.28.7` / Studio `8.54.7`，Worker version `6438fdd2-c916-4f1d-b746-5956daa899a7`；回滚版本 `41769277-adb2-4772-aba5-478adbbf7216`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_090509.sql`
- 2026-12-30 02 模板赞助商 logo 圆角与尺寸修复从提交 `ed25e6f7` 部署为 Worker `7.28.8` / Studio `8.54.8`，Worker version `68f22170-76e0-487f-b7ec-b271d031ffe4`；回滚版本 `6438fdd2-c916-4f1d-b746-5956daa899a7`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_091820.sql`
- 2026-12-30 02 模板赞助商白卡随 logo 收紧从提交 `91359c5d` 部署为 Worker `7.28.9` / Studio `8.54.9`，Worker version `3227f66b-4869-4c9e-b642-4d9e2f7e8143`；回滚版本 `68f22170-76e0-487f-b7ec-b271d031ffe4`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_092558.sql`
- 2026-12-30 02 模板活动详情图片按 16:9 画幅展示从提交 `e2937a8a` 部署为 Worker `7.28.10` / Studio `8.54.10`，Worker version `635ea500-0d0b-49c5-a56a-19d5f5ed2820`；回滚版本 `3227f66b-4869-4c9e-b642-4d9e2f7e8143`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_094918.sql`
- 2026-12-30 各模板裁剪预览按实际展示框比例修正从提交 `00496ce2` 部署为 Worker `7.28.11` / Studio `8.54.11`，Worker version `61009ddd-571c-458c-b821-7086b5c38a12`；回滚版本 `635ea500-0d0b-49c5-a56a-19d5f5ed2820`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_104545.sql`
- 2026-12-30 活动详情未上传图片时隐藏图片占位从提交 `cec6b650` 部署为 Worker `7.28.12` / Studio `8.54.12`，Worker version `a383d497-2906-440c-9979-787422ba8b3e`；回滚版本 `61009ddd-571c-458c-b821-7086b5c38a12`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_111843.sql`
- 2026-12-30 交通到达未上传图片时隐藏占位、上传后按自然画幅完整显示从提交 `d471536e` 部署为 Worker `7.28.13` / Studio `8.54.13`，Worker version `2cde02a1-3b35-4266-b711-05fa21b03029`；回滚版本 `a383d497-2906-440c-9979-787422ba8b3e`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_113812.sql`
- 2026-12-30 02 模板手机端已上传赠品票卡的虚线分隔去除从提交 `51fe9acd` 部署为 Worker `7.28.14` / Studio `8.54.14`，Worker version `71430987-62bf-4d97-b5c2-bd6b5963576a`；回滚版本 `2cde02a1-3b35-4266-b711-05fa21b03029`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_120209.sql`
- 2026-12-30 02 模板手机端嘉宾图片恢复 polaroid 内容全宽从提交 `939cab10` 部署为 Worker `7.28.15` / Studio `8.54.15`，Worker version `548183bb-41ce-475e-be1e-0a7edc2b29dd`；回滚版本 `71430987-62bf-4d97-b5c2-bd6b5963576a`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_134722.sql`
- 2026-12-30 03 模板移除指南页并从指南内容隐藏交通到达从提交 `6348d881` 部署为 Worker `7.28.16` / Studio `8.54.16`，Worker version `3ff407aa-b75a-4f80-a9e6-fd7f7067e51a`；回滚版本 `548183bb-41ce-475e-be1e-0a7edc2b29dd`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_161657.sql`
- 2026-12-30 03 模板最新公告列表左对齐从提交 `58e4f1b6` 部署为 Worker `7.28.17` / Studio `8.54.17`，Worker version `ec12baa7-eaa3-44c7-98b3-8531868607c8`；回滚版本 `3ff407aa-b75a-4f80-a9e6-fd7f7067e51a`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_162209.sql`
- 2026-12-30 03 模板社群头像改方形并铺满从提交 `687c0e80` 部署为 Worker `7.28.18` / Studio `8.54.18`，Worker version `d7eca41f-9ec1-4e24-bfc2-0ef2fcc36762`；回滚版本 `ec12baa7-eaa3-44c7-98b3-8531868607c8`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_162849.sql`
- 2026-12-30 03 模板社团 Logo 裁剪预览改圆形从提交 `678c4659` 部署为 Worker `7.28.19` / Studio `8.54.19`，Worker version `99276e66-23aa-48bb-9e44-3ef6e273728e`；回滚版本 `d7eca41f-9ec1-4e24-bfc2-0ef2fcc36762`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_163527.sql`
- 2026-12-30 03 模板制品 Tag 与心愿右对齐从提交 `23fc0458` 部署为 Worker `7.28.20` / Studio `8.54.20`，Worker version `4df19b6c-b83b-448d-8470-dcef9fa91c1c`；回滚版本 `99276e66-23aa-48bb-9e44-3ef6e273728e`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_164656.sql`
- 2026-12-30 03 模板真正删除指南中的交通到达条目并保留首页交通到达从提交 `5cf63e65` 部署为 Worker `7.28.21` / Studio `8.54.21`，Worker version `b98d5e23-fe82-4e9e-a52d-f3a1b26525d8`；回滚版本 `4df19b6c-b83b-448d-8470-dcef9fa91c1c`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_165500.sql`
- 2026-12-30 03 模板社群头像恢复 10px 圆角从提交 `27e581da` 部署为 Worker `7.28.22` / Studio `8.54.22`，Worker version `6abcfd4d-51eb-4bcd-9cdb-5f7f0bb59f24`；回滚版本 `b98d5e23-fe82-4e9e-a52d-f3a1b26525d8`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_165751.sql`
- 2026-12-30 03 模板左侧摊位列表显示社团 Logo 从提交 `1cde0a83` 部署为 Worker `7.28.23` / Studio `8.54.23`，Worker version `f7f7df89-9da8-4464-863d-e0c10096d38b`；回滚版本 `6abcfd4d-51eb-4bcd-9cdb-5f7f0bb59f24`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_170026.sql`
- 2026-12-30 03 模板制品列表卡片去掉 tag、详情卡 tag 保持从提交 `c44e19bf` 部署为 Worker `7.28.24` / Studio `8.54.24`，Worker version `34f4614f-fff1-4561-8a06-d0e16aaf10bf`；回滚版本 `f7f7df89-9da8-4464-863d-e0c10096d38b`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_170500.sql`
- 2026-12-30 03 模板票卡去掉左侧蓝边从提交 `b9106335` 部署为 Worker `7.28.25` / Studio `8.54.25`，Worker version `8243e518-fc16-4c69-962a-e8b52dad7152`；回滚版本 `34f4614f-fff1-4561-8a06-d0e16aaf10bf`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_171142.sql`
- 2026-12-30 03 模板去掉手机端空社群头像的加号从提交 `baa96a68` 部署为 Worker `7.28.26` / Studio `8.54.26`，Worker version `5d04830a-d8c4-4b0a-933b-289e5cd0531c`；回滚版本 `8243e518-fc16-4c69-962a-e8b52dad7152`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_171447.sql`
- 2026-12-30 03 模板手机端合作伙伴改三列并让 Logo 铺满从提交 `20b4ba74` 部署为 Worker `7.28.27` / Studio `8.54.27`，Worker version `e6280341-54b0-49eb-bad0-e973826ea73b`；回滚版本 `5d04830a-d8c4-4b0a-933b-289e5cd0531c`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_172135.sql`
- 2026-12-30 03 模板首页横幅轮播只显示上传的横幅从提交 `e7416b62` 部署为 Worker `7.28.28` / Studio `8.54.28`，Worker version `864a2e61-bfb8-48ea-bfa5-d7d0dd9586b6`；回滚版本 `e6280341-54b0-49eb-bad0-e973826ea73b`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_184002.sql`
- 2026-12-30 04 模板入场票按确认稿改版（米色票纸、砖红票根文字、票根印章，虚线无端点）从提交 `04945551` 部署为 Worker `7.28.29` / Studio `8.54.29`，Worker version `9a7617d7-be89-4c78-a7e6-bf9f6a95bfde`；回滚版本 `864a2e61-bfb8-48ea-bfa5-d7d0dd9586b6`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_195119.sql`
- 2026-12-30 修复 04 模板画布点选摊位/制品后误跳到隐藏的摊位页（右侧单独出来摊位内容）从提交 `f09c65ce` 部署为 Worker `7.28.30` / Studio `8.54.30`，Worker version `d796e1d1-2c14-4637-be69-c3a9aef315cc`；回滚版本 `9a7617d7-be89-4c78-a7e6-bf9f6a95bfde`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_200309.sql`
- 2026-12-30 04 模板首页内容恢复「制品」管理入口从提交 `a91b9de5` 部署为 Worker `7.28.31` / Studio `8.54.31`，Worker version `394659cc-0cc2-4640-a22d-10b3af7dadc1`；回滚版本 `d796e1d1-2c14-4637-be69-c3a9aef315cc`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_201518.sql`
- 2026-12-30 04 模板新刊与制品改每页最多12个/3行、仅显示名称与所属社团，并把首页入口改名为参展社团从提交 `775bd95e` 部署为 Worker `7.28.32` / Studio `8.54.32`，Worker version `84f12e1e-57a5-435f-8106-9deb5bbbd596`；回滚版本 `394659cc-0cc2-4640-a22d-10b3af7dadc1`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_202544.sql`
- 2026-12-30 04 模板新刊与制品加大行间距（行距 8px→20px）从提交 `51d9f6d6` 部署为 Worker `7.28.33` / Studio `8.54.33`，Worker version `87e8a1f0-7d0b-4c9d-b9b3-924cbb2be410`；回滚版本 `84f12e1e-57a5-435f-8106-9deb5bbbd596`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_204419.sql`
- 2026-12-30 修复交通路线图上传完成后右侧检查器仍显示「＋ 上传」从提交 `b3237d29` 部署为 Worker `7.28.34` / Studio `8.54.34`，Worker version `62344ed1-3d2f-42a9-9d9f-15dc0e4d049a`；回滚版本 `87e8a1f0-7d0b-4c9d-b9b3-924cbb2be410`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_205252.sql`
- 2026-12-30 04 模板社群卡片改为每行 3 个从提交 `452c05c1` 部署为 Worker `7.28.35` / Studio `8.54.35`，Worker version `f9a9c416-376b-47a2-85b8-fd68eb21771c`；回滚版本 `62344ed1-3d2f-42a9-9d9f-15dc0e4d049a`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_205925.sql`
- 2026-12-30 04 模板封底改为与封面同尺寸的整页单页居中从提交 `c15de0e3` 部署为 Worker `7.28.36` / Studio `8.54.36`，Worker version `596d49b8-a787-4bdb-8b1f-5ce3f66d3269`；回滚版本 `f9a9c416-376b-47a2-85b8-fd68eb21771c`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_210425.sql`
- 2026-12-30 04 模板手机版编辑模式恢复显示前翻/后翻/页码跳转控件从提交 `619e0ba3` 部署为 Worker `7.28.37` / Studio `8.54.37`，Worker version `543b6092-8b7d-4cb8-b5e9-b8a6ba4981d1`；回滚版本 `596d49b8-a787-4bdb-8b1f-5ce3f66d3269`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_213224.sql`
- 2026-12-30 04 模板手机版编辑模式恢复显示购票平台 CTA 并压缩票页间距使其不被翻页控件遮挡从提交 `7ccd944f` 部署为 Worker `7.28.38` / Studio `8.54.38`，Worker version `667d32ea-1248-46d9-92f9-e4385e786beb`；回滚版本 `543b6092-8b7d-4cb8-b5e9-b8a6ba4981d1`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_215440.sql`
- 2026-12-30 04 模板合作伙伴 Logo 放大为圆角方形、卡片改圆角从提交 `59bfe51f` 部署为 Worker `7.28.39` / Studio `8.54.39`，Worker version `c3a5ecbe-93a3-4175-82a8-eaf44f55d3af`；回滚版本 `667d32ea-1248-46d9-92f9-e4385e786beb`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_220009.sql`
- 2026-12-30 04 模板合作伙伴固定每行 4 个并改为等分网格、间隙 10px 从提交 `fc1f4247` 部署为 Worker `7.28.40` / Studio `8.54.40`，Worker version `b1ebf75e-0f72-450f-8265-cd0c9ff3dc25`；回滚版本 `c3a5ecbe-93a3-4175-82a8-eaf44f55d3af`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_220353.sql`
- 2026-12-30 04 模板合作伙伴 Logo 恢复与 9:5 裁剪结果一致的显示比例从提交 `67f3760e` 部署为 Worker `7.28.41` / Studio `8.54.41`，Worker version `666055b5-d0c0-4bdb-a923-deb78192f33b`；回滚版本 `b1ebf75e-0f72-450f-8265-cd0c9ff3dc25`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_221134.sql`
- 2026-12-30 修复 05 模板暖色背景上「当天节目」时间/节目名/嘉宾名仍为白色的问题从提交 `d089e4bd` 部署为 Worker `7.28.42` / Studio `8.54.42`，Worker version `c72c244d-bfb4-4940-a15e-6c50ed31709b`；回滚版本 `666055b5-d0c0-4bdb-a923-deb78192f33b`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_221606.sql`
- 2026-12-30 修复 05 模板「企划详情」标签空白（共享活动列表被首页同名挂载抢先消费）从提交 `a4872a7e` 部署为 Worker `7.28.43` / Studio `8.54.43`，Worker version `81ca2b5b-3e26-43ba-86cf-103ef0d3d412`；回滚版本 `c72c244d-bfb4-4940-a15e-6c50ed31709b`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_222135.sql`
- 2026-12-30 更正 04 模板图片比例：回退误改的合作伙伴 Logo（恢复 64×64 圆角方形），真正改为 1:1 匹配裁剪预览的是票务图片；从提交 `7080cf08` 部署为 Worker `7.28.44` / Studio `8.54.44`，Worker version `6092754c-2dcb-432c-924c-bb4eb59178fa`；回滚版本 `81ca2b5b-3e26-43ba-86cf-103ef0d3d412`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-30/d1-2026-12-30_222424.sql`
- 2026-12-31 再次更正：04 的票务图片回退为原来的 90×106 / 72×86，真正需要 1:1 的是 05 模板票务赠品图；从提交 `1d1113bf` 部署为 Worker `7.28.45` / Studio `8.54.45`，Worker version `aa10f372-da5c-41cb-a0bf-d104c8350f06`；回滚版本 `6092754c-2dcb-432c-924c-bb4eb59178fa`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-31/d1-2026-12-31_084532.sql`
- 2026-12-31 05 模板企划详情里无图卡片恢复整行文字宽度从提交 `ff4552ee` 部署为 Worker `7.28.46` / Studio `8.54.46`，Worker version `aa905d29-8bd5-4428-9bf1-221d343b8ffb`；回滚版本 `aa10f372-da5c-41cb-a0bf-d104c8350f06`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-31/d1-2026-12-31_145232.sql`
- 2026-12-31 05 模板节目表页面删除企划详情标签、重复内容及切换栏从提交 `bd46df4f` 部署为 Worker `7.28.47` / Studio `8.54.47`，Worker version `552eedf4-524b-4a42-b8d4-425af42e7173`；回滚版本 `aa905d29-8bd5-4428-9bf1-221d343b8ffb`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-31/d1-2026-12-31_150319.sql`
- 2026-12-31 05 模板手机端场地图去掉上下白边（仅无图占位保留 220px 最小高度）从提交 `dfe1504c` 部署为 Worker `7.28.48` / Studio `8.54.48`，Worker version `843eebe3-295c-433c-acee-760f571ff006`；回滚版本 `552eedf4-524b-4a42-b8d4-425af42e7173`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-31/d1-2026-12-31_151820.sql`
- 2026-12-31 后台创建活动时遇到 localStorage 已满：自动把旧项目草稿转入 IndexedDB 后重试并提示；从提交 `6586414b` 部署为 Worker `7.28.49` / Studio `8.54.49`，Worker version `ca0e0fbf-6cdd-4a2a-8243-ff3a96d4a03d`；回滚版本 `843eebe3-295c-433c-acee-760f571ff006`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-31/d1-2026-12-31_153235.sql`
- 2026-12-31 项目草稿统一迁移到 IndexedDB，localStorage 只留小型索引/设置；从提交 `dd733cab` 部署为 Worker `7.28.50` / Studio `8.54.50`，Worker version `5379b2f1-ffa0-419e-b698-e4ba396c4b42`；回滚版本 `ca0e0fbf-6cdd-4a2a-8243-ff3a96d4a03d`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-31/d1-2026-12-31_154557.sql`
- 2026-12-31 06 模板「现场企划」有图活动卡改文字在左、图片在右；无图卡保持文字整行；从提交 `1cb06440` 部署为 Worker `7.28.51` / Studio `8.54.51`，Worker version `8b545e78-b403-446e-a2c1-afb4ff249dda`；回滚版本 `5379b2f1-ffa0-419e-b698-e4ba396c4b42`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-31/d1-2026-12-31_155713.sql`
- 2026-12-31 06 模板手机首屏：移除会截短 hero 外层高度但保留 4:5 图片子元素的 max-height，修复图片盖住 TODAY'S EVENT 等文字和异常空白；从提交 `cd4557f5` 部署为 Worker `7.28.52` / Studio `8.54.52`，Worker version `ffc3555a-43a5-4c41-937b-a61000da05e8`；回滚版本 `8b545e78-b403-446e-a2c1-afb4ff249dda`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-31/d1-2026-12-31_160330.sql`
- 2026-12-31 06 模板滚动公告双端圆角统一：桌面预览框右上圆角不再裁切滚动条；从提交 `4ee23693` 部署为 Worker `7.28.53` / Studio `8.54.53`，Worker version `c0e41a92-93f7-4ffe-ac91-4e3ea4d365b9`；回滚版本 `ffc3555a-43a5-4c41-937b-a61000da05e8`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-31/d1-2026-12-31_161001.sql`
- 2026-12-31 06 模板桌面版现场企划活动卡与手机一致：有图时 16:9 横图在上、文字在下，无图保持整行文字；从提交 `4a80bc7a` 部署为 Worker `7.28.54` / Studio `8.54.54`，Worker version `7894ba8c-cb62-4d36-8497-6e20b321ec2a`；回滚版本 `c0e41a92-93f7-4ffe-ac91-4e3ea4d365b9`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-31/d1-2026-12-31_161543.sql`
- 2026-12-31 06 模板手机首屏只保留与桌面一致的右上黄色胶带；从提交 `954bb69d` 部署为 Worker `7.28.55` / Studio `8.54.55`，Worker version `bd02a32c-a4de-4475-9ebd-71c2bd4e6f5d`；回滚版本 `7894ba8c-cb62-4d36-8497-6e20b321ec2a`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-31/d1-2026-12-31_161936.sql`
- 2026-12-31 07 模板活动宣传图裁剪改为 1:1 圆形：桌面不再使用 4:5 裁剪框，活动图按钮/图片真实为 240×240；从提交 `fcf5d16a` 部署为 Worker `7.28.56` / Studio `8.54.56`，Worker version `372a091a-438f-4696-bab2-18e95b22d31d`；回滚版本 `bd02a32c-a4de-4475-9ebd-71c2bd4e6f5d`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-31/d1-2026-12-31_163120.sql`
- 2026-12-31 07 模板「今天玩什么」直接管理真实活动（4 项全部展示，不再经隐藏的 `featuredActivities` 三格映射）；删除隐藏模板 03–06 中无效的 `featuredActivities` 共 12 条，修复访客点击活动卡不切到活动详情；从提交 `3ebb58ba` 部署为 Worker `7.28.57` / Studio `8.54.57`，Worker version `53587500-88f2-409c-b2ce-c31301db0e41`；回滚版本 `372a091a-438f-4696-bab2-18e95b22d31d`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-31/d1-2026-12-31_164113.sql`
- 2026-12-31 清理模板隐藏残留：删除 02/03/04/05/07/08 无效的滚动公告数据（各 4 条，共 24）、所有模板的 `freewalk`/`itasha` 占位字段与模块标记；03/04 彻底移除嘉宾页面行（不动 `guests` 数据）；从提交 `02ca3070` 部署为 Worker `7.28.58` / Studio `8.54.58`，Worker version `a5570026-d4ce-42b9-a5aa-54447b918e8d`；回滚版本 `53587500-88f2-409c-b2ce-c31301db0e41`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-31/d1-2026-12-31_165646.sql`
- 2026-12-31 03/04 模板删除 `guests`、`participation`、`schedule` 三条数据及其模块标记/页面入口（含旧草稿自动清除）；从提交 `0ec0fa91` 部署为 Worker `7.28.59` / Studio `8.54.59`，Worker version `75a81a77-be79-4a9c-9bd9-f4dbeca6749b`；回滚版本 `a5570026-d4ce-42b9-a5aa-54447b918e8d`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-31/d1-2026-12-31_170427.sql`
- 2026-12-31 07 首页活动/嘉宾卡片的选择上下文修复：从首页点击后左侧保持选中「今天玩什么 / 同席的人」，不再跳到活动/嘉宾页面；从活动/嘉宾页面点击仍进入对应页面；从提交 `274a384d` 部署为 Worker `7.28.60` / Studio `8.54.60`，Worker version `bd198bfc-c7bd-4c69-8396-66c8523fba26`；回滚版本 `75a81a77-be79-4a9c-9bd9-f4dbeca6749b`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-31/d1-2026-12-31_202855.sql`
- 2026-12-31 07 模板场地图统一为 16:9：裁剪框与展示框都改为 16:9，移除旧的 860:220 细长比例；从提交 `09bcff66` 部署为 Worker `7.28.61` / Studio `8.54.61`，Worker version `35ecc045-6da2-4c40-93aa-f451e742994c`；回滚版本 `bd198bfc-c7bd-4c69-8396-66c8523fba26`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-31/d1-2026-12-31_203531.sql`
- 2026-12-31 07 模板手机端茶会通知上下留白统一为 28px（标题到公告列表与列表到分区底边）；从提交 `ace2ab89` 部署为 Worker `7.28.62` / Studio `8.54.62`，Worker version `4cf8f6b9-d4c0-4af4-b592-4fc6a43cf99d`；回滚版本 `35ecc045-6da2-4c40-93aa-f451e742994c`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-31/d1-2026-12-31_210928.sql`
- 2026-12-31 07 模板「查看全部活动」按钮在其分区空白中垂直居中：分区底部留白调为 28px，抵消按钮右下 4px 阴影后上下视觉间距均为 24px；从提交 `b64d2117` 部署为 Worker `7.28.63` / Studio `8.54.63`，Worker version `7433903a-d116-4e8d-b829-6214b73e4a07`；回滚版本 `4cf8f6b9-d4c0-4af4-b592-4fc6a43cf99d`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-31/d1-2026-12-31_211242.sql`
- 2026-12-31 07 模板「怎么过来」交通指南的「导航到场馆」按钮与下方路线图之间增加 12px 间距（原来手机端 0、桌面端 4）；从提交 `a059e989` 部署为 Worker `7.28.64` / Studio `8.54.64`，Worker version `015656f9-36d6-4f3c-a63f-d2159cf098ae`；回滚版本 `7433903a-d116-4e8d-b829-6214b73e4a07`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-31/d1-2026-12-31_211830.sql`
- 2026-12-31 08 模板首页「应援内容」直接展示全部真实活动（4 项），点击卡片选中左侧「应援内容」而非隐藏的「活动精选」；旧精选封面迁到对应活动；从提交 `5327060c` 部署为 Worker `7.28.65` / Studio `8.54.65`，Worker version `88bb2495-2bc9-459e-b245-a28dd637b202`；回滚版本 `015656f9-36d6-4f3c-a63f-d2159cf098ae`，部署前 D1 备份 `Documents/OnlyEvent-backups/2026-12-31/d1-2026-12-31_213848.sql`
- 2026-12-28 已从统一干净基线部署；当前生产包含 Cookie-only 会话、page-only 默认、唯一媒体引用模型与清理器
- 旧 v0 D1 已备份到 `Documents/OnlyEvent-backups/2026-12-28-pre-v1-production/`；旧 R2 `convention-publisher-sites` 保留但不再被 Worker 读取
- 旧 v0 迁移、v0 发布门、旧 staging 配置和补偿工具已移出当前源码树，归档在 `Documents/OnlyEvent-archive/2026-12-28-v0-retired/`；不再维护旧版双轨

## 已退役

- `staging.onlyevent.cn` / `onlyevent-staging` 配置不再位于当前源码，也不再作为发布目标
- 旧 staging D1/R2 如云端仍存在，只是待清理的测试资源，不是当前环境
- 旧 v0 发布路线（`release.mjs`、`db-preflight.mjs`、`staging-preflight.mjs`、`media-reconciliation.mjs`）已退役

## 当前部署与回退

- `cd cloud; npm run deploy`：直接执行 schema 检查、增量迁移检查并部署 `convention-publisher`
- `npm run db:inspect`：只读检查生产 schema/历史
- `npm run db:schema:verify`：本地校验冻结的初建基线
- Worker 可在 Cloudflare 使用历史 Version 回退；数据库不自动回滚。恢复必须先备份再在隔离库验证
- 不应对非空生产库执行 `schema.sql` 或手工写迁移历史

## 当前开关

- `page-only`：01/02/03 共享目录默认开启，显式 `oeDirectoryPageOnly=0` 仍可回退，完整 DOM 分支暂时保留
- `ASSET_REGISTRY`：默认关闭
- 未新增配额、收费、自动休眠或业务限制
