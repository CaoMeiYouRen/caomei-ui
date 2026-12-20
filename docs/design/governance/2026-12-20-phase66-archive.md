# Phase 66 归档批次（下游反馈收口、组件查漏与移动端巩固）

- **时间**：2026-12-20 登记，2026-12-20 完成并归档
- **授权**：用户 2026-12-19 就[第五十三轮范围评估](./2026-12-19-next-stage-scope-evaluation-53.md)裁定下一阶段方向组合 **C1 + C2 + C3 + C4（C5 不纳入）**；2026-12-20 由用户指示「推进完 Phase 66 的全部待办条目」「提交并推送，阶段蒸馏 + 归档」
- **登记**：[Phase 66 登记批次](./2026-12-20-phase66-registration.md)
- **发布**：**本阶段不发布**；`latest` 维持 `1.8.0`（2026-12-19 发布）

## 1. 交付总览

| 主线 | 原子条目 | 交付 | 提交 |
| :--- | :-: | :-: | :--- |
| M1 样式钩子覆盖契约（C1） | 3 | 3 / 3 | `8edd4f7c` |
| M2 全局浮层层级（C1） | 3 | 3 / 3 | `29a206bd` |
| M3 对照成熟组件库查漏补缺（C2） | 4 | 4 / 4 | `20493fa7` / `38fe7d2f` |
| M4 移动端体验巩固（C3） | 3 | 3 / 3 | `3ceb4792` |
| M5 下游联动机制与 1.8.0 护航收口（C4） | 2 | 2 / 2 | `9be28762` |
| **合计** | **15** | **15 / 15** | — |

- 登记提交 `917453a7`；进度回填 `decbd392`（M2）、`f83b6620`（M5）。阶段全程未 push 至本归档批次前（本地领先 `origin/master` 10 个提交）。

## 2. 逐主线交付

### M1 样式钩子覆盖契约（`8edd4f7c`）

- M1-1 取证：`caomei-auth` F1（旧选择器级负 margin 与 1.8.0 分组钩子冲突）与 `momei` F2（根声明 `--caomei-multi-select-max-width` 锁死 20rem）只读取证（见[记录](./2026-12-20-phase66-m1-style-hooks.md)）。
- M1-2：移除 `--caomei-multi-select-max-width` 根 / 触摸密度派生声明，保留组件回退链；契约单测 9 passed、旧主题负向对照失败 / 新主题通过。
- M1-3：theming §4.2 与 form / multi-select 中英文档补覆盖写法与迁移注意。

### M2 全局浮层层级（`29a206bd`）

- M2-1 取证：`caomei-auth` 自动第 2/3 层（1101 / 1201）遮蔽全局浮层（1100 / 1200）与 `dialog-layers.ts` 退役条件（见[记录](./2026-12-20-phase66-m2-overlay-layers.md)）。
- M2-2：新增 `--caomei-z-global: 2000` 预留档位，`check:overlay-z-index` 接入档位序与预留校验；记录层号单调不复用边界（层号 ≤9 内容 1801 / tour 1870 / Toast 1900；层 10 持平、第 11 次超出），Backlog 登记后续专项。
- M2-3：三层嵌套自动模态 + 全局浮层 E2E 6 passed（`嵌套 Dialog` 视觉 2 passed 未重采）。

### M3 对照成熟组件库查漏补缺（`20493fa7` + `38fe7d2f`）

- M3-1 / M3-2 / M3-4（`38fe7d2f`）：11 行 × 8 库行为矩阵（71 格未取证逐库枚举），G1 ~ G6 分级与逐行覆盖声明；M3-4 实现有下游 `momei` 深度选择器证据的 `DataTable` `tableStyle`（单测 59 passed）；`DatePicker` 禁用日期纯对齐入 Backlog。
- M3-3（`20493fa7`）：`Rating` 半星改为每星单 24×24 指针目标 + 指针 x 取 0.5 / 1，保留 10 个 step 级 `role="radio"`；间距共用反推公式；单测 17 passed、E2E 4 passed、真实 Chromium 文档页 8 组合验证（含点击 3.5 / 4 与键盘 4.5）。

