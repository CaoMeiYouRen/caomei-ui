# Message 提示条

提示条用于在当前页面内展示一条与上下文相关的反馈信息，并承载 **live region 播报**（内容层默认 `role="status"`，错误 / 警告场景可切 `role="alert"`）。

需要**内联常驻、加载时不播报**的提示框请用 [Alert 提示框](./alert)——它是本组件同一外观层的**语义预设包装**（静态档、变体去掉 `simple`），样式与 token 完全共用。

## 基础用法

通过 `title` / `description` 或默认插槽提供内容。

<demo
    vue="../examples/message/basic.vue"
    ssg="true"
/>

## 色调

通过 `tone` 切换语义色调，支持 `neutral` / `primary` / `success` / `warning` / `danger`。

<demo
    vue="../examples/message/tones.vue"
    ssg="true"
/>

## 变体

通过 `variant` 切换视觉变体，支持 `soft`（默认）/ `solid` / `outline` / `simple`（无背景、边框与内边距的行内形态，常用于字段校验提示）。

<demo
    vue="../examples/message/variants.vue"
    ssg="true"
/>

## 尺寸

通过 `size` 切换 `sm` / `md`（默认）/ `lg`，影响字号与内边距；`simple` 变体不消费内边距。

<demo
    vue="../examples/message/sizes.vue"
    ssg="true"
/>

触摸设备上可在祖先元素设置 `data-density="touch"`，统一放大该子树内的字号；密度轴与 `size` 档位正交，详见[触摸密度轴](../guide/mobile.md#触摸密度轴与尺寸覆盖)。

## 关闭与操作

`closable` 显示关闭按钮并抛出 `close`；`#actions` 插槽承载操作按钮。

<demo
    vue="../examples/message/closable.vue"
    ssg="true"
/>

## 无障碍

- 消息内容层默认 `role="status"`（礼貌播报），错误 / 警告场景可改为 `role="alert"` 立即播报，`role="none"` 则**不渲染 `role`**（不进 live region，用于静态常驻内容——`CaomeiAlert` 取此档）；该角色位于内容层，关闭按钮与 `#actions` 在 live region 之外，避免交互控件被并入播报。
- 只能以纯文本承载语义；若消息内需要交互控件，建议由使用方改用非 live region 的展示方式。
- 语义图标默认按 `tone` 选择并标记 `aria-hidden`；`#icon` 插槽内容同样视为装饰（整体 `aria-hidden`），如需承载语义请写在文本内容中。
- `closable` 时关闭按钮具备可访问名（默认「关闭」，可用 `closeLabel` 覆盖）。

## 样式定制

色板取自全局语义 token：soft / outline / simple 的**文本**使用 `--caomei-color-<tone>-text`（`neutral` 为 `--caomei-color-neutral-text`），soft 底色与 outline 边框仍用 `--caomei-color-<tone>`；`solid` 变体背景使用对应的 `--caomei-color-<tone>-solid`（`neutral` 为 `--caomei-color-neutral-solid`）。另有圆角覆盖钩子：

| 变量 | 默认 | 说明 |
|------|------|------|
| `--caomei-message-radius` | `--caomei-radius-md` | 圆角 |

```css
.caomei-message {
    --caomei-message-radius: 999px;
}
```

> 内建图标容器 `.caomei-message__icon` 按 1em 图标与标题首行居中对齐（`margin-top: 0.25em`）；自定义 `#icon` 尺寸不是 1em 时，请在插槽内容内自行设置对齐（如 `margin-top` / `align-self`），不要依赖内建边距。

## 从 PrimeVue 迁移

| PrimeVue | 本组件 |
| --- | --- |
| `severity` | `tone`（`success` → `success`、`info` → `primary`、`error` → `danger`、`warn` → `warning`、`secondary` / `contrast` → `neutral`；`secondary` / `contrast` / `info` 为**有损近似**） |
| `variant="outlined"` / `"simple"` | `variant="outline"` / `"simple"`；无 `variant` 时默认 `soft` |
| `size`（`small` / `large`） | `size`（`sm` / `md` / `lg`） |
| 默认插槽承载内容 | 默认插槽，另提供 `title` / `description` prop |
| `icon`（字符串图标名） | `icon` 布尔（按 `tone` 自动取图标）＋ `#icon` 插槽 |
| `closable` | `closable`（另有 `#actions` 插槽放自定义操作） |

**未实现**：`sticky` / `life`（自动消失的提示请改用 Toast）；`close-icon` / `close-button-props`。Message 无 `text` 变体（PrimeVue 官方仅 `outlined` / `simple`）。

> 迁移流程与通用陷阱见[从 PrimeVue 迁移](../guide/primevue-migration.md)。

## 移动端适配

- 320 / 390 / 768 三档随容器放宽：`width: 100%`，宽度由使用方容器决定（逐档读数见[移动端就绪矩阵](../guide/mobile-readiness.md)）。
- 图标与关闭按钮不压缩，正文占满剩余宽度并折行；关闭按钮以不可见扩展维持 ≥24×24 命中区（P0 已交付）。
- 字号取 `--caomei-message-font-size`（回退 `--caomei-font-size-md`），`data-density="touch"` 下随档位放大（见[移动端指南](../guide/mobile.md#触摸密度轴与尺寸覆盖)）。

<ComponentApi name="message" />
