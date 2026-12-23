# 从 PrimeVue 迁移

本页只给迁移路径与通用约定。**逐组件映射的唯一事实源**是[设计规范 §7](../design/design-spec.md)；组件页尾「从 PrimeVue 迁移」节保留本组件映射并回链 §7，两者不一致时以 §7 为准。本页不复制映射表。

## 迁移流程

1. **并存接入**：本库前缀 `Caomei` / `caomei-` / `--caomei-*` 与 PrimeVue 的 `p-*` / `--p-*` 不冲突，可按路由或页面白名单逐页切换。
2. **先换 token**：把 `--p-*` 映射到 `--caomei-*`，保留 PrimeVue 变量给未迁移页；覆盖配方见[主题与样式设计 §4](../design/theming.md)。
3. **再换组件**：按 §7 与组件页逐组件替换；受控字段、事件载荷、插槽与类型契约同时变化的组件先评估是否值得桥接（见下节）。
4. **文案与语言**：通过 `CaomeiConfigProvider` 注入语言与自定义文案，未注入时回退简体中文，见[内建文案与语言](../components/locale.md)。
5. **逐页验证**：核对交互、可访问名、窄屏与暗色；窄屏口径见[响应式设计 §4](../design/responsive.md)。

## 直接替换还是桥接

| 信号 | 直接替换 | 桥接后再收敛 |
| --- | --- | --- |
| 调用点 | 少而集中 | 多，且跨页面 / 共享组件 |
| 差异面 | 标签与少量 prop 改名 | 受控字段、事件、插槽、类型契约同时变化 |
| 旧契约的消费方 | 仅当前页面 | 父组件、共享组件、测试或外部调用方 |

桥接层只承接契约（props / 事件 / 类型），不复刻观感；集中存放并标注移除条件，调用点归零即删除。三个高频约束：token 桥接不要放进具名 `@layer`（会被库侧 `:root` 覆盖）；`as-child` 场景用 `inheritAttrs: false` 把 `$attrs` 绑到内层触发器；放 `components/` 子目录的桥接组件按目录前缀命名或显式 import。组件能力以 §7 为准。

## 通用差异与常见陷阱

| 主题 | PrimeVue | caomei-ui |
| --- | --- | --- |
| 受控字段 | `v-model:visible` / `v-model:value` | `v-model:open` / `v-model` |
| 语义色 | `severity` | `tone` + `variant` |
| 尺寸档位 | `small` / `large` | `sm` / `lg` |
| 图标 | `icon="pi pi-x"` 字符串 | `#icon` 插槽 + `@lucide/vue` 组件 |
| 校验态 | `class="p-invalid"` | `:invalid` |
| 选项字段 | `option-label` / `option-value` | `optionLabel` / `optionValue` |
| 事件载荷 | 部分组件传原生事件 | 传业务值（布尔 / 数组等） |
| 命令式浮层 | `ref.toggle(event)` / `show` / `hide` | 声明式触发器 + `v-model:open` |
| 未实现能力 | — | 迁移前先读 §7 该组件的「未实现 / 未暴露」 |

> 表格类、选择器、表单控件的逐条差异（排序模型、`lazy`、`rowKey`、宽度上限、`@update:*` 回写等）写在 [DataTable](../components/data-table.md)、[Select](../components/select.md)、[DatePicker](../components/date-picker.md) 等组件页的迁移节，本页不再重复。

## 迁移前置与版本注意