### M4 移动端体验巩固（`3ceb4792`）

- M4-1：模拟 `visualViewport` 收缩 E2E 覆盖 `Input` / `Select` / `DatePicker` 面板（2 passed）；面板按布局视口定位的缺口登记 [Backlog §1.5](../../plan/backlog.md)（触发条件 = 真机反馈或页面级证据）。
- M4-2：`hit-target` + `density` + `rating` 合并 **17 passed**；P0 / P1 / P2 与 Rating 整星 / 半星 24×24 回归通过，无需改组件源码。
- M4-3：中英移动端指南补软键盘与面板边界、Rating 命中区说明（见[记录](./2026-12-20-phase66-m4-mobile.md)）。

### M5 下游联动机制与 1.8.0 护航收口（`9be28762`）

- M5-1：四家下游均已升级 `1.8.0`（`caomei-auth` `889973d7`、`momei` `2ccc11cb`、`dependfix` `97698919`、`caomei-todo` `7268cd2`）；`momei` 3 张基线失配已由下游重采；各仓适配动作与待办动作记录（见[记录](./2026-12-20-phase66-m5-downstream.md)）。
- M5-2：`verify:release` 端到端只读复核（脚本链与外置安全 / 审计 / 周回归门禁边界），Downstream Compat 工作流只读复核；发布指南 §10.1 中英补升级反馈回流五列范式。

## 3. 质量门与验证

| 门禁 | 结果 |
| :--- | :--- |
| `pnpm test`（全量） | **269 文件 / 4615 例通过** |
| `eslint` / `stylelint` / `vue-tsc --noEmit` / `lint-md` | 通过 |
| `pnpm governance:check` / `pnpm docs:check` | 通过（含 `check:stage-counts` / `check:stage-progress` / `check:archive-*` / `check:distill-archive` 等） |
| `npx playwright test test/e2e/keyboard-occlusion.e2e.ts` 等定向 E2E | keyboard-occlusion **2 passed**；hit-target + density + rating **17 passed**；rating E2E **4 passed**；嵌套 Dialog 视觉基线 light / dark **2 passed**（未重采） |
| 盘点 / 下游记录 | 盘点 11 行 × 8 库、71 格未取证；下游只读快照 4 仓 / 9 文件 / 13 处 DatePicker 检出（仅记录）；`verify:release` 未全量跑（只读复核，下一次发布 preflight 覆盖） |

> 期间发现并修复：共享夹具 `.overlay-inner-dialog` 新增可见按钮导致视觉基线 140→176px 失败，改为点击既有 `<p>` 后 2 passed；M3 期间撤回无下游证据的 DatePicker 实现并改为 DataTable `tableStyle`。

## 4. 第 71 轮长期任务门槛复核（2026-12-20，阶段收口触发）

- 代码复用：`useLabelAttrs` 23 / `labelAttrs` 17（递归 `src/components/**/*.vue` 口径）/ 模板级 `:aria-label="label"` 3 / `useFocusControl` 4 / `useAttrs()` 20；Phase 66 未新增抽取候选。
- 样式重复：`color-mix(in srgb, var(--caomei-color-text) 8%` 2 文件；`field-shell.css` 消费方 4（既有契约）；结论：待执行批次 0，条件触发维持。
- 已写入 [长期任务 §3](../../plan/recurring.md) 第 71 轮（`.vue` 口径；第 70 轮含 `.ts` / 守卫字面量为 21 / 4 的差异已注明，继承契约 / 含内联同名字段沿用第 70 轮读数未重取）。

## 5. Session Wisdom 阶段蒸馏（2026-12-20）

