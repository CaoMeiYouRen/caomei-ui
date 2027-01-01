# Phase 70 M5-1（E1）：一线组件库差距矩阵刷新

- **时间**：2027-01-02
- **条目**：Phase 70 M5-1（E1 一线库对标矩阵刷新：旧矩阵 35/50、17 项、71 格未取证先复核并记录证据）
- **依据**：[Phase 70 登记批次](./2027-01-02-phase70-registration.md) §2；[2027-01-01 下一阶段规划草案](../../plan/drafts/2027-01-01-next-stage-planning.md) E1；旧矩阵 [Phase 60 M4-1](./2026-12-09-phase60-m4-1-library-detail-comparison.md)、[Phase 61 M1-2](./2026-12-10-phase61-m1-2-cross-library-visual-rules.md)、[Phase 66 M3](./2026-12-20-phase66-m3-library-gap-inventory.md)
- **边界**：只读文档 / 官方资料取证；**不做代码实现**、不改组件 / API / 依赖 / 下游、不改旧矩阵原文（旧记录保留时点快照）；不 push / 发布；无下游证据的纯对齐项继续 Backlog（不因「对标」自动启动）。

## 1. 版本与取证方式（2027-01-02 刷新）

| 库 | 本轮版本（`npm view <pkg> version --registry=https://registry.npmjs.org`） | 证据来源 |
| :--- | :--- | :--- |
| caomei-ui（本仓） | `1.9.1` 源码树（HEAD `05ed0cb9`，组件源码树等同 B1 提交 `37da3be8`） | 本仓源码 / 组件文档 / 治理记录 |
| Element Plus | `2.14.10` | Context7 `/websites/element-plus_en-us`（官方站文档） |
| Ant Design Vue | `4.2.6` | Context7 `/vuecomponent/ant-design-vue`（仓库文档 / 源码） |
| PrimeVue | `5.0.7` | Context7 `/websites/primevue`（官方 llms 文档） |
| Naive UI | `2.45.3` | Context7 `/tusen-ai/naive-ui`（仓库文档 / 源码） |
| shadcn-vue | `2.9.0` | Context7 `/unovue/shadcn-vue`（仓库 docs / skills） |

> 旧矩阵版本为 2026-12-09 ~ 12-15 快照；本轮更新为 2027-01-02 可查版本。Element Plus / Ant Design Vue / Naive UI / shadcn-vue 版本与旧快照一致；PrimeVue 5.0.6 → 5.0.7、Element Plus 2.14.9 → 2.14.10。Context7 文档为官方索引的当前文档线，个别条目文档未覆盖（标注「未逐条取证」），**未取证格不作「对齐 / 缺失」结论**。`shadcn-vue` 的 `2.9.0` 是 CLI / registry 版本，组件本体为复制进项目的源码，无运行时版本（沿用 Phase 60 §4 口径）。

## 2. 主线矩阵刷新（Phase 60 / 61 十维 + 五维视觉）

图例：**已取证·本轮** = 本轮经上述来源核对；**部分取证·本轮** = 本轮仅核对到部分事实（格内注明范围）；**沿用旧快照** = 旧矩阵已取证、本轮未重新核对（保留旧快照仅作参考）；`—` = 未逐条取证（本轮与旧矩阵均未取到该库该维度的可靠来源，不含旧快照）；未取证格不作结论。

