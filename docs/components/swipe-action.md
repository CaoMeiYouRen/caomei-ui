# SwipeAction 滑动操作

在列表行上左右滑动展开操作区，适合「完成 / 删除 / 收藏」这类行内高频操作。组件只负责手势、开合与动作插槽，动作语义由使用方决定；**键盘与读屏用户不必依赖手势**——动作按钮始终在 DOM 中，聚焦时会自动展开对应一侧（纯指针用户仍需滑动或使用外部按钮）。

## 基础用法

默认非受控：左滑展开行尾动作，右滑展开行首动作。`threshold` 控制提交所需距离，未达阈值会回弹。

<demo
    vue="../examples/swipe-action/basic.vue"
    ssg="true"
/>

## 受控开合

用 `v-model:open` 接管开合；两侧都声明插槽时，`open-side` 决定外部打开时落在哪一侧，手势切换会经 `update:open-side` 回写。

<demo
    vue="../examples/swipe-action/controlled.vue"
    ssg="true"
/>

## 禁用

`disabled` 时不再响应滑动，动作区与内容仍保持渲染；需要禁用动作按钮时由使用方在插槽内自行设置。

<demo
    vue="../examples/swipe-action/disabled.vue"
    ssg="true"
/>

## 交互与无障碍

- **手势**：横向方向锁定；纵向位移占优时立即放弃，让页面滚动接管。`pointercancel` 与轴向不符都会回弹，不改变原开合状态。
- **阈值**：抬手时按最终位移位置判定；从收起态打开需达到 `threshold`，已展开时反向滑过阈值即收起。
- **受控**：`v-model:open` 由父级写回；只传 `:open` 且无监听时按 Vue 模型语义作为本地初始值；父级拒绝写回时视觉回退到关闭态。
- **键盘兜底**：动作按钮始终在 DOM 中；聚焦动作区即展开并将焦点所在侧优先于 `open-side`，`Escape` 收起，展开时点击内容也会收起。
- **动作事件**：点击动作区抛出 `action`（`side` + 原始事件），默认随后收起；`auto-close="false"` 可保留展开。
- **可访问名**：两个动作区分别输出 `role="group"`，默认文案为「行首操作 / 行尾操作」；`start-label` / `end-label` 可覆盖。
- **触摸目标**：动作按钮的尺寸由插槽内容决定；移动端建议保持 ≥44×44。
- **连接处圆角**：内容与动作区在展开时紧贴，圆角应在**外层容器**统一裁切（示例把 `border-radius` + `overflow: hidden` 放在 `li` / 组件根上），内容行本身不要再设圆角，否则连接处会出现缝隙。
- **文本选择**：根节点默认 `user-select: none`，避免鼠标拖动变成选中文本；需要复制的文本请在内容元素上显式覆盖 `user-select: text`。
- **动画**：展开 / 收起过渡为 `--caomei-motion-duration-fast`（默认 120ms）的 `transform` 过渡；拖动过程中不设过渡，松手后按最终位移判定开合。桌面端鼠标拖动结束后浏览器会补发一次 `click`，组件在 350ms 内忽略该点击，避免「滑开即弹回」。

## 属性

| 属性 | 类型 | 默认 | 说明 |
|------|------|------|------|
| `open` | `boolean` | `false` | 受控开合（`v-model:open`） |
| `openSide` | `'start' \| 'end'` | — | 外部打开时优先展开的一侧；缺省仅行首插槽时用 `start`，否则 `end` |
| `threshold` | `number` | `48` | 提交所需滑动距离（px） |
| `actionWidth` | `number` | — | 动作区宽度（px）；缺省测量实际宽度，测量不到时回退到 `threshold` |
| `disabled` | `boolean` | `false` | 禁用滑动 |
| `autoClose` | `boolean` | `true` | 点击动作后是否自动收起 |
| `startLabel` | `string` | — | 行首动作区可访问名 |
| `endLabel` | `string` | — | 行尾动作区可访问名 |

## 事件

| 事件 | 载荷 | 说明 |
|------|------|------|
| `update:open` | `boolean` | 开合变化（配合 `v-model:open`） |
| `update:openSide` | `'start' \| 'end' \| null` | 当前展开侧变化 |
| `action` | `{ side, originalEvent }` | 点击动作区时触发 |

## 插槽

| 插槽 | 说明 |
|------|------|
| `default` | 行内容 |
| `start` | 行首动作（右滑展开） |
| `end` | 行尾动作（左滑展开） |

## 样式定制

| 变量 | 默认 | 说明 |
|------|------|------|
| `--caomei-swipe-action-content-bg` | `--caomei-color-bg` | 内容层背景；需与页面背景一致以遮住下层动作区 |

<ComponentApi name="swipe-action" />
