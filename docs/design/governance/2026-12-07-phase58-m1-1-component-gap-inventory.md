# Phase 58 M1-1 组件缺口盘点（2026-12-07）

> 性质：**只盘点**。不实现组件、不登记阶段、不修改组件源码。
> 上游：[Phase 58 登记批次](./2026-12-07-phase58-registration.md) §2 M1-1。
> 下游一步：M1-2 组件候选登记（`docs/plan/backlog.md` §1.11）。

## 1. 取证快照

| 项 | 值 | 命令 / 来源（2026-12-07） |
| :--- | :--- | :--- |
| caomei-ui 组件入口 | **102** 个组件模块（`src/index.ts` 的 components 导出；另经 `./icons` 导出 `CaomeiIcon`，`AccordionItem` 等子组件与入口同模块、不单列） | `grep -c "^export \* from './components/" src/index.ts` |
| caomei-ui 组件目录 | 103（含内部 `_shared`） | `ls src/components \| wc -l` |
| PrimeVue 组件面 | **91** 个 / 10 分类（站点未标注版本，按 2026-12-07 快照） | <https://primevue.org/components/> 页脚 `Components 91 / Categories 10` |
| Element Plus 组件面 | **82** 个（Basic 12 / Config 1 / Form 25 / Data 23 / Navigation 9 / Feedback 10 / Others 2），站点 2.14.9 | <https://element-plus.org/en-US/component/overview.html> |
| 下游仓 A | `dependfix` @ `697537c2`（2026-12-07）；`apps/platform` 为其 workspace 子包，`package.json` 自行锁 `"caomei-ui": "1.6.0"`（registry 解析，非 workspace 链接） | `git -C dependfix rev-parse --short HEAD` |
| 下游仓 B | `caomei-auth` @ `e41a713`（2026-12-07），`"caomei-ui": "1.6.0"` | `git -C caomei-auth rev-parse --short HEAD` |
| 下游仓 C | `momei` @ `97b605c8`（2026-12-07），`"caomei-ui": "^1.6.0"` | `git -C momei rev-parse --short HEAD` |

> 三仓 git 命令的**基准目录**为 `/root/projects`（`git -C <repo> …`）；上述哈希为当日仓库 HEAD。

下游用量统计命令（三仓同口径，只读；**排除生成目录**与 TS 泛型误匹配）：

```bash
cd /root/projects
grep -rhoE '(^|[[:space:]])<Caomei[A-Za-z]+' <repo>/<dir> --include=*.vue --include=*.ts \
  --exclude-dir=node_modules --exclude-dir=.nuxt --exclude-dir=dist --exclude-dir=coverage \
  --exclude-dir=artifacts --exclude-dir=.output --exclude-dir=temp --exclude-dir=.session \
  | grep -oE '<Caomei[A-Za-z]+' | sed 's/<//' | sort | uniq -c | sort -rn
grep -hoE '"(element-plus|primevue|naive-ui|ant-design-vue|vuetify|quasar)"' <repo>/package.json
```

**计数口径**：只统计**模板标签**形态（行首或空白后的 `<Caomei…`），因此 `Ref<CaomeiLocale>` 这类 TS 泛型不会被计入；`momei/.nuxt/components.d.ts` 等自动生成文件按目录排除，不计入用量。

**结论先行**：三仓 `package.json` 均**不含** PrimeVue / Element Plus / Naive / Ant Design Vue / Vuetify / Quasar，组件面 100% 由 `caomei-ui` 承接。因此缺口判定不依赖「迁走某组件库」的假设，而依赖下游自建件与页面级需求。

## 2. 下游主力控件用量

选定 12 项主力控件（按三仓合计降序；`dependfix` 列取 `apps/platform`）：

| 组件 | dependfix/platform | caomei-auth | momei | 合计 |
| :--- | --: | --: | --: | --: |
| Button | 96 | 175 | 363 | 634 |
| Tag | 85 | 11 | 127 | 223 |
| Input | 39 | 18 | 100 | 157 |
| Select | 52 | 19 | 78 | 149 |
| Message | 59 | 23 | 52 | 134 |
| Card | 41 | — | 36 | 77 |
| Icon | 73 | — | — | 73 |
| Switch | 10 | — | 47 | 57 |
| Dialog | 12 | 2 | 37 | 51 |
| DataTable | 19 | 7 | 22 | 48 |
| InputNumber | — | 1 | 39 | 40 |
| Divider | — | — | 37 | 37 |

