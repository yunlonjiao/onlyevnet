# 全量验收：社团收集带Logo/制品图片、审批与更新网站后的公开可见（.86）

- 2027-01-01；线上 Worker `7.28.86` / Studio `8.54.86`；test 账号原项目 `prj_448d530a9a4e4141bda5d14d83e6d0e3` 保持发布态 `https://test-20270101.onlyevent.cn`。本轮无代码改动。
- 目标补足：收集的社团标志图/制品图、带号审批后回 Studio 更新网站、公开摊位页与详情真实显示。

## 匿名收集提交带图社团D

- 收集仍开启，token `9fc97ae804bf4af7baf2`（此前换链后的当前链接）。匿名390打开 `https://onlyevent.cn/collect/?t=9fc97ae804bf4af7baf2`。
- 填社团名称「全量验收社团D」、类型「带图社团」、简介「社团标志和制品图片验收」、联系 `acceptance-club-d@example.com`、制品「图片徽章」¥39。
- 两个真实 `input[type=file]`：社团标志选2730-byte `oe-blue.png`，制品图片选2730-byte `oe-red.png`；分别自动上传 `201 POST /api/collect/9fc97a…/image` ×2。图片预览状态下页面未显示可见`<img>`（背景/文件名UI），非错误；0业务pageerror，仅favicon404。
- 首次测试脚本把含`/image`的POST误匹配为最终提交，画面「提交中…」时就关闭context，导致D未入列（API entries只有A/B）。改为严格匹配 `/api/collect/<token>` 后重新提交成功：2次图片上传201 + 最终 `201 {"ok":true}`，页面「提交成功」。说明异步提交需要页面保持，不可提前关；不据此判产品坏。

## 后台审批与云端字段

- 后台「社团收集」原项目显示D卡：待审核、带图社团、简介、联系、图片徽章¥39，卡内图片可见（后台私有）。
- 填摊位号 `Z98` 点「通过并加入摊位」：`200 POST /api/projects/prj_448…/collect/entries/ce_4216db…`，UI「已加入摊位」。
- 云端 config booths 新增D：`{id:"collect-ce_4216dbdbdad345f09f952922fbd58ff0", no:"Z98", name:"全量验收社团D", logo:"https://onlyevent.cn/media/uploads/collect/prj_448d…/cdb6a311-1ec7-46b3-9a05-491623ae51e0.webp", type:"带图社团", intro:"社团标志和制品图片验收", products:[{id:"oe-my…",name:"图片徽章",tag:"",price:"¥39",note:"",image:"https://onlyevent.cn/media/uploads/collect/prj_448d…/d1aee8fc-fff3-412d-bc00-b0a029e6b03c.webp"}]}`。
- 两媒体直接 GET均200 `image/webp` 520 bytes；`cloudMediaUrl`把储存相对路径转为绝对URL。云端原有A/B仍保留。

## 回 Studio 更新网站 → 公开站实际显示

- 从admin点原项目卡片进入Studio，打开「发布网站」对话框：显示已发布，提示「已发布。点『更新网站』把最新修改发上去。」；发布前检查提示「有摊位还没有填摊位号。」（对应A的no为空，真实提醒）。
- 点「更新网站」→ `200 PUT /api/sites/site_6626dfc358444b97a840ce15a2a4ce67`，结果区显示线上网站 `https://test-20270101.onlyevent.cn` 与原链接。原slug不变。
- 游客站1440跳过入场，点导航「摊位」，可见6个摊位（原3 + 收集A/B/D）。D卡显示 `Z98 全量验收社团D 带图社团 社团标志和制品图片验收 1 件制品↗`；商品B显示Z99。
- D卡片logo实际为可见图像：src `https://onlyevent.cn/media/uploads/collect/prj_448d…/cdb6a311-1ec7-46b3-9a05-491623ae51e0.webp`，naturalWidth=800、naturalHeight=600。
- 点D卡片打开 `#oeBoothDetail` dialog：文本「BOOTH DETAIL 全量验收社团D Z98 · 带图社团 社团标志和制品图片验收 图片徽章 ¥39」；内部有两张实际加载图片：logo相同src/800×600，制品图src `https://onlyevent.cn/media/uploads/collect/prj_448d…/d1aee8fc-fff3-412d-bc00-b0a029e6b03c.webp`/800×600；0pageerror。
- 公开站证据截图临时目录 `public-collect-images-before-submit.png`、`public-booths-after-update-D.png` 不入库。

## 仍未完成/边界

- 收集表单图片必填/取消提交流程未测；A的摊位号为空，故更新网页时发布前检查正常提醒，未填号美化。非法格式与原始>5MB PNG 边界已补测见下节。
- 收集关闭状态前端是否隐藏上传功能、重置链接后旧上传URL是否失效、导出名单含图片列值未再测；带图归档验证见单独报告。
- public更新后旧副本/缓存一致性未深测；本次只验证原published站点即时更新和真实图片加载。全量目标保持active。

## 图片校验边界（同 `.86`，追加）

- 在收集表单填了名称但**不点击最终提交**，测试社团标志上传。
- 选 `not-image.txt`（mime text/plain、内容 this is not an image）：页面下方显示「文件内容不是受支持的 JPG、PNG、WebP 或 GIF 图片」，未发出任何上传请求；已填社团名称仍保留。非图片扩展名/mime伪造均未上传。
- 选 `too-large.png` 但内容为全0 buffer（5MB+1）：仍报同样的「文件内容不是受支持的…」，未请求——内容嗅探先于大小判断，说明非图片不是被大小阈值误放行。
- 选**有效PNG字节**（真实 oe-red.png 后补0到5MB+1，原始文件>5MB）：2.5秒时显示「图片上传中…」，继续等待出现 `201 POST /api/collect/9fc97a…/image`，之后「未上传」状态恢复、已填名称保留、无console/pageerror。页面口径为「图片不超过5MB，自动转为WebP」；测试图片被自动重编码/压缩成可上传的WebP后成功，所以不能断言该场景应被拒绝。未核实上传后字节数/服务端大小上限，也未提交表单。
- 当时未测（随后在下一节补测大图拒绝）：尺寸上限、格式损坏PNG、多个文件并发、上传中断/重试、放弃提交后的临时对象清理。本轮未提交任何收集条目，D仍为之前的唯一带图已通过条目。

## 转码后仍超过5MB真实拒绝（同 `.89`，追加）

- 用 Pillow/numpy生成高熵噪声PNG：2200×2200 RGB随机像素，`noise-large.png`原始文件15,321,120 bytes（约14.6MB）。临时通过admin「社团收集」原项目开关恢复收集中（仅测试窗口，稍后恢复关闭）。
- 匿名390真实表单点logo file选择该大图：等待约2.3秒，页面表单仍保留，显示「图片转换后仍超过 5MB，请换一张小一点的图片」；没有任何 `/api/collect/<token>/image` 请求（resps=[]）、0pageerror/业务console error；未填社团名、未点击最终提交。说明客户端确实在自动转码后检查结果大小，不是只看原始文件大小。
- 与0.85对比：小的有效PNG补0到5MB+1时转码后仍很小，所以201成功；真正高熵大图转码后>5MB则被明确拒绝。0.85中未核实的“解码后WebP仍超限”此处得到正向验证。
- 测后回admin原项目「社团收集」从收集中点击关闭→已关闭；GET collect `{open:false, entries:3}`，条目仍仅全量验收社团D/B/A，无新增提交。原件其它状态未变；无代码改动/无部署。
