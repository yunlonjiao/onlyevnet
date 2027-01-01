# 收尾第6轮：1366×768 笔记本、125%/150% 缩放等效视口验收（.96）

- 2027-01-01；最终线上 Worker `7.28.96` / Studio `8.54.96`；真实安装Chrome（Playwright headless）+test原件，另本地同源码检查。测试后云端config version仍 `2027-01-01T09:10:25.435Z`，未改业务数据。
- **方法边界（重要）**：当前自动化不能驱动Chrome原生菜单zoom。已在headless、headful中试Ctrl+=/Ctrl++（innerWidth/DPR不变）；临时Chrome扩展的`chrome.tabs.setZoom`API也未被浏览器加载（serviceWorker未启动）。因此以下125/150使用的是真实Chromium CDP `Emulation.setDeviceMetricsOverride`：1366×768物理窗等效125%→CSS视口1092×614、DPR1.25；150%→910×512、DPR1.5。它测试真实布局/CSS/DPR渲染，但不是Chrome地址栏/菜单的浏览器zoom操作；不声称后者已实测。

## 验收环境与截图方法

- 1366×768 baseline：CSS视口1366×768、DPR1、outerWidth1366。
- 截图最初用Playwright `page.screenshot`时三档文件竟相同；查明它会重置原始CDP metrics。改用CDP `Page.captureScreenshot`后三档hash不同，物理图1365×768（1092×1.25=1365；150同理；高度取整），截图后metrics仍为对应值。后续所有结论都基于CDP raw screenshot和DOM/computed metrics，不把错误同图当证据。

## admin：三档通过（最终.96复测）

|档位|innerWidth×innerHeight / DPR|doc overflowX|可见交互控件/横向越界|项目卡rect|备注|
|---|---|---|---|---|---|
|100/1366×768|1366×768 /1|0|30 / 0|x241 y539 w344 h389；header1366|0error|
|125/1092×614|1092×614 /1.25|0|30 / 0|x230 y576 w260 h389；header1092|工具栏变两行、卡自然向下滚动；0error|
|150/910×512|910×512 /1.5|0|30 / 0|x222 y569 w316 h389；header910|放大按钮/搜索无裁切、无重叠，docH1028自然竖向滚动；0error|
- 三张CDP截图hash不同并实际查看：125/150导航、卡片、统计、备份/导入工具、新建按钮全可读，无横向scroll；下方卡部分超出首屏属正常滚动。

## Studio：`.95`严重缩放缺陷 → `.96`修复

### `.95`复现（生产test原件）

- 100%正常：liveFrame x265 y121 **770×618**；inspector x1056 y64 310×704；canvas-wrap高704；overflowX0；0pageerror。
- **125%（1092×614）**：`#liveFrame` rect **566×0**，inline `width:1180px; height:1px; transform:scale(0.479661)`；`.canvas-stage`高0、`.canvas`高2px、`.canvas-wrap`只有42px（padding）；`#inspector` computed `position:relative;left:-10px;width:286`、x-10 y64 h550，压在左上。截图只见左侧inspector表单，中间预览画布完全空白。overflowX0掩盖了灾难问题。
- **150%（910×512）**：liveFrame **384×0**（inline height1px scale0.325424）、canvas-stage0、inspector x-10 y64 w286 h448；同样中间空白。
- **根因**：现有`@media(max-width:1180px) and (min-width:821px)`想切两列+右侧fixed inspector，但其中`.inspector`(specificity0,1)一直输给早先`.studio-shell>.inspector{position:relative;height:100%;...}`(0,2)。inspector仍参与两列grid隐式行，挤塌canvas-wrap至42px高；canvas-frame fit见canvas.clientHeight0，只能设iframe height Math.max(1,...)=1px并scale0.48/0.325。不是用户缩放菜单本身，只是任何有效视口≤1180的桌面/平板宽度都触发此布局缺陷（本次125/150曝出）。

### `.96`修复

- `studio/styles.css`现有tablet媒体块：把`.inspector`提升为**`.studio-shell>.inspector`**，同specificity后序覆盖base的position/top/height，恢复固定右侧286px/calc(100vh-84px)；未加`!important`、无假ID。
- 后续`@media(pointer:coarse) and (max-height:560px)`的短横屏手机规则也同步提升为`.studio-shell>.inspector`，保持later cascade继续能覆盖tablet fixed规则。`isMobile:true`自动进入#mNativeApp，读数static属于native容器，不是此桌面shell规则验证。
- 提交`d6d216ab`；Worker`7.28.96` version`dd148d9c-6ce4-4419-bb0b-c631c8193685`，回滚`.95` `050ddd47…`，D1备份`d1-2027-01-01_172143.sql`。首次部署inspect-db瞬态失败，等30s重试又在D1备份fetch failed；确认Cloudflare连通后再等60s第三次成功，Worker未上传期间线上保持`.95`。

### `.96`生产回归（仍test原件）

|档位|liveFrame rect|inspector rect / position|overflowX / pageerror|截图观感|
|---|---|---|---|---|
|100/1366×768|770×618|x1056 y64 w310 h704 relative|0 / 0|原布局不变|
|125/1092×614|566×464|x796 y74 w286 h530 fixed，right edge1082|0 / 0|左侧页面导航、中间真实画布、右侧表单完整；liveFrame scale0.479661，canvas-stage 568×466（本地固定版同值）|
|150/910×512|384×362|x614 y74 w286 h428 fixed，right edge900|0 / 0|三栏均可见可读；侧栏个别中文词两行显示，无遮挡/截断；canvas-stage 386×364（本地固定版同值）|
- `.96`仍检查了顶部预览/分享/撤销重做/发布等controls无横向越界；唯一left<-9000的是原设计屏幕外file input。docHeight=视口height（Studio固定shell内部滚动），0pageerror。修复后查看三档实际CDP raw截图（125/150已非空白/非重叠）。

## 已发布游客站三档（最终.96）

- 100/125/150：header宽=视口、高73；hero高720；可见交互控件19，横向越界0；loader点击skip后 hidden/opacity0；body文本正常，0pageerror。三档文档高分别4007/3892/3750，正常纵向滚动。
- 三档 `document.scrollWidth` 原始读数 `bodyScrollWidth` 比视口大80：检查根因是不断横向动画的`.ribbon-track/.ribbon-sequence`（宽2732、动画位移）与装饰`.section-orbit.o-a`（right1446等）；根/body computed `overflow-x:clip`，真实`window.scrollTo(999,0)`后`scrollX=0`，不能横向滚动。这不是缩放回归也不影响可见操作；不把raw scrollWidth数值误报成用户可滚动。查看了125/150CDP图：导航、标题、KV按断点重排可见，无重叠。

## 边界

- 真正Chrome菜单zoom、其它七套模板的缩放布局、放大后的弹窗/表单完整键盘操作未逐一验证；本轮覆盖admin+Studio原件+已发布01游客站三档。修复selector作用Studio所有模板的相同tablet布局，但别模板是否另有专属窄宽问题留第7轮八套模板核心流程复核时不扩展。
- 不改线上功能/数据，仅CSS修复；最终health7.28.96、schema20、工作区目标继续active待第7/8轮。
