# 收尾第3轮：02模板首屏设计核实 + 轻量滚动提示（.93）

- 2027-01-01；线上部署 `.93`；本地真实 Chromium 预览02模板；不写入test账号，原件无改动。
- B10裁定：若为设计留白，只加向下滚动箭头/适当露出下一屏/首次滚动后隐藏，不重设计、不直接压缩美术。

## 先核实：首屏是设计性全屏KV，不是布局异常

- 改动前本地预览 `/studio/?template=02-scrapbook` edit iframe 1180×1049实测：
  - `.trip-hero` y0、h1049（=100svh），`min-height:580px`，`display:block; position:relative; overflow:hidden`；
  - `.trip-hero-visual .kv` 铺满hero（约1182×1051含1px溢出边），无错位/负空间；
  - `.trip-event-facts` y1049，h87紧接hero之后；`trip-intro` y1136。
  - hero内仅 `.trip-hero-visual>.kv`，无其他内容；未上传主图时渐变占位看起来像大面积留白。
- 源码 `body/home.js` 的02结构是有意全屏KV hero（02 README/editor `structureProfile:'editorial'`），`homepage.css/components.css`最终规则明确100svh；结论：设计留白，不是真实布局异常，不需要修错位。

## 实现 `.93`

- `studio/templates/02-scrapbook/body/home.js`：hero内加原生按钮 `<button type="button" class="trip-scroll-cue" data-trip-scroll-cue aria-label="向下浏览活动信息"><span>向下浏览</span><span aria-hidden="true">↓</span></button>`。键盘可聚焦，真实按钮有44px触控高。
- `styles/qa-base.css`（最后的02基础层）最终选择器带 `html[data-oe-template="02-scrapbook"]`前缀以晚于components且同级覆盖：
  - `html[data-oe-template="02-scrapbook"] body[data-oe-current-page="home"] .trip-site .trip-hero, ...:not([data-oe-current-page]) ...` → `height:calc(100svh - clamp(24px,4svh,42px)); min-height:580px`。只让出最大42px露出下一屏，KV仍absolute inset0铺满hero，不改标题/背景/布局；保留原最小高度580。
  - `.trip-scroll-cue` bottom20中心小胶囊、浅色背景/描边/阴影、12px字体、min-height44；hover/focus-visible有outline；`.is-hidden`将opacity/visibility/pointer-events平滑关闭。
  - arrow有轻弹跳 `tripScDo 1.6s`；`prefers-reduced-motion:reduce`关闭动画。
- `studio/visitor/entry.js`：仅当DOM有 `.trip-scroll-cue` 时，`addListener(cue,'click',()=>$('.trip-event-facts')?.scrollIntoView({behavior:'smooth',block:'start'}))`；window scroll且scrollY>0给cue加`is-hidden`。均用mountVisitor现有addListener/cleanups，destroy自动移除；其它模板没有cue且不走该逻辑。
- Sync生成visitor-core/trimmed runtime/模板样式（trimmed02 49068）。提交 `fd722e3b`，Worker `7.28.93` / Studio `8.54.93`，Worker version `98749b16-29fb-4f50-bee9-771ebecf66c3`，回滚 `.92` `8ba1f58c…`，D1备份 `d1-2027-01-01_165700.sql`。

## 真实visitor预览回归（不是仅改DOM）

- 测试发现本地顶部「预览」打开 `/preview?...` 返回 `not found: /preview`404（B12），不是提示逻辑；本轮改走本地 `/studio/preview.html?template=02-scrapbook&project=default`，其iframe挂载真实 visitor-core（`window.__oePreviewRuntime` true）。/preview路由留到第5轮修。
- 需要先结束开场loader：真实点 `#skip` 后 loader加hide class；预览开始前loader遮住是设计开场，不算本功能故障。
- **桌面真实预览** viewport1440，iframe内部1440×848：
  - 改动前 edit baseline：1180×1049视口下 hero1049、facts1049。最终visitor预览实测hero h814=848−34；`.trip-event-facts` y814、h87，首屏底部露出34px；KV随hero高度填充，不溢出横向。
  - cue rect x670,y750,w99,h44,opacity1,visibility visible，text“向下浏览 ↓”，aria-label“向下浏览活动信息”。
  - 点击后 `scrollY=814`、facts rect y0（已滚到事实栏顶部）；cue class `trip-scroll-cue is-hidden`，opacity0/visibility hidden。回滚到top后scrollY0但cue仍is-hidden（首次滚动后不再骚扰）。
  - 截图桌面：底部事实栏EVENT DATE/DESTINATION/VENUE/EVENT STATUS小条露出，cue居中小胶囊，未遮标题；pageerror0。
- **手机真实预览** viewport390×844（visitor iframe视口390×792）：
  - hero h760.312（=792−31.688）、facts y760 h280露出约32px；horizontal overflow0；
  - cue x145,y696,w99,h44 visible；点击后scrollY760、facts y0，cue is-hidden/opacity0；0pageerror，0横向溢出。
  - 截图手机提示居中底部、约44px可点；略小视口若受原 min-height580影响不缩美术，维持原最小高度。
- **其它模板隔离**：01-ip-only真实edit预览 `.trip-scroll-cue` count0，无新增元素；head/CSS共享仅新增该类规则、02模板才有DOM。

## 备注

- 这是对用户“轻量提示+适当露出下一屏+首次滚动隐藏”的实现；若后续认为让出最多42px不符合“不要压缩美术”，可只移除hero高度覆盖（提示/隐藏逻辑仍可用），但那样不会露出下一屏，所以本轮选用最小幅度、不重排KV的折中。
- 未改其它模板；共享trimmed runtime新增的仅是存在cue时的分支代码，无cue不执行；本轮只真实验证02与01隔离，其余模板核心流程在第7轮复核。
