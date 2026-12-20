# 2026-12-20 七家下游反馈汇总、核实与后续规划

> **2026-12-21 后续复核**：1.9.0 已发布（N1/N5/N12 与 Dialog `maximizable` 等已交付）；本文保留 2026-12-20 基线快照，最新反馈状态与下一阶段方案见 [2026-12-21 1.9.0 后下游反馈复核与下一阶段规划草案](./2026-12-21-next-stage-planning.md)。
> **性质**：规划调研草案（`docs/plan/drafts/`），**不登记阶段、不标进行中、不构成实现授权**；本轮不改运行代码/配置、不安装依赖、不 push。
> **基线**：`master @ ba703221`（含前一轮规划提交 `ba703221`；`0ba7f738` + 1.8.0 后 13 提交；`latest = 1.8.0`；**当前无进行中阶段**；改动前基线工作区干净）。**注意**：`1.8.0` 为已发布版本，`Phase 66`（`8edd4f7c` / `29a206bd` 等）为 1.8.0 后的**未发布**修复；本文逐项区分「1.8.0 发布版」与「当前 master」。
> **前序文档**：[2026-12-20 下游反馈规划（首轮 N1~N6）](./2026-12-20-downstream-feedback-planning.md)、[Phase 66 归档](../../design/governance/2026-12-20-phase66-archive.md)、[Phase 66 M5 下游状态](../../design/governance/2026-12-20-phase66-m5-downstream.md)、1.8.0 发布/升级说明。
> **核实方式**：对照 `src/`、`docs/`、`package.json`、`v1.8.0` tag 与 1.8.0 后提交；7 家反馈来自只读收集（caomei-auth / momei / dependfix / caomei-todo / afdian-linker / rss-impact-next / local-super-agent）。

## 1. 七家下游范围与状态

| 项目 | caomei-ui 状态 | 接入/版本 | 本轮反馈重点 | 证据 |
| :--- | :--- | :--- | :--- | :--- |
| `caomei-auth` | 已迁移，1.8.0 | Nuxt 4.7 / Vue 3.5 / Node >=22；38 组件 / 339 标签（只读收集时点；评审时下游 HEAD 已至 341 标签） | Select required/aria-required（UI-03）；DataTable setPageSize 双 page；Chart kernel；Dialog 自动层级与全局浮层；主题 token 覆盖；FormItem gap（已修）；i18n 15 语静态 loader | `tsk` 只读收集；1.8.0 升级记录；`caomei-auth/artifacts/review-gate/2026-12-20-phase41-followups-audit.md:44-45,70`（本地工件） |
| `momei` | 已迁移，1.8.0（PrimeVue 已卸载） | token 716 处 | MultiSelect max-width 根声明（1.8.0 真缺陷、master 已修）；MultiSelect 搜索；宽度上限统一；字段行盒；Button label/Fragment；DataTable 文档/受控选择；Message 图标；registerLocale 非响应式；未分层 CSS 桥接；低优先若干 | `momei` `2ccc11cb`；`link-governance.scss:61-64`；`posts/index.vue:739-744` |
| `dependfix` | 已迁移，1.8.0（无源码适配，门禁全过） | Downstream Compat（typecheck/build；无 e2e/视觉） | 暗色/主题覆盖特异性与对比度；reduced-motion 下按钮 spinner 静态；Select/DatePicker 宽度绕行；DataTable 受控 selection 引用；1.8.0 自动分层致基线变化；platform 文档过时 | 只读收集；`dependfix` 升级提交 `97698919` / `9cade614` / `e5409d20` |
| `caomei-todo` | 已迁移，1.8.0 | 未用 FormItem/MultiSelect/DataTable/Toast/ProgressSpinner | 开发模式 theme CSS 404（待复测）；CSS 同特异性/加载顺序；Password label a11y；内部类 `:deep` 覆盖/文档；44px 触控应用层覆盖；B41 hydration mismatch | `caomei-todo` `8377003`；只读收集 |
| `afdian-linker` | **未迁移**（Vuetify 4.3.5 + PrimeVue 4.5.5 仅 Toast） | 无 caomei-ui 依赖；无暗色/i18n/视觉回归 | Select required/aria-required（3 处）；低优先 Switch loading / Textarea counter / ProgressSpinner size / Vuetify 指南；其余本地变通/工程前置 | `afdian-linker/package.json:54,60,114-115`；`plans.vue:75-80,145-172`；`checkout.vue:98-103` |
| `rss-impact-next` | **未迁移** | Nuxt 4.3.1 / PrimeVue 4.5.4 + Aura；engines >=20；仅规划草案 `731e888` | Node>=22；Select null 选项；Dialog maximizable；DataTable Column/size；Toast/Confirm API；MultiSelect max-width / FormItem message-gap；i18n 注册时机；`@lucide/vue` 直接依赖 | `rss-impact-next` `package.json:50,112`；`pages/articles.vue:207,217,332`、`pages/feeds.vue:351`；24 处 `toast.add` |
| `local-super-agent` | 本地工作区，`^1.7.0`（未升 1.8.0；待确认正式下游） | 用 Button/Tag/Card/Input/Empty/Message/Statistic/Textarea/Skeleton/Dialog/Checkbox/PageHeader/ToastProvider | Toast 响应式避让 + dedupe/update API；Dialog 提交中防关闭/breakpoints；内部类高特异性；sm/md 触控；1.7.0 发布物无 CHANGELOG/迁移说明；升级 1.8.0 评估 | `/root/projects/local-super-agent/package.json`（只读）；只读收集 |

