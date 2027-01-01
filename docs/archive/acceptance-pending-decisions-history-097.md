# OnlyEvent 全量验收：待用户决定事项

> **历史过程归档（2027-01-01，冻结于 .97）。** 下方旧17条中的产品决策已全部裁定/实现或归入已接受限制；不得再把它们当作当前待决问题。当前清单见 `docs/acceptance-README.md`。

> **2027-01-01 用户最新裁定（覆盖下面旧“待决”状态）：** A1保持现状关闭；A3实施“图片直接更换+重新裁切（原始可用时）”；A5关闭，保留输入会话合并；B10 02首屏增加轻量滚动提示、保留原美术；B11 01日期留空显示DAY1/DAY2且不写真实日期；B12补本地预览路由并独立验证；C14极限规模/无障碍分级、不做全上线门槛；D15按实测更新；D16准备真人盲测；D17关闭。后续按8轮收尾，旧未决列表将在文档整理轮替换为四清单。

最后更新：2027-01-01，候选版本 Worker `7.28.74` / Studio `8.54.74`。
这里只放**需要产品/用户选择**或**需要测试环境授权**的事项；已确认并修复的缺陷见对应验收报告。全量验收未完成。

> **2027-01-01 用户裁定记录（已按 `.76–.78` 实现，不要再作为待决项询问）。** 用户明确：双标签页覆盖不管（A1 关闭，不改策略）；双端主图独立、删除只清当前端、手机继承桌面且不自动复制字段、提供恢复使用桌面主图（A2 关闭）；标题分活动名称/主视觉标题/项目名称/品牌名称/分享标题，主视觉与分享默认继承、允许自定义后不被覆盖、提供恢复使用活动名称，01 保留三行（A4、B6 关闭）；统一术语「活动=整场，现场企划=具体活动，社团/摊位/摊位号，制品/嘉宾/场地图/主视觉/项目」（B7 关闭）；添加先临时编辑、空内容取消不留记录、placeholder 不存数据、新社团不自动生成空白制品（B8 关闭）；手机增大触控区域、加折叠提示、提供编辑/预览切换（B9 关闭）；图片面板打开后最多约3次Tab到上传、Esc回焦点（C键盘焦点项关闭）；320 标题按场景处理，后台列表可两行截断且可查看全名，编辑输入完整可改，游客标题按模板换行/适度缩放，导航可省略，分享保留完整数据（C13 关闭）。实现与实测详见 `docs/acceptance-product-rules-077-078.md` 与 `docs/acceptance-usability-076.md`。仍未关闭：A3、A5、B10、B11、B12、C14；D15 部分推进（2027-01-01 后续）：test 账号登录、新建、改名/云同步、生命周期手动进行中并恢复自动、发布/公开访问、下线、草稿/已发布备份导出已验证；见 `docs/acceptance-test-account-lifecycle-078.md`。
>
> **2027-01-01 全量验收续跑进展（仍不能关闭全量目标）：** 验证了备份 JSON 导入恢复、完整项目包 ZIP 导出/导入（本次无图片）、复制项目、回收站移入/恢复。期间发现云端保存仍用 eventName 覆盖 projectName 的真实缺陷，已在 .81 Worker 修复；复制路径的 projectName 同步在 .81/.82 修复并真实回归，详见 `docs/acceptance-cloud-project-name-and-import-081-082.md`。D15 仍未完成：带图片的完整包恢复、永久删除/自动到期、报名/统计/问卷/收集、协作等尚未测；A3、A5、B10、B11、B12、C14 仍开放。B10 折叠提示已改善，但首屏留白本身未压缩。
>
> **2027-01-01 全量验收续跑（第三批 `.83`）：** 已实测观众提问→回复公开→FAQ、单条自定义报名→匿名提交→查看/通过→CSV、普通UA数据统计/报告、开启社团收集→提交→通过→云端booth、离线网站ZIP file://运行、原项目重发布。期间发现 admin 报名/问题页面旧异步响应覆盖新项目数据，`.83` 加入序列守卫并确定性回归。见 `docs/acceptance-admin-forms-stats-083.md`。D15 仍有：报名拒绝/取消/删除/名额候补/图片、收集关闭/换链/拒绝/带摊位号、统计点击热度、永久删除/自动到期、带图完整包等未测；A3、A5、B10、B11、B12、C14 unchanged，全量目标 active。
>
> **同批追加：** 报名取消录取/重新通过/拒绝/恢复/删除记录/删除报名表已通过并清理；社团收集关闭→重开→换新链接控制已验证（旧链失效、条目保留）。仍未测名额/候补/图片报名/制品收集/带号审批/点击热度/带图完整包等，见083报告末尾。
>
> **同批再追加：** 观众问题关闭/重开无需重发布、删除清空 FAQ 已验证并最终关闭入口；统计 booth 点击热度已真实记账（星屑工房 views1，total6）。仍未测名额/候补/图片报名、收集拒绝/带号/制品、product/ticket点击、跨日统计、带图完整包等。
>
> **报名名额/候补已补测：** limit=1+接受候补，甲通过占满1/1；乙提交201 waitlisted true并在后台显示待审核·候补；尝试通过乙409「录取名额已满」；取消甲后通过乙→「已通过·原候补」。表单与2条记录已清理。仍剩带图片报名/候补导出列、收集拒绝/带号/制品、product/ticket点击、跨日统计、带图完整包等。
>
> **收集边界已补测：** B 带类型/简介/制品提交，后台摊位号 Z99 通过，cloud booth字段一致；C拒绝→恢复待审→删除；社团名单 CSV 340bytes含A/B，B Z99/验收徽章¥25正确。仍剩带图片报名/候补导出列、收集带图/关闭后导出状态、product/ticket点击、跨日统计、带图完整包等。
>
> **带图报名已补测：** 匿名PNG上传自动转WebP（520bytes image/webp），报名条目缩略图可打开，根域/游客域GET200；CSV图片列输出内部媒体路径；已删除测试报名表。仍剩必填图/非法文件/孤儿媒体/删除回收、收集带图、product/ticket点击、跨日统计、带图完整包等。
>
> **带图完整项目包已补测并修3层缺陷（`.84–.86`）：** 先给副本Studio上传PNG并导出79,610-byte ZIP（manifest/内嵌3492-byte WebP hash一致）。真实导入暴露：渲染dedupe按metadata误吞4新副本→`.84`只按稳定ID去重；sync未注入uploadCloudImage导致inline data URL保存云端→`.85`注入；replaceInlineImages的`fetch(dataURL)`被CSP connect-src阻止→`.86`用atob构造Blob。最终同一ZIP导入：8本地卡→reload自动4 POST项目+1 POST upload+4 PUT config；hero转https媒体URL、GET200 image/webp3492 bytes且sha256与归档内嵌一致，字段保真，0warning/pageerror；已清理导入副本回到原4。未测多图/其他图片格式/导入后重发布的页面实际显示。
>
> **收集带图与公开更新已补测：** 匿名提交D含logo+制品图→2×collect/image201、最终201；后台Z98通过；booth logo/products.image均webp520且GET200。回Studio「更新网站」PUT sites200；公开摊位页6卡含D Z98，logo/详情制品图均natural800×600可见，0pageerror。未测收集图非法/必填/大文件、关闭态上传、重置后旧媒体、导出图列。
>
> **回收站与product热度已补测：** `prj_df` UI移入→回收站显示可恢复30天→永久删除confirm→DELETE+purge200，active4→3，旧ID config404 PROJECT_NOT_FOUND。`prj_e333` UI移入→#binEmptyBtn→active3→2，最终仅原件+带图副本。普通UA切制品目录点「图片徽章」→clicks.product views1，booth b1/D各1；ticket无可见链接仍空；自动到期/跨日未测。
>
> **多步撤销已补测：** 副本Studio主视觉同一字段在同一inspector连续input合并为1个历史点（field.js started会话设计）；重新打开inspector形成3个checkpoint，undo true值依次三→二→一→空、redo回一→二，分支输入后redoDisabled且撤销回步骤二。最终回基线空并云端config确认heroImage/其余字段未损。80步/4MB淘汰/跨刷/多字段交错未测。
>
> **收集图片校验已补测：** 非图片(txt/全0伪PNG)被内容校验拦截无请求并保留已填名称；有效PNG原始>5MB经自动转码后POST image201成功（页面提示不超过5MB、自动转WebP；压缩后字节/服务端限制未核实）。未提交表单，无新条目。真实解码后WebP仍超限/损坏图/中断/放弃清理未测。
>
> **最终清理已做：** 原项目社团收集关闭（open=false，既有A/B/D3条保留）；带图副本prj_67移入回收站后永久删除。云端active最终1=仅原项目prj_448（仍已发布test-20270101，报名表0、问题入口关闭、资料3）；回收站空；其余验收副本均已purge。仍有上列多项未测，全量目标active，未标完成。详见 `docs/acceptance-final-account-cleanup-086.md`。
>
> **ticket点击热度已补测：** Studio购票平台临时设同源ticketUrl（陈旧本地态时出现「云端有更新，已暂停同步」且无PUT；重载后成功PUTconfig200并已同步、更新网站PUTsites200）。普通UA公开票务点击2个可见链接之一→track POST×2均200→stats.clicks.ticket key ticket label「前往官方售票平台 ↗」views1，total9。测后清空ticketUrl并更新网站，公开可见链接0。跨日/同一目标重复点击>1未测。
>
> **主视觉撤销后inspector陈旧缺陷已修（`.87`）：** `.86`真实上传→移除→撤销后cloud hero恢复但panel仍「尚未设置主图」且无移除按钮，重开才正常；根因historyRestore不重绘hero图片panel。`.87`提交`c2079749`在restore检测hero panel并走openFieldInspector('heroImage')重开。回归上传dc1c4fb8…→移除空→撤销同URL且panel显示移除→再移除回空，0错误；其它banner/集合图片撤销未逐一测。
>
> **场地图同类inspector陈旧已修（`.88`）：** `.87`场地图上传→移除→撤销后cloud venueMap.image恢复同URL但panel仍＋上传，无#removeImage；`bindHistoryRestore`不认#addMoreMap。`.88`提交`aa6dbfa1`注入openImageInspector并在restore对#addMoreMap重开venueMap.image。回归撤销后panel显示移除，再次移除回空，0错误。其它guide/票券/社团制品图片撤销重绘未逐一测。
>
> **撤销图片inspector重绘泛化（`.89`）：** collectionMedia记录openImageInspector最后path，getter传入bindHistoryRestore；当前#replaceImage窗口按记录path重开，map真实回归通过，hero保留单独分支。提交`336ae130`，version e3eefc4e…；map上传→移除→撤销后panel恢复移除并清理回空。guide/票券/嘉宾/社团制品等未逐一手测，同代码路径。
>
> **统计报告CSV已含点击热度（补充）：** 后台页面购票链接1次；CSV含星屑工房社团1、D社团1、图片徽章制品1、前往官方售票平台↗购票链接1。并确认 `ticketUrl=""`、`tickets[0].image=""`、`heroImage=""`、`venueMap.image=""` 无测试美术残留。票务赠品图item inspector的撤销实验因保存冲突/不稳定未取得可重复结论，未判为bug，未列通过。
>
> **guide item图撤销已补测：** 观展指南「交通到达」item图上传cloud370d6515…webp→移除→撤销恢复同URL且inspector正确重显移除→清理回空，0错误。票务赠品图item多次尝试仍不稳定（一次面板移除但save暂停、cloud空；后续重试无PUT/回到上传），云端从未写入，未判bug未列通过。
>
> **票务赠品图补充观察（未定论）：** 读studio-image-cropper确认ticket图片在非book模板会跳过iframe的replaceStateCommand（仅预览发送），仍应finishSave后重开item；无证据该分支导致保存异常。去掉响应体诊断日志、延长初始等待后再次尝试时，票务管理打开后item inspector尚未就绪即断言失败，未真正上传，不构成行为证据。最终只读核对云端 version仍2027-01-01T05:02:57.504Z，projects1，ticket0image/guide0image/heroImage/venueMap.image/ticketUrl全空。票务赠品图撤销/上游保存仍未验证；需要稳定可重复复现后再判断是否缺陷。
>
> **多图片完整包已补测（`.89`）：** 原件含收集D logo/制品图导出23,245-byte ZIP：manifest/project.json+2张520-byte WebP的sha256全部匹配，project.json含两处引用。同context导入提示1项目2图片；reload后新remote prj_e394…出现2次POST upload201，新config D logo=516efc7f…、product=758c2acd…均https WebP520 GET200，hasData:false，字段还原，0warning/pageerror。测后新copy已purge，projects/localStorage回1仅原件。多项目多图/各类格式未测。
>
> **转码后仍>5MB已实测：** 15.3MB高熵2200×2200 PNG上传收集logo：约2.3秒提示「图片转换后仍超过5MB，请换一张小一点的图片」，无image上传请求/0错误/未提交。补零小图之所以成功是转码后变小，不矛盾。测后收集恢复关闭，entries3 A/B/D不变；真实大尺寸/损坏图/中断等仍未测。
>
> **含图离线归档已补测：** ZIP458,217bytes含index/source/manifest+两collect WebP520，hash全部匹配；HTML相对assets无远程/data。file:// Chromium1440/390 D卡logo/详情两图natural800×600，0外网请求/0错误，390无横向溢出。测完后再次Studio更新网站200，后台「有未发布修改」回到「已发布」，云端/公开站一致；账号仍1原件。
>
> **票务赠品图item已最终确认通过：** 之前不稳定源于测试等待/缓存；等`button[data-open-item="0"]`可见且inspector含普通票再操作，并刷新本地config版本后，上传真实PNG成功 cloud ticket0.image=3fd9fdeb…webp且save云端已同步。移除→cloud空；撤销→同URL恢复且inspector正确重显`data-remove-media="tickets.0.image"`移除；再移除清理空。0pageerror。此前的未定论记录保留作过程，不列缺陷。
>
> **多项目多图归档已补测：** admin复制原件得临时带图副本`prj_241…`（异步pending需清理元数据后reload回云副本），导出2记录+2唯一WebP share keys：43,288 bytes、records2、project.json40309、hash全匹配。导入同ZIP提示恢复2项目2图片→cards2→4→新prj_d055与prj_c1c8各4次upload共201；各项目D logo/product皆https GET200 webp520，hasData:false，0warning/error。测后清理所有副本回原件1并再次更新网站200→已发布。每项目不同图/更多记录未测。
>
> **最终状态审计：** projects1仅原件；eventName/projectName/brandName正确，heroImage/mobileHeroImage/venueMap.image/ticketUrl/tickets[0].image/guide0.image全空；booths6（原3+A无号+B Z99+D Z98）；signupForms0，questions enabledfalse/items0，collect openfalse entries3 approved。admin卡片已发布，公开站HTTP200。保留验收数据为证据；全量目标active。
>
> **损坏PNG错误提示已中文化（`.90`）：** broken.png在收集表选图时0上传请求但显示英文The source image could not be decoded.；`.90`提交0546eced在public-form-image仅解码异常转中文「图片已损坏或无法解码，请换一张图片」，其它中文校验保持不变。回归坏图中文提示0请求，有效PNG仍201，收集恢复openfalse entries3。0pageerror。

