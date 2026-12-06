# Avatar 头像

头像用于展示用户或实体的图像，未提供图片或加载失败时显示回退内容，基于 Reka UI Avatar 封装。

## 基础用法

通过 `src` 提供图片、`alt` 提供替代文本；未提供 `src` 或加载失败时显示回退内容。`loading` / `decoding` / `crossorigin` / `referrerpolicy` 原样透传给内部 `<img>`，根节点不受影响。

<demo
    vue="../examples/avatar/basic.vue"
    ssg="true"
/>

## 尺寸与形状

通过 `size` 切换尺寸（`sm` / `md` / `lg` / `xlarge`），`shape` 切换形状（`circle` / `square`）。

<demo
    vue="../examples/avatar/sizes.vue"
    ssg="true"
/>

四档边长 / 字号分别为 `sm` 24 / 12px、`md` 32 / 14px（默认）、`lg` 40 / 16px、`xlarge` 64 / 20px。与 PrimeVue（默认预设 Aura）的档位不是一一对应，其他尺寸用 `--caomei-avatar-size` 覆盖（见「样式定制」）：

| PrimeVue `size` | PrimeVue 边长 | 本库对应写法 |
| --- | --- | --- |
| `normal`（默认） | `2rem`（32px） | `size="md"`（默认） |
| `large` | `3rem`（48px） | 无内置档位：`--caomei-avatar-size: 48px` |
| `xlarge` | `4rem`（64px） | `size="xlarge"` |

> 上表 px 为 16px 根字号下的 `rem` 换算，PrimeVue 取值来自其默认预设（Aura）；本库 `sm`（24px）无 PrimeVue 对应档。

## 回退内容

回退内容按优先级取自：`#fallback` 插槽 → `fallback` 属性 → `alt` 首字符（大写）。`delayMs` 可延迟回退内容出现，避免图片加载瞬间闪现（需为正数，`0` 等同不延迟）。

<demo
    vue="../examples/avatar/fallback.vue"
    ssg="true"
/>

## 无障碍

- 图片输出 `role="img"` 并透传 `alt` 作为可访问名。
- 提供 `alt` 且未使用 `#fallback` 插槽时，回退内容以 `role="img"` + `aria-label="alt"` 暴露同一可访问名（可见回退文本仅作视觉呈现，可访问名以 `alt` 为准）；缺失 `alt` 时回退内容不输出角色，由可见文本承担语义。
- 使用 `#fallback` 插槽时组件不覆盖其语义，由插槽内容自行承担，插槽内可放交互元素。
- 建议始终提供 `alt`；纯装饰用途请在使用层包裹 `aria-hidden="true"`。

## 样式定制

样式基于 CSS variables，保持低特异性便于覆盖：

| 变量 | 默认 | 说明 |
|------|------|------|
| `--caomei-avatar-size` | 由 `size` 档位决定 | 头像边长（sm 24 / md 32 / lg 40 / xlarge 64） |
| `--caomei-avatar-radius` | `999px` | 圆角（`shape="square"` 时为 `--caomei-radius-md`） |
| `--caomei-avatar-bg` | `--caomei-color-bg-elevated` | 回退背景色 |
| `--caomei-avatar-color` | `--caomei-color-text-muted` | 回退文字色 |
| `--caomei-avatar-font-size` | 由 `size` 档位决定 | 回退文字字号（sm 12 / md 14 / lg 16 / xlarge 20） |

```css
.caomei-avatar {
    --caomei-avatar-size: 48px;
    --caomei-avatar-bg: #16a34a;
    --caomei-avatar-color: #ffffff;
}
```

`--caomei-avatar-size` 是覆盖钩子：`size` 档位只提供默认值，覆盖后仅改边长，字号仍取档位默认；需要等比例字号时一并覆盖 `--caomei-avatar-font-size`。

## 从 PrimeVue 迁移

| PrimeVue | 本组件 |
| --- | --- |
| `image` | `src` |
| `label` | `fallback`（缺省时取 `alt` 首字母大写） |
| `icon`（字符串图标名） | 未实现：改用 `#fallback` 插槽 + `@lucide/vue` |
| `size`（`normal` / `large` / `xlarge`） | `size`（`sm` / `md` / `lg` / `xlarge`；`xlarge` 对应 PrimeVue `xlarge`，`large` 48px 仍用 CSS 变量覆盖） |
| `shape`（`square` / `circle`） | 同名（`circle` / `square`） |
| `aria-label` / `aria-labelledby` | 透传；图片替代文本用 `alt` |

**已知差异（有意）**：默认 `shape` 为 `circle`（PrimeVue 默认 `square`）、默认 `size` 为 `md`（PrimeVue `normal`）；`delayMs`（回退内容延迟显示的毫秒数，Reka 语义）与 `#fallback` 插槽为本库新增。

> 迁移流程与通用陷阱见[从 PrimeVue 迁移](../guide/primevue-migration.md)。

## 移动端适配

- 320 / 390 / 768 三档一致：头像为定尺寸方盒（`--caomei-avatar-size`，`sm` / `md` / `lg` 取 24 / 32 / 40px，`xlarge` 取 64px），不随视口缩放（逐档读数见[移动端就绪矩阵](../guide/mobile-readiness.md)）。
- 无专属窄屏规则：位置、间距与裁切由使用方容器决定，`shape` / `fit` 在三档一致。
- 触摸目标：头像本身不是交互元素，命中面由外层（列表项、Cell、按钮）承担；`data-density="touch"` 不改变其尺寸。

<ComponentApi name="avatar" />
