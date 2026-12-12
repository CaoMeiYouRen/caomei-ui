# Popover 浮层

浮层用于承载与触发元素相关的临时内容（说明、表单、操作），基于 Reka UI Popover 封装，由 `CaomeiPopover` 与 `CaomeiPopoverTrigger` / `CaomeiPopoverContent` / `CaomeiPopoverArrow` / `CaomeiPopoverClose` 组合使用。

## 基础用法

`CaomeiPopover` 通过 `v-model:open` 控制开合（默认非受控）；点击触发器开合，按 Esc 或点击面板外部关闭（`disableOutsidePointerEvents` 开启时外部点击 / 聚焦不关闭，见「组合件 API」节）。

> `class` / `style` 请落在触发器或内容上；根容器不渲染 DOM，其上的其余属性不会生效。

<demo
    vue="../examples/popover/basic.vue"
    ssg="true"
/>

## 弹出方向

`CaomeiPopoverContent` 支持 `side`（`top` / `right` / `bottom` / `left`）、`align`（`start` / `center` / `end`）与 `side-offset` / `align-offset`，并默认启用碰撞检测自动翻转（可用 `avoid-collisions="false"` 关闭）。

<demo
    vue="../examples/popover/placement.vue"
    ssg="true"
/>

## 箭头与关闭

`CaomeiPopoverArrow` 渲染指向触发器的箭头；`CaomeiPopoverClose` 渲染点击即关闭的按钮（无可见文本时用 `label` 提供可访问名）。

<demo
    vue="../examples/popover/rich.vue"
    ssg="true"
/>

## 模态

`modal` 默认 `false`（非模态浮层，不锁定页面滚动，避免滚动条消失引起布局跳动）；需要模态行为时设置 `modal`。

```vue
<CaomeiPopover modal>
  <CaomeiPopoverTrigger>打开</CaomeiPopoverTrigger>
  <CaomeiPopoverContent>模态浮层</CaomeiPopoverContent>
</CaomeiPopover>
```

## 无障碍

- 触发器为原生 `<button>`，输出 `aria-haspopup="dialog"`、`aria-expanded` 与 `aria-controls`。
- 面板为 `role="dialog"`，并通过 `aria-labelledby` 固定关联触发器的可访问名；可用 `aria-label` 覆盖面板名称（`aria-labelledby` 由组件接管，传入不会生效）。
- 打开后将焦点移入面板：存在可聚焦元素时聚焦首个元素，否则聚焦面板容器（`tabindex="-1"`）；关闭后焦点回到触发器；非模态下按 Esc 或点击外部关闭（`disableOutsidePointerEvents` 开启时外部点击 / 聚焦不关闭）。
- 面板挂载于 body（Portal），层级高于表单类浮层。

## 样式定制

样式基于 CSS variables，保持低特异性便于覆盖：

| 变量 | 默认 | 说明 |
|------|------|------|
| `--caomei-popover-z-index` | `1050` | 面板层级 |
| `--caomei-popover-width` | `max-content` | 面板宽度 |
| `--caomei-popover-min-width` | `12rem` | 面板最小宽度 |
| `--caomei-popover-max-width` | `min(20rem, 可用宽度)` | 面板最大宽度 |
| `--caomei-popover-padding` | `--caomei-space-3` | 面板内边距 |
| `--caomei-popover-bg` | `--caomei-color-bg-elevated` | 面板背景色 |
| `--caomei-popover-border` | `--caomei-color-border` | 面板描边色 |
| `--caomei-popover-radius` | `--caomei-radius-lg` | 面板圆角 |
| `--caomei-popover-shadow` | `--caomei-shadow-md` | 面板阴影 |
| `--caomei-popover-radius` | `--caomei-radius-lg` | 面板圆角 |
| `--caomei-popover-arrow-bg` | 面板背景色 | 箭头填充色 |
| `--caomei-popover-trigger-height` | `--caomei-control-height-md` | 触发器高度 |
| `--caomei-popover-trigger-gap` | `--caomei-space-1` | 触发器内图标与文本间距 |
| `--caomei-popover-trigger-padding-x` | `--caomei-space-3` | 触发器水平内边距 |
| `--caomei-popover-trigger-bg` | `--caomei-color-bg` | 触发器背景色 |
| `--caomei-popover-trigger-border` | `--caomei-color-control-border` | 触发器描边色 |
| `--caomei-popover-trigger-radius` | `--caomei-radius-md` | 触发器圆角 |

```css
.caomei-popover__content {
    --caomei-popover-max-width: 24rem;
    --caomei-popover-bg: var(--caomei-color-bg); /* 面板默认取抬升面，此处退回基础面 */
}
```

> 面板的背景与圆角均支持同类覆盖（例如 `--caomei-popover-radius: var(--caomei-radius-md)` 收小圆角）。

## 组合件 API

