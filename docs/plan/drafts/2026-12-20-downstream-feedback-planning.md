# 2026-12-20 下游反馈与后续规划候选（caomei-ui）

> **2026-12-21 后续复核**：1.9.0 已发布（N1/N5/N12 与 Dialog `maximizable` 等已交付）；本文保留 2026-12-20 基线快照，最新反馈状态与下一阶段方案见 [2026-12-21 1.9.0 后下游反馈复核与下一阶段规划草案](./2026-12-21-next-stage-planning.md)。
> **性质**：调研与规划草案（`docs/plan/drafts/`），**不构成阶段登记或实现授权**；不写阶段编号、不标「进行中」。
> **后续汇总**：七家下游统一问题清单与新增候选 N7~N14 见 [2026-12-20 七家下游反馈汇总与后续规划](./2026-12-20-downstream-feedback-consolidated.md)。
> **依据**：[规划规范](../../standards/planning.md) §3（先评估 → 候选 → 用户决策）、[Phase 66 归档批次](../../design/governance/2026-12-20-phase66-archive.md)、[Phase 66 M5 下游状态](../../design/governance/2026-12-20-phase66-m5-downstream.md)、afdian-linker B 类核实任务 `tsk_c174145d` 的只读核实结论（2026-12-20，正文见本文件 §2.2）。
> **边界**：本轮只调研与规划；不改运行代码、不安装依赖、不改外部仓库/配置、不 push；新增候选只登记 `docs/plan/`（draft + backlog），`todo.md` 当前阶段保持「无进行中阶段」。

## 1. 现状盘点（2026-12-20）

### 1.1 仓库与规划载体

| 项 | 读数 | 证据 |
| :--- | :--- | :--- |
| 分支 / HEAD | `master` @ `0ba7f738`（`ci(mergify): 校对 dependfix 自动合并规则与守卫`） | `git log --oneline -1` |
| 远端同步 | 本地 `HEAD == origin/master == 0ba7f738`；改动前基线工作区干净（本批 2 项文档改动见末行） | `git status --porcelain`；`git ls-remote origin master` |
| 当前阶段 | **无进行中阶段**；Phase 66 已于 2026-12-20 归档（15 / 15；不发布） | `docs/plan/todo.md:7`、`docs/plan/roadmap.md:12`、[归档批次](../../design/governance/2026-12-20-phase66-archive.md) |
| 最新发布 | `1.8.0`（2026-12-19；npm `latest`；`v1.8.0` @ `7aa90e31`） | [1.8.0 发布记录](../../design/governance/2026-12-19-release-1.8.0.md) |
| 下一阶段 | 方向与编号待用户裁定；本轮不自行立项 | `docs/plan/todo.md:9` |
| 规划载体 | `backlog.md` 候选池 30+ 行（§1.1 ~ §1.11）；§1.8 下游协同 3 行；§3 已评估不纳入 12+ 行 | `docs/plan/backlog.md` |
| 本轮落档 | 本文件（新增 `docs/plan/drafts/`）；backlog 新增候选行见 §4.4 | `git status` |

### 1.2 已登记 / 未收口条目与既有 follow-up

