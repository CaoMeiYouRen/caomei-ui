# Phase 49 归档批次：移动端组件文档补全与交互/装置收尾

> 时间：2026-12-01
> 触发：用户 2026-12-01 指令「开始归档」；Phase 49 的 14 条原子条目全部交付、Review Gate 全部放行并通过 CI。
> 性质：**归档批次记录**。阶段范围与验收口径的唯一载体仍是 [Phase 49 登记批次](./2026-12-01-phase49-registration.md)；本记录承载归档动作、交付对账、载体同步、发布口径与归档审计。

## 1. 归档范围与动作

- **范围**：登记 **4 条主线 / 14 条原子条目**（构成对账 5 + 5 + 3 + 1 = 14），**14 条全部交付**，无移出或追加条目。
- **入窗**：Phase 49 完整归档块写入 [`todo-archive.md`](../../plan/todo-archive.md)（6 项必填：阶段名称与时间 / 交付与提交 / 质量门 / Review Gate / 未覆盖边界 / 遗留与候选）。
- **迁出**：入窗后主窗口按「最近 5 个阶段」压缩为 **Phase 45 ~ Phase 49**，最早的 **Phase 44** 迁入 [`archive/todo-archive-phases-44.md`](../../plan/archive/todo-archive-phases-44.md)（机械迁移：`../` → `../../`、同目录 `./` → `../`，正文不改写）。
- **归档索引**：`todo-archive.md` 的归档索引扩到 **Phase 0 ~ Phase 44**（补 Phase 44 行）；`archive/index.md` 补 `todo-archive-phases-44.md` 文件行与迁出时点。入窗后主窗口 `docs:check:line-count` 读数 **370 行**（warn 400 以内）。
- **阶段载体**：`todo.md` 切到「当前无进行中阶段」，阶段状态句 / 进度表 / 条目表全部移出；`roadmap.md` §1 与阶段表 Phase 49 行改为「已完成并归档」。
- **`.session` 同步**：`current-task.yaml` 与 `runtime-state.json` 同批切到「无进行中阶段」。

## 2. 交付对账

- 提交区间：`f250fd53..da885417`，共 **18 条**（15 条交付提交 = 14 条条目，M2-5 含批次 10 补漏；另 3 条规划状态同步）；归档批次提交另计。
- 已推送 `origin/master`（`da885417`）；Test run `46649767833` 全绿（含 Visual / Interactive E2E）。

| 条目 | 交付 | 提交 / 记录 |
| :--- | :--- | :--- |
| M1-1 | 文档批次 1（6 页 + 矩阵 2 行） | `45434b19` |
| M1-2 | 文档批次 2（6 页 + 矩阵 calendar 行） | `1fbacfbb` |
| M1-3 | 文档批次 3（6 页 + 矩阵 3 行 + 英文矩阵） | `d1a387db` |
| M1-4 | 文档批次 4（5 页 + data-table 更名 + 矩阵 3 行） | `5a50161f` |
| M1-5 | 文档批次 5（4 页 + dialog/drawer 更名） | `e3c05ac3` |
| M2-1 | 文档批次 6（4 页 + 2 页更名） | `3d5c7384` |
| M2-2 | 文档批次 7（6 页 + 矩阵 input-otp 行） | `93c44766` |
| M2-3 | 文档批次 8（5 页 + popover 更名） | `279ec1d7` |
| M2-4 | 文档批次 9（6 页 + 矩阵 row 行） | `657fb600` |
| M2-5 | 文档批次 10（5 页 + switch 更名 + 矩阵 2 行） | `a22517cc` |
| M2-5 补漏 | select-button 小节改写 + 矩阵第 55 行 | `d84855f0` |
| M3-1 | 文档批次 11（4 页 + tabs 更名 + 矩阵 4 行） | `401cae9e` |
| M3-2 | 文档批次 12（6 页 + 矩阵 3 行） | `2d344daa` |
| M3-3 | 指南「按组件查看适配要点」+ 矩阵反向入口 | `5326a848` |
| M4-1 | `both` 入口与末段重叠修复 + 几何门禁口径 | `a9a2e853` |
| 规划同步 | 批次 1–10 / 补漏 / 批次 11–12 与 M4-1 状态 | `e2db3ad0` / `07221783` / `da885417` |

## 3. 质量门与 CI

