# Phase 55 登记批次：UI 设计审计必修项

> 时间：2026-12-05
> 触发：用户就 [2026-12-05 UI 设计审计](./2026-12-05-ui-design-audit.md) 裁定——**blocker + warning 为必修项进入下一阶段规划；suggest 与观察项转 Backlog；Password clear + toggle 采用方案 A**。
> 性质：**阶段登记**。范围与验收口径的唯一载体为本记录 §1 / §2；`todo.md` 只保留编号 / 主线 / 条目 / 验收状态。
> 依据：审计结论 **Reject**（blocker 2 / warning 3 / suggest 1 / 观察项 1）；Backlog 既有候选（Button 行高、Password / DataTable 命中区、Stepper 窄屏）随本阶段登记移出候选池。

## 1. 范围决定

### 1.1 取向

- **主线**：命中区补齐（DataTable / Password）；Button 单行内容行高；文档示例可访问名；Stepper 窄屏；下游影响与收口。
- **必修来源**：审计 blocker（UI-B01 / UI-B02）与 warning（UI-W01 / UI-W02 / UI-W03）全部纳入，不延后。
- **方案 A（已裁定）**：Password 显隐按钮接入 24×24 命中区时，suffix 间距从 4px 增至 12px，使 clear 与 toggle 中心距达到 25.33px（≥24），避免两个 24px 命中区重叠。
- **不发布**：本阶段不执行 `pnpm release` / `npm publish`，`latest` 维持 `1.5.0`；发包须用户最终授权。
- **不扩面**：suggest（Combobox 图标触发按钮）与观察项（首页 `<main>` landmark）不纳入本阶段，转 Backlog。
- **不改下游仓库**：下游影响只在本仓记录并给迁移说明，不在 caomei-auth / momei / dependfix 内改代码。

### 1.2 容量

- **5 条主线 / 10 条原子条目**（3 + 3 + 2 + 1 + 1 = 10）。
- 单条 ≤10 文件 / ≤800 行；Button 行高可能涉及视觉基线重冻结，M2-3 单独计量。
- M1-3 的 E2E 修改与 M1-1 / M1-2 同文件时允许合并提交，须在提交信息写明合并理由。

### 1.3 前置

- M1-1 / M1-2 依赖项目命中区原语 `.caomei-hit-target`（已有，`--caomei-hit-target-min` 默认 24px）。
- M1-2 依赖方案 A 的间距调整；需同时验证 clear + toggle 中心距 ≥24，不能只断言单个按钮。
- M2-1 依赖 Button 内容层现为 `line-height: 1`（继承根）且 `overflow: hidden`；M2-3 依赖 M2-1 / M2-2 的实测差异。
- M3-2 依赖 M3-1 的示例修复；若守卫不可行，只登记 Backlog，不在本阶段造新装置。
- M4-1 需先复核 2026-11-24「暂不修复」裁定；本阶段按用户 2026-12-05 指令覆盖为必修。

## 2. 原子条目

### 2.0 排序留痕

| 条目 | 重要 | 紧急 | 建议 |
| :--- | :-: | :-: | :--- |
| M1-1 DataTable 命中区 | 4 | 3 | 排期 |
| M1-2 Password 命中区 + 方案 A | 4 | 3 | 排期 |
| M1-3 命中区 E2E | 4 | 3 | 排期 |
| M2-1 Button 内容行高 | 3 | 2 | 排期 |
| M2-2 Button 定向断言 | 3 | 2 | 排期 |
| M2-3 Button 视觉基线 | 3 | 2 | 排期 |
| M3-1 Password 示例 label | 3 | 3 | 排期 |
| M3-2 示例占位符守卫评估 | 2 | 2 | 延后 |
| M4-1 Stepper 窄屏 | 2 | 2 | 延后 |
| M5-1 下游影响与收口 | 3 | 3 | 排期 |

