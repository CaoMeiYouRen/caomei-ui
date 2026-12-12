# VirtualList 虚拟列表

平面列表虚拟化容器：只渲染可视窗口附近的条目，适合上千行的日志、消息与结果列表。滚动容器高度与行高由使用方给定；选择、分页与异步加载仍由使用方承担，可与 `InfiniteScroll` 组合。

## 基础用法

<demo
    vue="../examples/virtual-list/basic.vue"
    ssg="true"
/>

```vue
<template>
    <CaomeiVirtualList
        aria-label="任务列表"
        :items="items"
        :item-height="44"
        height="16rem"
    >
        <template #default="{item, index}">
            <div class="row">
                #{{ index + 1 }} {{ item }}
            </div>
        </template>
    </CaomeiVirtualList>
</template>
```

- 行容器高度应与 `item-height` 一致，否则滚动定位会累积偏移。
- 默认插槽的根必须是**单个元素**：虚拟层只克隆首个非符号节点，并在其上写入 `data-index` 与定位样式。

## 动态行高与密度

<demo
    vue="../examples/virtual-list/dynamic.vue"
    ssg="true"
/>

```vue
<template>
    <CaomeiVirtualList
        :items="messages"
        :estimate-size="() => (compact ? 56 : 80)"
        height="18rem"
    >
        <template #default="{item, measureElement}">
            <article :ref="measureElement">
                {{ item.title }}
            </article>
        </template>
    </CaomeiVirtualList>
</template>
```

- `estimate-size` 支持数字与 `(index) => number`；数字变化会自动重测，回调引用变化也会由组件重测；只有闭包内部值变化而引用不变时才需显式 `measure()`。
- 内容高度参与计算时，把插槽给出的 `measureElement` 绑定到行根；行根由虚拟层注入 `data-index`，测量 ref 必须落在该根上。
- **密度契约**：纯 CSS 切换 `data-density` 不会改变行高估算。行高随密度变化时，使用方必须同步换传新的 `item-height` / `estimate-size`，或调用暴露的 `measure()`。

## 分组与粘性

提供 `groups` 后进入分组模式：按「分组头 + 条目」扁平行窗口化，`items` 被忽略（两者同时提供时告警一次，以 `groups` 为准）。

<demo
    vue="../examples/virtual-list/grouped.vue"
    ssg="true"
/>

- `#group-header` 插槽作用域为 `group` / `groupIndex` / `virtualItem`；缺省渲染 `label`。行根必须是单个元素，高度与 `groupHeaderHeight` 一致（默认头由组件写入行高）。
- `stickyGroupHeaders` 默认 `true`：当前分组头滚出视口后，顶部浮层显示该分组 `label`（`aria-hidden`、不拦截指针）。浮层仅在分组带 `label` 时出现；切组时直接替换，不做推挤动画。
- **索引语义**：默认插槽的 `index` 是组内局部下标；`scrollToIndex()` 与 `virtualItem.index` 使用包含分组头的扁平行下标。
- 全部分组的 `items` 为空时进入空态。`groups` 与 `items` 同时提供时以 `groups` 为准并告警一次；横向模式不支持分组。

