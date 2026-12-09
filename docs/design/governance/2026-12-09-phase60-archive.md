# Phase 60 归档批次（2026-12-09）

- 授权：用户 2026-12-09 指令「`1.7.0` 在 2026-12-12 前不发布，所以 M1 应该先搁置。当前阶段可以归档」。
- 阶段：`1.7.0` 发布收口、移动端补测与组件库横向对比（2026-12-09 登记，同日归档）。
- 范围：5 条主线 / 12 条原子条目（构成对账 5 + 2 + 2 + 2 + 1 = 12）；**交付 7 / 12**，M1 发布收口 5 条整体搁置并转 Backlog。`latest` 维持 `1.6.0`，本阶段不发布。

## 1. 交付内容与提交

| 条目 | 交付 | 提交 | Review Gate |
| :--- | :--- | :--- | :--- |
| M2-1 移动端多尺寸补测 | 9 移动组件 + 5 桌面优先页 × 360 / 375 / 414 / 1024 共 56 次检查，溢出 0 / 裁切 0；矩阵脚本补多视口、参数校验与 sr-only 收紧 + 10 例单测 | `b77545ac` | R1 Pass → R2 Pass → R3 Pass |
| M2-2 偏差修复与矩阵回填 | 必修 0；中英各加「多尺寸补测读数」节，主矩阵 6 行并入四档结论 | `a2af9e3d` | R1 Reject → R2 Pass |
| M3-1 `FileUpload` 单行变体评估 | 结论 = 留下游（值语义 / 状态机 / 布局三层差异），重新评估条件写入两处载体 | `d9a07189` | R1 Reject → R2 Pass |
| M3-2 治理小项回写 | 默认文件面注记入规划规范；选中态采样锚点去 `svg` 耦合（负向对照仍失败）；补扩面交付记录；beta 插件复核 | `6b3d902e` | R1 Reject → R2 Pass |
| M4-1 组件库细节处理对比矩阵 | 五库钉版本 + 10 维逐格取证状态；未取证面逐库枚举（35 / 50 格）；规范 §9 补必查项 | `78eac60c` | R1 ~ R3 Reject → R4 Pass |
| M4-2 差异清单与行动分流 | D1 必修登记（3 / 2 → 延后）、D2 / D3 触发式延后、D4 ~ D7 不采纳（含复查条件）、D8 ~ D10 仅本仓侧无需行动 | `75815628` | R1 Reject → R2 Pass → R3 Reject → R4 ~ R6 Reject → R7 Pass |
| M5-1 阶段收口与归档 | todo / roadmap / 归档载体 / 治理索引 / `.session` 同步；M1 搁置登记 Backlog | 本归档批次提交 | R1 Reject → R2 Reject → R3 Reject → R4 Reject → R5 Pass（归档批次） |

- **M1 搁置**：M1-1 发版前审计复核、M1-2 门禁与版本面预检、M1-3 发布执行、M1-4 发布后校验、M1-5 下游三仓只读复验 —— 未开始、无提交、无 Review Gate；整体登记 Backlog §1.6（触发条件 = 窗口到期 ≥ 2026-12-12 且用户裁定发布）。

## 2. 质量门

- `pnpm lint:check` / `npx vue-tsc --noEmit` 全绿。
- 定向单测：mobile-matrix、image、icons / locale、8 个样式改动组件、capture（命令 + 全绿，不复述计数）。
- `capture:styles` 0 差异；`test:visual` 全绿；文档站 E2E（预览尺寸 / 缩放 / 空白区关闭 / 1:1 上限）全绿。
- `docs:check` / `governance:check`（stage-counts、archive-index、archive-sections、archive-rg-counts、governance-records、planning-numbers、locale-keys / ledger 等）全绿。
- 未跑全量 `pnpm verify` 与全量 E2E（本阶段改动为文档、审计脚本、测试装置与组件样式；已在各条目 Report 中声明跳过项）。

## 3. Review Gate 结论

