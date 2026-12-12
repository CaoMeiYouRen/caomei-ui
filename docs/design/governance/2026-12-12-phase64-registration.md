# Phase 64 登记批次（文档前门与浮层层级专项）

- **授权**：用户 2026-12-12 指令：① 研究 `caomei-ui#123` 提案并考虑执行；② 继续完善组件能力，重点修复「弹窗上再弹窗」等所有覆盖型组件的层级问题，文档演示同类场景，测试增加对应门禁；③ 其他可能遇到的问题。同日另发布**发布授权新规**（仅窗口日 / 特别授权才考虑发版，任何 release 触发均须用户授权）。
- **阶段**：**文档前门与浮层层级专项**；编号 **Phase 64**（上一阶段 Phase 63 已归档，编号 +1）。
- **前置**：Phase 63 已归档（14 / 14）；`latest` = `1.7.0`；CI `c8cb9857` 全绿；`nextAudit` 2026-12-18；第五十轮范围评估见 [评估记录](./2026-12-12-next-stage-scope-evaluation-50.md)。
- **发布**：**本阶段不默认发布**。按[发布指南 §1](../../guide/release.md) 的强制规则：仅在发布窗口当天（或用户特别授权）且窗口未发过版时才允许提出；提前发版仅限高危及以上漏洞修复；**任何情况下触发 release 前均须用户明确授权**。

## 1. 范围

文档前门与组件页合同（issue #123）+ 浮层层级专项（嵌套模态 / 锚定浮层 / 特殊层）+ 阶段内问题处置 + 收口。**3 条主线 / 12 条原子条目**（4 + 6 + 2 = 12）。

## 2. 原子条目

| 条目 | 重要 / 紧急 | 验收口径 | 文件面 | 依赖 |
| :--- | :-: | :--- | :--- | :--- |
| M1-1 issue #123 提案研判与文档分层契约 | 3 / 2 | 研判「人类文档 / 治理文档」两平面；确认 P0 / P1 / P2 范围、导航 5 项、行数阈值、Top 20 实测缩面（`alert` / `form` 无障碍节）、门禁接入方式；给出 go / no-go 与批次拆分 | `docs/design/governance/**`、`docs/plan/**`（只读审计） | 无 |
| M1-2 文档前门 P0 实现 | 3 / 2 | README ≤140 行、首页 ≤80 行、getting-started ≤100 行、顶部导航 5 项 + 版本；安装与 Button 示例在版本历史之前；中英文同步；`docs:check` / `docs:build` 通过 | `README.md`、`docs/index.md`、`docs/guide/getting-started.md`、`docs/.vitepress/config.ts`、en 对应页 | M1-1 |
| M1-3 组件页合同 P1 | 3 / 2 | `cell-group` 补 `<ComponentApi>`；`alert` / `form` 无障碍节；组件总览「常用组件 + 选型表」；指南侧栏拆为开始 / 使用 / 开发；安装与主题 hub；Top 20 实测缺口清零或登记后续 | `docs/components/**`、`docs/guide/**`、`docs/examples/**`、en 对应页 | M1-1 |
| M1-4 文档门禁 P2 | 2 / 1 | `check:front-door` / `check:component-pages` 接入 `docs:check`；line-count 阈值收紧（README 140/180、getting-started 100/140、首页 80/120）；最多 2 个门禁；负向对照 | `scripts/docs/**`、`package.json`、`docs/standards/documentation.md` | M1-2 / M1-3 |
| M2-1 浮层审计与层级契约 | 4 / 2 | 审计全部覆盖型组件（39 个引用 z token 的文件，区分浮层 / 局部层叠 / 装饰）；定义自动层叠模型、嵌套模态、遮罩 / 焦点 / 滚动锁、锚定浮层派生、Toast / Image 例外；给出 go / no-go 与分批计划 | `docs/design/governance/**`、`src/components/**`（只读审计） | 无 |
| M2-2 层级内核与模态族 | 5 / 3 | 新增层级内核（composable / provider）；Dialog / Drawer / ConfirmDialog 自动分层、嵌套模态压暗父层、Esc / 焦点 / 滚动锁不串层；保留显式 `zIndex` 作为覆盖；补单测 | `src/_shared/**`、`src/components/{dialog,drawer,confirm-dialog}/**` | M2-1 |
| M2-3 表单类锚定浮层 | 5 / 3 | Select / MultiSelect / AutoComplete / Combobox / DatePicker / TimePicker / ColorPicker / TreeSelect / Cascader 的浮层相对触发层自动派生；单条超过 10 文件时按 A / B 批拆；补单测 | `src/components/{select,multi-select,auto-complete,combobox,date-picker,time-picker,color-picker,tree-select,cascader}/**` | M2-2 |
| M2-4 导航 / 菜单 / 提示浮层 | 4 / 2 | Popover / DropdownMenu / ContextMenu / Menubar / NavigationMenu / HoverCard / Tooltip / Tour 自动派生；单条超过 10 文件时按批拆；补单测 | `src/components/{popover,dropdown-menu,context-menu,menubar,navigation-menu,hover-card,tooltip,tour}/**` | M2-2 |
| M2-5 特殊层与文档演示 | 3 / 2 | Toast / Image 预览 / NotificationPanel 的层级口径；嵌套模态、模态内 Select / Dropdown / Tooltip、Drawer 内 Dialog、Dialog 内 Confirm 的中英演示；升级指引 | `src/components/{toast,image,notification-panel}/**`、`docs/components/**`、`docs/examples/**` | M2-2 |
| M2-6 层级回归门禁 | 4 / 2 | 嵌套场景 E2E 矩阵、层级契约测试、关键视觉基线、必要时 `capture:styles`；负向对照证明门禁判别力 | `test/e2e/**`、`test/contracts/**`、`test/visual/**` | M2-2 ~ M2-5 |
| M3-1 阶段内问题处置 | 3 / 1 | 按实际发生登记 / 分级 / 处置或转 Backlog；每项有记录与归属，不静默扩大范围 | `docs/design/governance/**`、`docs/plan/backlog.md` | 无 |
| M3-2 全量回归与收口归档 | 3 / 2 | `pnpm verify`、`capture:styles`、`test:visual`、定向 E2E、文档守卫全绿；todo / roadmap / 归档 / 治理索引 / `.session` 同步；第 69 轮长期任务复核 | `docs/plan/**`、`docs/design/governance/**`、`.session` | M1 ~ M2 |

