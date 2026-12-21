# 下游样式覆盖指引

本页面向把 caomei-ui 接进业务项目的开发者，说明**在不复制组件样式、不滥用 `!important`** 的前提下覆盖外观。

> `@layer` 的评估结论记录于[组件库 CSS `@layer` 策略评估](../design/governance/2026-11-24-phase43-m2-3-layer-strategy.md)（结论：**不落地**）；**覆盖口径以本页为准**。1.5.0 的消费方可见变化见[1.5.0 升级注意](../release-notes/1.5.0.md)。

## 覆盖顺序：先选轻的

1. **token**（首选）：`--caomei-*` 主题变量与 `--caomei-<组件>-*` 覆盖钩子。库内规则以 `var(--caomei-button-bg, var(--caomei-color-primary))` 这种「带默认回退」的形态读取，**不需要提高特异性**。两级变量的生效位置不同：
   - **全局语义 token**（`--caomei-color-*` / `--caomei-control-height-*` / `--caomei-space-*` / `--caomei-radius-*`）：定义在 `:root` 或任意祖先作用域都会生效（元素自身声明的那条会把继承值当默认回退读进去）。
   - **组件钩子**（`--caomei-button-bg` / `--caomei-button-height` 等）：若该钩子已被档位类（`--sm|md|lg`）或 `tone` 在**按钮元素自身**声明，祖先作用域的声明会被元素自身声明盖过（自定义属性的继承值永远输给元素自身声明，与特异性无关）。此时把它写在组件的根类上（如 `.social-btn { --caomei-button-height: 40px }`），或改覆盖档位来源 token（`--caomei-control-height-md`）。
2. **组件 API**：`variant` / `tone` / `size` / `wrap` / `block` / `rounded` 等已覆盖的形态优先用 API，而不是改样式。
3. **自定义类**：在组件根上加自己的类，用业务作用域把特异性抬到库规则之上（见下节）。
4. **`!important`**：最后手段，使用时须在应用侧登记回收条件（上游修复后删除，见下节「`!important` 使用与登记」）。

常用 token 类别：

| 类别 | 示例 | 说明 |
| :--- | :--- | :--- |
| 语义色 | `--caomei-color-primary` / `--caomei-color-danger-text` | 品牌色、文字色；预设见[主题与样式设计 §4](../design/theming.md) |
| 控件尺寸 | `--caomei-control-height-sm/md/lg` | 影响字段与按钮高度；`data-density="touch"` 会整体抬档 |
| 组件钩子 | `--caomei-button-bg` / `--caomei-popover-radius` | 组件专属；`--caomei-button-bg` 只被**实底**变体读取（`secondary` / `ghost` 走 `--caomei-button-text` / `--caomei-button-border`） |
| 间距 / 圆角 / 动效 | `--caomei-space-*` / `--caomei-radius-*` / `--caomei-motion-*` | 改动面大，建议只在应用根部覆盖 |

> 覆盖实底 / 状态色 token 后，**状态对比度由使用方负责**（等值改写不受影响，改色值需自行校验 WCAG）；预设与对比度口径见[主题与样式设计](../design/theming.md)。

## 根作用域与暗色双份（`html:root`）

主题在 `theme.css` 中声明于 `:root` / `[data-preset='minimal']` 与暗色块 `:is(.dark, [data-theme='dark'])`，这些选择器特异性均为 (0,1,0)；`data-scheme="auto"` 的系统暗色块与预设暗色块 `:is([data-preset='…'].dark, [data-preset='…'][data-theme='dark'])` 为 (0,2,0)，预设 + `data-scheme="auto"` 的系统暗色块 `[data-preset='…'][data-scheme='auto']:not(.light, [data-theme='light'])` 为 (0,3,0)。只在 `:root` 写覆盖与库规则**同档**，谁生效取决于样式源序；`html:root`（(0,1,1)）可以压过库的基色与暗色块（(0,1,0)），但压不过 (0,2,0) / (0,3,0) 的 auto 与预设 auto 块，需要按对应档位写更高特异性选择器（见下）。