| 类别 | 条目（来源） | 状态 / 待办 | 与本草案的关系 |
| :--- | :--- | :--- | :--- |
| 阶段已交付 | Phase 66 M1 样式钩子覆盖（F1/F2）、M2 全局浮层档位（F3）、M3 查漏（Rating 半星 + DataTable `tableStyle`）、M4 移动端取证、M5 下游状态与 `verify:release` 复核（含 F4 回流核对） | 15 / 15 已归档；1.8.0 下游均已升级 | 不重复建设；仅保留下游后续动作 |
| 待下游执行 | `caomei-auth` 迁全局浮层到 `--caomei-z-global` 后退役 `dialog-layers.ts`；`momei` 下次升级后移除冗余 `--caomei-multi-select-max-width: 100%`；`caomei-auth` 保留 `--caomei-form-item-message-gap: 0.25rem` | 下游动作（本仓只读） | 列入反馈收集问题 Q6 / 后续版本说明 |
| 未收口 a11y | `caomei-auth` UI-03：Select `required` / `aria-required`（`caomei-auth/docs/plan/backlog.md:136` 重要 1 / 紧急 1 延后；审计 `artifacts/review-gate/2026-12-20-phase41-followups-audit.md:44-45,70`） | caomei-ui 本仓 backlog **无对应行**；afdian 迁移后有 3 处同类必填 `v-select` 需求（尚未迁移 caomei-ui，非同一运行时根因） | **N1 新候选**（合并跟踪下游必填语义需求，避免双仓重复） |
| 已收口反馈 | `momei` MultiSelect 宽度（M1 修正根声明锁死）；`caomei-auth` FormItem message-gap（M1 文档契约）；`momei` 3 张视觉基线失配（下游 `2ccc11cb` 重采）；`caomei-todo` 移除 5 处 z-index / 2 行焦点覆盖（`8377003`，新增嵌套浮层 E2E） | 已处理 / 已归档 | 不重开；收集时确认是否仍有残留 |
| 近期用户/反馈记录 | Rating 目标尺寸（`2026-12-15-rating-target-size.md`）、InputNumber 动态按钮宽（`2026-12-18-input-number-dynamic-button-width.md`）、Picker 可视行数（`2026-12-18-picker-visible-rows.md`）、周审计（`2026-12-18-weekly-audit.md`）、UI 反馈复盘（`2026-12-14-ui-feedback-retrospective.md`） | 已处理或已登记；无新增阶段 | 作为反馈模板的既有案例 |
| 既有 backlog 下游行 | §1.8 `momei` 页面级反馈与可选 peer `kernel`、`caomei-auth` 升级跟进（行内仍写 1.7.0 工作区，**已过时**）、`caomei-todo` 文档口径与组合缺口；§1.5 Select/DatePicker 面板软键盘重定位、真机验收；§1.6 浮层自动层号回收 / 全局档位预算等 | 保留候选；§1.8 `caomei-auth` 行建议下次登记时刷新为 1.8.0 状态 | 已有覆盖，不新增重复条目 |
| 既有 backlog §3 不纳入 | Select `null` 值、rules schema、算法暗色、工具类密度、FileUpload 单行变体、禁用态 token 化、App Shell/Fab、Sidebar、ScrollPanel、useDialog、webpack、全量 E2E 宽屏化等 | 维持结论；触发条件见 §3 | 本草案不重开；反馈收集中若出现新证据按触发条件复评 |

### 1.3 既有 Backlog 全量分组摘要（避免重复）

- **§1.1 组件增强**：Rating 半星以外评分形态（2/1）、`DatePicker` 禁用日期 `disabledDates`（2/1）。
- **§1.4 国际化**：语言矩阵长期（2/1）、RTL（3/1）。
- **§1.5 移动端与响应式**：Signature（3/2）、IndexBar（2/1）、Calendar 事件视图（3/2）、SwipeNavigate（3/2）、NumberKeyboard/FloatingBubble（2/1）、滚动容器键盘聚焦（2/1）、真机验收（3/2）、Select/DatePicker 面板软键盘重定位（2/2）、全屏 Dialog 配方（2/1）。
- **§1.6 基建与治理**：文档站多版本、Tailwind preset、Storybook、示例外链守卫、wrapper 渲染冒烟、浮层自动层号回收 / 全局档位预算（2/1）、semantic-release 26 beta、CI 运行器 ubuntu-26.04（3/2）、TS 7（3/2）、hydration 守护（3/2）、conventional-changelog 补丁撤回、SEC-B03/B04/B05（2/2）、桌面紧凑密度（2/1）、`aria-busy` 统一、分组虚拟列表动态测量、Image 预览交互态基线；本轮新增 N5 Vuetify 指南（2/1）、N6 Downstream Compat 扩面（3/2）；其余既有行保持 backlog 原评分不重评。
- **§1.8 下游协同**：`momei` 页面级反馈与可选 peer `kernel`、`caomei-auth` 升级跟进（行内为 1.7.0 时点，需刷新）、`caomei-todo` 文档口径与组合缺口。
- **§1.9 ~ §1.11**：`@iconify/vue` 可选 peer、图标/动效体系暂无候选、`CommandMenu`（1/1 延后）。

