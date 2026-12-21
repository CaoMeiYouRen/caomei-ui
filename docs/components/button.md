# Button 按钮

按钮用于触发一个操作。

## 基础用法

<demo
    vue="../examples/button/basic.vue"
    ssg="true"
/>

## 变体

通过 `variant` 切换视觉变体。

<demo
    vue="../examples/button/variants.vue"
    ssg="true"
/>

## 语义色调

通过 `tone` 为按钮指定语义色；不设置时沿用变体默认配色。PrimeVue 迁移时的 `text` / `outlined` 形态分别对应 `variant="ghost"` / `variant="secondary"`。

<demo
    vue="../examples/button/tones.vue"
    ssg="true"
/>

## 纯图标按钮

通过 `iconOnly` 开启纯图标模式：按钮变为方形（宽度等于高度）、图标居中、不渲染文本内容。需配合 `label` 提供可访问名（映射为 `aria-label`）；此时 `iconPosition` 被忽略。

<demo
    vue="../examples/button/icon-only.vue"
    ssg="true"
 />

## 圆角与图标位置

`rounded` 输出胶囊圆角；`iconPosition` 控制图标相对文本的位置（默认 `start`，`iconOnly` 时忽略）。

<demo
    vue="../examples/button/rounded-icon.vue"
    ssg="true"
 />

## 尺寸

通过 `size` 切换尺寸。

<demo
    vue="../examples/button/sizes.vue"
    ssg="true"
/>

