# 响应式设计

本文档定义 caomei-ui 的**断点语义**、**窄屏行为矩阵**与**验收标准**，并登记分批适配清单。断点的实现约束见[开发规范 §7](../standards/development.md)；与主题 / 浮层稳定性相关的约定见[主题与样式 §5](./theming.md)。

> **现状快照（2026-09-16）**：`src/` 内共 33 处 `@media` —— 28 处 `prefers-reduced-motion`、3 处 `prefers-color-scheme`（暗色）、**仅 2 处宽度类**（`src/components/dialog/dialog.vue:202`、`src/components/confirm-dialog/confirm-dialog.vue:187`，均为 `@media (width <= 640px)`；行号以快照日期为准）。库内无 `breakpoint` / `responsive` props，亦无基于视口宽度的 `matchMedia` 监听（`src/composables/use-theme.ts` 的 `matchMedia` 用于暗色模式，与视口宽度无关）。
>
> **2026-09-18 更新**：新增 `Dialog.breakpoints`（使用方传入视口上限 → 生成媒体查询），仍**无 JS 视口分支**、无 `matchMedia` 视口监听；见 §2 使用方断点数据与 §3 矩阵 #17。
>
> **2026-10-16 更新**：验收视口由 3 档扩为 **3 档全量 + 2 档定向**（`mobile-320` 320×568 / `gap-900` 900×1024，只承载响应式用例）——`gap-900` 命中 §2 所述「769–1023px 无档可用」区间，扩面后据实测登记 **ButtonGroup / SplitButton 的收敛档为 lg（≤1024px）**（矩阵 #7），见 §2 / §3 / §4。
>
> **2026-11-20 更新**：定向档扩为 **6 档**（新增 `mobile-360` 360×800 / `mobile-414` 414×896 / `wide-1536` 1536×960 / `desktop-1920` 1920×1080），全部只承载 `responsive.e2e.ts`；矩阵 #19–#21 登记 Cell / CellGroup / Tabbar、ActionSheet 与 Empty 的窄屏行为。

## 1. 目标与边界

**目标**：组件在桌面与窄屏下均可用——默认形态保持桌面表现，窄屏时由组件自己收敛 chrome（宽度 / 换行 / 滚动 / 截断）。

