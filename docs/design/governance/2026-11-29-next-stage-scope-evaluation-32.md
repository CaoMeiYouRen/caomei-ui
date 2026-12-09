# 下一阶段范围评估（第三十二轮）

> 时间：2026-11-29
> 触发：用户指令「开始下阶段待办规划」；Phase 46 已于 2026-11-29 完成并归档，`1.5.0` 已发布，**当前无进行中阶段**。
> 性质：**提名期评估记录**。只出候选盘点、主线草案与待裁定项；**不登记阶段、不分配阶段编号、不改 `todo.md` / `roadmap.md`**。
> 基线：`master` = `f21ea271`（Phase 46 归档后的规划载体状态同步提交）；`latest` = `1.5.0`。

## 1. 基线事实

| 面 | 读数 | 取证 |
|:---|:---|:---|
| 当前阶段 | **无进行中阶段** | [`todo.md`](../../plan/todo.md) 当前状态句 |
| 最近交付 | Phase 46（依赖治理与新组件第三批，归档口径 6 条主线 / 18 条原子条目）已完成并归档；M1 可选 peer 2 条按用户裁定移出至 Backlog | [`todo-archive.md`](../../plan/archive/todo-archive-phases-46.md) Phase 46 块 / [归档批次](./2026-11-29-phase46-archive.md) |
| 发布态 | `latest` = **`1.5.0`**（`release.yml` run `46224427115` success；GitHub Release `v1.5.0` 为 Latest；`qrcode` 已为直接依赖） | [归档批次 §6](./2026-11-29-phase46-archive.md) / `npm view caomei-ui version` |
| 外部输入 | issues **0** / PR **0** / Dependabot 告警 **0** / Code Scanning 告警 **0** | `gh issue list` / `gh pr list` / `gh api …/dependabot/alerts?state=open` / `gh api …/code-scanning/alerts?state=open`（2026-11-29） |
| 下游版本 | `caomei-auth` **1.4.0** / `momei` **^1.4.0** / `dependfix` **1.4.0** —— 三仓均未升 `1.5.0` | 各仓 `package.json`（`gh api`，2026-11-29） |
| 下游复验缺口 | `1.5.0` 发布触发的 `Downstream Compat`（run `46225224941`）中 `caomei-auth` **failure**：其 `.npmrc` 的发布年龄策略拒绝刚发布的版本；该仓关键流与视觉两步已在流程中登记为**未覆盖 + 风险** | [归档批次 §6](./2026-11-29-phase46-archive.md) |
| PR 门禁事实 | `test.yml` 只跑 `test:visual` + `test:e2e:geometry`；周回归的 `test:e2e` 与 `test:e2e:gallery` 均为 `continue-on-error: true` —— **交互类 E2E 目前没有任何阻断门禁** | `.github/workflows/test.yml` / `regression-weekly.yml` |
| 合并后审查漏检 | PR #84 合并后审查（W7）发现「坐标点击未滚动」的交互 E2E 失败，因该 spec 只在周回归且非阻断而未被 PR 拦下 | [Backlog §1.6](../../plan/backlog.md) 交互 E2E 行 |
| 周期任务 | 第 50 轮（Phase 46 收口 / `1.5.0` 发布前**逾期补测**）于 2026-11-29 执行，并修复 `picker.vue` 可访问名透传回归 | [`recurring.md`](../../plan/recurring.md) §2.1 / §3 |
| 新组件候选 | §1.11「本组暂无在册候选」；§1.2 / §1.3 / §1.7 / §1.10 均 0 条 | [`backlog.md`](../../plan/backlog.md) |

## 2. 候选盘点