## A. 风险/数据语义（优先）

1. **双标签页并发编辑的冲突策略（本地已复现）**
   - 同浏览器两个07编辑器：A先改并保存，B仍显示旧状态；B再保存会把A的整份修改覆盖。A还显示“已保存”，两边无冲突提示。
   - 生产云端同步/双设备尚未验证（未登录）。需要选择：接受最后写入覆盖？还是增加刷新提醒/冲突提示/锁定/合并。
   - 证据：`docs/acceptance-two-tab-conflict.md`。这是待定策略，未自行改。

2. **移动端主图的“移除”是否应同时清除手机主图**
   - 07上传桌面主视觉后自动生成 mobile 裁切（数据不同）；桌面点“移除”只清 `heroImage=0`，保留 `mobileHeroImage`。代码说明是独立设备图设计；UI没有解释。
   - 需要选择：保持设备独立并在UI说明，还是桌面/手机任一移除即同时清空？证据：`docs/acceptance-image-reverse-undo.md`。

3. **已有图片只能先移除再上传，不能直接替换/重新裁切**
   - `mediaFieldHtml` 注释明确“When an image exists, no replace/crop button is generated at all”。是否接受额外操作，或增加“更换/重新裁切”并保留取消。
   - 证据同上（反向操作报告）。

4. **01 的三行标题、项目名与站内品牌不同步**
   - 01没有单一活动名称字段；改“第一行/第二行/第三行”会更新主视觉h1，但左边项目名、站内顶部品牌仍 `BILIBILI ONLY`，找不到入口。
   - 需要决定：这是01刻意的主视觉模型，还是要提供全局名称/同步品牌并说明差异。证据：`docs/acceptance-blind-round3-01-05.md`。