## 2. 统一问题清单（去重后）

> 分类：**缺陷**（功能/契约 bug）；**条件阻塞**（a11y/验收/迁移前置需处理，可临时绕过）；**缺 API/能力**；**文档/工程前置**；**项目自身选择/已解决/失实**。家数按项目去重计数。

| 编号 | 主题 | 现象 / 反馈要点 | 来源（家数） | 核实结论（1.8.0 / master） | 分类 | 覆盖 / 候选 |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- |
| U01 | Select 必填语义 | Select 无 `required`；Reka `SelectTrigger.js:157` 将 `aria-required` 覆盖为 false；`caomei-auth` UI-03、afdian 3 处 required Select | `caomei-auth`、`afdian`（2） | **真实**；`select/types.ts` 无 required、`select.vue:282` 未传；master 未修；**另核实 `AutoComplete` 同缺** | 条件阻塞（a11y） | **N1**（4/3 排期，合并 UI-03） |
| U02 | DataTable `setPageSize` 双 `page` | 切换每页条数触发两次 `page` 事件（`caomei-auth` 以 `rowsIntent` 绕过） | `caomei-auth`（1） | **真实**：`data-table.vue:1311-1323` `setPageSize` 调 `emitPage`；父级回写 `rows` 后 `watch([props.rows, totalRecords])`（`:1288-1304`）再次 `emitPage`；仅非受控分页路径（`isPageControlled` 在 `:1289-1291` 提前返回） | 缺陷 | **N7** 新候选（4/3 排期） |
| U03 | Select/AutoComplete 必填 + 表单 a11y | `FormItem` 插槽提供 `required`/`aria-required`，但 Select 无 prop 可接；字段仅能靠 label/星号 | `caomei-auth`、`afdian`（2） | 同 U01；`FormItem` 不自动注入语义为有意设计（`form.md:141`） | 条件阻塞 | N1 |
| U04 | 主题 token 覆盖与特异性 | 覆盖需 `html:root` / `html:root.dark` 压过库 `:root`；未分层 CSS 与 `@layer` 冲突；内部 BEM 类需 `:deep` 高特异性；暗色/浅色需双份覆盖 | `caomei-auth`、`momei`、`dependfix`、`caomei-todo`、`local-super-agent`（5） | **真实文档/契约缺口**（非单点 bug）：`theme.css` 未分层；`overriding-styles.md:7-14,27-42,105-120` 已有部分说明但分散；`@layer` 已裁定不落地（2026-11-24 记录） | 文档/工程前置 + 契约 | **N8** 新候选（4/2 排期） |
| U05 | 暗色/主题对比度 | 自定义 `primary-text` / 选中项非主色派生需覆盖并加对比度守卫；14 类主题 token 桥接需覆盖；dependfix 1.7 tint 4.35:1 | `dependfix`（1） | 库内 `--caomei-color-primary-text` 等语义 token 存在（`theme.css:46` 等）；自定义品牌色后对比度由使用方负责（`overriding-styles.md:25` 已写明）；**非上游缺陷** | 文档/工程前置 | N8 / 文档说明；不新增上游对比度默认值 |
| U06 | 未分层 CSS / 加载顺序 | 覆盖规则与库规则同特异性/样式表加载顺序冲突（caomei-todo 本地已修；momei/dependfix 覆盖需 `html:root.dark`） | `caomei-todo`、`momei`、`dependfix`（3） | **设计选择**：库样式未分层；`overriding-styles.md:120` 明确不要在 `@layer` 内放覆盖；建议文档给稳定 recipe（token > 根 class > `!important` 登记） | 文档/工程前置 | N8 |
| U07 | MultiSelect max-width 根声明 | 1.8.0 `:root` 新增 `--caomei-multi-select-max-width` 锁死 20rem，祖先覆盖 `--caomei-select-max-width` 失效；升级指南未提示 | `momei`（1，另 `caomei-ui` 自查） | **1.8.0 真实缺陷**（`v1.8.0 theme.css:157,182`）；**master 已由 M1 `8edd4f7c` 修复**（移除根/触摸声明），但未发布 | 已修待发布 + 文档 | 不新增代码候选；下次发布升级注意；1.8.0 同时设双 token |
| U08 | 宽度上限契约 | Select/MultiSelect/AutoComplete 默认 20rem、DatePicker/TimePicker 内容档位；token 继承/根落点不统一，建议 `fluid`/统一契约 | `momei`、`dependfix`（2） | **设计现状已文档化**：`theming.md:128-157`，Select 20rem、Multi/Auto 回退 select、DatePicker 分档；`fluid` 有意删除（`select.md:135`）；「根落点」问题是 U07（master 已修） | 文档/设计选择 | 不新增 `fluid`；文档补对照表（N14） |
| U09 | MultiSelect 搜索 `filter` | momei 称「MultiSelect 无 filter 搜索」 | `momei`（1） | **部分失实/需纠正**：MultiSelect 基于 Combobox，字段内已有 `ComboboxInput` 输入过滤（`multi-select.md:3,51,69`、`multi-select.vue:385`），支持本地筛选；未实现独立的 PrimeVue `filter` prop / 面板内搜索框 / 远程搜索 / 虚拟滚动（`multi-select.md:113`） | 文档澄清（非缺搜索） | N14 文档说明；远程/虚拟搜索按需走 AutoComplete / Backlog |
| U10 | DataTable 文档与受控选择 | 文档缺口（列 class/style、lazy/manualSorting、width px/rem、page 1 基、showClear）；受控 selection 按对象引用，刷新需 `remapSelectionById` | `momei`、`dependfix`（2） | **部分失实**：`headerStyle/bodyStyle/headerClass/bodyClass`、`lazy`、`manualSorting`、`page` 1 基、`width` 单位均已写入 `data-table.md`（:24-32,63,137,201）；DataTable 无 `showClear` prop（仅 Select/MultiSelect 有）→ N14 说明、不立项；**真实痛点**是受控 `selection` 按对象身份匹配（`data-table.vue:416-430,1186-1215`）而刷新后需父级重映射，文档 `:157,335` 未给 `rowKey`/remap recipe | 文档 + API 易用性 | 文档 N14；**N9** 新候选（3/2 延后） |
| U11 | Message 图标对齐 | 自定义 `#icon` 16px 时 `margin-top: 0.25em` 约 1px（momei） | `momei`（1） | 核对 `message.vue:194-200` 硬编码 `margin-top: 0.25em`（按 1em 设计）；非 bug，属自定义尺寸对齐 | 低优先 / 项目侧 | 可选 token/文档；不单独立项（N14 可补说明） |
| U12 | Button label / Fragment root / Avatar | `label` 仅映射 `aria-label`；Button tooltip 时多根需包装/`:deep`；Avatar 包装/覆盖 | `momei`、`local-super-agent`（2） | **设计契约**：`button.md:141-144` label 仅可访问名；`overriding-styles.md:72,95` 已说明 Button 单根/Fragment；Avatar 包装属 token 覆盖范围 | 文档/项目适配 | N14 文档提示；不改 API |
| U13 | DataTable 自动分层/基线 | 1.8.0 自动浮层分层导致 dependfix 视觉基线重建；caomei-auth 全局浮层 1100/1200 与自动 2/3 层冲突 | `dependfix`、`caomei-auth`（2） | **1.8.0 既定行为**；master M2 新增 `--caomei-z-global`（2000）供全局浮层（`29a206bd`，未发布）；`dialog-layers.ts` 待下游迁全局浮层后退役；基线变化属预期 | 已决 + 下游动作 | Phase 66 M2 已交付；下次发布/升级注意（N14）；不重开 |
| U14 | FormItem gap 拆分 | 1.8.0 拆 label/message gap，旧负 margin 桥接导致错误态矮 8px（caomei-auth 6 张基线失败，已用 message-gap 修复） | `caomei-auth`、`rss-impact`（2） | **已文档化**：`form.md:153-172`、1.8.0 升级说明 `:108`；master M1 文档补充「负 margin 失效」说明；1.8.0 需按升级指南迁移 | 已解决/文档 | 不新增代码；N14 在迁移指南强调 |
| U15 | i18n 注册与静态 loader | 15 语需静态 loader 映射（caomei-auth）；`registerLocale` 非响应式（momei）；非预注册语言需在 provider 前注册（rss） | `caomei-auth`、`momei`、`rss-impact`（3） | **契约已文档化**：`locale.md:153-245` 预注册 zh-CN/en-US、按需子路径 + `registerLocale` 时序、异步 await；`use-locale.ts:48-60` 未注册回落告警。**非响应式真实**：`registerLocale` 只写 `caomeiLocales`，已建 provider 的 computed 不重算（`locale.md:239` 明确） | 文档（loader/时序）+ API 限制 | **N12** 新候选（3/2 延后：registerLocale 响应式）；N14 提供 15 语 loader 示例 |
| U16 | Chart kernel 注入 | 1.6 起 Chart 内核需手动注入 `kernel` / 可选 peer | `caomei-auth`（1） | **设计**：`chart.md:5-39` 明确可选 peer + `kernel` 注入；未安装时占位报错；`chart-loader.ts:20-36` 支持注入优先 | 设计/文档 | 不新增；N14 迁移提示 |
| U17 | Password label a11y | `CaomeiPassword` 外层包裹 `<label>` 时访问名叠加，本地改 `:label` 修复；建议补 a11y 文档 | `caomei-todo`（1） | **文档缺口**：`password.md:50-53` 只写继承 Input；`input.md:75` 建议用 `label` prop；外层 `<label>` 包装会与 aria-label 叠加（无障碍名计算） | 文档/低优先 | N14 补 Password 嵌套 label 说明；不改组件 |
| U18 | Toast 响应式/去重/更新 | 固定角落缺少避让（390px 遮挡发送按钮，本地改 CSS）；无 `dedupeKey`/更新 API（本地 presenter 300ms 去重） | `local-super-agent`（1） | **真实能力缺口**：`use-toast.ts` 只有 `show/info/success/warning/danger/dismiss/clear`，无 dedupe/update；`toast.vue` 6 个固定 position 无自动避让/断点；有 `--caomei-toast-offset/width` 可 CSS 调整；`toast.md` 已写 position/max/action | 缺 API / 文档 | **N11** 新候选（2/1 延后）+ N14 文档示例 |
| U19 | Dialog 防关闭/最大化 | 默认 `closable/closeOnOverlay/closeOnEsc=true`，提交中可关闭；缺 busy/submitting 防关闭、breakpoints 重复手写；`maximizable` 未实现（rss 1 处） | `local-super-agent`、`rss-impact`（2） | **真实能力缺口**：`dialog.vue:31-33` 默认 true；props 有独立开关（可本地绑定）；`dialog.md:116` 明确 `maximizable` 未实现，`:100` 提供全屏 CSS 配方；`breakpoints` 已有 | 缺 API / 本地变通 | **N10** 新候选（2/1 延后：`busy`/防关闭 + `maximizable`/全屏）；本地 `:closable/:close-on-overlay/:close-on-esc` + CSS 配方 |
| U20 | reduced-motion 加载指示 | `prefers-reduced-motion` 下 Button spinner `animation: none`，仅剩静态缺口环；建议 opacity 脉冲/非运动忙碌提示 | `dependfix`（1） | **真实**：`button.vue:509-519`；`aria-busy="true"` 已有（:140）；spinner 静态仍可见但不表达进行；ProgressSpinner/Skeleton/ProgressBar 各有 reduced-motion（各有降速） | 低优先 a11y/UX | **N13** 新候选（2/1 延后） |
| U21 | 字段行盒/尺寸/低优先视觉 | 字段行盒 36 vs 36.39px；InputNumber controls/useGrouping；Card outlined+14px；ProgressSpinner strokeWidth 不缩放；Tag tone 有损；Switch 视觉 22 vs 24；43/44px 触控覆盖；CurrentPageReport 插槽 | `momei`、`dependfix`、`caomei-todo`、`local-super-agent`（4） | 多为**已文档化设计/props**：`input-number.md:42,82-83`（useGrouping/controls 可配）；`card.md:16` outlined 默认；`progress-spinner.md:69` 明示不缩放；`tag.md:60,66` tone/差异；`switch.md:78` 22 视觉 + 24 命中区；**纠正**：Paginator 已有 `#report` 插槽（`paginator.md:49,107`），非缺失；字段 36px 为 token 盒高（`field-shell.css`），36.39px 属下游布局/行盒 | 设计/文档/项目侧 | 不新增；N14 文档统一说明；触控 44px 以 mobile 指南应用层 recipe 为准 |
| U22 | 主题/密度/暗色需求 | afdian 无暗色/i18n/密度需求；dependfix 暗色/adaptive 需双份覆盖；local-super-agent 需 1.8.0 升级评估 | `afdian`、`dependfix`、`local-super-agent`（3） | 库提供预设/暗色/触摸密度；暗色与预设必须挂同元素（`theme.css` 文件头）；afdian 暂不需要；local-super-agent 仍在 1.7.0 | 工程前置/项目选择 | N8 文档；local-super-agent 1.8.0 升级评估（N14/后续） |
| U23 | 开发模式 theme CSS 404 / B41 hydration | caomei-todo 开发模式 caomei-ui theme CSS 404（1.7/1.8 未复测）；B41 hydration mismatch | `caomei-todo`（1） | **未复现/无上游证据**：`package.json` exports 含 `./theme.css`；现有 backlog「dev 形态 hydration 守护」已登记；建议 caomei-todo 在 1.8.0 复测并提供 dev server/网络证据后再判断归属 | 待复测/项目集成 | 不新增上游候选；反馈收集待确认项；hydration 见既有 backlog |
| U24 | Password/Input/Button/Tabbar/DragSort 内部类覆盖与文档 | 需 `:deep` 内部类、布局 token/API 文档不足；内部类非稳定面 | `caomei-todo`、`momei`、`local-super-agent`（3） | **部分设计边界**：`overriding-styles.md:105-120` 明示 BEM 类非冻结面，优先 token；确实存在部分布局/尺寸仅内部类可改的文档缺口 | 文档/API 契约 | 并入 **N8** 样式覆盖契约与文档；不承诺 BEM 稳定 |
| U25 | Node >=22 / 工具链 / 包体 | caomei-ui 1.8.0 `engines node >=22`；afdian >=18、rss >=20；afdian 无视觉回归；`@lucide/vue` 直接依赖；1.7.0 npm 包无 CHANGELOG/迁移说明 | `afdian`、`rss-impact`、`local-super-agent`、`caomei-auth`（4） | **工程前置（非缺陷）**：`package.json:311` `>=22`；`README.md:40` / `installation.md:9` / `upgrade-to-1.0.md:28` 已说明；`icons.md:22` 需直接依赖；`package.json files` 仅 `dist` / `THIRD-PARTY-LICENSES`（CHANGELOG 不在 tarball） | 工程/文档前置 | N14 迁移前置清单；Node 按下游升级；CHANGELOG 纳入发布/文档说明（可选工程项） |
| U26 | 重复/已解决/不建议上游处理 | FormItem label 聚焦、manualSorting、Button 根/行高（caomei-auth 已解决）；Select null 选项（rss；§3 不纳入）；`rules` DSL 用 Zod；Vuetify 12→24/utility/AppShell/Container/Spacer/6 处 DataTable 改写、MDI→lucide、Toast/Confirm Provider/Promise（afdian/rss 本地迁移）；`keyCss` CSS 合并归因 / CaomeiChart POC（momei 低）；platform.md 空串 SSR 过时（dependfix 下游文档） | `caomei-auth`、`momei`、`dependfix`、`afdian`、`rss-impact`（5） | 已解决项不再重报；设计选择/本地变通明确不立项；见本文 §4 与 backlog §3 | 已解决/项目自身 | 不新增；文档澄清（N14）；`Select null` 维持不纳入 |

