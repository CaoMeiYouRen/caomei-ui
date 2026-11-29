# Phase 47 M6-2：DatePicker 月 / 年区间文档与 E2E

> 时间：2026-11-30
> 触发：[Phase 47 登记批次](./2026-11-29-phase47-registration.md) §2 的 **M6-2**。
> 性质：**文档与回归交付记录**。

## 1. 交付面

- **组件页**：`docs/components/date-picker.md`、`docs/i18n/en-US/components/date-picker.md` 新增「月 / 年区间 / Month / year range」节，模式表补 `month-range` / `year-range` 行与 PrimeVue 迁移映射。
- **示例**：`docs/examples/date-picker/{granular-range,granular-year-range}.vue` 与英文镜像，共 2 对；月区间 + 年区间各一。
- **E2E**：`test/e2e/date-picker-range.e2e.ts` 新增 3 例与 `app.vue` 夹具段 `#date-picker-granular-range`（`dp-month-range` / `dp-year-range` 与模型输出）。

## 2. 验证

- ★ `pnpm exec playwright test test/e2e/date-picker-range.e2e.ts --project=desktop --project=mobile --project=tablet` → **21 / 21 通过**（原 4 例 + 新 3 例 × 3 档）。
- ★ `pnpm exec vitest run src/components/date-picker/date-picker.test.ts` → 67 / 67。
- ★ `pnpm typecheck` → exit 0。
- ★ `lint-md`（组件页）→ exit 0；`stylelint`（4 个新示例）→ exit 0；`eslint`（E2E + 夹具）→ exit 0。
- ★ `docs:check:example-refs`（718 md / 597 引用 / 576 示例）与 `docs:check:i18n-parity`（108 对）→ OK。

## 3. 口径说明

- **示例展示**：月区间示例显示 `YYYY-M`，年区间示例显示 `YYYY`；模型本身仍为归一化后的原生 `Date`。
- **清空**：完整区间下先点新起点、再点同一周期，写回 `null`；E2E 以输出节点断言该路径。
- **未新增 locale 键**：月 / 年区间复用既有 `datePicker.range` / `rangeStart` / `rangeEnd` 文案，`check:locale-ledger` 无需变更。

## 4. 边界

- 未做面板像素级视觉比对；E2E 覆盖开合、模型归一化、清空与 a11y 文本。
- 未覆盖 RTL / 非内建 locale 的月名回归（既有月 / 年用例同边界）。