- `pnpm distill:wisdom --check`：活跃 7 条（含 1 条摘要行，6 条活跃条目；< 阈值 20），阶段归档触发一次检查。
- 蒸馏结论：既有活跃 6 条 + Phase 66 新增 4 条（派生钩子根声明锁死、自动模态层号不复用 / 全局档位边界、共享夹具视觉基线不可新增可见元素、假 visualViewport tracker 前提）共 **10 条**全部 `migrate` 到 [experience-archive.md](./experience-archive.md)「2026-12-20 Phase 66 归档蒸馏」段；`.session/wisdom.md` 活跃段只保留指针摘要（1 条）。
- `pnpm check:distill-archive` / `pnpm distill:wisdom --reconcile`：通过（归档段计数对账一致）。

## 6. Review Gate 汇总

- 各主线终态均 **Pass**（独立 reviewer，`code-reviewer`，`quick`）：登记批次 R1 Pass → R2 Reject（1 blocker）→ R3 Pass；M1 R1 Pass → R2 Reject（2 blocker）→ R3 Pass；M2 R1 Reject（2 blocker）→ R2 Reject（1 blocker）→ R3 Pass → R4/R5 终态 Pass；M3 R1 ~ R3 Reject（5 / 4 / 2 blocker）→ R4 Pass；M4 R1 Reject（2 blocker）→ R2 Pass → R3 终态 Pass；M5 R1 Pass → R2 / R3 终态 Pass。
- 报告：`artifacts/review-gate/2026-12-20-phase66-*-review.md`（登记 / M1 / M2 / M3 / M4 / M5）。
- 归档批次本身：独立 reviewer（`code-reviewer`，`quick`）R1 Reject（2 blocker / 1 warning / 1 suggest）→ 修正后 R2 **Pass**（0 blocker / 0 warning / 0 suggest）；报告 `artifacts/review-gate/2026-12-20-phase66-archive-review.md`。

## 7. 未覆盖边界

- 未发布 `1.9.0` / 未触发 release；`latest` 维持 `1.8.0`。
- 真机（iOS `dvh` / 键盘 / 惯性 / OTP / 拖拽）未执行，维持 Backlog 条件项。
- `Select` / `DatePicker` 面板软键盘重定位未修，仅模拟取证并登记 Backlog。
- 盘点矩阵 71 格未取证（逐库枚举，不作缺失结论）；`DatePicker` 禁用日期为纯对齐未实现。
- 未修改下游仓库；`caomei-auth` 全局浮层迁移与 `dialog-layers.ts` 退役、`momei` 移除冗余 `--caomei-multi-select-max-width: 100%` 均为下游后续动作。
- `verify:release` 未本地全量复跑（纯只读复核；下一次发布 preflight 覆盖）。

## 8. 遗留与后续候选

- 下一阶段方向与编号待用户裁定；不自行立项（C5 RTL 等维持 Backlog）。
- Backlog 条件项：真机验收、面板软键盘重定位、`DatePicker` 禁用日期、浮层自动层号回收 / 全局档位预算、`Signature` / `IndexBar` / `Calendar` 事件视图 / `SwipeNavigate` 等。
- 本轮改动待推送（归档批次提交后由本次授权推送）。

## 9. 阶段总结

- **交付**：15 / 15；5 条主线全部闭环；`latest` 维持 `1.8.0`；不发布。
- **质量门**：`pnpm test` 269 文件 / 4615 例通过；eslint / stylelint / vue-tsc / lint-md / governance:check / docs:check 通过；`npx playwright test` 定向 2 + 17 + 4 + 2 项通过。
- **Review Gate**：全部主线终态 Pass（多轮 Reject→修正后 Pass）；主要 warning 集中在记录计数、矩阵取证口径、共享夹具可见元素与入口前提。
- **长期任务**：第 71 轮已执行；待执行 0，条件触发维持。
- **Wisdom**：10 条迁移入经验归档，`check:distill-archive` 通过。
