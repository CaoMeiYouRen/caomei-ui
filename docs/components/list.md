# List 列表

列表容器：统一标题、内容区、加载态与空态，不约束子项形态。条目通常由 `Cell` / `CellGroup` 或自定义行组成；结果列表与分页仍由使用方渲染。

## 基础用法

<demo
    vue="../examples/list/basic.vue"
    ssg="true"
/>

```vue
<template>
    <CaomeiList title="最近任务">
        <CaomeiCell title="季度经营分析" description="更新于 10 分钟前" />
        <CaomeiCell title="移动端回归" description="更新于 1 小时前" />
    </CaomeiList>
</template>
```

## 属性

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | — | 列表标题；`header` 插槽优先 |
| `loading` | `boolean` | `false` | 加载态：显示指示器并隐藏默认插槽 |
| `empty` | `boolean` | `false` | 空态：非加载态时显示空态 |
| `emptyText` | `string` | 当前语言「暂无数据」 | 空态文案；`empty` 插槽优先 |
| `bordered` | `boolean` | `true` | 是否显示外边框与圆角 |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| `default` | 列表内容（`Cell` / 自定义行） |
| `header` | 自定义标题区，替换 `title` |
| `empty` | 自定义空态，替换 `emptyText` |
| `footer` | 页脚区（统计、加载更多等） |

## 状态与边界

- 加载态优先于空态：`loading` 为真时即使 `empty` 也为真，只显示加载指示。
- 组件不自动判断内容是否为空；由使用方通过 `empty` 明确表达，避免在插槽内容异步渲染时误判。
- 容器不接管滚动、分页或虚拟列表；caomei-ui 尚无平面列表虚拟化组件（虚拟化目前只有 `TreeVirtualizer`，候选登记见 [Backlog §1.11](../plan/backlog.md#_1-11-高级组件候选-管理端与效率向)）。临时可用 `reka-ui` 的 `ScrollAreaRoot` + `ScrollAreaViewport` + `ScrollAreaVirtualizer` 自备虚拟容器，长列表也可放在 `InfiniteScroll` 内。
- 文案复用既有 `dataView.empty` / `progress.loading`，未新增 locale 键。

## 无障碍

- 加载态设置 `aria-busy="true"`，状态区为 `role="status"`，读屏会播报当前语言的「加载中」。
- 空态是普通文本容器，不进入 live region；需要即时播报时由使用方在更新后自行提示。
- 标题区不强制标题层级；需要页面标题语义时在 `header` 插槽内放 `<h2>` / `<h3>`。

## 移动端适配

- 根为 `width: 100%` 的纵向容器，320 / 390 / 768 三档随容器收敛。
- 触摸密度：整块列表放在 `data-density="touch"` 子树内，`Cell` 的行高与命中区随密度放大。

<ComponentApi name="list" />
