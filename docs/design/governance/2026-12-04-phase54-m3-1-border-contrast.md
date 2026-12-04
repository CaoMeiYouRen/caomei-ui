# Phase 54 M3-1：默认边框对比度 3:1 方案

> 时间：2026-12-04
> 性质：**只出方案不改 token**。复算现有边框对比度，区分「必需边界」与「装饰边界」，给出建议值 / 替代 token、影响组件清单与 WCAG 口径。
> 上游：[Phase 54 登记批次](./2026-12-04-phase54-registration.md) §2 M3-1；[内容压力记录](./2026-12-03-phase53-content-stress.md) §3（1.24:1 基线）。

## 1. 现状复算

| token / 面 | 值 | 对白底 `#fff` | 对 elevated `#f7f7f8` | 结论 |
| :--- | :--- | ---: | ---: | :--- |
| `--caomei-color-border`（亮） | `#e5e7eb` | **1.24:1** | **1.16:1** | 装饰性，低于 3:1 |
| `--caomei-color-control-border`（亮） | `#8a8b8d` | **3.41:1** | **3.19:1** | 已达 3:1 |
| `--caomei-color-border`（暗） | `#2a2a2e` | 1.38:1（对 `#0b0b0d`） | 1.25:1（对 `#17171a`） | 装饰性，低于 3:1 |
| `--caomei-color-control-border`（暗） | `#67676a` | **3.49:1**（对 `#0b0b0d`） | **3.17:1**（对 `#17171a`） | 已达 3:1 |

复算口径：WCAG 相对亮度公式，前景 / 背景取实际消费面；亮色面取 `--caomei-color-bg` 与 `--caomei-color-bg-elevated`，暗色面同。`#8a8b8d` / `#67676a` 正是现有 `control-border`。

**关键事实**：多数表单控件与 Button / Paginator 的**必需边界已经走 `control-border`**（`src/styles/field-shell.css` 的 `--caomei-field-border-color`）。但 `color-border` 的 79 处声明中仍有 **7 个声明点**属于控件边界或状态载体（见 §3.1），并非全部是装饰面。因此「默认边框不到 3:1」既不等于「全部必需边界不达标」，也不能反过来断言「只剩装饰面」。

## 2. WCAG 口径

- **1.4.11 Non-text Contrast（AA）**：UI 组件与「理解内容所必需的图形对象」对相邻颜色需 ≥3:1；**纯装饰性边界不适用**。
- 判定按**声明点**而非文件：
  - **必需边界**：移除后组件边界或状态不可辨识（输入框外框、复选框 / 单选 / 开关控件盒、滑块轨道、可调整分隔条、进度填充与轨道的区分）。
  - **装饰边界**：移除后仍可通过背景、阴影、文字、位置辨识（面板外框、列表 / 表格行分隔、折叠面板分隔、浮层边缘、Toast 边缘、时间线、选项卡下划线）。
- 焦点指示另有 2.4.11（AA）与 2.4.13（AAA）要求，不在本方案内；现有 focus ring 使用 `--caomei-color-primary`，对白底 5.17:1，已达 AA。

## 3. 逐项核验