## 3. 重点核实与最小方案（高/中优先与新候选）

### N7 DataTable `setPageSize` 双 `page` 事件（新候选：4/3 排期）

- **证据**：`data-table.vue:1311-1323` `setPageSize` 更新内部/抛出 `update:rows` 后调用 `emitPage`；`watch([props.rows, props.totalRecords])`（`:1288-1304`）在父级回写 `rows` 时再次 `emitPage`（仅非受控分页路径；`isPageControlled` 在 `:1289-1291` 提前返回）；`data-table.features.test.ts:445-465` 仅断言 `update:rows` 与 `update:page` 末值，未覆盖「父级回写后只触发一次 `page`」。
- **分类**：真实缺陷（事件重复；单页/整页拉取可能重复，caomei-auth 以 `rowsIntent` 掩盖）。
- **最小方案**：记录由 `setPageSize` 引发的 `rows` 更新（内部标志 / 忽略下一次同源 `rows` watch），仅在外部真正改变 `rows` / `totalRecords` 时触发 `page`；保持 `update:rows` + `page` 顺序与载荷；受控/非受控两路径单测：切每页条数只发一次 `page`，外部改 `rows`/`totalRecords` 仍发一次；不改变分页/偏移语义。风险低、约 1–2 文件。

### N8 主题 / 样式覆盖契约（4/2 排期）

