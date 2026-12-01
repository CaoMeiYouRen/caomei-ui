# ColorPicker 颜色选择器

颜色选择器由色块触发按钮与浮层面板组成，面板内提供饱和度 / 明度区域、色相滑条与十六进制输入框；组合 Reka UI 的 ColorArea / ColorSlider / ColorField primitive，预设色板为自建单选组（`radiogroup` + `aria-checked`；Reka `ColorSwatchPicker` 未采用，见[设计规范 §7](../design/design-spec.md)）。

## 基础用法

通过 `v-model` 绑定颜色字符串，`label` 作为触发按钮的不可见可访问名。

<demo
    vue="../examples/color-picker/basic.vue"
    ssg="true"
/>

## 格式

`format` 决定 `v-model` 的序列化形式，支持 `hex`（默认，`#rrggbb`）、`rgb`（`rgb(r, g, b)`）、`hsb`（`hsb(h, s%, b%)`）。

模型接受 `#rgb` / `#rrggbb` / `#rrggbbaa`、`rgb()` / `rgba()`、`hsl()` / `hsla()`、`hsb()` / `hsba()` 形式的字符串；**具名色（如 `red`）、`oklch()` 等未支持**，会回退 `defaultColor`。解析边界：`rgb()` / `rgba()` 需逗号分隔，`hsl()` / `hsla()` 的饱和度与亮度需带 `%`；现代空格语法（如 `rgb(0 255 0)`、`hsl(120 100% 50%)`）不支持，同样回退 `defaultColor`。**透明度不支持**：带 alpha 的输入会被剥离为 6 位十六进制（`#rrggbb`）。空值或非法值展示 `defaultColor`（默认 `#ff0000`）且不写回模型。

<demo
    vue="../examples/color-picker/options.vue"
    ssg="true"
/>

## 面板与状态

- `inline`：直接内联展示面板，不渲染触发按钮与浮层。
- `swatches`：预设色板（`radiogroup` + `aria-checked` 的单选组，方向键 / Home / End 导航），点击即选中；不提供时不渲染色板。
- `showInput`：是否显示十六进制输入框，默认 `true`。
- `disabled` / `invalid`：禁用与校验失败态。

## 无障碍

- 触发按钮可访问名优先级为 `label` > 透传 `aria-label` > 内建「颜色」文案；`invalid` 时标注 `aria-invalid`。
- 面板内可聚焦控件（区域 / 色相 thumb、十六进制输入框、色板按钮）的**可访问名**与 `aria-roledescription` 均走内建 locale 文案；区域 thumb 的 `aria-valuenow` 与 `aria-valuetext` 同源（均由模型派生，为整数），色相 thumb 的 `aria-valuetext` 为 Reka 生成的裸数值；色板为 `radiogroup`（方向键 / Home / End 在组内循环移动并选中，选中项 `aria-checked` 随模型同步，roving tabindex 保证 Tab 只进入一次），按钮以色值作为名称。
- 键盘操作：区域 / 色相用方向键调整；色板用方向键 / Home / End 移动并选中；输入框回车或失焦提交。
- **已知限制**：色相 thumb 的 `aria-valuetext` 仍为 Reka 生成的裸数值（无本地化需求）。

## 从 PrimeVue 迁移

| PrimeVue | 本组件 |
| --- | --- |
| `format`（`hex` / `rgb` / `hsb`） | 同名（取值一致） |
| `inline` / `disabled` / `invalid` | 同名 |
| `defaultColor` | 同名 |
| 无 | `showInput`（输入框显示 / 隐藏）、`swatches`（自定义预设色板）与 `label` 为本库新增 |

**已知差异（有意）**：PrimeVue `format="hex"` 的 `v-model` 是**不带 `#`** 的 6 位十六进制，本库统一为标准 CSS 颜色字符串 `#rrggbb`（迁移时可移除补 `#` / 去 `#` 的适配）；`format="rgb"` / `"hsb"` 在 PrimeVue 为 `{ r, g, b }` / `{ h, s, b }` **对象**，本库统一为**字符串**（`rgb(r, g, b)` / `hsb(h, s%, b%)`）；alpha 通道不支持。

**未实现**：`appendTo`、`overlayClass` / `panelClass`（面板经 Portal 挂载，层级与外观由库管理）、`formControl`、`tabindex`。

> 迁移流程与通用陷阱见[从 PrimeVue 迁移](../guide/primevue-migration.md)。

## 移动端适配

- 320 / 390 / 768：portal 面板宽 `min(260px, 可用宽)`，始终落在视口内；可用宽足够时三档均为 260px 定宽（逐档读数见[移动端就绪矩阵](../guide/mobile-readiness.md)）。
- `inline` 形态改用 `min(260px, 100%)` 跟随容器，窄屏不撑破父级。
- 触摸目标：触发按钮高度取 `--caomei-control-height-md`，色相滑柄与区域拖拽点的命中区经不可见扩展维持 ≥24×24（P1 已交付）；`data-density="touch"` 下按钮与字号一并放大；面板经 Portal 挂到 `body`，祖先上的密度属性不作用于面板，需要时把属性挂在 `<html>`（见[移动端指南](../guide/mobile.md#触摸密度轴与尺寸覆盖)）。

<ComponentApi name="color-picker" />
