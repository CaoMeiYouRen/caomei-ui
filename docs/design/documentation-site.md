# 文档与演示站设计

本文档定义 caomei-ui 的文档站与组件演示方案：技术选型、目录约定、组件页模板与 API 自动生成。

## 1. 目标

- 对外统一承载「指南 / 组件 / 设计 / 规范 / 规划」内容。
- **每个组件一页**：概述 + 可运行 demo + 源码 + 自动生成的 API 表。
- 解决当前 `playground/` 只能查看、无法按组件了解 API 与用法的问题。

## 2. 选型结论

| 能力 | 选型 | 理由 |
|------|------|------|
| 文档站 | **VitePress** | 全局规范首选；Markdown 即 Vue SFC，支持自定义组件 |
| Demo 渲染 | **`vitepress-demo-plugin`** | `<demo vue="..." />` 渲染组件并展示可展开源码，支持 SSG 与 StackBlitz |
| API 表 | **`vue-component-meta`** | Vue 官方 language-tools，静态抽取 props / events / slots / exposed |
| 组件工坊 | 暂不引入 Storybook / Histoire | Histoire 停滞；Storybook 偏重。文档站内 demo 已覆盖对外需求 |
| 站内搜索 | **VitePress 内置 local search**（minisearch）+ `Intl.Segmenter` 自定义分词 | 零外部依赖、离线可用；默认分词对中文不友好，用 `Intl.Segmenter` 补齐中文分词 |

补充说明：

- 插件默认将 demo 包裹在 `<ClientOnly>` 中（服务端只输出 loading 占位）。对 SSR 安全的组件应显式声明 `ssg="true"`，以获得首屏静态渲染。
- 插件会引入 shiki 的完整语法集，导致文档站产物明显增大并可能触发 `chunk > 500 kB` 警告；当前接受该体积代价（脚本语言多为惰性加载），后续按需收敛。

> 调研参考：Element Plus `:::demo` + 独立 demo 文件；Nuxt UI MDC `::component-code` + `nuxt-component-meta` 自动 API；Vuetify Inline API；Storybook 使用 `vue-component-meta` 作为 docgen。

## 3. 目录结构

```
docs/
├─ .vitepress/
│  ├─ config.ts                     # nav / sidebar / markdown 插件 / alias
│  ├─ data/component-meta.json      # 由 docs:gen 生成（.gitignore）
│  └─ theme/
│     ├─ index.ts                   # 注册全局组件、引入库样式
│     └─ components/component-api.vue
├─ components/<component>.md        # 组件页
├─ i18n/<locale>/<page>.md          # 翻译页（物理路径；站点 URL 为 /<locale>/...）
└─ examples/<component>/*.vue       # 每个 demo 一个文件
```

## 4. 组件页模板

统一顺序：

1. 一句话概述；
2. 基础用法；
3. 变体 / 尺寸 / 状态等典型场景；
4. 无障碍说明；
5. 样式定制（按需）；
6. FAQ（按需）；
7. 从 PrimeVue 迁移（按需，**页尾内容节**）；
8. API（由 `<ComponentApi>` 自动呈现 props / events / slots / exposed）——始终位于页面最后。

> **「从 PrimeVue 迁移」的定位与位置**（2026-09-18 用户裁定）：它不是能力章节，而是面向迁移读者的页尾附录，**固定放在 `<ComponentApi>` 之前的最后一个内容节**，不得插在能力章节之间；内容为映射表（PrimeVue → 本组件）、有意差异与未实现项，并链接[从 PrimeVue 迁移](../guide/primevue-migration.md)专题页。逐条映射的权威来源是[设计规范 §7](./design-spec.md)，组件页与专题页都只引用、不另立口径；**组件页迁移节与 §7 不一致时以 §7 为准（漂移视为文档缺陷）**。

## 5. Demo 约定

- 每个用例一个 `.vue` 文件，放在 `docs/examples/<component>/`。
- 正文通过 `<demo vue="../examples/<component>/<name>.vue" ssg="true" />` 引用。
- `ssg="true"` 仅用于 SSR 安全（不访问 `window`/`document`）的组件；交互 demo 同样适用，因为事件处理只在客户端触发。
- demo 从 `@/components/...` 引入库源码，保证与实现同源。
- 库样式由文档站主题统一引入；demo 只写自身布局样式。
- 浏览器断言前须核对文档页 `.demo-row` 索引与目标组件一致；索引错位会验证到无关组件并得出错误结论。
- 给「内容宽度」组件（`inline-flex`）加分区插槽时，示例必须自行 `width: 100%` 撑满容器，否则「中区居中」等排布语义在示例里不可见、结论平凡；文档同时写明「默认内容宽度 / 需要铺满时自行设宽」。
- 组件文档页的「可渲染性」无自动门禁：纯代码块与「能力缺失」在渲染上无法区分。可渲染示例一律用 `<demo ssg="true">`，才能被「容器数 / 预览区 SVG 数 / boundingRect 非 0×0」这类断言覆盖。

## 6. API 自动生成

- 脚本：`scripts/docs/gen-component-meta.mjs`，基于 `tsconfig.json` 创建 checker。
- 输入：`src/components/<name>/<name>.vue`。命名约定：**目录名与 SFC 文件名同名**；若无同名文件则回退到目录内唯一的 `.vue`。
- 输出：`docs/.vitepress/data/component-meta.json`（生成物，已加入 `.gitignore`，不提交）。
- 抽取字段：`props`（含 `type` / `default` / `required` / `description`）、`events`、`slots`、`exposed`。
- 过滤 Vue 内置全局 props（`global: true`）。
- 描述来源为类型定义中的 **JSDoc 注释**，因此组件 `types.ts` 的注释即文档。
- `docs:build` 前会执行 `pnpm docs:gen` 刷新生成物；直接运行 `vitepress build docs` 需先手动执行该命令。
- 开发期热更新：`pnpm docs:dev` 由 Vite 插件监听 `src/components/**`，复用 checker 增量刷新生成物；仅在元数据变化时失效组件模块并整页刷新，其余变更交由 Vite HMR。首次刷新需构建 TS program（约数秒），之后约数百毫秒。
- MetaChecker 复用：`updateFile(file, text)` 可增量刷新（热态数百毫秒）；`clearCache()` 反而更慢且可能拿到陈旧结果；首次建 TS program 约数秒。
- VitePress（root=docs）监听仓库内 `src/` 需显式 `server.watcher.add(dir)`；`moduleGraph` 以 POSIX 路径为 key，失效模块前需 `normalizePath`。