### M1 命中区补齐（3 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M1-1 | DataTable 分组 / 行展开按钮接入 `.caomei-hit-target` | 两个按钮视觉盒不变，`::after` 命中区 ≥24×24；分组按钮最近相邻目标中心距 ≥24（`geometries.json` 41px），行展开按钮 ≥24（`geometries.json` 142px）；含 selection + expansion 组合时命中区不压到选择框 | `src/components/data-table/data-table.vue` / `test/e2e/hit-target.e2e.ts` | 无 |
| M1-2 | Password 显隐按钮接入命中区 + 方案 A 间距 | 显隐按钮 `::after` ≥24×24；clearable 时 clear 与 toggle 中心距 ≥24（当前 17.33px 见 `geometries.json`；4→12px 后目标 25.33px = 17.33 + 8）；**局部覆盖机制 = Password 专属类 + `:deep(.caomei-input__suffix)` 的 `margin-inline-start`（suffix 在 clear 之后，间距须加在起始侧；`margin-inline-end` 只会让两者一起左移、中心距不变），回退 8px，不改 `.caomei-input` 全局 `gap`**；补「非 Password Input 的 gap 保持 4px」「Password 自身 gap 仍 4px」「suffix margin-inline-start 8px」回归断言；输入文字垂直居中不变；`size` 三档均验证 | `src/components/password/password.vue`（局部）；不改 `input.vue` 全局 `gap` | 方案 A 已裁定 |
| M1-3 | 命中区 E2E 扩展 | `hit-target` 覆盖 DataTable 两个按钮（含 selection + expansion 组合）与 Password clear + toggle 中心距；负向对照（未接原语的同形按钮）仍失败 | `test/e2e/hit-target.e2e.ts` | M1-1 / M1-2 |

### M2 Button 单行内容行高（3 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M2-1 | 内容层 `line-height: 1.25` + 覆盖 token | `.caomei-button__content` 默认 `line-height: var(--caomei-button-content-line-height, 1.25)`；12 / 14 / 16px 字号 `scrollHeight === clientHeight`；固定高 36px 按钮文字墨迹位置不变（`geometries.json`：按钮中心 356 / content 中心 356 / 基线 361 不变） | `src/components/button/button.vue` / `src/styles/theme.css` | 无 |
| M2-2 | 12 / 14 / 16px 定向断言 + 长文案截断回归 | 三档字号各 1 条几何断言；`wrap` 变体保持 1.25；长文案 ellipsis 与提示行为不变 | `test/**` / `test/e2e/**` | M2-1 |
| M2-3 | 视觉基线复核 / 重冻结 | `capture:styles` 与 `test:visual` 影响面清单；仅内容盒几何 / 行高样本变化时重冻结；无视觉差异则记录 0 差异 | `test/visual/**` / `docs/design/governance/**` | M2-1 / M2-2 |

### M3 文档示例可访问名（2 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M3-1 | Password `states` 示例补 label | 4 个示例均有可见 `label` 或 `aria-label`；可访问名不再退化为 placeholder；中英页面同步 | `docs/examples/password/states.vue` / `docs/i18n/en-US/examples/password/states.vue`（若存在） | 无 |
| M3-2 | 示例占位符守卫评估 | 评估能否在 `docs:check` 内新增「表单示例仅 placeholder 无 label」守卫；可行则实现并纳入 `governance:check`，不可行则登记 Backlog 并写明原因 | `scripts/docs/**` / `docs/standards/**` / `docs/plan/backlog.md` | M3-1 |

### M4 Stepper 窄屏（1 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M4-1 | 横向 Stepper 窄屏布局修复或最终口径 | 优先布局修复（允许标题换行 / 垂直回退 / `min-width`）；若评估为破坏性视觉变更，改为强制文档口径并在组件文档写明「窄屏不推荐」；两种路径都须给出 390 实测与最终裁定 | `src/components/stepper/**` 或 `docs/components/stepper.md` / `docs/design/governance/**` | 2026-11-24 裁定复核 |

### M5 下游影响与收口（1 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M5-1 | 下游影响说明与收口记录 | 写明 Button 文字位置不变 / content box 变化、Password 方案 A 的 8px 文字宽代价、DataTable 命中区不影响布局；列出 caomei-auth `line-height: 1.25` workaround 可删；给发布说明 / 迁移注记 | `docs/design/governance/**` / `docs/guide/release.md`（若需） | M1 / M2 / M3 / M4 |

