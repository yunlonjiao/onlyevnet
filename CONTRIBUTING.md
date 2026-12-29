# 开发与协作约定

先读 [AGENTS.md](AGENTS.md)（统一工程行为）、[ARCHITECTURE.md](ARCHITECTURE.md)（模块依赖）和 [docs/MAINTENANCE.md](docs/MAINTENANCE.md)（维护入口）。UI、样式、布局修改同时遵守 [docs/UI-FIX-SOP.md](docs/UI-FIX-SOP.md)。本文件只列协作要点，不重复整套规范。

## 模块归属

- 项目数据、保存、撤销、成本、发布：共享业务层；
- 桌面界面：根节点 `.studio-desktop`；手机界面：根节点 `#mNativeApp`；
- 模板默认数据和展示：`studio/templates/`，只承担展示，禁止导入 `studio/editor/`、`studio/app.js`，禁止直接读写存储或操作编辑器 DOM；
- 渲染逻辑：`studio/renderer/`，只读项目状态，不反向操作编辑器。

改功能前先判断属于哪一层：展示 → 模板/渲染器；项目数据 → 共享业务层；单端布局 → 对应桌面/手机 UI。禁止为了修一端直接移动另一端 DOM，也禁止用共享 CSS 掩盖单个模板的问题。

## CSS 与模板

- 共享控件只保留一份基础外观，组件语义 class 和自定义属性表达差异；响应式只负责必要变化。
- 不新增 `!important`、不虚构 ID、不堆重复 class、不在文件尾追加长期覆盖补丁；修改前查原始规则并删除已被替代的声明。
- 特殊控件（日期、颜色、textarea、checkbox、复选行、制品紧凑按钮等）保留自身规则，不强行套用普通输入尺寸。
- 当前唯一内置模板为 01–08；不重新引入已退役历史模板、旧视觉变体或旧格式兼容。当前模板以 `studio/templates/template-manifest.js` 为准。

## 验证与提交

- 不自动运行完整测试套件；前端/样式/模板改动用真实 Chromium 检查 1440px 桌面、390px 手机及涉及临界宽度、八套模板加载、Console error/pageerror。
- 改 JS 先 `node --check`；改共享/构建逻辑后运行 `node cloud/scripts/sync-web.mjs` 并验证生成模块能解析。`cloud/web/` 是生成目录，不手工编辑。
- 一次提交只解决一个问题；提交前看 `git status`、`git diff --check` 和相关真实验证结果。不提交日志、截图、临时脚本、个人备份、zip、密钥或生成物替代源码。
- 未经明确授权不得推送或部署生产。验证失败先修复或回滚本批，不保留半完成提交；未运行的项目如实标注。

## 每次收尾

只清理本次 diff 引入的问题：重复实现、无消费者 CSS/导出/事件、旧实现残留、不必要覆盖、无依据兼容、重复数据源、临时文件、文档遗漏和范围外改动。不要借机重构其他模块，不新增产品政策。