## 7. 与 playground 的关系

- **文档站**：对外，按组件承载用法与 API。
- **`playground/`**：仅本地快速调试沙盒，不再承担「了解组件与 API」职责；后续可精简或移除。

## 8. 落地顺序

1. 先用 **Button** 做样板页，验证「demo 渲染 + 源码展示 + API 自动生成 + 侧边栏」链路；
2. 通过后按 Tier 0 组件逐步补齐组件页；
3. 其余增强中，搜索与 i18n 已完成并归档（见 [待办归档](../plan/todo-archive.md) 的 Phase 5 第一阶段）；**版本信息与兼容策略**（轻量形态）已交付并随 Phase 12 归档（见[待办归档](../plan/todo-archive.md)）；**多版本托管**（历史版本站点 / 版本切换器）经[形态再评估](./governance/2026-09-22-docs-versioning-reevaluation.md)判定在 1.0 之前的开发期不成立（文档站与工作区源码强绑定），退回 [Backlog](../plan/backlog.md) 并附触发条件；Playground 链接按需评估。

## 9. 已知取舍

- 文档站代码（`docs/.vitepress/**` 与 `docs/examples/**`）已纳入 ESLint 与 `vue-tsc` 覆盖，由 `pnpm typecheck:docs` 执行（`docs:gen` 为前置）；`config.ts` 的 Vite 类型从 VitePress 重导出的 `Plugin` 复用，避免仓库根 Vite 与 VitePress 内置 Vite 的版本类型冲突。
- 站内搜索采用 VitePress 内置 local search（minisearch）；默认分词对中文不友好，改用 `Intl.Segmenter('zh', { granularity: 'word' })` 自定义 `tokenize`（见 `config.ts` 的 `tokenizeLocalSearch`）。实测同一索引：默认分词对「输入框 / 分页 / 进度条 / 暗色模式」零命中，自定义分词后 Top 结果分别为 `Input 输入框` / `Paginator 分页` / `ProgressBar 进度条` / `主题与样式设计`；查询组合保持默认 OR，与 AND 的关键词 Top 结果一致，且保留「怎么用按钮」等自然语言问句的召回（AND 会零结果）。
- `themeConfig` 中的分词函数会被 VitePress 以 `_vp-fn_` 前缀序列化到客户端并用 `new Function` 重建，因此必须是自包含函数（不得引用模块级变量）；无 `Intl.Segmenter` 时回退为按空白 / 标点切分（CJK 不再细分），当前目标运行时（Node 22+ / 现代浏览器）均提供该 API。
- 生成物 `component-meta.json` 为 `.gitignore`，由 `docs:gen` 在 `docs:dev` / `docs:build` 前生成；直接运行 `vitepress dev docs` 需先执行 `pnpm docs:gen`。
- 文档站采用自定义域名部署，`base` 保持默认 `/`（如需子路径部署，用 `VITEPRESS_BASE` 环境变量覆盖）。
- VitePress `base.css` 在 `prefers-reduced-motion: reduce` 下有 `* { animation-duration: 1ms !important; ... }`，会把文档站内动画与过渡压平；组件库在 reduced-motion 下大多主动关动画（Drawer / Accordion / Image / Button / Popover / DropdownMenu / DatePicker 的 `animation: none`，属正确的无障碍行为；AutoComplete 例外——它只把 spinner 减速到 `1.6s`），故修复只落在文档层 `docs/.vitepress/theme/motion.css`。该层分三档：
    - **加载指示（全站）**：ProgressSpinner / indeterminate ProgressBar / Skeleton 的循环动画承载「进行中」语义，压平后无法表达状态，故不限定 demo 区域；
    - **演示区 opt-in（仅动画）**：demo 内的入场 / 退出动画与加载指示恢复组件真实时长（Accordion `0.2s`、Drawer `200ms`、Toast `0.18s`、Popover / DropdownMenu / DatePicker 面板 `0.12s`、Image 脉冲 `1.2s`；AutoComplete spinner 由组件减速的 `1.6s` 拉回默认 `0.8s`），使开启「减少动态效果」的访客也能看到组件实际动效；
    - **演示区过渡 opt-in**：在 animation 层之上按组件恢复 `transition`（字段外壳、勾选 / 开关 / 单选指示器、分页、标签页、步进、工具栏、按钮类触发器、折叠面板等组件自身声明过过渡的元素）。恢复必须**重声明完整 shorthand**——reduce 下 VitePress 会以 `* { transition-duration: 0s !important }` 压平、全局 `--caomei-motion-duration-*` 归零、部分组件还显式写 `transition: none`，三层叠加使「只补 duration」无效；时长改用文档站本地变量 `--caomei-demo-duration-*`（三档：base 150ms / slow 200ms / slower 300ms）。`expressive` 专属过渡（Tag / Slider / Calendar / DataTable / InputGroup 成员位移 / Stepper 指示器等）不恢复——它们在 `minimal` 下本就没有声明；Button / Switch / FloatLabel 等基础层过渡一并恢复。站点 UI 仍由 VitePress 压平为 `0s`（实测见 [M3-1 记录](./governance/2026-11-13-phase32-m3-1-demo-transition.md)）。
    - **作用域**：容器内可达的元素用 `.vitepress-demo-plugin__container` 作用域（预览区类名为 `.vitepress-demo-plugin-preview`，嵌于 `__container` 内）；经 Portal 挂载到 `<body>` 的面板（Drawer / Toast / Popover / DropdownMenu / DatePicker）容器作用域**结构上不可达**（实测父链 `DIV < BODY`，Toast 的 Provider 更挂在 `#app` 内、demo 容器外），改按组件选择器恢复。**当前**文档站只在 demo 路径触发这些组件：12 页抽查（首页 / 指南 / 设计 / 规划 + 8 个组件页）实测 demo 容器外无任何恢复项（非 `1ms` 动画 0 处，恢复项 10 处均在容器内）；站点元素（`.VPSidebar` / `.VPNavBarTitle` / `.VPContent`）仍为 `1ms` / `0s` 由 V 阶段实测（[M3 记录 §9.1](./governance/2026-09-16-m3-demo-motion-validation.md)）给出；源码检索确认 `theme/` 层不存在非 demo 触发路径。将来若新增站点级触发（如站点级 Toast / Confirm），需重新评估该层作用域。
    - **两处实现约束**（改动该层前必读）：① 组件的 scoped keyframes 名称被编译期重写、无法跨文件引用，故层内以 `caomei-demo-*` 重声明等价 keyframes（组件动画变更需同步），且**入场与退出必须是不同的 keyframes 名**——Reka 的 Presence 以 `animation-name` 是否变化判定出场，复用同名 + `reverse` 会被判为无动画而立即卸载；② Accordion 的 `animation-name` **不得**用 `!important` 声明——Reka 的 Collapsible 先以内联 `animation-name: none` 抑制动画再测自然高度，`!important` 会压过该抑制并把内容高度变量写成 0（仅 duration / timing / iteration 可用 `!important` 压过 VitePress）。**`!important` 必须按属性判定，不可整块套用**。
    - 取舍与实测证据见 [M3 演示动效验证记录](./governance/2026-09-16-m3-demo-motion-validation.md)（reduced-motion 下 demo 内 Drawer 入场 `0.2s` + 逐帧位移、`demo 外`仍 `1ms`）。
