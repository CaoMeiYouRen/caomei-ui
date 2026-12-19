# Phase 66 M3：成熟组件库对照行为表、缺口分级与 DataTable tableStyle

- **时间**：2026-12-20
- **条目**：M3-1 对照行为表、M3-2 分级缺口清单与优先级、M3-4 其余入选增强实现（`DataTable` 内层 table 样式钩子 `tableStyle`）
- **输入**：[Phase 66 登记批次](./2026-12-20-phase66-registration.md) §2；[第五十三轮范围评估](./2026-12-19-next-stage-scope-evaluation-53.md) C2
- **性质**：只读盘点 + 1 项入选实现（M3-4）；M3-3 `Rating` 半星指针目标合规见 [M3-3 记录](./2026-12-20-phase66-m3-rating-half-target.md)
- **批次说明**：M3-3（Rating）与 M3-1 / M3-2 / M3-4（盘点 + DataTable `tableStyle`）为两个独立组件实现，按登记 M3-4「每项独立提交」分别提交；本记录随 M3-4 批次提交。

## 1. 取证口径与版本

| 库 | 版本 / 快照 | 本轮取证来源 |
| :--- | :--- | :--- |
| caomei-ui（本仓） | `master` @ `decbd392`（`1.8.0` 之后） | 源码 + 组件文档 + 既有治理记录（逐行见 §2「来源」列） |
| PrimeVue | `5.0.6`（[Phase 61 M1-2 记录](./2026-12-10-phase61-m1-2-cross-library-visual-rules.md) 版本快照） | 本仓组件页「从 PrimeVue 迁移」表与既有对照记录 |
| Element Plus | `2.14.9`（同上快照） | [Phase 60 M4-2 记录](./2026-12-09-phase60-m4-2-difference-triage.md) D5 / D8 |
| Ant Design Vue | `4.2.6`（同上快照） | 同上 D8 |
| Vuetify | `4.4.0`（2026-12-15 快照） | 仅 [2026-12-15 Rating 目标尺寸记录](./2026-12-15-rating-target-size.md) |
| Mantine | — | 本批未取证 |
| Radix / Base UI | — | 本批未直接取证；原语能力以 Reka UI 源码为准（备注见 §2 表下） |

- 下游只读取证命令（2026-12-20）：`grep -rn "<CaomeiDatePicker" caomei-auth momei caomei-todo dependfix --include=*.vue --include=*.ts --exclude-dir=node_modules --exclude-dir=.nuxt --exclude-dir=dist --exclude-dir=artifacts --exclude-dir=tests` → **4 仓 / 9 文件 / 13 处**（`caomei-auth` 2 文件 2 处、`momei` 4 文件 6 处、`caomei-todo` 2 文件 3 处、`dependfix` 1 文件 2 处）；`grep -rn "disabledDate\|disabled-date\|disabledDates"` 同样范围 0 处（DatePicker 禁用日期无下游调用，归纯对齐 G3）。
- 下游证据（M3-4 入选）：`momei/pages/admin/posts/index.vue:739-744` 注释「caomei `DataTable` 无 `table-style` / `scrollable` 契约……以 scoped 深度选择器保持同一声明」及 `:deep(.caomei-data-table__table) { min-width: 80rem }` 实际写法（2026-12-20 只读检出）。
- 约束：格内写明具体行为或「未实现」= 有既有记录 / 本仓源码依据；`—` = 本批未取证，不作「缺失 / 对齐」判断。各库版本为 2026-12-10 ~ 2026-12-15 快照，不代表 2026-12-20 最新版本。

## 2. 对照行为矩阵（11 行 × 8 库）

