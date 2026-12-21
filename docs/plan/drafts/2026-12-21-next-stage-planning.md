# 2026-12-21 1.9.0 后下游反馈复核与下一阶段规划草案

> **2026-12-21 裁定更新**：用户明确采用**方案 A**，**D1–D5 全部按默认/推荐值执行**，已正式登记为 [Phase 67 登记批次](../../design/governance/2026-12-21-phase67-registration.md)；阶段状态以 `docs/plan/todo.md`、`docs/plan/roadmap.md` 与登记记录为准。
> **性质**：规划调研底稿（`docs/plan/drafts/`，包含裁定前基线）；本文件保留反馈复核与方案对比依据，不单独作为实现授权；实施授权、范围与验收口径以 Phase 67 登记批次与 `todo.md` 为准。
> **基线**：`master @ 379bd636`（`chore(deps): 升级 semantic-release-cmyr-config 至 1.1.2`）；`HEAD == origin/master`，工作区干净；`latest = 1.9.0`（2026-12-20 发布）；**当前无进行中阶段**（Phase 66 已于 2026-12-20 归档）。
> **前序文档**：[2026-12-20 七家下游反馈汇总](./2026-12-20-downstream-feedback-consolidated.md)、[2026-12-20 下游反馈规划](./2026-12-20-downstream-feedback-planning.md)、[1.9.0 发布说明](../../release-notes/1.9.0.md)、[1.9.0 升级指南](../../release-notes/1.9.0-upgrade.md)、[1.9.0 发版前 UI 审计](../../design/governance/2026-12-20-release-ui-audit.md)、[afdian/rss 迁移护航首批交付](../../design/governance/2026-12-20-afdian-rss-migration-support.md)。
> **核实方式**：只读核对本仓 `git`/`package.json`/`CHANGELOG.md`/`docs/plan` 与七家下游工作区的 `package.json`、lockfile、`git log`/`git status`、迁移/升级文档与 artifact；未修改任何下游文件，未触发下游任务。

## 1. 2026-12-21 现状核对

### 1.1 本仓状态

| 项 | 事实 | 证据 |
| :--- | :--- | :--- |
| 分支 / HEAD | `master` @ `379bd636c273417dee2c455877341694a92a123d` | `git log -1 --oneline` |
| 远端同步 | `HEAD == origin/master == 379bd636`；`git fetch origin master --tags` 成功；工作区干净 | `git rev-parse HEAD origin/master`、`git status --short --branch` |
| 最新发布 | **1.9.0**（2026-12-20T15:24:42Z；npm `latest = 1.9.0`；tag `v1.9.0` @ `14882d56`；GitHub Release 正式版） | `npm view caomei-ui version`、`gh release view v1.9.0`；发布记录见 [1.9.0 发布说明](../../release-notes/1.9.0.md) |
| 1.9.0 发布链 | Release workflow `50642887209` success（Weekly Regression / Security / Audit / verify:release 门禁通过）；下游兼容 `50643853386` 三家 success | 2026-12-20 发布执行结果；下游兼容 `dependfix`/`caomei-auth`/`momei` |
| 当前阶段 | **无进行中阶段**；Phase 66 已归档（15 / 15） | `docs/plan/todo.md`、[Phase 66 归档](../../design/governance/2026-12-20-phase66-archive.md) |
| 规划载体 | `todo.md` 无当前阶段；`backlog.md` 候选池含 N2–N4 / N6–N11 / N13–N14 与既有条件项；`roadmap.md` 当前版本 1.9.0 | `docs/plan/{todo,backlog,roadmap}.md` |

### 1.2 七家下游最新只读快照（2026-12-21）

> 下游工作区可能正在被其它任务修改；「工作区有改动」仅代表 2026-12-21 逐仓只读核对时点（非同一秒读取），不代表已提交/已验收；后续变化以各仓最新状态为准、不回改本快照。