- VitePress 默认把 `.vp-doc` 内的 `<table>` 设为 `display: block`（便于页内横向滚动），会脱离表格布局上下文、使组件表格的 `position: sticky` 冻结列失效；文档站需对组件表格还原 `display: table`（见 `docs/.vitepress/theme/caomei-demo.css`）。
- **取证脚本约定（`scripts/docs/*`）**：必须做构建产物前置校验（如 `dist/index.html` 存在）与受检选择器最小命中数下界，**受检面归零判失败**；探针（`probe-*`）在差异、告警或受检面归零时 `exit 1`，并在文件头声明判别面与已知边界。样例见 `scripts/docs/probe-home-hydration.mjs`（首页 hydration 定性，见 [M2-2 记录](./governance/2026-11-13-phase32-m2-2-home-hydration.md)）。

## 10. 国际化（i18n）与翻译路径

- **物理路径**：文档翻译统一放在 `docs/i18n/<locale>/`，站点 URL 仍为 `/<locale>/...`，由 `config.ts` 的 `rewrites` 映射（`i18n/en-US/**` → `en-US/**`）。该约定对齐 momei 项目；**不保留 `docs/<locale>/` 目录**。
- **Locale**：当前提供 `root`（简体中文，`/`）与 `en-US`（English，`/en-US/`）；root 使用顶层 `themeConfig` 的 `nav` / `sidebar` 作为默认，`en-US` 在自己的 locale `themeConfig` 中覆盖；公共项（search / socialLinks / footer）放在顶层（VitePress 对 locale `themeConfig` 做浅合并）。
- **部分翻译的 fallback**：未翻译页只保留在中文区，英文导航 / 侧边栏只列已有英文页。语言切换采用「覆盖感知回切」：
    - `config.ts` 的 `routingPages` 由扫描 `docs/i18n/<locale>/` 生成，语言菜单据此判断目标页是否存在——已翻译页回切对应路由，未翻译页（含未登记的 locale）回退目标 locale 首页（如 `/en-US/`），避免落到不存在的 `/en-US/...` 而 404。
    - 站点通过 Vite alias 替换默认主题内部的 `composables/langs`，桌面 / 平板 / 移动端菜单与标题 / 404 共用 `theme/composables/langs.ts`；覆盖实现须保持默认主题的 `LocaleLink` 契约（返回 `text` / `link` / `lang` / `dir`，链接保留 `query + hash`），`config.ts` 在构建期校验该内部模块存在（漂移守卫，升级 VitePress 时同步核对 `linkToCorrespondingPage` 与 `useRoute()`）；产物级守卫额外校验语言链接的 `lang` / `hreflang` / `dir` / `rel` 属性。
    - 产物级守卫见 `pnpm docs:check:i18n-routing`（已接入 `verify` 与 CI）；`i18nRouting: false` 作为别名未生效时的兜底（退回回首页而非 404）。覆盖度提升后可改回默认对应路由。
- **链接检查**：`scripts/docs/check-links.mjs` 对站点根链接额外解析 `docs/i18n/<path>`，以兼容该物理路径约定。
- **同步范围**：英文版最终与中文版保持同步的范围**仅限「指南」与「组件介绍」**（按批次推进）；设计、规范、规划等保持骨架 / 中文源（source-only），不承诺持续翻译。
- **parity 与结构新鲜度机检**：`pnpm docs:check:i18n-parity` 以本节「同步范围」为单一事实源，校验 ① 范围内的中文页必须有英文版；② 英文页必须有中文源页（纯英文区落地页逐条登记）；③ 已配对页面的 H2/H3 章节数一致（确属有意差异者登记，含理由）。三类登记均做**反向校验**（登记失效即失败，防清单腐烂），并设范围页面数下界与**逐前缀下限**（任一登记前缀下没有页面即 `scope-prefix-empty`，防「某前缀整体移出范围」被另一前缀的页数掩盖）。**内容级新鲜度不入门禁**：按 git 时间戳比对依赖完整历史，浅克隆 CI 下会静默失效；门禁面取「章节数」这一可机检代理。
- **列表顺序**：英文导航 / 侧边栏与组件概览中的已翻译页，按中文 sidebar 的组件顺序排列（非翻译时间顺序），保证翻译覆盖完成后两侧顺序一致。组件侧栏自身的分组与组内顺序规则见 §11。
- **Demo 翻译**：仅翻译含文案的 demo，英文版放在 `docs/i18n/en-US/examples/<component>/`，en 组件页以 `../examples/...` 引用；文案为语言中性的 demo 复用中文 `docs/examples/`（`../../../examples/...`），避免无意义复制。
- **API 描述双语**：组件 `types.ts` 的 JSDoc 以中文为主，用 `@en` 标签补充英文（如 `@en Visual variant`），`gen-component-meta.mjs` 额外输出 `descriptionEn`，`<ComponentApi>` 按 locale 选用（缺失时回退中文）。`@en` 会被 tsdown 保留进 `dist/*.d.ts`，作为可接受的注释副作用。

