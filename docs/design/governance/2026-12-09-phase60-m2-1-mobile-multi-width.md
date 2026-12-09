# Phase 60 M2-1 移动端多尺寸补测（360 / 375 / 414 / 桌面）（2026-12-09）

- 范围：移动端组件分组 9 个成员（`action-sheet` / `drag-sort` / `nav-bar` / `notice-bar` / `pinch-zoom` / `pull-refresh` / `search-bar` / `swipe-action` / `tabbar`）+ 5 个桌面优先页（`page-header` / `notification-panel` / `language-switcher` / `toolbar` / `data-table`），在 **360 / 375 / 414 / 1024** 四档视口逐页核对溢出、裁切、命中区与内容折行。
- 方法：文档站逐页打开，读取 `document.documentElement.scrollWidth` 与 `clientWidth`；对 `.vp-doc [class*="caomei-"]` 检查元素级 `scrollWidth > clientWidth`，并对 `overflow-x: hidden/clip` 且内容溢出的元素计为裁切。视觉隐藏元素不计裁切，判定按 §装置改进 的收紧规则（BEM 段名 + 几何 / 裁剪双条件）；零元素命中的页面按 `NO_MATCH` 失败。
- 复跑命令：

```bash
pnpm exec vitepress dev docs --port 5206
node scripts/audit/mobile-matrix.mjs http://localhost:5206 \
  --widths=360,375,414,1024 \
  --components=action-sheet,drag-sort,nav-bar,notice-bar,pinch-zoom,pull-refresh,search-bar,swipe-action,tabbar,page-header,notification-panel,language-switcher,toolbar,data-table
```

- 关键读数：56 次页面检查（14 页 × 4 档）全部 `documentElement.scrollWidth === clientWidth`，页面横向溢出 0，裁切 0。命中区与徽标类元素级读数（元素盒 `scrollWidth/clientWidth`）与既有 320 / 390 / 768 三档一致（`notice-bar` 关闭按钮 19/13、`tabbar` 图标 30/22、`notification-panel` 触发器 39/36、`data-table` 行分组按钮 19/14）。

## 结果

| 页面 | 360 | 375 | 414 | 1024 | 页面横向溢出 | 裁切 |
| :--- | :-: | :-: | :-: | :-: | :-: | :-: |
| `action-sheet` | 正常 | 正常 | 正常 | 正常 | 无 | 无 |
| `drag-sort` | 正常 | 正常 | 正常 | 正常 | 无 | 无 |
| `nav-bar` | 正常 | 正常 | 正常 | 正常 | 无 | 无 |
| `notice-bar` | 正常 | 正常 | 正常 | 正常 | 无 | 无 |
| `pinch-zoom` | 正常 | 正常 | 正常 | 正常 | 无 | 无 |
| `pull-refresh` | 正常 | 正常 | 正常 | 正常 | 无 | 无 |
| `search-bar` | 正常 | 正常 | 正常 | 正常 | 无 | 无 |
| `swipe-action` | 正常 | 正常 | 正常 | 正常 | 无 | 无 |
| `tabbar` | 正常 | 正常 | 正常 | 正常 | 无 | 无 |
| `page-header` | 正常 | 正常 | 正常 | 正常 | 无 | 无 |
| `notification-panel` | 正常 | 正常 | 正常 | 正常 | 无 | 无 |
| `language-switcher` | 正常 | 正常 | 正常 | 正常 | 无 | 无 |
| `toolbar` | 正常 | 正常 | 正常 | 正常 | 无 | 无 |
| `data-table` | 正常 | 正常 | 正常 | 正常 | 无 | 无 |

## 具名目标核对

| 目标 | 判定口径 | 读数 | 结论 |
| :--- | :--- | :--- | :--- |
| 9 个移动成员无宽度断点 | 源码 `@media` 只允许 `prefers-reduced-motion` | 9 个目录内 `@media` 命中 4 处，全部为 `prefers-reduced-motion: reduce` | 通过（无宽度断点） |
| `NavBar` 标题 60% + 尾部操作 | 注入长标题后测标题宽 / 栏宽、省略号、尾部操作右边界 | 360：270 / 147.6（54.7%）；414：324 / 180（55.6%）；1024：420 / 237.6（56.6%）；`text-overflow: ellipsis` 生效，尾部操作 `right` 均 ≤ 栏 `right` | 通过（≤60% 上限、尾部操作不溢出） |
| `Tabbar` 多条目均分 | 4 条目等分容差 | 360：4 × 62.5 / 270；375：4 × 66.3 / 285；414：4 × 76 / 324；1024：4 × 115 / 480 | 通过（等分，`scrollWidth === clientWidth`） |
| `NoticeBar` 长文本 + 操作区 | 带操作区 + 关闭按钮时的折行与操作区宽度 | 360 与 375 正文折 2 行、414 与 1024 折 1 行；操作区恒为 54px 未压缩，关闭按钮 13px 视觉盒 / 19px 命中区 | 通过（正文换行，操作区与关闭按钮不收缩） |

## 偏差清单与分流

