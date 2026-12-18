# InputNumber 数字输入框

数字输入框用于录入数值，支持范围限制、步进与小数精度。

## 基础用法

通过 `v-model` 双向绑定数值，类型为 `number | null`（清空时为 `null`）。

<demo
    vue="../examples/input-number/basic.vue"
    ssg="true"
/>

## 尺寸

通过 `size` 切换尺寸，支持 `sm` / `md` / `lg`。

<demo
    vue="../examples/input-number/sizes.vue"
    ssg="true"
/>

触摸设备上可在祖先元素设置 `data-density="touch"`，统一放大该子树内的控件高度、字号与内容型宽度上限；密度轴与 `size` 档位正交，详见[触摸密度轴](../guide/mobile.md#触摸密度轴与尺寸覆盖)。

## 范围、步进与精度

`min` / `max` 在失焦与步进时钳制取值；`step` 控制步进；`precision` 控制小数位数。

> 提交时机：输入在失焦或按 Enter 时提交 `v-model`，清空提交为 `null`。
> `step` 需大于 0，否则回退为 1；`precision` 需为 0–20 的整数（与 `minFractionDigits` / `maxFractionDigits` 同域：该值会进入 `Intl.NumberFormat` 的小数位选项，更大取值依赖 ES2023 Intl v3），超出按未提供处理、不取整。取整在失焦、Enter、步进与 Home / End 时生效，且先按精度取整再钳制到 `min` / `max`。
> 当 `min` / `max` 的小数位多于 `precision` 时，提交值会按 `precision` 取整，因此可能略小于边界值（不会越界）。
> 外部驱动的 `v-model` 变更会即时回填输入框。
> `name` 用于随原生表单提交，需将组件置于 `<form>` 内；表单外不会渲染隐藏输入。

<demo
    vue="../examples/input-number/step.vue"
    ssg="true"
/>

## 分组与小数位

`useGrouping`（默认 `true`）控制千分位等分组分隔符；`minFractionDigits` / `maxFractionDigits`（0–20 的整数）控制展示与取整的小数位，`precision` 优先于 `maxFractionDigits`。分组与小数点缺省跟随 `CaomeiConfigProvider` / `provideLocale` 的注入语言，可用 `locale` prop 覆盖。

<demo
    vue="../examples/input-number/format.vue"
    ssg="true"
/>

> `useGrouping` 默认 `true`（对齐 PrimeVue）；`minFractionDigits` 仅补零展示、不改变模型，`maxFractionDigits` 会同步把模型按该位数取整；两者非 0–20 整数时按未提供处理，`minFractionDigits` 大于 `maxFractionDigits` 时丢弃最小值以避免 `Intl` 抛错。
> 当 `precision` 大于 `maxFractionDigits` 时以 `precision` 为准（展示与取整一致）。
> 当外部模型或 `min` / `max` 的小数位多于 `maxFractionDigits` 时，展示会被按 `maxFractionDigits` 取整（例如 `max=1.005` 展示为 `1.01`）；模型值不变，且始终按 `min` / `max` 收口。

## 状态

`disabled` 禁用、`readonly` 只读、`invalid` 标记校验失败；`controls="false"` 隐藏增减按钮。

<demo
    vue="../examples/input-number/states.vue"
    ssg="true"
/>

## 无障碍

- `label` 用于无可见标签时提供可访问名，映射为 `aria-label`；`label` 优先级高于透传的 `aria-label`，未提供（或为空）时透传值生效。
- `invalid` 时输出 `aria-invalid="true"`。
- 输入为 `role="spinbutton"`，支持方向键步进、PageUp / PageDown 十倍步进、Home / End 跳至 `min` / `max`；`min` / `max` 映射 `aria-valuemin` / `aria-valuemax`。
- 增减按钮使用内建多语言标签（增加 / 减少），可通过 `increaseLabel` / `decreaseLabel` 覆盖；到达 `min` / `max` 时自动禁用，并支持长按连续步进。
- `class` 落在根元素；`required` 等原生属性透传到内部 `input`。

## 事件与暴露

除 `update:modelValue`（失焦或 Enter 时提交）外，还提供 `focus`、`blur`、`change`（载荷为规范化后的 `number | null`，失焦、Enter 与点击增减按钮时触发）；并通过 `defineExpose` 暴露 `focus()` / `blur()` 与内部 `inputRef`。

> 键盘方向键 / PageUp / PageDown 步进同样会更新 `v-model`，但不单独触发 `change`（`change` 仅在上述提交时机触发）。

> 宽度：默认 `width: 100%`，并由 `--caomei-input-number-max-width` 设可覆盖的 `max-width`（详见[主题与样式设计 §4.1](../design/theming.md)）；撑满所在列可覆盖该变量为 `none`。

## 从 PrimeVue 迁移

| PrimeVue | 本组件 |
| --- | --- |
| `use-grouping` | `useGrouping`（默认 `true`） |
| `min-fraction-digits` / `max-fraction-digits` | `minFractionDigits` / `maxFractionDigits`（0–20 整数；前者仅补零展示，后者同步取整模型） |
| `precision` | `precision`（优先于 `maxFractionDigits`） |
| `show-buttons` | `controls` |
| `min` / `max` / `step` | 同名 |
| 无 | `increaseLabel` / `decreaseLabel`（按钮可访问名）为本库新增 |

**未实现**：`mode`（`decimal` / `currency`）、`currency` / `currencyDisplay`、`prefix` / `suffix`、`format` / `localeMatcher`、`buttonLayout`、`incrementIcon` / `decrementIcon` 等图标定制。

> 迁移流程与通用陷阱见[从 PrimeVue 迁移](../guide/primevue-migration.md)。

## 移动端适配

- 320 / 390 / 768 三档 `width: 100%`，上限由 `--caomei-input-number-max-width` 或使用方容器决定（见上文宽度说明）；`data-density="touch"` 下该上限放开为 `none`（见[移动端指南](../guide/mobile.md#触摸密度轴与尺寸覆盖)）。
- 数字输入区 `flex: 1` + `min-width: 0` 先压缩；有步进按钮时外壳左右内边距为 0，按钮宽随组件可用宽度动态取值 `clamp(24px, 14%, min(控件高度, 44px))`（默认 `12rem` 上限下约 26.6px，宽容器放大到控件高度 / 44px 封顶，`--caomei-input-number-button-width` 可覆盖）：窄容器让位给数值区，默认 `12rem` 上限下 11 位分组数字（如 `40,000,000,000`）可完整显示；宽容器（尤其触摸密度铺满列时）按钮获得更大点击目标。窄屏不裁切按钮（逐档读数见[移动端就绪矩阵](../guide/mobile-readiness.md)）。

<ComponentApi name="input-number" />