| 行 | 维度（组件族 · 行为） | 本仓 caomei-ui | PrimeVue | Element Plus | Ant Design Vue | Vuetify | Mantine | Radix | Base UI | 来源 |
| :-: | :--- | :--- | :-: | :--- | :--- | :-: | :-: | :-: | :-: | :--- |
| R1 | DataTable · 排序 / 选择 / 列宽 / 分组 / 行展开 / 分页 / 内层 table 样式 | 有（+ **M3-4 新增 `tableStyle`** 以替代内层 `<table>` 深度选择器） | — | — | — | — | — | — | — | 本仓 `src/components/data-table/types.ts`；下游证据 `momei/pages/admin/posts/index.vue:739-744` |
| R2 | DataTable · 空态 / 加载态 | 有（`emptyText` / `#empty` / `loading` / `aria-busy`） | — | — | 有 `Empty`（空态） | — | — | — | — | 本仓 `data-table.vue`；Ant Design Vue：Phase 60 M4-2 D8 |
| R3 | Form · 校验形态 | 函数式 `validate`，无 `rules` schema | — | 有 `rules` schema | — | — | — | — | — | 本仓 `src/components/form/types.ts`；Element Plus：Phase 60 M4-2 D5 |
| R4 | Form · 字段纵向节奏钩子 | 有（`label-gap` / `message-gap` + 旧钩子回退） | — | — | — | — | — | — | — | 本仓 [Phase 66 M1 记录](./2026-12-20-phase66-m1-style-hooks.md) |
| R5 | DatePicker · 禁用日期谓词 | 未实现（组件页迁移节列未实现；纯对齐，本阶段不做） | 有 `disabledDates` / `disabledDays`（数组形态，迁移表） | — | — | — | — | — | — | 本仓 `docs/components/date-picker.md` 迁移节；PrimeVue 同 |
| R6 | DatePicker · 区间 / 月 / 年 / 时间粒度 | 有（`selectionMode` 6 档 + `showTime` + `minValue` / `maxValue`） | — | — | — | — | — | — | — | 本仓 `src/components/date-picker/types.ts` |
| R7 | Select 族 · 面板内搜索 | 未实现（有意：Reka listbox owned child 冲突） | — | — | — | — | — | — | — | 本仓 `docs/components/select.md` 迁移节 |
| R8 | Select 族 · 多选 / 清除 / 宽度上限 | 有（`MultiSelect` / `showClear` / `max-width` 钩子回退链） | — | — | — | — | — | — | — | 本仓 [Phase 66 M1 记录](./2026-12-20-phase66-m1-style-hooks.md) |
| R9 | Menu · 键盘导航 / 子菜单 / 复选与单选 | 有（`DropdownMenu` / `Menubar` / `ContextMenu` 族） | — | — | — | — | — | — | — | 本仓 `src/components/{dropdown-menu,menubar,context-menu}/**` |
| R10 | Menu · typeahead 字符跳转 | — | — | — | — | — | — | — | — | 本批未取证（含本仓） |
| R11 | Rating · 半星指针目标合规（WCAG 2.5.8） | **M3-3 已修复**（单星单目标 24×24 + 指针 x 取半星） | 无半星；16+4=20px 不达标 | 半星；small 20px 不达标 | 半星；small 23px 不达标 | 半星；compact 14px 不达标 | — | — | — | 本仓 M3-3 记录；其余库：2026-12-15 Rating 目标尺寸记录 |

> 原语能力备注（不构成 Radix / Base UI 取证，本批未接线）：本仓底层 Reka UI 的 `DatePickerRoot` / `CalendarRoot` / `RangeCalendarRoot` 支持 `isDateUnavailable` 透传（`node_modules/reka-ui/dist/DatePicker/DatePickerRoot.js` 等）；本批未实现 DatePicker 禁用日期（G3 纯对齐未选），保留该能力备注供未来触发时参考。

## 3. 未取证边界（逐库逐格枚举，与 §2 `—` 一一对应）

- **PrimeVue**（9 格）：R1、R2、R3、R4、R6、R7、R8、R9、R10。
- **Element Plus**（9 格）：R1、R2、R4、R5、R6、R7、R8、R9、R10。
- **Ant Design Vue**（9 格）：R1、R3、R4、R5、R6、R7、R8、R9、R10。
- **Vuetify**（10 格）：R1 ~ R10。
- **Mantine**（11 格）：R1 ~ R11。
- **Radix**（11 格）：R1 ~ R11。
- **Base UI**（11 格）：R1 ~ R11。
- **本仓列**（1 格）：R10（Menu typeahead）。
- **合计**：**71 格** = 9 + 9 + 9 + 10 + 11 + 11 + 11 + 1（本仓 R10）；未取证格不作任何缺失 / 对齐结论，不参与 §4 分级。

## 4. 分级缺口清单与优先级（M3-2）