| 项目 | caomei-ui 版本 / 锁文件 | 最近提交与工作区 | 1.9.0 相关最新反馈 / 动作 | 证据 |
| :--- | :--- | :--- | :--- | :--- |
| `caomei-auth` | `package.json` 工作区已改为 `1.9.0`，lockfile 已解析 `caomei-ui@1.9.0`（**升级中，未提交**）；已提交基线 HEAD 仍为 `1.8.0` 状态 | HEAD `f074d2f8`（2026-12-20）；工作区 6 个改动，含 `create-application-dialog.vue` / `create-provider-dialog.vue` / `form-item-a11y.spec.ts` | 正在做 1.9.0 升级适配：`CaomeiSelect` 改用 `:required="field.required"` / `:name="field.name"` / `:invalid="field.invalid"`，不再单独透传 `aria-required`；单元守卫增加「Select 必填缺少 required/name 接线」断言；UI-03 上游已由 1.9.0 解决，**待提交后 DOM/视觉复验**；FormItem message-gap 已在 1.8.0 修复；`dialog-layers.ts` 仍按显式层级契约保留 | 下游 `git status`、`git diff`、`package.json:95`、`pnpm-lock.yaml:4463`、`docs/plan/backlog.md:136` |
| `momei` | `^1.8.0`（lockfile 仍解析 `1.8.0`） | HEAD `f4600ee1`（2026-12-20）；工作区干净 | 尚未升级 1.9.0；1.9.0 已修复其 1.8.0 MultiSelect max-width 根声明问题，升级后可移除 `link-governance.scss` 的 `--caomei-multi-select-max-width: 100%` 冗余覆盖；1.9.0 `DataTable.tableStyle` 可替代 `pages/admin/posts/index.vue` 对 `.caomei-data-table__table` 的深层选择器；`zIndex: 1003` 等显式覆盖暂保留；页面级反馈 / 可选 peer `kernel` 仍待外部输入 | 下游 `package.json:144`、`pnpm-lock.yaml:5351`、`momei/docs/design/governance/2026-12-19-caomei-ui-1.8.0-upgrade.md` §4；`docs/plan/backlog-long-term.md` |
| `dependfix` | `apps/platform/package.json` 精确 `1.8.0`（lockfile `1.8.0`） | HEAD `beb88a65`（2026-12-20，依赖升级）；工作区干净 | 无新增缺陷反馈；1.9.0 发布自动 Downstream Compat 三家成功（含本仓 typecheck/build）；无 e2e / 视觉脚本，兼容检查判别力仍有限；reduced-motion 加载指示反馈（N13）仍开放 | 下游 `apps/platform/package.json:54`、`pnpm-lock.yaml:4401`；1.9.0 Downstream Compat `50643853386` |
| `caomei-todo` | `^1.8.0`（lockfile `1.8.0`） | HEAD `3fbdb84`（2026-12-21）；工作区干净 | 未升级 1.9.0；`B41` 设置页非 auto 主题整页 hydration mismatch 属下游问题（下游 backlog 已登记）；1.7/1.8 开发模式 theme CSS 404 尚无上游复现证据，待 1.9.0 复测并补 dev server/网络证据；仍**未接入** Downstream Compat 矩阵 | 下游 `package.json:57`、`pnpm-lock.yaml:3824`、`docs/plan/backlog.md`（B41/上游反馈）、`docs/audits/2026-12-19-ui-caomei-ui-1.8.md` |
| `afdian-linker` | **未提交工作区**已引入 `caomei-ui: ^1.9.0`、`@lucide/vue: ^1.94.0`，`engines.node` 升 `>=22`（阶段 1 接入中，未提交） | HEAD `12ba104`（2026-12-21，迁移前视觉基线）；工作区 7 项改动（`app.vue` / `nuxt.config.ts` / `package.json` / lockfile / workspace / `modules/` / coexistence 单测） | 用户已采纳方案 B 渐进迁移（阶段 0 落档）；1.9.0 已覆盖其原始高优先项 Select `required` 与 Vuetify 迁移指南（N1/N5 完成）；剩余低优先 N2 Switch loading（1 处）、N3 Textarea counter（1 处）、N4 ProgressSpinner size（6 处；现有 CSS 变量可覆盖，先补文档示例）；阶段 1 依赖/模块/主题正在接入，尚无新上游缺陷反馈 | 下游 `package.json` diff、`git status`、`docs/plan/2026-12-20-caomei-ui-migration-plan.md` §1–§3 |
| `rss-impact-next` | 未安装 caomei-ui；`engines.node >=20`（计划升 `>=22`） | HEAD `d5c2e6f`（2026-12-20）；工作区干净 | 2026-12-20 已把四阶段实施方案更新到 `caomei-ui@1.9.0`（阶段 1：S1.0 预检与 1.9.0 基座 → S1.4 PrimeVue 清理），尚未安装/实施；计划直接使用 1.9.0 `Select.required`、`Dialog.maximizable`、`registerLocale` 运行期响应、`DataTable.tableStyle` 与 MultiSelect 宽度修复；仍需文档 recipe（DataTable 受控 selection、Toast/Confirm、Select `''` 哨兵），无新 API 缺口 | 下游 `docs/plan/drafts/2026-12-20-caomei-ui-1.9.0-four-stage-implementation-plan.md` §0/§1/§3、`artifacts/review-gate/2026-12-20-caomei-ui-1.9.0-implementation-plan.md` |
| `local-super-agent` | `^1.7.0`（lockfile `1.7.0`） | HEAD `21a5e46`（2026-12-21）；工作区干净 | 仍是 1.7.0，未做 1.8/1.9 升级评估；控制台请求错误提示已落本地 `createErrorToastPresenter`（300ms 同文案去重 + 队列）与 `.console-toasts` ≤900px 左上定位 CSS 绕过，直接证明 N11 Toast dedupe/响应式仍缺；5 个业务 Dialog 用 `submitting` 状态约束按钮，但 Dialog 无 `busy` 防关闭能力（N10）；是否作为正式下游/纳入兼容面仍待确认 | 下游 `package.json:32`、`pnpm-lock.yaml:2308`、`app/utils/error-toast.ts`、`app/composables/use-console-error-toast.ts`、`app/assets/css/main.css:95-112`、`docs/plan/todo.md:59` |

