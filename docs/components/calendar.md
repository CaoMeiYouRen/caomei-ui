# Calendar 日历

月历选择组件（封装 Reka UI Calendar primitive），用于在页面内直接选择日期。对外统一使用原生 `Date`。

## 基础用法

通过 `v-model` 双向绑定；未选中时为 `null`。

<demo
    vue="../examples/calendar/basic.vue"
    ssg="true"
/>

## 选择范围

`minValue` / `maxValue` 限制可选日期，范围外的日期渲染为禁用态；`defaultValue` 用于非受控初始值（首次渲染的预选日期）。

<demo
    vue="../examples/calendar/min-max.vue"
    ssg="true"
/>

## 展示与行为

- `locale` 控制月份 / 星期文案与日期格式，**缺省跟随 `ConfigProvider` / `provideLocale` 的注入语言**；显式传入时以 prop 为准。
- `weekStartsOn` 指定每周起始日（0 为周日）；`weekdayFormat` 取 `narrow` / `short` / `long`，缺省按语言惯例推导（CJK 为 `narrow`，其余为 `short`）。
- `fixedWeeks` 固定 6 行，避免月份切换时高度跳动；`preventDeselect` 禁止再次点击取消选中。
- `disabled` 禁用整体；`readonly` 可聚焦但不可改值。

## 无障碍

- 键盘可达：方向键切换日期、Enter / Space 选中。
- 翻页按钮的可访问名取当前语言的「上个月 / 下个月」，可经 locale 注入切换。
- 日历容器的可访问名优先级为 `label` > 透传 `aria-label` > 当前语言的「日历」；未显式提供时保留 Reka 合成的月份上下文（`日历, <月份>`）。

## 从 PrimeVue 迁移

PrimeVue v4 的 `Calendar`（`DatePicker` 的历史别名，两者为同一组件）同时承担「内联日历」与「输入 + 面板」两种形态；本库拆为两个组件：内联用 `CaomeiCalendar`，输入形态用 `CaomeiDatePicker`。

| PrimeVue | 本组件 |
| --- | --- |
| `inline`（内联日历） | 改用 `CaomeiCalendar`（本组件即内联形态） |
| `minDate` / `maxDate` | `minValue` / `maxValue` |
| `disabled` / `readonly` | 同名 |
| `locale`（PrimeVue 侧为**全局 config**，非组件 prop） | `locale`（本组件为 prop；缺省跟随注入语言，显式值优先） |
| 无 | `weekStartsOn` / `weekdayFormat` / `fixedWeeks` / `preventDeselect`、`pagedNavigation`、`initialFocus`、`label`（可访问名）为本库新增 |

**未实现**：Calendar 不暴露 `selectionMode`；`multiple` / `range` 属 DatePicker（多选与范围选择，见 §7 与 [Backlog](../plan/backlog.md)）、`showOtherMonths` / `selectOtherMonths`、`numberOfMonths`、`disabledDates` / `disabledDays` / `maxDateCount`、`view`（月 / 年视图）、`showButtonBar`、`responsiveOptions` / `breakpoint`、`showOnFocus` 等。

> 迁移流程与通用陷阱见[从 PrimeVue 迁移](../guide/primevue-migration.md)。

## 移动端适配

- 320 / 390 / 768 三档一致：内联日历为 `inline-block` 内容定宽（约 198×213），不随视口缩放，也没有面板内滚动降级——浮层 + 滚动降级由 [DatePicker](./date-picker) 承担。
- 日期格边长取 `--caomei-control-height-sm`（默认 28px）、格内字号取 `--caomei-font-size-sm`，月份标题取 `--caomei-font-size-md`；`data-density="touch"` 下边长（36px）与字号一并放大（见[移动端指南](../guide/mobile.md#触摸密度轴与尺寸覆盖)）。
- 已知边界：容器宽 < 198px 时会撑出容器——使用方需保证容器 ≥ 198px 或自行约束宽度；未暴露多月份配置。

<ComponentApi name="calendar" />