**优先方向**：默认**桌面优先**——默认形态是桌面形态，窄屏只做可用性收敛；唯一例外是登记在[文档与演示站 §11](./documentation-site.md#_11-组件分区与排序)「移动端组件」分组的组件（`ActionSheet` / `DragSort` / `NavBar` / `NoticeBar` / `PinchZoom` / `PullRefresh` / `SearchBar` / `SwipeAction` / `Tabbar`），它们按**移动优先**设计，桌面端只做可用性与样式适配（2026-12-07 用户裁定）。这里的「移动优先」指**设计优先级**（默认形态面向移动端），不改变 §2 的断点实现约束：收敛仍用 `@media (width <= <断点>)`、同一组件内不得用 `min-width` 表达同一条件；桌面增强按 §2「更宽视口切换增强形态须注释」通道处理。

**库内职责**（使用方无法替代修复，必须由组件收敛）：

- 浮层 / 面板的宽度越界；
- 组件自身容器的横向溢出；
- 多成员布局（按钮条、分段选择）的换行或滚动；
- 长文本的截断策略；
- 手势交互的阈值、方向锁定与回弹——**候选，未实现**；契约由对应组件文档与[手势调研](../design/governance/2026-12-01-caomei-todo-mobile-component-research.md)承载，本节不定义阈值。

**使用方职责**（库提供原语之外的决策）：

- 页面级布局编排——栅格原语（`CaomeiRow` / `CaomeiCol`，24 栏 + 断点 `span` / `offset` / `order`）已内建，但具体分栏、堆叠决策与断点驱动的显示 / 隐藏仍由使用方编写；
- 控件宽度上限（[主题与样式 §4](./theming.md)：文本类控件默认不设上限，宽度由使用层容器控制）；
- 表格列取舍与卡片化（`DataTable` 列定义与卡片形态在消费方）；
- 步骤条方向选择（横向步骤条在窄屏需纵向排布时，由使用方改 `orientation="vertical"`；极窄容器下横向排版会退化，窄屏不建议横向形态，见 [Backlog §1.5](../plan/backlog.md)）；
- 页面语言下的文案长度控制。

**非目标**：移动端独立包；基于 JS 的视口分支与通用 `breakpoint` props（**例外**：① `Dialog.breakpoints` 为下游迁移对齐项，按使用方传入的视口上限生成媒体查询；② `CaomeiCol` 的 `sm` / `md` / `lg` 为栅格消费侧断点 props —— 二者均为**使用方数据**，不使用 `matchMedia` / 视口监听，见 §2 与 §3 #17 / #18）；容器查询（Container Queries）；`DataTable` 卡片化；**通过放大视觉尺寸 / 行高来提升触摸目标**（P0 清除 / 关闭按钮、P1 表单控件盒与 P2 行高受限目标均以不可见命中区或控件盒承载提供 ≥24×24，见 §3 #16 / §4 断言 7；例外：InputNumber 步进按钮随组件可用宽度动态放大，见 §3 #14）。

> **2026-12-01 改判**：**触摸手势不再列入本节非目标**。用户裁定「接下来移动端优化的方向就是手势组件支持增强（下拉刷新、上拉加载、左右拖拽切换等）」。手势组件按 [Backlog §1.5](../plan/backlog.md) 候选逐项评估与实现；本节仍只约束布局 / 形态收敛，手势组件的交互契约、无障碍兜底与测试策略由对应组件文档与[移动端手势组件调研](../design/governance/2026-12-01-caomei-todo-mobile-component-research.md)承载。

## 2. 断点语义

| 断点 | 字面量 | 语义（视口区间） | 库内职责 |
| --- | --- | --- | --- |
| sm | `@media (width <= 640px)` | 手机（≤640px） | 窄屏下会溢出 / 越界的组件必须在此收敛 |
| md | `@media (width <= 768px)` | 平板窄侧（641–768px）；该字面量在手机宽度同样命中，与 sm 规则叠加生效 | 默认沿用桌面形态；组件形态在 768px 及以下**可能**溢出时用此档收敛（仅在实际放不下时改变形态，如换行 / 组内滚动）。**769–1023px 无档可用**：该区间维持桌面形态，如需覆盖须显式登记理由 |
| lg | 默认形态（不写媒体查询） | 桌面（≥1024px） | 组件的默认形态 |

- **方向**：默认桌面优先；「移动端组件」分组按移动优先设计（见 §1）。收敛统一用上界查询（`@media (width <= <断点>)`；排他上界如「1024 起单行」允许 `width < 1024px`）；同一组件内不得用 `min-width` 表达同一条件。确需在更宽视口切换增强形态时，须在该组件内注释说明理由。
- **字面量白名单**：宽度查询只允许 `640` / `768` / `1024`。`@media` 不支持 CSS 自定义属性，故不使用 token（同[设计规范 §2.3](./design-spec.md)）。该白名单在[开发规范 §7](../standards/development.md) 与[设计规范 §2.3](./design-spec.md) 中作为实现约束复述，三处取值须一致，变更时同步。
- **使用方断点数据**：`Dialog.breakpoints` 的键由使用方传入（属使用方数据、非库内静态规则），不受上条字面量白名单约束；库建议取 640 / 768 / 1024，迁移期实测用量为 `1199px` / `575px`，均按 `width <=` 语义处理。命中多个断点时以最窄档为准（与键顺序无关）。
- **档位选择与「更宽覆盖档」的登记方式（2026-10-16 登记）**：组件的收敛档按其**实际放不下**的区间选取；当矩阵承诺的窄屏行为覆盖到比 md 更宽的区间（如 #7 的「平板 641–1023」）时，组件可**直接用 lg 档（`@media (width <= 1024px)`）收敛**——这是 §2「如需覆盖须显式登记理由」的落地形态，登记须同时落在本表与矩阵对应行。已登记：**ButtonGroup / SplitButton**（矩阵 #7）——理由是 md 档只到 768px，若按 md 收敛则 769–1023px 为空档，容器的 `overflow` 保持 `visible`，成员越出容器并**撑宽页面**（属 §1 的库内职责「多成员布局的换行或滚动」）；改用 lg 档后桌面（>1024px）契约不变。**Toolbar（2026-12-08 登记）**：收敛档取 `width < 1024px`（仍用 1024 字面量），覆盖 769–1023 子区间且 1024px 相邻档不回归；矩阵 #7 同步登记。
- **消费侧断点配置（例外，2026-10-15 登记）**：`CaomeiRow` / `CaomeiCol` 的断点**取值**（`CaomeiCol` 的 `sm` / `md` / `lg` 配置）由使用方在模板中声明（属使用方数据、非库内静态规则）；其**断点阈值**仍是库内常量 `640` / `768` / `1024`，受上条字面量白名单约束。三者均为 `width <=` 上限，窄档覆盖宽档（源序：`1024 → 768 → 640`，最窄者最终生效），不使用 `matchMedia` / 视口监听。**与上表档位命名的关系须显式区分**——上表的 `lg` 指「≥1024px 的**默认形态**（不写媒体查询）」，而 props 的 `lg` 指「≤1024px 的**覆盖档**」：两者绑定同一数值的不同方向；`md` 行「769–1023px 无档可用」仅就上表 sm / md 两档命名约定而言，`CaomeiCol` 经本条登记后其 ≤1024 覆盖档**覆盖**该区间。「未传断点 = 桌面（默认）取值」正对应上表的 lg 档语义。消费侧未传某断点时**不做逐档级联**，该断点下未声明的字段回退到**基础档（最宽视口）取值**。
- **与下游对齐**：三个值与下游 momei 的断点变量一致（`styles/_variables.scss` 的 `$breakpoint-sm/md/lg` = 640 / 768 / 1024）。momei 另有 960 / 1200 / 1280 等布局断点，属使用方页面布局职责，库不跟进。
- **降级原则**：窄屏只收敛形态，不隐藏功能。信息可被截断（省略号）或被收纳进滚动容器，但不得出现「桌面可见、窄屏消失且无替代路径」的功能。

## 3. 窄屏行为矩阵

「现状」列的取证位置为组件源码；「期望行为」列为验收依据。

| # | 行为模式 | 组件 | 手机（≤640） | 平板（641–1023） | 桌面（≥1024） | 现状 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 对话框型浮层 | Dialog / ConfirmDialog | `calc(100vw - 2 × space-4)` 内收；页脚放不下时换行 | `min(90vw, 480 / 400px)` | `min(90vw, 既定宽度)`；页脚单行（放不下时换行） | 已实现（窄屏宽度见 `dialog.vue:203,205`、`confirm-dialog.vue:188,190`；页脚 `flex-wrap: wrap` 见 `dialog.vue:178`、`confirm-dialog.vue:173`） |
| 2 | 侧边抽屉 | Drawer | 左右向 `min(90vw, size)`；上下向 `min(90vh, size)` | 同左 | 同左 | 已实现（`drawer.vue:156,171`） |
| 3 | 下拉型浮层面板 | DropdownMenu | 面板宽不超过可用宽；长选项文本省略号 | 同左 | 内容驱动（`min-width: 9rem`） | 已实现（`dropdown-menu-content.vue:49-50`：`max-width` 取 `--reka-dropdown-menu-content-available-width`，`min-width` 用 `min()` 同步收敛；文本省略号见 `:93`） |
| 4 | 选择器浮层面板 | Select / MultiSelect / AutoComplete | 面板宽取 `max(触发器宽, 内容宽)` 且不超过可用宽；选项文本省略号 | 同左 | `min-width` = 触发器宽 | 已实现（`select.vue:363-364`、`multi-select.vue:331-332`、`auto-complete.vue:568-569`：`max-width` 取 `--reka-{select,combobox}-content-available-width`，`min-width` 以 `min(触发器宽, 可用宽)` 同步收敛；文本省略号见 `select.vue:394`、`multi-select.vue:365`、`auto-complete.vue:602`） |
| 5 | 定宽复合面板 | ColorPicker | `min(260px, 可用宽)`（可用宽由 popper 给出，含碰撞内边距，故面板始终落在视口内） | 260px | 260px | 已实现（`color-picker.vue:190` portal 形态 `min(260px, var(--reka-popover-content-available-width, 260px))`；`:172` 内联形态 `min(260px, 100%)` 跟随容器） |
| 6 | 含日历面板 | DatePicker / Calendar | 面板落在视口内（内容定宽，最多占满可用宽 / 高） | 同左 | 内容定宽 `max-content` | 已实现（`date-picker.vue:289-291`：portal 面板 `max-width` / `max-height` 取 `--reka-popover-content-available-{width,height}`（回退 `none`）+ `overflow: auto` 滚动降级；可用高不足时须能滚到末行，断言见 §4 断言 3；内联 Calendar 为 `inline-block` 内容驱动 198×213）。**已知边界**：内联日历**容器宽 < 198px（内容宽）**时撑出容器——使用方需保证容器 ≥ 198px 或自行约束宽度；组件未暴露多月份配置。实测与基线见[批次 3 记录](./governance/2026-09-17-m2-batch3-calendar-baseline.md) |
| 7 | 横向操作条 | Toolbar / ButtonGroup / SplitButton | Toolbar 换行；ButtonGroup / SplitButton 组内横向滚动（换行会破坏拼接边框 / 圆角）；成员不裁切、不压缩到不可读，超出部分横向滚动可达 | 1) ButtonGroup / SplitButton 组内横向滚动（**lg 档 ≤1024px**，2026-10-16 登记，见 §2；含 769–1023 子区间）2) Toolbar 在 **1024px 以下换行**（含 769–1023 空档，2026-12-08 定稿为换行），1024px 起维持桌面单行 | Toolbar `inline-flex` 单行；ButtonGroup / SplitButton `inline-flex` 单行、不滚动（**>1024px**；**恰好 1024px 命中 lg 档 ⇒ 组内滚动**） | 已实现（`toolbar.vue:110-123` 横向形态 `flex-wrap: wrap` + `max-width: 100%`（**1024px 以下**；纵向形态不参与），并含三分区容器各自的 `flex-wrap`；`button-group.vue:67-88` `max-width: 100%` + `overflow: auto hidden`（简写：横向滚动 / 纵向裁切），成员焦点环内缩（点出 `.caomei-button` 使特异性 0-4-0 压过 Button 的 scoped 规则）；SplitButton 经 `CaomeiButtonGroup` 继承） |
| 8 | 分段选择 | SelectButton | 选项按内容宽换行、行内均分剩余空间（**宽度不再严格相等**），超长标签在段内折行；纵向不得裁切（容器高度随行数增长） | 同手机（md 档，仅在实际放不下时生效） | 单行等宽分段 | 已实现（`select-button.vue` 的 `≤768` 规则：`max-width: 100%` + `flex-wrap: wrap` + `height: auto` + 选项 `flex: 1 1 auto` + `min-width: 0` / `max-width: 100%` + `white-space: normal` / `overflow-wrap: anywhere` 允许超长标签折行 + 按 size 档位补 `min-height`（减 2px 抵消根边框，单行高度不变）；`flex-basis` 为 0 时选项永远排在一行并被裁切）。**超长标签**：`≤768` 档超长选项在段内折行（`max-width: 100%` + `overflow-wrap: anywhere`），不再撑宽根盒子或引起页面横向溢出；桌面（>768）仍为单行等宽分段，极端长文案由使用方约束宽度 |
| 9 | 宽表格 | DataTable | 容器横向滚动 + 表头不换行 | 同左 | 按列宽展示 | 已实现（`data-table.vue:580`）；卡片化归使用方 |
| 10 | 横向步骤条 | Stepper（`orientation="row"`） | 不内建自动转换：随容器压缩；需纵向时由使用方改 `orientation="vertical"` | 同左 | 等宽横向 | 维持（`stepper-list.vue:27` 固定 `flex-direction: row`，无自动转换；随容器压缩由 `stepper-item.vue:31,34` 的 `flex: 1 1 0` + `min-width: 0` 承担；决策见 §5）。**2026-12-05 已按 `min-width: 3em` 布局修复**：标题 / 描述至少 3em，不再塌成单字列；极窄容器或步数较多时（如 320px 下 4 步）仍建议 `orientation="vertical"` 或自备滚动容器，见 [Phase 55 收口记录](./governance/2026-12-05-phase55-m5-1-downstream-impact.md) |
| 11 | 分页 | Paginator | 自动换行 | 同左 | 单行 | 已实现（`paginator.vue:124`） |
| 12 | 标签页 | Tabs | 列表横向滚动 | 同左 | 单行 | 已实现（`tabs-list.vue:29`） |
| 13 | 长文本容器 | FileUpload 文件名、面板选项文本 | `min-width: 0` + 省略号 | 同左 | 同左 | 已实现（`file-upload.vue:331`）；面板选项文本随 #3 / #4 收敛 |
| 14 | 表单控件宽度 | Input 家族 / Slider / InputNumber | `width: 100%`，上限由使用方容器决定 | 同左 | 默认 `max-width` token | 已实现（`input.vue:122`、`slider.vue:142`、`input-number.vue:258`）。**Slider**：水平滑块默认 `min-width: min(120px, 100%)`，容器窄于 120px 时随容器收敛（`--caomei-slider-min-width` 覆盖仍生效）。**InputNumber 步进按钮**：宽度随组件可用宽度动态 `clamp(24px, 14%, min(控件高度, 44px))`（`--caomei-input-number-button-width` 可覆盖），窄容器让位数值区（下限 24px、默认 12rem 上限下 24–27px），宽容器放大触控目标（触摸密度最高 44px；`test/e2e/component-geometry.e2e.ts` 断言） |
| 15 | 单元素展示 | Card / Tag / Badge / Message / Skeleton / Image / Avatar | 随容器自适应 | 同左 | 同左 | 无风险（`image.vue:149`、`message.vue:104` 为 `width: 100%`；`card.vue:135` 宽度随容器；`tag.vue:73`、`avatar.vue:91`、`badge.vue:81` 为随内容 / 定尺寸元素；`skeleton.vue:78` 宽度默认 `100%`） |
| 16 | 触摸目标 | Checkbox / RadioButton / Switch / icon 按钮 / Breadcrumb 链接 / DataTable 排序 / Select 清除 / 字段族内联行 | 维持视觉尺寸；**P0 清除 / 关闭 icon 按钮与 P1 表单控件盒（Checkbox / RadioButton / Switch / Slider 滑柄 / ColorPicker 滑柄）的命中区 ≥24×24**（`::after` 不可见扩展，视觉盒不变） | — | — | **P0 已实现（2026-11-03）**：`--caomei-hit-target-min: 24px` + `.caomei-hit-target` 原语，作用于 TagsInput / MultiSelect / AutoComplete / Tag / Message 的清除 / 关闭按钮（含值片删除）与 Password（Input 清除）；多行值片的行距 +2px（4 → 6），使相邻 24px 命中区不重叠。`test/e2e/hit-target.e2e.ts` 以 `elementFromPoint` 实测 24×24 命中 + 24 外不命中 + **相邻目标中心距 ≥24** + 未纳入的 20px 按钮负向对照。**P1 已实现（2026-11-10，Phase 30 M4-1）**：同一原语扩到 17 个表单控件盒目标（Checkbox 2 / RadioButton 6 / Switch 2 / Slider 3 / ColorPicker 滑柄 4），逐族视觉盒上限与逐轴采样见 §4 断言 7。**P2 已实现（2026-11-12，Phase 31 M4-1）**：行高受限目标（Breadcrumb 链接 2 / DataTable 排序 3 / Select 清除 1）复用同一 `::after` 原语；字段族内联行只对**根容器无点击承接**的普通 Input 生效（控件盒填满外壳内容高，16 → 34），TagsInput / MultiSelect / AutoComplete 的锚点已绑定点击聚焦、有效目标即锚点面故不改；值片与值片内 icon 属非交互视觉元素，不计为指针目标 |
| 17 | 浮层断点宽度 | Dialog（`breakpoints`） | 使用方传入的视口上限 → 面板宽度；命中多个取最窄档 | 同左 | 未传时按 `size` 档位宽度 | 已实现（`dialog.vue` 按实例属性选择器注入媒体查询 + `breakpoints.ts` 解析 / 生成；键须 px、值须安全长度，非法条目忽略；未使用 `!important`、无视图口监听） |
| 18 | 栅格布局 | Row / Col | 断点 `span` / `offset` / `order` 按视口覆盖（`sm` ≤640 / `md` ≤768 / `lg` ≤1024，窄档覆盖宽档） | 同左（`md` 档仅在传入 `md` 时改变形态） | 默认 24 栏，未传断点时维持桌面取值 | 已实现（`row.vue`：24 栏 CSS Grid + `gap` 承载 gutter；`col.vue`：`grid-column` / `order` 由 CSS 变量驱动，三条 `@media (width <= 640 / 768 / 1024px)` 按宽→窄源序覆盖） |
| 19 | 移动端列表壳 | Cell / CellGroup / Tabbar | 行高 ≥44（触摸密度 52）；长文案单行截断；标签栏均分且不横向溢出 | 同左 | 同左 | 已实现（`cell.vue` 行高取 `--caomei-control-height-lg`、标题 / 描述 / 值 `text-overflow: ellipsis`；`tabbar-item.vue` 条目 `flex: 1 1 0` + `min-width: 0`、底部叠加安全区） |
| 20 | 底部操作面板 | ActionSheet | 高度 `min(90dvh, 420px)`；正文纵向滚动、取消项常驻；落在视口内 | 同左 | 同左 | 已实现（以 Drawer `position="bottom"` 组合，`drawer.vue` 的 `height` 与 `@supports (height: 100dvh)` 回退；正文 `overflow: auto`） |
| 21 | 空态 | Empty | 标题 / 说明 / 操作按 `overflow-wrap` 折行，不裁切、不横向溢出 | 同左 | 同左 | 已实现（`empty.vue` 的 `overflow-wrap: anywhere` 与 `max-width: 100%`；窄屏只收紧留白） |
| 22 | 双栏穿梭 | Transfer | 双栏转单列上下堆叠，动作区改横排 | 双栏并排（≤640 才转单列） | 双栏并排 | 已实现（`transfer.vue:285-293`：`@media (width <= 640px)` 把 `.caomei-transfer` 置 `grid-template-columns: 1fr`、`.caomei-transfer__actions` 改 `flex-direction: row`） |
| 23 | 浮层面板可用宽收敛 | Popover / Popconfirm / Tooltip | 面板宽取 `min(20rem, 可用宽)`（可用宽由 popper 给出，含碰撞内边距，故面板始终落在视口内） | 同左 | 同左 | 已实现（`popover-content.vue:85` 的 `max-width`、`popconfirm.vue:207` 的 `width`、`tooltip-content.vue:45` 的 `max-width` 均取 `--reka-*-content-available-width`；Tooltip 有显式回退 `20rem`，Popover 的 `max-width` 与 Popconfirm 的 `width` 未设显式回退（变量缺失时分别退 `none` / `auto`）。三者均无宽度 / 断点类 `@media`，收敛完全由 popper 可用宽驱动） |
| 24 | 级联列面板 | Cascader | 面板 `max-width` 取 `min(40rem, 可用宽)`；列容器在此基础上扣除面板内边距与边框并横向可滚（`overflow: auto`） | 同左 | 同左 | 已实现（`cascader.vue` 的面板与列容器 `max-width`） |
| 25 | 时间面板可用尺寸 | TimePicker | 面板 `max-width` / `max-height` 取 popper 可用宽 / 高（回退 `none`），可用空间不足时面板内 `overflow: auto` 滚动 | 同左 | 同左 | 已实现（`time-picker.vue:628-630`） |
| 26 | 描述列表列数 | Descriptions | 强制单列（`cols-1` 不受该媒体查询约束，效果同为单列）；容器 ≤640px 时横向条目退纵向 | 退 2 列（原 ≥3 列配置） | 按 `column` 配置（恰 1024px 仍命中 2 列档；`cols-1` 除外） | 已实现（`descriptions.vue:94,100` 两条 `@media`；窄容器退纵向见 `descriptions-item.vue:125`；条目跨列见 `descriptions-item.vue:108,114`） |