**构成对账**：**3 条主线 / 12 条原子条目**（4 + 6 + 2 = 12）。

## 2.1 主线范围与最小验收

- **M1 文档前门**：只做前门、组件页合同与文档门禁；最小验收 = 前门行数与导航达标、`cell-group` API 补齐、Top 20 实测缺口清零或登记、`docs:check` / `docs:build` 通过。
- **M2 浮层层级**：自动层叠 + 嵌套模态 + 锚定浮层派生；最小验收 = 层级契约、内核与三类接入、文档演示、E2E / 契约 / 视觉门禁；显式 `zIndex` 保留为覆盖。
- **M3 问题与收口**：按实际发生处置，不预留未命名条目；最小验收 = 问题有归属、全量门禁通过、载体同步。
- **发布**：不作为条目；若阶段执行期间恰逢发布窗口且用户授权，按发布指南作为条件批次处理；否则 `1.8.0` 继续等待下一窗口。

## 3. 非目标

- 不默认发布 `1.8.0`；不自动触发 release。
- 不重写 105 个组件页；不做全量完整性矩阵作为阻塞项；不引入 Storybook / 多版本文档站。
- 不把内部文档移到私有目录；不删除治理记录。
- 不做 RTL / 真机验收；不新增组件 / 运行时依赖；不做破坏性 API。
- 不修改下游仓库（只读 + 升级指引）。
- 不为「其他问题」预留无边界范围；新增问题按 M3-1 登记 / 分流。

## 4. 容量与批次

- 12 条原子条目，单条 ≤10 文件 / ≤800 行；M2-3 / M2-4 若超阈值按 A / B 批拆并同步计数。
- 建议顺序：M1-1 → M1-2 → M1-3 → M1-4（按 M1-1 结论）→ M2-1 → M2-2 → M2-3 → M2-4 → M2-5 → M2-6 → M3-1 → M3-2。
- M2-1 / M1-1 若判定 no-go 或需缩面，先出结论并回报用户，不直接扩面。

## 5. 下游影响

- 文档前门为仓库文档改动，不影响运行时；中英文 parity 与链接面需同批验证。
- 浮层层级为运行时行为变化：显式 `zIndex` 保留，自动分层改变「未显式设置时的层叠」；下游升级指引需写明层级语义与回退方式。
- 下游仓库只读；`caomei-auth` 已用显式 `zIndex`，升级后可评估移除以验证自动分层。

## 6. 载体同步

- `docs/plan/todo.md`（Phase 64 进度表与 12 条原子条目）、`docs/plan/roadmap.md`（§1 当前态 + 阶段表）、`docs/plan/backlog.md`（移出文档前门与模态层级栈）、`docs/design/governance/index.md`、`.session` 同批更新。
- 发布政策已同步 `docs/guide/release.md` §1、`docs/standards/git.md` §6、`docs/plan/recurring.md` 发布节奏行。

## 7. 风险

| 风险 | 处置 |
| :--- | :--- |
| 浮层改动跨组件、回归面大 | M2-1 先出契约与分批；M2-2 内核先行；按族接入并逐批回归 |
| 自动分层改变既有 `z-index` 语义 | 保留显式 `zIndex` 覆盖；默认层叠仅对未显式设置生效；文档写清回退 |
| 文档前门链接 / i18n 面大 | 按「前门 → 组件页 → 门禁」分批，每批 `docs:check` / `docs:build` |
| 发布窗口与授权规则 | 不默认发版；窗口日 + 用户授权才考虑；提前仅高危漏洞 |
| 「其他问题」范围失控 | M3-1 逐项登记 / 分流，超范围转 Backlog |