| 组件 | 关键属性 | 说明 |
|------|----------|------|
| `CaomeiPopover` | `modal`（默认 `false`），`v-model:open` | 根容器，控制开合与模态 |
| `CaomeiPopoverTrigger` | `disabled`、`unstyled` | 触发器，渲染为原生 `<button>`；`as-child` + `unstyled` 可复用自定义按钮而不继承内建外观 |
| `CaomeiPopoverContent` | `side`、`sideOffset`、`align`、`alignOffset`、`avoidCollisions`、`forceMount`、`disableOutsidePointerEvents` | 浮层面板，经 Portal 挂载 |
| `CaomeiPopoverArrow` | `width`、`height` | 指向触发器的箭头 |
| `CaomeiPopoverClose` | `label` | 点击关闭的按钮 |

`disableOutsidePointerEvents` 开启后，面板外的点击 / 聚焦不再关闭浮层，`Escape` 与触发器切换仍可关闭；关闭该配置后恢复既有口径（外部点击 / 聚焦照旧关闭）。打开态背景隔离（`inert` + `aria-hidden`，Tab 不进入背景）与本节开关无关，见「无障碍」节。

## 移动端适配

- 面板宽度按 `min(20rem, 可用宽)` 收敛（`--caomei-popover-max-width` 可覆盖），内容超出时纵向滚动；默认开启碰撞避让，面板落在可用视口内。
- 触摸设备建议用点击触发（默认即 click），不要把关键操作只挂在 hover 上。
- **已知边界**：面板不做「移动端转底部抽屉」，需要底部形态时改用 `ActionSheet` 或 `Drawer`。

## 从 PrimeVue 迁移

| PrimeVue | 本组件 |
| --- | --- |
| `<Popover>`（内容走**默认插槽**；另有 `#container` 插槽可替换整个容器） | `<CaomeiPopover>` + `<CaomeiPopoverTrigger>` / `<CaomeiPopoverContent>`（另有 `PopoverArrow` / `PopoverClose`） |
| 显隐（受控或内部状态） | `v-model:open`（默认非受控，点击触发器开合） |
| `dismissable`（默认 `true`） | 非模态浮层的默认行为（点击外部关闭）；`PopoverContent` 的 `disable-outside-pointer-events` 可解除 |
| `append-to` / `base-z-index` / `auto-z-index` / `breakpoints` | 未实现（面板经 Portal 挂到 `body`、层级由库管理、不支持断点宽度）；`@show` / `@hide` 事件可改为监听 `v-model:open` |
| `#container` 作用域内的 `closeCallback` / `keydownCallback` | `<CaomeiPopoverClose>`（可用 `as-child` 包裹自定义按钮） |
| `close-on-escape`（默认 `true`） | 默认行为（Esc 关闭）；**未暴露关闭 Esc 的开关** |

**命令式锚点改为声明式触发器（已定案，不提供命令式入口）**：PrimeVue 的 `ref.show(event)` / `toggle(event)` / `hide()` 以**事件坐标**为锚点打开面板；本库无命令式入口，等价写法是把**原来的触发按钮本身作为 `CaomeiPopoverTrigger`**——事件目标就是按钮，锚点与 `toggle(event)` 完全一致。`as-child` 复用自定义按钮时必须加 `unstyled`，否则内建触发器外观类（`caomei-popover__trigger`）会合并到子元素，与按钮自身的 padding / border / background 竞争。

```vue
<!-- PrimeVue：命令式，以事件坐标为锚点 -->
<Button icon="pi pi-bell" @click="toggle" />
<Popover ref="op"><!-- 内容 --></Popover>
```

```ts
const op = ref()
const toggle = (event: Event): void => op.value.toggle(event)
```

```vue
<!-- caomei-ui：原按钮即触发器，锚点一致 -->
<CaomeiPopover>
  <CaomeiPopoverTrigger as-child unstyled>
    <CaomeiButton variant="ghost" label="通知">
      <template #icon><CaomeiIcon :icon="Bell" /></template>
    </CaomeiButton>
  </CaomeiPopoverTrigger>
  <CaomeiPopoverContent><!-- 内容 --></CaomeiPopoverContent>
</CaomeiPopover>
```

逐方法落点：`toggle(event)` / `show(event)` → 该触发按钮作为 `CaomeiPopoverTrigger`；`hide()` → 关闭受控的 `v-model:open`，或用 `<CaomeiPopoverClose>`。需要由外部逻辑控制开合时仍保留触发器元素（面板位置取自触发器），用 `v-model:open` 接管开合即可。

**跨组件形态无法机械等价**：若浮层与触发按钮分别位于两个组件（典型写法是 `defineExpose({ show })` 后在调用处 `show(event)`），因 `CaomeiPopoverTrigger` 必须是 `CaomeiPopover` 的后代，需先做结构改写——把 `CaomeiPopover` 上移到两者的公共父级（或把触发按钮移入 Popover 子树），再用 `v-model:open` 控制开合。

<demo
    vue="../examples/popover/anchor.vue"
    ssg="true"
/>

> 迁移流程与通用陷阱见[从 PrimeVue 迁移](../guide/primevue-migration.md)。

<ComponentApi name="popover" />
