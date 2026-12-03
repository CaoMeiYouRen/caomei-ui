# Phase 53 M4-1：复数与插值工具

> 时间：2026-12-03
> 性质：**内部工具**，不进入公共导出面、不改现有文案键。
> 依据：[Phase 52 M4-1 评估](./2026-12-03-phase52-m4-1-i18n-phase2-evaluation.md) §5 的「内建 `Intl.PluralRules`」方案。

## 1. 交付

- 文件：`src/locale/plural.ts`（不加入 `src/index.ts` 或 `src/locale/index.ts` 的导出）。
- 能力：
  - `pluralCategory(locale, count)`：`Intl.PluralRules#select` 的薄封装；
  - `selectPluralForm(forms, category)`：按类别取词形；
  - `interpolateMessage(template, values, locale)`：替换 `{name}` 占位符，数字按语言格式化；
  - `formatMessage(message, options)`：字符串模板或复数词形表的统一入口。
- 词形键：`zero / one / two / few / many / other`，仅 `other` 必填；未使用的类别可省略。
- **缺失词形回落**：精确类别 → `other` → `many` → `one` → 任意已提供词形 → 空串。语言包尚未补齐 `few` 时不会在运行期抛错，而是退到最接近的可用词形。

## 2. 边界

- 不引入 ICU / `intl-messageformat` 等依赖；复数类别完全由平台 `Intl` 提供。
- 不改任何现有 `CaomeiLocaleMessages` 键，也不把 `fileUpload.fileChosen` 等计数文案迁移到复数键；迁移需另立触发条件（Phase 52 评估 §5 的口径）。
- 未提供的占位符原样保留（如 `{missing}`），便于在开发期暴露漏传，而不是静默输出空串。
- 数字插值使用 `Intl.NumberFormat(locale)`；字符串原样输出。若调用方需要原始数字文本，可先在 `values` 中传字符串。

## 3. 验证

- `pnpm exec vitest run src/locale/plural.test.ts`：12/12 通过。
- 覆盖：
  - `ru-RU` 的 `one / few / many / other`（1 / 2 / 5 / 1.5）；
  - `pl-PL` 的 `one / few / many / other`；
  - `th-TH` 只有 `other`；
  - 缺 `few`、缺 `other`、空词形表的回落；
  - 字符串 / 数字占位符、未提供占位符保留、缺少 `count` 的显式报错。

## 4. 使用约定（后续批次）

- 新计数文案优先使用词形表 + `formatMessage`，并把 `count` 同时作为插值值传入；
- 语言包只需提供该语言实际使用的类别；未提供的类别由回落兜底；
- 对外 API 若需要暴露复数能力，须单独评估命名与稳定性，不在本条目顺手导出。
