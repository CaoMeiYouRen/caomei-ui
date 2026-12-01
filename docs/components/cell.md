# Cell 单元格

单元格是移动端列表的基本行：承载标题、描述、右值与前后插槽，点击语义交由宿主元素（`div` / `button` / `a`）承载。

## 基础用法

标题、描述与右侧值由属性提供，行高下限取 `--caomei-control-height-lg`（桌面 44px，`data-density="touch"` 下 52px），整行即命中区。

<demo
    vue="../examples/cell/basic.vue"
    ssg="true"
/>

## 插槽与宿主语义

- `#prefix` / `#suffix`：行首与右侧附加区域（图标、开关、徽标等）。
- `#title` / `#description` / `#value`：覆盖对应属性文案。
- `as` 取 `div`（默认）/ `button` / `a`：可点击行请使用 `button` 或带 `href` 的 `a`，由原生元素提供焦点、键盘与点击语义。
- `arrow` 显示右侧进入指示箭头（装饰性，对辅助技术隐藏）。

<demo
    vue="../examples/cell/slots.vue"
    ssg="true"
/>

## 点击与进入态

`as="button"` 时默认 `type="button"`，可用 `type` 切换为 `submit` / `reset`；`as="a"` 时透传 `href` 与 `target`。组件本身不绑定点击行为，选择、跳转与埋点由使用方在宿主元素上处理。

> `href` 是原生属性、原样透传：组件不校验 URL scheme，来自用户输入或 CMS 的链接请在应用层消毒后再传入。

## 无障碍

- 可点击行使用真实交互元素；`button` / `a` 自带键盘触达，不需要额外 `tabindex`。
- 标题、描述与右值都是普通文本，不引入标题层级；需要标题语义时用 `#title` 传入真实标题元素。
- 进入指示箭头为装饰性内容，已标记 `aria-hidden`。

## 样式定制

| 变量 | 默认 | 说明 |
| --- | --- | --- |
| `--caomei-cell-min-height` | `--caomei-control-height-lg` | 行高下限 |
| `--caomei-cell-padding-y` / `--caomei-cell-padding-x` | `--caomei-space-2` / `--caomei-space-3` | 行内边距 |
| `--caomei-cell-gap` | `--caomei-space-3`（窄屏 `--caomei-space-2`） | 行内分区间距 |

## 移动端适配

- 320 / 390 / 768 三档一致：行高下限取 `--caomei-cell-min-height`（回退 `--caomei-control-height-lg`，桌面 44px / 触摸密度 52px），整行即命中区（逐档读数见[移动端就绪矩阵](../guide/mobile-readiness.md)）。
- 标题、描述与值单行截断（省略号），窄屏不横向溢出；标签栏的均分由 `CaomeiTabbar` 承担。
- 需要更大触控密度时在祖先元素设置 `data-density="touch"`，行高与字号一并放大（见[移动端指南](../guide/mobile.md#触摸密度轴与尺寸覆盖)）。

<ComponentApi name="cell" />