## 4. 验收标准

**视口**：

| 档 | 视口 | 设备描述符 | 承载面 |
| --- | --- | --- | --- |
| mobile | 390×844 | Pixel 5 | 全部 E2E 用例 |
| tablet | 768×1024 | Galaxy Tab S4 | 全部 E2E 用例 |
| desktop | 1280×800（≥1024 位作为形态回归） | Desktop Chrome | 全部 E2E 用例 |
| mobile-320（定向） | 320×568 | Galaxy S9+ | 只跑 `responsive.e2e.ts` —— sm 档（≤640）**内部点** |
| gap-900（定向） | 900×1024 | Galaxy Tab S4 | 只跑 `responsive.e2e.ts` —— 769–1023px「无档可用」区间的**内部点** |
| mobile-360（定向） | 360×800 | Pixel 5 | 只跑 `responsive.e2e.ts` —— 主流 Android 宽度 |
| mobile-414（定向） | 414×896 | Pixel 5 | 只跑 `responsive.e2e.ts` —— 大屏手机宽度 |
| wide-1536（定向） | 1536×960 | Desktop Chrome | 只跑 `responsive.e2e.ts` —— 2K 笔记本常见可用区 |
| desktop-1920（定向） | 1920×1080 | Desktop Chrome | 只跑 `responsive.e2e.ts` —— 桌面全高清宽度 |