### 1.3 1.9.0 已交付能力与反馈覆盖

- **N1 / U01 / U03**：`Select` / `AutoComplete` 新增 `required`，`aria-required="true"` 与隐藏原生控件 `required` / 原生校验联动；`FormItem` 插槽 `required` 可直接绑定。`caomei-auth` 正在按此 API 改造。
- **N10 部分 / U19**：`Dialog` 新增 `maximizable` / `maximizeLabel` / `restoreLabel`、最大化/还原按钮、17 语 `dialog.maximize` / `dialog.restore`、`maximize` / `unmaximize` 事件；全屏铺满视口并叠安全区，最大化暂停 `breakpoints`，关闭后恢复默认尺寸。**`busy` / 提交中防关闭仍未实现**。
- **N12 / U15**：`registerLocale()` 运行期注册/更新后会驱动已创建 provider 文案与语言码重算；`LanguageSwitcher` 默认候选随注册刷新。静态 15 语 loader 示例仍属 N14。
- **U07**：移除 `--caomei-multi-select-max-width` 根 / 触摸密度派生声明，祖先覆盖 `--caomei-select-max-width` 可驱动 MultiSelect；`momei` 升级后可移除旧 workaround。
- **U13**：新增 `--caomei-z-global: 2000` 全局浮层预留档位；`caomei-auth` 的 `dialog-layers.ts` 退役仍需下游另行决策。
- **U10 部分**：`DataTable` 新增 `tableStyle` 绑定内层 `<table>`，替代深层选择器；受控 `selection` 刷新/跨页映射仍待 N9 文档 recipe。
- **其他**：`Rating` 半星单星 24px 指针目标、Vuetify 迁移指南（中英，N5）、PrimeVue 迁移页「迁移前置与 1.8.0 注意」、1.9.0 升级指南与发布说明均已发布。
- **未包含**：N2（Switch loading）、N3（Textarea/Input showCount）、N4（ProgressSpinner size 代码/文档示例）、N6（Compat 扩面）、N7（DataTable setPageSize 双 page）、N8（主题/样式覆盖契约）、N9（DataTable 受控 selection 文档/API）、N10 的 `busy`、N11（Toast dedupe/update 与响应式）、N13（reduced-motion 加载指示）、N14 剩余文档。

## 2. 下游反馈逐项复核（U01–U26）

> 状态口径：**1.9.0 已解决** / **1.9.0 部分解决** / **仍需上游** / **文档/契约** / **下游适配/待复测** / **不立项/维持**。优先级沿用 Backlog 双轴（重要 / 紧急）；本表不重新立项。

