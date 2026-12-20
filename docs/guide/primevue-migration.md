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

## 迁移前置与 1.8.0 注意

- **运行环境**：`caomei-ui` 的 `engines` 要求 Node `>=22`（见 [安装与依赖](./installation.md)）；先升级 Node 再接入。
- **图标依赖**：图标组件由 `@lucide/vue` 提供，需要在消费方 `package.json` 中**直接声明**该依赖（见 [图标](../components/icons.md)），不要依赖传递安装。
- **Select / AutoComplete 必填**：两者均支持 `required`（触发器 / 输入框输出 `aria-required="true"`；提供 `name` 时触发原生表单校验；**主干 / 下一版本新增，1.8.0 未包含**，在 1.8.0 上请使用 FormItem 视觉必填 + 提交前校验）。`FormItem` 不自动注入语义，请把插槽作用域的 `required` 显式绑定到控件。
- **Select 的「全部 / 未分类」选项**：PrimeVue 允许 `null` 选项值；本库不渲染 `null` / `undefined` 选项值。请改用 `''` 哨兵 + `allowEmptyValue`（模型未选择为 `null`），在 API 边界把 `''` 映射回 `null`；示例见 [Select](../components/select.md)。
- **MultiSelect 宽度上限（1.8.0 过渡）**：`1.8.0` 在 `:root` 声明了 `--caomei-multi-select-max-width`，只覆盖 `--caomei-select-max-width` 不会生效；在 `1.8.0` 上请同时覆盖两个变量（或等下一次发布，该根声明已在主干移除）。
- **FormItem 纵向间距**：`1.8.0` 拆分为 `--caomei-form-item-label-gap` 与 `--caomei-form-item-message-gap`，旧的「统一 gap + 消息负 margin」配方请改为分别设置两个变量（见 [Form](../components/form.md) 与 [1.8.0 升级指南](/release-notes/1.8.0-upgrade)）。
- **Dialog 层级与最大化**：`1.8.0` 起模态浮层按打开顺序自动分层；`--caomei-z-global` 档位（`2000`）与 `Dialog` 的 `maximizable`（头部最大化 / 还原按钮，抛出 `maximize` / `unmaximize`）为**主干 / 下一版本新增，1.8.0 未包含**；在 1.8.0 上全局常驻浮层请保留手动层级补丁或提高实例 `zIndex`，最大化使用自定义全屏按钮 / CSS 配方过渡。
- **DataTable 列 API**：本库没有 `<Column>` 子组件与 `size` prop；列用 `columns` 定义或 `#cell-{key}` 插槽，按钮密度用 token。`lazy` 需显式 `rowKey`，分页 `page` 为 1 基，`first` 需换算为 `page = Math.floor(first / rows) + 1`；`selection` 受控数组按对象身份匹配，刷新后按 `rowKey` 重映射。
- **Toast / Confirm**：改为在应用根部放 `CaomeiToastProvider`，通过 `useToast()` 的 `show` / `info` 等命令式调用；`ConfirmDialog` 用 `useConfirm()` 的 Promise 风格（见 [Toast](../components/toast.md)、[ConfirmDialog](../components/confirm-dialog.md)）。
- **i18n 注册**：`zh-CN` / `en-US` 预注册；其余 15 门语言经 `caomei-ui/locale/<code>` 按需引入并调用 `registerLocale()`。推荐在 `<CaomeiConfigProvider>` 渲染前 `await` 注册（避免首帧回落与未注册告警）；运行期注册更新已创建 provider 为主的**主干 / 下一版本新增**（1.8.0 仍需 provider 前注册）。15 语 loader 示例见 [内建文案与语言](../components/locale.md)。
- **Vuetify 项目**：见 [从 Vuetify 迁移](./vuetify-migration.md)（栅格、utility 类、Form rules 与组件映射要点）。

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
