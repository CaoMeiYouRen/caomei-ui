# InputNumber 步进按钮宽度收窄（用户反馈）

- **时间**：2026-12-13
- **触发**：用户反馈窄容器下步进按钮占宽过大，中间数值被裁切（截图：`40,000,000,0…`、`2,3`、`170` 三例）
- **性质**：单条目缺陷修复（用户直接指令；不占阶段编号）
- **范围**：`InputNumber` 步进按钮宽度 + 有按钮时的外壳左右内边距；不含组件 API 变更

## 1. 问题与测量

默认 `md` 档、字段上限 `12rem`（192px）时：

| 项 | 修复前 | 修复后 |
| :--- | :--- | :--- |
| 步进按钮宽（左 / 右） | 36px / 36px | 27px / 27px |
| 外壳左右内边距 | 12px / 12px | 0 / 0（`controls` 为真时） |
| 数值区 `clientWidth` | 86px | 128px |
| `40,000,000,000` 文本宽 | 111px | 111px |
| 结果 | 裁切 25px | 完整显示（余量 9px） |

`sm` / `lg` 同口径：按钮 24px / 27px，数值区 134px / 128px；三档在 192px 宽下均完整显示 11 位分组数字。

## 2. 决策

- **按钮宽度**：`clamp(24px, 控件高度 × 75%, 27px)`。
  - 下限 24px = WCAG 2.5.8 目标尺寸下限；
  - 上限 27px = 数值区优先（`lg` 档若取 28px 会在 192px 宽下裁切 1px）；
  - 触摸密度轴放大控件高度时按钮同步放大，到 27px 封顶；高度仍随密度轴增长。
- **外壳内边距**：有步进按钮时 `--caomei-field-padding-inline: 0`。按钮本身即贴边目标，原 12px 内边距在带边缘按钮的控件上是纯浪费；`controls="false"` 保留原内边距。
- **可覆盖**：`--caomei-input-number-button-width` 保持为公开覆盖点（`:where()` 规则特异性为 0，使用方类选择器 / 内联变量可覆盖）。
- **不改**：`--caomei-input-number-max-width` 仍为 `12rem`（避免扩大默认宽度影响既有布局）。

## 3. 验证

| 项 | 结果 |
| :--- | :--- |
| `vitest run src/components/input-number/input-number.test.ts` | **52 passed**（新增 controls 修饰类断言） |
| `playwright test test/e2e/component-geometry.e2e.ts --project=desktop` | **9 passed**（新增 11 位数字完整可见 + 按钮 24–27px + 内边距 0 断言） |
| `playwright test density / form-motion` | **16 passed**（密度轴与步进动效未回归） |
| `pnpm capture:styles`（旧基线） | **9 处差异**：按钮宽 36→27 / 28→24 / 44→27，内边距 8/12/16→0，均为预期 |
| `pnpm capture:styles:freeze` → `pnpm capture:styles` | 420 项重冻结 → **0 差异** |
| `pnpm typecheck` / `pnpm lint:css:check` / `eslint` / `lint:md:check` / `docs:check` | 通过 |

真实浏览器读数（Chromium，`deviceScaleFactor=2`，192px 宽）：`sm` 按钮 24 / 数值区 134；`md` 27 / 128；`lg` 27 / 128；`40,000,000,000` 三档均 `scrollWidth ≤ clientWidth`。

## 4. 未覆盖面

- 170px 及更窄容器下 11 位数字仍会裁切（按钮已到 24–27px 下限，属容器宽度不足；短值如 `2,3` / `170` 正常）。
- 未新增视觉基线面：`test/visual` 当前无 InputNumber 采样面；按钮尺寸由 `capture:styles` 与几何 E2E 承担。
- 未做像素级前后对照截图入库；证据为计算样式 / 几何读数与临时截图。

## 5. 边界

- 只改 `InputNumber` 自身样式与修饰类，不动共享 `field-shell` 的默认内边距，避免影响 Input / Select 等无边缘按钮的控件。
- 密度轴语义不变：仍只覆盖尺寸类 token；按钮宽度由控件高度派生，无需新增密度轴 token。