| 编号 | 主题 | 1.9.0 / 最新状态 | 归类 | 后续落点 / 优先级 |
| :-: | :--- | :--- | :--- | :--- |
| U01 | Select 必填语义 | **1.9.0 已解决**（`required` + `aria-required` + 隐藏控件校验）；`caomei-auth` 工作区正在改 `:required`/`:name`，待提交与 DOM 复验 | 已解决（N1） | 下游升级后复验，无上游代码动作 |
| U02 | DataTable `setPageSize` 双 `page` | **仍需上游**；1.9.0 未包含；`caomei-auth` 仍以 `rowsIntent` 绕过（`data-table.vue:1288-1323`） | 缺陷（N7） | **N7（4/3 排期）**，下一阶段首选修复 |
| U03 | Select/AutoComplete 表单 a11y | **1.9.0 已解决**（随 N1）；`caomei-auth` 单测已加入 `required`/`name` 守卫；FormItem 插槽保持 | 已解决（N1） | 下游升级后核对 DOM/axe |
| U04 | 主题 token 覆盖与特异性 | **仍需文档/契约**；1.9.0 未改 `theme.css` 分层；5 家反馈仍开放 | 文档/契约（N8） | **N8（4/2 排期）**，文档先行（暗色双份 / `html:root` / 内部类非稳定面） |
| U05 | 暗色/主题对比度 | 非上游缺陷（自定义品牌色由消费方负责）；`overriding-styles.md` 已有部分说明；仍缺集中 recipe | 文档/工程前置 | N8 文档；不新增默认对比度 token |
| U06 | 未分层 CSS / 加载顺序 | 设计选择未变；仍需「token > 根 class > `:deep`；不放 `@layer`；`!important` 登记」集中说明 | 文档/工程前置 | N8 文档 |
| U07 | MultiSelect max-width 根声明 | **1.9.0 已解决**（`8edd4f7c` 随 1.9.0 发布）；`momei` 1.8.0 workaround 待升级后移除；1.9.0 升级指南已说明 | 已解决 | 下游 `momei` 1.9.0 升级动作 |
| U08 | 宽度上限契约 | 设计现状已文档化；仍缺 Select/MultiSelect/AutoComplete/DatePicker/TimePicker 对照表（禁用 `fluid` 结论不变） | 文档/设计 | **N14 文档**（宽度上限表） |
| U09 | MultiSelect 搜索澄清 | 非缺失搜索（字段内已可输入过滤）；缺独立 `filter` / 面板搜索 / 远程搜索说明 | 文档澄清 | **N14 文档**；远程/虚拟搜索维持 Backlog |
| U10 | DataTable 文档与受控选择 | **部分解决**：1.9.0 新增 `tableStyle`；受控 `selection` 按对象身份匹配仍未改变；`rowKey` + remap recipe 未写 | 文档/API（N9） | **N9（3/2 延后）**文档 recipe 先行 + N14；可选 API 待反馈 |
| U11 | Message 图标对齐 | 非缺陷；自定义 `#icon` 尺寸对齐属说明项 | 文档/低优先 | **N14 文档**（可选） |
| U12 | Button label / Fragment / Avatar | 设计契约已文档化；仍属文档提示项，不改 API | 文档/设计 | **N14 文档** |
| U13 | DataTable 自动分层 / 全局浮层 | **1.9.0 已提供 `--caomei-z-global`**；`caomei-auth` 按契约暂保留显式 1003/1005，未来迁全局浮层后再退役 `dialog-layers.ts` | 已决 + 下游动作 | 下游后续迁移；不重开上游 |
| U14 | FormItem gap 拆分 | 已在 1.8.0 文档化并由 `caomei-auth` 用 `--caomei-form-item-message-gap: 0.25rem` 修复；rss 方案已注明 | 已解决/文档 | 不重开；升级指南保留 |
| U15 | i18n 注册与静态 loader | **部分解决**：1.9.0 `registerLocale` 运行期响应已交付；15 语静态 loader 示例仍缺；caomei-auth 已用静态 loader | 部分解决（运行期已解决 + N14 文档） | 下游升级后验证；N14 补 loader 示例 |
| U16 | Chart kernel 注入 | 设计/文档已说明（可选 peer + `kernel` 注入）；无新反馈 | 设计/文档 | N14 迁移提示；不新增 |
| U17 | Password label a11y | 文档缺口仍开放：外层 `<label>` 与 `label` prop 叠加说明 | 文档/低优先 | **N14 文档** |
| U18 | Toast 响应式/去重/更新 | **仍需上游**；1.9.0 未包含；`local-super-agent` 已用 300ms 本地去重 + ≤900px 左上 CSS 绕过 | 缺 API/文档（N11） | **N11（2/1 延后）**：先文档 recipe，API 待多仓确认 |
| U19 | Dialog 防关闭/最大化 | **部分解决**：1.9.0 已交付 `maximizable`；`busy`/提交中防关闭仍未实现，local-super-agent / rss 以本地 `submitting` + 按钮 disabled/loading 处理 | 缺 API/本地变通（N10） | **N10（2/1 延后）**：先文档 recipe（绑定 closable/overlay/esc），可选 `busy` |
| U20 | reduced-motion 加载指示 | **仍需上游**；1.9.0 未改 Button spinner；`dependfix` 反馈仍开放 | 低优先 a11y/UX（N13） | **N13（2/1 延后）**，可作小修 |
| U21 | 字段行盒/尺寸/低优先视觉 | 多为既有设计/props/文档；`Paginator #report` 实际已有（旧反馈失实） | 设计/文档 | N14 统一说明；不新增 |
| U22 | 主题/密度/暗色需求 | afdian 暗色/i18n 后置；dependfix 需双份覆盖；local-super-agent 仍在 1.7.0，待升级评估 | 工程前置 | N8 文档；local-super-agent 1.8/1.9 升级评估 |
| U23 | 开发模式 theme CSS 404 / B41 hydration | 无上游证据；B41 属 caomei-todo 下游 hydration 问题；CSS 404 待 1.9.0 复测；既有 `dev 形态 hydration 守护` 候选仍在 | 下游/待复测 | caomei-todo 升级后复测；不新增上游候选 |
| U24 | 内部类覆盖与文档 | BEM 非冻结面；布局/尺寸文档缺口并入 N8/N14；不承诺内部类稳定 | 文档/契约 | N8 / N14 |
| U25 | Node >=22 / 工具链 / 包体 | 工程前置：afdian/rss 方案已纳入 Node >=22 与 `@lucide/vue`；1.7.0 npm 包无 CHANGELOG 迁说明仍为文档提示 | 工程/文档 | N14 迁移前置清单；下游按自仓升级 |
| U26 | 重复 / 已解决 / 不建议上游 | Vuetify 指南与 PrimeVue 迁移前置已随 1.9.0 交付（N5 完成）；`Select null` / `rules` 维持 Backlog §3；`@layer` 维持既有不切换裁定（N8 / 1.9.0 升级说明）；`fluid` / 44px 默认放大分别维持 `docs/design/design-spec.md` §7 与 `docs/design/responsive.md` §3/§4 既有口径 | 已解决/不立项 | N5 关闭；逐项按对应来源维持，不重开 |

