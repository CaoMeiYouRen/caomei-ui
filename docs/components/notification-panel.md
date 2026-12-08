# NotificationPanel 通知中心

铃铛触发器 + 通知列表（未读 / 已读）+ 空态 + 「全部已读」。文案全部由 props 提供，组件不内建业务文案；已读状态支持受控与非受控两种模式。

## 基础用法

`items` 提供通知条目，`read-ids` 受控已读集合；点击未读条目或「全部已读」时组件只发出事件，由父级回写。

<demo
    vue="../examples/notification-panel/basic.vue"
    ssg="true"
/>

## 属性

| 属性 | 类型 | 默认 | 说明 |
|------|------|------|------|
| `items` | `NotificationPanelItem[]` | `[]` | 通知条目；`read` 为条目的初始已读标记 |
| `readIds` | `string[]` | — | 受控已读 id 集合（`v-model:read-ids`）；显式传入即受控，与条目 `read` 取并集 |
| `open` | `boolean` | — | 受控开合（`v-model:open`） |
| `label` | `string` | `''` | 触发器可访问名；缺省回退到 `title` |
| `title` | `string` | `''` | 面板标题文本；面板可访问名由触发器关联 |
| `emptyText` | `string` | `''` | 空态文案；缺省且无条目时不渲染列表区 |
| `markAllLabel` | `string` | `''` | 「全部已读」文案；缺省或无未读时不渲染该按钮 |

## 事件

| 事件 | 载荷 | 说明 |
|------|------|------|
| `update:read-ids` | `string[]` | 已读集合变化；受控时父级须回写 |
| `update:open` | `boolean` | 开合变化 |
| `read` | `string` | 单条标记已读，载荷为条目 id |
| `read-all` | — | 全部标记已读 |

## 交互与无障碍

- **可访问名**：触发器由视觉隐藏文本与可见未读数组成（如「通知中心：3」）；未读为 0 时不显示计数。受 Reka Popover 约束，面板的可访问名由触发器关联（`aria-labelledby`），`title` 只作面板标题文本。
- **开合**：`v-model:open` 受控；缺省由组件内部维护。再次点击触发器、`Escape` 或点击面板外都会关闭。
- **已读状态**：`item.read === true` 或 id 命中 `read-ids` 即视为已读；未读数按两者合并计算。
- **全部已读**：按当前 `items` 的 id 集合回写 `read-ids`。分页 / 增量加载场景请由使用方在事件里合并既有集合。
- **键盘与读屏**：触发器、条目与「全部已读」都是原生 `button`；条目可聚焦、可回车触发。
- **读屏限制**：未读 / 已读只通过字重与圆点区分，圆点对读屏隐藏，组件不内建状态文案；需要播报状态时请在条目文案中体现。
- **空态**：无条目时只渲染 `emptyText`，不输出空列表与「全部已读」。

## 样式定制

| 变量 | 默认 | 说明 |
|------|------|------|
| `--caomei-notification-panel-z-index` | `--caomei-z-dropdown` | 面板层级 |

<ComponentApi name="notification-panel" />