5. **连续输入后一次撤销回到整段原值**
   - 同一标题两次输入（间隔280ms或1秒）后，一次撤销直接回到最初值、按钮随即禁用；可能是按输入会话合并。若期望逐步撤销，需要另定。证据：`docs/acceptance-inspector-double-click.md`末尾。

## B. 新手体验/术语（产品取舍）

6. **标题入口不统一、且多数不在“基本信息”**
   - 01是三行主视觉；02/05/06/07/08在“主视觉/活动名称”；03/04只能猜点画布大标题；基本信息只有时间、场馆、导航、配色。是否统一入口或加明显“点击改标题”提示？

7. **同一个对象多套叫法**
   - 02/03/04：“摊位/参展社团/社团名/活动精选”混用；06：任务说现场活动，界面叫现场企划/活动标题；01活动/日程/活动详情混用。是否需要统一术语和帮助文案？

8. **添加按钮立即生成默认内容，并自动带占位子项**
   - 点“添加摊位”马上新增“新摊位”+1个默认制品（02/03/04）；点“添加自定义活动/现场企划”马上新增“新活动”；没有先填写或确认。是否保留默认骨架，还是弹命名/确认？是否只留一个空对象而不带空制品？

9. **手机操作入口和目标尺寸**
   - 390首次只看见“首页”，需再点展开宫格；390没有桌面/手机画布切换（拓到1440才有）；首页/放大镜等目标约40×30，返回~32×32，相邻仅4px。是否需要帮助提示、增大触控目标或调整切换入口？

