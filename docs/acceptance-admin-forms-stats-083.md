# 全量验收续跑：报名/问题/收集、数据统计、离线网站、admin异步竞态（.83）

- 2027-01-01；线上 Worker `7.28.82` → `.83`；账号 `test`，原项目 `prj_448d530a9a4e4141bda5d14d83e6d0e3` 已用原 slug `test-20270101` 重新发布并测试。
- 测试数据：原项目新增了一条自定义报名表+1条报名、1条观众提问及回复、开启社团收集+1条社团提交已通过加入摊位、离线归档文件；测试后原项目仍为已发布，后续可清理/下线。

## 发布/离线网站

- 恢复原项目 projectName=`test验收-20270101-标题规则` → `PUT /api/config` 200 → `已保存 · 云端已同步`；点击发布，对话框 slug仍`test-20270101`，`201 POST /api/sites` 重新上线。
- 后台卡片点「下载离线网站」：`onlyevent-offline-test-20270101-2027-01-01.zip`，448,189 bytes，签名504b0304，`GET /api/projects/prj_448d…/archive` 200；包含 `index.html`(223,628 bytes)、`source.html`(同字节/同sha256)、`manifest.json`（format=onlyevent-offline-archive, version1, entry index.html, source source.html）。HTML含最新活动名、内联脚本，无外链script；源备份无图片所以无图片资源。
- 解压到临时目录，用 Chromium `file://` 直接打开 index.html：1440 与390 均 title/test验收活动名/三行`test验收/活动-202/70101`/状态活动未开始，scrollWidth=clientWidth，0外网请求，0 console/pageerror。未声称带云端图片的离线归档已验证。

## 观众问题闭环

- 后台选择原项目开启提问：API GET `/questions` enabled=true，游客站左下出现 `.oe-ask-btn`「有问题？问主办方」。
- 匿名游客1440打开、skip入场、点按钮，面板 textarea placeholder「没找到答案？在这里写下你的问题」+「发送给主办方」；提交文本「全量验收测试问题：现场有寄存处吗？」页面显示已发给主办方；接口 POST 保存成功。
- 后台「观众问题」列表出现该问题（待回复）；填写回复「有，入口右侧设有临时寄存处。」默认“公开成常见问题”勾选，保存后 POST200，列表变待回复消失。
- 认证 API GET questions 返回 enabled=true, item {answer,published:true}。游客新开页面打开提问面板，常见问题区显示问题标题；点击 `<summary>` 后展开并可见答案，0错误。问题删除未执行（保留验收数据）。

## 数据统计与报告（PV，不是UV）