## 2. 下游项目与已有反馈

### 2.1 下游清单（结合本仓/工作区与 Downstream Compat）

| 项目 | 当前使用 caomei-ui | 接入 / 矩阵 | 已有反馈与待确认 | 证据 |
| :--- | :--- | :--- | :--- | :--- |
| `caomei-auth` | `1.8.0`（`889973d7`；M5 快照 HEAD `c696aa15`，版本仍 1.8.0，HEAD 会前进） | Downstream Compat 矩阵（仅 typecheck/build；无 e2e；视觉受发布年龄限制未覆盖） | F1 FormItem 节奏 / message-gap（M1 已文档契约，保留 `0.25rem`）；F3 dialog 自动层级遮蔽全局浮层（M2 已给 `--caomei-z-global`，`dialog-layers.ts` 待下游退役）；UI-03 Select required/aria-required（未收口）；另有表单 a11y / 局部覆盖见升级记录 | [M5 记录](../../design/governance/2026-12-20-phase66-m5-downstream.md) §1；`caomei-auth` 升级记录与 UI-03 审计 |
| `momei` | `^1.8.0`（`2ccc11cb`，1.8.0 升级提交） | Downstream Compat 矩阵（typecheck/build + 关键流 + 视觉均覆盖） | F2 MultiSelect 宽度（M1 已修，下游暂留同步覆盖，下次升级可移除）；3 张基线失配已下游重采；`DataTable` 内层 table 深选择器（M3-4 `tableStyle` 后可迁移）；`Input` `modelValue` 无 `null` 归一（`app-uploader` 本地 computed）；`Select` null 选项值已被 §3 不纳入；可选 `kernel` peer 待反馈 | [M5 记录](../../design/governance/2026-12-20-phase66-m5-downstream.md)；`momei` `2ccc11cb`、`pages/admin/migrations/link-governance.scss:61-64`、`pages/admin/posts/index.vue:739-744` |
| `dependfix` | `1.8.0`（`97698919`；`9cade614` 基线重建；`e5409d20` 实证） | Downstream Compat 矩阵（仅 typecheck/build，无 e2e/视觉脚本） | 无明确缺陷反馈；1.8.0 视觉基线已重建；兼容检查判别力有限 | [M5 记录](../../design/governance/2026-12-20-phase66-m5-downstream.md)；Downstream Compat run `50448373450` |
| `caomei-todo` | `^1.8.0`（升级 `7268cd2`；M5 快照 HEAD `dfa1404`，版本仍 1.8.0） | **未接入** Downstream Compat 矩阵 | `8377003` 移除 5 处手动 `:z-index` 与 2 行焦点 token 覆盖，新增嵌套浮层 E2E；文档口径 / 组合缺口仍见 §1.8 | [M5 记录](../../design/governance/2026-12-20-phase66-m5-downstream.md)；`caomei-todo` `8377003` |
| `afdian-linker` | **未迁移**（`primevue ~4.5.5` + `vuetify ^4.3.5`；无 caomei-ui 依赖） | 未接入矩阵；迁移评估中 | B 类 5 项：Select `required`（高）、Switch `loading`（低）、Textarea `counter`（低）、ProgressSpinner 任意尺寸（低；现有 CSS 变量可绕）、Vuetify 迁移指南（低文档）；核实另发现 AutoComplete 也缺 `required`、Input 亦无 counter | 本任务只读核实；`afdian-linker/package.json:54,60`、`pages/admin/plans.vue:75-80,145-172`、`pages/checkout.vue:98-103`、6 处 `v-progress-circular` |
| `rss-impact-next` | **未迁移**（PrimeVue `^4.5.4`，无 caomei-ui） | 未接入矩阵；路线图目标下游 | 尚无反馈；需确认迁移计划、PrimeVue 用法与优先组件 | `rss-impact-next/package.json:30-31,50`；`docs/plan/roadmap.md:16` |
| `local-super-agent`（本机工作区） | `^1.7.0`（本地仓 `package.json`） | 未接入矩阵 | 版本落后 1.8.0；无升级/反馈记录；需确认是否正式下游 | `/root/projects/local-super-agent/package.json`（只读） |