| 面 | 消费 token | 判定 |
| :--- | :--- | :--- |
| 字段外壳（Input / Select / DatePicker / TimePicker / Combobox / MultiSelect / Cascader / TreeSelect 等） | `field-shell.css` → `control-border` | **必需边界已达标**；各组件的 `color-border` 残留是**面板边缘**，属装饰 |
| Checkbox / RadioGroup / Switch / Slider / Paginator / Button | `control-border` | 已达标 |
| 面板边缘（Select / MultiSelect / Combobox / Cascader / DatePicker / TimePicker / ColorPicker / TreeSelect） | `color-border` | 装饰：面板有背景、阴影与锚点，边缘不承担识别 |
| 卡片 / 列表 / 表格 / 折叠面板 / 时间线 / 标签组 | `color-border` | 装饰：分隔与分区，不承担组件边界 |
| 浮层（Popover / DropdownMenu / ContextMenu / HoverCard / Toast / Tour / ActionSheet） | `color-border` | 装饰：阴影 + 背景已足够 |
| Tabs 下划线 / Menubar / Toolbar / NavBar / Tabbar / Breadcrumb / Stepper | `color-border` | 装饰：选中态另有主色 / 文本 / 位置线索 |
| Splitter 拖拽把手 | `color-border`（3px 分隔线）+ `text-muted` 60% 的 grip | **必需**：把手是交互控件的可见落点；分隔线对白底 1.24:1，grip 合成色 `#9a9fa6` 对 handle 背景 2.15:1（对白底 2.66:1），均低于 3:1 |
| ProgressBar 轨道 / Password 强度条轨道 | `color-border`（轨道） | 填充 `#2563eb` 对轨道 4.17:1，填充与轨道可辨；轨道对页面背景不承担识别，**维持装饰** |

**结论**：已识别 **8 处必需面**（§3.1 的 7 个声明点 + Splitter 把手），其余 45 个文件中的声明可按装饰豁免。全局替换会无差别加深 79 处声明，收益不足；但「只改 Splitter」也不足以覆盖全部必需面。

### 3.1 已识别的必需 / 待判定面

按 §2 的「移除后边界或状态不可辨识」定义，以下声明点不能按装饰豁免：

| # | 文件 / 行 | 用途 | 当前读数 | 判定 |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `picker/picker.vue:79` | 公开表单控件外壳；白底 + 仅边框轮廓，未走 `field-shell` | 1.24:1 | **必需**：应改用 `control-border` 或纳入 field-shell |
| 2 | `rating/rating.vue:197` | 空星底色，模板注释明确「始终可见」，承载评分状态 | 1.24:1（对白底） | **必需**：状态载体 |
| 3 | `carousel/carousel.vue:415` | 未选中指示点，承载页数与当前位置 | 1.24:1（对白底） | **必需**：状态载体 |
| 4 | `back-top/back-top.vue:145` | 自绘按钮，边框是唯一轮廓 | 1.16:1（对 elevated） | **必需**：控件边界 |
| 5 | `pinch-zoom/pinch-zoom.vue:474` | 自绘按钮，边框是唯一轮廓 | 1.24:1（对白底） | **必需**：控件边界 |
| 6 | `drag-sort/drag-sort.vue:283` | 自绘按钮，边框是唯一轮廓 | 1.24:1（对白底） | **必需**：控件边界 |
| 7 | `transfer/transfer.vue:269` | 自绘按钮，边框是唯一轮廓 | 1.24:1（对白底） | **必需**：控件边界 |
| 8 | `splitter/splitter-resize-handle.vue:86/122` | 拖拽把手分隔线 + grip | 1.24:1 / grip 对 handle 2.15:1 | **必需**：交互落点 |

- 以上 8 处分布在 8 个文件；其余 45 个含 `color-border` 的文件按 §3 的装饰豁免处理。
- 5 套主题预设（ink / caomei / forest / sakura / momei）的 `control-border` 按各自背景抽查：亮 3.32–3.50、暗 3.45–3.76，均 ≥3:1；本表读数按默认主题计算。
- `calendar-view` 的「今日」高亮使用 `color-border`，属辅助高亮、非操作状态载体，按装饰豁免；若后续审计要求状态可辨，再单独登记。

## 4. 方案对比