- **必修：0 项**（无页面横向溢出、无真实裁切、无跨档形态破坏、无命中区回归）。
- **记录（非缺陷）**：
  1. `notice-bar` 关闭按钮的 24px 命中区由 `.caomei-hit-target` 伪元素实现，元素级 `scrollWidth/clientWidth = 19/13`，差值来自伪元素盒外扩展，`overflow-x` 为 `visible`，不构成裁切。
  2. `tabbar` 徽标在图标右上角外溢（`caomei-tabbar-item__icon` 30/22、`caomei-badge-wrapper` 30/22），条目根节点与 `tabbar` 根节点 `scrollWidth === clientWidth`，不撑宽条目。
  3. `notification-panel` 触发器为 36px 圆形按钮，未读计数徽标以 `top: -4px / right: -4px` 外溢（`trigger-root` 39/36），与 `tabbar` 徽标同型；触发器内的 `visually-hidden` 标签为 sr-only（70/1），不计裁切。
  4. `data-table` 在 360 / 375 / 414 档表体横向滚动（`caomei-data-table--hoverable` 326/270、326/285、326/324），属设计内滚动；1024 档不再出现滚动，行分组 / 行展开按钮元素盒 `scrollWidth/clientWidth` 读数 19/14（`overflow-x` 可见，不计裁切）与三档一致。
- 本条目只覆盖布局溢出 / 裁切 / 命中区盒读数与内容折行；触摸手感、动效与真机行为不在本条范围（真机仍按 Backlog §1.5 等待外部条件）。

## 装置改进

- `scripts/audit/mobile-matrix.mjs` 新增 `--widths` 与 `--components` 选项，默认视口（320 / 390 / 768）与默认 9 成员集合保持不变，既有门禁口径不受影响。
- **参数校验**：`--components` / `--widths` 解析为空集合，或宽度非有限正数时，打印用法并 exit 1——避免「零检查仍报 OK」的假绿（Review Gate R1 warning 1）。
- **sr-only 判定收紧**：须同时满足「类名即视觉隐藏（`visually-hidden` / `sr-only`，按 BEM 段匹配）与「`clip-path: inset(50%)` / `clip: rect(0px, 0px, 0px, 0px)` 或盒被压到 ≤1px」。仅看 1×1 盒或类名片段会把真实 1px 裁切误排除（R1 suggest 1）。`notification-panel` 的视觉隐藏触发标签此前会被误计为裁切。
- **零元素命中即失败**：页面输出新增元素命中数，命中数为 0 时记 `NO_MATCH` 并计入失败——页面名拼错或路由 404 不再静默报 ok（R2 suggest 1）。
- **命名契约**：视觉隐藏类名须以独立 BEM 段出现（`sr-only`、`*__visually-hidden`、`*--sr-only`）；其它命名（如 `*__title--hidden`）会按裁切报出，已在脚本 JSDoc 写成契约（R2 suggest 2）。
- **纯函数与失败路径用例**：参数解析与 sr-only 判定抽为 `resolveRunPlan` / `splitList` / `isScreenReaderOnly` 并从模块导出，`scripts/audit/mobile-matrix.test.mjs` 覆盖默认计划、自定义视口 / 页面、空集合、`abc` / `0` / `-1` 非法宽度、sr-only 正例与两类反例（10 例，`npx vitest run scripts/audit/mobile-matrix.test.mjs` 全绿）。谓词经源码注入进页面上下文，保证「被测谓词 = 实际运行谓词」。
- 判别力验证（本地 HTTP 静态页，非仓库产物）：
  - 正向：仅含 BEM sr-only 元素（`caomei-probe__visually-hidden`，`clip-path: inset(50%)`）的页面 → `clipped=0`、exit 0；
  - 负向：`width:100px; overflow:hidden` 内含 300px 子元素的页面 → `clipped=1`、exit 1；
  - 用法错误：`--components=,` 与 `--widths=abc` → 明确报错、exit 1。

## 结论

14 个页面在 360 / 375 / 414 / 1024 四档均满足「无页面横向溢出、无真实裁切」；四个具名目标全部通过；必修 0 项，记录 4 条非缺陷。本条读数为 M2-2 回填移动端就绪矩阵提供输入。

## Review Gate

- R1（audit-depth `standard`，时间盒 ≤10 分钟）：**Pass**。blocker 0；warning 1（空列表 / 非法宽度静默 0 检查仍 OK，假绿）、suggest 2（sr-only 判定偏宽、解析与判定无自动化覆盖）。
- R2（修复复审，仅看解析与 sr-only 判定两处及其断言，audit-depth `quick`）：**Pass**。R1 三项全部关闭；新增 suggest 3 条（零元素命中仍报 ok、sr-only 命名契约未枚举、方法段措辞不一致）。
- R3（同一范围复审，`quick`）：**Pass**。前两条已修——零元素命中改 `NO_MATCH` 并按失败计、命名契约写入 JSDoc；方法段改为指向 §装置改进 口径。复跑：`--components=definitely-not-a-page` → `NO_MATCH` / exit 1；默认 9 成员 → 全 ok / exit 0；静态页判别力（真实裁切 exit 1、BEM sr-only exit 0）保持。

## M2-2 矩阵回填的 Review Gate

- M2-2（同阶段条目，交付为 `docs/guide/mobile-readiness.md` 与英文页）无独立治理记录：R1 **Reject**（英文主矩阵 `nav-bar` / `notice-bar` 未回填，与同页补测节矛盾）→ R2 **Pass**（两行回填、元素盒读数与命中区口径分开表述）。结论与证据见 `artifacts/review-gate/2026-12-09-phase60-m2-2-mobile-matrix-readings.md`（本地工件）与本记录同批归档块。
