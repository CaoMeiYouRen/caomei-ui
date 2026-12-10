# Phase 61 M1-2 跨库视觉对照第二轮（2026-12-10）

- 范围：在 [Phase 60 M4-1 十维细节矩阵](./2026-12-09-phase60-m4-1-library-detail-comparison.md) 基础上补**视觉规则**取证（按钮层级 / 输入边界与焦点 / 表格表头与斑马纹 / 浮层阴影与圆角 / 空态与加载态），钉版本、留文档来源，未取证格显式标注。
- 依据：[Phase 61 登记批次](./2026-12-10-phase61-registration.md) §2 M1-2。
- 非目标：不做视觉复刻、不据此实现、不改组件、不评价功能覆盖面与性能；本记录只出对照清单，实现一律走 M2 条目。

## 1. 版本与取证方式

| 库 | 钉定版本 | 版本来源 | 本轮文档取证 |
| :--- | :--- | :--- | :--- |
| caomei-ui（本仓） | master `05d8622e`（`1.6.0` 之后未发布） | `package.json` / `git log` | 源码：`src/styles/theme.css`、`src/styles/field-shell.css`、组件样式块 |
| Element Plus | `2.14.9` | `npm view element-plus version` | 官方仓库文档（`empty.md` / `select.scss` / `button.scss` / `theming.md`） |
| Ant Design Vue | `4.2.6` | `npm view ant-design-vue version` | 官方仓库源码文档（`theme/util/alias.ts` / `themes/default/colors.ts`） |
| PrimeVue | `5.0.6` | `npm view primevue version` | 官方文档（`inputtext.md` 设计 token 表 / `styled.md` / `llms-full.txt` preset 示例） |
| Naive UI | `2.45.3` | `npm view naive-ui version` | 官方仓库文档（`customize-theme` / `spin` demo 入口） |
| shadcn-vue | `2.9.0` | `npm view shadcn-vue version` | 官方仓库文档（`installation/05.manual.md` / `customization.md` / `registry/.../dialog/*` / changelog） |

取证命令（2026-12-10 本机执行，返回值与上表一致）：

```bash
for p in element-plus ant-design-vue primevue naive-ui shadcn-vue; do npm view "$p" version --registry=https://registry.npmjs.org; done
```

文档取证走 Context7 官方文档索引；查询词按维度取：button hover active disabled token / input focus border ring / table stripe row border / dialog shadow radius overlay / empty loading spinner skeleton。

## 2. 视觉规则矩阵

> 取证状态：格内给出具体取值 = **已取证**（来源见 §4）；格内写「机制已取证」= 只取证到覆盖机制、未取证具体取值；格内写「**未逐条取证**」= 本批文档索引未命中该库该维度，既不表示对齐也不表示缺失。本仓列一律来自源码。

