# Phase 53 登记批次：体验现代化、移动端补全与国际化二期

> 时间：2026-12-03
> 触发：用户 2026-12-03 就[第三十八轮范围评估](./2026-12-03-next-stage-scope-evaluation-38.md) 决策 **D1 = 方案 A（体验与国际化先行）+ 备注「A+B」（同时纳入移动端补全与交互打磨） / D2 = 保留 `DatePicker` 内嵌时间并对齐 `TimePicker` / D3 = `SearchBar` 组件化 + `List` + `NoticeBar` / D4 = 7 门语言一次落地 + 复数同步 / D5 = 内容压力 + 200% 缩放 + 对比度 + 遮挡**。
> 性质：**阶段登记**。范围与验收口径的唯一载体为本记录 §1 / §2；`todo.md` 只保留编号 / 主线 / 条目 / 验收状态。

## 1. 范围决定

### 1.1 取向

- **主线**：真实用户内容压力回归（先建装置）；日期时间体验收口；动效与现代化审计；国际化二期（7 语 + 复数工具）；移动端组件补全（SearchBar / List / NoticeBar）；移动端流畅度（性能基线 + 交互打磨）。
- **依据**：[第三十八轮评估](./2026-12-03-next-stage-scope-evaluation-38.md) §2 / §3；用户 D1–D5 决策与「A+B」备注。
- **不发布**：本阶段不执行 `pnpm release`，`latest` 维持 `1.5.0`；发包须用户最终授权。
- **移动端剩余候选**：`IndexBar` / `Signature` / `Calendar` 事件视图 / `SwipeNavigate` / `NumberKeyboard` / `FloatingBubble` 不在本阶段；`SwipeNavigate` 维持契约，其余维持 Backlog 触发条件。

### 1.2 容量

- **6 条主线 / 17 条原子条目**（构成对账 2 + 2 + 2 + 5 + 4 + 2 = 17）。主线数 6 在 3–6 区间；条目数 17 高于建议 15、低于上限 20，原因是**国际化二期 7 门语言受「单条 ≤800 行」约束拆为 3 + 2 + 2 三批**（每语言文件 239 行，4 门即 956 行超限），另加复数工具与映射 / 文档条目；不拆阶段，避免语言扩容与移动端补全被切成两个半成品阶段。
- 单条 ≤10 文件 / ≤800 行；M4-2 / M4-3 / M4-4 为语言资源批次，M4-5 为映射 / 文档 / 台账。

### 1.3 前置

- M1-2 依赖 M1-1；M3-2 依赖 M3-1；M5-2 依赖 M5-1；M5-4 依赖 M5-3；M4-3 / M4-4 复用 M4-2 的分发模式；其余独立。
- `DatePicker` / `TimePicker` 修复以第三十八轮评估 §1 的实测为基线（52px vs 60px、左右各约 9px）。
- 国际化二期沿用 [M4-1 评估](./2026-12-03-phase52-m4-1-i18n-phase2-evaluation.md) 的五批顺序与内建 `Intl.PluralRules` 方案，不引入 ICU 库。

## 2. 原子条目

### 2.0 排序留痕

| 条目 | 重要 | 紧急 | 建议 |
| :--- | :-: | :-: | :--- |
| M1-1 内容压力装置 | 4 | 3 | 首排 |
| M1-2 遮挡 / 对比度 / 边框断言 | 4 | 3 | 首排 |
| M2-1 `DatePicker` 内嵌时间对齐 | 4 | 3 | 首排 |
| M2-2 `TimePicker` 无入口宽度 | 3 | 2 | 排期 |
| M3-1 动效审计 | 4 | 2 | 排期 |
| M3-2 动效首批修正 | 4 | 2 | 排期 |
| M4-1 复数 / 插值工具 | 3 | 2 | 排期 |
| M4-2 语言批次 1（`it` / `nl` / `pl`） | 4 | 2 | 排期 |
| M4-3 语言批次 2（`tr` / `vi`） | 4 | 2 | 排期 |
| M4-4 语言批次 3（`th` / `id`） | 4 | 2 | 排期 |
| M4-5 映射 / 文档 / 台账 | 4 | 2 | 排期 |
| M5-1 `SearchBar` 实现 | 4 | 2 | 排期 |
| M5-2 `SearchBar` 文档 / 示例 / E2E / 矩阵 | 4 | 2 | 排期 |
| M5-3 `List` + `NoticeBar` 实现 | 4 | 2 | 排期 |
| M5-4 `List` + `NoticeBar` 文档 / 示例 / E2E / 矩阵 | 4 | 2 | 排期 |
| M6-1 性能探针与预算 | 4 | 2 | 排期 |
| M6-2 触摸 / 滚动 / 键盘避让打磨 | 4 | 2 | 排期 |