| # | 维度 | caomei-ui（本仓源码） | Element Plus 2.14.10 | Ant Design Vue 4.2.6 | PrimeVue 5.0.7 | Naive UI 2.45.3 | shadcn-vue 2.9.0 |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | 焦点环 | `--caomei-focus-ring-*` 语义 token + `field-shell` 焦点变量 | — | **已取证·本轮**：`controlOutline` 别名 token，`controlOutlineWidth = lineWidth * 2` | **已取证·本轮**：`focus.ring.{width,style,color,offset,shadow}` token（InputTags 表） | **已取证·本轮**：组件 theme `boxShadowFocus`（如 Switch：`0 0 8px 0` 主色 30% alpha） | 沿用旧快照（`--ring`，本轮未复验） |
| 2 | 禁用态 | `--caomei-disabled-opacity`（整元素 0.6） | — | **已取证·本轮**：`colorBgContainerDisabled` / `colorTextDisabled` 别名 token | **已取证·本轮**：`disabled.background` / `disabled.color` token | **已取证·本轮**：`opacityDisabled`（组件 theme） | **已取证·本轮**：`data-disabled` + `disabled` 双通道（表单规则） |
| 3 | 加载态 | Button `loading` + `aria-busy` 多组件；1.9.1 reduced-motion 静态环 | **已取证·本轮**：Button / Switch `loading` 属性（Button 支持 loading 插槽 / loadingIcon） | 沿用旧快照（Button 级 `loading`） | — | **部分取证·本轮**：Switch theme `loadingColor`（其他组件未取证） | **部分取证·本轮**：`Spinner` 组件已取证；各组件 loading 态未逐条取证 |
| 4 | 空态 | `CaomeiEmpty` + 17 语 locale | **已取证·本轮**：`Empty` 组件 | 沿用旧快照（`Empty` + `description`/`image` 插槽） | — | — | **已取证·本轮**：`Empty` + `EmptyHeader/Media/Title/Description/Content` |
| 5 | 表单校验 | 函数式 `validate` + FormItem 作用域；无 rules DSL | **已取证·本轮**：Form `rules` + `model` + `validate` 方法 | **已取证·本轮**：Form `validate` / `validateFields` 方法 | **已取证·本轮**：控件 `invalid` 属性 + `Message severity="error"` 组合 | **已取证·本轮**：FormItem `validate({ trigger, callback })`，支持 rules / trigger | **已取证·本轮**：`data-invalid` + `aria-invalid` + `FieldError` 双通道 |
| 6 | 键盘与 a11y | axe 常驻 + 焦点可见 / 命中区 / ARIA 守卫 + 浮层 E2E | — | — | — | — | — |
| 7 | 密度 / 尺寸 | `size` 档 + `data-density="touch"` 正交轴 | **已取证·本轮**：全局配置 `size`（如 `small`）与 `zIndex`；紧凑算法未取证 | **已取证·本轮**：`compactAlgorithm`（可与 `darkAlgorithm` 组合） | 沿用旧快照（根 `font-size` 缩放） | — | — |
| 8 | 暗色 token | 语义 token + 6 预设；`.dark` / `data-theme` / `data-scheme="auto"` | **已取证·本轮**：`html.dark` + `theme-chalk/dark/css-vars.css`，可用 CSS 变量覆盖 | **已取证·本轮**：`theme.darkAlgorithm` 预设算法 | — | **已取证·本轮**：`darkTheme` + `NConfigProvider` 明暗两套 `themeOverrides` | **已取证·本轮**：主题 token 位于 `:root` / `.dark` |
| 9 | 动效 | `data-motion`（minimal / expressive）+ `prefers-reduced-motion` 兜底 + `check:motion-contract` | — | — | 沿用旧快照（`prefers-reduced-motion` 时入场动画置 0） | — | 沿用旧快照（`prefers-reduced-motion` 自动禁用 shimmer 等） |
| 10 | 边界文案 | 17 语 locale + Paginator 区间文案 | — | — | — | — | — |
| 11 | 按钮层级 | `color-mix()` 派生 hover/active + 13 个 `--caomei-button-*` 钩子 | — | — | 沿用旧快照（`primary.hoverColor` / `activeColor`） | — | — |
| 12 | 输入边界与焦点 | `field-shell`（border/focus/invalid/disabled 四组变量） | 沿用旧快照（`--el-input-focus-border-color` / `--el-border-color-hover`） | **已取证·本轮**：`controlOutline` / `controlOutlineWidth`（同上） | **已取证·本轮**：InputTags 输入件 `border.color` / `hover.border.color` / `focus.border.color` / `invalid.border.color` / `focus.ring.*` / `disabled.*` | — | 沿用旧快照（`--input`、`--ring`） |
| 13 | 表格表头 / 行分隔 / 斑马纹 | 15 个 `--caomei-data-table-*` 钩子 + `striped` 属性 | — | — | — | — | — |
| 14 | 浮层阴影与圆角 | 四级阴影 + `radius-sm/md/lg/full` + 遮罩 token | — | — | — | — | **部分取证·本轮**：`--radius` 派生 `--radius-sm..4xl`（0.6/0.8/1/1.4/1.8/2.2/2.6 倍）；Dialogs 沿用旧快照（`shadow-lg` + `rounded-lg`） |
| 15 | 空态与加载态视觉 | `Empty` + 17 语 + `Skeleton` + `aria-busy` | **已取证·本轮**：`Empty` 组件（插画填充阶梯旧快照） | 沿用旧快照（`Empty` 插槽 / `opacityLoading`） | — | — | **已取证·本轮**：`Empty` 组合 + `Spinner` 组件；`Skeleton` 旧快照 |