**小结**：已由 1.9.0 / Phase 66 解决或部分解决：**U01、U03、U07、U13、U14、U15、U19（maximizable）、U26（Vuetify/PrimeVue 迁移）**；仍需上游处理：**U02（N7）、U04/U05/U06/U24（N8）、U10（N9）、U18（N11）、U19 的 `busy`（N10）、U20（N13）、U08/U09/U11/U12/U16/U17/U21/U25（N14 文档/工程）、U22（N8 文档 + local-super-agent 升级评估）**；应由下游适配或待复测：`caomei-auth` 1.9.0 升级（进行中）、`momei` 1.9.0 升级后移除旧宽度 workaround、`caomei-todo` 复测 B41/theme CSS、`local-super-agent` 1.8/1.9 升级评估、`afdian-linker`/`rss-impact-next` 迁移切片；U23 按既有条件跟踪。

## 3. 下一阶段候选方案

### 3.1 阶段编号与名称（2026-12-21 已裁定登记）

- **编号**：**Phase 67**（用户 2026-12-21 授权启动；已有最大编号 Phase 66 + 1）。
- **名称**：**「下游反馈收口、样式契约与移动体验巩固」**。
- **登记形态**：**4 条主线 / 9 条原子条目**（M1 2 / M2 4 / M3 2 / M4 1；构成对账 2 + 4 + 2 + 1 = 9），预估 **11–16 人日**；**不包含发布/发版窗口**（D5）。

### 3.2 范围切片

**与既定三方向对应**：① 移动端体验 → M4（及 M1-2 reduced-motion）；② 对照优秀组件库查漏补缺 → M1 的 N7/N13 与 M2 的 recipe/文档（延续 Phase 66 M3 行为矩阵；未取证的 Menu typeahead / 没有下游证据的 DatePicker 禁用日期等不扩面）；③ 加强下游联动反馈 → M3 的 N6 + 1.9.0 反馈回收，以及 M2 将 downstream workaround 沉淀为公开 recipe。

#### M1 缺陷修复与 a11y 微修（推荐首批）

| 条目 | 内容 | 验收标准 | 预估 | 风险 / 测试要求 |
| :--- | :--- | :--- | :---: | :--- |
| M1-1（N7） | `DataTable.setPageSize` 重复触发 `page`：区分内部 `setPageSize` 引发的 `rows` 回写与外部 `rows`/`totalRecords` 变化，保持 `update:rows` → `page` 顺序与载荷 | 受控/非受控路径切换每页条数只触发一次 `page`；父级回写不再二次触发；外部改 `rows`/`totalRecords` 仍触发一次；现有分页/偏移/选择语义不变；单测 + 真实浏览器 E2E + caomei-auth 只读复验（移除 `rowsIntent` 的前提） | 1–2 人日 | 低风险；须补负向/时序测试，不改公共事件契约 |
| M1-2（N13） | `Button` `prefers-reduced-motion` 下 spinner 仅 `animation: none`，补足非运动忙碌表达（静态可辨识 + 既有 `aria-busy`/loading 语义） | reduced-motion 下可辨识加载态且无动画依赖；普通模式动画与几何不变；单测/E2E + reduced-motion 真实浏览器截图；文档同步 | 0.5–1 人日 | 低风险；避免引入强制动效，遵守 WCAG 2.3.3；a11y 回归 |