| 方案 | 做法 | 优点 | 代价 / 风险 |
| :--- | :--- | :--- | :--- |
| A 全局替换 | 把 `--caomei-color-border` 改为 `#8a8b8d` / `#67676a` | 一处改完 | 79 处声明 / 53 文件同时变重；卡片、分隔线、浮层全部加深，视觉层级被压平；视觉基线全量重冻结 |
| B 新增 `--caomei-color-border-strong` | 值 alias `control-border`，逐点替换 §3.1 的 8 处必需面 | 语义清晰；装饰层不动；后续可扩展 | token 数量 +1；需逐声明点替换与回归 |
| **C 逐点改用 `control-border`（推荐若实施）** | 8 处必需面直接消费 `control-border`，不新增 token | 零全局影响；复用已达标色值 | 8 个文件改动；组件级变量与全局 token 语义略分散 |
| D 不改 | 维持现状，把 §3.1 的 8 处登记为已知缺口 | 零成本 | 若审计判定为必需，则不达标；须在 Backlog 留触发条件 |

**推荐 C**（若获实施授权）：只替换 §3.1 的 8 处，**不改全局 `color-border`**。若用户希望保留统一入口，则用 B 新增 `--caomei-color-border-strong` 并只让这 8 处消费。

## 5. 影响组件清单

现状：`var(--caomei-color-border)` 共 **79 处声明 / 53 个文件**。按本轮核验：

| 分类 | 组件 / 文件 | 处置 |
| :--- | :--- | :--- |
| 必需（8 处 / 8 文件） | `picker` / `rating` / `carousel` / `back-top` / `pinch-zoom` / `drag-sort` / `transfer` / `splitter-resize-handle` | 改用 `control-border`（方案 C）或 strong token（B） |
| 已达标（不在 53 文件内） | 字段外壳（`field-shell.css`）、`checkbox` / `radio-group` / `switch` / `slider` / `paginator` / `button` | 不改 |
| 装饰（豁免，45 个文件） | 其余含面板边缘、卡片、列表、表格、浮层、导航分隔的文件 | 不改 |

> 文件级分组只用于排期；同一文件可能同时含必需与装饰声明（如 `progress-bar` 的轨道与填充），**不得按文件整组替换**。

## 6. 成本与验收（若实施 C）

| 项 | 估算 |
| :--- | :--- |
| 8 个文件改 token + 注释 | 0.5–1 人日 |
| 定向样式断言（亮暗，8 处） | 0.3–0.5 人日 |
| 文档（主题 token 表或组件页） | 0.2 人日 |
| **合计** | **1–1.7 人日** |

验收：

1. 8 处必需面在亮 / 暗下对相邻背景均 ≥3:1（实测计算样式）。
2. 其余装饰面零变化；视觉基线仅实际变化的受检面（见 M3-2）需要重冻结。
3. 只改 handle 背景时，grip 合成色 `#767a80` 对 handle 为 1.27:1，属把手内部装饰，不单独要求 3:1；第 1 条按把手整体对页面背景判定。
4. 不改变默认尺寸、间距与焦点环。

## 7. 结论

- **本阶段不改 token**：已识别 8 处必需面低于 3:1，其余 45 个文件可按装饰豁免；阶段性质只允许出方案，不做视觉改动。
- 若获实施授权，按方案 C 逐点替换 8 处；不做全局替换（A），也不建议只改 Splitter（覆盖不足）。
- 已识别但本轮不处置的 8 处应作为下一阶段 / [Backlog](../../plan/backlog.md) 的输入，不能以「装饰豁免」静默略过；本阶段不新增条目、不改 token。
- 立项触发：① 下游管理端有明确的非文本对比度验收；② 可访问性审计把上述任一边界判为必需；③ 用户批准视觉变更。
- 若未来确需全局调深，按方案 B 新增 strong token 并分批替换，同时按 M3-2 重冻结基线。

## 8. 复算

```bash
rg -n "color-border" src/styles/theme.css src/styles/field-shell.css
rg -c "var\(--caomei-color-border\)" src --glob '*.{vue,css}' | awk -F: '{s+=$2} END {print s}'
rg -l "var\(--caomei-color-border\)" src --glob '*.{vue,css}' | wc -l
rg -l "var\(--caomei-color-control-border\)" src --glob '*.{vue,css}' | wc -l
```