> 结论：当前确认消费 caomei-ui 的为 `caomei-auth`、`momei`、`dependfix`、`caomei-todo`（四家均已 1.8.0）；`afdian-linker` 处于迁移评估并已有明确 B 类清单；`rss-impact-next` 与 `local-super-agent` 为待确认/待迁移对象。Downstream Compat 当前受检面为 3 家（`dependfix` / `caomei-auth` / `momei`），`caomei-todo` 未接入。

### 2.2 已识别的下游反馈汇总

| 编号 | 来源 | 反馈 / 结论 | 归属与处置 |
| :--- | :--- | :--- | :--- |
| FB1 | `caomei-auth` / `afdian-linker` | `caomei-auth` UI-03：Select 无 `required` prop，Reka `SelectTrigger` 覆盖 `aria-required` → DOM 无 `aria-required="true"`；`afdian-linker` 尚未迁移 caomei-ui，其 3 处 Vuetify `v-select required` 属迁移后的同类必填需求（同一 API 缺口，非同一运行时根因） | 新候选 N1；合并跟踪 |
| FB2 | `afdian-linker`（核实） | AutoComplete 同缺 `required`；`caomei-ui` MultiSelect/Combobox 已有，Select/AutoComplete 缺失 | N1 扩展范围（或同步子项） |
| FB3 | `afdian-linker` | Switch 无 `loading`（1 处 `v-switch :loading`，可用 disabled+spinner 绕过） | 新候选 N2（低） |
| FB4 | `afdian-linker` | Textarea 无 `counter`/`showCount`（1 处；原生 `maxlength` 已透传可用） | 新候选 N3（低） |
| FB5 | `afdian-linker` | ProgressSpinner `size` 仅 sm/md/lg（6 处 64/128；官方 CSS 变量可覆盖） | 文档补充 + 可选 N4（低） |
| FB6 | `afdian-linker` | 缺 Vuetify 迁移指南（PrimeVue 指南已有） | 新候选 N5（文档低） |
| FB7 | `caomei-auth` | FormItem 节奏 / message-gap（M1 已文档化）；全局浮层与 `dialog-layers.ts` 退役（M2 提供 `--caomei-z-global`） | Phase 66 已处理 / 下游后续动作；收集时确认是否仍有阻塞 |
| FB8 | `momei` | MultiSelect 宽度根声明（M1 已修）；3 张视觉基线（已下游重采）；DataTable 深选择器（M3-4 `tableStyle` 后可迁移）；Input `modelValue` `null` 归一（本地 computed 绕过） | Phase 66 已处理或本地绕过；收集时确认升级后移除情况 |
| FB9 | `caomei-todo` | 已移除手动 z-index / 焦点覆盖，新增嵌套浮层 E2E；文档口径与组合缺口仍开放 | 正向反馈；文档由下游更新（本仓不代表） |
| FB10 | `dependfix` | 无缺陷反馈；Compat 仅 typecheck/build；基线已重建 | 建议扩面/反馈收集时确认 e2e/视觉能力 |
| FB11 | `momei` / 历史 | Select `null` 选项值（已 §3 不纳入）；可选 peer `kernel` 待反馈；`momei` 页面级反馈待外部输入 | 维持 / 收集确认，不重复立项 |

## 3. 下游反馈收集方案

### 3.1 对象与方式

| 优先级 | 对象 | 类型 | 收集内容 | 建议 |
| :---: | :--- | :--- | :--- | :--- |
| P0 | `caomei-auth`、`momei`、`dependfix`、`caomei-todo` | 已用 1.8.0 的四家下游 | 1.8.0 升级遗留问题、workaround 清单与成本、a11y/样式/SSR/性能、UI-03 等已知项复核、1.8.0 后新增页面痛点 | 建议由 supervisor 发起**只读收集**（不改下游、不代填 backlog）；优先四家 |
| P0 | `afdian-linker` | 迁移评估中（PrimeVue + Vuetify） | B 类 5 项确认/补充（是否仍计划迁移、优先级、是否阻塞）、Vuetify 迁移映射样例、其他缺口 | 建议同轮只读收集；把 B 类核实清单作为对照表 |
| P1 | `rss-impact-next` | 路线图目标下游（尚未用 caomei-ui） | 是否计划迁移、组件清单、PrimeVue 已知用法/期望 | 只读询问迁移计划与需求，不对未确认需求立项 |
| P1 | `local-super-agent`（若为正式下游） | 本机工作区、当前 `^1.7.0` | 是否升级 1.8.0、是否有未反馈问题 | 先确认其下游身份，再纳入兼容/反馈面 |

