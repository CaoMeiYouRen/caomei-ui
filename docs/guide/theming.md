# 主题定制

> 本页是使用向入口；token 全量、预设推导与对比度口径见[主题与样式](/design/theming)。

## 快速覆盖

```css
:root {
  --caomei-color-primary: #2563eb;
  --caomei-radius-md: 6px;
}
```

品牌色作为实底承载文字 / 图标时，需同时覆盖对应 tone 的 `-solid` 与 `-foreground`（如 `primary-solid` / `primary-foreground`）。

## 预设与暗色

- 预设：根元素 `data-preset="minimal|caomei|momei|sakura|forest|ink"`；缺省即 `minimal`。
- 暗色：`.dark`、`[data-theme="dark"]`，或 `data-scheme="auto"` 跟随系统；预设与暗色须挂在同一元素上。

## 组件级覆盖

组件消费 `--caomei-<component>-*` 钩子；常用钩子与优先级见各组件页「样式定制」与[下游样式覆盖指引](./overriding-styles.md)。

```css
.caomei-button {
  --caomei-button-height: 2.75rem;
}
```

## 相关页面

- [主题与样式（token / 预设 / 对比度）](/design/theming)
- [下游样式覆盖指引](./overriding-styles.md)
- [下游样式覆盖指引（英文）](/en-US/guide/overriding-styles)
