# 下一阶段范围评估（第三十八轮）：移动端补全、体验现代化与国际化二期

> 时间：2026-12-03
> 触发：用户 2026-12-03 就下一阶段方向提出：移动端组件仍不完整、拖拽左右滑动组件受控模式动画存疑、整体现代感 / 丝滑度不足、需要模拟真实用户使用的内容与视觉回归、`DatePicker` 内嵌时间输入文字被遮挡、`TimePicker` 无入口时两侧留白、继续扩容国际化 7 门语言、移动端性能需保证。
> 性质：**评估记录，不构成阶段登记**。本轮只盘点候选、给方案与成本，登记须用户明确决策；不新增阶段编号、不改公共 API。
> 基线：`master` = `c160ba40`（Phase 52 已归档、无进行中阶段、`latest` 1.5.0）。

## 1. 现状读数

| 面 | 读数 | 取证 |
| :--- | :--- | :--- |
| 移动端组件 | 文档「移动端组件」分组 **8** 个（ActionSheet / DragSort / InfiniteScroll / NavBar / PinchZoom / PullRefresh / SwipeAction / Tabbar）；另有 Cell / CellGroup / Sticky / SafeArea / Picker / Empty / Result 等跨分组能力 | `docs/components/index.md` §移动端组件；`src/components/` |
| 移动端缺口 | 无独立 SearchBar（配方）、List（配方）、NoticeBar（配方）、NumberKeyboard（不纳入）、FloatingBubble（不纳入）、IndexBar（配方优先）、Signature（条件触发）、Calendar 事件视图（条件触发）、SwipeNavigate（触发未满足） | [Backlog](../../plan/backlog.md) §1.5 / §3；[Phase 52 M2-1](./2026-12-03-phase52-m2-1-mobile-page-evidence.md) |
| 动效覆盖 | **99** 个组件目录中 **50** 个含 `transition`、**29** 个含 `@keyframes`；motion token 已存在（`--caomei-motion-duration-*` / `--caomei-motion-ease-*`），无「逐组件动效合理性」审计 | `rg -l "transition" src/components --glob '*.vue'` 等；`src/styles/theme.css` |
| 受控动画 | `SwipeAction` 受控示例在文档站实测有 120ms `transform` 过渡（0 → -72px 插值）；`prefers-reduced-motion: reduce` 下按设计关闭，文档站动效层未恢复该演示 → 系统「减弱动态效果」会表现为「受控无动画」 | 本地 Chromium 采样；`docs/.vitepress/theme/motion.css` |
| 日期时间缺陷 | `DatePicker` 内嵌 12 小时制时间输入的 AM/PM 下拉宽 **52px**（`3.25rem`），「下午」文字约 **28px** + 原生箭头约 16px + 内边距 8px = 52px，零余量；`TimePicker` 同类控件为 **60px**（`3.75rem`），有 8px 余量 | `src/components/date-picker/time-input.vue` / `src/components/time-picker/time-picker.vue`；本地测量 |
| `TimePicker` 留白 | 无右缘入口（input / wheel 模式）时字段宽 184px、段组 166px，左右各约 9px 空白；宽度按「有入口」档位对齐 | 本地测量；`time-picker.vue` §宽度策略 |
| 测试装置 | E2E **87** spec / 视觉基线 **54** 张 / a11y 预算 **104**；已有几何、对比度、浮层、响应式、视觉基线，**无**「长文案 / 伪本地化 / 200% 缩放 / 边框颜色遮挡」的真实内容压力装置 | `test/e2e/`、`test/visual/__screenshots__/`、`test/a11y/fixtures.ts` |
| 国际化 | 10 门语言 / 47 命名空间 / 139 键；二期 7 门评估已完成（4.5–6.5 人日、五批顺序、复数方案） | [Phase 52 M4-1](./2026-12-03-phase52-m4-1-i18n-phase2-evaluation.md) |
| 性能 | 无移动端性能基线（首屏、长列表、动画帧、包体分块）；构建体积由 `check:build` 守住下限，不覆盖运行时流畅度 | `scripts/release/check-build.mjs`；无 perf 脚本 |

## 2. 候选清单