- **是否建议 supervisor 派发**：**建议是**。由 supervisor 向下游仓发起只读收集（读取各仓 package.json / 升级记录 / backlog / 源码注释 / artifacts；必要时用 `gh api` 只读查询），不在下游创建 issue/PR、不修改下游文件；本轮不自行对外派发（需用户裁定 D1）。
- **时间点**：建议下一工作日（2026-12-21）发起，按统一模板回收（建议 2–3 个工作日窗口）；回收后由 caomei-ui 汇总为治理记录/更新本草案与 backlog，再由用户裁定下一阶段。

### 3.2 问题清单（统一口径）

1. **版本与接入**：当前 `caomei-ui` 版本/tag、集成方式（Nuxt 模块 / resolver / 手写 import）、上次升级提交、是否阻塞在某个版本；迁移阶段（已迁移 / 评估中 / 未开始）。
2. **组件缺陷**：实际报错/行为不符的组件与 props/事件/插槽；是否可复现，版本与提交。
3. **API 缺失与体验**：如 `required`、`loading`、`counter`、任意尺寸、日期禁用、搜索过滤等；是否被遗漏、需要什么 API 形状（props / 事件 / 插槽）。
4. **样式 / 主题 / token**：覆盖点是否可发现、是否需要 `:deep` / `!important` / 字面量；主题/暗色/预设/密度轴是否符合预期。
5. **a11y**：必填 / invalid / aria-*、键盘与焦点、屏幕阅读器、24×24 命中区、颜色对比度；是否与 UI-03 类似。
6. **文档 / 迁移指南**：PrimeVue / Vuetify / 其他迁移映射缺口；组件页示例/API 表/主题变量/升级注意是否足够。
7. **性能 / SSR / 兼容**：Nuxt SSR hydration、首屏体积、虚拟列表/大表格性能、构建/类型检查（vue-tsc/Nuxt）与包管理兼容。
8. **下游 fork / 适配**：本地 workaround、wrapper、覆盖 CSS、是否有上游应承接的能力。
9. **证据与优先级**：`file:line`、复现步骤、截图/测试/artifact 路径、影响页面/用户面、是否有临时方案与成本、希望优先级（阻断 / 高 / 中 / 低）。

### 3.3 反馈模板（每项一行 / 一节）

| 字段 | 说明 |
| :--- | :--- |
| 下游 / 版本 / 提交 | `<repo> @ <commit>`，`caomei-ui@<version>` |
| 组件 / props / 页面 | 如 `CaomeiSelect` / `required` / `admin/plans.vue:145` |
| 分类 | 缺陷 / API 缺失 / 样式 token / a11y / 文档 / 性能 / SSR / 兼容 / 其他 |
| 问题描述 | 期望 vs 实际（含浏览器/视口/主题/语言） |
| 证据 | 复现步骤、文件:行号、截图/视频、测试或 CI run |
| 影响面 | 页面范围、阻断级别、无障碍/用户可见影响 |
| 临时方案与成本 | workaround 代码位置、维护成本、能否移除条件 |
| 建议优先级 | 阻断 / 高 / 中 / 低（附理由） |
| 是否同意上游公开引用 | 是 / 否（默认只读内部汇总） |

> 轻量格式：下游回复可直接附 Markdown 表格或 3–8 条 bullet，至少含「版本/组件/现象/证据/影响/优先级」；由 supervisor 汇总去重后填入本草案 §4 与 `backlog.md`。

## 4. 规划候选（结合上游 backlog 与下游反馈）