- **证据**：5 家反馈；`theme.css` 未分层；`overriding-styles.md:7-14,27-42,105-120` 已有原则但缺少「暗色双份 / `html:root` / 组件根作用域 / 内部 BEM 非稳定面 / 不放进 `@layer`」的集中 recipe；`@layer` 已裁定不落地（2026-11-24 记录，不在本批推翻）。
- **最小方案**：文档优先——`docs/guide/overriding-styles.md`（+英文对应页）新增「暗色/根元素作用域」「未分层 vs `@layer`」「token vs 根类 vs `:deep` 选择顺序」「常见组件（Select/DataTable/Dialog/Button/Tag/Message）覆盖示例」；核对是否存在只有内部类能改的布局项，仅补公开 token/hook（不承诺 BEM 类冻结）。验收：每个示例可在真实浏览器验证；不引入 `!important` 无登记；不改 CSS 分层策略。风险：文档/少量 hook；约 2–6 文件；如发现必须改 API 再拆条目。

### N9 DataTable 受控 selection 文档 / 可选 rowKey 映射（3/2 延后）

- **证据**：`data-table.vue:416-430` 用 `toRaw` 对象身份在当前 `data` 匹配；刷新/新对象需父级 remap（dependfix 已有 `remapSelectionById`）；文档 `:157,335` 只写受控数组与浅响应，未给跨刷新 recipe。
- **最小方案**：文档补「`rowKey` + 受控 selection 重映射」示例（推荐本地 remap，不改默认契约）；可选增加 `selectionKey`/辅助函数另评估（非破坏、但增加 API 面，倾向先文档）。验收：刷新/翻页/筛选后选择不丢不串；工作量文档 1–2 文件。