**矩阵档的三项口径**：① 设备描述符取对应形态（手机 / 平板 / 桌面）后再覆盖 viewport，UA / 触摸 / DPR 与形态一致；② 六档定向档取**档内内部点或典型终端宽度**（非仅断点端点），用于拦「按精确宽度或反向方向（`min-width`）误写」的规则，并覆盖宽屏与主流移动形态；③ 定向档只承载响应式用例（`playwright.config.ts` 的 `only: 'responsive'`），不放大其余 E2E 用例量级。**自驱视口探针**（用例内 `setViewportSize` 到窄于面板内容宽 / 低于面板内容高的合成视口，具体数值以 `test/e2e/responsive.e2e.ts` 的常量为准）只随**全量档**运行——其视口由用例自身设定、不随矩阵档变化，重复承载只会引入 DPR 取整的刀刃差异。

**断言**（对每个进入批次的组件，按其矩阵行的期望行为）：

1. **无横向溢出**：页面与组件根（或最近的容器）不得出现非预期横向溢出；**矩阵明确允许内部滚动**的组件（ButtonGroup / SplitButton / Tabs / DataTable）以「容器 `overflow-x` 在 sm / md 档为 `auto` / `scroll`、桌面（lg，默认形态）为 `visible`，且成员自身不被裁切（成员 `scrollWidth <= clientWidth + 1`）」判定，并在内容确实超宽（`scrollWidth > clientWidth`）时按档位核验确有滚动量；
2. **浮层 / 面板在视口内**：`left >= 0 && right <= innerWidth`（需要滚动的面板另满足内容可滚动可达）；
3. **关键内容不丢失**：按钮 / 选项文本完整可见，或按矩阵明确允许省略号（省略号场景须保留可访问名或 `title`）；**换行类容器不得出现纵向裁切**（`scrollHeight <= clientHeight + 1`，且每个成员的 rect 完整落在容器 client rect 内——只测横向 `scrollWidth` 会漏检被固定高度裁掉的行）；**受可用高上限约束的浮层面板**（矩阵 #6）在可用高小于内容时允许纵向滚动降级，其断言为「内容完整，或滚到底后末位成员完整落在面板 client rect 内」，不得把设计内滚动判为裁切（2026-11-02 修正，口径见 [G4 记录](./governance/2026-10-31-phase26-g4-rollback-and-known-limitations.md) §4.2）；
4. **桌面无回归**：1280×800 下组件几何与计算样式与批次实施前的基线一致；基线（截图或计算样式快照）随该批次的验证记录归档；
5. **0 console error**；
6. **面板不窄于触发器**（仅「面板宽度匹配触发器」的浮层组件：Select / MultiSelect / AutoComplete）：可用宽足够时面板宽 `>= 触发器宽 - 1` —— 该断言用于守卫 `min(触发器宽, 可用宽)` 收敛语义与 Reka 变量重命名导致的静默失效。

