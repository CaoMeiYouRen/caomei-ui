# SearchBar 搜索栏

移动端搜索栏：输入框 + 清除 + 取消 + 回车提交，可选加载指示与空态插槽。组件只负责输入与动作，不承载结果列表；结果区由使用方在页面或 `empty` 插槽中渲染。

## 基础用法

<demo
    vue="../examples/search-bar/basic.vue"
    ssg="true"
/>

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiSearchBar } from 'caomei-ui'

const keyword = ref('')
</script>

<template>
    <CaomeiSearchBar
        v-model="keyword"
        placeholder="搜索任务"
        @search="(value) => console.log(value)"
        @clear="() => console.log('cleared')"
        @cancel="() => console.log('cancelled')"
    >
        <template #empty>
            暂无最近搜索
        </template>
    </CaomeiSearchBar>
</template>
```

## 属性

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `string` | `''` | 受控输入值（`v-model`） |
| `placeholder` | `string` | 当前语言「搜索」 | 输入框占位文案 |
| `disabled` | `boolean` | `false` | 禁用输入与取消 |
| `readonly` | `boolean` | `false` | 只读：不可输入，仍可聚焦与复制 |
| `loading` | `boolean` | `false` | 显示加载指示、设置 `aria-busy` 并禁用取消 |
| `clearable` | `boolean` | `true` | 有值时显示清除按钮 |
| `showCancel` | `boolean` | `true` | 是否显示取消按钮 |
| `cancelText` | `string` | 当前语言「取消」 | 取消按钮文本 |
| `ariaLabel` | `string` | 当前语言「搜索」 | 搜索输入的可访问名 |
| `name` | `string` | — | 原生 `name` |
| `autocomplete` | `string` | `'off'` | 原生 `autocomplete` |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `value: string` | 输入值变化 |
| `search` | `value: string` | 回车提交；禁用 / 只读时不触发 |
| `clear` | — | 点击清除按钮（值已由输入框清空） |
| `cancel` | — | 点击取消按钮；组件先清空输入，再抛事件 |
| `focus` / `blur` | `FocusEvent` | 输入框焦点变化 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| `empty` | 空输入且非加载态时显示的行内空态；结果列表仍由使用方渲染 |

## 状态与边界

- **提交**：只在输入框回车时抛 `search`；需要独立「搜索」按钮时，把它放在搜索栏外，或直接用 `Input` + `Button` 组合。
- **取消**：默认渲染并清空输入；不关闭页面、不接路由。需要「有内容才显示取消」时传 `:show-cancel="keyword.length > 0"`。
- **加载**：`loading` 只负责指示与禁用取消，不禁用输入，便于用户在请求期间继续修改关键词。
- **空态**：`empty` 插槽在 `modelValue` 为空且非加载态时渲染；空白字符按空值处理。空提交是否提示由使用方在 `search` 中决定。
- **文案**：复用既有 `transfer.search` / `confirm.cancel` / `input.clear` 文案，未新增 locale 键；需要品牌化时用 `placeholder` / `cancelText` / `ariaLabel` 覆盖。

## 无障碍

- 搜索输入带 `type="search"` 与可访问名（`ariaLabel` > 当前语言「搜索」），清除按钮沿用 `Input` 的当前语言「清除」。
- 取消是原生 `button`；加载时 `aria-busy="true"`，加载指示带当前语言「加载中」文案。
- 禁用 / 只读状态下原生属性与动作守卫同时生效，脚本触发也不会抛提交事件。

## 移动端适配

- 根为 `width: 100%` 的纵向容器，输入行 `min-width: 0`，320 / 390 / 768 三档随容器收敛，不横向溢出。
- 触摸密度：把搜索栏放在 `data-density="touch"` 子树内即可获得 44px 高度；不要单独放大输入框。
- 安全区与吸顶由页面壳层负责（见[移动端与响应式](../guide/mobile.md#搜索栏-searchbar)），SearchBar 自身不写固定定位。

<ComponentApi name="search-bar" />