### N10 Dialog 防误关闭与最大化（2/1 延后）

- **证据**：`dialog.vue:31-33` 默认 `closable/closeOnOverlay/closeOnEsc=true`；已有独立 props（本地可绑定）；无 `busy/submitting`；`dialog.md:116` `maximizable` 未实现，`:100` 全屏 CSS 配方；rss `articles.vue:332` 1 处、local-super-agent 提交态 1 处。
- **最小方案**：优先文档 recipe（`:closable="!busy" :close-on-overlay="!busy" :close-on-esc="!busy"` + 按钮 disabled/aria-busy）；可选新增 `maximizable?: boolean`（或 `fullscreen`）与 `busy?: boolean`（阻断关闭、保留 Esc? 需定义）——先确认需求再立项；验收：提交中不能关闭、焦点/返回正确、最大化可访问按钮/布局不回退；工作量 doc 1–2 文件 / 代码 3–5 文件。

### N11 Toast 队列 API 与响应式位置（2/1 延后）

- **证据**：`use-toast.ts:44-59` 仅 `show/info/success/warning/danger/dismiss/clear`；`ToastOptions` 无 `dedupeKey/update`；`ToastProviderProps.position` 6 个固定位置，`toast.vue:183-250` 使用固定偏移/安全区无自动避让；本地以 300ms 去重/队列和 ≤900px CSS 左上规避；文档已有 `position` / `max` / `action` / `duration`。
- **最小方案**：先文档（移动端嵌套 Provider/position 或 `--caomei-toast-offset/width` recipe）；可选 API：`ToastOptions.dedupeKey?: string`（同 key 合并/刷新）、`toast.update(id, patch)`（更新已有提示）；验证重复提交去重/提示仍可关闭/dismiss(id) 不回归；风险低；工作量 doc 1–2 / 代码 2–4 文件。