| # | 候选 | 证据 | 重要 | 紧急 | 建议 |
| :-: | :--- | :--- | :-: | :-: | :--- |
| C1 | 真实用户内容压力回归装置（长文案 / 伪本地化 / 200% 缩放 / 边框颜色 / 遮挡） | 用户明确要求；AM/PM 遮挡已复现 | 4 | 3 | **排期（首批）** |
| C2 | `DatePicker` 内嵌时间输入修复或取舍（AM/PM 宽度、与 `TimePicker` 对齐） | 52px vs 60px、零余量 | 4 | 3 | **排期（首批）** |
| C3 | `TimePicker` 无入口时宽度留白 | 左右各约 9px | 3 | 2 | 延后（随 C2 一并） |
| C4 | 动效与「现代感」审计（token 一致性、状态过渡、焦点 / 悬停 / 加载 / 展开） | 50 / 99 含 transition、29 含 keyframes；无审计 | 4 | 2 | **排期** |
| C5 | 移动端交互打磨（触摸反馈、滚动惯性、键盘避让、手势协同） | 用户方向；真机仍未覆盖 | 4 | 2 | **排期** |
| C6 | 移动端组件补全（SearchBar 组件化 / List / NoticeBar / IndexBar / NumberKeyboard / FloatingBubble / Signature / Calendar 事件 / SwipeNavigate） | 用户方向；M2-1 页面级证据不足 | 4 | 2 | **排期（需先定范围）** |
| C7 | 国际化二期 7 门 LTR（`it` / `nl` / `pl` / `tr` / `vi` / `th` / `id`） | 用户明确要求；M4-1 已评估 | 4 | 2 | **排期** |
| C8 | 复数与插值能力（`Intl.PluralRules` + 词形键） | 二期 `pl` / 现有 `ru` 需要 | 3 | 2 | 条件触发（第二条计数文案或 pl 批次） |
| C9 | 移动端性能基线（首屏、长列表、动画帧、包体） | 用户明确要求 | 4 | 2 | **排期** |
| C10 | 跨内核 / 真机取证（Firefox / Safari / iOS `dvh` / 触摸惯性 / OTP） | Phase 52 未覆盖边界 | 3 | 2 | 延后（随 C1 / C5） |
| C11 | `SwipeAction` 受控动画「无动画」复核 | 本地实测有动画；疑似 reduce-motion | 2 | 1 | **快速评估（已复现为非缺陷）** |

**候选覆盖声明**：本轮 11 项均有落点；C1–C10 为待决策方向，C11 已给出复核结论（不单列阶段条目）。无静默豁免。

## 3. 主线草案（不构成登记）

> 本节是候选 → 主线的唯一映射口径；其余节只引用，不重复列举候选。

### 方案 A：体验与国际化先行（推荐）

| 主线 | 候选 | 原子条目（草案） |
| :--- | :--- | :--- |
| M1 真实用户内容压力回归 | C1 | 装置与伪本地化夹具；遮挡 / 对比度断言；声呐面登记 |
| M2 日期时间体验收口 | C2、C3 | `DatePicker` 内嵌时间取舍与修复；`TimePicker` 宽度；12h/24h 一致性 |
| M3 动效与现代化审计 | C4、C11 | 动效 token / 状态过渡审计；受控动画复验与回归；边框 / 颜色 / 焦点细节清单 |
| M4 国际化二期 | C7、C8 | 7 门语言（五批或一次）；复数 / 插值（按决策） |
| M5 性能基线 | C9 | 移动端性能探针；预算与回退 |

**构成**：5 条主线 / 约 **12** 条原子条目（3 + 3 + 3 + 2 + 1）。**移动端组件补全（C6）留待下一阶段**，先用 M1 的装置与 M3 的细节审计积累证据，避免再次「无页面证据先做组件」。

### 方案 B：移动端优先

| 主线 | 候选 | 原子条目（草案） |
| :--- | :--- | :--- |
| M1 移动端组件补全 | C6 | SearchBar 组件化 / List / NoticeBar；IndexBar / Signature / Calendar 取证；手势协同 |
| M2 移动端交互打磨 | C5 | 触摸反馈、滚动惯性、键盘避让 |
| M3 真实用户回归 | C1 | 装置 + 内容压力 |
| M4 日期时间收口 | C2、C3 | 同方案 A |
| M5 性能基线 | C9 | 同方案 A |

