# Phase 48 登记批次：门禁红点清理、Combobox 与可选 peer 构建链补证

> 时间：2026-11-30
> 触发：用户就[第三十三轮范围评估](./2026-11-30-next-stage-scope-evaluation-33.md) §5 裁定 **D1 = C（混合案）**、**D2 = 全部 4 条门禁红点**、**D3 = 本阶段不发布**、**D4 = 直接实现 `Combobox`**、**D5 = 未进入阶段的新提名登记 Backlog**。
> 性质：**阶段登记批次**。阶段范围与验收口径以本记录 §1 / §2 为唯一载体；`todo.md` 只保留编号 / 主线 / 条目 / 状态，不复制四要素。

## 1. 范围与授权

- **阶段**：Phase 48（编号 = 已有最大 47 + 1）。
- **取向**：先清理 Phase 47 归档时登记的 4 个门禁红点，再直接实现 `Combobox`，并补可选 peer 的 webpack / esbuild-only 构建链取证；**本阶段不发布**（D3）。
- **3 条主线 / 7 条原子条目**（构成对账 4 + 2 + 1 = 7）：
  - M1 门禁既有红点清理（4）
  - M2 `Combobox` 直接实现（2）
  - M3 可选 peer 构建链补证（1）
- **容量说明**：C 案原含「发布前核验 + `1.6.0` 发布」3 条，D3 裁定本阶段不发布后移除，实际构成 **3 / 7**，低于[规划规范 §6](../../standards/planning.md#_6-阶段容量)的建议条目下界（10）。**不凑数**：剩余在册候选均无足够证据或触发条件未命中，按门槛纪律不纳入；发布推迟到后续窗口并由用户另行授权。
- **D2 的范围**：4 条红点全部纳入（`hit-target` RadioButton / `responsive` 极矮视口 / `capture:styles` radio 漂移 / 画廊 Popconfirm 断言）。
- **D4 的形态**：`Combobox` 直接实现；仍须在实现记录中写清与 `AutoComplete` / `Select` 的能力边界，避免重复建设。
- **D5 的落点**：N1–N4 已进入 M1，不再登记 Backlog；**N5（webpack / esbuild-only 补证）** 已进入 M3，不重复登记；本轮没有需要落入 Backlog 的新提名（若后续发现未入阶段项再单独登记）。

## 2. 原子条目

| 条目 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- |
| **M1-1** `hit-target` RadioButton 命中区 | 先定位「视觉盒 68×20 超过 18px」的根因（是否应缩小视觉盒 / 调整探针口径 / 二者之一）；修复后 `hit-target.e2e.ts` 三档通过，并有负向对照证明探针仍能拦住 20px 普通按钮 | `src/components/radio-group/*`、`test/e2e/hit-target.e2e.ts`、`test/e2e/helpers/hit-target.ts`（如需）、治理记录 | — |
| **M1-2** `responsive` 极矮视口面板边界 | 明确 269px 等值边界的预期：面板高 < 内容高才触发可用高上限；修正断言或面板最小高度，使极矮视口用例在 mobile 档通过且保留判别力 | `test/e2e/responsive.e2e.ts`、相关组件样式 / 记录 | — |
| **M1-3** `capture:styles` radio 高度漂移 | 确认 `hit-form.radio | height` 18 → 20 的来源（基线冻结时点 / 后续未重冻结）；按「基线错误则重冻结、源码回归则修复」二选一并留证 | `test/capture/baseline.json`、`src/components/radio-group/*`、治理记录 | — |
| **M1-4** 画廊 Popconfirm 根类名断言 | 让画廊装置与 Popconfirm 的 portal 形态一致：要么登记为「打开态才在 stage 内」的例外并改断言，要么调整示例；中英画廊用例通过 | `test/e2e/gallery.e2e.ts`、`docs/examples/popconfirm/*`、治理记录 | — |
| **M2-1** `Combobox` 实现与测试 | 封装 Reka `ComboboxRoot`（可搜索、键盘、空态、禁用、受控）；与 `AutoComplete` / `Select` 的能力边界写入组件页；单测 ≥ 10 例 | `src/components/combobox/*`、导出 / resolver / Nuxt 登记、a11y 夹具 | — |
| **M2-2** `Combobox` 文档与 E2E | 中英组件页 + 双语示例（≥ 4）+ 侧栏 / 总览 / 组件设计 §5 / 画廊登记 + `combobox.e2e.ts`（≥ 4 例） | 中英组件页、示例、登记面、a11y 夹具 | M2-1 |
| **M3-1** 可选 peer 构建链补证 | 用 webpack 与 esbuild-only 最小消费方复验 `kernel` 注入 + 运行期说明符两条路径；出结论（可用 / 不可用 + 替代方案），必要时补 `check:optional-peer` 覆盖 | `scripts/release/check-optional-peer-consumer.mjs`（如需）、治理记录 | — |

## 3. 非目标

- **不发布**（D3；发布窗口 2026-12-05/06 与后续授权另行处理）。
- 不做 RTL / 国际化二期、真机验收、`xl` 断点、DataTable 虚拟滚动、Form rules。
- 不做破坏性 API、不引入 Tailwind / UnoCSS、不自动发布、不修改下游仓库。
- 不把 `Combobox` 实现成 `AutoComplete` 的重复能力；边界不清时先停下来补评估，不硬做。

## 4. 容量与拆分判断

- 3 条主线 / 7 条原子条目，主线数在 §6 区间（3–6）内；条目数低于建议下界（10–15），原因见 §1：D3 移除发布主线后不凑数。
- 单条最大预估：M2-1（Combobox 实现 + 测试 + 导出 / 登记）与 M2-2（文档 / 示例 / 登记面 / E2E）控制在 10–14 文件 / 800 行以内；超阈值时按「实现 / 文档 / 登记面」拆分并补登记。
- 阶段内如发现 M1 红点根因跨 2 个以上组件或需要改公共探针，按 §5 粒度拆为新条目，不在原条目内扩容。

## 5. 载体同步

| 载体 | 动作 |
| :--- | :--- |
| `docs/plan/todo.md` | 切到 Phase 48：3 行进度表（全部 `未开始`）+ `## Phase 48 原子条目` 7 行 |
| `docs/plan/roadmap.md` | §1 当前态改为 Phase 48 进行中；阶段表新增 Phase 48 行 |
| `docs/plan/backlog.md` | 移出 §1.11 的 `Combobox`（已登记 M2）；N1–N5 均已进入阶段（N1–N4 = M1，N5 = M3），无新增候选；候选池复算 **25** 条（26 − 1） |
| `docs/design/governance/index.md` | 登记本记录一行 |
| `.session/` | 阶段态同步（`current_phase` / `plan_state` / `next_steps`） |

## 6. Review Gate

- **R1（`standard`，2026-11-30）**：**Pass** —— 0 blocker；2 warning（D5 的「全部登记」与 N1–N5 实际全部进入阶段的口径需在记录中写明「无需入池」；M1 红点根因未定位，条目验收须先归因再修）+ 2 suggest（Combobox 边界写入实现记录；M3 结论允许「不可用」）。
- **修复后验证**：`check:stage-counts` / `check:stage-progress` / `check:planning-numbers` / `docs:check` / `governance:check` 均 exit 0。
- **UI 验证**：本批零 `src/**` / 零 `test/**`，无 UI 影响，跳过 `@ui-validator`。
