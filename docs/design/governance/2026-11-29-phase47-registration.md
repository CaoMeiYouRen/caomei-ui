# Phase 47 登记批次：门禁收口、可选 peer 内核注入与两个新功能

> 时间：2026-11-29
> 触发：用户就[第三十二轮范围评估](./2026-11-29-next-stage-scope-evaluation-32.md) §5 裁定 **D1 = C（混合案）**、**D2 = D2-C（内核注入）**、**D3 = `Collapsible` + `DatePicker` 月 / 年范围**、**D4 = PR 门禁只纳入交互族 spec**；D5 默认落定（本阶段不发布）。
> 性质：**阶段登记批次**。阶段范围与验收口径以本记录 §1 / §2 为唯一载体；`todo.md` 只保留编号 / 主线 / 条目 / 状态，不复制四要素。

## 1. 范围与授权

- **阶段**：Phase 47（编号 = 已有最大 46 + 1）。
- **取向**：门禁与回归收口优先，随后补两个 additive 新功能；不发布。
- **6 条主线 / 13 条原子条目**（构成对账 2 + 2 + 3 + 2 + 2 + 2 = 13）：
  - M1 PR 门禁纳入交互 E2E（2）
  - M2 Phase 46 新组件移动 / 平板档 E2E（2）
  - M3 可选 peer 结构改进：内核注入（3）
  - M4 下游 `1.5.0` 复验与回收（2）
  - M5 `Collapsible`（2）
  - M6 `DatePicker` 月 / 年范围（2）
