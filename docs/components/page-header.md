# PageHeader 页面头

管理端页面头：把面包屑、标题、描述与操作区收拢为固定四段式。纯展示与布局组件，不接路由，也不内建业务文案。

## 基础用法

`title` / `description` 提供缺省文本，`#breadcrumb` 与 `#actions` 放置导航与操作。窄视口下操作区自动换到标题下方，标题与描述按容器折行。

<demo
    vue="../examples/page-header/basic.vue"
    ssg="true"
/>

## 属性

| 属性 | 类型 | 默认 | 说明 |
|------|------|------|------|
| `title` | `string` | `''` | 标题文本；默认插槽优先 |
| `description` | `string` | `''` | 描述文本；`description` 插槽优先 |
| `headingLevel` | `1`–`6` | `1` | 标题层级；运行时越界值钳位到边界 |

## 插槽

| 插槽 | 说明 |
|------|------|
| `default` | 标题内容；优先于 `title` |
| `description` | 描述内容；优先于 `description` |
| `actions` | 右侧操作区；缺省时不渲染容器 |
| `breadcrumb` | 标题上方的面包屑区域；缺省时不渲染容器 |

## 交互与无障碍

- **语义**：根元素是 `<header>`，标题默认渲染为 `h1`。页面已有 `h1` 时用 `heading-level` 调整为 `h2`–`h6`，避免出现多个一级标题。
- **插槽优先**：`default` 覆盖 `title`，`description` 插槽覆盖 `description` 属性；只传其一即可。
- **空标题**：`title` 与默认插槽都为空时不渲染标题元素，描述与操作区仍可单独使用。
- **面包屑**：`breadcrumb` 只提供位置，不内建导航语义；请放入 `CaomeiBreadcrumb` 等导航组件并传入 `label`，让读屏可以定位导航区。
- **响应式**：标题与描述不省略，320px 下完整折行；操作区按可用宽度换行，不产生横向溢出。
- **每页一个**：页面头表达页面级标题，建议每个页面只放一个。

## 样式定制

| 变量 | 默认 | 说明 |
|------|------|------|
| `--caomei-page-header-gap` | `--caomei-space-3` | 面包屑与主体之间、标题与操作区之间的间距 |
| `--caomei-page-header-heading-gap` | `--caomei-space-1` | 标题与描述之间的间距 |
| `--caomei-page-header-actions-gap` | `--caomei-space-2` | 操作区内部间距 |
| `--caomei-page-header-title-size` | `--caomei-font-size-lg` | 标题字号 |
| `--caomei-page-header-description-size` | `--caomei-font-size-md` | 描述字号 |

<ComponentApi name="page-header" />