> 评分口径见[规划规范 §3.1](../../standards/planning.md#_3-1-优先级双轴评估与排期-2026-11-25-用户裁定)；下表只列本次进入排期判断的候选，其余逐条落点在 §2.2。

### 2.1 进入排期判断

| 候选 | 组 | 重要 / 紧急 | 象限 | 本次判断 |
|:---|:---|:-:|:-:|:---|
| 交互 E2E 纳入 PR 门禁 | §1.6 | 3 / 2（建议上调 4 / 2，见下） | 延后 → 排期 | **本轮候选**；无替代门禁且已观测漏检，建议按 4 / 2 处理，修法见 §3 |
| 可选 peer 结构改进（chart / editor 两族） | §1.6 | 3 / 2 | 排期 | 本轮候选；按 D2 裁定修法（推荐 D2-C 内核注入） |
| 三家下游 `1.5.0` 适配回收 | §1.8 | 4 / 2 | 排期 | **触发条件已命中**（`1.5.0` 于 2026-11-29 发布），本轮候选 |
| 下游兼容检查对刚发布版本的时窗适配（**N1**，本轮新提名） | 新 | 3 / 2 | 排期 | 本轮候选；根因是下游 `.npmrc` 的 `minimumReleaseAge`，需取证能否在**本仓 workflow** 以环境变量覆盖（不改下游） |

**N1 与既有行的关系**：N1 是「下游 `1.5.0` 适配回收」之外的**工具面**问题（复验跑不起来 vs 下游写法未回收），两者可并入同一主线，不重复计条目。

### 2.2 快速评估 / 延后（逐条有落点）

- **§1.1 组件增强（1 条）**：Rating 半星以外形态（2 / 1，延后，触发条件未命中）。
- **§1.4 国际化（4 条）**：二期 LTR 7 语（3 / 2）、长期语言矩阵（2 / 1）、复数与插值（3 / 2，触发未命中）、RTL（3 / 1，须独立立项）——均维持延后。
- **§1.5 移动端（5 条）**：滚动容器焦点完整可见（2 / 1）、Toolbar 769–1023 档（2 / 1）、软键盘遮挡（3 / 2）、Stepper 极窄排版（2 / 1）、真机验收（3 / 2）——均维持延后；真机三项**等待设备或真机反馈**，本仓不设自研自动化。
- **§1.6 基建与治理（15 条）**：
  - 本轮候选：交互 E2E 纳入 PR 门禁、可选 peer（见 §2.1）。
  - **阻塞（不设时间点）**：`typescript` 7（3 / 2；解禁 = `typescript-eslint` 解除 `<6.1.0` 上限且 `vue-tsc` 原生支持 TS 7 程序化 API，或裁定采用 bridge 方案并完成全量验证）、`semantic-release` 26（3 / 2；解禁 = 26.0.2 进入 stable 并经一个 patch 周期）、`conventional-changelog` `!` 补丁撤回（2 / 1；解禁 = preset 的 `headerPattern` 原生识别 + 定向测试与 `pnpm changelog` 通过）。
  - **条件触发未命中**：`glob` 跨 major ReDoS（5 / 3，剩余两链上游未支持 ≥ 14.0.2）、CI 运行器 `ubuntu-26.04` 检测（3 / 2）、dev 形态 hydration 守护（3 / 2）、文档站示例外链守卫漏判面（2 / 1）、`xl` 断点与宽屏布局规则（3 / 1，未裁定）。
  - **维持延后**：单 Demo 抽屉预览（3 / 1）、文档站多版本托管（2 / 1）、ui-validator 资产 follow-up（2 / 1）、Tailwind preset（2 / 1）、Storybook（2 / 1）。
- **§1.8 下游协同（2 条）**：momei 页面级反馈（3 / 2，等待外部输入）；三家下游 `1.5.0` 回收（4 / 2，见 §2.1）。
- **§1.9 图标（1 条）**：I5 运行时 `@iconify/vue` peer（2 / 1，条件触发未命中）。
- **§1.2 / §1.3 / §1.7 / §1.10 / §1.11**：0 条在册。

### 2.3 本轮新提名（尚在候选池外）

| 编号 | 候选 | 重要 / 紧急 | 落点 |
|:---|:---|:-:|:---|
| **N1** | 下游兼容检查对刚发布版本的时窗适配（`.npmrc` `minimumReleaseAge` 的环境变量覆盖取证） | 3 / 2 | 若不入阶段 → 登记 `backlog.md` §1.6；**评分依据**：重要 3 = 复验工具面缺口、有既有 workflow 可改且失败已实际发生；紧急 2 = 当前可用手动 dispatch / 延后复验绕过，无硬时点 |
| **N2** | `Collapsible`（Reka `CollapsibleRoot` 封装；单面板折叠，避免为一段可折叠区域引入 `Accordion` 结构） | 3 / 2 | 若不入阶段 → 登记 `backlog.md` §1.11；**依据**：库间对齐 + momei `ai-quota-policies-editor.vue` 已有同类用例；下游实测仍宽泛，属快速开发期方向 |
| **N3** | `DatePicker` `monthRange` / `yearRange`（Reka `MonthRangePicker` / `YearRangePicker`；additive，补齐 `month` / `year` 只有单值、`range` 只有日粒度的缺口） | 3 / 2 | 若不入阶段 → 登记 `backlog.md` §1.11；**依据**：既有组件的形态空白 + primitive 现成 |
| **N4** | `Combobox`（Reka `ComboboxRoot`；与 `AutoComplete` / `Select` 的能力边界须先评估再实现） | 2 / 1 | 若不入阶段 → 登记 `backlog.md` §1.11；**当前判断**：能力可能与 `AutoComplete` 重叠，**不推荐本轮纳入**，只登记候选 |

### 2.4 候选覆盖声明

- **在册候选合计 28 条（数据行，扣除表头）**：§1.1 = 1；§1.4 = 4；§1.5 = 5；§1.6 = 15；§1.8 = 2；§1.9 = 1；§1.2 / §1.3 / §1.7 / §1.10 / §1.11 = 0（§1.11 只有说明性 bullet，无候选表）。
- **本轮新提名 4 条**（N1 ~ N4），其中 N1 与既有「下游 `1.5.0` 回收」同主线不重复计条目、N4 明确不推荐本轮纳入。
- **逐条均有落点**：**§2.1 收录 3 条在册候选**（另含新增提名 N1，不在 28 条内，已在 §2.1 单列）；**§2.2 对 28 条全部给出落点**（其中 3 条以「本轮候选」回链 §2.1，其余 **25** 条逐条落点）；N2 ~ N4 见 §2.3；无静默豁免。
- **§3「已评估、不纳入」**为 **9 条数据行**，不属候选池，未计入上述 28 条。

## 3. 主线草案（唯一映射口径）

> 候选 → 主线的映射只在本节定义；其余节只引用本节，不再重复列举候选。

### 方案 A（质量门禁与回归收口，4 主线 / 9 条）

- **M1 PR 门禁纳入交互 E2E**（2 条）：按 spec 族与时长统计划面（浮层 / 表单 / 数据展示 / 布局），产出 job 矩阵与预算 → 接线并做一次故意失败的负向对照，恢复后留痕；同步裁定周回归 `continue-on-error` 的语义（保持非阻断但失败可见 / 转阻断条件）。
- **M2 Phase 46 新组件移动 / 平板档 E2E**（2 条）：`Editable` / `TagGroup` / `TreeVirtualizer` / `Picker` / `Sticky` 的触屏语义（拖拽、惯性、长按）在 `mobile` / `tablet` 档取证 → 跨档矩阵与周回归时长复核（60 分钟上限）。
- **M3 可选 peer 结构改进**（3 条）：按 D2 落地内核注入 / 注册入口（additive）→ chart 与 editor 两族各自改造与消费方 fixture 回归 → 文档（安装语义、未安装降级）。
- **M4 下游 `1.5.0` 复验与回收**（2 条）：N1 时窗取证与覆盖（`minimumReleaseAge` 环境变量，不改下游）→ 三仓 `1.5.0` 升级复验 + 1.4.0 临时写法回收清单（`!important` / `white-space: normal` / `vertical-align: top` / `inert` e2e 手势）。

### 方案 B（新功能第四批，3 主线 / 6 条）

- **M1 `Collapsible`**（2 条）／**M2 `DatePicker` 月 / 年范围**（2 条）／**M3 `Combobox` 边界评估**（2 条，先评估再实现）。
- 依据是**快速开发期方向 + 库间对齐**，下游用量证据弱（N2 仅 momei 一处、N3 无实测用例）；若采用，登记前需用户确认组件集（D3）。

### 方案 C（混合：门禁收口 + 两个新功能，6 主线 / 13 条）

- **M1** 同 A 案 M1（2 条）。
- **M2** 同 A 案 M2（2 条）。
- **M3** 同 A 案 M3（3 条）。
- **M4** 同 A 案 M4（2 条）。
- **M5 `Collapsible`**（2 条）。
- **M6 `DatePicker` 月 / 年范围**（2 条）。
- **不纳入 N4 `Combobox`**（与 `AutoComplete` 边界未评估），只登记候选。
- 容量 6 / 13 在[规划规范 §6（阶段容量）](../../standards/planning.md#_6-阶段容量)区间（3–6 主线、10–15 条）内；未用到第 7–8 条，无需写拆分理由。

## 4. 推荐与非目标

- **推荐 C**：A 的四条主线全部有本仓内可验证的证据（门禁事实、Phase 46 未覆盖边界、peer 取证记录、`1.5.0` 发布与下游读数），且不依赖外部输入；两个新功能是既有组件族 / primitive 的 additive 补齐，能维持快速开发期的内容产出，不引入新概念或新依赖。
- **A 可作为精简落点**：若只想要门禁与发布收口，取 A 即可（4 / 9 低于建议区间下界，登记时按 3 条主线合并 M1 + M2 重估）。
- **B 不单独推荐**：候选依据弱于 A，且 `Combobox` 的能力边界未评估，直接实现有重复建设风险。
- **非目标（无论选哪案）**：不发布新版本（默认落定；阶段末按需再议）、不做 RTL / 国际化二期、不做真机验收（无设备）、不做 `xl` 断点、不做 DataTable 虚拟滚动、不做 Form 规则引擎、不做破坏性 API、不引入 Tailwind / UnoCSS、不自动发布、不改下游仓库代码（下游回收只出清单与复验，写法改动由各下游自行执行）。

## 5. 待用户裁定

- **D1 主线方向**：C（推荐，A + 两个新功能）/ A（质量门禁与回归收口）/ B（新功能第四批）/ A 的精简版（只取 M1 + M3）。
- **D2 可选 peer 修法**：C 内核注入 + 运行期兜底（推荐，唯一同时满足「未安装不阻断构建」与「已安装可用」）/ A 维持运行期说明符（实测已安装时浏览器端不可用，需同时改文档口径）/ B 子路径入口（可用但是从包根移除 3 个内核组件，属破坏性变更，须等 `1.6.0`）/ 本轮不做、维持现状。
- **D3 新功能集（若取 B 或 C）**：`Collapsible` + `DatePicker` 月 / 年范围（推荐）/ 再加 `Combobox`（先评估）/ 只取 `Collapsible` / 只取 `DatePicker` 月 / 年范围 / 不取新功能。
- **D4 PR 门禁范围（M1）**：只纳入交互族 spec（浮层 / 表单 / 数据展示，推荐，可控时长）/ 全量 desktop 档 / 仍不纳入 PR、只把周回归 E2E 转阻断。
- **D5 发布（默认落定，非裁定项）**：本阶段默认**不发布**；阶段末按交付内容与用户意向再议（1.5.x patch 或 1.6.0）。

## 6. Review Gate

- **R1（`standard`，2026-11-29）**：**Reject** —— 2 blocker（`recurring.md` 第 50 轮 `useLabelAttrs` 读数与命令复算不符且归因漏算第 49 轮修复；本记录 §2.4 覆盖声明把新增提名 N1 算进在册 28 条，`28 − 4` 与 §2.2 实际枚举矛盾）/ 3 warning（§2 判定列出现 `M1` 与「C 案」歧义；`continue-on-error` 取证少报 1 处；缺「跳过浏览器验证」声明）/ 3 suggest（测试未覆盖 `$attrs` 其余面；「§6 区间」自指；N1 评分缺依据）。
- **R2（`quick`，2026-11-29）**：**Pass** —— 2 个 blocker 全部闭合（读数 22 / 修复前 21，归因 +3；覆盖声明改为 3 + 25 + N1 出池 = 28）；5 项 warning / suggest 已同批修复（判定列改「见 §3」与「D2-C」；取证改为 3 处命中并排除 `pnpm audit`；`picker.test.ts` 增加 `data-testid` 透传断言；容量改指规划规范 §6 并带锚点；N1 补评分依据）；RG-W03（§6 回填）在本段闭合。R1 的 warning / suggest 均无新增。
- **UI 验证口径**：本轮 `picker` 修复为**属性级改动**（根节点 `aria-label` 接线），无视觉与布局影响，按 `AGENTS.md` §7 显式跳过 `@ui-validator` 浏览器验证；由单测断言 `aria-label` 优先级与 `data-testid` 透传落点。
- **用时实测**：R1 / R2 发起前未记录宿主时间戳，**用时未实测**（过程偏差，按 [AI 协作规范 §3.3](../../standards/ai-collaboration.md) 应实测并回填，此处不写推测值）；两轮审计范围分别限于上表列出的核验点。
- **归档**：本条为提名期评估记录，未登记阶段、未分配编号；D1–D4 由用户裁定后另开登记批次。

## 7. 候选证据复核记录（2026-11-29）

- **外部输入**：`gh issue list --state open` → 0；`gh pr list --state open` → 0；`gh api …/dependabot/alerts?state=open` → 空数组；`gh api …/code-scanning/alerts?state=open` → 空数组。
- **发布态**：`npm view caomei-ui version` → `1.5.0`；release run `46224427115` success（见归档批次 §6）。
- **下游版本**：`gh api repos/CaoMeiYouRen/{caomei-auth,momei,dependfix}/contents/package.json` 读取 `caomei-ui` 字段 → `1.4.0` / `^1.4.0` / `1.4.0`。
- **门禁事实**：`rg -n "test:e2e|test:visual|geometry" .github/workflows/test.yml` → 仅 visual + geometry；`rg -n -B 1 "continue-on-error" .github/workflows/regression-weekly.yml` → **3 处命中**：1 处为 `pnpm audit`（非 E2E 面，排除）、2 处为 `test:e2e` 与 `test:e2e:gallery`（E2E 作业，非阻断）。
- **E2E 规模**：`ls test/e2e/*.e2e.ts | wc -l` → **81** 个 spec（`ls test/e2e | wc -l` = 83 含 `fixtures` / `helpers` 两个目录）；`playwright.config.ts` 含 `mobile` / `tablet` / `desktop` 三档与 6 条定向视口。
- **候选计数**：`backlog.md` 各小节**数据行**逐节计数（扣除表头）：§1.1 = 1 / §1.4 = 4 / §1.5 = 5 / §1.6 = 15 / §1.8 = 2 / §1.9 = 1，合计 **28**；§3 为 **9** 条数据行。
- **周期任务**：Phase 46 收口与 `1.5.0` 发布前两次义务当轮均未执行，第 50 轮于本批按同一门槛逾期补测并留痕（见 [`recurring.md`](../../plan/recurring.md) §3）。
- **新功能依据**：`gh search code "collapsible" --owner CaoMeiYouRen` → momei `components/admin/settings/ai-quota-policies-editor.vue`；`Combobox` 在本仓生态内只有测试选择器同名命中，无组件用法；`reka-ui` 2.11.0 导出含 `Collapsible*` / `MonthRangePicker*` / `YearRangePicker*`（本地 `node_modules/reka-ui/dist/index.d.ts`）。