## 10.1 站点窄屏断点

- 文档站**站点 chrome**（导航栏与右上控件）的窄屏收敛只用两个断点，落点是 `docs/.vitepress/theme/caomei-demo.css`：**≤959px** 收紧导航项内边距并隐藏设备预览入口（该档导航已满），**≤359px** 再隐藏主题预设切换器（320 档仅保留标题 / 搜索 / 汉堡）。**演示区**另有 **≤640px** 收敛（栅格演示容器内横向滚动、`.demo-row` / `.demo-actions` 折行、横向步骤条列表内滚动），与站点 chrome 断点分开计数；`demo-row` / `demo-actions` 是站点级演示约定类，新增演示默认折行。三档均不参与组件断点语义（`sm` / `md` / `lg`），新增站点断点前须先在本节登记。
- 组件示例的样式约束以示例自身的 scoped 样式表达；父级 scoped 规则无法命中经包装渲染的组件根（Button 等多根组件的 vnode 为 Fragment），需用 `:deep()` 从示例容器下钻。

## 11. 组件分区与排序

- `/components/` 侧栏按 **8 个组件分组**组织，组间顺序固定为本节表格自上而下的顺序（不采用「按使用频率」等主观口径；新增分组须先在本节登记，登记位置即最终位置）；组内按**英文组件名字母序**排列。
- 组内顺序的唯一依据是英文字母序——实现顺序、历史登记顺序、翻译先后均不参与定序；不设「同族微调」例外，如确需例外须先在本节登记为固定规则。
- **已登记固定例外（同族相邻）**：`TimePicker` 紧随 `DatePicker`（2026-11-21 用户决策：时间 / 日期选择器同族相邻，按用途归入「选择器」并保持相邻）；除此之外仍按英文字母序。该例外同时约束中英侧栏、组件总览与画廊登记表，改动须先改本节。
- **「移动端组件」分组判据（2026-12-07 用户决策）**：本组是**移动端优先**组件——设计以移动端效果为先，桌面端只做可用性与样式适配；其余 7 组均为**桌面优先**，移动端只做可用性与样式适配。判定看优先级落点：① 默认形态、尺寸与交互按移动场景设计（底部面板、吸底标签栏、路由页头与安全区、捏合、下拉、横滑、长按拖拽）；② 移动优先风格件（mobile-primary，不要求移动专属实现）：默认形态按移动场景设计（移动搜索、通知条），并以消费触摸密度 / 安全区 token 作为可观察落点（`SearchBar` / `NoticeBar`）。**通用容器与通用加载件按功能归组**（`List` / `InfiniteScroll` 归入「数据展示」），它们不是移动优先设计，不因「移动页面常用」进入本组。分组只决定归属，不表示已完成多尺寸验证；窄屏口径与逐项读数见[响应式设计 §3](./responsive.md) 与[移动端就绪矩阵](../guide/mobile-readiness.md)。判据变更须先改本节，再同步侧栏、总览与画廊登记表。
- 中英两侧侧栏使用同一分组划分与同一组件顺序：中文条目标题形如 `Button 按钮`，英文为 `Button`；组件概览的列表列序遵循同一顺序，翻译侧同步约定见 §10。
- 分组划分（含英文分组名）以本表为准，实现落在 `docs/.vitepress/config.ts` 的中英两处 sidebar；新增组件时先定分组、再按字母序落在组内正确位置，本节与实现两处同步。
- 本节范围限于 8 个组件分组；同侧栏内新增的非组件分组位置按下列固定顺序登记，登记位置即最终位置：
  1. **总览**（zh `总览` / en `Overview`，`/components/`）位于**最前**，是组件区的入口页；
  2. **组件画廊**（zh `组件画廊` / en `Component Gallery`，`/components/showcase`）位于**总览之后、8 个组件分组之前**（2026-09-30 用户决策：由「仅总览页 + 指南侧栏入口」改为**进组件侧栏**，且入口唯一——指南侧栏的旧条目同批移除）；
  3. **能力说明**（zh `能力说明` / en `Capabilities`，组合式 API / 图标 / 内建文案与语言）位于 8 个组件分组**之后**，不与组件页混排。
- 组件总览页（`/components/index.md`）的分组顺序与侧栏一致，并在末尾列出「能力说明」三页。
- **设计区侧栏（`/design/`）范围**（跨区规则，登记于本节以保持「侧栏组成」单一载点）：只挂面向使用者的设计文档（「设计索引」~「文档与演示站」共 7 篇）。`docs/design/governance/` 下的治理记录 / 阶段评估 / 经验归档属**内部文档，不进侧栏**，统一经[治理索引](./governance/index.md)访问（设计索引页亦可进入）；新增设计文档按主题排入上述 7 篇之内，治理记录不回流侧栏（2026-09-30 用户决策）。本条的**归属与排序无机检**——`docs:check:structure` 的侧栏不变式只覆盖 `/components/` 侧栏，改动设计区侧栏须人工核对本节；条目**链接有效性**仍由 `docs:check:config-links` 覆盖。