7. **P0 / P1 / P2 命中区**（P0 2026-11-03 / P1 2026-11-10 / P2 2026-11-12 起）：清除 / 关闭 icon 按钮与表单控件盒的视觉盒不变，命中范围 `≥ --caomei-hit-target-min`（默认 24×24，WCAG 2.5.8），且**同一交互族内相邻目标的 Chebyshev 中心距（`max(|dx|, |dy|)`）≥24**（两个 24px 宽的方命中区不相交的判据；多行值片经行距 +2px 保证，P1 由夹具行距 `space-3` 保证）。判定 = **逐轴**取 `max(宿主边长, 24)`：某轴已 ≥24 时该轴不再要求扩展（RadioButton 根含标签并集、Switch 轨道 40×22），短于 24 的轴在 `max(边长, 24)/2 - 0.5` 处取内侧采样点、`+1` 处取外侧采样点；两轴都短于 24 时补四角，与 P0 既有的 9 点方框采样一致。P1 另断言宿主短边 `<24`（证明命中区是不可见扩展而非放大视觉盒），并以未纳入 P0 / P1 的 20px 普通按钮作负向对照。常驻用例 `test/e2e/hit-target.e2e.ts`（P0 37 + P1 17 + P2 6 个不可见扩展目标 + 1 个内联输入行，三视口），矩阵扩面由 `responsive.e2e.ts` 复用同一探针。**配对范围**：P1 按交互族分别取最小中心距；P0 侧对 `#hit-target` 全域取最小（比按族更严，属保守断言，夹具扩容时须按此口径核对）。P2 的不可见扩展目标（Breadcrumb 链接 / DataTable 排序 / Select 清除）纳入同一逐轴判据；内联输入行不适用「宿主短边 <24」的不可见扩展判据，改断言控件盒短边 ≥24 且外壳高度不超既有单行契约。**视觉基线边界（2026-11-03 已收口）**：TagsInput / MultiSelect / AutoComplete 的值片与 `#hit-target` 已纳入 `test:visual`（390 视口折行形态）与 `capture:styles`（值片 / 删除按钮视觉盒 / `::after` 命中区逐属性），见[M1-3 记录](./governance/2026-11-03-phase27-m1-3-mobile-matrix-baseline.md)；P1 的视觉盒与 `::after` 逐属性断言见[Phase 30 M4-1 记录](./governance/2026-11-10-phase30-m4-1-hit-target-p1.md)。

