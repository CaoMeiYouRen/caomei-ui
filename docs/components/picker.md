# Picker 滚轮选择器

通用滚轮选择器：单列或多列选项在固定高度区域内滚动，停下即吸附到最近项。与 `TimePicker` 的 wheel 模式**共用同一份滚轮交互**（吸附、动量收敛、方向键、程序化对齐），只是数据换成任意选项。

## 基础用法

`v-model` 是数组，长度与 `columns` 对齐；单列时就是长度为 1 的数组。未选择时各列回退到自己的首项，但**不写入模型**——只有用户交互才回写。

<demo
    vue="../examples/picker/basic.vue"
    ssg="true"
/>

## 多列与循环

多列各自独立滚动（不做级联重置）；`loop` 开启后方向键与点击在首末项之间回绕。

<demo
    vue="../examples/picker/multi.vue"
    ssg="true"
/>

## 交互与无障碍

- **吸附与动量**：`scroll-snap-type: y mandatory` 负责视觉吸附；逻辑在滚动停止 140ms 后按 `scrollTop / 行高` 四舍五入取最近项，触屏惯性滚动同样走这条路径。
- **程序化对齐**：模型变化时把选中项滚到中央，随后 200ms 内的滚动事件被忽略，避免「对齐」被当成用户选择。
- **循环的边界**：`loop` 作用于**键盘、点击与滚轮步进**（首尾相接）；触摸拖动 / 自由滚动不做无限循环——无限滚动需要在首尾复制多份选项，会让 `scrollTop` 与当前项语义脱耦，故作此取舍。
- **键盘**：每列是 `role="listbox"`、单一 Tab 停靠点；`↑` / `↓` 逐项、`PageUp` / `PageDown` 跨 5 项、`Home` / `End` 到首末项。
- **禁用与只读**：`disabled` / `readonly` 时不响应滚动落点判定、键盘、点击与滚轮步进。
- **行高与可见行数**：`itemHeight` 默认 36；未传 `visibleCount` 时按**所有列中最大选项数**有界自动取行数 `clamp(最大选项数, minVisibleCount, maxVisibleCount)`（默认 3–7 行，多列共用同一行数以保证列高与选中行对齐）：0–3 个选项 → 3 行，4 → 4，5 → 5，6 → 6，7 个及以上 → 7 行。显式传入 `visibleCount` 时固定该行数（正有限数生效并优先于自动与上下限；非正或非有限值按未传处理进入自动模式；适合表单等需要稳定页面高度的场景）；`minVisibleCount` / `maxVisibleCount` 仅作用于自动模式，需为正数，非法值回退默认，`maxVisibleCount < minVisibleCount` 时按下限收口。列高 = 行高 × 实际可见行数，上下各留 `(实际可见行数 - 1) / 2` 行空白，使首末项也能居中。实际可见行数建议取奇数；取偶数（包括自动结果的 4 / 6 行）时上下留白按公式仍为 `(实际可见行数 - 1) / 2` 行（如 4 → 1.5 行），列上下缘会各露出半行相邻项，选中项仍居中。`itemHeight` 必须与样式行高一致（`--caomei-picker-item-height` 同步取自该 prop），否则落点判定会累积偏移。

## 属性

| 组件 | 主要 props |
|------|------|
| `CaomeiPicker` | `v-model`、`columns`、`disabled`、`readonly`、`loop`、`itemHeight`、`visibleCount`、`minVisibleCount`、`maxVisibleCount`、`label` |
| `CaomeiPickerColumn` | `options`、`modelValue`、`label`、`disabled`、`readonly`、`loop`、`itemHeight`、`visibleCount` |

## 样式定制

| 变量 | 默认 | 说明 |
|------|------|------|
| `--caomei-picker-border` | `--caomei-color-control-border` | 整组描边 |
| `--caomei-picker-bg` | `--caomei-color-bg` | 整组底色 |
| `--caomei-picker-column-width` | `6rem` | 单列宽度 |
| `--caomei-picker-item-height` | 由 `itemHeight` 派生 | 行高，须与 prop 一致 |

<ComponentApi name="picker" />