| 维度 | caomei-ui | Element Plus | Ant Design Vue | PrimeVue | Naive UI | shadcn-vue |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 按钮层级（默认 / 悬浮 / 按下 / 禁用） | 实底变体 hover / active 由 `color-mix()` 从 `--caomei-button-bg` 向 `--caomei-color-neutral-solid` 混 88% / 78% 派生，不设独立状态色 token；禁用 = `opacity: var(--caomei-disabled-opacity)`（0.6）；`--caomei-button-*` 共 13 个覆盖钩子（9 个基座声明 + 4 个 content / wrap 覆盖钩子；复算 `grep -o -- "--caomei-button-[a-z-]*" src/components/button/button.vue \| sort -u \| wc -l`，含裸前缀噪声时为 14，剔除后 13） | 链接型按钮 hover 文案色走 `--el-button-hover-link-text-color`；主色状态阶梯（`light-3` / `light-5`）**未逐条取证** | 禁用底色 `colorBgContainerDisabled`、禁用文案 `colorTextDisabled`、加载整体降透明 `opacityLoading = 0.65`；primary hover / active 专用 token **未逐条取证** | `primary.hoverColor` / `primary.activeColor` 为语义 token（亮 / 暗各一套），可整体覆盖 | 逐组件 theme overrides（`Button.textColor` 等），机制已取证；hover / pressed / disabled 具体键名 **未逐条取证** | 语义变量 `--accent`（文档标注承担 hover 与 accent 态）、`--muted`（含禁用语义）；按钮内具体 hover 工具类 **未逐条取证** |
| 输入边界与焦点 | `field-shell` 契约：`--caomei-field-border-width/-color/-radius`、焦点 `--caomei-field-focus-border-color` + `0 0 0 2px` 20% 主色焦点阴影、非法态 `--caomei-field-invalid-*`、禁用 / 只读底色 | `--el-input-focus-border-color`、`--el-border-color-hover`、`--el-select-disabled-border`、`--el-fill-color-light`、`--el-border-radius-base` | 焦点外发光由 `controlOutline` + `controlOutlineWidth = lineWidth × 2` 派生；`activeBorderColor` **未逐条取证** | 输入件 token 表最细：`border.color` / `hover.border.color` / `focus.border.color` / `focus.ring.{width,style,color,offset,shadow}` / `shadow` | `Input.borderFocus` / `boxShadowFocus` **未逐条取证**（仅取证到按组件覆盖机制） | `--input`（表单边界色）、`--ring`（焦点环色），基础层 `outline-ring/50` |
| 表格表头 / 行分隔 / 斑马纹 | 15 个 `--caomei-data-table-*` 钩子（复算：在 `src/` 内对 `var(--caomei-data-table-` 前缀去重计数；另有 1 处裸前缀出现在注释里，属噪声不计）：`head-bg` / `border` / `row-bg` / `row-hover-bg` / `striped-bg` / `selected-bg` / `cell-padding-*`；斑马纹由 `striped` 属性开关 | 表格专有变量**未逐条取证** | 行分隔来源 `colorSplit`（由 `colorBorderSecondary` 与容器底色取 alpha 派生）已取证；表头 / 斑马纹专用 token **未逐条取证** | `stripedRows` 等表格 token **未逐条取证** | `DataTable.peers`（Empty / Pagination）可覆盖已取证；`thColor` / `tdColor` / 斑马纹 **未逐条取证** | **未逐条取证** |
| 浮层阴影与圆角 | 对话框 `--caomei-radius-lg`（12px）+ `--caomei-shadow-lg`（`0 12px 32px` 18%）；菜单族浮层 `radius-md`（8px）+ `shadow-md`；Popover `radius-lg` + `shadow-md`；Tooltip `radius-sm` + `shadow-sm`；遮罩 `--caomei-color-mask`（`rgb(0 0 0 / 0.45)`）；阴影四级阶梯 `xs/sm/md/lg` | **未逐条取证** | `boxShadowSecondary`（浮层专用三段阴影）、`borderRadiusLG` 已取证；Modal 专用 token **未逐条取证** | `overlay.popover.shadow` **未逐条取证** | `Dialog.boxShadow` **未逐条取证**（仅机制） | 对话框内容 = `shadow-lg` + `sm:rounded-lg`、遮罩 `bg-black/80`；`--radius` 为基数（0.625rem），`sm/md/lg/xl` 按 0.6 / 0.8 / 1 / 1.4 倍派生 |
| 空态与加载态视觉 | `Empty` 组件 + 17 语 locale 文案；`DataTable` 有 `aria-busy`；`Skeleton` 组件 | `--el-empty-fill-color-0` ~ `-9` 十级插画填充阶梯 | `Empty` 支持 `description` / `image` 插槽（来源 = M4-1 记录，非本轮复证）；加载降透明 `opacityLoading`（0.65） | **未逐条取证** | `Spin` 提供 `default` / `description` / `icon` 三个插槽；空态插画 **未逐条取证** | `Empty` + `EmptyMedia` / `Title` / `Description` / `Content` 组合、`Spinner`、`Skeleton` 组件 |

## 3. 关键差异摘要（仅基于已取证格）

- **按钮状态色的表达路线分两类**：本仓与 PrimeVue 走「状态色由 token 派生 / 由语义 token 直接给」；Ant Design Vue 与 shadcn-vue 走「禁用 / 加载用统一降透明或 muted 语义」。本仓 `color-mix()` 派生不新增冻结 token，代价是下游无法只改 hover 色（只能改基色或整体覆盖）——这与 M1-1 的 `D2 / D5`（禁用态表面只能 `!important` 覆盖）指向同一处：**状态色缺出口**。
- **输入边界在变量形状层同型**：本仓 `field-shell` 的 border / focus / invalid / disabled 四组变量与 PrimeVue 的 `inputtext.*`、shadcn-vue 的 `--input` + `--ring` 都走「语义变量 + 焦点环独立变量」；**取值层本轮未比对**（未取证 Naive UI 该维度，shadcn-vue 只取到变量名），故不作「已对齐 / 无缺口」结论。可复算的事实是：Input / Textarea / Select 的边框、背景、内边距与高度覆盖均可由 `--caomei-field-*` 承接。
- **表格斑马纹**：本轮可复算的事实是本仓有 `striped` 属性 + `--caomei-data-table-striped-bg`；其余库该维度均未逐条取证，**不作提供者多寡或优劣判断**。
- **浮层圆角 / 阴影**：本仓四级阴影阶梯 + 三档圆角（另有 `full` 胶囊档），shadcn-vue 用单一 `--radius` 基数派生四档、Ant Design Vue 用三段合成阴影。已取证的三种实现都属「尺度可整体替换」，未取证面不参与结论。
- **空态**：Element Plus 用十级插画填充阶梯（图形资源），本仓与 shadcn-vue 用组合式结构（图标 + 标题 + 描述 + 动作），两者取向不同：前者绑定插画资产，后者绑定结构契约。

