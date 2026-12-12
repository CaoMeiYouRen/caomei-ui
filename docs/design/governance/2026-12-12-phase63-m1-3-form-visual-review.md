# Phase 63 M1-3：Form 视觉与对比度复核

- **时间**：2026-12-12
- **条目**：Phase 63 M1-3（Form 视觉与对比度复核）
- **性质**：回归复核 + 视觉基线重冻结（D4 授权）
- **输入**：M1-2 实现（`460d29cb`）；[M1-1 契约](./2026-12-12-phase63-m1-1-form-rhythm-contract.md)

## 1. 变更前后

| 项 | 变更前 | 变更后 |
| :--- | :--- | :--- |
| `capture:styles` 采样键 | 408 | **412**（+4 覆盖采样） |
| `form.item` | `gap: 4px` | `gap: normal`（容器不再声明 gap） |
| `form.label` | 无 margin 采样 | `margin-bottom: 4px` / `line-height: 16.8px` |
| `form.hint` / `form.error` | 无 margin 采样 | `margin-top: 4px` / `line-height: 16.8px` |
| `form.override.*` | 无 | 16px / `normal` / 8px / 4px / Form gap 24px，逐项命中覆盖值 |

- **差异归属**：相对旧基线共 8 条差异，全部来自 M1-2 的节奏拆分（1 条 `gap` 结构差异 + 2 条新增 margin 属性 + 4 条新增覆盖采样 + 1 条基线键缺失展开）；其余 404 条采样逐属性一致。
- **重冻结**：`pnpm capture:styles:freeze` → 412 项；随后 `pnpm capture:styles` → **0 差异**。
- **默认值变化登记**：无。字号 12px / 行高 1.4 / 间距 4px / 颜色 token 全部保持原值；`gap: normal` 仅是容器排版实现从 `gap` 改为分段落 margin 的读数变化，字段总高不变（标签 16.8 + 4 + 控件 + 4 + 消息 16.8）。

## 2. 视觉基线

- `pnpm test:visual`：**61 passed**（含 `#form` 桌面 / 平板 × 亮暗 + 宽屏 1536 / 1920 × 亮暗）。
- 无基线更新：Form 页像素与冻结基线一致（`test:visual` 不因本次改动产生差异）。

## 3. 对比度

- `pnpm exec vitest run test/contracts/border-contrast.test.ts test/a11y`：**120 passed**。
- `pnpm exec playwright test test/e2e/preset-contrast.e2e.ts --project=desktop`：**3 passed**（6 预设 × 明暗 × 2 背景的 tone 文本 ≥ 4.5:1、控件边界 ≥ 3:1、`-solid` 三态 ≥ 4.5:1、axe `color-contrast` 零违规）。
- 本次未改任何颜色声明（`form-item.vue` 仅改间距 / 行高 / gap），标签 / 帮助 / 错误仍消费 `--caomei-color-text` / `-text-muted` / `-danger-text`；对比度矩阵覆盖同一 token 面。

## 4. 负向对照

- `form:override` 采样本身即判别力对照：若新钩子接错（仍读旧 `--caomei-form-item-gap` 或默认 1.4），`form.override.*` 会分别读回 4px / 16.8px 而非 8px / 4px / `normal`，冻结基线比对直接失败。
- 未另做 `CAOMEI_SRC` 变异副本：本次改动的判别点已由「默认采样 vs 覆盖采样」成对锁定，且 `form.item` 的 `gap` 差异在重冻结前实测报出（`capture:styles` exit 1），证明装置对本次结构变化有效。

## 5. 未纳入面

- `FloatLabel` 与字段控件内部排版（字段壳契约，不属 FormItem 节奏）。
- 多列表单栅格与宿主自定义 `margin` 布局（宿主职责）。
- `caomei-auth` 实际页面渲染（D5 只读，未运行其视觉基线）。
- 嵌套主题子树下 `--caomei-color-*` 局部覆盖的派生行为（与本次间距 / 行高改动无关）。

## 6. 复盘

- 分段落 margin 与 `gap` 的等价性由「默认采样 0 差异 + `form.override` 覆盖命中」双向证明；后续任何节奏钩子调整都应同步扩展 `form.override`，否则覆盖值回归默认会静默通过。
