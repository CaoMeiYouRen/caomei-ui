# Toast 轻提示

轻提示用于对用户操作给出简短反馈，基于 Reka UI Toast 封装，并提供 `useToast()` 服务式调用。提示由视口内的可访问区域承载，支持自动关闭、滑动关闭、操作按钮与语义语气。

## 基础用法

在应用根部放置一次 `<CaomeiToastProvider>`，其**后代组件**再通过 `useToast()` 获取服务。

<demo
    vue="../examples/toast/basic.vue"
    ssg="true"
/>

`show()` 接收字符串或配置对象，返回该提示的 `id`。

```vue
<!-- App.vue：根部挂载 Provider -->
<script setup lang="ts">
import { CaomeiToastProvider } from 'caomei-ui'
</script>

<template>
  <CaomeiToastProvider>
    <RouterView />
  </CaomeiToastProvider>
</template>
```

```vue
<!-- 任意后代组件：获取服务 -->
<script setup lang="ts">
import { useToast } from 'caomei-ui'

const toast = useToast()

function save(): void {
  toast.show('操作已完成')
  toast.show({ title: '保存成功', description: '更改已同步到服务器。' })
}
</script>

<template>
  <button @click="save">保存</button>
</template>
```

> 组件样式随包自带；基础层由 resolver 或 `caomei-ui/nuxt` 模块注入（均默认开启），否则提示与视口缺少基础样式。
>
> `useToast()` 必须在 `CaomeiToastProvider` 的后代组件中调用。Provider 与调用方同层时会抛出明确错误；文档站示例由布局根部的 Provider 提供上下文。

## 语气

通过 `info` / `success` / `warning` / `danger` 快捷方法设置语义语气，分别对应中性、成功、警告、危险色；也可用 `show({ tone })` 显式指定。

<demo
    vue="../examples/toast/tones.vue"
    ssg="true"
/>

## 位置

`position` 控制视口停靠位置，支持 `top-left` / `top-center` / `top-right` / `bottom-left` / `bottom-center` / `bottom-right`，默认 `top-right`。可嵌套 Provider 覆盖局部位置。

<demo
    vue="../examples/toast/position.vue"
    ssg="true"
/>

## 重复提示去重（recipe）

`useToast` 不提供内建 `dedupeKey` / `update`；需要短时去重时在调用侧保留状态（例如同一错误 300ms 内只显示一次），已有提示仍用 `dismiss(id)` / `clear()` 管理：

```ts
const toast = useToast()
const recent = new Map<string, number>()

function notifyError(message: string): string | undefined {
    const now = Date.now()
    for (const [key, shownAt] of recent) {
        if (now - shownAt >= 300) recent.delete(key)
    }
    if (recent.has(message)) return undefined
    recent.set(message, now)
    return toast.danger({ title: '操作失败', description: message, duration: 6000 })
}
```

需要更新同一条提示时，可保存返回的 `id`，先 `toast.dismiss(id)` 再重新 `show`（没有内建 `update`）；`dedupeKey` / `update` API 仍在 [Backlog §1.1](../plan/backlog.md) 等待多仓确认。

## 操作与时长

配置对象的常用选项：

| 选项 | 类型 | 默认 | 说明 |
|------|------|------|------|
| `title` | `string` | — | 标题 |
| `description` | `string` | — | 描述文本 |
| `tone` | `'neutral' \| 'primary' \| 'success' \| 'warning' \| 'danger'` | `'neutral'` | 语气 |
| `type` | `'foreground' \| 'background'` | `'foreground'` | 屏幕阅读器播报优先级 |
| `duration` | `number` | Provider 的 `duration` | 展示时长（毫秒）；`<= 0` 或 `Infinity` 表示不自动关闭 |
| `closable` | `boolean` | `true` | 是否显示关闭按钮 |
| `action` | `{ label, altText?, onClick? }` | — | 操作按钮，点击后自动关闭 |

<demo
    vue="../examples/toast/action.vue"
    ssg="true"
