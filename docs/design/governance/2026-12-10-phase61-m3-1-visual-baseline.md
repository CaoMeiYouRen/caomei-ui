# Phase 61 M3-1 视觉回归基线扩面与判别力（2026-12-10）

- 范围：确认焦点环迁移的受检面覆盖，重跑两套视觉装置并留判别力证据（含一条负向对照）。
- 依据：[Phase 61 登记批次](./2026-12-10-phase61-registration.md) §2 M3-1。
- 非目标：不改组件、不改采样面定义、不重冻结基线（本次迁移为等价重构，基线本应不变）。

## 1. 受检面核对（本次受影响组件）

| 受影响面 | 装置 | 采样 | 结论 |
| :--- | :--- | :--- | :--- |
| Button 焦点环描边 | `capture:styles` | `button-focus.<variant>.<tone>.<size>` 54 项，读 `outline-color` / `outline-style` / `outline-width` | 已纳入（描边三属性） |
| Select 焦点与非法态 | `capture:styles` | `state.select.focus` / `state.select.invalid`（强制 `:focus-visible`），props = `box-shadow` / `border-top-color` | 采样存在，**不含 `outline`** |
| Input / Textarea / InputNumber 焦点与非法态 | `capture:styles` | `state.{input,textarea,input-number}.{focus,invalid}`，props 同上 | 采样存在，**不含 `outline`** |
| 焦点环 token（宽度 / 样式 / 颜色） | `capture:styles` | 上述 54 项描边三属性 | 已纳入 |
| 焦点环 token（偏移） | `test/contracts/focus-ring-consumption.test.ts` | 消费面形态 / 下界 / 例外清单（实测 70 文件；契约下界 68） | **未进入计算样式采样**，由静态契约兜底 |
| DataTable（列 / 排序 / 空态 / 冻结列） | `capture:styles` + `test:visual` | `data-table:*` 采样 + **宽屏 1536 / 1920 亮暗**截图 | 已纳入（无移动端截图基线） |
| Image 预览旋转（M2-4） | `test:e2e:gallery` | `docs-image-preview-zoom`（旋转 90° 步进 / 缩放 / 捏合 / 360 宽触摸） | **`test:visual` 无 Image 基线**，登记为未纳入面 |
| 其余交互组件的 `:focus-visible` 描边 | — | 未定义焦点采样 | **登记为未纳入面**，见 §4 |

## 2. 装置复跑结果

| 装置 | 命令 | 结果 |
| :--- | :--- | :--- |
| 计算样式等价 | `node test/capture/capture.mjs` | **0 差异 / 408 项**逐属性与冻结基线一致 |
| 视觉截图 | `npx playwright test --config playwright.visual.config.ts` | **61 passed**（含移动端与宽屏 1536 / 1920 亮暗基线），无快照更新 |
| 消费面契约 | `npx vitest run test/contracts/focus-ring-{tokens,consumption}.test.ts` | 12 passed |

**解读**：迁移把 `outline: 2px solid var(--caomei-color-primary)` 换成三 token（默认值同值），并把各组件 `outline-offset` 原值放进 `var(--caomei-focus-ring-offset, <原值>)`；`--caomei-focus-ring-offset` 不在根上预设，故 fallback 恒生效。

证据边界须分清两层：

1. **描边三属性**（宽度 / 样式 / 颜色）由 408 项采样逐属性比对，0 差异；
2. **`outline-offset`** 未被任何采样读取（`capture.mjs` 无该属性），其等价性由 `focus-ring-consumption.test.ts`（形态 / 下界 / 例外清单）与逐批 Review Gate 的逐位核对兜底，**不由 0 差异证明**。

因此**本次不重冻结基线**：迁移为 token 化等价重构，重冻结会把「无变化」写成「已变」，反而丢失判别力。

## 3. 判别力负向对照

目的：证明「0 差异」不是装置失效，而是真的没变。

1. 临时把 `src/styles/theme.css` 的 `--caomei-focus-ring-width` 从 `2px` 改为 `3px`；
2. 重跑 `node test/capture/capture.mjs` → 输出差异清单（`button-focus.*.outline-width 基线=2px 当前=3px`）；
3. `node test/capture/diff.mjs test/capture/baseline.json .temp/computed-styles/current.json` → **exit 1，54 处差异**；
4. 还原 `theme.css`（`git diff` 为空），重跑 → 0 差异。

结论：装置对焦点环 token 的变化敏感（54 项受检面全部命中），「0 差异」结论成立。

## 4. 未纳入面与兜底

- **未纳入**（逐项）：
  - `state.*` 族只读 `box-shadow` / `border-top-color`，**不含 `outline`** → Input / Textarea / InputNumber / Select 的描边迁移不在计算样式采样内；
  - 其余 57 个消费焦点环的组件目录（`src/components` 下消费 `var(--caomei-focus-ring-color)` 的 58 个，扣除已采样的 Button）的 `:focus-visible` 未定义采样；
  - `outline-offset` 全局未采样；
  - `Image` 预览像素面未进入 `test:visual`（只有 E2E 行为覆盖）。
- **兜底**：上述未纳入面的焦点环迁移由两条静态证据兜底：
  1. `test/contracts/focus-ring-consumption.test.ts`——消费面（≥68 文件）、例外清单、偏移形态与下界；
  2. 逐批 Review Gate 的逐位核对——每处偏移原值（`-2px` / `1px` / `2px`）与替换后 fallback 一一对应。
- **扩面建议（留后续）**：把焦点采样从「Button + state 族」推广为「每批抽 1 个代表组件的 `:focus-visible`」，需要 fixture 侧新增 `data-cap` 与采样定义；属装置扩面，不在本阶段非目标内展开。

## 5. 结论

- 两套装置复跑均无回归，基线无需重冻结；判别力由负向对照证明（54 处差异 / exit 1）。
- 受检面对本次实际改动（焦点环 token 与 67 个组件的描边文件）覆盖到「Button 全变体的描边三属性 + 输入族非描边焦点反馈 + 消费面静态契约」；其余描边面与 `outline-offset` 逐项登记为未纳入并给出兜底。
- 若要真正把整体描边面纳入装置，需扩展 `capture:styles` 的焦点采样（fixture 侧新增 `data-cap` + 采样定义）与 `test:visual` 的 Image 基线条目，属装置扩面，另开条目评估。