**键盘聚焦（滚动类容器的追加口径，2026-09-17 用户裁定）**：按**聚焦前**的实际几何分档判定——

- 聚焦前该成员与容器 client rect **完全不相交**（完全落在滚动区外）⇒ 聚焦后必须**完整**落在容器 client rect 内；
- 聚焦前该成员已与容器可视区相交 ⇒ 聚焦后必须仍相交（不得被滚出可视区）。

> **为何不是「无条件完整可见」**：Chromium 的焦点滚动只在聚焦元素与滚动区**完全不相交**时才介入（触发后按居中滚动）；若聚焦前已存在一条像素级可见边（例如前一个成员居中滚动后留下的窄边），浏览器不再滚动，聚焦成员可能只露出几像素。该行为已在无组件 CSS 的纯 HTML 夹具上复现同构几何，判为**非本库特有**。用户裁定（2026-09-17，选项 A）采纳上述分档口径，**不**为此要求组件新增 `focusin` 主动滚动；「无条件完整可见」作为增强候选登记于 [Backlog §1.5](../plan/backlog.md)（含作用域 / 页面纵向滚动副作用 / RTL 等待评估项）。

浮层组件另须通过[测试规范 §5.1](../standards/testing.md) 的页面稳定性测量（遮罩完整、`in-flow` 不位移、CLS 归因）。