### N12 `registerLocale` 响应式（3/2 延后）

- **证据**：`src/locale/index.ts:44-61` 直接写 `caomeiLocales`；`use-locale.ts:107-125` `provideLocale` 的 computed 只依赖 locale 值/overrides，不追踪注册表；`locale.md:239` 明确 provider 不重算；momei 反馈非响应式，caomei-auth 采用静态 loader 映射规避，rss 首发 zh-CN/en-US 预注册无问题。
- **最小方案**：在 locale 模块维护响应式版本 `ref`（`registerLocale` 自增），`resolveLocaleCode`/`provideLocale` 的 computed 读取版本，使已创建 provider 在运行期注册后自动生效；保持「未注册回落 + dev 警告」；单测：provider 创建后异步 `registerLocale` 触发文案更新、SSR 隔离（每请求/模块引用检查）；兼容性非破坏；文档同步；约 2–4 文件。

### N13 `reduced-motion` 加载指示（2/1 延后）

- **证据**：`button.vue:509-519` spinner 动画 `caomei-button-spin` 在 `prefers-reduced-motion: reduce` 置 `animation:none`；`button.vue:140` 已有 `aria-busy=true`；spinner 静态仍显示缺口环但无动态提示；其他 ProgressSpinner/Skeleton/ProgressBar 各自有降速方案。
- **最小方案**：reduced-motion 下改静态可辨识样式（例如完整/虚线环 + 可选 opacity 低幅 pulse；若严格零动效则保留可读 `loading` 文案/`aria-busy`），不改变普通模式动画；加 reduced-motion 视觉/E2E 断言；文档说明；约 2–3 文件。