#### M2 样式覆盖与迁移文档契约（文档先行，按 10–12 文件分批）

> 2026-12-21 登记拆分：下表 M2-1 = 登记后 M2-1（N8）；原 M2-2 拆为登记后 M2-2（N14 + N4 文档）、M2-3（N9 recipe）、M2-4（N10/N11 recipe），详见 [Phase 67 登记批次](../../design/governance/2026-12-21-phase67-registration.md)。

| 条目 | 内容 | 验收标准 | 预估 | 风险 / 测试要求 |
| :--- | :--- | :--- | :---: | :--- |
| M2-1（N8） | `overriding-styles` 中英补集中 recipe：暗色双份 / `html:root`、未分层 vs `@layer`、token > 根类 > `:deep`、`!important` 登记、Select/DataTable/Dialog/Button/Tag/Message 示例；仅当示例无法覆盖时补公开 hook，不承诺 BEM 冻结 | 中英 parity；示例在真实 Chromium 亮/暗验证计算样式；不引入无登记 `!important`；不改 CSS 分层策略 | 3–5 人日 | 范围易膨胀；先文档后按缺口拆 hook；`lint-md`、`docs:check`、`docs:build` |
| M2-2（N14/N9/N10/N11 recipe） | 补剩余迁移/组件文档：DataTable 受控 selection `rowKey` + remap recipe、Password 外层 label a11y、Toast 去重/移动端定位 recipe、Dialog `submitting` 绑定 recipe、宽度上限表、15 语静态 loader 示例、Message/Button/Avatar/ProgressSpinner（N4）说明、1.7.0 npm CHANGELOG 说明 | 所有条目标注「1.8/1.9 已修 / 仍缺 / 本地变通」；链接/锚点/中英 parity；示例可运行或在真实浏览器验证 | 2–3 人日 | 文档量大，按主题拆 2–4 批（每批 ≤10 文件）；不虚构 API |

#### M3 下游联动与兼容扩面

| 条目 | 内容 | 验收标准 | 预估 | 风险 / 测试要求 |
| :--- | :--- | :--- | :---: | :--- |
| M3-1（N6） | 只读确认 `caomei-todo` 公开可检入性、命令与能力；符合条件则登记 Downstream Compat 矩阵并补类型/构建/未覆盖边界；同步更新发布指南 §10.1 反馈回流字段 | 若接入：workflow 结构/命令可核对，三家既有矩阵不回归；若不可接入：记录原因与未覆盖边界；不修改下游仓库 | 1–2 人日 | 外部仓库状态/命令漂移；先只读确认，失败不阻断 |
| M3-2 | 1.9.0 下游升级反馈回收：跟踪 caomei-auth/momei/afdian/rss/local-super-agent 的升级/复测结果，回填本草案状态表与 Backlog；保持 release guide 五列表格式 | 下游升级后记录版本/提交/适配/基线/待办；不将未验证假设写成已解决；无下游写操作 | 0.5–1 人日 | 外部进度不可控；仅回收/记录，不替下游改动 |

#### M4 移动端体验核验与条件小修

| 条目 | 内容 | 验收标准 | 预估 | 风险 / 测试要求 |
| :--- | :--- | :--- | :---: | :--- |
| M4-1 | 1.9.0 移动体验回归：Dialog `maximizable` 安全区/全屏、Select/AutoComplete `required` 表单、`registerLocale` 运行期切换在 390/834/1440 × 浅/暗的真实浏览器/axe 核验；核对现有触摸密度与 24px 命中区回归 | 关键页无横向溢出、console/pageerror 0、axe 0 违规（或登记例外）；真实浏览器截图与 E2E 记录；只修确认回归 | 1–2 人日 | 真机仍无设备；仅模拟/浏览器证据，不宣称真机验收 |
| M4-2（D2 已裁定不纳入） | `Select` / `DatePicker` 面板 `visualViewport` 软键盘重定位 | D2 维持条件触发：不纳入 Phase 67，继续登记在 Backlog §1.5（触发条件 = 真机反馈或页面级证据） | 未纳入 | 待后续真机反馈/页面级证据再评估 |

### 3.3 方案对比与已采纳结论（裁定后回填）