10. **02首屏大面积留白看起来像坏页**
    - 要画布内滚下去才发现内容；是否压缩首屏或给滚动提示？

11. **01新增日程的“日期/DAY”值**
    - 盲测报告新建记录日期输入为空但画布显示 DAY 1，未独立复核定性；可考虑默认值可见/一致。

12. **本地预览404与真实发布预览**
    - 所有模板的“预览”新标签在本地 `/preview?…` 返回 not found；本地没有该路由。需要提供可访问的隔离预览环境，才能判断生产预览的真实体验和401/空数据等边界。

## C. 无障碍/边界

13. **320px长条目 inspector 标题仍两行后截断**（390已完整显示）。接受小屏残余，还是继续缩小/增加行数？

14. 其它非功能指标是否需要正式门槛：S05（500社团/10000制品）、真实浏览器125%/150%菜单缩放、手机虚拟键盘、微信内置浏览器、颜色对比、屏幕阅读器、超长页/大资料内存预算。目前仅探索或首批，不能宣称达标。
- **键盘上传的焦点顺序**：07纯键盘可以上传（从主视觉Shift+Tab18到上传→Enter→Tab6到确定→Enter），但正向Tab先进入画布可编辑标题，会把右侧主视觉 inspector 切为文字编辑并移走上传按钮；是否调整焦点管理或Tab顺序？证据：`docs/acceptance-a11y-keyboard-upload.md`。