暗色块会**重新声明**背景、文字、边框、主色等 token。因为 `html:root` 也会压过 (0,1,0) 的暗色块，只在亮色写一份覆盖会让亮色值在暗色下继续生效：自定义值随明暗变化时，**必须同时写暗色副本**（`html:root.dark, html:root[data-theme='dark']`，特异性 (0,2,1)）。暗色块不重声明的 token，或值不随明暗变化且有意保持同值时，才可用单份覆盖。

- **根选择器**：全局 token 覆盖统一用 `html:root`，不要只用 `:root`。
- **暗色双份**：亮色写一份 `html:root`，暗色写一份 `html:root.dark, html:root[data-theme='dark']`；两份都要写。
- **与预设同元素**：预设与暗色必须挂在同一元素（通常为 `<html>`）。同时使用预设时，用 `html:root[data-preset='…']`（(0,2,1)）与 `html:root[data-preset='…'].dark, html:root[data-preset='…'][data-theme='dark']`（(0,3,1)）压过预设的亮 / 暗块；不要只写 `[data-preset='…']`（与库同档）。
- **`data-scheme="auto"`**：基础 auto 暗色块是 `@media (prefers-color-scheme: dark)` 下的 `[data-scheme='auto']:not(.light, [data-theme='light'])`（(0,2,0)），暗色副本须同用 `html:root[data-scheme='auto']`（(0,2,1)）写在媒体查询内；同时使用预设时，预设 auto 暗色块为 (0,3,0)，须用 `html:root[data-preset='…'][data-scheme='auto']`（(0,3,1)）写在媒体查询内。
- **Portal 与 Teleport**：Dialog 内容、Select / AutoComplete 下拉会经 Portal 挂到 `body` 下，局部包装元素上声明的 token 不会继承过去；这类覆盖写到 `html:root`（共享 token）或传送元素自身的全局类 / 组件钩子上（见「常见组件覆盖示例」）。Toast 视口在 `CaomeiToastProvider` 宿主位置渲染（提示项经 Teleport 进入视口），局部祖先声明的 token 会沿 DOM 继承到视口与提示项；跨页共享的 Toast 覆盖仍建议写在 `html:root` 或 Provider 外层。

```css
/* 亮色 + 暗色两份；都写才不会在暗色下继续沿用亮色值。
   品牌色通常要连同实底 / 文本配对 token 一起覆盖：-solid（暗色块不重声明，单份即可）、
   -foreground 与 -text（暗色块会重声明，写暗色副本） */
html:root {
    --caomei-color-primary: #1da1f2;
    --caomei-color-primary-foreground: #fff;
    --caomei-color-primary-solid: #1da1f2;
    --caomei-color-primary-text: #1d4ed8;
}

html:root.dark,
html:root[data-theme='dark'] {
    --caomei-color-primary: #60a5fa;
    --caomei-color-primary-foreground: #0b0b0d;
    --caomei-color-primary-text: var(--caomei-color-primary);
}

/* 预设与暗色同元素时的更高特异性写法（-solid / -text 同理补齐） */
html:root[data-preset='caomei'] {
    --caomei-color-primary: #e63946;
}

html:root[data-preset='caomei'].dark,
html:root[data-preset='caomei'][data-theme='dark'] {
    --caomei-color-primary: #ff6b6b;
}

/* data-scheme="auto" 的系统暗色副本；预设 + auto 时改用 html:root[data-preset='…'][data-scheme='auto'] */
@media (prefers-color-scheme: dark) {
    html:root[data-scheme='auto'] {
        --caomei-color-primary: #60a5fa;
    }
}
```

> 覆盖实底 / 状态 token 后，暗色下的前景与背景对比度同样需要自行校验；配对 token 的完整口径见[主题与样式设计](../design/theming.md)（`-solid` / `-foreground` / `-text` 的职责划分）。

## 未分层与 `@layer`

