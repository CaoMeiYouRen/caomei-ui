# 发布说明

面向消费方的逐版说明：每版主要改动概览、升级提示与升级指南链接。源文件位于 `docs/release-notes/<version>.md`，发布时按版本原文放在 GitHub Release 正文**最前面**（提交分组随后，仅用于追溯）；详细迁移步骤见同目录 `<version>-upgrade.md`。

> 约定：`BREAKING` 变更同时列在 [CHANGELOG](https://github.com/CaoMeiYouRen/caomei-ui/blob/master/CHANGELOG.md) 的 `BREAKING CHANGES` 段；分级口径与撰写要求见[发布指南 §10.1](../guide/release.md)。

## 版本

- [1.9.2](./1.9.2)：`FormItem` 标签点击聚焦可见控件与 `SelectButton` / `Slider` 窄屏边界修复、`reka-ui` 2.13.1 / `@tanstack/vue-table` 9.3.8 / `@lucide/vue` 1.96.0 依赖与安全 override 更新、移动端与组件文档同步（无 BREAKING）。
- [1.9.1](./1.9.1)：DataTable 分页回写去重与 Button reduced-motion 加载指示修复、下游兼容矩阵扩面、样式 / 迁移 recipe 文档与工具链依赖更新（Node engines 收紧 `^22.13.0 || >=24`；无 BREAKING）。
- [1.9.0](./1.9.0)：`Select` / `AutoComplete` 必填语义、`Dialog` 最大化与 17 语文案、`registerLocale` 运行期响应、MultiSelect 宽度上限修复、`--caomei-z-global`、DataTable `tableStyle`、Rating 半星 24px 目标，以及 Vuetify / PrimeVue 迁移文档（[升级指南](./1.9.0-upgrade)）。
- [1.8.0](./1.8.0)：浮层默认堆栈（自动分层，`zIndex` 降为高级覆盖）、`Collapsible` 内建指示箭头、`VirtualList` 分组与粘性组头、`ActionSheet` 多档高度、`Picker` 有界自动可见行数（3–7 行 + `minVisibleCount` / `maxVisibleCount`）、`InputNumber` 步进按钮宽度动态与数值区变化、`TimePicker` wheel 字段宽度对齐、中性焦点表达、`TreeVirtualizer` 条目 `li`→`div` 与 `disabled` 语义、`Descriptions` 窄容器退纵向、`Cascader` 面板收缩与列宽变量、24px 命中区与列表标记修复，以及 `Button` / `Input` / `Select` / `Card` / `Form` 样式钩子（[升级指南](./1.8.0-upgrade)）。
- [1.7.0](./1.7.0)：管理端骨架三件（`PageHeader` / `NotificationPanel` / `LanguageSwitcher`）、`DataTable` 服务端排序与表级插槽 / 选择列宽度 / 列最小宽、`Avatar` `xlarge` 与图片 attrs、模态实例级 `zIndex`、`Select` `class` / `style` 落点变更、`Paginator` 区间文案、`Toolbar` 换行、`Drawer` 软键盘、`Image` 预览旋转 / 缩放、焦点环 token 与 `Form` 标签聚焦（[升级指南](./1.7.0-upgrade)）。
- [1.6.0](./1.6.0)：11 个新组件（`Collapsible` / `Combobox` / 移动端手势四件 / `PinchZoom` / `SearchBar` / `List` / `NoticeBar` / `VirtualList`）、可选 peer 内核注入、`DatePicker` 月 / 年粒度、17 语、8 处默认边框对比度、`Password` / `Combobox` 命中区与间距、`Button` 行高与文档站 landmark（[升级指南](./1.6.0-upgrade)）。
- [1.5.0](./1.5.0)：20 个新组件（含 Editable / TagGroup / TreeVirtualizer / Picker / Sticky）、`qrcode` 改为直接依赖（未使用即被摇树）+ `check:qrcode-treeshake` 门禁、非模态浮层首击穿透、`Cascader` 面板几何修复、`DataTable` 行高与表单提交语义等升级注意。
- [1.4.0](./1.4.0)：`CaomeiButton` 根节点形态、按钮内容单行截断、`DataTable` 文本包装与行高、浮层展开态 `inert` 隔离，附三家下游的实测证据与适配写法。
- [1.3.0](./1.3.0)：动效体系、图标体系、触摸目标、组件增强与工具链。
- [1.2.0](./1.2.0)：`DatePicker` 范围选择与 `v-model` 类型放宽、Toast 逐语气样式、`DataTable` 迁移适配。
- [1.1.0](./1.1.0)：移动端密度轴与 `data-density="touch"`、`Form` / `FormItem` 组合层、CI 发布链路（OIDC）。

## 兼容策略

- 冻结面与非冻结面的定义见[版本与兼容策略](../guide/version-policy.md)；DOM 结构、类名、计算样式属非冻结面，不构成 SemVer 破坏，但仍是消费方可见变化，须按上条写升级注意。
- 升级前建议先读目标版本的「消费方可见变化」，再按「适配」一栏逐项核对本仓用法。