- **候选来源与评分**（[规划规范 §3.1](../../standards/planning.md#_3-1-优先级双轴评估与排期-2026-11-25-用户裁定)）：
  - 交互 E2E 纳入 PR 门禁：**4 / 2**（原登记 3 / 2；因「无替代门禁 + 已观测漏检」上调，理由见评估 §2.1）。
  - 可选 peer 结构改进：3 / 2。
  - 三家下游 `1.5.0` 适配回收：4 / 2（触发条件已于 `1.5.0` 发布时命中）。
  - 下游兼容时窗适配（N1）：3 / 2。
  - `Collapsible`（N2）：3 / 2；`DatePicker` 月 / 年范围（N3）：3 / 2 —— 依据为快速开发期方向 + 库间对齐 + primitive 现成，非下游实测用量；**未按 §3.1 的「用户明确指定的当前阶段方向」记 4 / 2**，因本阶段主取向为门禁收口、这两个组件是用户在本轮候选中选定的补充项。
- **未纳入**：`Combobox`（N4，与 `AutoComplete` 能力边界未评估）转入 Backlog §1.11 候选。

## 2. 原子条目

| 条目 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- |
| **M1-1** 门禁划面与时长预算 | 把全部 `*.e2e.ts`（当前 81 个，复算 `ls test/e2e/*.e2e.ts | wc -l`）按交互族归类（浮层 / 表单 / 数据展示 / 布局），产出 PR 门禁 job 矩阵与单次时长预算；至少 1 族在 `desktop` 档实测时长并落盘 | 新增治理记录；无 `src/**` 改动 | — |
| **M1-2** 接线与负向对照 | 按 D4 只把交互族 spec 接入 PR 门禁；做一次**故意失败**的负向对照（失败日志留痕）后恢复全绿；周回归 `test:e2e` 的 `continue-on-error` 语义写明（保持非阻断但失败可见 / 转阻断条件） | `.github/workflows/test.yml`（或新增 `e2e-pr.yml`）、`playwright.config.ts`（如需分 project）、治理记录 | M1-1 |
| **M2-1** 新组件触屏语义用例 | `Editable` / `TagGroup` / `TreeVirtualizer` / `Picker` / `Sticky` 在 `mobile` + `tablet` 档各有至少 1 条触屏语义用例（拖拽 / 惯性 / 长按 / 滚动吸顶）并通过 | `test/e2e/{editable,tag-group,tree-virtualizer,picker,sticky}.e2e.ts` 与夹具 | M1-1（族划分） |
| **M2-2** 跨档矩阵与时长复核 | 周回归 E2E 时长读数与 60 分钟上限对比；新增用例不导致超时；若逼近上限给出分流方案 | `.github/workflows/regression-weekly.yml`、治理记录 | M2-1 |
| **M3-1** 内核注入契约与三路径取证 | 定稿 additive 的 kernel / 注册入口 API（命名 / 类型 / 未安装时的错误文案含安装命令）；消费方 fixture 三路径（未安装 + 未使用 / 未安装 + 使用 / 已安装 + 使用）在**构建**与**浏览器运行**两段取证 | `src/components/_shared/*`（加载器）、消费方 fixture 脚本、治理记录 | D2-C 裁定 |
| **M3-2** chart 族改造与文档 | `CaomeiChart` 经内核注入接入：已安装时浏览器可用（fixture 运行取证）、未安装时不阻断构建；`check:optional-peer` 断言更新；组件页中英文安装语义同步 | `src/components/chart/*`、`docs/components/chart.md`、`docs/i18n/en-US/components/chart.md`、`test/contracts/*` | M3-1 |
| **M3-3** editor 族改造与文档 | 同 M3-2，覆盖 `CaomeiRichTextEditor` | `src/components/rich-text-editor/*`、中英组件页、`test/contracts/*` | M3-1 |
| **M4-1** 下游兼容时窗适配 | 取证下游 `.npmrc` 的 `minimumReleaseAge` 能否由**本仓 workflow** 的环境变量覆盖（不改下游）；可行则接入并按 run 取证，不可行则出书面结论与替代方案 | `.github/workflows/downstream-compat.yml`、发布指南 §10（中英）、治理记录 | — |
| **M4-2** 三仓 `1.5.0` 复验与回收清单 | 三仓复验读数（success / 未覆盖 + 原因）；1.4.0 临时写法回收清单（路径 + 建议改法，交各下游执行）；**不修改下游仓库** | 治理记录、发布指南 §10.1（中英） | M4-1 |
| **M5-1** `Collapsible` 实现与测试 | 封装 Reka `CollapsibleRoot` / `Trigger` / `Content`；`v-model:open` 受控、`disabled`、卸载语义；根 label 契约（`useLabelAttrs`）；单测 ≥ 8 例 | `src/components/collapsible/*`、导出与 resolver / Nuxt 登记 | — |
| **M5-2** `Collapsible` 文档与 E2E | 中英组件页 + 双语示例（≥ 4）+ 5 个登记面（侧栏 / 总览 / 组件设计 §5 / locale 台账 / 画廊）+ `collapsible.e2e.ts`（≥ 4 例）+ a11y 夹具 | `docs/components/collapsible.md`、`docs/i18n/en-US/components/collapsible.md`、示例、登记面、a11y 夹具（随 M5-1 / M5-2 落地） | M5-1 |
| **M6-1** `DatePicker` 月 / 年范围实现与测试 | `selectionMode` 增加月 / 年范围（形态在实现前定稿：并入 `selectionMode` 或独立 prop）；模型为 `[Date, Date]` 且按粒度归一化；时间部分忽略并给开发期告警；单测覆盖归一化 / 边界 / 清除 | `src/components/date-picker/*`、`types.ts` | — |
| **M6-2** `DatePicker` 月 / 年范围文档与 E2E | 中英组件页模式表与示例（≥ 2）、登记面、`date-picker-range.e2e.ts` 扩展用例 | 中英组件页、示例、`test/e2e/date-picker-range.e2e.ts` | M6-1 |

## 3. 非目标

- 不发布新版本（D5 默认落定；阶段末按需再议）。
- 不纳入 `Combobox`（N4），只登记 Backlog 候选。
- 不做 RTL / 国际化二期、真机验收、`xl` 断点、DataTable 虚拟滚动、Form 规则引擎。
- **不做破坏性 API 变更**：可选 peer 采用内核注入（D2-C），不采用「子路径入口」形态，不从包根移除任何组件。
- 不引入 Tailwind / UnoCSS、不自动发布。
- 不修改下游仓库代码：下游回收只出清单与复验，写法改动由各下游自行执行。
- 不新增运行时依赖（`Collapsible` 与月 / 年范围均由既有 `reka-ui` 提供）。

## 4. 容量与拆分判断

- 6 条主线 / 13 条原子条目，处于[规划规范 §6（阶段容量）](../../standards/planning.md#_6-阶段容量)的建议区间（3–6 主线 / 10–15 条）；未用到第 7–8 条，无需写「为何不拆阶段」。
- 单条最大预估：M1-2（workflow + 负向对照）与 M3-2 / M3-3（各含组件 + 文档 + 契约测试）控制在 10 文件 / 800 行以内；超阈值时按「实现 / 文档 / 登记面」拆分并补登记。

## 5. 载体同步

| 载体 | 动作 |
| :--- | :--- |
| `docs/plan/todo.md` | 切到 Phase 47：6 行进度表（全部 `未开始`）+ `## Phase 47 原子条目` 13 行 |
| `docs/plan/roadmap.md` | §1 当前态句改为进行中 Phase 47；阶段表新增 Phase 47 行 |
| `docs/plan/backlog.md` | 移出 3 行（§1.6 交互 E2E、§1.6 可选 peer、§1.8 三家下游回收）；§1.11 新增 `Combobox` 候选行。**候选池复算**：28 − 3 + 1 = 26（§1.1 1 / §1.4 4 / §1.5 5 / §1.6 13 / §1.8 1 / §1.9 1 / §1.11 1） |
| `docs/design/governance/index.md` | 登记本记录一行 |
| `.session/` | 阶段态同批同步（`current_phase` / `plan_state` / `next_steps`） |
| 同批修正 | [第三十二轮评估](./2026-11-29-next-stage-scope-evaluation-32.md)：2 处 `#_6-阶段容量` 锚点与 1 处站点范围外链接（`AGENTS.md`）修正；E2E spec 计数按 `*.e2e.ts` 更正为 81 |

## 6. Review Gate

- **R1（`standard`，2026-11-29）**：**Pass** —— 0 blocker；4 warning（roadmap / 索引的 Phase 46 叙述仍指向已移出的可选 peer 候选；M1-1 的「83 个 E2E spec」应为 81；`backlog.md` §1.11 象限提示与唯一候选 `Combobox` 的 2 / 1 矛盾；`.session` 的 `delivered` 写入前置交付日志）+ 5 suggest。
- **同批修复**：两处活载体补「已随 Phase 47 转入 M3」时点标注；E2E 计数改为 `ls test/e2e/*.e2e.ts`（81）；§1.11 象限提示改为时点表述；`.session` 的 `delivered` 改为「无（Phase 47 全部待执行）」；M2 名称三处统一为「移动 / 平板档」；§5 补同批修正行与候选池复算（28 − 3 + 1 = 26）；N2 / N3 补评分口径说明；M5-2 文件面补 a11y 夹具。
- **修复后验证**：`check:stage-counts` / `check:stage-progress` / `check:planning-numbers` / `docs:check` / `lint:md:check` / `governance:check` 均 exit 0。
- **UI 验证**：本批零 `src/**` / 零 `test/**`，无 UI 影响，跳过 `@ui-validator`。
- **用时实测**：未记录宿主时间戳，用时未实测（过程偏差，不写推测值）。