**覆盖声明（逐格对账）**：本表 **15 行 × 6 列 = 90 格**；本仓列 15 格来自源码（全部已核对）。对 5 个对库列共 **75 格**：**已取证·本轮 25 格** + **部分取证·本轮 3 格**（Naive UI 加载态 r3 仅 Switch theme；shadcn-vue 加载态 r3 仅 Spinner、r14 仅 `--radius` 派生）+ **沿用旧快照 10 格**（全部为旧矩阵已取证格）+ **未逐条取证 37 格** = 75 格（25 + 3 + 10 + 37 = 75）。
- **与旧矩阵对账（同一集合，非统计巧合）**：旧 Phase 60 M4-1（35/50 未取证）+ Phase 61 M1-2（17 项未取证）合并为 75 格，旧未取证 **52 格**、旧已取证 **23 格**。本轮：旧未取证 52 格中 **15 格** 已取证 / 部分取证（余 **37 格** 仍未逐条取证）；旧已取证 23 格中 13 格本轮复验（计入已取证 / 部分取证）、10 格沿用旧快照。因此「未逐条取证 37」与旧「52」是**同一集合**（旧未取证集合去掉本轮取证的 15 格），所有「沿用旧快照 10 格」均为旧已取证格，无旧未取证格混入。

### 2.1 已取证条目与来源（本轮 28 格 = 25 已取证 + 3 部分取证）

| 库 | 本轮核对维度（行号） | 官方文档 / 源码来源（Context7 路径） |
| :--- | :--- | :--- |
| Element Plus 2.14.10 | 加载态 r3、空态 r4、表单 r5、密度 r7、暗色 r8、空态与加载视觉 r15 | `/websites/element-plus_en-us`：`guide/dark-mode`（`html.dark` + `theme-chalk/dark/css-vars.css`）、`component/form`（`rules` / `model` / `validate`）、`component/empty`、`component/button` 与 `component/switch`（`loading` / loading 插槽 / loadingIcon）、`guide/quickstart`（全局 `size` / `zIndex`） |
| Ant Design Vue 4.2.6 | 焦点环 r1、禁用态 r2、表单 r5、密度 r7、暗色 r8、输入边界与焦点 r12 | `/vuecomponent/ant-design-vue`：`components/theme/util/alias.ts`（`controlOutline` / `controlOutlineWidth`、`colorBgContainerDisabled` / `colorTextDisabled`）、`site/src/vueDocs/customize-theme.en-US.md`（`darkAlgorithm` / `compactAlgorithm`）、`components/form/index.en-US.md`（`validate` / `validateFields`） |
| PrimeVue 5.0.7 | 焦点环 r1、禁用态 r2、表单 r5、输入边界与焦点 r12 | `/websites/primevue`：`llms/components/inputtags.md`（`focus.ring.{width,style,color,offset,shadow}` / `disabled.background` / `disabled.color` / `border.color` / `hover.border.color` / `focus.border.color` / `invalid.border.color`）、`llms/components/inputtext.md` 与 `llms/components/selectbutton.md`（`invalid` 属性）、`llms/components/message.md`（`severity="error"`） |
| Naive UI 2.45.3 | 焦点环 r1、禁用态 r2、加载态 r3（部分）、表单 r5、暗色 r8 | `/tusen-ai/naive-ui`：`src/switch/styles/dark.ts`（`boxShadowFocus` / `opacityDisabled` / `loadingColor`）、`src/form/demos/enUS/index.demo-entry.md`（`validate({ trigger, callback })`）、`demo/pages/docs/customize-theme/enUS/index.md`（`darkTheme` / `themeOverrides`） |
| shadcn-vue 2.9.0 | 禁用态 r2、加载态 r3（部分）、空态 r4、表单 r5、暗色 r8、浮层圆角 r14（部分）、空态与加载视觉 r15 | `/unovue/shadcn-vue`：`skills/shadcn-vue/rules/forms.md`（`data-disabled` + `disabled`、`data-invalid` + `aria-invalid` + `FieldError`）、`skills/shadcn-vue/rules/composition.md`（`Empty` 组合）、`apps/v4/content/docs/components/spinner.md`（`Spinner`）、`apps/v4/content/docs/04.theming.md`（`--*` tokens in `:root` / `.dark`）、`skills/shadcn-vue/customization.md`（`--radius` 派生） |

## 3. Phase 66 M3 行为矩阵（11 行 × 8 库）刷新范围