### N14 迁移/升级文档与组件页补齐（2/1 文档）

- **范围**：更新 `docs/guide/primevue-migration.md`（+英文）与 `docs/i18n/en-US/guide/primevue-migration.md`、组件页（DataTable/Password/Select/MultiSelect/Form/Button/Avatar/Dialog/Toast/Chart/InputNumber/ProgressSpinner/Tag/Switch）与 `docs/guide/upgrade-to-1.0` 相关说明；并入 **N5 Vuetify 迁移指南**（中英 + 导航）：
  - 必列事项：Node>=22；`@lucide/vue` 直接依赖；Select 哨兵值（`null` 不渲染、空串用 `allowEmptyValue`）；1.8.0 MultiSelect 双 token 过渡（下次发布修复）；FormItem message-gap 禁负 margin；Dialog 全屏 CSS / busy 绑定 / `maximizable` 未实现；DataTable columns/#cell-*/lazy/manualSorting/rowKey/无 size/受控 selection remap；Toast/Confirm Provider + show/Promise；i18n 预注册 vs 非预注册 `registerLocale` 时序及 15 语 loader 示例；Password 外层 `<label>` 与 `label` prop a11y；宽度上限表与 token 作用域；Button `label` 仅可访问名 / Fragment root；Card/InputNumber/ProgressSpinner/Tag/Switch 有意差异；1.7.0 npm 包不含 CHANGELOG/迁移说明（以 GitHub Release/CHANGELOG 为准或后续工程补充）。
- **验收**：中英 i18n parity、链接/表格/文档门禁通过；所有条目标注「1.8.0 是否已修 / master 是否已修 / 本地变通」。**风险**：范围大，先更新 PrimeVue 指南 + 关键组件页，Vuetify 指南单列 N5。

## 4. 分类统计与优先级汇总

| 主题 | 条目 / 家数 | 已有覆盖 / 相关候选 | 新增候选 | 优先级建议 |
| :--- | :--- | :--- | :--- | :--- |
| a11y / 必填语义 | U01/U03（2 家） | 相关候选 N1 | — | **P0（下一阶段优先）** |
| DataTable 行为/契约 | U02/U10（3 家） | — | **N7**（4/3）、**N9**（3/2） | N7 排期优先；N9 文档/延后 |
| 主题/样式覆盖 | U04/U05/U06/U24（5 家） | — | **N8**（4/2） | **P1（排期，文档先行）** |
| 组件 API 缺口 | U10/U18/U19/U20/U21/U24（5 家） | 相关候选 N2–N4 | **N10/N11/N13**（2/1 延后） | P2 低优先（先文档/确认多仓需求） |
| i18n | U15（3 家） | 文档已覆盖（时序） | **N12**（3/2 延后） | P2 延后（已有本地/静态 loader 方案） |
| 已修/已文档/设计选择 | U07/U08/U09/U11/U12/U13/U14/U16/U17/U21/U22/U23/U25/U26 | 相关候选 N2–N5、§3、Phase 66 M1/M2、既有 hydration 候选 | 仅 **N14** 文档（2/1） | 文档收口；不重开代码 |
| 工程/发布前置 | U23/U25 | 文档已说明 | 无（N14 文档 / N6 Compat） | 下游迁移前置，不立项 |