/>

`dismiss(id)` 关闭指定提示，`clear()` 关闭全部提示。超出 `max`（默认 5）时丢弃最早的提示，`max` 调小会立即裁剪既有队列。

```ts
const id = toast.warning({ title: '已删除文件', action: { label: '撤销', onClick: undo } })
toast.dismiss(id)
toast.clear()
```

`title` 与 `description` 建议至少提供一项，否则会渲染为空壳提示。

## 样式定制

提示样式基于 CSS variables，保持低特异性便于覆盖：

| 变量 | 默认 | 说明 |
|------|------|------|
| `--caomei-toast-offset` | `--caomei-space-4` | 视口距屏幕边缘的距离 |
| `--caomei-toast-width` | `min(24rem, 100% - 2 * offset)` | 视口宽度 |
| `--caomei-toast-z-index` | `1100` | 视口层级 |
| `--caomei-toast-accent` | 随语气（`neutral` 或未命中语气类时回退 `--caomei-color-text-muted`） | 左侧强调描边与图标色共用；可按语气类覆盖 |
| `--caomei-toast-primary-bg` | `--caomei-color-bg-elevated` | primary 语气提示项背景 |
| `--caomei-toast-primary-border` | `--caomei-color-border` | primary 语气外框颜色（不含左侧强调条） |
| `--caomei-toast-primary-text` | `--caomei-color-text` | primary 语气根文本色（标题与继承文本） |
| `--caomei-toast-primary-shadow` | `--caomei-shadow-md` | primary 语气提示项阴影 |
| `--caomei-toast-success-bg` | `--caomei-color-bg-elevated` | success 语气提示项背景 |
| `--caomei-toast-success-border` | `--caomei-color-border` | success 语气外框颜色（不含左侧强调条） |
| `--caomei-toast-success-text` | `--caomei-color-text` | success 语气根文本色（标题与继承文本） |
| `--caomei-toast-success-shadow` | `--caomei-shadow-md` | success 语气提示项阴影 |
| `--caomei-toast-warning-bg` | `--caomei-color-bg-elevated` | warning 语气提示项背景 |
| `--caomei-toast-warning-border` | `--caomei-color-border` | warning 语气外框颜色（不含左侧强调条） |
| `--caomei-toast-warning-text` | `--caomei-color-text` | warning 语气根文本色（标题与继承文本） |
| `--caomei-toast-warning-shadow` | `--caomei-shadow-md` | warning 语气提示项阴影 |
| `--caomei-toast-danger-bg` | `--caomei-color-bg-elevated` | danger 语气提示项背景 |
| `--caomei-toast-danger-border` | `--caomei-color-border` | danger 语气外框颜色（不含左侧强调条） |
| `--caomei-toast-danger-text` | `--caomei-color-text` | danger 语气根文本色（标题与继承文本） |
| `--caomei-toast-danger-shadow` | `--caomei-shadow-md` | danger 语气提示项阴影 |

- `neutral` 不提供专属变量，沿用 `--caomei-color-bg-elevated` / `--caomei-color-border` / `--caomei-color-text` / `--caomei-shadow-md`。
- `-text` 只作用于提示项根文本（标题与继承文本）；描述固定取 `--caomei-color-text-muted`，操作按钮固定取 `--caomei-color-primary-text`，二者不受该变量控制。
- `-border` 只接受**颜色值**（作用于外框三边）；左侧强调条始终由 `--caomei-toast-accent` 控制，图标色同源。
- 默认值逐项回退到全局 token，未覆盖时与升级前外观一致。

```css
.caomei-toast-viewport {
    --caomei-toast-offset: 24px;
}

.caomei-toast--success {
    --caomei-toast-accent: #16a34a;
}

/* 逐语气覆盖：可写在 Provider 的任意祖先（变量经 Provider 继承到提示项） */
.theme-brand {
    --caomei-toast-success-bg: #ecfdf3;
    --caomei-toast-success-border: #12b76a;
    --caomei-toast-success-text: #05603a;
    --caomei-toast-success-shadow: 0 4px 12px rgb(5 96 58 / 12%);
}
```