- 旧矩阵 88 格中 71 格未取证；本轮**优先刷新 5 个 Vue 库在核心行为行（R1 ~ R11）中可由官方文档核对的部分**，Mantine / Radix / Base UI 与 **Vuetify（Phase 66 M3 的 R1 ~ R10 共 10 格未取证）** 不在本轮 Context7 取证范围（保持旧记录未取证状态，原因：本轮按规划草案采用五个 Vue 一线库口径，其余库是否加入由用户决定），不在无证据下给出对齐 / 缺失结论。
- **本仓侧 11 行已按当前源码复核**（HEAD `05ed0cb9`，组件源码树等同 `37da3be8`）：R1 DataTable 排序 / 选择 / 列宽 / 分组 / 行展开 / 分页 / `tableStyle` 已具备；R2 空态 / 加载态（`emptyText` / `#empty` / `loading` / `aria-busy`）具备；R3 Form 为函数式 `validate`、无 rules DSL（维持不采纳）；R4 FormItem 纵向节奏钩子具备；R5 `DatePicker` 禁用日期未实现（Backlog 条件）；R6 DatePicker 6 档粒度 + `showTime` + `minValue`/`maxValue` 具备；R7 Select 面板内搜索未实现（Reka listbox 语义，维持不采纳）；R8 MultiSelect / clear / width 钩子具备；R9 Menu 族键盘 / 子菜单 / 复选单选具备；R10 Menu typeahead 未逐条取证；R11 Rating 半星 24×24 目标合规（Phase 66 M3-3）。
- **本轮复验 / 补充事实（库 × R 行；行定义按 Phase 66 M3 §2，仅列本轮 §2.1 可回溯且能对应到 R 行的已核对事实；未列出的行保持 Phase 66 M3 旧记录状态）**：

| 库 | 本轮核对行 | 本轮复验 / 补充事实（来源见 §2.1） |
| :--- | :--- | :--- |
| Element Plus | R2 / R3 | R2（DataTable 空态 / 加载态）：`Empty` 组件；Button / Switch `loading` 属性（loading 插槽 / loadingIcon）；R3（Form 校验形态）：Form `rules` + `model` + `validate` 方法 |
| Ant Design Vue | R3（R2 沿用旧快照） | R3：Form `validate` / `validateFields` 方法；R2 旧矩阵已记 `Empty`（空态），本轮未重新核对，**沿用旧快照** |
| PrimeVue | R3（R5 沿用旧快照） | R3：控件 `invalid` 属性 + `Message severity="error"` 组合；R5 旧矩阵已记 `disabledDates` / `disabledDays`，本轮未重新核对，**沿用旧快照** |
| Naive UI | R3 | R3：FormItem `validate({ trigger, callback })`，支持 rules / trigger |
| shadcn-vue | R2 / R3 | R2：`Empty` + `EmptyHeader / Media / Title / Description / Content` 组合、`Spinner` 组件；R3：`data-invalid` + `aria-invalid` + `FieldError` 双通道 |
| Mantine / Radix / Base UI / Vuetify | 全部 | 未纳入本轮（保持旧记录未取证） |

- 上述以外：R1（DataTable 行为）、R4（Form 纵向节奏）、R6（DatePicker 粒度）、R7（Select 面板搜索）、R8（Select 多选 / 清除 / 宽度）、R9 / R10（Menu 键盘与 typeahead）、R11（Rating 半星目标）在各库**本轮均未逐条取证**（保持 Phase 66 M3 旧记录状态，不据此下结论）；Phase 66 M3 的 R2 AntD / R5 PrimeVue / R11 四库细节为旧记录已取证格，本轮未复验，仍以旧记录为参考。

- 其余行为行（各库组件数量、具体 API 名称、键盘细节等）**本轮未逐条取证**，需在后续专项或实现前核验，不据此下结论。
- **旧矩阵未取证格处置**：Phase 60 M4-1（35 / 50 未取证）与 Phase 61 M1-2（17 项未取证）合并为 §2 的 75 对库格，旧记录未取证 52 格；本轮新增 / 复验取证 28 格（含 3 格部分取证，其中 15 格原为未取证、13 格为旧已取证复验），另 10 格沿用旧快照；剩余未逐条取证 37 格（较旧 52 格减少 15 格，且原旧快照 10 格单独标注，未冒充新取证）。Phase 66 M3 的 71 格未取证结构不同（含 Mantine / Radix / Base UI / Vuetify），本轮为其中核心行为行（R1 ~ R11）补充了 5 个 Vue 库的已取证事实与版本，但未逐格重编 71 格计数，**不伪造补齐**；后续如需补齐 Mantine / Radix / Base UI / Vuetify 与细节行，按同一方法另批只读取证。

## 4. 差距 + 下游证据 + 收益 / 风险 + 建议清单