库的 `theme.css` 与组件样式均**未分层**，且库不会切换到 `@layer`（评估结论见[组件库 CSS `@layer` 策略评估](../design/governance/2026-11-24-phase43-m2-3-layer-strategy.md)）。CSS 级联中，未分层的普通声明恒高于分层声明（与特异性无关），因此把覆盖规则放进 `@layer` 反而会输给库规则：

```css
/* 不生效：分层规则输给未分层的库规则，即使选择器特异性更高（(0,3,0) > 库根规则 (0,2,0)） */
@layer app-overrides {
    .app .page-actions .caomei-button { border-radius: 0; }
}

/* 生效：覆盖保持未分层；优先用 token，其次提高特异性 / :deep() */
.app .page-actions .caomei-button { border-radius: 0; }
```

- **覆盖规则保持未分层**：下游覆盖必须写在任何 `@layer` 之外；应用自身其它 CSS 仍可继续用 `@layer` 组织 reset / utilities。
- **不要依赖加载顺序**：未分层规则之间仍按选择器特异性与源序决定；稳定写法是 token、`html:root`、命中组件根类并加祖先作用域，或 scoped `:deep()`。
- **`!important` 不能作为跨层补救的默认手段**：分层反转规则会让优先级更难推断；先移出分层并按登记表处置（见「`!important` 使用与登记」）。

## 特异性基线（为什么「双类」不保证生效）

- 组件的根规则编译为 **类 + scoped 属性**，即 `.caomei-button[data-v-<hash>]` = **(0,2,0)**；尺寸 / 语气档位选择器用 `:where()` 归零，只声明变量。
- 下游的**双类**（`.caomei-button.social-btn`）同样落在 (0,2,0)，与库规则**同档**——谁生效取决于样式源序，而源序会随打包器、代码分割与 CSS 注入顺序（含基础层经 `sideEffects` 进入模块序）变化，**不保证**在升级后仍然成立。
- 库的**状态规则更高**：`:hover` / `:active` 是 `(0,4,0)`（`.caomei-button--primary[data-v-*]:hover:not(:disabled)`），`:disabled` / `:focus-visible` 与内部部件是 `(0,3,0)`。按 (0,3,0) 覆盖只能赢下静态根规则，**状态仍由库取胜**。

| 覆盖目标 | 库规则示例 | 库特异性 | 推荐做法 |
| :--- | :--- | :-: | :--- |
| 根盒 / 静态颜色 | `.caomei-button[data-v-*]` | (0,2,0) | (0,3,0) 起，或 `:deep()` 锚定祖先 |
| 组合形态（`--block` / `--icon-only`） | `.caomei-button--block[data-v-*]` | (0,2,0) | 同上 |
| 内部部件 | `.caomei-button--icon-only .caomei-button__icon[data-v-*]` | (0,3,0) | `:deep()` + 祖先再加一级（≥ (0,4,0)） |
| 换行档 `--wrap` | `.caomei-button--wrap:not(.caomei-button--icon-only)[data-v-*]` | (0,3,0) | (0,4,0) 起，或改 `--caomei-button-wrap-padding-y` / `--caomei-button-wrap-line-height` |
| `hover` / `active` | `.caomei-button--primary[data-v-*]:hover:not(:disabled)` | (0,4,0) | **优先改 token**（状态色由 token 经 `color-mix()` 派生，改 token 即覆盖三态） |
| `disabled` / `focus-visible` | `.caomei-button[data-v-*]:disabled` | (0,3,0) | 同上（`--caomei-disabled-opacity` / `--caomei-button-focus`） |

> `tone="neutral"` 的实底状态规则为 (0,5,0)（基类 + 语气类 + scoped 属性 + `:hover` + `:not()`）——**状态一律建议改 token**，不要在类上逐档比特异性。

```css
/* 不保证：与库根规则同为 (0,2,0)，靠源序取胜 */
.caomei-button.social-btn { border: 0 }

/* 生效（静态属性）：0,3,0，与源序解耦 */
.account-page .caomei-button.social-btn { border: 0 }

/* 生效（三态一起改）：优先动 token，别和状态选择器比特异性。
   实底换品牌色时同时给 --caomei-button-fg，字色与底色的对比度由使用方保证 */
.social-btn {
    --caomei-button-bg: #1da1f2;
    --caomei-button-fg: #fff;
}
```