- `docs:check` 全链（links 778 / structure 735 / i18n-parity 109 对 / version / interpolation / example-refs / showcase / demo-external-images / line-count / i18n-old-dirs）全绿；`lint:check`（`--max-warnings 0`）、`lint:css:check`、`lint:md:check`、`typecheck`、`governance:check` 全绿。
- 定向：`pnpm test:e2e:geometry` 8/8（含新增「末段右缘 ≤ 入口左缘」与预留量断言）；`time-picker.test.ts` 20/20。
- CI run `46649767833`（head `da885417`）：Test & Build / Quality / Visual / Interactive E2E（overlay·form·data-display）/ Deploy VitePress / Security Alerts / Run TODO to Issue 全 success。
- **未执行**：全量 `pnpm verify`、全量 E2E 与周级回归（由 CI 与周级任务承担）；`pnpm release`（本阶段不发布）。

## 4. Review Gate

- 逐条 RG 工件落于 `artifacts/review-gate/`（本地留存，不入库）：M1-1 R1 Pass；M1-2 R1 Reject → R2 Pass；M1-3 R1 Pass → 收口确认 Pass；M1-4 R1 Reject → R2 Pass；M1-5 R1 Reject → R2 Pass；M2-1 R1 Reject → R2 Pass；M2-2 R1 Reject → R2 Pass；M2-3 R1 Reject → R2 Pass；M2-4 R1 Reject → R2 Pass；M2-5 R1 Reject → R2 Pass；批次 10 补漏 R1 Reject → R2 Pass；M3-1 R1 Reject → R2 Pass；M3-2 R1 Reject → R2 Pass；M3-3 R1 Reject → R2 Pass；M4-1 R1 `standard` Pass；两次规划状态同步各 R1 Pass（`07221783` 为补漏回填提交，随批次 1–10 状态同步批次一并收口，无独立工件）。
- 归档批次 RG：见 §8。

## 5. 发布口径

- **本阶段不发布**（登记即声明 D2）；归档不触发发布。
- `1.5.0` 于 **2026-11-29** 发布，最小间隔 5 天 → 最早可发布日 **2026-12-04**；一般只在**周末**决策，任何发包执行前须用户最终授权（安全更新同样须授权）。

## 6. 未覆盖边界

- **真机验收**：iOS `dvh`、触摸滚动惯性、OTP 自动填充与触摸拖拽仍无真机执行。
- **`both` 几何面**：只覆盖默认含秒档；`both` + 12h / 分钟档 / 窄屏组合未做断言（夹具无对应组合）。
- **文档覆盖集合**：矩阵 72 行以外的 21 个新组件页（`anchor` / `carousel` / `tree` 等）不在本阶段判定集合，按登记口径并入下一轮文档窗口。
- **矩阵模板口径存量**：`badge` / `radio-group` / `rating` / `password` 等行仍保留「width:100% / 默认 max-width token」模板表述，未在本阶段逐行清扫。
- **跨内核**：Firefox / Safari 的滚轮步进与面板定位未实机取证。

## 7. 遗留与后续候选

- 矩阵模板口径存量清扫 → [Backlog](../../plan/backlog.md) §1.6（触发：下一轮组件总览反向核对或再次编辑矩阵时）。
- 真机验收、跨内核取证、`xl` 断点、国际化二期 / RTL 等候选见 [Backlog](../../plan/backlog.md)。
- 发布窗口 2026-12-04 起，须用户最终授权。

## 8. 归档批次 Review Gate

- **R1（`standard`，2026-12-01）**：归档动作、交付对账、载体同步与机检面完成后复核 → **Reject**（1 blocker：`roadmap.md` Phase 49 行多一列致归档链接不可见；3 warning：迁出时点断档 / 归档记录 RG 证据超范围 / 矩阵模板存量为无活载体遗留）。
- **R2（`standard`，2026-12-01）**：B1 与 W1–W3 修复点复核 → **Reject**（新增 1 blocker：`roadmap.md` §5 深度归档清单缺 Phase 41 / 42 / 43 三条链接）；同轮确认 B1 与三项 warning 已闭合。
- **收口确认（`standard`，2026-12-01）**：补齐三条链接后复核 → **Pass**（清单与 `archive/index.md` 目标集合 SET-EQUAL；`docs:check:links` 与 `lint:md:check` 全绿）。
- 结论工件：`artifacts/review-gate/2026-12-01-phase49-archive.md`（本地留存，不入库）。