## 4. 已取证条目与来源

- **Element Plus**：空态插画填充 → `docs/en-US/component/empty.md` 的 `--el-empty-fill-color-0..9`；输入焦点与禁用边界 → `packages/theme-chalk/src/select.scss`（`input-focus-border-color` / `border-color-hover` / `select-disabled-border` / `fill-color-light`）；按钮链接型 hover → `packages/theme-chalk/src/button.scss`。
- **Ant Design Vue**：禁用与加载 → `components/theme/util/alias.ts`（`colorBgContainerDisabled` / `colorTextDisabled` / `opacityLoading: 0.65`）；焦点外发光 → 同文件 `controlOutline` + `controlOutlineWidth: lineWidth * 2`；行分隔 → `components/theme/themes/default/colors.ts` 的 `colorSplit`（由 `colorBorderSecondary` 取 alpha）。
- **PrimeVue**：输入件 token 表 → `apps/showcase/server/assets/llms/components/inputtext.md`（含 `focus.ring.{width,style,color,offset,shadow}`）；状态色语义 token → `llms-full.txt` 的 preset 示例（`primary.hoverColor` / `primary.activeColor`，亮暗各一套）。
- **Naive UI**：按组件覆盖机制 → `demo/pages/docs/customize-theme/enUS/index.md`（`GlobalThemeOverrides` 与 `peers`）；Spin 插槽 → `src/spin/demos/enUS/index.demo-entry.md`。
- **shadcn-vue**：变量语义表 → `skills/shadcn-vue/customization.md`（`--accent` = hover / accent 态、`--input` = 表单边界、`--ring` = 焦点环）；圆角派生 → `apps/v4/content/docs/installation/05.manual.md`（`--radius` 与 `sm/md/lg/xl/2xl…` 倍数）；对话框 → `apps/v4/registry/bases/reka/ui/dialog/DialogScrollContent.vue`（`shadow-lg sm:rounded-lg`、遮罩 `bg-black/80`）；空态与加载组件 → `apps/v4/content/docs/10.changelog.md`（`Empty` / `Spinner`）。

## 5. 未取证边界

- **逐库未取证面（全量枚举）**。计数单位：**一个矩阵格 = 1 项**（格内并列点名的多个 token 仍合计算 1 项；同一格内既有结论又有未取证时，只要含未取证标注即计 1 项）。按 §2 矩阵逐格统计：
  - Element Plus（3）：按钮层级（主色状态阶梯 `light-3` / `light-5`）、表格表头 / 行分隔 / 斑马纹、浮层阴影与圆角。
  - Ant Design Vue（4）：按钮层级（primary hover / active 专用 token）、输入边界与焦点（`activeBorderColor`）、表格表头 / 行分隔 / 斑马纹、浮层阴影与圆角（Modal 专用 token）。
  - PrimeVue（3）：表格表头 / 行分隔 / 斑马纹、浮层阴影与圆角、空态与加载态视觉。
  - Naive UI（5）：按钮层级、输入边界与焦点、表格表头 / 行分隔 / 斑马纹、浮层阴影与圆角、空态与加载态视觉。
  - shadcn-vue（2）：按钮层级（按钮内 hover 工具类）、表格表头 / 行分隔 / 斑马纹。
  - 合计 **17 项**（3 + 4 + 3 + 5 + 2 = 17），与 §2 矩阵内联「未逐条取证」的格数逐格相等；本仓列 5 格全部来自源码。
- **未取证格不作任何结论**：内联「未逐条取证」既不表示「对齐」也不表示「缺失」，「机制已取证」只到机制不到取值。
- **本仓列的口径**：所有取值来自源码常量（`theme.css` / `field-shell.css` / 组件样式块），不来自运行截图；视觉结果以 M3-1 的基线与计算样式装置为准。

## 6. 对 M2 / M3 的输入

- **M2-1 焦点环 token**：本仓现有 `outline` 与 `field-shell` 的焦点阴影是两套表达；PrimeVue 把两者都归到 `focusRing` + `focus.ring.*`。token 契约需同时覆盖「描边型」与「外发光型」，否则迁移后 Input 与 Button 的焦点视觉会分叉。
- **M2-3 表面一致性**：按钮状态色缺出口（§3 第 1 条）；Input / Textarea / Select 已有 `field-shell` 契约，M2-3 的「可覆盖钩子清单」应直接引用该契约，不再新增同类变量。
- **M3-1 基线扩面**：矩阵中「本仓有显式 token 的维度」（输入边界、表格斑马纹、浮层阴影阶梯）应各留一条计算样式断言，作为后续改动的判别力基线。