- **合计**：7 家反馈归并为 26 组；硬阻塞 **0**；条件阻塞 **2 条 / 1 根因**（U01、U03 Select required，a11y）；真实缺陷 **1**（U02 DataTable setPageSize，U01 按 §2 分类归条件阻塞）；文档/API 体验项 **N7–N14** 共 8 项新候选（N7/N8 排期，其余延后/文档）。
- **覆盖声明**：§2 = 26 条（U01–U26，逐条有分类与落点）；§3 = 8 项新候选（N7–N14）；§4 = 7 行主题汇总（**主题行非互斥**，同一 U 可归多主题，U11 归「已修/已文档/设计选择」）、家数按来源去重；§5 = 5 类处置；**逐条均有落点，无静默豁免**。

## 5. 下一阶段候选范围与切分建议

1. **批次 A（优先，修复+契约）**：**N1 Select/AutoComplete required**（合并 caomei-auth UI-03）+ **N7 DataTable setPageSize 双 page**；最小代码改动、可立即验证；验收：单测 + 表单/DataTable E2E + 中英文档 + `caomei-auth` 只读复验（移除 rowsIntent 后确认）。
2. **批次 B（文档/契约）**：**N8 主题与样式覆盖契约文档**（5 家）+ **N14 PrimeVue/迁移前置文档**（含 N5 Vuetify 指南、宽度表、Password/DataTable/Toast/i18n/Node/CHANGELOG 说明）；无运行时代码或仅少量文档；验收文档门禁 + 示例可运行。
3. **批次 C（按反馈决定低优先 API）**：**N9 DataTable selection 文档/可选 API**、**N10 Dialog busy/maximizable**、**N11 Toast 去重/响应式**、**N12 registerLocale 响应式**、**N13 reduced-motion 加载指示**；先收集确认 ≥2 家或用户裁定，逐个独立小条目。
4. **工程/发布**：**N6 Downstream Compat 扩面**（确认 `caomei-todo` 等公开可检入后）；下次发布升级注意需包含 1.8.0→next 的 MultiSelect max-width、Dialog global stack、FormItem message-gap、Select/AutoComplete required 等变更（待阶段确定）。
5. **不做/维持**：Select `null` 选项（§3 不纳入；rss 哨兵值）、rules DSL（Zod + validate）、`@layer` 切换（2026-11-24 已裁定不落地）、`fluid` 新增（宽度用 token 覆盖）、44px 默认控件放大（touch 密度轴 + 应用层 recipe）、`keyCss` / Chart POC / `platform.md` 过时约束（下游/项目侧）、未复现 CSS 404 / B41 hydration（先复测）。

## 6. Backlog 变更与待用户裁定

- **已有**：N1–N6（前序草案 `2026-12-20-downstream-feedback-planning.md`）保留；N1 继续作为优先必填语义候选，N2–N5 保持低优先/文档，N6 Downstream Compat 扩面。
- **本轮新增（已登记 `docs/plan/backlog.md`）**：**N7** DataTable setPageSize 双 page（4/3 排期）、**N8** 主题/样式覆盖契约与文档（4/2 排期）、**N9** DataTable 受控 selection 文档/契约（3/2 延后）、**N10** Dialog 防误关闭/最大化（2/1 延后）、**N11** Toast dedupe/update 与响应式（2/1 延后）、**N12** registerLocale 响应式（3/2 延后）、**N13** reduced-motion 加载指示（2/1 延后）、**N14** 迁移/升级与组件页文档补齐（2/1 延后，含 N5 交叉引用）。
- **未改动**：`todo.md` 当前阶段保持「无进行中阶段」、`roadmap.md`、运行代码、配置、外部仓库；未 push。
- **待用户裁定（≤5）**：
  - **D1**：下一阶段是否采用 **批次 A（N1 + N7）** 为首批范围（推荐：是；其余进后续批次）。
  - **D2**：N8 主题/样式覆盖契约是否按「文档先行、按需补 hook」推进（推荐：是；不切换 `@layer`）。
  - **D3**：N9–N13 是否先保留 Backlog 等反馈回收（或指定其中哪些优先，如 N12/Toast/Dialog）？
  - **D4**：是否由 supervisor 继续向 `caomei-auth` / `caomei-todo` 等发只读复验/收集（尤其 CSS 404、B41 hydration、rowsIntent、DataTable selection 实际影响）。
  - **D5**：N14/N5 文档补齐是否与下一版本准备同步（推荐：是；Vuetify 指南可等 afdian 确认后落中文/英文双语）。