```vue
<!-- 生效：scoped 只锚定祖先，`:deep()` 下钻到组件内部 -->
<style scoped>
.actions :deep(.caomei-button) {
    border-radius: var(--caomei-radius-full);
}
</style>
```

> 不要依赖「库后加载」这一隐性顺序前提：构建器、按需加载、CSS 注入位置与 resolver 的基础层 `sideEffects` 都会改变它。库内选择器一旦变更（例如把某条规则收进 `:where()`），顺序型覆盖会静默失效。

## 覆盖层级：token > 根类 > `:deep`

按目标选最外层、最稳定的入口，顺序固定为 **token → 组件根类 → `:deep()` → `!important`（登记）**：

| 目标 | 首选 | 次选 | 说明 |
| :--- | :--- | :--- | :--- |
| 颜色 / 状态 / 尺寸 / 圆角 / 间距 | 组件 token 或全局语义 token（`--caomei-*`） | 组件根类 + 祖先作用域 | 状态色优先改 token，避免与 (0,4,0) / (0,5,0) 状态选择器比特异性 |
| 宽度上限 / 布局开关 | 组件公开 token（如 `--caomei-select-max-width`、`--caomei-dialog-width`）或组件 prop（如 `tableStyle`） | 组件根类 + 祖先作用域 | 不要用 `:deep()` 直接改结构盒 |
| 组件根上的静态属性 | 根类 + 业务祖先（≥ (0,3,0)）或 scoped 根类（单根组件） | `:deep()` 锚定祖先 | 双类同档依赖加载顺序，不保证 |
| 内部部件（无 token 时） | scoped `:deep(.caomei-…__part)` 锚定祖先；全局样式用祖先 + 内部类 | 登记缺口，不承诺 BEM 冻结 | 元素层级 / 标签选择器不是契约 |
| 最后手段 | `!important` + 应用级登记表 | — | 写明回收条件，上游提供钩子后删除 |

> `:deep()` 只在 scoped / CSS Modules 样式块内编译；全局样式可直接写 `.app-scope .caomei-select__field .caomei-select`。诊断顺序：先看是否有 token / prop → 再决定是根类还是内部部件 → 最后才考虑 `!important`。

## 可执行示例：scoped 样式命中按钮根

**1.5.0 起**，未启用内建提示的 `CaomeiButton` 根节点就是 `<button>`（启用 `tooltip` 时仍是多根，见下），父组件的 scoped 规则可直接命中：

```vue
<script setup lang="ts">
import { CaomeiButton } from 'caomei-ui'
</script>

<template>
    <div class="actions">
        <CaomeiButton class="submit">
            提交
        </CaomeiButton>
    </div>
</template>

<style scoped>
/* 0,2,0（自定义类 + 父级 scope）→ 直接作用于按钮元素 */
.submit {
    width: 100%;
}
</style>
```

**启用 `tooltip` 时**根节点是按钮与提示面板构成的 Fragment（多根；触发器经 `as-child` 复用按钮本身，不额外产生元素），父级 scoped 规则没有落点，此时需 `:deep()`：

```vue
<style scoped>
.actions :deep(.caomei-button) { width: 100% }
</style>
```

> `:deep()` 只在 scoped / CSS Modules 样式块内编译；直接写进全局样式表不会生效。全局样式可用 `.actions .caomei-button`（`:deep()` 的必要性来自父级 scope，而非类名位置）。

## 常见组件覆盖示例

以下示例均只用公开 token / prop / 根类，不依赖内部类冻结；统一按未分层样式书写，自定义类为使用方自己的类名。需要随明暗变化的值按「根作用域与暗色双份」写两份。

### Select

`class` / `style` 落在字段外层 `.caomei-select__field`（限宽元素），触发器在内部 `.caomei-select`；`--caomei-select-max-width` 必须在字段外层或祖先声明。下拉面板由 Portal 挂到 `body`，选项色 token 写在 `html:root`。