### M1 真实用户内容压力回归（2 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M1-1 | 内容压力装置与伪本地化夹具 | 新增 E2E spec + helper：在 320 / 390 / 768 与 200% 缩放下注入长文案 / 伪本地化；负向对照（人为制造遮挡）能被断言捕获；用例全绿 | `test/e2e/content-stress.e2e.ts` / `test/e2e/helpers/content-stress.ts` / `test/e2e/fixtures/app.vue` / `docs/standards/testing.md` | 无 |
| M1-2 | 遮挡 / 对比度 / 边框断言与受检面 | 对登记组件集断言文本不被裁切 / 不互相遮挡、边框不被裁切、文字与边框对比度达标；受检面有下界常量；发现的缺陷登记到记录，能在 M2 / M3 修的首批不遗留 | 同上 + `docs/design/governance/2026-12-03-phase53-content-stress.md` | M1-1 |

### M2 日期时间体验收口（2 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M2-1 | `DatePicker` 内嵌时间对齐 `TimePicker` | AM/PM 下拉默认宽改 `3.75rem`（60px），12h 含秒 / 禁用 / 只读布局不溢出；单测覆盖宽度 token 与 12h/24h；中英组件页说明 | `src/components/date-picker/time-input.vue` / `date-picker.test.ts` / `docs/components/date-picker.md` + en | 无 |
| M2-2 | `TimePicker` 无入口宽度留白 | input / wheel 模式收窄内容宽，both 模式保持现有对齐；几何 E2E 断言无入口时左右留白 ≤ 设计值；组件页说明 | `src/components/time-picker/time-picker.vue` / `time-picker.test.ts` / `test/e2e/component-geometry.e2e.ts` / 文档 | 无 |

### M3 动效与现代化审计（2 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M3-1 | 动效 token / 状态过渡审计 | 逐组件登记 transition / keyframes / token 使用、缺失的状态过渡与优先级；`SwipeAction` 受控动画在常规与 reduce-motion 下的实测结论写入记录；只审计不改代码 | `docs/design/governance/2026-12-03-phase53-motion-audit.md` | 无 |
| M3-2 | 动效首批修正 | 按 M3-1 优先级修 ≤10 文件：至少补 `SwipeAction` 受控动画回归（断言 transition 存在且插值）、焦点 / 悬停 / 加载 / 展开中最高优先的 3–5 项；`prefers-reduced-motion` 仍按设计关闭 | `src/components/<候选>/` / `test/e2e/swipe-action.e2e.ts` / `docs/standards/testing.md` | M3-1 |

### M4 国际化二期（5 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M4-1 | 复数 / 插值工具 | 内部 `formatMessage` + `Intl.PluralRules`，支持 `one / few / many / other` 与缺词形回落；单测覆盖 `ru` / `pl` / `th`；不改现有文案键 | `src/locale/plural.ts` / `plural.test.ts` / `docs/design/governance/2026-12-03-phase53-plural.md` | 无 |
| M4-2 | 语言批次 1：`it-IT` / `nl-NL` / `pl-PL` | 三语文案 47 命名空间 / 139 键；`CaomeiLocale` / `exports` / `tsdown` 登记；`check-locale-keys` / `check-locale-ledger` 通过 | `src/locale/it-it.ts` / `nl-nl.ts` / `pl-pl.ts` / `package.json` / `tsdown.config.ts` | 无 |
| M4-3 | 语言批次 2：`tr-TR` / `vi-VN` | 同批次 1，两语键集合与基准一致；分发登记与守卫通过 | `src/locale/tr-tr.ts` / `vi-vn.ts` / `package.json` / `tsdown.config.ts` | M4-2 |
| M4-4 | 语言批次 3：`th-TH` / `id-ID` | 同批次 1；`id-ID` 无 ECharts 语言包时回落 `EN` 的映射在 M4-5 验证 | `src/locale/th-th.ts` / `id-id.ts` / `package.json` / `tsdown.config.ts` | M4-2 |
| M4-5 | 映射、文档与台账 | `chart-locale` / `editor-language` 为 7 语补映射（缺包回落）；中英 locale 页语言表 / 子路径表与代码对账；`check-locale-keys` 下界抬到 17 / 15；映射单测 | `src/components/chart/chart-locale.ts` / `src/components/rich-text-editor/editor-language.ts` / `docs/components/locale.md` + en / `scripts/governance/check-locale-keys.mjs` / 对应测试 | M4-2 ~ M4-4 |

