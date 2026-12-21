# Dialog 对话框

对话框用于在当前页面之上承载需要用户聚焦处理的内容，基于 Reka UI Dialog 封装。

## 基础用法

通过 `v-model:open` 控制显隐，`title` 作为无障碍名称（可省略，省略时回退内建「对话框」文案作为不可见可访问名），可用 `footer` 插槽放置操作按钮。

<demo
    vue="../examples/dialog/basic.vue"
    ssg="true"
/>

## 尺寸

通过 `size` 切换尺寸，支持 `sm` / `md` / `lg`（宽度上限 360 / 480 / 640px）。

<demo
    vue="../examples/dialog/sizes.vue"
    ssg="true"
/>

## 头部与关闭事件

`showHeader="false"` 时头部（标题区域与操作按钮：关闭 / 最大化）整体不渲染，适合完全自定义内容的浮层；此时 `title` 仅作为不可见可访问名保留。关闭按钮随头部一并移除，需自行提供关闭入口（或保留遮罩 / Esc 关闭）。`hide` 事件在对话框由打开转为关闭时触发——遮罩、Esc、关闭按钮与外部受控置假均计入。

<demo
    vue="../examples/dialog/headerless.vue"
    ssg="true"
/>

## 断点宽度

`breakpoints` 按视口宽度上限设置面板宽度：键为视口最大宽度（px），值为面板宽度。命中多个断点时以**最窄档**为准（与键顺序无关），未提供时按 `size` 档位宽度；语义与[响应式设计](../design/responsive.md)一致（统一 `width <=`）。键或值非法的条目会被忽略。

<demo
    vue="../examples/dialog/breakpoints.vue"
    ssg="true"
/>

## 最大化

`maximizable` 为真时头部显示最大化 / 还原按钮，点击在默认尺寸与全屏铺满态之间切换：全屏态铺满视口、圆角归零，内边距叠加 `--caomei-safe-area-*` 安全区，并暂时不应用 `breakpoints` 宽度规则；关闭后重新打开或把 `maximizable` 置为 `false` 都会恢复默认尺寸。按钮可访问名默认取内建「最大化」/「还原」文案，可用 `maximizeLabel` / `restoreLabel` 覆盖；`maximize` / `unmaximize` 仅在按钮切换时抛出，关闭 / 关闭 prop 的静默复位不抛事件。`showHeader="false"` 时头部不渲染，最大化按钮随头部一并隐藏。

```vue
<CaomeiDialog v-model:open="visible" title="文章详情" maximizable>
    <!-- 内容 -->
</CaomeiDialog>
```

## 行为选项

`closable` 控制关闭按钮；关闭按钮没有可见文本，内建提示默认开启，内容取 `closeLabel`（提示不影响 `aria-label` 与关闭行为；如需整体关闭提示，先在应用根部放置 `CaomeiTooltipProvider` 并设 `disabled`，见 [Tooltip](./tooltip.md)）；`closeOnOverlay` / `closeOnEsc` 控制点击遮罩与 Esc 是否关闭（提示打开时先按 Esc 关闭提示，再按 Esc 关闭对话框，与面板内浮层的分层语义一致）；`modal="false"` 时无遮罩、背景可交互且不锁定滚动（此时 `closeOnOverlay` 语义为点击对话框外部）。

<demo
    vue="../examples/dialog/behaviors.vue"
    ssg="true"
/>

部分内容可滚动时，标题与关闭按钮固定在对话框顶部，正文区域独立滚动。

### 提交中防止误关闭（recipe）

组件不提供内建 `busy` / `submitting` prop；由使用方的 `submitting` 状态同时约束关闭开关与提交按钮：

```vue
<script setup lang="ts">
const open = ref(false)
const submitting = ref(false)

// save 为业务保存函数（示例占位，实际使用时替换为真实请求）
async function submit() {
    if (submitting.value) return
    submitting.value = true
    try {
        await save()
        open.value = false
    } finally {
        submitting.value = false
    }
}
</script>

<template>
    <CaomeiDialog
        v-model:open="open"
        title="编辑项目"
        :closable="!submitting"
        :close-on-overlay="!submitting"
        :close-on-esc="!submitting"
    >
        <!-- 表单 -->
        <template #footer>
            <CaomeiButton :loading="submitting" :disabled="submitting" @click="submit">
                提交
            </CaomeiButton>
        </template>
    </CaomeiDialog>
</template>
```

`closable` / `closeOnOverlay` / `closeOnEsc` 同时绑定 `!submitting`，可阻止提交中通过关闭按钮、遮罩或 Esc 误关；提交按钮用 `loading` / `disabled` 防止重复提交。若需提交中保留关闭按钮、只禁用遮罩与 Esc，可仅绑定后两项。组件当前不新增 `busy` prop；该 API 候选仍在 [Backlog §1.1](../plan/backlog.md) 等待多仓确认。

## 触发插槽

除受控 `open` 外，也可通过 `trigger` 插槽传入触发元素（Reka `as-child`）：

```vue
<CaomeiDialog title="示例">
  <template #trigger>
    <CaomeiButton>打开</CaomeiButton>
  </template>
  内容
</CaomeiDialog>
```