触摸设备上可在祖先元素设置 `data-density="touch"`，统一放大该子树内的控件高度与字号；密度轴与 `size` 档位正交，详见[触摸密度轴](../guide/mobile.md#触摸密度轴与尺寸覆盖)。

## 状态

`loading` 时按钮自动禁用并显示加载指示；`block` 时撑满父容器宽度。

<demo
    vue="../examples/button/states.vue"
    title="禁用、加载与 Block"
    description="点击加载按钮可查看 loading 状态。"
    ssg="true"
/>

## 状态反馈

`hover` 与 `active` 的默认底色 / 文字色由既有 `--caomei-*` token 经 `color-mix()` 派生，默认值保持不变；需要统一覆盖状态色时使用下列钩子（同一钩子对所有变体生效，变体内差异化用变体 / tone 选择器叠加）：

| 钩子 | 作用 |
| :--- | :--- |
| `--caomei-button-bg-hover` / `--caomei-button-bg-active` | hover / active 背景 |
| `--caomei-button-border-hover` / `--caomei-button-border-active` | hover / active 边框（`secondary`） |
| `--caomei-button-text-hover` / `--caomei-button-text-active` | hover / active 文字（`secondary` / `ghost`） |
| `--caomei-button-radius` | 圆角，默认 `--caomei-radius-md` |
| `--caomei-button-gap` | 图标与文本间距，默认 `--caomei-space-1` |
| `--caomei-button-height` / `--caomei-button-padding-x` | 高度 / 横向内边距 |

派生规则：

- 实底变体（`primary`）向中性深色 token（`--caomei-color-neutral-solid`）混合加深，前景色不变；`tone="neutral"` 的实底与该锚点同值，改用 `--caomei-color-text` 作锚点；
- 文字型变体（`secondary` / `ghost`）把文字向 `--caomei-color-text` 混合（亮色更深、暗色更浅），底色按同一来源低比例着色；未设置 `tone` 时文字色本身就是 `--caomei-color-text`，两态文字色不变（`secondary` 另有边框色变化）；
- `disabled`（含自动禁用的 `loading`）不参与状态反馈；`:focus-visible` 只叠加描边，不改动状态色；
- 过渡时长 150ms；`prefers-reduced-motion: reduce` 下关闭过渡，状态差异仍然生效；`loading` 指示停止旋转，改为静态虚线环 + 中心点（仍保留 `aria-busy` 与禁用语义）。

在**默认预设（`minimal`）**下，派生方向保证三态（默认 / hover / active）的文字与背景对比度不低于 WCAG AA 正文阈值（≥ 4.5:1）。品牌预设的既有三态对比度缺口已于 2026-10-28 的 G1-F 修复（tone 文本改用 `-text` 角色），当前三态均按预设矩阵断言。

## 角标

`badge` 提供非空字符串时在按钮右上角渲染角标（内容即该字符串），`badgeTone` 控制色调（默认 `neutral`，对应 PrimeVue `badge-severity` 的默认值 `secondary`）；传 `undefined` 或空串即不渲染，可用于按数量控制显隐。

<demo
    vue="../examples/button/badge.vue"
    ssg="true"
/>

> 角标以右上角外扩方式叠加，不参与按钮布局、也不改变按钮尺寸；未用 `label`（或透传 `aria-label`）覆盖可访问名时，角标文本会计入由可见文本推导的可访问名（如「通知 3」）。
>
> 因角标超出按钮边界，承载它的祖先元素不要设置会裁切的 `overflow`（`hidden` / `clip` 等），否则角标会被切掉。

## 文本溢出与提示

`tooltip` 为按钮接入内建提示（基于 `CaomeiTooltip`，与原生 `title` 不会同时出现）：

- `tooltip`（`true`）：`iconOnly` 或无可见文本时始终显示，内容取 `label`（即 `aria-label`）；文本按钮只在文字被容器截断时显示，内容取可见文本；
- `tooltip="..."` 或 `{ content, mode }`：显式提供内容时默认始终显示，可用 `mode: 'auto'` 改回「仅在截断时显示」（`iconOnly` 下 `auto` 没有可溢出文本，提示不会显示，开发期会告警）；
- 设置后按钮不再向 DOM 透传原生 `title`；`title` 的值会作为提示内容的兜底，`content` 优先级更高；
- 禁用按钮仍可悬停查看提示。

截断前提：文本承接层已是单行（`nowrap` + `overflow: hidden` + `text-overflow: ellipsis`），按钮被限宽（`block`、父容器宽度或自定义 `max-width`）时文字才会被截断并触发提示。

<demo
    vue="../examples/button/tooltip.vue"
    ssg="true"
/>

> 已知取舍：`iconOnly` + `tooltip` 的提示内容默认取 `aria-label`，面板以**描述**形式暴露给读屏，因此读屏可能把同一段文字朗读两次。需要补充说明时用 `tooltip="{ content: '...' }"` 提供不同文案。Provider 缺失时的兜底与免延迟取舍见 [Tooltip](./tooltip.md)。

## 文本换行

`wrap` 控制内容是否允许折行（默认 `false`）：

- 默认单行：文本层 `nowrap` + `overflow: hidden` + `text-overflow: ellipsis`，按钮按内容撑开、被限宽时以省略号收尾；这也是 `tooltip` 的 `auto` 模式判定「是否被截断」的前提。单行文本层行高默认 `1.25`，可用 `--caomei-button-content-line-height` 覆盖；固定高度与文字垂直居中不变。
- `wrap` 开启：内容按可用宽度折行，按钮高度交还内容（`min-height` 保底到尺寸档位高度），可用 `--caomei-button-wrap-line-height` / `--caomei-button-wrap-padding-y` 微调行高与纵向内边距；ja / ko 在 `white-space: normal` 下即可按字 / 音节断开，长英文单词与 URL 这类不可断串由 `overflow-wrap: anywhere` 兜住，窄容器不溢出。
- `iconOnly` 无文本层，开关不生效（方形与内边距约束保持不变）。
- 折行后不再产生横向截断，因此 `tooltip` 的 `auto` 模式不会触发；需要补充说明时改用 `tooltip="..."` 显式给内容。

<demo
    vue="../examples/button/wrap.vue"
    ssg="true"
/>

> 覆盖按钮外观（token / 自定义类 / 特异性）见[下游样式覆盖指引](../guide/overriding-styles.md)：`wrap`、`block`、`rounded` 等形态优先用 API，颜色与尺寸优先用 `--caomei-button-*` 钩子。

## 无障碍

- `label` 用于无可见文本（仅图标）时提供可访问名，映射为 `aria-label`；`label` 优先级高于透传的 `aria-label`，未提供（或为空）时透传值生效。
- `iconOnly` 开启时强制使用 `label` 作为 `aria-label`（优先级高于透传），且 `label` 为必填；该必填是 API 契约，缺 `label` 时运行时仍有透传 `aria-label` 的兜底；只有在 `iconOnly` 且 `tooltip` 启用、并且**没有任何可访问名**时才输出开发期告警。
- 加载态通过 `aria-busy` 标注，并沿用原生 `disabled` 阻止交互。
- 内建提示不承担可访问名：`iconOnly` 的可访问名来自 `label`（缺省时透传的 `aria-label` 兜底），提示文本以描述形式（`aria-describedby`）暴露给读屏。

## 从 PrimeVue 迁移

| PrimeVue | 本组件 |
| --- | --- |
| `severity` | `tone` |
| `text` | `variant="ghost"` |
| `outlined` | `variant="secondary"` |
| `size`（`small` / `large`） | `size`（`sm` / `lg`） |
| `rounded` | `rounded` |
| `icon` / `iconPos`（`left` / `right`） | `#icon` 插槽（传 `@lucide/vue` 组件）/ `iconPosition`（`start` / `end`）；PrimeVue 另有 `top` / `bottom`，**本库未支持** |
| `iconOnly`（纯图标按钮） | `iconOnly`（方形、图标居中、需 `label` 提供可访问名） |
| `:badge` / `badgeSeverity` | `badge`（非空字符串渲染于右上角外扩、不参与布局）/ `badgeTone`（`secondary` → `neutral` 等；`info` / `contrast` 为有损近似） |
| `v-tooltip` 指令（PrimeVue）/ 原生 `title` | `tooltip`（`true` / 字符串 / `{ content, mode }`）；未设置 `tooltip` 时原生 `title` 仍照常透传 |
| `fluid`（撑满父容器宽度） | `block`（撑满父容器宽度） |
| `loading` | `loading`（加载时自动禁用并显示内建指示） |

**未实现 / 未暴露**：`loadingIcon`（内建加载指示）、`badgeClass` / `iconClass`（角标与图标元素带固定类名，可直接覆盖样式）、`raised` / `plain` / `link` 与 `variant="outlined" | "text" | "link"`（用 `variant` / `tone` 表达）。

> 迁移流程与通用陷阱见[从 PrimeVue 迁移](../guide/primevue-migration.md)；Button 的迁移差异见本节。

## 移动端适配

- 320 / 390 / 768 三档随容器收敛，无专属窄屏规则：宽度由使用方容器或 `block` 形态决定（逐档读数见[移动端就绪矩阵](../guide/mobile-readiness.md)）。
- 窄屏文案放不下时默认单行省略；需要完整文案时开 `wrap`，按可用宽度折行并由 `min-height` 保住尺寸档高度（见上文「文本换行」）。
- 高度与字号取控件档 token，`data-density="touch"` 下按钮高度（52px 档）与字号一并放大（见[移动端指南](../guide/mobile.md#触摸密度轴与尺寸覆盖)）。
- 已知边界：三档未单独实测。

<ComponentApi name="button" />