## 属性

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | `[]` | 条目数据；只按下标窗口化；分组模式可省略 |
| `itemHeight` | `number` | `28` | 固定行高（px）；被 `estimateSize` 覆盖；横向时为列宽 |
| `estimateSize` | `number \| ((index: number) => number)` | — | 行高估算；优先于 `itemHeight`；横向时为列宽 |
| `overscan` | `number` | `12` | 可视区外额外渲染的行数 |
| `height` | `string \| number` | `'20rem'` | 滚动视口高度；数字按 px |
| `horizontal` | `boolean` | `false` | 横向虚拟化 |
| `empty` | `boolean` | `false` | 显式空态；`items` 为空时同样进入空态 |
| `emptyText` | `string` | 当前语言「暂无数据」 | 空态文案；`empty` 插槽优先 |
| `scrollbar` | `'auto' \| 'always' \| 'hover' \| 'scroll' \| 'glimpse'` | `'hover'` | 滚动条显隐策略 |
| `groups` | `readonly VirtualListGroup<T>[]` | — | 分组数据；提供后进入分组模式，`items` 忽略 |
| `groupHeaderHeight` | `number` | `36` | 分组头行高（px） |
| `stickyGroupHeaders` | `boolean` | `true` | 分组头滚出视口后在顶部显示当前分组（仅分组模式，需分组带 `label`） |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| `default` | 行内容；作用域 `item` / `index`（组内局部下标）/ `virtualItem` / `measureElement`，根必须单元素 |
| `group-header` | 分组头内容（仅分组模式）；作用域 `group` / `groupIndex` / `virtualItem`，根必须单元素 |
| `empty` | 自定义空态，替换 `emptyText` |

## 暴露方法

需要类型标注时使用 `VirtualListInstance`（泛型 SFC 不能直接取 `InstanceType<typeof CaomeiVirtualList>`）。

| 方法 | 说明 |
| --- | --- |
| `getVirtualizer()` | 底层虚拟化器；未挂载时返回 `undefined` |
| `measure()` | 重新测量所有行；行高变化后调用 |
| `scrollToIndex(index, options?)` | 滚动到指定下标；分组模式下为**扁平行下标**（含分组头）；`options.align` 支持 `start` / `center` / `end` / `auto` |
| `scrollToOffset(offset, options?)` | 滚动到指定偏移 |
| `getVirtualItems()` | 当前虚拟窗口 |
| `getTotalSize()` | 全部条目的总高度（横向时为总宽度） |

## 状态与边界

- 虚拟化只改变 DOM 是否存在，不改写 `items`；数据更新后窗口随滚动位置重算。
- `items` 为空或 `empty` 为真时进入空态，虚拟层不渲染；空态文案复用 `dataView.empty`，不新增 locale 键。
- 组件不接管选择、分页、异步加载与滚动位置受控；滚动位置只能经暴露方法命令式控制。
- 与 `List` 的分工：`List` 负责标题 / 加载 / 空态的普通容器，`VirtualList` 只负责窗口化；需要两者能力时把 `VirtualList` 放进 `List` 的默认插槽。
- 与 `TreeVirtualizer` 的分工：树形数据用 `TreeVirtualizer`，平面数据用 `VirtualList`。

## 无障碍

- 滚动视口默认可聚焦（`tabindex="0"`），可用方向键与 `PageUp` / `PageDown` 滚动；这是可聚焦滚动容器的浏览器原生行为。
- 根元素默认为 `role="group"`，可透传 `role` / `aria-label` 覆盖，建议为列表提供可访问名。
- 焦点行滚出可视窗口时会被保留在窗口内，避免焦点元素被卸载。
- 列表语义（`list` / `listitem`）不内建：虚拟层固定渲染 `div`，需要列表语义时在行内自行承载。

## 移动端适配

- 根为 `width: 100%` 的定高容器，320 / 390 / 768 三档随容器收敛，高度由 `height` 决定。
- 触摸滚动与惯性由滚动视口承担；滚动条默认悬停显隐，窄屏不占布局宽度。
- 触摸密度下行高通常放大：按 `data-density` 切换 `item-height` 或调用 `measure()`，组件不会自动读取密度。

## 样式定制

| CSS 变量 | 默认 | 说明 |
| --- | --- | --- |
| `--caomei-virtual-list-border` | `--caomei-color-border` | 外边框颜色 |
| `--caomei-virtual-list-empty-bg` | `--caomei-color-bg` | 空态遮罩背景 |
| `--caomei-virtual-list-scrollbar-size` | `8px` | 滚动条粗细 |
| `--caomei-virtual-list-thumb` | 文本弱化色 60% | 滚动条滑块颜色 |

<ComponentApi name="virtual-list" />
