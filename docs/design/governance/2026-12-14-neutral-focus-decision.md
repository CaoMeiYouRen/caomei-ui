# 文本录入控件中性焦点决策

> 时间：2026-12-14
> 性质：**设计决策记录**（焦点表达取舍），实现见 `src/styles/field-shell.css`、`src/styles/theme.css` 与相关组件。

## 1. 背景

用户反馈：点击 TimePicker 等文本录入控件会出现醒目的蓝色焦点框，且该现象在多个组件重复出现，怀疑存在全局样式。排查结论：

- 仓库**不存在全局 `:focus-visible` 规则**，85 处焦点环均为组件级声明。
- 浏览器对**可编辑元素**（`input` / `textarea` / 段位）在鼠标点击时也会匹配 `:focus-visible`；按钮 / 链接不会。因此「点一下就蓝框」集中在文本录入控件。
- 旧实现同时有「字段边框转主色」与「段位 2px 实底主色描边」，形成双重蓝色，视觉最重。

## 2. 其他组件库的做法（调研）

| 库 | 输入类焦点表达 | 关键细节 |
| --- | --- | --- |
| Ant Design 5 | `borderColor: activeBorderColor` + `boxShadow: activeShadow` | 主色边 + 主色低透明度光晕；`outline: 0`（`es/input/style/index.js` 的 `genActiveStyle`） |
| Element Plus | `box-shadow: 0 0 0 1px var(--el-input-focus-border-color) inset` | 1px 主色内边框，无外发光（`theme-chalk/el-input.css`） |
| MUI 7 OutlinedInput | 聚焦时 notched outline `borderWidth: 2`，颜色取 `palette[color].main` | 加粗边框模式，颜色可由 `color` 指定，默认 primary（`OutlinedInput.js`） |
| shadcn/ui | `focus-visible:border-ring` + `ring-ring/50`（3px alpha） | ring 为独立 token，当前主题默认中性；用半透明环而非实底框（`skills/shadcn/design-system.md`、`registry/.../input.tsx`） |

共性：成熟库的聚焦提示多为**1px 边框变化或半透明柔光环**，很少在控件内部再叠一圈实底描边；颜色多用品牌色，但 shadcn 已把 ring 抽象为可中性化的 token。

## 3. 决策

- **文本录入控件（字段壳、段位、原生输入）统一中性焦点**：
  - 字段：边框由 `control-border` 加深到 `color-text`，叠加 `--caomei-focus-glow`（文字色 12% 微光，仅装饰）。
  - 段位 / 日序：浅底 + 2px 中性下划线（`text-muted`），不使用品牌色框。
- **非文本控件（按钮 / 链接 / 单元格等）保留 `--caomei-focus-ring-*` 主色描边环**，浏览器仅在键盘聚焦时命中，不造成鼠标点击蓝框。
- 字段型触发器（DatePicker / TimePicker 浮层触发）与字段族一致，聚焦边 / 环取文字色，避免「蓝边 + 灰晕」混合。

## 4. 可访问性

- 字段聚焦边 `color-text` 对 `bg`：6 预设 × 明暗实测 **7.58–17.72:1**。
- 段位下划线 `text-muted` 对 `bg-hover`：**4.31–6.81:1**，满足 WCAG 1.4.11 的 3:1。
- 微光不单独承担可见性；`prefers-reduced-motion` 与 `forced-colors` 分支保留系统色 outline 兜底。

## 5. 边界与后续

- 下游若希望恢复品牌色焦点，覆盖 `--caomei-field-focus-border-color` / `--caomei-field-focus-shadow` 与 `--caomei-focus-glow` 即可，不需要改组件。
- 12 小时制 wheel 宽度上限、跨模式横向位移的守卫仍由 `component-geometry.e2e.ts` 跟踪。