## 3. 非目标

- 不发布；`1.6.0` 继续积压。
- 不纳入 suggest（Combobox 图标触发按钮命中区）与观察项（首页 `<main>` landmark），二者转 Backlog。
- 不改公共 API / props / slots / events；不新增运行时依赖。
- 不改下游仓库；不做 RTL / 国际化二期 / `xl` 断点 / 新组件。
- 不做全量视觉重冻结；只重冻结 Button 受影响面。

## 4. 执行顺序与提交

1. `M1-1` → `M1-2` → `M1-3`（先实现两个命中区，再扩 E2E；M1-2 的方案 A 间距需先量 clear + toggle 中心距）。
2. `M2-1` → `M2-2` → `M2-3`（先实现行高，再加断言，最后复核基线）。
3. `M3-1` → `M3-2`（先修示例，再评估守卫）。
4. `M4-1`（先复核原裁定，再决定布局修复或最终口径）。
5. `M5-1`（汇总下游影响与发布说明）。
6. 每条独立提交、独立 Review Gate；阶段收口执行长期任务门槛复核轮，并同步 `todo.md` / `roadmap.md` / `.session` / `backlog.md`（移出已登记候选）。

## 5. 下游影响（本阶段专属）

| 变更 | 下游可见变化 | 影响面 | 风险 | 需下游动作 |
| :--- | :--- | :--- | :--- | :--- |
| M1-1 DataTable | 视觉 0；14→24 透明命中区 | 分组 / 行展开按钮；最近相邻目标 41 / 142px（`geometries.json`） | 低 | 无；建议补 selection + expansion 组合用例 |
| M1-2 Password | 视觉 0；clearable 时间距 4→12px，输入文字可用宽 −8px | Password + Input suffix 布局 | 中 | 重跑 Password 视觉基线 |
| M2 Button | 文字墨迹位置不变；content box 14→17.5px；按钮高 36px 不变 | 所有单行文字按钮；自定义 `height: auto` 可能 +3.5px | 低-中 | 刷新截图基线；caomei-auth 的 1.25 workaround 可删 |
| M3 文档示例 | 仅文档示例加 label | `docs/examples/password/states.vue` | 无 | 无 |
| M4 Stepper | 窄屏布局或文档口径 | 横向 Stepper 示例 | 中 | 视最终路径重跑窄屏基线 |

- Button 的文字位置不变来自 `geometries.json`：fixed 高 36px + `align-items: center`，content 中心 = 按钮中心 356px，基线 361px 不变；变化的是 content box 几何与不再裁字。
- Password 的 17.33px 来自 `geometries.json`；方案 A 的 25.33px 是「17.33 + 8px 间距」的目标值，M1-2 完成后以实测复核。
- Button 的隐性行为变化：下游若通过 `.caomei-button { line-height: X }` 依赖继承，新内容层显式 `line-height` 会覆盖；应改用 `--caomei-button-content-line-height`。
- 技能更新（`.ai/overrides/skills/ui-validator/**`）不进 npm `files`，无下游运行时影响。

## 6. Review Gate

- 登记批次按 `standard` 审计（范围、容量、条目四要素、载体同步、无预写完成态、排序留痕、下游影响表）。
- 交叉核对：`todo.md` / `roadmap.md` 的 5 条主线 / 10 条原子条目与构成对账 3 + 3 + 2 + 1 + 1 = 10；Backlog 移出 **3 条**候选（Button 1 行 + Stepper 1 行 + `Password` / `DataTable` 合并 1 行，覆盖 4 个组件），新增 UI-S01 / UI-O01 两条。

## 7. 载体同步

- `todo.md`：Phase 55、5 行进度表 / 10 条原子条目。
- `roadmap.md`：§1 当前态与 Phase 55 行。
- `governance/index.md`：审计记录与 Phase 55 登记行。
- `backlog.md`：移出已登记候选（Button 行高、Password / DataTable 命中区、Stepper 窄屏），保留并新增 UI-S01（Combobox 命中区）与 UI-O01（首页 `<main>`）。
- `.session`：Phase 55、0 / 10（gitignored）。
