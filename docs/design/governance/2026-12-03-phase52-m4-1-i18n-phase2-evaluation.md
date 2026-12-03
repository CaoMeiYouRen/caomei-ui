# Phase 52 M4-1：国际化二期语言集与复数 / 插值评估

> 时间：2026-12-03
> 性质：**只评估不实现**。对二期 7 门 LTR（`it-IT` / `nl-NL` / `pl-PL` / `tr-TR` / `vi-VN` / `th-TH` / `id-ID`）给出译文资源、CI / 台账、维护成本与落地顺序；对复数与插值给出方案对比与回退。不新增语言、不改公共 API。
> 上游：[国际化、组件缺口与移动端调研](./2026-11-18-i18n-component-and-mobile-research.md) §3.2 / §3.3；候选登记：[Backlog §1.4](../../plan/backlog.md)。

## 1. 现状读数（2026-12-03）

| 面 | 读数 | 取证 |
| :--- | :--- | :--- |
| 内建语言 | 10 门（预注册 2 + 子路径 8） | `src/locale/index.ts` 的 `CaomeiLocale` / `PRE_REGISTERED_LOCALES` |
| 文案规模 | **47 个命名空间 / 139 条键**，每语言文件 239 行 | `pnpm exec node scripts/governance/check-locale-keys.mjs`；`wc -l src/locale/*.ts` |
| 结构守卫 | 键集合 / 占位符集合 / 缺键 / 空串 / 子路径登记 / 下界（`MIN_UNION_LOCALES = 10`、`MIN_SUBPATH_LOCALES = 8`，写录时点快照） | `check-locale-keys.mjs` |
| 台账守卫 | 两份 locale 文档的「命名空间 → 键」表与语言清单 ↔ 代码 | `check-locale-ledger.mjs` |
| 图表语言 | 10 语映射；`zh-TW` 回落 `ZH` | `src/components/chart/chart-locale.ts` |
| 编辑器语言 | 10 语映射；`ja-JP → jp-JP`、`ru-RU → ru` 两处显式转换 | `src/components/rich-text-editor/editor-language.ts` |
| 插值 | 逐键 `String.replace`，无统一插值层 | `file-upload.vue` / `input-otp.vue` / `carousel.vue` / `data-table.vue` 等 |
| 计数文案 | 当前仅 `fileUpload.fileChosen`（`已选择 {count} 个文件`）与 `inputOtp.cellLabel` / `carousel.slide` 的序号 | `src/locale/zh-cn.ts` |

## 2. 二期 7 门语言：资源与依赖可用性

| 语言 | 复数类别（`Intl.PluralRules`） | ECharts 语言包 | md-editor 扩展包（`@vavt/cm-extension`） | 缺口 |
| :--- | :--- | :--- | :--- | :--- |
| `it-IT` | one / many / other | `langIT` | `it-IT.js` | 无 |
| `nl-NL` | one / other | `langNL` | **无** | 编辑器回退（`zh-CN` 或 `en-US`） |
| `pl-PL` | one / few / many / other | `langPL` | `pl-PL.js` | 复数形式最多 |
| `tr-TR` | one / other | `langTR` | `tr-TR.js` | 粘着语序，需母语复核 |
| `vi-VN` | other | `langVI` | **无** | 编辑器回退 |
| `th-TH` | other | `langTH` | **无** | 编辑器回退；无空格分词，文案长度需复核 |
| `id-ID` | other | **无**（ECharts 未提供 `langID`） | `id-ID.js` | 图表回退 `EN` |

取证：`ls node_modules/echarts/i18n/`、`ls node_modules/@vavt/cm-extension/dist/locale/`（2026-12-03 安装态）。`md-editor-v3` 内置语言集不另立清单，新增语种一律以扩展包文件为准，缺包时走既有回退。

**结论**：7 门均为机械扩容，无新增依赖；缺口只有 4 处回退（nl / vi / th 编辑器，id 图表），都可用现有「缺包回落 + 开发期告警」路径承载。

## 3. 每条语言的交付面与成本

新增一门语言的固定改动面（按现有守卫逐项）：

1. `src/locale/<code>.ts`（239 行，47 命名空间 / 139 键）；
2. `CaomeiLocale` 联合追加成员（显式联合，不由注册表派生）；
3. `package.json` `exports` 追加 `./locale/<code>`；
4. `tsdown.config.ts` `entry` 追加 `'locale/<code>'`；
5. `check-locale-keys` 下界常量（`MIN_UNION_LOCALES` / `MIN_SUBPATH_LOCALES`）按新总数抬高；
6. `chart-locale.ts` 映射（有包则登记 loader，无包则回落 `EN`）；
7. `editor-language.ts` 映射（有包则登记扩展 loader，无包则回落）；
8. `docs/components/locale.md` 与英文页的语言表 / 子路径表（受 `check-locale-ledger` 对账）；
9. 文案翻译 + 母语复核记录（复核状态写入 locale 页）。

**成本估算**（7 门）：

