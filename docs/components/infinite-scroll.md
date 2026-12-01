# InfiniteScroll 无限滚动

列表滚动到底部时自动加载下一页。组件用 `IntersectionObserver` 观察一个 1px 哨兵，不接管滚动容器；`loading` / `finished` / `error` 三态由使用方控制，失败时显示重试入口。

## 基础用法

哨兵进入视口（默认提前 200px）且当前可加载时抛出 `load`；请求结束后更新 `loading` 与 `finished`。

<demo
    vue="../examples/infinite-scroll/basic.vue"
    ssg="true"
/>

## 状态机

- **idle**：等待哨兵进入视口；进入即抛 `load`。
- **loading**：不再重复触发；状态回到 idle 后会重新观察哨兵，若仍在视口内可继续加载。
- **finished**：不再触发，显示「没有更多了」。
- **error**：显示错误文案与重试按钮；点击抛出 `retry`，由使用方清空错误后继续加载。

## 与虚拟列表的边界

- 组件只负责「到达底部」信号，**不负责渲染或回收列表项**。大列表请把内容区换成 `DataView` / `TreeVirtualizer` 等虚拟化容器，并把哨兵放在其滚动内容之后。
- 自定义滚动根（如页面内的滚动面板）通过 `root` 传入该元素；缺省以视口为根。
- `rootMargin` 控制提前量；列表很短时 IntersectionObserver 会立即命中，需要在首屏避免无意义请求时由使用方判断。

## 交互与无障碍

- 哨兵 `aria-hidden="true"`，不进入可访问树。
- 加载中显示 `CaomeiProgressSpinner`；状态文案通过内建文案随语言切换。
- 失败态的重试入口是原生按钮，可键盘触发。

## 属性

| 属性 | 类型 | 默认 | 说明 |
|------|------|------|------|
| `loading` | `boolean` | `false` | 是否加载中 |
| `finished` | `boolean` | `false` | 是否已全部加载 |
| `error` | `boolean` | `false` | 是否加载失败 |
| `disabled` | `boolean` | `false` | 禁用自动加载 |
| `rootMargin` | `string` | `0px 0px 200px 0px` | 哨兵提前量 |
| `root` | `HTMLElement \| null` | `null` | 自定义滚动根；缺省为视口 |
| `loadingText` | `string` | 内建文案 | 加载中提示 |
| `finishedText` | `string` | 内建文案 | 加载完毕提示 |
| `errorText` | `string` | 内建文案 | 失败提示 |
| `retryText` | `string` | 内建文案 | 重试入口文案 |

## 事件

| 事件 | 载荷 | 说明 |
|------|------|------|
| `load` | — | 哨兵进入视口且当前可加载 |
| `retry` | — | 点击失败态的重试入口 |

## 插槽

| 插槽 | 说明 |
|------|------|
| `default` | 列表内容（哨兵之前） |
| `loading` | 自定义加载中区域 |
| `finished` | 自定义加载完毕区域 |
| `error` | 自定义失败区域 |

## 样式定制

| 变量 | 默认 | 说明 |
|------|------|------|
| `--caomei-infinite-scroll-status-height` | `0` | 状态区最小高度；需要固定占位时设置 |

<ComponentApi name="infinite-scroll" />