## 无障碍与 SSR

- 基于 Reka UI：`role="dialog"`、焦点圈定、Esc 关闭、背景交互屏蔽；标题与描述分别关联 `aria-labelledby` / `aria-describedby`。
- `title` 可省略：省略或 `showHeader="false"` 时标题（与描述）转为视觉隐藏仍留在 DOM 中，保证可访问名非空（回退内建「对话框」文案），不会产生空属性。
- 模态打开时锁定页面滚动；Portal 内容仅客户端挂载，`open` 默认关闭时 SSR 无额外输出，可在文档站安全使用 `ssg`。

## 嵌套与层级

对话框未显式设置 `zIndex` 时按**打开顺序**自动分层：后打开的 Dialog / Drawer / ConfirmDialog 内容与遮罩高于先打开的，遮罩压暗父层；与模板中的声明顺序无关。外层里的 Select / DropdownMenu / Tooltip 等锚定浮层会跟随所属对话框抬升，但低于新层遮罩，因此随父层一起被压暗并拦截。

`zIndex` 是高级覆盖：仅在需要把某个实例固定到指定层级（或跨出自动顺序）时传入整数，内容取该值、遮罩取 `zIndex - 1`；首屏 / SSR 同时打开多个模态时，层序按客户端挂载顺序分配。
全局浮层（应用级常驻的主题开关 / 语言切换器等）不参与模态自动堆栈：自动第 2 / 3 层内容为 `1101` / `1201`，会盖住按 `1100` / `1200` 等字面量放置的全局浮层。累计层号 ≤9 内需要始终位于模态之上的全局浮层请改用 `--caomei-z-global` 档位（`2000`，见[设计规范 §2.5](../design/design-spec.md)，累计边界见 §2.5）。



对话框未显式设置 `zIndex` 时会自动分层：在已打开对话框内再打开对话框，内层内容与遮罩会自动高于外层，遮罩压暗外层；外层里的 Select / DropdownMenu / Tooltip 等锚定浮层也会跟随所属对话框抬升，不再需要手写 `!important` 或层级变量。需要完全控制时仍可传 `zIndex`（内容取该值、遮罩取 `zIndex - 1`）。

<demo
    vue="../examples/dialog/nested-layers.vue"
    ssg="true"
/>

## 样式定制

| 变量 | 默认 | 说明 |
| :--- | :--- | :--- |
| `--caomei-dialog-radius` | `--caomei-radius-lg` | 面板圆角 |
| `--caomei-dialog-shadow` | `--caomei-shadow-lg` | 面板阴影 |
| `--caomei-dialog-width` | 按 `size` / `breakpoints` 档位 | 面板宽度上限（窄屏仍按视口内收） |
| `--caomei-dialog-z-index` / `--caomei-dialog-overlay-z-index` | `1001` / `1000` | 内容 / 遮罩层级；由自动分层或实例级 `zIndex` 写入 |

## 移动端适配

- 窄屏（≤640px）宽度按 `calc(100vw - 2 × space-4)` 内收；平板沿用 `min(90vw, 480px)`（`size` 档位内收）。页脚按钮放不下时换行。
- 需要按视口改宽度时用 `breakpoints`，语义见上文「行为选项」；组件不监听视口，也不自动转全屏。
- 需要全屏能力时传 `maximizable`，由用户按钮切换最大化 / 还原；若需要始终全屏或自定义铺满样式，仍可由使用方覆盖 `width: 100%`、`max-height: 100dvh`、`border-radius: 0` 并处理安全区；遮罩与滚动锁在窄屏同样生效。

## 从 PrimeVue 迁移

| PrimeVue | 本组件 |
| --- | --- |
| `v-model:visible` | `v-model:open` |
| `header` | `title`（**可选**：缺省时以内建「对话框」文案作为不可见可访问名） |
| `show-header` | `showHeader`（默认同为 `true`；为 `false` 时头部整体不渲染） |
| `breakpoints` | `breakpoints`（键为视口最大宽度、值为面板宽度；命中多个时最窄档优先） |
| `maximizable` | `maximizable`（头部最大化 / 还原按钮；切换时抛 `maximize` / `unmaximize`） |
| `@hide` | `hide`（本组件无出场动画，契约为「`open` 由真转假」） |
| `dismissable-mask` / `close-on-escape` | `closeOnOverlay` / `closeOnEsc` |
| `block-scroll` | 未暴露：`modal="true"` 已锁定页面滚动（比 PrimeVue 默认更严格） |

**已知差异（有意）**：断点规则写在面板自身的 `<style>` 上、依赖源序 tie-break（下游需以更高特异性或 `!important` 覆盖），且要求消费方 CSP `style-src` 允许内联样式；其余有意差异见[设计规范 §7](../design/design-spec.md)。

**未实现 / 未暴露**：`draggable` / `position` / `appendTo`，以及 `show` / `after-hide` 等生命周期事件。

> 迁移流程与通用陷阱见[从 PrimeVue 迁移](../guide/primevue-migration.md)。

<ComponentApi name="dialog" />