其余组件（`Textarea` / `Tabs` 族 / `Checkbox` / `Skeleton` / `FormItem` / `Password` / `ProgressSpinner` / `DropdownMenu` 族 / `Tooltip` 族 / `Popover` 族 / `Stepper` 族 / `FileUpload` / `RichTextEditor` / `ColorPicker` / `DataView` / `Toolbar` / `ToggleButton`）均为 1～31 次，说明**当前组件面已覆盖主力页面**，缺口集中在「管理端页面骨架」与「领域外壳」，而非基础控件。

## 3. 缺口矩阵（对照 PrimeVue 91 / Element Plus 82）

只列 caomei-ui 当前**无**对应能力的项；已有等价物的（`CascadeSelect`→`Cascader`、`ScrollTop`→`BackTop`、`Steps`→`Stepper`、`Collapse`→`Accordion`、`Segmented`→`SelectButton`、`Rate`→`Rating`、`MessageBox`→`ConfirmDialog`、`ConfirmPopup`→`Popconfirm`、`VirtualScroller`→`VirtualList`、`TreeV2`→`TreeVirtualizer`、`Affix`→`Sticky`）不重复登记。

### 3.1 有下游证据（自建件或页面级重复）

| 能力 | PrimeVue | Element Plus | 下游证据 | 判定 |
| :--- | :-: | :-: | :--- | :--- |
| 管理端页面头（标题 / 描述 / 操作区 / 面包屑槽） | — | Page Header | `momei/components/admin-page-header.vue`；`dependfix/apps/platform/app/pages/*.vue` 15 个页面各自手写 `<h1>` + 副标题 + 操作区 | **缺口**，候选 |
| 通知中心面板（铃铛 + 列表 + 已读） | — | 无同类（Element Plus `Notification` 是角落瞬时提示，不含列表 / 已读） | `momei/components/app-notifications.vue` | **缺口**，候选 |
| 语言切换器（UI） | — | — | `caomei-auth/components/base/language-switcher.vue`、`momei/components/language-switcher.vue` | **缺口**（库已有 locale 基座但无 UI 件），候选 |
| 单行上传字段（输入框 + 上传按钮 + 拖放） | — | — | `momei/components/app-uploader.vue`（`InputGroup` + `Input` + `Button` + 原生 `input[type=file]` + 拖放态） | **潜在缺口**：`FileUpload` 是拖拽区 + 文件列表形态（`multiple` 默认 `false`），与该单行字段交互不同；需评估能否以 `FileUpload` 变体承接 |
| 密码强度评分面板（0–100 + 规则清单） | — | — | `caomei-auth/components/password-strength.vue`（`showScore` / `showRequirements`） | **非缺口**：`Password` 已内建 opt-in 强度表（`feedback`），残余差异是评分数值与规则面板，属领域件，建议留下游 |
| 验证码（图形 / 滑块外壳） | — | — | `caomei-auth/components/captcha.vue`、`momei/components/app-captcha.vue` | 领域件，建议留下游 |
| 手机号输入 | — | — | `caomei-auth/components/base/phone-input-v2.vue` | 领域件（区号 + 校验规则），建议留下游 |
| 目录 / 文章目录（TOC） | — | — | `momei/components/table-of-contents.vue`、`post-toc-drawer.vue` | `Anchor` 已覆盖主干，业务件 |
| 语音输入浮层 | — | — | `momei/components/app-voice-input-overlay.vue`、`app-voice-input-trigger.vue` | 领域件，留下游 |

### 3.2 无下游证据（纯库间对齐候选）

