# 收尾第7轮：八套模板最终核心流程复核 + 05/06嘉宾导航修复（.97）

- 2027-01-01；最终Worker `7.28.97` / Studio `8.54.97`；真实Chromium本地preview（默认种子状态，无登录、不动账号数据）与生产`/preview`独立回归。前六轮修复及线上数据均保持：test账号仍1原件、cloud config unchanged。
- 本轮以实际visitor preview为准，先等`window.__oePreviewRuntime.ready`再audit（仅等对象truthy会过早，04场刊动态chunk还没装完；修正后确认不是模板缺失）。

## 八模板 desktop1366×768 / mobile390×844 smoke（.96基线矩阵）

|模板|桌面对body（docW×docH / 文本长度 / controls / links）|手机（docW×docH / 文本长度 / controls / bad横向控件）|核心实际交互|
|---|---|---|---|
|01-ip-only|1366×3675 /838 /19 /17|390×5904 /859 /19 /0|booths真实点击→page=booths，返回home；默认booths3/schedule4|
|02-scrapbook|1366×4630 /1591 /13 /11；cue true|390×5452 /1624 /17 /3*|booths→page booths→home；cue仍在首页可见|
|03-creator-market|1366×2021 /1095 /14 /8|390×3945 /1102 /15 /0|booths→booths→home；默认3社团|
|04-creator-catalogue|1366×749 /94 /0（视觉按钮见下）/0|390×792 /105 /3 /0|场刊12页；桌面/手机实际翻开/翻页通过（见下）|
|05-live-poster|1366×6197 /2182 /12 /7|390×8841 /2182 /12 /0|单页；日程嘉宾名原进入guests陷阱→.97修复见下；默认schedule6|
|06-band-live|1366×716 /1452 /10 /6|390×6845 /1448 /10 /0|单页内部滚动；`.bl-update`点击→#activities top0（window.scrollY仍0是内部scroller）；默认schedule6；嘉宾路径.97修复|
|07-tea-party|1366×4027 /609 /16 /14|390×4358 /670 /16 /0|activities→page activities→home|
|08-birthday|1366×3270 /803 /23 /20|390×6367 /859 /23 /0|activities→activities→home；默认schedule10|

- 16个页面（8×desktop/mobile）均：`body.dataset.oeTemplate`匹配、docW=innerWidth、实际`scrollTo(99999,0)`后scrollX=0、可见img0/默认种子无img所以broken0、pageerror0。
- 唯一console404出现在同context第一张01的`/favicon.ico`：console.location.url、CDP Network response、resource timing均确认`http://127.0.0.1:4321/favicon.ico`404，属本地预览服务器无favicon，不是模板资源；其它15次无console错误。
- *手机02 `badControls`三项（活动/指南/场地图quick-cards）位于`.quick-grid.oe-motion-target`：clientWidth390/scrollWidth1232/overflow-x:auto，实际将该容器scrollLeft0→842可看到末尾；其它guest-grid/community也是横向滑轨。document仍390、scrollX0，设计内横向滑动非页面溢出。
- 04桌面 `.cb-controls`三控件DOM存在但CSS默认隐藏/rect0，所以简单可见controls计数0不是缺控件；它用点封面/左右区域/键盘翻页。实际操作：桌面ready后`[data-catalogue-book]` rootLen1764、`cb-book is-cover is-closed`、计数`封面 / 12`；真实点击封面→`2-3 / 12`、pages[1,2]、显示CONTENTS目录+NEWS；按ArrowRight→`4-5 / 12`、pages[3,4]、入场票内容。手机next按钮visible44×44：`1 / 12`→`2 / 12`、`is-single is-cover`→`is-single`。0error。

## 本轮发现真实缺陷：05/06 单页模板点击日程嘉宾名 → 进入无返回的 guests 视图

### 复现（.96）