| 候选差距（仅列有证据的） | 下游使用面证据 | 收益 | 风险 / 成本 | 建议 |
| :--- | :--- | :--- | :--- | :--- |
| 焦点环 / 状态 token 可配置：AntD `controlOutline`、PrimeVue `focus.ring.*` 本轮已取证；shadcn-vue `--ring` 为旧快照已取证；本仓已有 `--caomei-focus-ring-*` + `field-shell` | 2027-01-01 7 家下游原始计数（未分类：`:deep` 与 `--caomei-*:` 声明）；Phase 61 3 家下游（`momei` / `caomei-auth` / `dependfix`，历史快照）归类见既有记录 | 降低下游覆盖点 | 本仓已有语义 token；改动会触及视觉基线 | **本仓已对齐方向，不新增 API**；如需细化列 E2 评估（待下游页面证据） |
| 表单校验：Element Plus / Naive 提供 rules + trigger schema；本仓函数式 `validate` | 下游高使用面组件为 `Select`（6 家）/ `DatePicker`（5 家）/ `FormItem`（表单字段承接）；表单页面是否使用 `CaomeiForm` 未在本轮做专项计数 | 迁移更直接 | 双校验来源 / 现有决策不采纳（Backlog §3） | **维持不采纳**（已有裁定）；如需改变须用户单独立项 |
| 主题算法 / 紧凑密度：AntD `darkAlgorithm` + `compactAlgorithm`；本仓变量层 + `data-density` | 下游暂未见桌面高密度需求；触摸密度已交付 | 少维护 | 压平预设 / 改变默认外观；与既有决定冲突 | **维持现状**；桌面紧凑密度留 Backlog 条件项 |
| 空态 / 加载视觉：Element Plus `Empty`；shadcn-vue `Empty` 组合 + `Spinner`；本仓有 `Empty` / `Skeleton` / `Button loading` | 高使用面组件已有；下游未见空态/加载视觉反馈 | 统一观感 | 视觉基线漂移 | **不新增组件**；E2 阶段按 E1 + 下游证据选 2–3 项视觉打磨（待选型） |
| 圆角尺度：shadcn-vue `--radius` 基数派生（已取证）；本仓 `--caomei-radius-sm/md/lg/full` 独立 token | 下游可覆盖既有 token；未收到派生需求 | 覆盖更集中 | 改变现有圆角语义与视觉基线 | **记为可选评估项（E2 候选）**，不自动实施 |
| 按钮状态色 / 输入边界细节：PrimeVue 控件完整 token 表；本仓 `field-shell` + Button 钩子 | Phase 61 记录：下游部分 `!important` / `:deep` 覆盖；已在 Phase 67 部分收敛 | 提升可覆盖性 | 改默认样式 / 基线 | **待 E2 与 D1 联合评估**，不自动实施 |
| `DataTable` 行为 / `DatePicker.disabledDates` / `CommandMenu` / `Rating` 半星以外等 | 下游 `DataTable` 80 文件 / 5 家、`DatePicker` 14/5；禁用日期无调用、`CommandMenu` 零引用 | — | 纯对齐 / 无使用 | 维持 Backlog 或已有实现；**不启动** |
| 键盘 / a11y 横向矩阵、Mantine / Radix / Base UI 细节 | 未取证 / 不在本轮；本仓已有 axe 常驻 | 横向选型参考 | 取证成本 | **下一轮专项**（需用户授权范围） |

## 5. 未覆盖边界与未取证清单

- 本轮 Context7 取证覆盖 5 个 Vue 一线库的官方文档线；**未覆盖** Mantine / Radix / Base UI 全部行与 Vuetify（Phase 66 M3 的 R1 ~ R10 共 10 格）；**未逐条取证**的维度：Element Plus 焦点环 / 禁用态 / 动效 / 边界文案 / 表格细节；AntD 动效 / 边界文案 / 表格 / 浮层专用 token；PrimeVue 暗色 / 动效 / 空态 / 表格；Naive UI 焦点环全组件 / 空态 / 加载全组件 / 动效 / 表格；shadcn-vue 表格 / 动效 / 键盘细节等（逐格见 §2 标注）。未取证格**不表示缺失 / 对齐**。
- 本记录不做视觉复刻、不评价功能覆盖面与性能；视觉打磨项（E2）需另行按下游证据选型与用户确认，不在本批实施。
- 未修改任何组件 / API / 依赖 / 下游 / 旧矩阵原文；未 push / 发布。

## 6. Review Gate

见独立 Review Gate 工件 `artifacts/review-gate/2027-01-02-phase70-m5-1-e1-benchmark-review.md`（结论以工件为准）。

## 7. 提交与载体

- 本条目独立本地中文 Conventional Commit（未 push）；同步 `docs/design/governance/index.md`、`docs/plan/todo.md`（M5-1 已交付、M5 1 / 1 已闭环）。