## 无障碍与 SSR

- 视口为 `role="region"` 的可访问区域，支持 `F8` 聚焦；视口可访问名优先级为 `viewportLabel` > 透传 `aria-label` > 当前语言文案；每条提示的 `label` 与关闭按钮文案取自当前语言，可通过 props 覆盖。
- `foreground`（默认）提示以 `assertive` 播报，`background` 以 `polite` 播报。
- Provider 的提示队列与自增序列随实例创建，不在模块级共享，因此 SSR 下不会跨请求泄漏状态；未入队时视口无可见内容。

## 移动端适配

- 320 / 390 / 768 三档一致：容器 `position: fixed`，宽度 `min(24rem, 100% − 2 × offset)`，窄屏按视口内收（逐档读数见[移动端就绪矩阵](../guide/mobile-readiness.md)）。
- 高度上限 `100vh − 2 × offset`，`@supports (height: 100dvh)` 时改用 `100dvh` 并扣除安全区，地址栏收展不跳动；正文溢出在容器内滚动。
- 已知边界：三档未单独实测。

### 窄屏调整停靠位置（recipe）

固定 `position` 不自动避让页面底部输入区或悬浮操作按钮；需要移动端改用左上等位置时，在 Provider 上挂应用类（类名落到提示视口），按断点覆盖偏移 / 宽度，并复用安全区 token 与 `column-reverse` 以保持顶部落点的堆叠顺序：

```vue
<CaomeiToastProvider class="app-toasts">
    <!-- app -->
</CaomeiToastProvider>
```

```css
@media (max-width: 900px) {
    .app-toasts {
        --caomei-toast-offset: 12px;
    }

    .app-toasts.caomei-toast-viewport--bottom-right {
        --caomei-toast-width: min(20rem, calc(100vw - 84px)); /* 84px 为右侧操作区与左偏移预留，按页面调整 */
        top: calc(var(--caomei-toast-offset, 12px) + var(--caomei-safe-area-top, 0px));
        right: auto;
        bottom: auto;
        left: calc(var(--caomei-toast-offset, 12px) + var(--caomei-safe-area-left, 0px));
        flex-direction: column-reverse;
    }
}
```

该写法只调整视口落点与宽度，不改变 `position` 档位语义；若需所有场景都避开某个固定区域，建议在应用层选择不会重叠的 `position`（如 `top-left` / `top-center`），或使用嵌套 Provider 为局部区域覆盖位置。

## 从 PrimeVue 迁移

| PrimeVue | 本组件 |
| --- | --- |
| `<Toast />` | `<CaomeiToastProvider>`（在应用根部放置一次） |
| `useToast().add({ ... })` | `useToast().show({ ... })`；另有 `info` / `success` / `warning` / `danger` 语义方法与 `dismiss(id)` / `clear()` |
| `severity` | `tone`（`success` → `success`、`info` → `primary`、`warn` → `warning`、`error` → `danger`、`secondary` / `contrast` → `neutral`） |
| `summary` / `detail` | `title` / `description` |
| `life` | `duration`（毫秒；Provider 默认 `5000`，逐条可覆盖） |
| `closable` | `closable` |
| `<Toast position>` / `group` | `position` 由 Provider 统一配置（非逐条）；`group`（多实例分组）未实现 |
| `styleClass` / `contentStyleClass` / `breakpoints` | 未实现 |

**已知差异（有意）**：`position` 为 Provider 级统一配置而非逐条；`group`（多实例分组）未实现。

**本库新增**：`action`（内联操作按钮）、`type`（`foreground` / `background`）；Provider 级 `max` / `hotkey` / `swipeThreshold` / `disableSwipe`。

> 迁移流程与通用陷阱见[从 PrimeVue 迁移](../guide/primevue-migration.md)。

<ComponentApi name="toast" />