- 后台「数据统计」可选活动、刷新、下载报告。初次用默认 HeadlessChrome UA访问没有被计数（0），查[stats.js](file:///C:/Users/32224/Documents/GitHub/onlyevnet/cloud/src/stats.js)确认 `BOT_UA` 排除 `HeadlessChrome` 且不记 prefetch，是设计非bug。
- 用普通 Chrome UA（Windows桌面）访问 `?from=xhs` 与不带来源各一次、Android手机UA访问 `?from=wechat` 一次；每次 `/api/track` POST200。
- 再刷新统计：今天/近7天/近30天/累计=3；来源微信1、小红书1、直接访问1；设备手机1、平板0、桌面2。`GET /projects/prj_448d…/stats` JSON一致（channels wechat1/xhs1，devices mobile1/tablet0/desktop2）。
- 点击下载统计报告保存到临时备份：UTF-8 BOM CSV，活动名、导出时间、口径、累计3、wechat1、xhs1、手机1、平板0、桌面2；中文设备名与渠道token分别按报告设计。点击热度本次未触发，仍为空；没有验证其增长。

## 报名管理闭环

- 原项目后台「报名管理」→＋自定义：`201 POST …/signups`，表单id `sf_d43d341771b24eb88548b4291431214a`、token `ba7ab57697a7414baeab`；默认字段昵称(必填)、联系方式(必填)、上传图片(可选)，容量500。链接 `https://onlyevent.cn/signup/?t=ba7ab57697a7414baeab`。
- 匿名390打开：标题「报名 · test验收-20270101-标题规则」；空提交提示「请填写：昵称」，无POST；填昵称「全量验收游客」、联系 `acceptance-test@example.com`，可选图不传 → `201 POST /api/signup/…`，显示「已提交 主办方审核后会联系你」。favicon 404为非功能资源，无pageerror。
- 后台稳定等待后显示共1份/待审核1/还可提交499；点「查看报名」后 `.signup-entry` 显示昵称、联系方式、图片—、待审核。点击通过 → 状态「已通过」、按钮变拒绝/取消录取/删除，汇总为共1份、待审核0、已录取1人（不限名额），0错误。
- 导出名单 button 下载 `报名.csv` 159 bytes，UTF-8 BOM，列 `提交时间,昵称,联系方式,上传图片,状态`，行值分别对应全量验收游客/acceptance-test@example.com/空/已通过。未测试拒绝/取消/删除、名额满额候补、图片上传报名。

## 报名/问题 admin 异步竞态缺陷与 .83 修复

- 复现：打开「报名管理」选中原项目（`selectOption`触发load）后很快又点「刷新」；在慢响应期间多次load返回顺序反转，旧 `loadSignups` 仍执行 `root.innerHTML=...`，把已打开并渲染的 `.signup-detail`（共1份、昵称等）整块清空回 base 卡片；网络 entries已200、有无报错，UI却空白。切项目时旧响应也可能覆盖新项目数据，属真实缺陷。
- 同类 `loadAsk`/问题开关也存在旧响应晚到覆盖当前DOM的风险。修复：`admin/signups.js`增加 `loadSignupsSerial` 与 `isCurrent`，每个 await 后丢弃非最新 load；消息/checkbox回滚只允许当前load；创建/删除/审核后的 reload 仅当前有效。`admin/ask.js`同加 `loadAskSerial`，问题读取/开关保存/删除/回复重载都受守卫。注意外层谓词改名 `isCurrent`，renderEntries里页码 `current` 保持整数，避免变量遮蔽。
- `.83`提交 `960f3fc6`，Worker `7.28.83` / Studio `8.54.83`，Worker version `96a89f30-5ba1-4685-8c05-37c350a36855`，回滚 `d4e2843f-3845-43e0-bb1a-d9dfea006fa2`；部署前 D1 备份 `d1-2027-01-01_105527.sql`。wrapper/健康/schema20通过。
- 确定性回归：把原项目请求挂起4秒，立即切到无报名表的完整包导入副本拿到新响应（空态）；旧原项目响应晚到后 selection仍是副本、signup cards=0、无原始报名卡片，0错误。正常节奏再看原项目：`.signup-entry`显示；通过后统计更新正确。之前同项目两个请求的测试时序不可判定，未用它作为守卫证据。

## 社团收集闭环

- 原项目「社团收集」点开启：`200 POST …/collect`，返回 form.token `dc4afa01046247e6bb0a`、open:true；后台显示填写链接、收集中、关闭收集、换新链接。链接 `https://onlyevent.cn/collect/?t=dc4afa01046247e6bb0a`。
- 匿名390打开：标题「test验收-20270101-标题规则 · 社团信息填写」，字段社团名称(必填)、类型、一句话介绍、社团标志图片≤5MB、联系方式(必填仅主办方可见)、摊位制品最多8件。填社团名称「全量验收社团」、联系 `acceptance-club@example.com`，不填图片/制品提交 → `201 POST /api/collect/dc4a…`，页面「提交成功」。
- 后台刷新显示待审核条目（全量验收社团、01/01 11:02、联系方式、摊位号输入、通过并加入摊位/不通过/删除）。第一次点通过后2秒内无响应即结束脚本，误以为没成功；稍后只读 API 查询确认实际已成功：entry status=approved，config.booths从3→4，新增 `{id:"collect-ce_05bd038e875a4478b8ae6180cec73b14", no:"", name:"全量验收社团", type:"",intro:"", products:0}`，id由entry生成，无重复。实际未填摊位号所以no为空；带号审批/拒绝/恢复待审未测。
- 该批准提示还要求回编辑器「更新网站」；本次未再更新公开站，因此摊位只在云端草稿config，公开旧HTML可能尚未显示。未验证完整发布同步。

## 报名状态边界与清理（同 `.83`，追加）

- 对已通过的那条“全量验收游客”记录（`.signup-entry`）真实点击：取消录取 → 状态「已取消」，汇总已录取0；重新通过 → 已通过，已录取1；拒绝 → 已拒绝，按钮只剩通过/删除，已录取0；恢复通过 → 已通过/已录取1。每步 POST `/entries/se_8365540e…` 返回200，按钮组合随状态改变正确，0错误。
- 删除该记录：confirm「删除这条报名？」→ DELETE entries 200，详情变「还没有人报名。」；再点报名表「删除」：confirm「删除这个报名表和里面的全部报名？」→ DELETE signups/sf_d43d…200，root报名卡0（删除后重新加载的空态异步，随后确认服务端无该表）。验收报名表及提交已清理，不留测试报名。
- 仍未测的报名边界：拒绝/取消后导出、人数名额上限/候补流程、带图片上传项和 `cloudMediaUrl` 图片值导出。

## 收集关闭/重开/换链（同 `.83`，追加）

- 原项目收集开启状态有1条「已加入摊位」的验收社团。点「关闭收集」→ UI「填写链接 已关闭」/按钮变「重新开启」，已有条目保留；匿名访问旧链接 `?t=dc4afa01046247e6bb0a` 页面 HTTP200 显示「收集已结束 主办方已关闭填写，需要补充请联系主办方。」（并未POST）。
- 点「重新开启」→ UI「收集中」，旧链接再次显示正常表单（HTTP200）；再点「换一个新链接」→ confirm「换新链接后，已经发出去的旧链接会马上失效。继续吗？」→ API token 变为 `9fc97ae804bf4af7baf2`、open=true、既有 entry 仍 approved；新链接正常显示表单200，旧链接变为 HTTP404「这个征集链接无效」。
- 仍未测的收集边界：带摊位号审批保存到booth.no、拒绝→恢复待审、带制品/图片提交、关闭状态下直接POST拒绝、导出CSV具体列值。当前收集 token 为新 `9fc97a…`，既有 approved 条目/摊位仍保留。

## 仍未完成 / 后续

- 报名：名额上限/候补流程、带图片上传项/图片导出；无表后异步空态最终确认。收集：带摊位号审批保存、拒绝/恢复待审、带制品/图片提交、导出CSV列值。
- 观众问题编辑未测；关闭/重开/删除与booth点击热度在下面追加验证；统计 product/ticket 点击、跨日/时区边界、更多设备类别等未造数；报告只验证当前数据与口径。
- 账号最终清理：原项目现为发布态并含验收数据（报名表已删；观众问题已删且入口已关闭、收集已通过并新增无号摊位、collect token新），另有3个测试副本；应保留证据后决定下线/清理/保留原件。全量目标保持 active。

## 观众问题关闭/重开/删除（同 `.83`，追加）

- 此时原项目问题开关 enabled=true，items含1条已公开回复。在后台取消勾选 `#askEnabled`：无重新发布，API立即 enabled=false，消息「已关闭。」；匿名重载游客网站 `.oe-ask-btn` 从1变0。再次勾选 enabled=true，游客按钮恢复1。
- 在列表点该问题 `data-delete`，confirm「删除这条问题？」→ GET questions 返回 `{enabled:true,items:[]}`、askList空。游客重载后提问按钮仍在，但打开 FAQ 不再有该问题/回复。最后在后台取消勾选，`enabled=false`（测试问题已清理，后续发布不显示提问入口）。0 pageerror。
- 仍未测：编辑公开回复、公开/隐藏切换、观众再次提问多题列表、删除后帖子计数等。

## 统计点击热度（同 `.83`，追加）

- 普通Chrome UA 再次匿名访问首页并点击导航「摊位」→URL仍在首页hash路由，摊位卡元素 `[data-booth-id]` 可见3个；点击第一个 A01「星屑工房」卡片后 `/api/track` 收到2次成功（view + booth click）。
- 重新读 `/stats`：今日/累计由5变6；`clicks.booth=[{key:"b1",label:"星屑工房",views:1}]`，product/ticket数组仍空。游客点击热度已真实记账。
- 另一次带 `?from=direct-test` 访问使统计 total 5、channels新增 direct-test:1（有效渠道token）。之前 Headless 的访问仍不计数，继续符合BOT_UA口径。
- 仍未造数验证：product/ticket 点击热度（需先进入对应可追踪列表）、跨日重置/北京时间边界、渠道token长度/非法字符拒绝、超过30天后滚动窗口。

## 报名名额/候补真实闭环（同 `.83`，追加）

- admin 新建自定义报名表 `sf_ae969aea4fd74d99b5d4998db14ad5f0`（token `160c5b9201eb45ddb3b7`），在「修改内容」将标题改为「名额候补验收报名」、录取名额=1、勾选「满额后接受候补」保存：POST signups 更新200，config `{admissionLimit:1, allowWaitlist:true}`。原默认三字段昵称/联系方式/上传图片保留。
- 匿名甲（候补测试甲/wait-a@example.com）提交 → `201 {ok:true,waitlisted:false}`，页面「已提交…」。后台显示共1/待审核1/已录取0 / 1人；查看报名后通过 → 已通过，汇总「已录取1 / 1人，接受候补」。
- 匿名乙（候补测试乙/wait-b@example.com）提交 → `201 {ok:true,waitlisted:true}`，页面明确「候补报名已提交」。后台查看2条：乙=待审核 · 候补，甲=已通过。乙按钮仍有通过/拒绝/删除。
- 在已录取1/1时点乙通过：POST 返回 **409**，后台消息「录取名额已满」，乙仍待审核·候补，无错误崩溃。
- 取消录取甲（200）：甲「已取消」，汇总已录取0 / 1人。再通过乙（200）：乙「已通过 · 原候补」，汇总已录取1 / 1人、接受候补；合计共2份、待审核0。
- 0 console/pageerror。测试结束后 DELETE 名额报名表200（连带2条报名），GET signups forms=0，后台显示「还没有报名表」；测试记录已清理。带图片报名的候补/审核/导出列仍未验证。

## 社团收集：带摊位号/制品审批、拒绝恢复、导出（同 `.83`，追加）

- 用换新后的有效链接 `?t=9fc97ae804bf4af7baf2` 匿名390再提交B：名称「全量验收社团B」、类型「原创插画」、简介「带制品的收集验收社团」、联系方式acceptance-club-b@example.com、一件制品名称「验收徽章」价格「¥25」。POST201，页面提交成功。首次追加脚本在输出时变量拼错但提交已完成；只读API确认仅1条B pending，未重复提交。
- 后台原项目「社团收集」显示2个条目：B待审核且卡内展示「验收徽章 ¥25」；A已加入摊位。给B填摊位号`Z99`点「通过并加入摊位」：POST entries/ce_0fb8…200，UI变已加入摊位，消息「已加入摊位：全量验收社团B（Z99）。记得回编辑器点更新网站。」；云端config booths含 `{id:"collect-ce_0fb8f6…",no:"Z99",name:"全量验收社团B",logo:"",type:"原创插画",intro:"带制品的收集验收社团",products:[{id:"oe-my…",name:"验收徽章",tag:"",price:"¥25",note:"",image:""}]}`。0错误。
- 匿名提交C「全量验收社团C」201→后台待审核→点不通过：POST200，状态「未通过」，按钮有恢复待审/通过并加入摊位/不通过/删除→点恢复待审：POST200，回待审核→点删除：confirm「删除这条提交？删除后找不回来。」，DELETE entries/ce_692c…200，C从列表消失，A/B保留。0错误。
- 后台「导出名单」下载 `test验收-20270101-标题规则-社团名单.csv`，340 bytes，UTF-8 BOM；列「摊位号,社团名称,类型,介绍,联系方式,制品,状态,提交时间」。A行摊位号空、状态已通过；B行 `Z99,全量验收社团B,原创插画,带制品的收集验收社团,acceptance-club-b@example.com,验收徽章 ¥25,已通过`，与API/UI一致。
- 收集仍开着（token `9fc97a…`），已有A/B两条已通过；C已清理。未测：拒绝后导出是否含未通过/是否按状态过滤、带图片logo/制品图片、公开站更新后显示新摊位（审批后提示需回编辑器更新网站）。

## 带图片报名上传/后台查看/CSV导出（同 `.83`，追加）

- admin再次新建自定义表 `sf_e1e547ddf8cc4d33915a2c6ec2b356cd`（token `4f3ee7d74c974b708b2e`，默认昵称/联系方式/可选图片字段）。匿名390填「图片报名验收」/acceptance-image@example.com，选择真实2730-byte `oe-red.png`：等待约4s，页面显示「已选择 oe-red.png」；未选择时无图片错误。上传完成时产生 `201 POST /api/signup/4f3ee7…/image`，随后提交 `201 POST /api/signup/4f3ee7…`，页面「已提交」。控制台唯一错误是favicon 404，无pageerror。
- 后台查看该报名：`.signup-entry`有「上传图片」缩略图 `<img>` 与外链`<a target="_blank">`，链接为 `https://onlyevent.cn/media/uploads/signup/prj_448d530a9a4e4141bda5d14d83e6d0e3/4ddccd3e-0acc-4154-ad0c-4ec059c76fb8.webp`。详情API answers：fieldId f3, value `/media/uploads/signup/prj_448d530a9a4e4141bda5d14d83e6d0e3/4ddccd3e-0acc-4154-ad0c-4ec059c76fb8.webp`；fields中f3 image=true。
- 直接 GET 该媒体：onlyevent.cn 根域200 `image/webp` 520 bytes；`test-20270101.onlyevent.cn` 同路径也200 image/webp 520 bytes。说明PNG已转WebP且报名媒体可跨域读取（鉴权/隐私由随机URL承载，未进一步测试越权）。
- 报名详情「导出名单」：`报名.csv`，UTF-8 BOM，列为提交时间/昵称/联系方式/上传图片/状态；图片列输出上述 `/media/uploads/signup/…webp` 内部路径（不是完整URL），昵称/联系方式/待审核正确。随后通过后台删除报名表（confirm「删除这个报名表和里面的全部报名？」），GET signups forms=0，清理该测试报名。
- 仍未验证：必填图片项缺图拦截、非法mime/超大文件/尺寸限制、上传后取消提交是否产生孤儿媒体、删除表单后媒体对象是否回收、公开报名已完成端再查看等。
- 补充只读查证：删除报名表/记录后立即 GET 该 WebP 仍为200/520bytes。核对 `cloud/src/media/model.js`：signup媒体以统一公共表单 `scope:'collect'`、`scopeId:entryId`登记；删除表单/条目的SQL确实删除该scope引用。`media/cleanup.js`对无引用对象采用7天宽限后回收，所以立即200是预期lease，不是错scope或未清理。未做7天后物理回收的时间验证。