**构成**：5 条主线 / 约 **12** 条条目；国际化二期顺延到下一阶段。适合「移动端缺口优先于语言覆盖」的判断。

### 方案 C：全量混合

- 方案 A 的 M1–M5 + 方案 B 的 M1–M2：**6 条主线 / 约 16–18 条条目**；超出建议 15 条，须在登记记录说明拆分判断，风险是体验、组件、语言三线同时铺开。

### 方案 D：国际化优先

- M1 国际化二期（7 语 + 复数）、M2 真实用户回归、M3 日期时间收口：**3 条主线 / 约 8 条条目**；移动端与动效顺延。适合近期有下游语言需求时。

## 4. 决策点

- **D1 下一阶段形态**：
  ① **方案 A：体验与国际化先行**（推荐；5 主线 / 约 12 条；移动端组件下一阶段）
  ② **方案 B：移动端优先**（5 主线 / 约 12 条；国际化顺延）
  ③ **方案 C：全量混合**（6 主线 / 约 16–18 条；须说明拆分）
  ④ **方案 D：国际化优先**（3 主线 / 约 8 条）
- **D2 `DatePicker` 内嵌时间输入去留**：
  ① **保留并对齐 `TimePicker`**（修 AM/PM 宽度、12h/24h 一致性；推荐）
  ② **移除内嵌时间**，日期与时间分开选择（`DatePicker` 只选日期，时间用 `TimePicker`）
  ③ **暂不投入**，只修文字遮挡、不做交互对齐
- **D3 移动端组件补全范围**（多选；默认 = ①②）：
  ① **SearchBar 组件化 + List + NoticeBar**（配方转组件，低风险）
  ② **IndexBar + Signature + Calendar 事件视图**（先补页面级证据，再决定实现 / 配方）
  ③ `NumberKeyboard`（此前判不纳入，须用户改判）
  ④ `FloatingBubble`（此前判不纳入，须用户改判）
  ⑤ `SwipeNavigate`（维持契约，不实现）
- **D4 国际化二期节奏**：
  ① **7 门一次落地 + 复数能力同步**（推荐；约 5–7 人日）
  ② 先 5 门（`it` / `nl` / `vi` / `th` / `id`），`pl` / `tr` 与复数后置
  ③ 只做复数 / 插值，语言扩容后置
- **D5 真实用户测试范围**：
  ① **内容压力 + 200% 缩放 + 对比度 + 遮挡断言**（推荐；接 `test/e2e` / a11y）
  ② 只做人工自测清单（低成本，不可持续）
  ③ 扩为全量视觉基线（成本高，需重冻结）

## 5. 默认落定（无需单独提问）

- 本阶段**不发布**；`1.5.0` 维持，`1.6.0` 继续积压；发包须用户最终授权。
- `SwipeAction` 受控动画：本地实测有 120ms 过渡；`prefers-reduced-motion: reduce` 下按设计关闭。不按缺陷立项，仅在 C4 审计中补一条回归用例。
- `TimePicker` 无入口留白属外观优化，随 C2 一体处理，不单独开条目。
- C10 跨内核 / 真机取证不单独占主线，随 C1 / C5 执行并留记录。
- 国际化二期沿用 M4-1 的五批顺序与内建 `Intl.PluralRules` 方案；不引入 ICU 库。

## 6. 非目标（本轮评估）

- 不登记阶段编号、不改 `todo.md` / `roadmap.md` 当前阶段。
- 不实现任何候选、不改组件 API、不新增依赖。
- 不重启已判定不纳入的 `NumberKeyboard` / `FloatingBubble`（须 D3 明确改判）。
- 不发布、不做全量视觉基线重冻结、不改下游仓库。

## 7. 复算

```bash
# 移动端组件与文档
rg -n "## 移动端组件" -A 20 docs/components/index.md
# 动效覆盖
rg -l "transition" src/components --glob '*.vue' | wc -l
rg -l "animation:|@keyframes" src/components --glob '*.vue' | wc -l
# 日期时间宽度
rg -n "period-width" src/components/date-picker/time-input.vue src/components/time-picker/time-picker.vue
# 测试装置
ls test/e2e/*.e2e.ts | wc -l
find test/visual/__screenshots__ -type f | wc -l
```