| 分组 | Sidebar group（en-US） | 组件（组内按英文名字母序，已登记例外见上） |
| --- | --- | --- |
| 基础与布局 | Basics & Layout | Avatar、BackTop、Badge、Button、ButtonGroup、Card、Carousel、Cell、CellGroup、Col、Collapsible、Divider、Image、PageHeader、Row、SplitButton、Splitter、Sticky、Tag |
| 表单输入 | Form Inputs | Checkbox、CheckboxGroup、Editable、FileUpload、FloatLabel、Form、Input、InputGroup、InputNumber、InputOtp、Password、RadioGroup、Rating、Slider、Switch、TagsInput、Textarea、Transfer |
| 选择器 | Selectors | AutoComplete、Calendar、Cascader、ColorPicker、Combobox、DatePicker、TimePicker、MultiSelect、Picker、Select、SelectButton、TagGroup、ToggleButton、TreeSelect |
| 反馈与浮层 | Feedback & Overlays | Alert、ConfirmDialog、ContextMenu、Dialog、Drawer、HoverCard、Message、NotificationPanel、Popconfirm、Popover、Toast、Tooltip、Tour |
| 数据展示 | Data Display | Countdown、DataTable、DataView、Descriptions、Empty、InfiniteScroll、List、Paginator、ProgressBar、ProgressSpinner、Result、Skeleton、Statistic、Timeline、Tree、TreeVirtualizer、VirtualList、Watermark |
| 导航与操作 | Navigation & Actions | Accordion、Anchor、Breadcrumb、DropdownMenu、LanguageSwitcher、Menu、Menubar、NavigationMenu、Stepper、Tabs、Toolbar |
| 移动端组件 | Mobile Components | ActionSheet、DragSort、NavBar、NoticeBar、PinchZoom、PullRefresh、SearchBar、SwipeAction、Tabbar |
| 高级组件 | Advanced | Chart、QRCode、RichTextEditor |

> 分组映射与决策背景（用户决策：6 分组 + 组内字母序）见 [2026-09-16 新需求评估记录](./governance/2026-09-16-new-requirements-evaluation.md)（附录 A 为当时的决策快照）。**2026-09-30 用户决策追加「高级组件 / Advanced」**（承载外部依赖内核类组件；2026-11-30 起 QRCode 归入本组），置于原有 6 组之后、能力说明之前；**2026-11-30 用户决策新增「移动端组件 / Mobile Components」**（ActionSheet / NavBar / Tabbar），插在「导航与操作」与「高级组件」之间——原第 7 组顺延为第 8 组。组件分组总数因此为 8。**2026-12-07 用户决策**：按本节判据把 `List` / `InfiniteScroll` 移出移动组、归入「数据展示」，移动组收敛为 9 个成员。

> **新增组件的登记面不止「§11 侧栏 / 组件总览页 / 画廊登记表」三项**：还有 [组件设计 §5](./components.md) 的组件清单（含「（已实现）」标记）。四项分别由 `docs:check:structure`（侧栏不变式）/ `check:components-overview`（总览页成员 ↔ §11）/ `check-showcase-registry`（画廊登记表）/ `check:design-catalog`（组件清单 §5 ↔ §11 成员集合与「（已实现）」标记，`governance:check` 链内）对账。**守卫边界**：`check:design-catalog` 只覆盖「§5 行 ↔ §11 成员」双向漂移；§11 新增的 Tier 1/2 组件不写入 §5（Tier 3 清单），该方向无机器可读映射，收口「新增组件」类条目时仍须人工确认 §5 是否应新增该行。

## 12. 演示动画的诊断与覆盖约定

- 诊断「某组件没有动画」类报告时，须在**两种上下文**各测一次 `getComputedStyle(el).animationDuration`：默认与 `emulateMedia({ reducedMotion: 'reduce' })`。文档站在 reduced-motion 下对 `*` 注入 `animation-duration: 1ms !important`，会把「演示静态化」误判为组件缺陷。
- 跨层覆盖动画时，退出动画必须使用**独立命名**的 keyframes：Reka 的 Presence 以 `prevAnimationName !== currentAnimationName` 判定是否保留元素，用同名 + `animation-direction: reverse` 会被判为无动画而立即卸载。
- 对 `animation-name` 使用 `!important` 会破坏 Reka Collapsible 的测量窗口（它先以内联 `animation-name: none` 抑制动画再测自然高度）：名字用高特异性即可，只让 duration / timing / iteration 用 `!important`。

## 13. 链接与锚点校验