**承载方式**：布局断言只由 Playwright 多视口用例承担（happy-dom 无布局引擎，组件单测不写几何断言）；文档站 demo（`.demo-row`）与 `playground` 作为人工核对入口。常驻用例位于 `test/e2e/**`（`pnpm test:e2e`，夹具为 `test/e2e/fixtures/` 下的 Vite 应用，被测对象是 `src/` 源码）；配置见仓库根 `playwright.config.ts`，**档位与承载面以上表为准（单一事实源）**。**§4 断言 1 的受检面（section 清单）设下界守卫**（`responsive.e2e.ts` 的 `MIN_SECTIONS`）——清单被整体删项或解析失效时用例会失败而非静默变绿。**矩阵扩面（2026-11-03 起）**：`#density-axis` / `#density-outside` / `#hit-target` 进入该清单，密度轴档位与 P0 命中区探针随 390 / 768 / 1280 三档及六个定向档各跑一遍；2026-11-20 起 `#cell-group` / `#tabbar` / `#action-sheet` / `#empty` 同批进入清单，受检面下界同步上调为 **25**。

**验证记录归档**：批次验证记录与截图落 `test-results/<批次>/`（gitignored 任务态，供人工查看）；**结论与关键实测值必须同步落可提交位置**（本文件该批次行、`docs/plan/todo.md` 交付状态或提交信息），不得只留在 gitignored 目录。断言 4 的**「改动前基线」**（改动前数值表 + 计算样式快照 + 已知边界）落 `docs/design/governance/[YYYY-MM-DD]-<批次>-baseline.md`（可提交），取证脚本与原始 JSON 落 `test-results/<批次>/`（gitignored，供复现）；示例见[批次 3 基线记录](./governance/2026-09-17-m2-batch3-calendar-baseline.md)。自 2026-09-17 起，断言 1 / 2 / 3（含键盘聚焦子句，按分档口径）/ 5 / 6 由常驻 Playwright 用例承载（`test/e2e/**`），批次交付以 `pnpm test:e2e` 为可复现基线；**断言 4 仍需批次自身的基线归档**，常驻用例只覆盖其形态回归部分（如窄屏规则在桌面不生效）。

## 5. 判定门槛与分批清单

**门槛**：矩阵「现状」列为「待补 / 待实测确认 / 待决策」且属于**库内职责**的组件才进入批次；属使用方职责或已具备收敛能力的组件不进入。截至 2026-09-17 三个批次均已交付，矩阵无「待补 / 待实测确认 / 待决策」行（#10 / #16 为「维持」，其余为「已实现 / 无风险」）。

| 批次 | 组件 | 依据 |
| --- | --- | --- |
| 批次 1（已交付 2026-09-16） | Select、MultiSelect、AutoComplete、DropdownMenu | 同一缺陷类：浮层面板缺宽度上限（矩阵 #3 / #4），修法一致 |
| 批次 2（已交付 2026-09-16） | Toolbar、ButtonGroup、SelectButton、SplitButton、ColorPicker、Dialog / ConfirmDialog（footer 换行） | 窄屏必现溢出或裁切（矩阵 #1 / #5 / #7 / #8） |
| 批次 3（已交付 2026-09-17） | DatePicker / Calendar | 需先实测确认（矩阵 #6）→ 实测确认面板缺可用宽上限，按批次 1 同源修法收敛；基线见[批次 3 记录](./governance/2026-09-17-m2-batch3-calendar-baseline.md) |
| 不纳入 | DataTable 卡片化、Dialog 转全屏、Stepper 方向转换 | 均属使用方职责或已由用户决策维持现状（见下；P0 清除 / 关闭按钮与 P1 表单控件盒命中区已分别于 1.1.0 与 Phase 30 M4-1 交付，见 §3 #16）；页面级栅格已由 `CaomeiRow` / `CaomeiCol` 组件原语内建（见 §1），不属本清单的适配批次 |

**偏差与决策记录**：