| 方案 | 范围 | 预估工作量 | 优点 | 风险 / 不足 | 结论 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **方案 A（已采纳）** | M1 + M2 + M3 + M4-1（D2 已裁定不含 M4-2） | 11–16 人日；4 主线 / 9 原子条目（M2 文档按批拆分） | 先修唯一确认行为缺陷 N7 与 a11y 小修 N13；文档覆盖 5 家反馈（N8/N14/N9/N10/N11 recipe）；扩下游兼容并回收 1.9.0 反馈；移动端对 1.9.0 新能力做真实浏览器回归 | 文档量大、需按文件阈值拆批；N6 依赖外部仓库可检入 | **已由用户 2026-12-21 采纳并登记为 Phase 67**；先 M1 与 M2 文档批 |
| 方案 B（最小收口） | M1 + M2 | 6–10 人日；2 主线 / 6–8 原子条目 | 交付快、风险低，直接闭环缺陷 + 文档债 | 暂不扩 Downstream Compat、不做 1.9.0 移动回归；N6/M4 延后 | 可接受的最小备选 |
| 方案 C（能力扩展） | A + N10 `busy` prop + N11 dedupe/update API + N9 可选 API + N2/N3/N4 代码 + M4-2 面板重定位 | 18–26 人日；4–5 主线 / 15–20 原子条目 | 一次补齐多个 API 缺口 | N2/N3/N4 仅单仓低优先证据；新公共 API 面扩大，需更多设计与兼容测试；范围易超载 | 建议拆到后续阶段或按用户指定子项另立；本轮推荐不取 |
| 方案 D（仅回收） | 不登记阶段，仅跟踪 1.9.0 下游升级反馈 | 0.5–1 人日 | 不增加开发面 | N7 真实缺陷、N8 5 家契约文档、N13 a11y 继续悬置 | 不推荐（除非用户暂不放开发） |

**已采纳组合（2026-12-21 裁定）**：方案 A 已登记为 Phase 67，先做 **M1（N7 + N13）** 与 **M2（N8 + N14/N9/N10/N11 文档 recipe）**，并行以只读方式推进 M3 下游反馈回收与 M4 的 1.9.0 移动回归；**D2 已裁定 M4-2 面板重定位不纳入本阶段**（维持 Backlog 条件项）；**D5 已裁定本阶段不包含发布窗口**。

### 3.4 可先做的小修 / 文档（Phase 67 内按独立条目推进，不与本草案同时改代码）

| 项 | 类型 | 为何可先做 | 预估 |
| :--- | :--- | :--- | :---: |
| N7 `DataTable.setPageSize` 双 `page` | 代码小修 | 单仓明确缺陷 + `caomei-auth` 现成绕过；影响分页事件契约 | 1–2 人日 |
| N13 reduced-motion Button spinner | 代码小修 / a11y | 低风险、可独立验证；dependfix 有反馈 | 0.5–1 人日 |
| N4 ProgressSpinner 任意尺寸文档示例 | 纯文档 | 现有 CSS 变量可覆盖；afdian 6 处大尺寸可直接采用 | 0.2–0.5 人日 |
| N9 DataTable 受控 selection remap recipe | 纯文档 | dependfix/momei 已有本地 remap 经验；无需先增 API | 0.5–1 人日 |
| N10 Dialog busy 绑定 recipe / N11 Toast 去重与 ≤900px 定位 recipe | 纯文档 | local-super-agent 已有真实 workaround 可抽象；无需先加 prop/API | 0.5–1 人日 |

### 3.5 全局验收、测试 / 视觉 / a11y 要求

- **所有代码条目**：新增/修改单测 + 相关真实浏览器 E2E（桌面/移动、亮/暗），受影响可见 UI 交 `@ui-validator` 检查；axe 0 违规或登记例外；不改变默认行为除非需求明确；独立 Review Gate Pass 后才提交。
- **视觉基线**：预期视觉变化须逐张归因后再重冻结；不得用覆盖基线掩盖回归；N13 等减少动效变更须留基线/截图证据。
- **移动端**：390 / 834 / 1440 视口、触摸密度轴、24×24 命中区回归；软键盘项只能声明模拟/浏览器证据，真机验收仍在 Backlog 条件项。
- **文档条目**：`lint-md`、`pnpm docs:check`（含 parity/links/anchors）、`pnpm docs:build`；中英页面同步；示例引用与代码块合法；不引入失效锚点/外部图片。
- **质量门**：代码批至少 `pnpm verify:release`（含 lint/typecheck/test:coverage/build/docs/governance）；涉及发布时再走发布门禁与用户授权。
- **下游联动**：只读读取下游证据；不代改下游、不开外部 issue/PR；反馈表保留日期/提交快照。

### 3.6 风险与回滚