### 4.1 新候选（建议纳入 backlog，未立项）

| 编号 | 候选 | 来源证据 | 类型 | 重要 / 紧急 | 建议 | 影响面 | 验收标准（最小） | 预估工作量 / 依赖与风险 |
| :--- | :--- | :--- | :--- | :-: | :-: | :--- | :--- | :--- |
| N1 | `Select` / `AutoComplete` 必填语义（`required` / `aria-required`） | FB1 + FB2；`caomei-auth` UI-03；`src/components/select/types.ts`、`select.vue:282`；Reka `SelectTrigger.js:157` | 缺陷 / a11y / API | 4 / 3 | **排期（优先）** | `Select` / `AutoComplete` 表单必填与 a11y；`caomei-auth` / afdian 迁移场景 | `required?: boolean` 传到 Reka `SelectRoot`；`required=true` 时触发器 `aria-required="true"` 且配合 `name` 触发原生校验；`false/缺省` 不输出误导性语义；`AutoComplete` 同契约；FormItem 集成 E2E + 单测 + 中英文档；非破坏 | 约 4–6 文件；低风险（仅新增可选 prop；注意 Reka 输出 `aria-required=false` 的断言口径）；依赖：先核对 AutoComplete 内部 ComboboxRoot 接线；合并 caomei-auth UI-03 跟踪 |
| N2 | `Switch` `loading` | FB3；`switch/types.ts` 无 loading；afdian `plans.vue:75-80` 1 处 | 能力补齐 | 2 / 1 | 延后 | `Switch` 异步切换场景（按钮 loading 之外） | `loading?: boolean` 时禁用交互、`aria-busy="true"`、显示指示器且不触发 `change`，保持 `aria-checked` / 可访问名；单测 + 文档 | 约 4–5 文件；低风险；依赖：先确认 ≥2 下游需求；低价值 |
| N3 | `Textarea`（并评估 `Input`）`showCount` 计数字样 | FB4；`textarea/types.ts`；afdian `checkout.vue:98-103` 1 处（原生 `maxlength` 已可用） | 能力补齐 | 2 / 1 | 延后 | `Textarea` / `Input` 长文本与上限提示 | `showCount?: boolean` + `maxlength` 计数显示（如 `12 / 200`），超限原生阻止，禁用/只读/无上限形态明确；单测 + a11y + 中英文档 | 约 4–6 文件；依赖：a11y 播报策略需评审；低价值 |
| N4 | `ProgressSpinner` 任意数值 / CSS 长度 `size`（先补文档） | FB5；`progress-spinner/types.ts`；`progress-spinner.md:53-61,69`；afdian 6 处 64/128 | API 易用性 / 文档 | 2 / 1 | 延后（文档先行） | `ProgressSpinner` 大尺寸 loading 场景（Vuetify 64/128） | 文档补「size 64/128 用 `style`/根选择器覆盖 `--caomei-progress-spinner-size` 与 `strokeWidth`」示例（强调不能靠祖先继承）；可选支持 `size: number \| CSS length`，保持 sm/md/lg；单测 + 中英文档 | 文档 2–3 文件 / 代码 3–5 文件；依赖：值白名单校验（参考 `strokeWidth`）；低风险 |
| N5 | Vuetify 迁移指南（中英） | FB6；`docs/guide` 仅 `primevue-migration.md`；`config.ts:308,593`；afdian 仍用 Vuetify ^4.3.5 + PrimeVue ~4.5.5 | 文档 / 迁移指南 | 2 / 1 | 延后（文档） | 使用 Vuetify 的下游迁移（afdian 等）与文档导航 | 新增 `docs/guide/vuetify-migration.md` + `docs/i18n/en-US/guide/vuetify-migration.md` + 中英导航；覆盖 12/24 栅格、utility 类、Form rules→validate、组件映射（Button/Input/Select/Textarea/Switch/Dialog/ProgressSpinner/Toast/DataTable/图标）、能力差异与陷阱（含 N1–N4） | 约 4–6 文件（含导航/翻译），中低工作量；依赖：afdian 确认迁移计划；范围易膨胀，以映射表 + 差异清单为限 |
| N6 | Downstream Compat 扩面与反馈回收机制 | FB9/FB10；[M5 记录](../../design/governance/2026-12-20-phase66-m5-downstream.md) §2；Downstream Compat 矩阵仅 3 家 | 工程 / 兼容 | 3 / 2 | 延后 | 发布兼容门禁与下游 CI 覆盖面（`caomei-todo` 等） | 确认并登记 `caomei-todo` 等公开下游接入矩阵（命令/能力/未覆盖登记）；更新未覆盖边界；回收模板/记录入口沿用发布指南 §10.1 | 约 2–4 文件（工作流/指南）；依赖：下游公开可 checkout、命令能力确认；本轮不修改工作流 |