- **运行环境**：`caomei-ui` 的 `engines` 要求 Node `^22.13.0 || >=24`（见 [安装与依赖](./installation.md)）；先升级 Node 再接入。
- **图标依赖**：图标组件由 `@lucide/vue` 提供，需要在消费方 `package.json` 中**直接声明**该依赖（见 [图标](../components/icons.md)），不要依赖传递安装。
- **Select / AutoComplete 必填**：两者自 `1.9.0` 起支持 `required`（触发器 / 输入框输出 `aria-required="true"`；提供 `name` 时触发原生表单校验）；`1.8.0` 未包含，在 `1.8.0` 上请使用 FormItem 视觉必填 + 提交前校验。`FormItem` 不自动注入语义，请把插槽作用域的 `required` 显式绑定到控件。
- **Select 的「全部 / 未分类」选项**：PrimeVue 允许 `null` 选项值；本库不渲染 `null` / `undefined` 选项值。请改用 `''` 哨兵 + `allowEmptyValue`（模型未选择为 `null`），在 API 边界把 `''` 映射回 `null`；示例见 [Select](../components/select.md)。
- **MultiSelect 宽度上限**：`1.9.0` 起移除 `--caomei-multi-select-max-width` 的根 / 触摸密度派生声明，在祖先覆盖 `--caomei-select-max-width` 可直接带动 MultiSelect；`1.8.0` 上仍需同时覆盖两个变量；升级 `1.9.0` 后可移除 `--caomei-multi-select-max-width` 冗余覆盖（见 [1.9.0 升级指南](/release-notes/1.9.0-upgrade)）。
- **FormItem 纵向间距**：`1.8.0` 起拆分为 `--caomei-form-item-label-gap` 与 `--caomei-form-item-message-gap`，旧的「统一 gap + 消息负 margin」配方请改为分别设置两个变量（见 [Form](../components/form.md) 与 [1.8.0 升级指南](/release-notes/1.8.0-upgrade)）。
- **Dialog 层级与最大化**：`1.8.0` 起模态浮层按打开顺序自动分层；`--caomei-z-global` 档位（`2000`）与 `Dialog` 的 `maximizable`（头部最大化 / 还原按钮，抛出 `maximize` / `unmaximize`）自 `1.9.0` 起提供（`1.8.0` 未包含：全局常驻浮层保留手动层级补丁或提高实例 `zIndex`，最大化用自定义全屏按钮 / CSS 配方过渡）。
- **DataTable 列 API**：本库没有 `<Column>` 子组件与 `size` prop；列用 `columns` 定义或 `#cell-{key}` 插槽，按钮密度用 token；`tableStyle`（`1.9.0` 起）绑定内层 `<table>` 的表级样式，替代深层选择器。`lazy` 需显式 `rowKey`，分页 `page` 为 1 基，`first` 需换算为 `page = Math.floor(first / rows) + 1`；`selection` 受控数组按对象身份匹配，刷新后按 `rowKey` 重映射。
- **Toast / Confirm**：改为在应用根部放 `CaomeiToastProvider`，通过 `useToast()` 的 `show` / `info` 等命令式调用；`ConfirmDialog` 用 `useConfirm()` 的 Promise 风格（见 [Toast](../components/toast.md)、[ConfirmDialog](../components/confirm-dialog.md)）。
- **i18n 注册**：`zh-CN` / `en-US` 预注册；其余 15 门语言经 `caomei-ui/locale/<code>` 按需引入并调用 `registerLocale()`。推荐在 `<CaomeiConfigProvider>` 渲染前 `await` 注册（避免首帧回落与未注册告警）；`1.9.0` 起注册表更新会驱动已创建 provider 重算（`1.8.0` 仍需 provider 前注册）。15 语 loader 示例见 [内建文案与语言](../components/locale.md)。
- **主题与样式覆盖**：全局 token 覆盖写在 `html:root`（按明暗写双份），组件优先用 token；未分层与 `@layer`、token > 根类 > `:deep` 与 `!important` 登记见[下游样式覆盖指引](./overriding-styles.md)。
- **Password 外层标签**：`CaomeiPassword` 继承 Input 的 `label`（映射为 `aria-label`）；不要把外层 `<label>` 文本与 `label` prop / `aria-label` 同时作为可访问名来源——用外层可见标签时配 `id` 且不传 `label`，否则仅用 `label` prop（见 [Password 无障碍](../components/password.md#无障碍)）。
- **Message / Button / Avatar 提示**：Message 的 `#icon` 插槽按 1em 图标设计（内建对齐 `margin-top: 0.25em`），自定义尺寸非 1em 时在插槽内自行对齐；Button 的 `label` 仅映射可访问名、不渲染可见文本，启用 `tooltip` 时根为多根，样式覆盖用祖先 + `:deep()`；Avatar 尺寸档与 PrimeVue 不一一对应，48px 等非内置档用 `--caomei-avatar-size` 覆盖（见各组件页）。
- **ProgressSpinner 任意尺寸**：PrimeVue 经 `style` 传宽高；本库按 `size` 档位（`sm` / `md` / `lg` = 16 / 24 / 32px）或覆盖 `--caomei-progress-spinner-size`（写在组件根类 / 元素自身，示例见 [ProgressSpinner](../components/progress-spinner.md)）。
- **npm 包内容**：`package.json#files` 仅声明 `dist/` 与 `THIRD-PARTY-LICENSES`（npm 打包仍会自动包含 `package.json`、`README`、`LICENSE` 等元文件），不包含 `CHANGELOG.md` 或迁移说明；版本变更与升级注意以仓库 [CHANGELOG](https://github.com/CaoMeiYouRen/caomei-ui/blob/master/CHANGELOG.md)、GitHub Release 与文档站 release-notes 为准（`1.7.0` 及更早的 npm 包同样适用）。
- **Vuetify 项目**：见 [从 Vuetify 迁移](./vuetify-migration.md)（栅格、utility 类、Form rules 与组件映射要点）。

## 宽度上限对照

控件宽度上限的设计口径与 token 作用域见[主题与样式设计 §4.1](../design/theming.md)；本库不提供 `fluid` prop，需要撑满列时把对应上限 token 覆盖为 `none`（或 `100%`），字段外层 / 祖先的作用域见[下游样式覆盖指引](./overriding-styles.md)。

| 组件 | 默认上限 | 覆盖 token | 作用域与说明 |
| :--- | :--- | :--- | :--- |
| `Select` | `20rem` | `--caomei-select-max-width` | 在 `.caomei-select__field` 或其祖先覆盖；`class` / `style` 落在字段外层 |
| `MultiSelect` | 回退 `--caomei-select-max-width`（默认同为 `20rem`） | `--caomei-multi-select-max-width`（更高优先级） | `1.9.0` 起祖先覆盖 select 变量可联动；`1.8.0` 需同时覆盖两个变量 |
| `AutoComplete` | 回退 `--caomei-select-max-width`（默认同为 `20rem`） | `--caomei-auto-complete-max-width` | 联动规则同 MultiSelect |
| `DatePicker` | 日期 `12rem` / 含时间 `15rem` / 区间 `18rem` / 月·年 `13rem` | `--caomei-date-picker-max-width` | 不继承 select 变量；默认按内容档位在组件内给出 |
| `TimePicker` | `input` 模式为 `fit-content`（按内容收敛）；`wheel` / `both` 为含秒 `11.5rem` / 只到分钟 `8.5rem`；12 小时制再加 `3.75rem` | `--caomei-time-picker-max-width` | 不继承 select 变量；覆盖后两种形态都会随之拉伸 |
| `InputNumber` | `12rem` | `--caomei-input-number-max-width` | 触摸密度轴下默认放开为 `none` |
| `Input` / `Textarea` | 无上限 | — | 宽度由容器控制（`width: 100%`） |

> 触摸密度轴（`data-density="touch"`）下 `Select` / `MultiSelect` / `AutoComplete` / `InputNumber` 的上限放开为 `none`；`DatePicker` / `TimePicker` 不随密度轴放开上限（仍放大高度与字号）。

## 迁移后自检

- [ ] `v-model:*`、事件名与载荷已按 §7 / 组件页改完，类型检查通过。
- [ ] 受控表格状态（`multiSortMeta` / `expandedRowGroups` / `expandedRows` / `selection` / `page`）已在 `@update:*` 回写。
- [ ] `lazy` 表格已显式 `rowKey`；分页 `first` 已换算为 1 基 `page`。
- [ ] 字符串图标名与 `severity` / `small` / `large` / `fluid` 等 PrimeVue 命名已清除。
- [ ] 浮层打开 / 关闭 / Esc / 焦点回归已复验；窄屏与暗色无横向溢出、无文案缺失。
- [ ] 引入过桥接层时已写移除条件，归零的已删除。

## 相关阅读

- [设计规范 §7：迁移映射](../design/design-spec.md)
- [主题与样式设计](../design/theming.md)、[响应式设计](../design/responsive.md)
- [组件总览](../components/index.md)、[图标](../components/icons.md)、[内建文案与语言](../components/locale.md)