| 项 | 量 | 估时 |
| :--- | :--- | --: |
| 文案翻译 | 7 × 139 = **973 条** | 每门 3–4 h，合计 2.5–3.5 人日 |
| 母语复核 | 7 门 | 每门 1–2 h，合计 1–1.5 人日 |
| 代码 / 分发 / 台账 | 7 文件 + 2 映射 + 2 文档表 + 2 常量 | 0.5–1 人日 |
| 回归 | `check:locale-keys` / `check:locale-ledger` / `docs:check` / 单测 | 0.5 人日 |
| **合计** | | **4.5–6.5 人日**（不含复数能力） |

CI 增量：以上守卫均为静态检查，无按语言展开的构建 / E2E 矩阵；新增 7 门不增加 CI 运行时间量级。

## 4. 落地顺序（建议）

排序依据：**先做缺口最少、复数最简单者，把复数类别多与缺包的回退项放后**，让每批都能独立回滚。

| 批次 | 语言 | 理由 |
| :--- | :--- | :--- |
| 1 | `it-IT` / `nl-NL` | 2 复数形；图表支持；仅 nl 缺编辑器包 |
| 2 | `vi-VN` / `th-TH` | 单复数形（`other`）；图表支持；编辑器缺包回退 |
| 3 | `id-ID` | 单复数形；编辑器有包；图表缺包回落 `EN` |
| 4 | `pl-PL` | 4 复数形（one / few / many / other），须先有复数能力 |
| 5 | `tr-TR` | 2 复数形，但粘着语序与文案长度需母语逐条复核 |

- 每批完成后重跑 `check:locale-keys` / `check:locale-ledger` / `docs:check`，并把复核状态写入 locale 页。
- 语言数量上限不设「追头部库」目标；二期完成即 17 门，`hi` 视下游需求再议。

## 5. 复数与插值：方案对比

### 5.1 现状问题

- 插值只有逐键 `replace('{name}', …)`，没有共享实现：同一占位符在 6 处各自处理，新增占位符容易漏。
- `已选择 {count} 个文件` 在 `ru-RU` / `pl-PL` 需要按 `count` 选 `one / few / many / other` 词形；现有单模板只能覆盖一种。
- 缺键级兜底：已注册语言包内部缺键时渲染为空（见调研 §3.3 #9）。

### 5.2 方案 A：内建最小插值 + `Intl.PluralRules`（推荐）

- 新增内部工具 `formatMessage(template, params, locale)`：统一 `{name}` 替换 + 复数选择；文案侧把计数文案写成后缀键（`fileChosen_one` / `_few` / `_many` / `_other`），选形由 `new Intl.PluralRules(locale).select(count)` 决定。
- 优点：零新增依赖（`Intl.PluralRules` 为运行时内建）；树摇友好；与现有 `CaomeiLocaleMessages` 的「命名空间 → 字符串」结构兼容（只增键）；SSR 无额外状态。
- 代价：`CaomeiLocaleMessages` 增加可选后缀键，`check-locale-keys` 的键集合基准要识别 `_one/_few/_many/_other` 组；`docs/components/locale.md` 台账同步；俄语 / 波兰语翻译要写 4 个词形。
- 回退：某语言缺某词形时按 `other` → 基准语言（`zh-CN`）顺序回落；开发期告警但不抛错。

### 5.3 方案 B：引入 ICU 消息库（`intl-messageformat` / `vue-i18n`）

- 优点：完整 ICU（复数、`select`、嵌套、日期 / 数字占位）；生态成熟。
- 代价：新增运行时依赖（`intl-messageformat` 约 30–40 KB min，`vue-i18n` 更大）；消息串从纯字符串变为 ICU 语法，破坏现有 139 键的类型与台账守卫；Nuxt / SSR 需额外配置；对当前 139 条、仅 1 条计数文案的规模明显过度。
- 回退：若将来出现多参数、嵌套选择或日期相对时间文案，再按「新条目重新评估」引入，不在二期绑定。

### 5.4 建议

1. 二期语言扩容**不依赖**复数能力：第 1–3 批（it / nl / vi / th / id）可直接落；`pl-PL` / `tr-TR` 涉及词形，放在复数工具之后。
2. 复数工具单独立项，触发条件 = 出现第二条计数文案，或 `pl-PL` / `ru-RU` 的计数文案进入二期批次；实现范围 = 插值工具 + 键集合守卫 + 台账 + 单测（`one/few/many/other` 与缺词形回落）。
3. 不引入 ICU 库；保留「当出现嵌套 / 多参数消息时重新评估」的升级门。

## 6. 回填

- [Backlog](../../plan/backlog.md) §1.4：二期语言集行补本记录链接与「机械扩容 4.5–6.5 人日、5 批落地顺序」；复数与插值行补「方案 A 内建 `Intl.PluralRules`，触发条件 = 第二条计数文案或 pl/ru 计数文案进入批次」。
- 本阶段不新增语言、不改 `CaomeiLocale`、不引入依赖。

## 7. 复算

```bash
pnpm exec node scripts/governance/check-locale-keys.mjs
pnpm exec node scripts/governance/check-locale-ledger.mjs
wc -l src/locale/*.ts
ls node_modules/echarts/i18n/ | grep -E 'lang(IT|NL|PL|TR|VI|TH|ID)'
ls node_modules/@vavt/cm-extension/dist/locale/ | grep -E '(it-IT|nl-NL|pl-PL|tr-TR|vi-VN|th-TH|id-ID)'
```