> **候选覆盖声明**：§4.1 新候选 **6 条**（N1、N2、N3、N4、N5、N6），每条含来源证据 / 类型 / 优先级 / 影响面 / 验收 / 工作量与依赖风险；§4.2 已有 backlog 覆盖 **8 行映射**（含 §1.8 过期行刷新建议）；§4.3 暂缓/不做按「不重开 §3 / 不按缺陷处理 / 范围外」逐类落点；§4.4 backlog 登记 6 行。逐条均有落点，无静默豁免。

### 4.2 已有 Backlog 覆盖（不重复新建）

| 已有候选 | 与下游反馈关系 | 建议 |
| :--- | :--- | :--- |
| `DatePicker` 禁用日期（§1.1，2/1） | afdian 未提出；纯对齐，下游 4 仓 9 文件未调用 | 维持延后，收集时确认是否新增需求 |
| `Rating` 半星以外评分形态（§1.1，2/1） | 无新增下游反馈；半星目标已在 M3-3 交付 | 维持延后 |
| `Select` / `DatePicker` 面板软键盘重定位（§1.5，2/2） | 与移动端/afdian 场景相关；Phase 66 M4 已登记缺口 | 维持条件触发，收集时问真机/移动端体验 |
| 真机验收（§1.5，3/2） | 多仓共同外部条件 | 维持 Backlog 条件项；收集时询问是否有设备/实测证据 |
| 浮层自动层号回收 / 全局档位预算（§1.6，2/1） | `caomei-auth` `dialog-layers` 退役的边界 | 维持延后；下游迁全局浮层时复核 |
| §1.8 `momei` 页面级反馈与 peer `kernel`、`caomei-todo` 文档口径 | 下游协同 | 维持；反馈收集回填 |
| §1.8 `caomei-auth` 升级跟进（行内停在 1.7.0） | 下游升级 | **建议下次登记时刷新为 1.8.0 状态**（Phase 66 M5 已记录） |
| 其余 §1.4 / §1.5 / §1.6 / §1.9 / §1.11 候选 | 与本轮下游反馈无直接新增证据 | 维持既有评分与触发条件，不重评不重复 |

### 4.3 暂缓 / 不做（明确理由）

- **不改 / 不重开**：§3 已评估不纳入项（Select `null` 选项、rules schema、算法暗色、工具类密度、禁用态 token 化、FileUpload 单行变体、Sidebar/ScrollPanel/useDialog/webpack 等）；其中 `Select null` 与 `rules` 在收集问题中若出现新页面证据再按触发条件复评。
- **不按缺陷处理**：ProgressSpinner 任意尺寸（现有文档化 CSS 变量可覆盖；文档补示例即可）；`Textarea` 原生 `maxlength`（可用）；`DataTable` 内层 table 深选择器（M3-4 `tableStyle` 已提供，待下游升级后迁移）；`Input` `modelValue` `null` 归一（下游本地 computed 成本低，不新增契约）。
- **不做范围外**：Vuetify 全量兼容/样式框架、RTL、真机自动化、未确认的 `rss-impact-next`/`local-super-agent` 需求；不因未确认迁移计划直接立项。

### 4.4 本轮 Backlog 登记

- 已在 `docs/plan/backlog.md` 新增：N1（§1.1，4/3 排期）、N2（§1.1，2/1 延后）、N3（§1.1，2/1 延后）、N4（§1.1，2/1 延后，文档先行）、N5（§1.6，2/1 延后）、N6（§1.6，3/2 延后）。
- 所有新行均指向本草案；**未改动 `todo.md` 当前阶段、未登记阶段编号、未创建 PR/issue**。