| 编号 | 对应行 | 候选 | 分级 | 重要 / 紧急 | 结论与落点 |
| :--- | :--- | :--- | :--- | :-: | :--- |
| G1 | R11 | `Rating` 半星指针目标合规 | 合规缺陷 + 8 库对照（用户已裁定并入本阶段） | 4 / 2 | **M3-3 实现** |
| G2 | R1 | `DataTable` 内层 table 样式钩子（`tableStyle`） | **有下游证据**：`momei/pages/admin/posts/index.vue:739-744` 被迫用 `:deep(.caomei-data-table__table)` 写 `min-width: 80rem` 并注明上游缺 `table-style` 契约 | 4 / 2 | **M3-4 入选实现**（见 §5）；作为 M3 第二个入选增强 |
| G3 | R5 | `DatePicker` 禁用日期谓词 | 纯对齐（4 仓 9 文件 13 处未见禁用日期调用） | 2 / 1 | 只登记 Backlog §1.1 延后（触发条件 = 下游提出禁用日期需求）；不做 |
| G4 | R7 | `Select` 面板内搜索 | 纯对齐 + 架构冲突（Reka listbox 语义） | 2 / 1 | 维持不采纳（组件页已写明 ARIA 理由）；不新增候选 |
| G5 | R3 | `Form` rules schema | 纯对齐 + 已有决策 | 2 / 1 | 维持 [Phase 60 M4-2](./2026-12-09-phase60-m4-2-difference-triage.md) D5 不采纳 |
| G6 | R10 | `Menu` typeahead | — | — | 未取证不作缺口结论；触发条件 = 下游提出具体页面需求 |

**逐行落点（R1 ~ R11，无静默豁免）**：

| 行 | 落点 |
| :-: | :--- |
| R1 | G2（M3-4 实现 `tableStyle`） |
| R2 | 无需行动（本仓已覆盖；仅 Ant Design Vue 有 `Empty`） |
| R3 | G5（维持不采纳） |
| R4 | 无需行动（Phase 66 M1 已交付） |
| R5 | G3（纯对齐，Backlog 延后） |
| R6 | 无需行动（本仓已覆盖） |
| R7 | G4（维持不采纳） |
| R8 | 无需行动（Phase 66 M1 已交付） |
| R9 | 无需行动（本仓已覆盖） |
| R10 | G6（未取证，无缺口结论） |
| R11 | G1（M3-3 实现） |

**候选覆盖声明**：§2 矩阵共 **11 行**（键集合：R1 DataTable 核心、R2 DataTable 空态 / 加载、R3 Form 校验形态、R4 Form 纵向节奏、R5 DatePicker 禁用日期、R6 DatePicker 粒度、R7 Select 搜索、R8 Select 多选 / 清除 / 宽度、R9 Menu 键盘 / 子菜单 / 复选与单选、R10 Menu typeahead、R11 Rating 半星目标）；逐行落点见上表（R1→G2、R2→无需行动、R3→G5、R4→无需行动、R5→G3、R6→无需行动、R7→G4、R8→无需行动、R9→无需行动、R10→G6、R11→G1），**逐条均有落点，无静默豁免**。

**M3-4 结论**：入选 **G2 `DataTable` `tableStyle`** 实现（有下游 `momei` 深度选择器证据；与 M3-3 `Rating` 合计 **2 个入选实现**，满足登记 §2.1「2–3 个入选实现（含 Rating）」与 M3-4「从有下游证据的缺口中选」）；G3 纯对齐只登记 Backlog 延后；G4 / G5 维持不采纳；G6 未取证。

## 5. M3-4 实现：`DataTable` 内层 table 样式钩子 `tableStyle`

- **证据**：`momei/pages/admin/posts/index.vue:739-744` 注释「caomei `DataTable` 无 `table-style` / `scrollable` 契约……以 scoped 深度选择器保持同一声明」与 `:deep(.caomei-data-table__table) { min-width: 80rem }` 实际写法（2026-12-20 只读检出；下游无法只靠公开 API 表达内层 `<table>` 布局）。
- **API**：`DataTableProps.tableStyle?: string | CSSProperties`，绑定到内层 `<table>` 元素（`[tableMinWidth?..., tableStyle]`；存在冻结列自动 `min-width` 时同名声明以 `tableStyle` 为准）。
- **文件面**：`src/components/data-table/types.ts`、`src/components/data-table/data-table.vue`、`src/components/data-table/data-table.test.ts`、`docs/components/data-table.md`、`docs/i18n/en-US/components/data-table.md`。
- **行为**：默认（未传）渲染逐值不变；下游可用 `:table-style="{ minWidth: '80rem' }"` 或字符串替代 `:deep(.caomei-data-table__table)`；不改变滚动容器 / 冻结列算法。
- **验证**：`npx vitest run src/components/data-table/data-table.test.ts` → **59 passed**（新增「`tableStyle` 作用于内层 table 且可覆盖冻结列自动 min-width」，含对象与字符串两形态）；`eslint` / `stylelint` / `vue-tsc --noEmit` / `lint-md` / `pnpm governance:check` / `pnpm docs:check` 通过。

## 6. Review Gate

- 独立 reviewer 复审后回填（`artifacts/review-gate/2026-12-20-phase66-m3-review.md`）。