- **范围膨胀**：N14 文档跨组件多文件；按主题拆 2–4 批（每批 ≤10 文件 / 新增 <800 行），超出拆条目。
- **API 过度设计**：N10/N11/N9 先文档 recipe，仅当至少 2 家下游或用户明确要求再升 API；API 变更需独立设计与 Review Gate。
- **下游外部风险**：caomei-auth 1.9.0 工作区、afdian 阶段 1 等仍在变化，本草案只读快照不是验收结论；回收时记录 SHA/日期，避免把未提交当已交付。
- **移动真机限制**：无设备，不承诺 iOS `dvh`/惯性/OTP 等真机项；M4-2 仅在用户认可模拟证据触发后推进。
- **回滚**：每切片独立中文 Conventional Commit；代码小修可单提交 revert；文档批可独立回滚；不把 1.9.0 已发布能力回退。
- **不包含**：RTL、真机自动化、Vuetify/PrimeVue 全量兼容、`@layer` 切换、`fluid`、44px 默认控件放大、N2/N3/N4 代码（除非方案 C 获授权）。

### 3.7 用户裁定（2026-12-21 已确认）

用户 2026-12-21 明确裁定：**采用方案 A；D1–D5 全部按以下默认/推荐值执行**。

| 编号 | 裁定结果（已确认） | 落地 |
| :--- | :--- | :--- |
| D1 | **方案 A**：授权启动下一阶段，编号 **Phase 67**，名称「下游反馈收口、样式契约与移动体验巩固」 | [Phase 67 登记批次](../../design/governance/2026-12-21-phase67-registration.md)；todo/roadmap 已登记 4 主线 / 9 原子条目 |
| D2 | **维持条件触发**，仅做 1.9.0 移动回归与确认问题小修；`Select`/`DatePicker` 面板 `visualViewport` 重定位不纳入本阶段 | `M4-1` 在阶段内；面板重定位留 Backlog §1.5 条件项 |
| D3 | **仅做文档 recipe**；N10 Dialog `busy` 与 N11 Toast `dedupeKey/update` API 不纳入本阶段（待多仓确认） | `M2-4` 文档 recipe；可选 API 候选继续留 Backlog（收窄） |
| D4 | **先只读确认，再按条件接入/登记**；不直接改下游 | `M3-1` 只读确认 `caomei-todo` 接入条件；`local-super-agent` 身份与升级评估在反馈回收中确认 |
| D5 | **下一阶段不包含发布窗口**，收口后另行授权发布 | 登记批次明示本阶段不发布；发布须单独授权 |

## 4. 反馈回收与后续维护

- **1.9.0 下游升级回收清单**（只读）：`caomei-auth` 提交 1.9.0 适配并复验 Select 必填 DOM/axe；`momei` 升级后删除 `--caomei-multi-select-max-width` 冗余覆盖并评估 `tableStyle` 替换；`caomei-todo` 升级后复测 theme CSS 404/B41；`afdian-linker` 阶段 1 接入完成后回填依赖/主题/视觉结果；`rss-impact-next` S1.0 接入后回填；`local-super-agent` 确认下游身份与 1.8/1.9 升级评估；`dependfix` 保持 Compat/视觉边界登记。
- **维护规则**：每次下游升级或新反馈只更新本草案状态表与 `docs/plan/backlog.md`（必要时）；不将下游 workaround 直接升格为上游 API；沿用发布指南 §10.1 的「下游 / 版本与提交 / 适配动作 / 视觉基线处置 / 待下游后续动作」五列范式。
- **Backlog 同步**：本轮在 `docs/plan/backlog.md` 更新未解决反馈状态与优先级说明，补充下游协同行；已由 1.9.0 解决的 N1/N5/N12/全屏 Dialog 配方不再保留候选（历史移出记录归档）。

## 5. 证据与边界

- **只读证据命令**：`git status --short --branch`、`git log -1`、`git fetch origin master --tags`、`git rev-parse HEAD origin/master`；`npm view caomei-ui version`；下游 `package.json` / `pnpm-lock.yaml` / `git log` / `git status` / 迁移与升级文档 / artifact；本仓 `docs/plan/{todo,backlog,roadmap}.md`、`docs/design/governance/2026-12-20-*.md`、`docs/release-notes/1.9.0*.md`。
- **未覆盖 / 边界**：本轮不改运行代码、不安装依赖、不运行下游测试/构建、不向任何下游写入或开 issue/PR、不 push；下游工作区中未提交改动（caomei-auth、afdian-linker 等）仅作时点快照，不构成验收证据；真机验收与本轮 M4-2 软键盘实现均未执行；工作量估算为规划级，实施前按规划登记再核实。
