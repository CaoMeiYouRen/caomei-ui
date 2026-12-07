# NoticeBar 通告条

页面内常驻或可关闭的短通知：语义色调、图标、关闭与操作区。需要即时播报的反馈请用 `Message` / `Toast`；通告条只承担静态说明。

## 基础用法

<demo
    vue="../examples/notice-bar/basic.vue"
    ssg="true"
/>

```vue
<template>
    <CaomeiNoticeBar tone="warning" closable>
        磁盘空间不足 10%，请及时清理。
        <template #action>
            <CaomeiButton size="sm" variant="ghost">去清理</CaomeiButton>
        </template>
    </CaomeiNoticeBar>
</template>
```

## 属性

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `tone` | `'neutral' \| 'primary' \| 'success' \| 'warning' \| 'danger'` | `'primary'` | 语义色调，决定图标与边框 / 底色 |
| `icon` | `boolean` | `true` | 是否显示语义图标；`icon` 插槽优先 |
| `closable` | `boolean` | `false` | 是否显示关闭按钮 |
| `closeLabel` | `string` | 当前语言「关闭」 | 关闭按钮可访问名 |
| `label` | `string` | — | 通告条可访问名 |
| `open` | `boolean` | `true` | 受控可见性（`v-model:open`） |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `close` | — | 关闭按钮点击；`open` 同步置为 `false` |

## 插槽

| 插槽 | 说明 |
| --- | --- |
| `default` | 通告内容 |
| `icon` | 自定义图标，替换语义图标 |
| `action` | 右侧操作区（按钮 / 链接） |

## 状态与边界

- `warning` / `danger` 的根节点使用 `role="alert"`，其余使用 `role="status"`；需要强播报时让内容在挂载时即存在。
- `open` 受控：父级可写回 `false` 隐藏，也可再次置 `true` 重新显示；关闭按钮只抛 `close`，不销毁父级数据。
- 关闭 / 操作文案复用既有 `message.close` 等键，未新增 locale 命名空间。
- 通告条不吸顶、不定宽；需要吸顶放在 `Sticky` 或页面壳层内。

## 无障碍

- 关闭按钮为原生 `button`，可访问名取 `closeLabel` 或当前语言的「关闭」；命中区经 `.caomei-hit-target` 保证 ≥24×24。
- 图标区域 `aria-hidden="true"`，语义由文本与 `role` 承担；纯图标 + 无文本时请通过 `label` 给出可访问名。
- 长文本自动换行，不使用跑马灯；需要滚动公告请使用方自建并处理 `prefers-reduced-motion`。

## 移动端适配

- 根为 `width: 100%`，左右内边距对称，320 / 390 / 768 三档随容器收敛。
- 操作区与关闭按钮 `flex-shrink: 0`，长内容优先换行而不是挤压按钮。
- 触摸密度：放在 `data-density="touch"` 子树内时，字号 token 提升，关闭按钮的图标按 `1em` 随字号放大；不可见命中区固定取 `--caomei-hit-target-min`（24px），不随密度轴变化。

<ComponentApi name="notice-bar" />