- 逐条结论见 §1 表与各治理记录 §Review Gate；共性 Reject 根因四类：取证台账与摘要不一致、未取证格进入结论、文档与实现口径分叉、规划表格结构错位。
- 修复载体：mobile-matrix 单测与正负向对照、`host-prose-typography` / `docs-prose-typography` / `docs-image-preview-zoom` 常驻 E2E、`capture` 负向对照、规划规范 §9 必查项。

## 3.1 本批次 Review Gate

- R1（`standard`）：**Reject**。blocker 5（Backlog 行 6 列 / M5-1 预写 Gate 结论 / 第 65 轮无记录 / M4-2 轮次枚举不一致 / 推送态与 CI 失实）；warning 4（`todo.md` 残留交付摘要、归档索引文件表缺 phase-60、M2 结论缺权威载体、质量门复述计数）。
- R2（delta 复审，`standard`）：**Reject**。blocker 1（归档块 `../../../plan/recurring.md` 链接越界，`docs:check:links` exit 1）；warning 1（M5-1 的 RG 指针指向 §4，应为 §3.1）。修复后进入 R3。
- R3（delta 复审，`quick`）：**Reject**。blocker 1（§1 表 M5-1 行写「R2 待审」与 §3.1 的「R2 Reject」方向相反，属同类复发）；R2 blocker / warning / suggest 均确认关闭。修复后于新增预算下进入 R4。
- R4（新增预算，`quick`）：**Reject**。blocker 1（§1 表 M5-1 仍写「R3 待审」而 §3.1 已记 R3 Reject，形态复发）；要求把该缺陷转为机检载体。修复：新增 `check:archive-round-chains`（§1 轮次链 ↔ §3.x 逐轮结论 + 「待审」位置），附单测与真实记录负向验证（构造 pre-R4 形态 → exit 1，3 条问题：方向相反 / 轮次缺失 / 待审错位）。
- R5（**新增预算**：R4 后仅剩一处链方向修正，复发点已转机检守卫，理由见 §3.5；`standard`）：**Pass**。链与 §3.1 一致，守卫接入 `governance:check`，单测与负向验证通过。

## 3.2 长期任务

- 第 65 轮（2026-12-09，Phase 60 收口门槛复核）：待执行批次 0 项；条件触发 1 项维持；已判定不纳入 5 项维持。记录见 [长期任务 §3](../../plan/recurring.md)。

## 4. 未覆盖边界

- M1 发布面未执行，不对 `1.7.0` 的发布链、版本句、下游兼容作任何结论。
- 跨库对比矩阵未覆盖功能数量 / API 兼容 / 性能 / 包体；35 格未取证已在矩阵逐库枚举。
- 真机验收、触屏手势、200% 缩放等仍按 Backlog 等待条件。

## 5. 遗留与后续候选

- `1.7.0` 发布收口（M1 五项）→ Backlog §1.6。
- 焦点环语义 token（D1）→ Backlog §1.6（3 / 2 → 延后）；桌面紧凑密度轴（D2）、异步态 `aria-busy` 统一（D3）→ 触发式延后。
- 已在本批次补齐：M2 / M3 / M4 治理记录的 §Review Gate 段。
- 文档表格列数一致性机检 → 后续治理批次（已登记 Backlog §1.6）。

## 6. 载体同步

- `docs/plan/todo.md`：改为「当前无进行中阶段」+ Backlog 指针。
- `docs/plan/roadmap.md`：§1 当前态句、Phase 60 阶段行、§5 归档索引与压缩日志同步。
- `docs/plan/archive/todo-archive-phases-60.md`：Phase 60 完整块（6 项必填）。
- `docs/plan/todo-archive.md`：索引表补 Phase 60 行。
- `docs/plan/archive/index.md`：迁出日志补 2026-12-09 Phase 60 归档批次。
- `docs/plan/backlog.md`：新增 `1.7.0` 发布收口（M1 搁置）行。
- `.session/current-task.yaml` / `runtime-state.json`：切换为无进行中阶段。