| 能力 | PrimeVue | Element Plus | 说明 |
| :--- | :-: | :-: | :--- |
| 命令面板（⌘K） | CommandMenu | — | 管理端效率件；无页面级需求 |
| 布局原语（Space / Flex / Stack） | 无直接对应（`Fluid` 是「后代占满宽度」，非布局原语） | Space / Layout | 下游以 CSS 直接书写 |
| 滚动容器（自绘滚动条） | ScrollArea | Scrollbar | Backlog 已有 `ScrollPanel` 条目 |
| 字段附加件（Label / IconField / IftaLabel / KeyFilter / Mask） | 有 | 部分 | `FormItem` + 原生属性已覆盖主路径 |
| 提及（@ 补全） | — | Mention | 需富文本或 Textarea 联动，成本高于收益 |
| 字段集（Fieldset / Panel 折叠容器） | Fieldset / Panel | — | `Card` + `Collapsible` 可组合 |
| 其它长尾（`SpeedDial` / `Inplace` / `MeterGroup` / `Compare` / `Gallery` / `DynamicDialog` / `TieredMenu` / `MegaMenu` / `Dock` / `Sidebar` / `OrderList` / `PickList` / `BlockUI` / `Terminal` / `AnimateOnScroll` / `TimeSelect` / `Loading` 指令） | 多数有 | 少数有 | 均无下游证据；按[组件设计 §6](../components.md) 与 [Backlog §1.11](../../plan/backlog.md#_1-11-高级组件候选-管理端与效率向) 既有结论维持不自研或延后 |

## 4. 重复实现与自建件清单

按「库有等价件 → 下游仍自建」判定，并区分**包装层**（只做品牌样式 / 默认值）与**自建**（未使用库内等价件，或使用但有明确技术理由）。**除 `app-uploader` 已按 §3.1 记为潜在缺口外，其余各件均不构成新增组件候选**；处置方向是文档引导、配方或（少数）变体能力。

| 下游件 | 库内等价件 | 分级与依据 |
| :--- | :--- | :--- |
| `momei/components/app-tooltip.vue` | `Tooltip` / `TooltipText` | 包装层 |
| `momei/components/app-avatar.vue` | `Avatar` | 包装层 |
| `dependfix/apps/platform/app/components/loading-skeleton.vue` | `Skeleton` | 包装层 |
| `caomei-auth/components/base/base-dialog-v2.vue` / `base-tooltip.vue` / `input-v2.vue` / `password-v2.vue` | `Dialog` / `Tooltip` / `Input` / `Password` | 包装层（`-v2` 为迁移期包装） |
| `caomei-auth/components/base/status-badge.vue` | `Tag`（该件第 2 行包的是 `CaomeiTag`） | 包装层 |
| `momei/components/app-empty-state.vue` | `Empty` | 自建：手写 `Inbox` 图标 + `icon` / `action` 插槽，未引用 `Empty` |
| `momei/components/app-search.vue` | `SearchBar` | 自建：`Dialog` + `Input` + `Tag` 组成的搜索弹层，未引用 `SearchBar` |
| `momei/components/app-uploader.vue` | `FileUpload`（仅部分） | 自建：单行「输入框 + 上传按钮 + 拖放」；`FileUpload` 的 1 次真实用法在 `momei/components/settings/settings-profile.vue` |
| `dependfix/apps/platform/app/components/chart-canvas.vue` | `Chart` | 自建（有技术理由）：改用 chart.js 直接包装以 tree-shake，规避库内 `Chart` 的 `chart.js/auto` 全量引入（约 200KB） |

> **判定口径**：下游自建件若只做「品牌样式 + 默认值 + 领域约束」，就不构成库缺口；只有当下游需要**跨仓复制同一套交互**（≥2 仓同形）或**库内无等价交互**时，才登记为候选。

## 5. 结论

1. 基础控件面已饱和：三仓主力页面全部由库内组件承接，无二次组件库。
2. 真实缺口集中在**管理端骨架**（页面头、通知中心、语言切换器）；`FileUpload` 与「单行上传字段」的形态差异需在 M1-2 判定是变体能力还是留下游。
3. 领域外壳（验证码、手机号、语音输入、密码评分面板、TOC）建议留下游；`App Shell` / `Overlay` / `Fab` 维持 [Backlog §3](../../plan/backlog.md) 的不纳入结论，`TreeTable` / `Knob` / `OrgChart` 等长尾维持 [组件设计 §6](../components.md#_6-不自研) 的不自研结论。
4. 候选评分与 Backlog 登记由 M1-2 完成，本记录不预登记阶段条目。