```vue
<CaomeiSelect v-model="value" :options="options" class="status-select" />
```

```css
/* 字段外层：宽度与触发器表面 */
.status-select {
    --caomei-select-max-width: 100%;
    --caomei-select-radius: 999px;
    --caomei-select-bg: #f8fafc;
    --caomei-select-border: #cbd5e1;
}

html.dark .status-select,
[data-theme='dark'] .status-select {
    --caomei-select-bg: #0f172a;
    --caomei-select-border: #334155;
}

/* 下拉面板被传送到 body：选中项色写在根作用域，亮 / 暗各一份 */
html:root {
    --caomei-select-item-selected-color: #1d4ed8;
}

html:root.dark,
html:root[data-theme='dark'] {
    --caomei-select-item-selected-color: #93c5fd;
}
```

### DataTable

表格 token 写在组件根（自定义类落到 `.caomei-data-table`）；内层 `<table>` 的宽度 / 样式优先用 `tableStyle` prop，不要写 `.caomei-data-table__table` 深度选择器。

```vue
<CaomeiDataTable
    class="orders-table"
    :table-style="{ minWidth: '72rem' }"
    :columns="columns"
    :rows="rows"
/>
```

```css
.orders-table {
    --caomei-data-table-head-bg: #eef2ff;
    --caomei-data-table-row-hover-bg: #f5f3ff;
    --caomei-data-table-cell-padding-block: 12px;
    --caomei-data-table-pagination-justify: center;
}

html.dark .orders-table,
[data-theme='dark'] .orders-table {
    --caomei-data-table-head-bg: #1e1b4b;
    --caomei-data-table-row-hover-bg: #2e1065;
}
```

### Dialog

Dialog 内容传送到 `body`，组件 `class` 经 `$attrs` 落在 `.caomei-dialog__content`。尺寸 / 圆角 / 阴影用 `--caomei-dialog-*` 钩子写在全局（非 scoped）自定义类上；面板底色 / 文字走全局 token（`--caomei-color-bg-elevated` / `--caomei-color-text`），在 `html:root` 写亮暗双份。

```vue
<CaomeiDialog v-model:open="open" title="删除确认" class="danger-dialog">
    ...
</CaomeiDialog>
```

```css
.danger-dialog {
    --caomei-dialog-radius: 20px;
    --caomei-dialog-width: 560px;
    --caomei-dialog-shadow: 0 24px 64px rgb(15 23 42 / 24%);
}
```

### Button

颜色 / 圆角 / 尺寸用 `--caomei-button-*` 钩子写在按钮根类上（`class` 落到 `<button>` 根）；实底按钮改色时同时给 `--caomei-button-fg`，hover / active 默认由 `--caomei-button-bg` 派生。启用 `tooltip` 的多根场景改用祖先 + `:deep(.caomei-button)`（见上节）。

```vue
<CaomeiButton class="brand-action">保存</CaomeiButton>
```

```css
.brand-action {
    --caomei-button-bg: #1da1f2;
    --caomei-button-fg: #fff;
    --caomei-button-radius: 999px;
    --caomei-button-height: 40px;
}
```

### Tag

Tag 是单根 `<span>`，`class` 落在 `.caomei-tag`；尺寸 / 截断上限用 `--caomei-tag-*` 钩子写在根类上。语气色优先改全局语义 token（`--caomei-color-<tone>` / `--caomei-color-<tone>-text`，按 `html:root` 写亮暗双份；`neutral` 无强调色，仅有 `-solid` / `-text` 等，见[主题与样式设计](../design/theming.md)），不要复制每个语气块。

```vue
<CaomeiTag tone="success" class="status-tag">已发布</CaomeiTag>
```

```css
.status-tag {
    --caomei-tag-height: 28px;
    --caomei-tag-padding-x: 12px;
    --caomei-tag-label-max-width: 12rem;
}
```

### Message

Message 是单根 `<div>`，`class` 落在 `.caomei-message`；圆角 / 内边距 / soft 底色比例用 `--caomei-message-*` 钩子写在根类上，语气色优先改全局语义 token（`--caomei-color-<tone>` / `--caomei-color-<tone>-text`；`neutral` 无强调色，仅有 `-solid` / `-text` 等，见[主题与样式设计](../design/theming.md)）。