### M5 移动端组件补全（4 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M5-1 | `SearchBar` 实现与测试 | 输入 / 清除 / 取消 / 提交 / 空态 / loading / 禁用；受控 `v-model`；复用 Input / InputGroup / Button，不引入新 primitive；单测覆盖四条路径 | `src/components/search-bar/` | 无 |
| M5-2 | `SearchBar` 文档 / 示例 / E2E / 矩阵 | 中英组件页 + 双语示例、侧栏 / 总览 / §5 / §11 / 画廊 / 矩阵 / a11y 夹具；E2E 覆盖清除 / 取消 / 提交 / 空态；**同步改写 `docs/guide/mobile.md` 的「库内不提供 SearchBar 组件」配方说明** | `docs/components/search-bar.md` + en / `docs/examples/search-bar/` + en / `docs/guide/mobile.md` + en / `test/e2e/search-bar.e2e.ts` / 登记面 | M5-1 |
| M5-3 | `List` + `NoticeBar` 实现与测试 | `List` 提供列表容器 / 空态 / 加载态；`NoticeBar` 提供通告条 / 关闭 / 图标语气；单测覆盖空态、关闭、插槽与禁用；**若新增内建文案（如关闭按钮可访问名），按当批 17 语补齐并同步 locale 台账** | `src/components/list/` / `src/components/notice-bar/` / `src/locale/*` / `docs/components/locale.md` + en（locale 小改动不计入文件数阈值） | 无 |
| M5-4 | `List` + `NoticeBar` 文档 / 示例 / E2E / 矩阵 | 中英组件页 + 双语示例、侧栏 / 总览 / §5 / §11 / 画廊 / 矩阵 / a11y 夹具；E2E 覆盖空态、关闭、窄屏 | 对应文档 / 示例 / `test/e2e/` / 登记面（按 8–12 文件计） | M5-3 |

### M6 移动端流畅度（2 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M6-1 | 性能探针与预算 | 记录首屏 / 长列表 / 动画帧 / 包体读数与预算；探针可重复执行；超预算有门禁或显式记录 | `scripts/release/check-mobile-perf.mjs`（或等价）/ `docs/standards/testing.md` / 记录 | 无 |
| M6-2 | 触摸 / 滚动 / 键盘避让打磨 | 触摸反馈、滚动惯性、键盘避让的既有组件逐项核对；修复项有 E2E 或几何断言；真机未覆盖项登记 | `src/components/<候选>/` / `test/e2e/` / 记录 | 无 |

## 3. 非目标

- 不发布（`latest` 维持 `1.5.0`）；`1.6.0` 继续积压，发包须用户最终授权。
- 不实现 `IndexBar` / `Signature` / `Calendar` 事件视图 / `SwipeNavigate` / `NumberKeyboard` / `FloatingBubble`；`SwipeNavigate` 维持契约。
- 不引入 ICU 库；不改现有公共组件 API（新增组件除外）；不做全量视觉基线重冻结；不改下游仓库。
- 不在本阶段强制迁移全部计数文案到复数键（`fileChosen` 迁移按 M4-1 的触发条件另行评估）。

## 4. 执行顺序与提交

1. `M1-1` → `M1-2`（先建内容压力装置，后续修复有证据）。
2. `M2-1` / `M2-2`（日期时间缺陷先止血）。
3. `M3-1` → `M3-2`（审计后首批修正）。
4. `M4-1` → `M4-2` → `M4-3` → `M4-4` → `M4-5`（复数工具先行，语言批次按 3 + 2 + 2）。
5. `M5-1` → `M5-2`、`M5-3` → `M5-4`（组件与文档成对交付）。
6. `M6-1` / `M6-2` 可与 M4 / M5 并行。
7. 每条独立提交、独立 Review Gate；阶段收口执行长期任务门槛复核轮，并同步 `todo.md` / `roadmap.md` / `.session`。

## 5. Review Gate

- 登记批次按 `standard` 审计（范围、容量、条目四要素、载体同步、无预写完成态、排序留痕）。
- **复发约束**：§2.0 排序留痕为必填；条目验收须可复算（命令 / 复跑次数 / 计数）。
- 结论见归档前的登记审计记录。

## 6. 载体同步

- `todo.md`：当前进行中阶段 Phase 53、6 列进度表（6 行）、17 条原子条目表。
- `roadmap.md`：§1 当前态与阶段表 Phase 53 行。
- `governance/index.md`：第三十八轮评估与 Phase 53 登记行。
- `backlog.md`：移出已登记候选（移动端交互打磨 / 组件补全批次 / 日期时间两行 / 内容压力 / 动效审计 / 性能 / i18n 两行）；剩余移动端候选保留。
- `.session`：Phase 53、0 / 17（gitignored）。