## D. 需要用户提供环境/授权（否则无法继续）

15. **隔离测试账号、测试域名、可写测试后端**：目前本地 `/admin/` 只到登录/注册页，没有账号API；无法测试导出备份、导入恢复、ZIP、发布/重新发布、游客报名、统计、复制下一届、下线回收站、云端多标签/跨设备冲突。未创建生产账号、未写生产数据。证据：`docs/acceptance-share-preflight-consistency.md`。
16. **真人盲测预算/招募**：AI盲测已覆盖8模板（10独立会话），但真人盲测尚未开始（按约定等自动与AI收敛后）。
17. **ChatGPT外部咨询**：之前ChatGPT应用授权超时、网页不可达，没有取得GPT意见；若仍需要此项，请重新授权或提供可用入口。

## 已确认且已修复的缺陷（非待决）

- 上传损坏图片会开空裁剪窗 → `.71` 打开前 decode 并 toast。
- 保存防抖180ms内刷新会静默丢修改 → `.72` beforeunload 确认。
- 双击删除嘉宾的第二击会误取消下一位的参与关系 → `.73` inspector ghost-click 防护。
- 05手机主视觉撤销/重做后输入框残留旧值 → `.74` 同步 data-sync-path。

> **收尾第1轮图片直接替换（.91–.92）：** 有图时显示“更换图片”+“移除”，真实hero桌面红/手机蓝初始；取消选择/裁切取消均保留原图，绿色替换只改桌面不影响mobile，撤销恢复原桌面URL及缩略图。模拟上传abort发现.91会回退dataURL污染hero（7387字符）；.92修为抛错中止，回归原桌面/移动/缩略图保持。当前原件仍保留红/蓝hero供第2轮重裁可行性评估，收尾前需清空。
>
> **收尾第2轮重裁可行性：** 源码与cloud config证实只保存最终裁剪URL（加focal百分比/thumbnail），无原图或裁切几何；会话objectURL关闭即revoke。按用户裁定不为重裁新增原图存储，只保留已实现的更换图片。有图按钮无重新裁切。随后移除两张测试hero、save同步并更新网站200，原件恢复无临时主图。
>
> **收尾第3轮02模板轻量提示（.93）：** 改动前1180×1049下hero/facts均从100svh设计而来（全屏KV），确认非布局异常。已加原生「向下浏览 ↓」按钮；hero高度最多让出24–42px露出事实栏，KV仍铺满不改美术；点击实滚到facts，首次滚动后隐藏且回顶不复现。真实visitor预览桌面hero814/848露34px；手机hero760.312/792露32px、overflow0；01模板cue0。0pageerror。本地/preview404留第5轮（B12）。
>
> **收尾第4轮日程DAY序号回退（.94–.95）：** normalize不再写DAY1，保留空字符串；01日程渲染空第1/2条分别DAY1/DAY2，tabs分开，填5月1日显示日期、清空恢复DAY1；输入placeholder按序号「留空时自动显示 DAY n」。.94发现清空真实日期后placeholder残留旧日期，.95修为按序号并回归。真实生产Studio逐次核对cloud raw和画布，0pageerror；原件四DAY1恢复并更新网站200回已发布。08时间线镜像/关联活动meta未实机触达。
>
> **收尾第5轮B12本地预览路由（仅本地工具）：** 旧本地preview-server缺路由导致`/preview`404；已加`/studio/preview.html`→302`/preview`保query，`/preview`/`/preview/`/`/studio/preview`→studio/preview.html，未知路径仍404。真实Chromium本地8模板顶部预览全部title/visitor ready/fail none/loading hidden，0pageerror；02 cue true其余false。线上test原件独立点预览`https://onlyevent.cn/preview?...`200、visitor ready、loading hidden、0pageerror、cloud version未变。无需生产部署，仍.95。
>
> **收尾第6轮缩放/1366×768（.96）：** 采用真Chromium CDP等效视口/DPR（125=1092×614 dpr1.25；150=910×512 dpr1.5；菜单zoom自动化不可用，报告已说明）。admin三档通过；公开站三档控件无越界、raw80px为clip装饰实际scrollX0。Studio在.95的125/150出现画布高0、inspector压在左上空白→`.96`修复高specificity media规则后125/150恢复画布/inspector固定右侧，0pageerror，生产回归通过；提交d6d216ab，Worker version dd148d9c…，备份d1-2027-01-01_172143.sql。
>
> **收尾第7轮八模板最终复核（.97）：** 16页面visitor ready、模板ID匹配、docW=视口、实际横滚X0、broken0/pageerror0；04场刊实际翻页通过；06活动链接内部滚到#activities top0。发现05/06日程嘉宾链接进入guests子视图无返回/关闭/首页（只能浏览器后退）→`.97`在inline单页只滚首页现有#guest-id，不切页；本地/生产复测05/06目标top0、pagehome、0error。08空日期时间线镜像实测DAY1/DAY2/生日当天。提交68eaae2b，Worker version9e987e37…，备份d1-2027-01-01_173558.sql。
