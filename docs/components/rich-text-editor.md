# RichTextEditor 富文本编辑器

基于第三方 `md-editor-v3` 的 Markdown 编辑器**轻量封装**：`v-model` 绑定 Markdown 源文本，暗色与语言跟随宿主状态自动联动，无需使用方逐项传参。内核为**可选 peer 依赖**，按需加载。

> **浏览器使用：安装内核并由消费方注入 `kernel`**
>
> ```sh
> pnpm add md-editor-v3
> ```
>
> 内核是**可选 peer 依赖**（本库不强制安装、公共类型面不引用）。未安装时构建不再失败——加载器使用运行期说明符；但浏览器无法解析裸说明符，故消费方需自行导入 `MdEditor`（与 `config`）及 `md-editor-v3/lib/style.css` 后通过 `kernel` 传入。扩展语言包 `@vavt/cm-extension` 随本库安装，无需手工安装。详见下文「[依赖与样式定制](#依赖与样式定制)」。

## 基础用法

`v-model` 绑定 Markdown 源（`string`）；`height` 设定编辑器高度，`placeholder` 提供空态提示，`label` 渲染为容器的可访问名（`role="group"` + `aria-label`）。

<demo
    vue="../examples/rich-text-editor/basic.vue"
    ssg="true"
/>

## 暗色与国际化联动

- **暗色**：包装层观察根元素上的 `.dark` / `.light` class、`data-scheme="auto"` 与手工设定的 `data-theme`——与 `useTheme()` 共用同一事实源——并把解析结果驱动编辑器的 `theme`。宿主切换暗色后编辑器自动跟随，无需重建组件。
- **国际化**：包装层经 `useLocaleCode()` 读取宿主语言标识，映射到编辑器语言键：`zh-CN` / `en-US` / `zh-TW` / `ko-KR` / `es-ES` / `fr-FR` / `de-DE` / `pt-BR` 同名直用，`ja-JP` → `jp-JP`、`ru-RU` → `ru`（键名转换）；除 `zh-CN` / `en-US` 外的 8 门语言，其文案由 `@vavt/cm-extension` 按需加载。运行期切换 `<CaomeiConfigProvider>` 的 `locale` 会即时更新编辑器语言。
- 未登记语种回落 `zh-CN` 并在控制台告警；`theme` prop 仅作逃生舱，用于绕过自动派生。

## 只读与预览

- `readonly` 只读（可预览 / 滚动 / 复制，不可编辑）；`disabled` 禁用整个编辑器。
- `preview`（默认 `true`）控制右侧预览面板；`toolbars` 可自定义工具栏项（缺省用内核默认工具栏）。

## 图片上传

`uploader` 接收用户选择的图片文件（`File[]`）并返回可供 Markdown 引用的 URL 列表；未提供时使用内核内建行为（把图片内联为 data URL）。`noUploadImg` 可完全禁用上传入口。上传失败时不抛出，回调空列表并给出控制台告警。

<demo
    vue="../examples/rich-text-editor/upload.vue"
    ssg="true"
/>

## 范围说明

- **不自研**：编辑器内核、工具栏与 Markdown 引擎均来自 `md-editor-v3`，本组件不做二次实现。
- 维持 **Markdown** 口径，不提供 HTML 富文本模式。
- 不覆盖编辑器内部颜色 token（「兼容主题」后置，触发条件为下游提出编辑器视觉与宿主不一致）。
- 不提供独立的只读渲染组件；文章展示场景可先用 `readonly`。

## 安全与信任边界

本组件把 Markdown 源交给 `md-editor-v3`（内核 markdown-it）渲染，**不做额外的运行时消毒**；协议层防护由内核默认行为承担，内容可信度与二次消毒由消费方判定。

- **输入假定**：面向**可信内容**（作者本人的笔记 / 管理端录入）。原生 HTML 默认关闭，Markdown 源里的 `<script>`、`on*` 事件属性与 `<iframe>` 不会被编译执行。
- **协议层防护（内核默认开启）**：markdown-it 的默认链接校验会拦截 `vbscript:` / `javascript:` / `file:` / `data:`，仅放行 `data:image/(gif|png|jpeg|webp)`；因此 **Markdown 语法写出的链接与图片已有 scheme 防护**，无需消费方额外处理。
- **默认开启的渲染面**（内核行为）：
  - `mermaid` 代码块 → 渲染为 SVG（内核按 mermaid `strict` 安全级别执行）；
  - `katex` 代码块 → 公式渲染；
  - `echarts` 代码块 → 图表渲染；
  - 本组件不提供 `href` / `src` 一类 URL prop；图片与链接均来自 Markdown 源，因此都经过上述校验。
- **下游消毒责任**：回显用户提交的 Markdown 前必须自行判定可信度。按成本从低到高：
  1. 只允许可信作者写入（个人笔记、内部管理端），不做额外处理；
  2. 渲染前清洗源码：剥离 `mermaid` / `katex` / `echarts` 围栏与内联 HTML；
  3. 需要更严的产物清洗时，通过属性透传使用内核的 `sanitize`（对编译后 HTML 做后处理，可接 DOMPurify / sanitize-html），或用 `no-mermaid` / `no-katex` / `no-echarts` 直接关闭对应渲染面。这些是**非文档化的内核逃生舱**（随内核版本变化），不属本组件的稳定 API。
- **iframe 白名单**：当前配置下 iframe 不具备执行面（原生 HTML 关闭）。若下游自行放开 HTML 或改写渲染管线，iframe 白名单与协议校验由下游维护。

## 依赖与样式定制

- `md-editor-v3`（内核）为**可选 peer 依赖**：浏览器使用前需自行安装（`pnpm add md-editor-v3`）并注入 `kernel`。`@vavt/cm-extension`（扩展语言包）随本库安装，用于除 `zh-CN` / `en-US` 外的 8 门按需语言（`zh-TW` / `ja-JP` / `ko-KR` / `es-ES` / `fr-FR` / `de-DE` / `ru-RU` / `pt-BR`），无需手工安装。
- `md-editor-v3` 未安装时：构建不再失败（运行期说明符不被静态解析）。未注入 `kernel` 时回退运行期说明符，仅适用于 Node / SSR；浏览器需注入内核。组件内的占位降级覆盖内核**运行期加载失败**，此时渲染 `role="alert"` 占位并给出控制台告警。
- 内核样式由消费方在注入内核时导入（`import 'md-editor-v3/lib/style.css'`）；扩展语言文案仍由组件按需加载。
- 覆盖钩子：`--caomei-rich-text-editor-radius`（圆角）、`--caomei-rich-text-editor-min-height`（占位最小高度）。
- 容器描边取交互控件边界 token（`--caomei-color-control-border`，对 `bg` / `bg-elevated` ≥ 3:1）；内核根元素的 `data-theme` 会触发本库暗色 token，组件在包装层桥接后再应用，保证预设取值不被回退。

## 从 mavon-editor 迁移

下游 momei 现用 `mavon-editor`，迁移期需要五类手工补偿（语言逐分支映射、`ko-KR` 回落、逐项注入暗色背景、patch 组件内部方法、SSR 隔离 + 手工引样式），本组件把这些收敛为内建联动：

| mavon-editor 集成写法 | 本组件 |
| --- | --- |
| `v-model`（Markdown 源） | 同名（`string`） |
| `language` 手工逐分支映射（`ja-JP → ja`、`ko-KR` 无原生支持回落 `en`） | 由宿主 `locale` 自动派生，本库 10 语种全覆盖（`ja-JP → jp-JP`、`ru-RU → ru`） |
| `toolbarsBackground` / `editorBackground` / `previewBackground` 逐项注入暗色背景 | 由宿主暗色状态自动派生 `theme`，删除手工背景注入 |
| `patchMavonEditorComponent` 覆写内部方法 | 无需（内核为 Vue 3 原生实现） |
| `defineAsyncComponent` + `.client.vue` + 手工 `import 'mavon-editor/dist/css/index.css'` | 组件内按需加载内核与样式，SSR 下渲染占位、客户端挂载后再加载 |

> **已知差异（有意）**：本组件以 `md-editor-v3` 为内核，与 `mavon-editor` 的工具栏项、快捷键与渲染细节不完全一致；迁移时以本组件页的 props 表为准。PrimeVue 未提供 Markdown 编辑器组件，故无 PrimeVue 映射项。

## 移动端适配

- 320 / 390 / 768 三档 `width: 100%` + `min-width: 0`：编辑器内核工具栏为 `nowrap`，`min-width: 0` 是窄屏不撑破容器的承重声明（逐档读数见[移动端就绪矩阵](../guide/mobile-readiness.md)）。
- 无专属窄屏规则：工具栏溢出由内核自身处理，编辑区高度由使用方容器决定；`data-density="touch"` 不改变编辑器尺寸。
- 已知边界：三档未单独实测。

<ComponentApi name="rich-text-editor" />