```vue
<CaomeiMessage tone="success" class="save-notice">保存成功</CaomeiMessage>
```

```css
.save-notice {
    --caomei-message-radius: 12px;
    --caomei-message-padding-inline: 20px;
    --caomei-message-soft-mix: 8%;
}
```

## `!important` 使用与登记

`!important` 是最后手段：只有上游确实没有 token / prop、且无法通过根类或 `:deep()` 稳定命中时才使用，并须在应用侧登记回收条件。

- **使用前先排除**：颜色 / 状态 / 尺寸 / 圆角 / 间距 / 宽度上限 / 层级分别用组件 token、语义 token、组件 prop（如 `tableStyle`、`zIndex`）核对一遍；弹窗、下拉等传送面先确认 token 是否写在 `html:root` 或传送元素自身（Toast 视口随 Provider 宿主位置，见上文）。
- **登记字段**：在应用自己的样式台账（或样式文件头注释）逐条记录：

| 位置（文件 / 选择器） | 覆盖目标 | 为何不能用公开入口 | 上游回收条件 | 复核日期 |
| :--- | :--- | :--- | :--- | :--- |
| `src/styles/overrides.scss` / `.legacy-form .caomei-select__field` | …… | …… | 上游提供 `--caomei-…` 钩子或修复版本 | YYYY-MM-DD |

- **回收纪律**：每次升级前按登记表复核；上游提供公开 token / prop 后立即删除 `!important`，不要把它固化为长期样式。本页示例不使用 `!important`。

## 内部类与结构：哪些是稳定契约

- **类名是当前的覆盖入口，但不是冻结面**：`caomei-<组件>`、`caomei-<组件>--<变体|档位>`（BEM）是覆盖时优先使用的选择器；按[版本与兼容策略](./version-policy.md)，DOM 结构与类名同属**非冻结面**——升级前请按当版发布说明复核，不要把它们当作永不变更的契约。
- **内部部件类名可见但不承诺稳定**：如 `.caomei-button__content`（文本承接层，承担单行截断 / 换行）。它属于组件 scope，父级 scoped 规则需要 `:deep()` 才能命中；内部结构调整时类名可能变化。
- **元素层级、兄弟顺序、标签名不是契约**：用 `div > button`、`button + span` 这类结构 / 标签选择器会在内部结构调整时静默失效。

## 反例清单

| 反例 | 问题 | 替代 |
| :--- | :--- | :--- |
| `div > button { … }` | 依赖元素层级与标签名 | 用组件类名 |
| `.caomei-button.caomei-button--primary { … }` | 复制库内部组合，档位改走 `:where()` 后会失配 | 用 `tone` / `variant` 或组件钩子变量 |
| 双类覆盖后依赖加载顺序 | 顺序变化即失效 | 抬到 (0,3,0) 或 `:deep()` |
| `!important` 无登记 | 上游修复后长期残留、难以回收 | 登记回收条件，随上游版本删除 |
| 直接改 `theme.css` 或复制组件样式 | 升级后与库脱钩 | 覆盖变量 |
| 在 `@layer` 内放覆盖规则 | 未分层规则会压过分层规则，导致覆盖反而失效 | 覆盖规则保持未分层（库当前也未分层） |

## 与升级注意的关系

1.4.0 起把表头与单元格文本包进 `CaomeiTooltipText`、把按钮文本改为单行截断，产生了一批需要下游适配的变化；`1.5.0` 又恢复了 Button / `CaomeiTooltipText` 的单元素根，并收窄了 Popover / Popconfirm 打开态的背景隔离面。**每次升级前请先读当版升级注意**，再决定是否回收 `:deep()` / `!important` 之类的临时写法：

- [1.5.0 升级注意](../release-notes/1.5.0.md)
- [1.4.0 升级注意](../release-notes/1.4.0.md)
- [版本与兼容策略](./version-policy.md)