- **批次口径偏差**：登记门槛写「判为需适配的 Tier 0 / Tier 1 组件为一批」（Tier 分层见[组件设计](./components.md)）。经源码核对，Tier 0 / Tier 1 中多数组件的窄屏形态已收敛（矩阵 #1 的面板宽度、#9、#11，以及 #14 中的 Input 家族），库内**浮层面板宽度**类仅 Select / MultiSelect 待补；而「必现溢出 / 裁切」的项既有 Tier 0 / Tier 1 的 Dialog、ConfirmDialog（footer 换行），也有 Tier 2 / Tier 3 的布局类（Toolbar、ButtonGroup、SelectButton、ColorPicker）。故批次 1 以**缺陷类**为单位（含同缺陷类的 AutoComplete（Tier 3）、DropdownMenu（Tier 2）），批次 2 承接其余必现溢出的横向布局类。偏差已在[待办事项](../plan/todo.md) 登记。
- **已决策 ①（2026-09-16，用户）**：触摸目标**不整体提升到 ≥44px**，控件视觉尺寸维持现状（Checkbox / RadioButton 18px、Switch 40px、`control-height-sm` 28px）。2026-11-03 起 P0 清除 / 关闭按钮、2026-11-10 起 P1 表单控件盒、2026-11-12 起 P2 行高受限目标按 WCAG 2.5.8 提供 ≥24×24 命中区（见下三条），视觉盒不变。**2026-12-18 例外（用户反馈）**：InputNumber 步进按钮宽度随组件可用宽度动态变化，宽容器 / 触摸密度最高 44px（见 §3 #14）；属单组件反馈修复，不改变其余组件的触摸目标口径。
- **P0 命中区落地（2026-11-03，Phase 27 M1-2）**：把**清除 / 关闭类 icon 按钮**的命中区扩到 **≥24×24**（`--caomei-hit-target-min` 默认 24px + `.caomei-hit-target` 的 `::after` 不可见扩展，按钮视觉盒不变），覆盖 TagsInput / MultiSelect / AutoComplete（含值片删除）/ Password（Input 清除）/ Tag / Message。多行值片的**行距 +2px**（4 → 6）使相邻 24px 命中区不重叠（WCAG 2.5.8 间距轴）。该批**不涉及** ≥44 提升，**决策 ① 仍成立**；P2（行高受限 / 内联行）随后于 Phase 31 M4-1 交付（见下条）。
- **P1 命中区落地（2026-11-10，Phase 30 M4-1）**：同一原语扩到**表单控件盒 17 个目标**——Checkbox 2（控制盒）、RadioButton 6（根节点，宽度由关联标签并集承接、只补高度）、Switch 2（轨道 40×22，`::after` 不参与轨道绘制）、Slider 3（单值 1 + 区间 2 滑柄）、ColorPicker 滑柄 4（两块内联面板的区域 / 色相滑柄）。视觉盒逐族保持原尺寸（18 / 18 / 22 / 18 / 18px 边框盒；RadioButton 项指指示器，根节点高随标签行盒），命中区逐轴补到 24px；`test/e2e/hit-target.e2e.ts` 按交互族断言几何与间距，[Phase 30 M4-1 记录](./governance/2026-11-10-phase30-m4-1-hit-target-p1.md) 给出证据。P2（行高受限 / 内联行）此后于 2026-11-12 交付，见下条。
- **P2 命中区落地（2026-11-12，Phase 31 M4-1）**：行高受限目标 6 个（Breadcrumb 链接 2 / DataTable 排序 3 / Select 清除 1）复用 `.caomei-hit-target` 不可见扩展，视觉盒保持 18 / 18 / 短边 20；字段族内联行中，普通 Input 的根容器无 click-to-focus，故以控件盒 `align-self: stretch` 填满外壳内容高（md 34px，视觉盒不变），TagsInput / MultiSelect / AutoComplete 的锚点已有 `@click` 聚焦绑定故不改，值片与值片内 icon 为非交互视觉元素。`test/e2e/hit-target.e2e.ts` 增 P2 分族断言（6 个扩展目标 + 内联输入行），证据见[Phase 31 M4-1 记录](./governance/2026-11-12-phase31-m4-1-touch-target-p2.md)。
- **实测复核（2026-10-16，Phase 25 M2-2）**：对主夹具按真实渲染**逐组件实测**命中区（390×844 与 320×568 两档，受检 293 个可点目标）——结论：① 289 个目标中 **≥44×44 仅 9 个**（FileUpload 拖拽按钮 / Stepper / Textarea 各 3）、**24 ~ 43.99 者 193 个**、**< 24×24 者 87 个（30.1%）**（WCAG 2.5.8 达标为多数但非绝大多数；Button 无达标项，夹具无 `size="lg"` 实例）；② 不达标者中 **`13.33×13.33` 清除 / 关闭 icon 按钮 34 个**（最大单一构成）与**字段族内联输入行 `×16` 共 22 个**居前；③ 既有决策 ① 的四个对象（Checkbox 18 / RadioButton 18 / Switch 40×22 / `control-height-sm` 28）全部复现、结论不冲突。**决策 ① 维持**（本轮按用户裁定只出清单与建议、不改样式）；提升建议按 **P0（icon 按钮，可用 `::after` 不可见命中区原语、视觉盒零变化）/ P1（表单控件族）/ P2（需改行高、会触及视觉基线者）** 分级，逐组件清单与影响面见[触摸目标实测复核记录](./governance/2026-10-16-phase25-m2-2-touch-target-audit.md) §3 / §4。
- **已决策 ②（2026-09-16，用户）**：Stepper 横向窄屏**由使用方适配**——组件不内建横向→纵向的自动转换或滚动策略，需纵向形态时由使用方改 `orientation="vertical"`（已登记于 [Stepper 组件文档](../components/stepper.md) 与本节 §1 使用方职责）。**2026-12-05 修复**：横向形态标题 / 描述加 `min-width: 3em`，不再塌成单字列；极窄容器或步数较多（如 320px 下 4 步）时仍建议 `orientation="vertical"` 或自备滚动容器（见 [Phase 55 收口记录](./governance/2026-12-05-phase55-m5-1-downstream-impact.md)）。
- **已决策 ③（2026-09-16，用户）**：「DataTable 转卡片列表」「Dialog 转全屏」**不作为默认行为**，窄屏以响应式适配（横向滚动 / 内收宽度 / 换行 / 截断）为主；卡片化与全屏化仅在业务需要时由使用方实现（结论与 §1 非目标一致）。