- 站内跨节锚点必须按 VitePress 的 slugify 实算，不能凭标题字面拼：数字开头的标题会补 `_` 前缀（`## 11. 组件分区与排序` → `#_11-组件分区与排序`），全角标点被归一。
- `pnpm docs:check:structure` 用 VitePress 自带的 `createMarkdownRenderer` **实算**每页标题 slug 并对账站内锚点（`docs/` 内的链接；源不在 `docs/` 或目标越出 `docs/` 者不在受检面）。该守卫同时校验**组件区侧栏分区不变式**：以本节 §11 的登记表为单一事实源对账中英两侧 sidebar 的分组顺序、组内成员与登记顺序（默认英文组件名字母序，例外以 §11 为准）、以及「总览 / 能力说明」的首尾位次。
- 该守卫（`docs:check:structure`）的受检面**不含**：reference-style 链接（`[文字][ref]`）、裸 HTML `<a href>`、以及 nav / sidebar 配置内链接——后者由 `pnpm docs:check:config-links` 单独覆盖（用 VitePress 已解析配置取 nav / sidebar，链接须为站点绝对路径且指向存在的页面、锚点按实算 slug 有效；外部链接跳过）。站点若自定义 `markdown.anchor.slugify`，两条守卫都会以 `slug-source-diverged` 显式失败（避免实算 slug 与站点静默分叉）。
- `pnpm docs:check:links` 的 `looseNorm` 会剥离 `-` / `_` / 标点，**「链接检查通过」不能证明锚点有效**；跨节引用优先只链页面。
- `docs:check:links` **已覆盖站点范围外链接**：`docs/` 下的相对链接解析到站点 srcDir（`docs/`）之外即失败（VitePress 会因目标不在 `srcDir` 内报 dead link 使 `docs:build` 失败），错误信息提示改用行内代码。跨出 `docs/` 的引用一律写成 code span。**受检面边界**：reference-style 链接（`[文字][ref]`）与裸 HTML `<a href>` 不在本守卫面内，**doc 类改动仍应把 `pnpm docs:build` 纳入门禁**（守卫提供快速反馈，`docs:build` 是终态校验）。
- **登记表驱动的页面另需专项对账**：组件画廊页只写 `<ShowcaseGrid />` 挂载点、卡片由[§16](#_16-组件画廊)的登记表生成，故「登记项 ↔ 组件页 / 示例 / 分组」不受链接检查与 dead-link 校验覆盖（登记项写错只会少一张卡或预览退化为空）。该面由 `pnpm docs:check:showcase` 覆盖：按同一文档 §11 的登记表对账分组、组件页与中英示例的存在性、以及登记顺序，并对项数 / 覆盖分组数设下界（防受检面被静默收窄）；挂载点与空扫描拒绝的完整规则见 §16。
- **版本展示的单一来源**：站点展示的当前版本派生自仓库根 `package.json`（配置经 `themeConfig.version` 暴露，页面用 `useData()` 的 `theme.version` 插值展示）。页面里的插值写法是**有意**的 Vue 插值（`.md` 按 Vue 模板编译），与本条末项「不要写双花括号」的告诫不冲突——后者针对「描述插值语法」而非「消费站点数据」；**描述该写法时不要写字面双花括号**（与本节末项同理，写成字面量会让描述页自身抛渲染错误）。版本展示面由 `pnpm docs:check:version` 看守：已解析配置的版本必须等于 `package.json`，且展示面不得出现三段式版本字面量（派生即可，发版无需手改站点文档）。**边界**：仓库根 `README.md` / `README.en-US.md` 由 GitHub / npm 渲染、无插值能力，版本表述仍需人工同步（不在该守卫受检面内）。
- `.md`（含治理记录）里出现**双花括号插值**时——即使在行内代码内——会被 VitePress 当 Vue 模板求值，渲染该页时抛 `TypeError`（**构建仍 exit 0**，只在渲染日志可见）。描述插值语法时用文字（如「只解构单个花括号占位并直接输出字段值」），不要写出双花括号。
- **双花括号插值的机检守卫**：`pnpm docs:check:interpolation` 扫描 `docs/**/*.md`，把**围栏外**（含行内代码）出现的字面双花括号判为 `literal-interpolation` 并失败（消息带 `file:line` 与片段）；围栏代码块由 VitePress 的 `v-pre` 豁免（除 `-vue` 后缀语言的围栏会保留插值，本仓未使用，属已知不覆盖）。允许插值的页面登记在守卫的 `INTERPOLATION_ALLOWLIST`（当前为中英《快速上手》与《版本与兼容策略》四页，仅放行消费 `theme.version` 的形态），登记表做**反向校验**（登记页不再含该插值即 `allowlist-stale` 失败，防清单腐烂），并对受检文件数下界与中英前缀覆盖设断言（`scan-scope-narrowed`，防受检范围被静默收窄）。
- **围栏豁免的机制**：VitePress 给**普通语言**（`vue` / `css` / `ts` 等）的围栏代码块加 `v-pre`（编译期指令、产物 HTML 不出现），故围栏内的字面双花括号**不被求值**；仅 lang 匹配 `/-vue(?=:|$)/` 的围栏保留插值（上游 PR #875）。**行内代码不豁免**（仍参与模板求值，即历史两次踩中的形态）——这正是守卫受检面取「围栏外」的依据。
- **示例外部图片源守卫**：`pnpm docs:check:demo-external-images` 扫描 `docs/**/examples/**` 下的示例 `.vue`，把任何 `http(s)://` URL 判为 `external-image-source` 并失败——**示例须自包含**，图片源用站点内置本地占位图（`docs/public/demo/*.svg` + `withBase`），避免示例依赖第三方图床的可用性、离线时静默变破图。判定口径为**整文件 fail-closed**：示例的图片源常经 `const src = …` 间接赋值（本仓示例的惯用写法），只判 `src=` / `url()` 语法位置会漏掉同一 idiom 改为外链的形态；当前示例面零非图片外链，故不设放行名单（将来若确需非图片外链，比照本节「双花括号插值的机检守卫」的登记表 + 反向校验形态扩展）。受检文件数下界与中英两侧示例目录覆盖断言防受检面被静默收窄。背景：示例曾依赖 `picsum.photos` 外链图床（Phase 22 M6-5 已换成内置占位图），当时为一次性人工清理、无防复发门禁。
- **示例引用存在性与示例 SFC 形态守卫**：`pnpm docs:check:example-refs` 扫描 `docs/**/*.md`，校验每个 `<demo vue="<相对路径>" />` 引用的文件存在（`vitepress-demo-plugin` 在构建期才会因缺失文件失败，本守卫提供快速反馈；`f777d43` 的英文示例镜像缺失即此类），并校验被引用示例 `.vue` 的**形态合法**——根 `<template>` 成对闭合、且其内不得出现 `<style>` / `<script>`（Vue 编译器对模板内副作用标签报 `Tags with side effect …`，该错误**只在 `docs:dev` 的按需 transform 抛出**，`docs:build` 与 `typecheck:docs` 均放行，故必须在本守卫拦截）。形态判定为**文本近似、判定面上界**：已剥离 HTML 注释；**属性值字符串不做剥离**，其中的同类文本会按字面命中（已知误报边界，未豁免）；「仅 render 函数的 SFC」不在识别模型内（文档示例约定为模板式 SFC）。围栏代码块与行内代码内的 `<demo>` 视为语法描述、不参与检查；只检查 `vue` 属性目标，不解析其它属性。受检面设 md 文件数 / 示例引用数 / 受检示例文件数下界与中英组件页前缀覆盖断言（`scan-scope-narrowed`，防静默收窄）。

- `docs:check:links` 会把**协议片段误判为本地绝对路径**：正文 / 注释里出现疑似协议片段（形态为「字母 + 冒号 + 双斜杠」）会被判「正文包含本地绝对路径（个人机器路径）」而失败——描述协议 / URL 结构时改用文字表述（「把协议拆成多段」「协议相对形态」），不要留下该形态的片段。

## 14. API 表与公共 props 继承

- 组件 `types.ts` 改为继承 `_shared/field` 的公共 props 后，`component-meta` 仍会展开继承字段并保留 JSDoc，仅展示顺序变为「组件特有 → 公共」。
- 描述比对必须按 `name + type + default + description + descriptionEn` **全字段**比对：只比字段名会漏掉措辞损失（组件特有信息应以接口级注释保留）。

## 15. 迁移节撰写规则

> 本条补充 §7 的**撰写口径**；权威归属与「不一致以 §7 为准」的单点声明见 §4 组件页模板，不在此重复。

- **三方同时核对 + 登记与页面双向互校**：① PrimeVue 一方源码（`Slots` / `Props` / `Emits` 接口 + 模板）② 本库公开 API（`types.ts` / 组件页 API 表）③ §7 登记口径。只核两方必产出「与源码不符」或「节 ↔ §7 漂移」两类缺陷；「先登记 §7、再写页面」的流程收尾时必须反向比对（未实现清单类字段尤甚）。
- **名称逐个回源**：slot / prop / emit 名必须回到一方源码接口，不得由 PT 段名或 CSS 类名推断（如 PT 的 `content` 段不等于插槽名）。
- **默认值断言并列两侧取值**：先写「PrimeVue 默认值 vs 本库默认值」，再二选一措辞——「形态变化（默认一致，如布尔 flag → 枚举）」或「默认相反」；不得把默认一致的映射写成「语义反转」。
- **未实现清单按三态判定**：每个 prop / slot / event 归入「已实现」「真未实现」「已登记待补（在途）」，在途项标注「已登记为后续补强项，交付后同步本节」；该清单比映射表更易出错，须逐项对齐事实源。
- **「映射目标」与「本库新增」互斥**：本库新增 = 本库 props/slots 集合 − 映射目标集合 − 通用透传项；写完核对两边交集为空（曾出现同一 prop 既作映射目标又列新增）。
- **通用行与例外清单同步**：改任一组件在「通用规则 + 例外清单」结构中的特例时，回扫全部通用载体（规范表 / 指南表 / 组件页）。
- **页面「多写」也是漂移**：组件页比 §7 更详细的条目无法被 §7 比对发现，须回补 §7 或在 §7 声明细化口径，不能让细化项游离。
- **旧条目需独立回源**：照抄既有映射前先回源核对被引用条目，发现旧条目错误时同批修正事实源与全部引用点。
- **索引 / 入口表不宣称穷尽**：脚注写明「按 §7 当前已登记项维护，不宣称穷尽」，并在成本允许时以脚本比对两侧集合差；「点击进入 / 均支持」类承诺必须与实现逐条对齐。
- **收口时回扫同段存活句**：声明「收口 / 全覆盖」时，逐句重读被改行的其余语义（不止被删的那半句），并让索引、脚注、治理记录三处口径一致。
- **排除判据让位索引闭环**：因「无功能 props 可映射」而排除的组件，若入口表 / 脚注需要完整闭环，仍应补齐简短迁移节 + §7 条目，并在治理记录说明决策反转理由。
- **因果断言取条件分支**：「A 会导致 B」类结论须回一方源码的条件分支，写成机制条件而非结论（如「子项处于分组上下文时不生成自身隐藏控件」），否则会随上游条件变化失真。
- **语义对齐声明先取一方源码**：「对齐 PrimeVue / 与 X 一致」必须能指到上游源码具体行；把「我实现了什么」与「上游怎么做」分成两句写。
- **模板顺序约定与有序列表自洽**：定序类约定（如迁移节与 FAQ 的相对位置）要一次写清并让实测样例与文本一致，不能出现两种读法。
- **中英镜像逐文件核对**：中英双写修复须按「文件 × 改动」逐条列出并断言，收尾用关键词成对（如 `global config` / `全局 config`）grep 校验；不得只写「中英同步」。

## 16. 组件画廊

- **定位**：`/components/showcase`（中）与 `/en-US/components/showcase`（英）是组件总览的**策展子集**，只放「代表性组件的真实渲染预览」；它不是组件页的替代品，也不承诺覆盖全部组件——覆盖项数由登记表决定，只设下界、不设上限。
- **登记表是单一事实源**：`docs/.vitepress/showcase-registry.json` 逐项声明 `name`（英文组件名，须存在于 §11 登记表）、`group`（中英分组名，须与 §11 同名分组一致）、`example`（示例相对路径，中英各自取根）与 `description`（中英各一条）。卡片链接由 `name` 按 `kebab-case` 推导（经 `withBase` 处理，兼容非根 base）；中英示例根分别为 `docs/examples/` 与 `docs/i18n/en-US/examples/`。**中英示例须齐备**——构建期由 `docs:check:showcase` 强制（缺任一侧即失败）；渲染层对缺示例只做兜底（该卡片预览为空、不阻断整页），不构成「可以只写单侧」的许可。
- **顺序**：登记表按 §11 的**分组顺序**排列，组内与 §11 的**登记顺序**一致（默认英文组件名字母序，已登记例外以 §11 表为准）；页面渲染顺序即登记顺序，不在渲染层另行排序（与 §11 的侧栏定序同口径）。
- **入口（2026-09-30 用户决策后）**：组件总览页（中英）正文给出画廊链接；**组件侧栏（中英）在「总览」之后设「组件画廊 / Component Gallery」条目**——指南侧栏的旧「组件画廊 / Component Gallery」条目同批移除，**入口唯一**。
- **进组件侧栏的形态与不变式扩展**：画廊是组件区的**非组件分组**，落在「总览」之后、7 个组件分组之前。侧栏不变式（`docs:check:structure`）随之由「单头（总览）+ N 组 + 尾（能力说明）」扩展为「**头列表（总览、组件画廊）+ 7 组 + 尾列表（能力说明）**」，头 / 尾列表与位次以 §11 的非组件分组清单为事实源；画廊条目本身不参与组件分组对账（它没有组件成员），故不破坏「组件分组数 = §11 登记表行数」的等式。
- **对账守卫**：`pnpm docs:check:showcase`（`scripts/docs/check-showcase-registry.mjs`）以登记表 + 本节 §11 为事实源逐项对账——结构合法性、分组归属（`group.zh` 属 §11 登记分组、`group.en` 与之一致、`name` 属该分组组件清单）、中英组件页与中英示例存在性、`example` 形态（两级 `.vue`、目录等于组件名 kebab-case、无 `..`）、登记顺序、§11 自身不变式（组内顺序 = 默认字母序 + 机读例外镜像、组内无重名、例外不失效）、中英画廊页的 `<ShowcaseGrid />` 挂载点；另设项数与覆盖分组数下界、空扫描拒绝（防登记表被清空 / 整组丢失被静默通过）。
- **分组标题不进 outline**：分组标题由渲染组件输出（`<h3>`），而站点右侧 outline 取自 markdown 标题，故画廊页的目录只有页内 H2，7 个分组不可锚点跳转。这是「登记表驱动、不在页面里逐条写标题」的已知取舍；若将来需要分组锚点，须改为在页面 markdown 中显式书写分组标题。
- **与演示动效层的关系**：画廊预览是 §12「demo 面」的延伸。当前策展集中唯一带入场动效的是经 Portal 挂载的 DatePicker 面板，已由 `motion.css` 的**组件选择器**层恢复；容器内可达的 opt-in 规则（Accordion / Image / Button spinner / AutoComplete spinner）暂未被画廊触发。若后续策展项在预览容器内产生动画，须同步扩展 `motion.css` 的容器作用域（口径见 §12），不留「reduced-motion 下动画被静默压平」的缺口。
- **预览区键盘可达**：预览区固定 `height: 168px` + `overflow: auto`（卡片对齐的承重声明），故按滚动区处理——常驻 `tabindex="0"`、`role="group"`、名称为「<组件名> 预览 / preview」，键盘可进入并用方向键滚动；焦点环 `outline-offset: -2px` 内缩，避免被卡片的 `overflow: hidden` 与圆角裁掉。**代价**：即使不溢出的预览也会多一个 tab 停靠点（每页固定 15 个），条件化（溢出时才可聚焦）列为后续项。

## 17. 文档站 a11y 抽检（axe）

- **为什么不在组件级装置里**：`test/a11y` 跑在 happy-dom 中，滚动 / 布局类规则（`scrollable-region-focusable`）与文档示例的可访问名（`button-name`）只有在**真实渲染**下才可判定；此前这类检查是人工 V 阶段的一次性抽检，没有可复现的退出码。
- **脚本**：`scripts/docs/check-docs-axe.mjs` —— `vitepress preview` 起**构建产物** → Chromium 注入 axe-core → 按页面矩阵审计 → 有违规即 exit 1。默认矩阵 23 条目 / 22 个页面路径（同一页的闭合态与打开态分列）：`/components/data-table`（滚动容器）、`/components/select` 中英（闭合态与打开态）、`/components/multi-select` 中英（打开态）、`/components/auto-complete` 中英（打开态）、`/components/rating` 中英（评分格可访问名）、`/components/date-picker` 中英（打开态）、`/components/color-picker` 中英（打开态）、`/components/popover` 中英（打开态）、`/components/dropdown-menu` 中英（打开态）、`/components/showcase` 中英（示例可访问名）、`/components/tooltip` 中英（内建提示示例的可访问名与工具条 / 分页器等图标按钮）、`/components/dialog`（打开态）。
- **规则面**：默认两条 WCAG 规则（`button-name` / `scrollable-region-focusable`）；登记了 `rules` 的页面**追加**打开态规则（`aria-hidden-focus` / `aria-dialog-name` / `aria-allowed-attr`）。axe-core 4.14 没有 `aria-modal` 规则，`aria-modal` 的合法性由 `aria-allowed-attr`（role × ARIA 属性组合）覆盖。**不纳入** best-practice / experimental（如 `focus-order-semantics`）——可聚焦的滚动容器必然命中「Element does not have a widget role」，纳入会让合规模式本身无法通过。
- **抗静默收窄（三层）**：① 每页设「就绪选择器 + 最小命中数」下界（示例被删 / 页面渲染失败直接失败）；② 每页登记「规则 × 最小适用节点数」（适用 = 通过 + 违规 + 待复核），规则不适用也会失败；③ 登记了 `interact` 的页面必须先**建立打开态**（点击触发器 → 等打开选择器可见），超时即失败——否则浮层没打开时打开态规则「零适用」与「页面合规」读数完全相同。`aria-hidden-focus` 的适用节点来自「`aria-hidden` 容器内的可聚焦元素」：背景被隔离后这些节点由 `inert` 移出焦点序列，数量随页面结构而定；已登记打开态隔离的页面（select / multi-select / auto-complete / date-picker / color-picker / popover / dropdown-menu）按实测登记下界，未登记下界的页面仍只跑规则面。空页面清单、空规则清单、页面加载超时、端口被占用、预览服务器提前退出均 fail-closed；`--rules` 收窄时只判定本轮实际审计的规则。
- **打开态的两处口径**：① `select-open-zh` 登记 `aria-hidden-focus`——Select 展开时兄弟节点除 Reka 写入的 `aria-hidden` 外，组件层还补 `inert`（见 `src/_shared/open-state-inert.ts`），背景不再可聚焦；隔离失效时该页会由该规则转红。② `button-name` 的下界按页实测：`select-open-zh` 打开后整页被 `aria-hidden`、该规则适用节点归零，故不设下界；`dialog-open` 打开后弹层内仍有 3 个可访问名节点，下界取 3。
- **失败语义**：违规、受检面收窄、规则未生效与基础设施失败一律 exit 1；`--report` 落 JSON 时附 `head` / `distIndexMtime` / 各规则三计与 `outcome`，便于 G0 对账产物与源码版本。
- **用法**：`pnpm docs:build && pnpm docs:check:axe`（等价于 `node scripts/docs/check-docs-axe.mjs`）；可用 `--pages=<key|path,...>` 收窄、`--rules=<id,...>` 换规则面、`--base-url=<url>` 复用已起的服务器、`--report=<path>` 落 JSON 报告。页面 key 见脚本 `PAGES`。
- **门禁位置**：不接入 `verify` / `governance:check`（依赖浏览器与构建产物）；1.0 门禁 G0 采信其退出码与 `--report` 报告，是否常驻另行评估。
- **已知边界**：只跑 Chromium、单视口（1440×1000）、登记页面与规则面，不宣称「整站 a11y 合规」；窄屏 / 暗色主题由专项用例承担；浮层只覆盖 Dialog 打开态与 Select 打开态（Dialog 的**闭合态**不在矩阵内，其余浮层由各自组件用例承担）。

