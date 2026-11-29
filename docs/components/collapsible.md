# Collapsible 折叠面板

单面板折叠：只需要一段可展开 / 收起的区域时使用本组件，不必为单个面板引入 `Accordion` 的多面板结构。基于 Reka UI 的 `Collapsible` 原语封装，提供触发器与内容两个插槽。

## 基础用法

默认非受控：点击触发器切换开合。内容在收起时默认卸载（`unmountOnHide` 默认 `true`）。

<demo
    vue="../examples/collapsible/basic.vue"
    ssg="true"
/>

## 受控开合

用 `v-model:open` 接管开合状态；父级不更新时组件不会自行展开。

<demo
    vue="../examples/collapsible/controlled.vue"
    ssg="true"
/>

## 禁用

`disabled` 禁用触发器，键盘与指针都不再切换。

<demo
    vue="../examples/collapsible/disabled.vue"
    ssg="true"
/>

## 自定义触发器与保留内容

`#trigger` 插槽可放任意内容；`unmount-on-hide="false"` 时收起保留内容（仍带 `hidden`），适合需要保留滚动位置或内部状态的场景。

<demo
    vue="../examples/collapsible/custom-trigger.vue"
    ssg="true"
/>

## 交互与无障碍

- **开合**：`v-model:open` 受控；显式传入 `open` 时组件只发 `update:open`，不自行改值；缺省由组件内部维护。
- **键盘**：触发器是原生 `button`，`Enter` / `Space` 切换；禁用时不响应。
- **语义**：触发器输出 `aria-expanded`，内容输出 `role="region"` 并以触发器 id 建立 `aria-labelledby`。`aria-controls` 不输出——Reka 的内容 id 在关闭态为空、展开后收起会残留旧 id，属不可靠引用。
- **可访问名**：根容器传 `label` 时授予 `role="group"` 并输出 `aria-label`；透传 `role` 优先。
- **卸载**：`unmountOnHide` 默认 `true`，收起时内容离开 DOM；置 `false` 时保留但隐藏。

## 属性

| 属性 | 类型 | 默认 | 说明 |
|------|------|------|------|
| `open` | `boolean` | — | 受控开合（`v-model:open`）；缺省由组件内部维护 |
| `disabled` | `boolean` | `false` | 禁用触发器 |
| `unmountOnHide` | `boolean` | `true` | 收起时是否卸载内容 |
| `label` | `string` | — | 根容器可访问名；提供时授予 `role="group"` |

## 事件

| 事件 | 载荷 | 说明 |
|------|------|------|
| `update:open` | `boolean` | 开合状态变化时触发 |

## 插槽

| 插槽 | 说明 |
|------|------|
| `trigger` | 触发器内容（渲染在原生 `button` 内） |
| `default` | 折叠内容 |

## 样式定制

| 变量 | 默认 | 说明 |
|------|------|------|
| `--caomei-collapsible-trigger-gap` | `--caomei-space-3` | 触发器内容间距 |

<ComponentApi name="collapsible" />