## 5. 下一步建议与待用户裁定

### 5.1 建议顺序

1. **立即（需授权）**：由 supervisor 向下述下游发起只读反馈收集：P0 `caomei-auth` / `momei` / `dependfix` / `caomei-todo` / `afdian-linker`；可选 P1 `rss-impact-next` / `local-super-agent`。回收后在本草案补「下游反馈回收」表和证据，不直接修改下游。
2. **候选排序**：
   - **P0** N1 `Select` / `AutoComplete` `required`（4/3，真实下游证据且合并 `caomei-auth` UI-03）。
   - **P1** 文档收口：N4 ProgressSpinner 根作用域示例、N5 Vuetify 指南（若 afdian 确认迁移）、刷新 §1.8 过期行；`momei` / `caomei-auth` 升级后验证表。
   - **P2** 低优先 API：N2、N3、N4（代码部分）按收集到的多仓需求决定，否则维持延后。
   - **P3** 工程：N6 Downstream Compat 扩面（确认 `caomei-todo` 等公开可检入后再做）。
3. **下一阶段候选组合（待反馈回收后定稿）**：
   - 推荐组合：**下游反馈收口（N1）+ 文档/迁移指南（N4/N5 + 既有文档刷新）**，若收集证明低优先 API 有 ≥2 仓需求再加入 N2–N4；
   - 备选：仅文档/维护（N4/N5）或在回收前先做 N1（需用户裁定）。

### 5.2 待用户裁定（≤5）

| 编号 | 决策点 | 选项（推荐在前） |
| :--- | :--- | :--- |
| D1 | 是否由 supervisor 向下游发起只读反馈收集及范围 | **是：P0 五家（caomei-auth/momei/dependfix/caomei-todo/afdian-linker）+ 可选 rss-impact-next、local-super-agent**（推荐）/ 仅四家已消费 / 本轮不收集 |
| D2 | N1 Select/AutoComplete `required` 是否进入下一阶段优先候选 | **是：纳入 backlog 并作为下一阶段首选（如用户授权启动阶段时优先纳入）**（推荐）/ 仅留 backlog 延后 / 不做 |
| D3 | N2 Switch loading、N3 Textarea counter、N4 ProgressSpinner size 如何处理 | **N2/N3/N4 维持 backlog 低优先并先补 N4 文档**（推荐）/ 立即做 N2/N3 / 全部移出不做 |
| D4 | 是否新增 Vuetify 迁移指南（中英 + 导航） | **等 afdian 反馈确认后新增**（推荐）/ 现在新增 / 不做 |
| D5 | 是否同步刷新既有 §1.8 `caomei-auth` 行并把 `caomei-todo` 等纳入 Downstream Compat 扩面评估 | **是：先只读确认再更新指南/矩阵**（推荐）/ 仅刷新 backlog 行 / 暂不处理 |

## 6. 证据与边界

- 本轮只读来源：`docs/plan/todo.md`、`docs/plan/roadmap.md`、`docs/plan/backlog.md`、`docs/design/governance/2026-12-20-phase66-*.md`、`docs/release-notes/1.8.0*.md`、`docs/design/governance/2026-12-14-release-1.8.0-upgrade-notes.md`、`2026-12-18-*.md`、`2026-12-15-rating-target-size.md`；下游只读：`caomei-auth`、`momei`、`dependfix`、`caomei-todo`、`afdian-linker`、`rss-impact-next`、`local-super-agent` 的 `package.json` / 提交 / 注释；以及任务 `tsk_c174145d-1de6-415b-a7f8-c3df248fc191` 的 afdian B 类核实结论。
- 未覆盖 / 边界：本轮未全量运行下游测试、未执行 `verify:release`（纯规划文档）；未向任何下游发起新请求；未修改 `todo.md` / `roadmap.md` / 运行代码 / 外部配置；下游 `rss-impact-next` 与 `local-super-agent` 的下游身份及需求待确认。
