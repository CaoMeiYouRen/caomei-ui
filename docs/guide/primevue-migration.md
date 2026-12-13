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