- 05默认首页有4个可见`a[data-guest-id]`（如「音街レイ」）；06默认有7个（如「彩バー」）。点击后`body.dataset.oeCurrentPage`由home变**guests**、scrollY归0。
- 05后视图从NEWS/最新公告开始显示CAST阵容，后接RULES等；可见controls仅6：两条公告、两条活动关联、场馆外链，加上重复，**没有任何首页/返回/关闭**，Escape无用；点击公告`data-target-mode=home`后page仍guests、y0。06后视图同样只剩3个可见链接（公告/公告/场馆外链），无返回/首页/关闭。
- 即用户从日程嘉宾名进入后无法用页面控件回首页，只能浏览器后退/重载。05/06本应是inline单页模板；此前测试只确认“能进”，没验证回程。

### 根因与最小修复 `.97`

- `studio/visitor/entry.js`点击处理器在inline-capability分支之前：`guestJump`无条件`show("guests")`再滚`#guest-id`。`navigation.show`只有`guestHome:true`才把guests映射回home；05/06profile只有`inlineNavigation:true`、未设guestHome（只有02显式true）。默认profile也不启用guestHome。
- 不直接给05/06加guestHome flag：`guestHome`还被editor main/export-document/home-motion等消费，会影响超出访客链接的范围。选最小visitor修复：若`hasInlineNavigationCapability(S.presentationProfile)`为真，不调用show("guests")，只保留`nextFrame(#guest-id).scrollIntoView({behavior:'smooth',block:'start'})`；非inline模板保持原show逻辑。`#guest-g1..g4`确认都在首页`#home-guests`且visible，可滚到目标卡。
- 其它可能与inline冲突的提前分支核查：`[data-explore-link]`、`spotlight*`、`[data-booth-id]`数量0；05 program panel被body移除，activityPlan链接会落inline goHomeSection('participation')；06 activities已从standalone移出并加入homeSections，show('activities')会被归回home，activityPlan→programs仍首页。默认`a[data-activity-index]`0，`activityView`只在已存在的活动区切tabs。因此本次只改guestJump。
- 提交`68eaae2b`，Worker`7.28.97` version`9e987e37-107c-4295-a4b0-06e34c2f4702`，回滚`.96` `dd148d9c…`，D1备份`d1-2027-01-01_173558.sql`；同步重建visitor-core/trimmed runtime。部署一次成功，health/schema20通过。

### `.97`真实回归

- 本地（sync后）：05点击音街レイ前scrollY3404，点击后**page仍home**、scrollY2502、`#guest-g4` top0、首页可见链接仍在；06点击彩バー前目标top2105，点击后**page仍home**、window.scrollY0（内部scroller），`#guest-g4` top0。0error。
- 部署后生产`https://onlyevent.cn/preview?template=05-live-poster&project=default`：ready/loadingHidden true；嘉宾音街レイ点击前y3404→后home y2502 targetTop0；0pageerror。
- 部署后生产`/preview?template=06-band-live...`：彩バー点击前targetTop2105→后home targetTop0，0pageerror。
- 01–04/07/08默认没有可见`a[data-guest-id]`；行为代码只在inline能力模板生效，其它模板路径未改。02的guestHome显式能力不走本分支，未变。

## 补测第4轮遗留：08模板首页时间线空日期回退

- 本地08 Studio默认5条day真实值均「生日当天」，输入placeholder依次「留空时自动显示 DAY 1..5」。真实清空前两条day后：mirror时间线`.timeline-day h3`与详情日标题从`["生日当天"]`变为`["DAY 1","DAY 2","生日当天"]`，rows仍5、0pageerror。证明`renderHomeMirrors`共享回退路径生效；未写回字段。
- `participation.js`关联活动meta在默认数据没有关联记录，仍无实机触达，列边界。

## 结论/边界

- 八模板最终默认核心加载、主要导航/按模板专属核心交互均复测；发现05/06导航陷阱并已部署修复。未把默认数据量/单次点击当作所有业务全链路；此前各专题证据仍有效。未做全量压力/真人设备，不作上线质量认证。
