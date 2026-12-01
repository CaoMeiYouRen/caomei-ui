# PullRefresh 下拉刷新

在可滚动容器顶部下拉触发刷新。组件本身是滚动容器：只有 `scrollTop <= 0` 时接管手势，其余时刻交还原生滚动；刷新状态由 `v-model:refreshing` 受控，失败与完成走同一条回弹路径。

## 基础用法

把内容放进组件，并在 `refresh` 中开始异步请求；请求结束后把 `refreshing` 置回 `false`，指示区自动收起。

<demo
    vue="../examples/pull-refresh/basic.vue"
    ssg="true"
/>

## 状态与回弹

- **pulling**：下拉未达阈值，指示区高度跟随手指；松手回到 `idle`。
- **release**：达到阈值，提示切换为「松开刷新」。
- **refreshing**：松手后进入；父级请求成功或失败都把 `refreshing` 置 `false`，指示区以同一动画回弹。
- **禁用 / 刷新中**：`disabled` 或 `refreshing` 为真时不接管新手势。

## 与滚动边界协作

- 根是滚动容器，需由使用方给出高度（`max-height` / `height` / `flex` 约束均可）。
- `scrollTop > 0` 时不启动下拉，正常滚动不受影响；`overscroll-behavior-y: contain` 阻止刷新手势继续传播到页面。
- 纵向手势只在向下方向生效；上滑不会触发刷新。

## 交互与无障碍

- 指示区为 `role="status"` + `aria-live="polite"`，文案随状态切换。
- 刷新中显示 `CaomeiProgressSpinner`；`prefers-reduced-motion` 下关闭高度过渡。
- 鼠标 / 触控板走 Pointer 路径，同样可以下拉；纯键盘用户没有下拉入口，需要刷新按钮时由使用方在页面内提供（组件不吞掉普通点击）。

## 属性

| 属性 | 类型 | 默认 | 说明 |
|------|------|------|------|
| `refreshing` | `boolean` | `false` | 是否刷新中（`v-model:refreshing`） |
| `threshold` | `number` | `60` | 触发刷新的下拉距离（px） |
| `max` | `number` | `120` | 最大下拉距离（px） |
| `indicatorHeight` | `number` | `48` | 刷新中指示区高度（px） |
| `disabled` | `boolean` | `false` | 禁用下拉 |
| `pullingText` | `string` | 内建文案 | 下拉中的提示 |
| `releaseText` | `string` | 内建文案 | 达到阈值时的提示 |
| `refreshingText` | `string` | 内建文案 | 刷新中的提示 |

## 事件

| 事件 | 载荷 | 说明 |
|------|------|------|
| `refresh` | — | 达到阈值并松手，请求开始刷新 |
| `update:refreshing` | `boolean` | 刷新态变化（配合 `v-model:refreshing`） |

## 插槽

| 插槽 | 说明 |
|------|------|
| `default` | 可滚动内容 |

## 样式定制

| 变量 | 默认 | 说明 |
|------|------|------|
| `--caomei-pull-refresh-max-height` | `none` | 滚动容器最大高度；也可直接给根元素设置高度 |

<ComponentApi name="pull-refresh" />
