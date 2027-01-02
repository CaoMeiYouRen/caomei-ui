# caomei-ui

## 1.9.2 主要改动

- **FormItem 标签点击聚焦可见控件**：点击标签时跳过 `aria-hidden` / `hidden` / `inert` 的隐藏控件（如 `Select` 必填场景的隐藏原生 `select`），聚焦实际可见控件并同步焦点可见样式（对应 `caomei-auth` UI-OBS-01）。
- **移动端窄屏边界修复**：`SelectButton` 在 ≤768 档超长选项标签改在段内折行，不再撑宽根盒子或引起页面横向溢出；`Slider` 在极窄容器下轨道最小宽收敛为 `min(120px, 100%)`，消除 320 档横向溢出；桌面 >768 保持原样。
- **依赖与供应链**：运行时 `reka-ui` 2.13.1、`@tanstack/vue-table` 9.3.8、`@lucide/vue` 1.96.0（lockfile 解析）；安全 override 上修 `ws` ^8.23.4、`js-yaml` 4.3.3、`minimatch` ^11.0.25、`tar` ^8.2.2、`node-forge` ^1.5.0；开发依赖小幅升级（`vite` 8.4.6、`stylelint` 18.3.0、`vue-component-meta` 3.4.5、`unplugin-vue` 8.1.0 等）。
- **文档与治理**：移动端就绪文档与 `SelectButton`·`Slider`·`Form`·`Tree` 组件页及对应英文版本同步；响应式设计文档（`docs/design/responsive.md`，无独立英文版）同步更新；Phase 69 归档、2027-01-01 周审计与 Phase 70 交付记录（B1 窄屏边界、C1 内部性能探针校准与基线记录（非运行时性能改动）、C2 包体审计、D1 极简样式审计、E1 一线库对标刷新）。

## 升级注意

- 无公共 props / events / slots / CSS 变量 / 类名变更，无 BREAKING；`FormItem` 标签聚焦为行为修复，`SelectButton` / `Slider` 改动仅作用于窄屏 / 极窄容器，桌面视觉基线未重采。
- 运行时依赖 `reka-ui` 2.13.1、`@tanstack/vue-table` 9.3.8 与 `@lucide/vue` 1.96.0 随本版上版，请重新安装依赖并复核下游 `typecheck` / `build`（发布后由 Downstream Compat 自动 dispatch 复验）。
- 完整口径与升级说明见[发布指南](https://github.com/CaoMeiYouRen/caomei-ui/blob/master/docs/guide/release.md) §10。

## [1.9.2](https://github.com/CaoMeiYouRen/caomei-ui/compare/v1.9.1...v1.9.2) (2027-01-02)


### 🐛 Bug 修复

* **form:** 标签点击跳过隐藏控件聚焦可见控件 ([c5116bc](https://github.com/CaoMeiYouRen/caomei-ui/commit/c5116bc))
* **perf:** 校准性能基线并加固移动端探针 ([05ed0cb](https://github.com/CaoMeiYouRen/caomei-ui/commit/05ed0cb))
* **ui:** 修复移动端窄屏边界（SelectButton 长标签 / Slider 极窄容器） ([37da3be](https://github.com/CaoMeiYouRen/caomei-ui/commit/37da3be))

## 1.9.1 主要改动

- **DataTable 分页回写修复**：非受控分页切换每页条数时，父级 `v-model:rows` 同值回写不再二次触发 `page` 事件；外部 `rows` / `totalRecords` 变化语义保持。
- **Button reduced-motion 加载指示**：`prefers-reduced-motion: reduce` 下改为静态虚线环 + 中心点，保留 `aria-busy` 与禁用语义；普通模式动画与尺寸不变。
- **下游兼容矩阵扩面**：Downstream Compat 新增 `caomei-todo`、`rss-impact-next`、`afdian-linker`（最低 `typecheck` + `build`；关键流 / 视觉按未覆盖登记）。
- **文档与迁移契约**：样式覆盖契约、DataTable 受控 selection 重映射、Dialog 提交态、Toast 去重与窄屏定位等中英 recipe 与迁移文档补齐。
- **工具链与供应链**：Node engines 收紧为 `^22.13.0 || >=24`；`@tanstack/vue-table` 9.3.4、`@lucide/vue` 1.94.0、`domutils` 4.1.2（开发作用域安全 override）、`eslint-config-cmyr` 3.0.0、Vitest / coverage-v8 5.1.2；移除 TODO to Issue 工作流。

## 升级注意

- 请确认运行环境 Node.js 满足 `^22.13.0 || >=24`（Node 22.13 以下与 Node 23 不在支持范围）。
- 无公共 props / events / slots / CSS 变量 / 类名变更，无 BREAKING；行为修复与文档更新不要求下游强制改动，视觉基线未重采。
- 下游兼容矩阵新增条目的首次真实 run 在发布后 / 授权 dispatch 时复核；完整发布与升级口径见 [发布指南](https://github.com/CaoMeiYouRen/caomei-ui/blob/master/docs/guide/release.md) §10。

## [1.9.1](https://github.com/CaoMeiYouRen/caomei-ui/compare/v1.9.0...v1.9.1) (2026-12-26)


### 🐛 Bug 修复

* **button:** 补足 reduced-motion 下的加载指示 ([beb4415](https://github.com/CaoMeiYouRen/caomei-ui/commit/beb4415))
* **data-table:** 修复 setPageSize 重复触发 page 事件 ([9747cf5](https://github.com/CaoMeiYouRen/caomei-ui/commit/9747cf5))
* **deps:** 适配 fontkit 3.1.1 自带类型 ([#157](https://github.com/CaoMeiYouRen/caomei-ui/issues/157)) ([8058c08](https://github.com/CaoMeiYouRen/caomei-ui/commit/8058c08))

## 1.9.0 主要改动

- **Select / AutoComplete 必填语义**：新增 `required`（默认 `false`），触发器 / 输入框输出 `aria-required="true"`，提供 `name` 时作用于隐藏原生表单控件触发原生校验；`allowEmptyValue` 下开发期提示原生校验不生效；`FormItem` 插槽的 `required` 可直接绑定。
- **Dialog 最大化**：新增 `maximizable` / `maximizeLabel` / `restoreLabel`；头部最大化 / 还原按钮，全屏铺满并叠加 `--caomei-safe-area-*` 安全区，最大化时暂停 `breakpoints`，关闭 / 关闭 prop 恢复默认尺寸；新增 `maximize` / `unmaximize` 事件、17 语 `dialog.maximize` / `dialog.restore` 文案与内建图标。
- **语言运行期注册响应**：`registerLocale()` 后已创建的 provider 自动重算文案与语言码；`LanguageSwitcher` 默认候选列表随注册刷新。
- **MultiSelect 宽度上限修复**：移除 `--caomei-multi-select-max-width` 的根 / 触摸密度派生声明，祖先覆盖 `--caomei-select-max-width` 可直接带动 MultiSelect（1.8.0 上需同时覆盖两个变量）。
- **全局浮层档位**：新增 `--caomei-z-global: 2000` 预留档位，供应用级常驻浮层位于自动模态堆栈之上；累计层号复用边界见设计规范。
- **DataTable `tableStyle`**：新增 `tableStyle` prop 绑定内层 `<table>`，便于覆盖表级样式（替代深层选择器）。
- **Rating 半星命中区**：半星模式改为每星单一 24×24 指针目标，按指针 x 取 0.5 / 1，并保留 step 级 radio 供键盘 / 读屏；间距与整星共用 24px 反推公式。
- **迁移与组件文档**：新增中英 Vuetify 迁移指南与导航；PrimeVue 迁移页补充迁移前置与 1.8.0 注意（`required`、`null` 哨兵、宽度上限、FormItem 间距、DataTable 列 API、Toast / Confirm、i18n 注册时机、Node `>=22`、`@lucide/vue` 直接依赖）；1.8.0 升级指南补下游迁移核对；Select / AutoComplete / Form / Dialog / Locale 组件页中英同步。
- 本版不含新的运行时依赖；无破坏性 API 变更（新增能力均为附加式，未发现删除 / 重命名 / required 收紧）。

## 升级指南

从 `1.8.0` 升级前请阅读 [1.9.0 升级指南](https://github.com/CaoMeiYouRen/caomei-ui/blob/master/docs/release-notes/1.9.0-upgrade.md)，重点关注：

- `Select` / `AutoComplete` `required` 默认关闭，按需开启；`allowEmptyValue` 下原生校验不生效，需提交前校验。
- `Dialog` `maximizable` 默认关闭；头部新增 `.caomei-dialog__actions` 包裹层（DOM 属非冻结面，若依赖直接子选择器请复核）。
- `registerLocale()` 支持运行期更新已创建 provider 与 `LanguageSwitcher` 默认候选；仍建议渲染前 `await` 注册。
- MultiSelect 宽度上限根声明已移除，1.8.0 上添加的 `--caomei-multi-select-max-width` 冗余覆盖可按需移除。
- 新增 `--caomei-z-global`、DataTable `tableStyle`、Rating 半星 24px 目标；涉及视觉基线的下游请按升级指南复核。

## 已知限制

- 真机验收（iOS `dvh` / 触摸惯性 / OTP 自动填充 / 拖拽 / 捏合）仍无设备证据。
- `dialog.maximize` / `dialog.restore` 的 15 个按需语种文案按既有风格补写，待母语复核；`en-US` / `zh-CN` 为源文案。
- `Select` 不渲染 `null` / `undefined` 选项值；「全部 / 未分类」请使用 `''` + `allowEmptyValue` 并在 API 边界转换为 `null`。
- 其它待评估候选（N2/N3/N4/N6/N7/N8/N9/N10 `busy`/N11/N13/N14 余项）仍在 [Backlog](https://github.com/CaoMeiYouRen/caomei-ui/blob/master/docs/plan/backlog.md) 跟踪。

# [1.9.0](https://github.com/CaoMeiYouRen/caomei-ui/compare/v1.8.0...v1.9.0) (2026-12-20)


### ✨ 新功能

* **data-table:** 新增 tableStyle 并补 M3 盘点与缺口分级 ([38fe7d2](https://github.com/CaoMeiYouRen/caomei-ui/commit/38fe7d2))
* **dialog:** 支持最大化与还原 ([5df068e](https://github.com/CaoMeiYouRen/caomei-ui/commit/5df068e))
* **locale:** 支持运行期注册更新语言 ([495cc41](https://github.com/CaoMeiYouRen/caomei-ui/commit/495cc41))
* **overlay:** 新增全局浮层档位并补三层嵌套层级契约 ([29a206b](https://github.com/CaoMeiYouRen/caomei-ui/commit/29a206b))
* **rating:** 半星改为单星单目标 24px 命中区 ([20493fa](https://github.com/CaoMeiYouRen/caomei-ui/commit/20493fa))
* **select:** 支持 Select 与 AutoComplete 必填语义 ([e5d8cbf](https://github.com/CaoMeiYouRen/caomei-ui/commit/e5d8cbf))


### 🐛 Bug 修复

* **theme:** 修正派生钩子根声明并锁定样式钩子覆盖契约 ([8edd4f7](https://github.com/CaoMeiYouRen/caomei-ui/commit/8edd4f7))

## 1.8.0 主要改动

- **浮层默认堆栈**：`Dialog` / `Drawer` / `ConfirmDialog` 按打开顺序自动分层（并列 Dialog 也生效）；锚定浮层从触发层派生；`Toast` / `Image` 位于顶层。显式 `zIndex` 降为高级覆盖。
- **`Collapsible`**：默认外观改为内建 `ChevronDown` 指示箭头 + 底部分隔线 + 触发器内边距 / 字重 500；新增 `.caomei-collapsible__title` 包裹层。
- **`VirtualList`**：支持分组与粘性组头（`groups` / `groupHeaderHeight` / `stickyGroupHeaders` 与 `#group-header` 插槽）。
- **`ActionSheet`**：支持多档高度（`size` / `height`）。
- **`Picker`**：默认可见行数由固定 5 改为有界自动——未传 `visibleCount` 时按所有列最大选项数取 `clamp(最大选项数, minVisibleCount, maxVisibleCount)`（默认 3–7 行）；新增 `minVisibleCount`（默认 3）/ `maxVisibleCount`（默认 7），显式 `visibleCount` 仍优先。
- **样式覆盖钩子**：`Button` / `Input` / `Select` 新增表面状态覆盖钩子；`Card` 新增 filled 专属背景钩子 `--caomei-card-filled-bg`；`Form` / `FormItem` 拆分纵向节奏钩子；新增浮层组件级圆角 / 阴影钩子（如 `--caomei-dialog-radius` / `--caomei-dialog-shadow`）；已披露的组件钩子默认值集中声明。
- **`Cascader`**：面板宽度随列内容收缩、消除悬停死区；列宽可经 `--caomei-cascader-column-min-width` / `--caomei-cascader-column-max-width` 调整。
- **`InputNumber`**：步进按钮收窄并随可用宽度动态调整（`clamp(24px, 14%, min(控件高度, 44px))`）。
- **焦点表达**：文本录入控件改用中性焦点（边框加深 + 中性微光）；`TimePicker` / `TimeInput` 段位为浅底 + 2px 中性下划线；`Editable` 默认边界改为控件边界色；外发光型组件统一消费中性的 `--caomei-focus-glow`。
- **命中区与列表**：Toast / Dialog / Drawer / Popover 关闭按钮与 `Rating` 默认整星步进扩到 24px 命中区；`Tree` / `TreeVirtualizer` 展开箭头改为只展开、不改变选中；`NavigationMenu` 面板对齐激活触发器并修复列表布局；`BreadcrumbItem` / `MenuItem` / `SubMenu` / `TimelineItem` 补 `list-style: none`。
- **细节修复**：`Alert` / `Message` 图标与标题首行垂直居中；`Calendar` / `DatePicker` 日期悬停底色改用 `bg-hover`；`Descriptions` 窄容器条目退为纵向；`TreeVirtualizer` 条目由 `li` 改为 `div` 并补悬停底色与 `disabled` 语义。
- 本版不含新的运行时依赖；无 `BREAKING`（`check:consumer-impact`：breaking 0）。

## 升级指南

从 `1.7.0` 升级前请阅读 [1.8.0 升级指南](https://github.com/CaoMeiYouRen/caomei-ui/blob/master/docs/release-notes/1.8.0-upgrade.md)，重点关注：

- 浮层默认堆叠：可移除下游手动层级补丁（如 caomei-auth 的 `dialog-layers.ts`）。
- `Collapsible` 默认外观变化与 `#trigger` 插槽范围收窄。
- `Picker` 默认可见行数改为自动（3–7 行）：需稳定高度时显式传 `visibleCount`。
- `Descriptions` 须放在有确定宽度的块级容器中（窄容器条目退为纵向）。
- `InputNumber` 步进按钮宽度与 `TimePicker` wheel 字段宽度（含秒约 `11.5rem`，相对 1.7.0 约 +6px）的视觉变化。

## 已知限制

- 真机验收（iOS `dvh` / 触摸惯性 / OTP 自动填充 / 拖拽 / 捏合）仍无设备证据。
- `Rating` 半星步进的星间距保持现状，命中区合规待后续改造。
- 分组列表 / 虚拟列表的能力提升不替代下游自建上传字段等既有页面逻辑，采用由下游在升级窗口决定。

# [1.8.0](https://github.com/CaoMeiYouRen/caomei-ui/compare/v1.7.0...v1.8.0) (2026-12-19)


### ⚡ 性能优化

* **ci:** 周回归 E2E 按 project 分片并行 ([1374599](https://github.com/CaoMeiYouRen/caomei-ui/commit/1374599))
* **release:** 预检单测只跑一次 ([49186c3](https://github.com/CaoMeiYouRen/caomei-ui/commit/49186c3))


### ✨ 新功能

* **action-sheet:** 支持多档高度 ([d182183](https://github.com/CaoMeiYouRen/caomei-ui/commit/d182183))
* **button:** 新增表面状态覆盖钩子 ([747e8c4](https://github.com/CaoMeiYouRen/caomei-ui/commit/747e8c4))
* **card:** 新增 filled 独立背景钩子 ([dcfab63](https://github.com/CaoMeiYouRen/caomei-ui/commit/dcfab63))
* **collapsible:** 内建指示箭头与标题容器并修正收起动效 ([66e3287](https://github.com/CaoMeiYouRen/caomei-ui/commit/66e3287))
* **form:** 拆分 FormItem 纵向节奏钩子 ([460d29c](https://github.com/CaoMeiYouRen/caomei-ui/commit/460d29c))
* **governance:** 新增 E2E CI 登记守卫 ([0b11c5a](https://github.com/CaoMeiYouRen/caomei-ui/commit/0b11c5a))
* **input:** 新增表面状态覆盖钩子 ([edd3a27](https://github.com/CaoMeiYouRen/caomei-ui/commit/edd3a27))
* **overlay:** 导航与提示浮层接入层级 ([5319bb7](https://github.com/CaoMeiYouRen/caomei-ui/commit/5319bb7))
* **overlay:** 新增浮层层级内核并接入模态 ([22dadea](https://github.com/CaoMeiYouRen/caomei-ui/commit/22dadea))
* **overlay:** 新增浮层视觉 token 钩子 ([131219f](https://github.com/CaoMeiYouRen/caomei-ui/commit/131219f))
* **overlay:** 特殊层抬升并补嵌套演示 ([2d0a612](https://github.com/CaoMeiYouRen/caomei-ui/commit/2d0a612))
* **picker:** 支持有界自动可见行数 ([657dc0d](https://github.com/CaoMeiYouRen/caomei-ui/commit/657dc0d))
* **select:** 新增表面状态覆盖钩子 ([cc370be](https://github.com/CaoMeiYouRen/caomei-ui/commit/cc370be))
* **select:** 表单锚定浮层接入自动层级 ([5aa39cd](https://github.com/CaoMeiYouRen/caomei-ui/commit/5aa39cd))
* **theme:** 集中声明已披露组件钩子默认值 ([508c110](https://github.com/CaoMeiYouRen/caomei-ui/commit/508c110))
* **virtual-list:** 支持分组与粘性头 ([e63ef56](https://github.com/CaoMeiYouRen/caomei-ui/commit/e63ef56))


### 🐛 Bug 修复

* **a11y:** 修复 Cascader 与 InputNumber 示例可访问名 ([6fd6f56](https://github.com/CaoMeiYouRen/caomei-ui/commit/6fd6f56))
* **a11y:** 关闭按钮命中区补足 24px ([5b5ab0f](https://github.com/CaoMeiYouRen/caomei-ui/commit/5b5ab0f))
* **calendar:** 日期悬停底色改用 bg-hover ([f4e640c](https://github.com/CaoMeiYouRen/caomei-ui/commit/f4e640c))
* **cascader:** 面板随列内容收缩并消除悬停死区 ([180d206](https://github.com/CaoMeiYouRen/caomei-ui/commit/180d206))
* **ci:** 修复 eslint-config-cmyr 2.4.0 升级后的 lint 失败 ([#144](https://github.com/CaoMeiYouRen/caomei-ui/issues/144)) ([9eef7f6](https://github.com/CaoMeiYouRen/caomei-ui/commit/9eef7f6))
* **descriptions:** 窄容器条目退为纵向避免文字重叠 ([47a602c](https://github.com/CaoMeiYouRen/caomei-ui/commit/47a602c))
* **docs:** 补强 VitePress 2 语言链路守卫与测试环境 ([6ceee95](https://github.com/CaoMeiYouRen/caomei-ui/commit/6ceee95))
* **file-upload:** 移除按钮接入 24px 命中区 ([3ebfa68](https://github.com/CaoMeiYouRen/caomei-ui/commit/3ebfa68))
* **focus:** 字段壳与原生输入统一中性焦点 ([08d08f4](https://github.com/CaoMeiYouRen/caomei-ui/commit/08d08f4))
* **focus:** 字段壳与原生输入统一消费外发光 token ([1e568c6](https://github.com/CaoMeiYouRen/caomei-ui/commit/1e568c6))
* **focus:** 文本录入控件改用中性焦点 ([159e7c8](https://github.com/CaoMeiYouRen/caomei-ui/commit/159e7c8))
* **focus:** 文本录入控件改用外发光与段位内描边 ([7567b39](https://github.com/CaoMeiYouRen/caomei-ui/commit/7567b39))
* **governance:** 逐字符剥离列表标记守卫注释 ([bc31265](https://github.com/CaoMeiYouRen/caomei-ui/commit/bc31265))
* **input-number:** 收窄步进按钮并让位数值区 ([2340dcf](https://github.com/CaoMeiYouRen/caomei-ui/commit/2340dcf))
* **input-number:** 步进按钮宽度随可用宽度动态调整 ([c1e0eee](https://github.com/CaoMeiYouRen/caomei-ui/commit/c1e0eee))
* **list:** 组件 li 自证列表标记复位 ([b4be669](https://github.com/CaoMeiYouRen/caomei-ui/commit/b4be669))
* **message:** 图标与标题首行垂直居中 ([bfc9188](https://github.com/CaoMeiYouRen/caomei-ui/commit/bfc9188))
* **navigation-menu:** 面板对齐激活触发器并修复列表布局 ([73b9cdd](https://github.com/CaoMeiYouRen/caomei-ui/commit/73b9cdd))
* **rating:** 默认整星命中区扩到 24px ([c18c98c](https://github.com/CaoMeiYouRen/caomei-ui/commit/c18c98c))
* **scripts:** 生成器区分文档与发布差分 ([4b79463](https://github.com/CaoMeiYouRen/caomei-ui/commit/4b79463))
* **test:** 固定测试环境 NODE_ENV 为 test ([9ec9b56](https://github.com/CaoMeiYouRen/caomei-ui/commit/9ec9b56))
* **time-picker:** 滚轮面板与字段等宽并对齐时分秒 ([90fc264](https://github.com/CaoMeiYouRen/caomei-ui/commit/90fc264))
* **time-picker:** 统一滚轮两种模式的字段宽度 ([7d2452b](https://github.com/CaoMeiYouRen/caomei-ui/commit/7d2452b))
* **tree-virtualizer:** 移除默认列表圆点并补悬停反馈 ([47f962b](https://github.com/CaoMeiYouRen/caomei-ui/commit/47f962b))
* **tree:** 展开箭头只展开不选中并扩大命中区 ([1c4dc5f](https://github.com/CaoMeiYouRen/caomei-ui/commit/1c4dc5f))

## 1.7.0 主要改动

- 新增管理端骨架组件：`PageHeader`、`NotificationPanel`、`LanguageSwitcher`。
- `DataTable`：新增 `manualSorting`（服务端排序）、表级 `#header` / `#footer`、`selectionColumnWidth` 与列 `minWidth`；受控排序第三次点击回到未排序。
- `Avatar`：新增 `xlarge`（64px / 20px）档位，`loading` / `decoding` / `crossorigin` / `referrerpolicy` 透传到内部 `<img>`。
- 模态浮层：`Dialog` / `Drawer` / `ConfirmDialog` 支持实例级 `zIndex`（内容取该值、遮罩取 `zIndex - 1`，未传时沿用固定档位）。
- `Select`：`class` / `style` 落点由触发器移到**字段外层**（限宽元素），与 `Input` / `Textarea` / `MultiSelect` / `AutoComplete` 的 attrs 分流一致。
- `Paginator`：内建「x 到 y 共 n 条」区间文案；`Toolbar` 在 769–1023px 区间按容器宽度换行；底部 `Drawer` 跟随软键盘上移。
- `Image` 预览：新增缩小 / 还原 / 放大 / 左旋 / 右旋工具条、滚轮与双指捏合缩放、拖动平移与键盘快捷键。
- 焦点环：新增 `--caomei-focus-ring-width` / `style` / `color` 语义 token，交互组件统一消费；`Form` 标签点击聚焦内部控件，`FormItem` 插槽暴露 `required` / `aria-required`。
- 细节修复：`NoticeBar` 图标与标题对齐、列表 / 菜单悬停与选中高亮、`NotificationPanel` 徽标对比度、受控排序清除等。

> 本版不含新的运行时依赖；`semantic-release` 26 等发布链变化仅影响维护者。

## 升级指南

从 `1.6.0` 升级前请阅读 [1.7.0 升级指南](https://github.com/CaoMeiYouRen/caomei-ui/blob/master/docs/release-notes/1.7.0-upgrade.md)，重点关注：

- `Select` `class` / `style` 落点变更：若曾用组件类定制触发器外观，需改用 `:deep(.caomei-select)` 或 token。
- `DataTable` 服务端排序需显式传 `manualSorting`；`lazy` 仍只接管分页。
- `Avatar` `xlarge` 映射与图片 attrs 接线；`class` / 其余 attrs 仍透传到根元素，图片 attrs 只作用于内部 `<img>`。
- 模态实例级 `zIndex` 的整数约束、遮罩换算与并列挂载顺序边界。
- `Paginator` 区间文案、`Toolbar` 换行档与 `Drawer` 软键盘行为。

## 已知限制

- 真机验收（iOS `dvh` / 触摸惯性 / OTP 自动填充 / 拖拽 / 捏合）仍无设备证据。
- `1.6.0` 新增语言的母语审校仍未全部完成；部分编辑器 / 图表语言包为缺包回落。
- `VirtualList` 不提供 `DataTable` / `DataView` 虚拟版；分组虚拟列表、`ActionSheet` 多档高度仍为 Backlog 候选。
- 模态实例级 `zIndex` 不自动按打开顺序分配；并列弹窗的同层顺序仍取决于 Portal 挂载顺序。

# [1.7.0](https://github.com/CaoMeiYouRen/caomei-ui/compare/v1.6.0...v1.7.0) (2026-12-12)


### ⚡ 性能优化

* **ci:** PR 交互 E2E 使用 2 workers ([2c36d75](https://github.com/CaoMeiYouRen/caomei-ui/commit/2c36d75))
* **ci:** 周回归 E2E 使用 2 workers 并发 ([a43e9c4](https://github.com/CaoMeiYouRen/caomei-ui/commit/a43e9c4))


### ✨ 新功能

* **audit:** 移动端矩阵脚本支持多视口补测与用法校验 ([b77545a](https://github.com/CaoMeiYouRen/caomei-ui/commit/b77545a))
* **avatar:** 图片加载属性透传内部 img ([7b2b333](https://github.com/CaoMeiYouRen/caomei-ui/commit/7b2b333))
* **avatar:** 新增 xlarge 尺寸档位 ([3ed9c03](https://github.com/CaoMeiYouRen/caomei-ui/commit/3ed9c03))
* **components:** 新增模态组件实例级 zIndex ([d762c37](https://github.com/CaoMeiYouRen/caomei-ui/commit/d762c37))
* **data-table:** 支持列最小宽度 ([9fbba54](https://github.com/CaoMeiYouRen/caomei-ui/commit/9fbba54))
* **data-table:** 新增 manualSorting 手动排序开关 ([3e947ff](https://github.com/CaoMeiYouRen/caomei-ui/commit/3e947ff))
* **data-table:** 新增表级 header 与 footer 插槽 ([800613f](https://github.com/CaoMeiYouRen/caomei-ui/commit/800613f))
* **data-table:** 新增选择列宽度 prop ([2b5a30d](https://github.com/CaoMeiYouRen/caomei-ui/commit/2b5a30d))
* **drawer:** 底部抽屉跟随软键盘上移 ([8f15c7b](https://github.com/CaoMeiYouRen/caomei-ui/commit/8f15c7b))
* **form:** FormItem 插槽暴露 required 与 aria-required ([6386d31](https://github.com/CaoMeiYouRen/caomei-ui/commit/6386d31))
* **form:** 标签点击聚焦内部控件 ([323d0f8](https://github.com/CaoMeiYouRen/caomei-ui/commit/323d0f8))
* **governance:** 增加审计策略与发布证据门禁 ([5bb884e](https://github.com/CaoMeiYouRen/caomei-ui/commit/5bb884e)), closes [#113](https://github.com/CaoMeiYouRen/caomei-ui/issues/113) [#114](https://github.com/CaoMeiYouRen/caomei-ui/issues/114)
* **image:** 预览支持旋转与移动端双指缩放 ([6c6c625](https://github.com/CaoMeiYouRen/caomei-ui/commit/6c6c625))
* **image:** 预览支持缩放工具条并修复文档站预览图尺寸 ([cdaf668](https://github.com/CaoMeiYouRen/caomei-ui/commit/cdaf668))
* **language-switcher:** 新增语言切换器组件 ([7599ddf](https://github.com/CaoMeiYouRen/caomei-ui/commit/7599ddf))
* **notification-panel:** 新增通知中心面板组件 ([3090ff2](https://github.com/CaoMeiYouRen/caomei-ui/commit/3090ff2))
* **page-header:** 新增管理端页面头组件 ([a210a07](https://github.com/CaoMeiYouRen/caomei-ui/commit/a210a07))
* **paginator:** 内建「x 到 y 共 n 条」区间文案 ([b42a80c](https://github.com/CaoMeiYouRen/caomei-ui/commit/b42a80c))
* **paginator:** 新增分页区间文案 locale 键 ([1a49e2c](https://github.com/CaoMeiYouRen/caomei-ui/commit/1a49e2c))
* **release:** 手动发布说明组合自定义段 ([e0d4068](https://github.com/CaoMeiYouRen/caomei-ui/commit/e0d4068))
* **release:** 自定义发布说明前置并保持 CHANGELOG 版本标题 ([fa4361a](https://github.com/CaoMeiYouRen/caomei-ui/commit/fa4361a))
* **styles:** 声明焦点环语义 token 契约 ([7e682e3](https://github.com/CaoMeiYouRen/caomei-ui/commit/7e682e3))


### 🐛 Bug 修复

* **ci:** 修复图片预览批次的 locale 基数与 stylelint 回归 ([f616ba6](https://github.com/CaoMeiYouRen/caomei-ui/commit/f616ba6))
* **ci:** 周回归 E2E job 超时放宽到 90 分钟 ([327bf05](https://github.com/CaoMeiYouRen/caomei-ui/commit/327bf05))
* **components:** 修复提示条图标与标题错行及标题多余留白 ([64b994c](https://github.com/CaoMeiYouRen/caomei-ui/commit/64b994c))
* **data-table:** 受控排序第三次点击回到未排序 ([2541de2](https://github.com/CaoMeiYouRen/caomei-ui/commit/2541de2))
* **docs:** 修复设备预览示例查找与按钮遮挡 ([ec270fb](https://github.com/CaoMeiYouRen/caomei-ui/commit/ec270fb))
* **form:** 避免 required 插槽属性泄漏到原生控件 ([e42d9a1](https://github.com/CaoMeiYouRen/caomei-ui/commit/e42d9a1))
* **notification-panel:** 提升徽标对比度并调整初始焦点 ([5c15fa0](https://github.com/CaoMeiYouRen/caomei-ui/commit/5c15fa0))
* **paginator:** 新增 clampPage 开关并让 DataTable 保留父级回收 ([f846c67](https://github.com/CaoMeiYouRen/caomei-ui/commit/f846c67))
* **security:** 补齐 .env 忽略并重锁 ws ([220c426](https://github.com/CaoMeiYouRen/caomei-ui/commit/220c426))
* **select:** class/style 改落字段外层 ([bd9da8c](https://github.com/CaoMeiYouRen/caomei-ui/commit/bd9da8c))
* **toolbar:** 769–1023px 区间按容器宽度换行 ([962f903](https://github.com/CaoMeiYouRen/caomei-ui/commit/962f903))
* **ui:** 补全列表与菜单的悬停和选中高亮 ([497cf0a](https://github.com/CaoMeiYouRen/caomei-ui/commit/497cf0a))


### 📦 代码重构

* **ai-assets:** 去重全局技能并迁移项目覆盖 ([d00efda](https://github.com/CaoMeiYouRen/caomei-ui/commit/d00efda))
* **components:** 加固浮层文本排版并补文档站渗透回归 ([0d88ef6](https://github.com/CaoMeiYouRen/caomei-ui/commit/0d88ef6))
* **styles:** 列表项混色收敛为语义 token ([baf7e70](https://github.com/CaoMeiYouRen/caomei-ui/commit/baf7e70))
* **styles:** 焦点环迁移第 1 批 10 个组件 ([ad27f6c](https://github.com/CaoMeiYouRen/caomei-ui/commit/ad27f6c))
* **styles:** 焦点环迁移第 2 批 10 个组件 ([9f7a17a](https://github.com/CaoMeiYouRen/caomei-ui/commit/9f7a17a))
* **styles:** 焦点环迁移第 3 批 10 个组件 ([4e95d42](https://github.com/CaoMeiYouRen/caomei-ui/commit/4e95d42))
* **styles:** 焦点环迁移第 4 批 10 个组件 ([afee948](https://github.com/CaoMeiYouRen/caomei-ui/commit/afee948))
* **styles:** 焦点环迁移第 5 批 10 个组件 ([b5c3054](https://github.com/CaoMeiYouRen/caomei-ui/commit/b5c3054))
* **styles:** 焦点环迁移第 6 批 10 个组件 ([670b8f9](https://github.com/CaoMeiYouRen/caomei-ui/commit/670b8f9))
* **styles:** 焦点环迁移第 7 批并收敛组件焦点钩子 ([9e0ef9a](https://github.com/CaoMeiYouRen/caomei-ui/commit/9e0ef9a))

# [1.6.0](https://github.com/CaoMeiYouRen/caomei-ui/compare/v1.5.0...v1.6.0) (2026-12-05)


### ✨ 新功能

* **chart:** 可选 peer 改为内核注入与运行期兜底 ([3499a71](https://github.com/CaoMeiYouRen/caomei-ui/commit/3499a71))
* **collapsible:** 新增单面板折叠组件 ([22f6365](https://github.com/CaoMeiYouRen/caomei-ui/commit/22f6365))
* **combobox:** 新增单值可搜索组合框组件 ([d3c43f7](https://github.com/CaoMeiYouRen/caomei-ui/commit/d3c43f7))
* **date-picker:** 新增月 / 年区间选择 ([19f10d0](https://github.com/CaoMeiYouRen/caomei-ui/commit/19f10d0))
* **docs:** 在设备中打开单 Demo ([b4b6059](https://github.com/CaoMeiYouRen/caomei-ui/commit/b4b6059))
* **docs:** 新增单 Demo 预览路由 ([b3b3c40](https://github.com/CaoMeiYouRen/caomei-ui/commit/b3b3c40))
* **drag-sort:** 新增拖拽排序组件与键盘替代 ([95d8e47](https://github.com/CaoMeiYouRen/caomei-ui/commit/95d8e47))
* **gesture:** 新增滑动手势基础层并完成移动端评估 ([f706a46](https://github.com/CaoMeiYouRen/caomei-ui/commit/f706a46))
* **locale:** 新增内部复数选择与文案插值工具 ([2320ca9](https://github.com/CaoMeiYouRen/caomei-ui/commit/2320ca9))
* **locale:** 新增土耳其语与越南语文案 ([18c75f9](https://github.com/CaoMeiYouRen/caomei-ui/commit/18c75f9))
* **locale:** 新增意大利语、荷兰语与波兰语文案 ([facadad](https://github.com/CaoMeiYouRen/caomei-ui/commit/facadad))
* **locale:** 新增泰语与印度尼西亚语文案 ([f62fce3](https://github.com/CaoMeiYouRen/caomei-ui/commit/f62fce3))
* **locale:** 补齐土耳其语与越南语映射 ([18f1129](https://github.com/CaoMeiYouRen/caomei-ui/commit/18f1129))
* **locale:** 补齐意荷波三语的图表与编辑器映射 ([5e47a46](https://github.com/CaoMeiYouRen/caomei-ui/commit/5e47a46))
* **locale:** 补齐泰语与印尼语映射 ([7790be2](https://github.com/CaoMeiYouRen/caomei-ui/commit/7790be2))
* **mobile:** 新增 List 与 NoticeBar 组件 ([93c9ab2](https://github.com/CaoMeiYouRen/caomei-ui/commit/93c9ab2))
* **mobile:** 新增加载更多与下拉刷新组件 ([5b8f09a](https://github.com/CaoMeiYouRen/caomei-ui/commit/5b8f09a))
* **phase51:** 完成移动端第二批、安全收口与移动文档债 ([#108](https://github.com/CaoMeiYouRen/caomei-ui/issues/108)) ([abe702b](https://github.com/CaoMeiYouRen/caomei-ui/commit/abe702b))
* **pinch-zoom:** 新增图片捏合缩放组件 ([#107](https://github.com/CaoMeiYouRen/caomei-ui/issues/107)) ([913b9fb](https://github.com/CaoMeiYouRen/caomei-ui/commit/913b9fb))
* **search-bar:** 新增搜索栏组件 ([752efee](https://github.com/CaoMeiYouRen/caomei-ui/commit/752efee))
* **swipe-action:** 新增滑动操作组件与移动端回归 ([319763e](https://github.com/CaoMeiYouRen/caomei-ui/commit/319763e))
* **virtual-list:** 新增通用虚拟列表组件 ([15e2c1e](https://github.com/CaoMeiYouRen/caomei-ui/commit/15e2c1e))


### 🐛 Bug 修复

* **a11y:** 提升必需控件边界对比度 ([b52fe1b](https://github.com/CaoMeiYouRen/caomei-ui/commit/b52fe1b))
* **button:** 修复单行内容行高裁字 ([38e8db8](https://github.com/CaoMeiYouRen/caomei-ui/commit/38e8db8))
* **combobox:** 补齐图标触发器命中区与间距 ([5429ce2](https://github.com/CaoMeiYouRen/caomei-ui/commit/5429ce2))
* **data-table:** 补齐分组与行展开按钮命中区 ([f6ff5f0](https://github.com/CaoMeiYouRen/caomei-ui/commit/f6ff5f0))
* **date-picker:** 对齐内嵌时间日序下拉宽度 ([9e13813](https://github.com/CaoMeiYouRen/caomei-ui/commit/9e13813))
* **deps:** 移除 pnpm-lock.yaml 中重复的 @lucide/vue 条目 ([#103](https://github.com/CaoMeiYouRen/caomei-ui/issues/103)) ([2dc8b49](https://github.com/CaoMeiYouRen/caomei-ui/commit/2dc8b49))
* **deps:** 覆盖 cross-spawn 至 7.1.2 修复 Windows 批处理命令注入 ([#104](https://github.com/CaoMeiYouRen/caomei-ui/issues/104)) ([f250fd5](https://github.com/CaoMeiYouRen/caomei-ui/commit/f250fd5))
* **deps:** 覆盖 glob 与 minimatch 链修复安全告警 ([#106](https://github.com/CaoMeiYouRen/caomei-ui/issues/106)) ([09aa1d9](https://github.com/CaoMeiYouRen/caomei-ui/commit/09aa1d9)), closes [#95](https://github.com/CaoMeiYouRen/caomei-ui/issues/95)
* **deps:** 覆盖 minimatch 与 tar 修复安全告警 ([9051013](https://github.com/CaoMeiYouRen/caomei-ui/commit/9051013))
* **docs:** 将预览页模板移入 Vue 组件 ([46d0a35](https://github.com/CaoMeiYouRen/caomei-ui/commit/46d0a35))
* **docs:** 补齐预览页文件末尾换行 ([1a495a1](https://github.com/CaoMeiYouRen/caomei-ui/commit/1a495a1))
* **docs:** 首页补 main landmark ([141e54b](https://github.com/CaoMeiYouRen/caomei-ui/commit/141e54b)), closes [#VPContent](https://github.com/CaoMeiYouRen/caomei-ui/issues/VPContent)
* **forms:** 修正滚轮步进、时间字段对齐与日期时间输入外观 ([34bc3ad](https://github.com/CaoMeiYouRen/caomei-ui/commit/34bc3ad))
* **gesture:** 修复 DragSort 拖拽手柄与 SwipeAction 连接处 ([#109](https://github.com/CaoMeiYouRen/caomei-ui/issues/109)) ([2b1a4a9](https://github.com/CaoMeiYouRen/caomei-ui/commit/2b1a4a9))
* **mobile:** 打磨触摸反馈与键盘避让 ([e627f34](https://github.com/CaoMeiYouRen/caomei-ui/commit/e627f34))
* **motion:** 补齐首批状态过渡并修复 SwipeAction 减弱动效 ([963b113](https://github.com/CaoMeiYouRen/caomei-ui/commit/963b113))
* **notice-bar:** 色调变量规则改用 where 归零特异性 ([bba21a8](https://github.com/CaoMeiYouRen/caomei-ui/commit/bba21a8))
* **nuxt:** 校验主题 token 名与值，阻断 CSS 声明注入 ([93c92dc](https://github.com/CaoMeiYouRen/caomei-ui/commit/93c92dc))
* **password:** 补齐显隐按钮命中区并采用方案 A ([565c070](https://github.com/CaoMeiYouRen/caomei-ui/commit/565c070))
* **picker:** 修复可访问名透传被覆盖 ([d01e897](https://github.com/CaoMeiYouRen/caomei-ui/commit/d01e897))
* **stepper:** 修复窄屏标题塌成单字列 ([89604e8](https://github.com/CaoMeiYouRen/caomei-ui/commit/89604e8))
* **time-picker:** 去除无入口模式的两侧留白 ([fd8e4c6](https://github.com/CaoMeiYouRen/caomei-ui/commit/fd8e4c6))
* **time-picker:** 收窄 both 模式入口与末段位的重叠 ([a9a2e85](https://github.com/CaoMeiYouRen/caomei-ui/commit/a9a2e85))
* **virtual-list:** 补齐根 group 语义与滚动条对比度 ([24ee31f](https://github.com/CaoMeiYouRen/caomei-ui/commit/24ee31f))
* 修复合并后审查的 blocker 与 warning ([a8d9cb9](https://github.com/CaoMeiYouRen/caomei-ui/commit/a8d9cb9))
* 修正摇树门禁入口判定并补齐复审载体 ([b00d362](https://github.com/CaoMeiYouRen/caomei-ui/commit/b00d362))
* 补齐复审 blocker 与 warning ([f0df421](https://github.com/CaoMeiYouRen/caomei-ui/commit/f0df421))


### 📦 代码重构

* **motion:** 回收 P2 时长字面量与 P3 reduce 兜底 ([dc67e7b](https://github.com/CaoMeiYouRen/caomei-ui/commit/dc67e7b))


## 1.6.0 里程碑

本版本收敛 `1.5.0` 之后积累的 **Phase 47 ~ 56**：可选 peer 内核注入、`Collapsible` / `Combobox`、移动端手势与列表组件、`PinchZoom`、移动端文档与国际化二期、默认边框对比度修复、UI 设计审计必修项，以及通用虚拟列表与 UI 一致性小项。相对 `1.5.0` 共新增 **11 个组件**：`Collapsible`、`Combobox`、`SwipeAction`、`PullRefresh`、`InfiniteScroll`、`DragSort`、`PinchZoom`、`SearchBar`、`List`、`NoticeBar`、`VirtualList`；内建语言扩到 **17 语**（新增 `it-IT` / `nl-NL` / `pl-PL` / `tr-TR` / `vi-VN` / `th-TH` / `id-ID`）。新增能力均为**增量**：除下列「消费方可见变化」外，页面默认渲染与 `1.5.0` 等价。

> **发布范围说明**：原计划 `1.6.0` 只覆盖 Phase 47 ~ 55，虚拟列表与一致性小项留给下一版本；本批按「全部可推进条目先完成、发布收口最后执行」的顺序实施，因此 `1.6.0` 同时包含 Phase 56 的增量（`VirtualList`、Combobox 命中区、文档站 `<main>` landmark、动效 token 回收、示例 placeholder 守卫）。若需严格按原计划拆分版本，须由维护者在发布前单独决策。

## 新增能力

- **`CaomeiCollapsible`**：单区折叠容器，受控 / 非受控开合与禁用；内容按需挂载。
- **`CaomeiCombobox`**：输入即筛选的单值组合框；模型只能取自 `options`，自由文本由 `AutoComplete` 承担；支持空态、禁用、受控与清除。
- **移动端手势与列表**：`SwipeAction`（左右动作插槽与键盘兜底）、`PullRefresh`（下拉刷新状态机）、`InfiniteScroll`（哨兵进入视口触发加载，三态与重试）、`DragSort`（触屏长按 + 桌面原生拖拽，内置键盘替代）。
- **`CaomeiPinchZoom`**：图片捏合缩放与平移，手势有边界钳位与双击复位。
- **移动端补全**：`SearchBar`（输入 / 清除 / 取消 / 回车提交）、`List`（标题 / 内容 / 加载 / 空态容器）、`NoticeBar`（语义色调 / 图标 / 关闭 / action）。
- **`CaomeiVirtualList`**：平面列表虚拟化容器，只渲染可视窗口附近的条目；支持固定行高、`estimateSize` 回调、`measureElement` 内容实测、`overscan`、横向、空态与命令式滚动；封装 Reka `ScrollAreaVirtualizer`，**不新增运行时依赖**。
- **`DatePicker` 月 / 年粒度**：`selectionMode` 扩为 `single` / `range` / `month` / `year`，值按粒度归一化。
- **可选 peer 内核注入**：`Chart` / `RichTextEditor` 支持通过 `kernel` 注入已导入的内核，保留动态按需加载与缺包回退。
- **国际化二期**：新增 7 语文案与复数 / 插值工具；按需子路径 15 条，内建语言 17 种。
- **质量装置**：文档站组件画廊回归、跨内核（Firefox / WebKit）定向 CI、示例 placeholder-as-label AST 守卫、首页 `<main>` landmark。

## 消费方可见变化

### `Password` 清除与显隐按钮（命中区 + 间距）

- **变化**：清除 / 显隐按钮接入不可见命中区（≥24×24）；`clearable` 时 suffix 间距 4 → 12px，clear ↔ toggle 中心距 17.33 → 25.33px。视觉盒尺寸不变，输入可用宽减少 8px。
- **适配**：依赖固定 suffix 位置的像素级基线需重采；非 `clearable` 实例无变化。

### `Combobox` 图标触发器（命中区 + 间距）

- **变化**：下拉图标触发器接入 `.caomei-hit-target`（≥24×24）；`clearable` 且有值时，触发器侧增加 8px 起始间距（clear ↔ trigger 中心距 17.33 → 25.33px）。视觉盒尺寸不变，输入可用宽减少 8px。
- **适配**：依赖固定图标位置的下游基线需重采；无清除值时不增加间距。

### `Button` 单行内容行高

- **变化**：单行内容层的 `line-height` 收敛为 `1.25`（内容盒 14 → 17.5px），图标与文字墨迹位置不变，修复 12 / 14 / 16px 字号下 1px 纵向裁字。
- **适配**：依赖旧内容盒高度的布局需复核；caomei-auth 的 `line-height: 1.25` workaround 可以删除。

### 默认边框对比度（8 处必需面）

- **变化**：表单控件与浮层等 8 处必需面默认边框调整为满足 3:1 的非文本对比度（亮 3.41 / 暗 3.49）；全局 `--caomei-color-border` 未改。
- **适配**：对上述面做像素级颜色断言的下游视觉基线需重采。

### `Stepper` 窄屏布局

- **变化**：窄屏下标题不再塌成单字竖排，触发器保持最小可读宽度并可横向滚动。

### 文档站首页 landmark

- **变化**：文档站首页内容区补充 `role="main"`；文档页保持 VitePress 自带 `<main>`。不插入包裹层，视觉零变化。

### 动效时长 token 化

- **变化**：`AutoComplete` / `Button` / `Image` / `ProgressBar` 的循环动画时长改为组件级 CSS 变量（值不变）；`Breadcrumb` / `Carousel` 补 `prefers-reduced-motion` 兜底。
- **适配**：无需改动；需要调节循环节奏时可覆盖 `--caomei-*-duration`。

### 新增组件的接入约定（易踩点）

- **`CaomeiVirtualList` 的插槽根**：默认插槽必须返回**单个元素**；Reka 只克隆首个非符号节点并注入 `data-index` 与定位样式。需要内容实测行高时，把插槽给出的 `measureElement` 绑定到该根。
- **`CaomeiVirtualList` 的密度**：纯 CSS 切换 `data-density` 不会自动改变行高估算；请同步换传 `item-height` / `estimate-size`，或调用暴露的 `measure()`。
- **`CaomeiList` 与 `VirtualList` 分工**：`List` 负责标题 / 加载 / 空态容器，`VirtualList` 只负责窗口化；长列表可放入 `List` 的默认插槽。

## 新增导出

- 组件：`CaomeiCollapsible`、`CaomeiCombobox`、`CaomeiSwipeAction`、`CaomeiPullRefresh`、`CaomeiInfiniteScroll`、`CaomeiDragSort`、`CaomeiPinchZoom`、`CaomeiSearchBar`、`CaomeiList`、`CaomeiNoticeBar`、`CaomeiVirtualList`。
- 类型：`CollapsibleProps`、`ComboboxOption`、`ComboboxProps`、`SwipeActionProps` / `SwipeActionEmits` / `SwipeActionSide` / `SwipeActionActionPayload`、`PullRefreshProps` / `PullRefreshEmits` / `PullRefreshState`、`InfiniteScrollProps` / `InfiniteScrollEmits` / `InfiniteScrollState`、`DragSortProps` / `DragSortEmits` / `DragSortChange`、`PinchZoomProps` / `PinchZoomEmits`、`SearchBarProps` / `SearchBarEmits`、`ListProps`、`NoticeBarProps` / `NoticeBarEmits`、`VirtualListProps` / `VirtualListItem` / `VirtualListInstance` / `VirtualListScrollOptions` / `VirtualListVirtualizer`、`ChartKernel` / `EditorKernel`。

## 已知限制

- **真机验收**：iOS `dvh` 真实收缩、触摸滚动惯性、OTP 自动填充、触摸拖拽与捏合手感仍无真机执行。
- **国际化**：新增 7 语文案未做母语审校；`nl` / `vi` / `th` 的编辑器与 `id` 的图表为缺包回落（回退 `en-US` / `EN`）。
- **`VirtualList`**：不提供虚拟滚动版的 `DataTable` / `DataView`；RTL 下的横向虚拟化未验证。
- **跨内核**：定向 CI 覆盖 Firefox / WebKit 的交互族 spec，不宣称整站跨内核一致。

# [1.5.0](https://github.com/CaoMeiYouRen/caomei-ui/compare/v1.4.0...v1.5.0) (2026-11-29)


### ✨ 新功能

* **a11y:** 非模态浮层首击穿透，点击背景一次即激活 ([d7ce032](https://github.com/CaoMeiYouRen/caomei-ui/commit/d7ce032))
* **anchor:** 新增锚点导航与容器内滚动监听 ([6287b52](https://github.com/CaoMeiYouRen/caomei-ui/commit/6287b52))
* **button:** 新增 wrap 内容换行开关 ([9a5dcec](https://github.com/CaoMeiYouRen/caomei-ui/commit/9a5dcec))
* **carousel:** 引入 embla-carousel-vue 与轮播文案基础 ([5d42b9a](https://github.com/CaoMeiYouRen/caomei-ui/commit/5d42b9a))
* **carousel:** 新增轮播组件与受控页索引同步 ([20abf94](https://github.com/CaoMeiYouRen/caomei-ui/commit/20abf94))
* **ci:** 下游兼容增补关键流与视觉回归入口 ([9467a2f](https://github.com/CaoMeiYouRen/caomei-ui/commit/9467a2f))
* **context-menu:** 新增右键菜单组件与模态内浮层回归 ([e5ecb6b](https://github.com/CaoMeiYouRen/caomei-ui/commit/e5ecb6b))
* **countdown:** 新增倒计时组件 ([211cad3](https://github.com/CaoMeiYouRen/caomei-ui/commit/211cad3))
* **date-picker:** 按日期内容收敛默认宽度 ([2d71d01](https://github.com/CaoMeiYouRen/caomei-ui/commit/2d71d01))
* **date-picker:** 新增 month / year 选择粒度 ([9ed50ad](https://github.com/CaoMeiYouRen/caomei-ui/commit/9ed50ad))
* **editable:** 新增行内编辑组件与单元测试 ([016ce82](https://github.com/CaoMeiYouRen/caomei-ui/commit/016ce82))
* **form:** 落地表单最小校验层 ([43e3095](https://github.com/CaoMeiYouRen/caomei-ui/commit/43e3095))
* **governance:** 归档块 6 项必填小节机检 ([252fde8](https://github.com/CaoMeiYouRen/caomei-ui/commit/252fde8))
* **governance:** 接入破坏性提交人工审查钩子 ([8242211](https://github.com/CaoMeiYouRen/caomei-ui/commit/8242211))
* **governance:** 新增破坏性提交审查守卫 ([fc8bea9](https://github.com/CaoMeiYouRen/caomei-ui/commit/fc8bea9))
* **governance:** 直接依赖许可证按 SPDX 分档门禁 ([4daad4a](https://github.com/CaoMeiYouRen/caomei-ui/commit/4daad4a))
* **governance:** 英文总览「Chinese documentation」镜像列表机检 ([53782fe](https://github.com/CaoMeiYouRen/caomei-ui/commit/53782fe))
* **hover-card:** 接线浮层档位与模态内 E2E 清单 ([1c7a4fd](https://github.com/CaoMeiYouRen/caomei-ui/commit/1c7a4fd))
* **hover-card:** 新增悬停卡片组件 ([8e9fef8](https://github.com/CaoMeiYouRen/caomei-ui/commit/8e9fef8))
* **locale:** 补充导航栏与月年翻页文案 ([b5cac5a](https://github.com/CaoMeiYouRen/caomei-ui/commit/b5cac5a))
* **menubar:** 接线浮层档位与模态内 E2E 清单 ([75b8275](https://github.com/CaoMeiYouRen/caomei-ui/commit/75b8275))
* **menubar:** 新增菜单栏组件与键盘导航 ([d87ed8d](https://github.com/CaoMeiYouRen/caomei-ui/commit/d87ed8d))
* **nav-bar:** 新增路由级页头组件 ([3dcebe5](https://github.com/CaoMeiYouRen/caomei-ui/commit/3dcebe5))
* **navigation-menu:** 接线浮层档位与模态内 E2E 清单 ([41b7f9e](https://github.com/CaoMeiYouRen/caomei-ui/commit/41b7f9e))
* **navigation-menu:** 新增站点导航菜单组件 ([0bc9f92](https://github.com/CaoMeiYouRen/caomei-ui/commit/0bc9f92)), closes [#content](https://github.com/CaoMeiYouRen/caomei-ui/issues/content)
* **picker:** 新增滚轮选择器并与时间轮共享交互 ([24f2b71](https://github.com/CaoMeiYouRen/caomei-ui/commit/24f2b71))
* **qrcode:** 改为直接依赖并接入摇树门禁 ([00c9f6b](https://github.com/CaoMeiYouRen/caomei-ui/commit/00c9f6b))
* **qrcode:** 新增二维码组件与可选 peer 消费方校验 ([22e4985](https://github.com/CaoMeiYouRen/caomei-ui/commit/22e4985))
* **release:** 新增消费方可见变化清单脚本 ([2953517](https://github.com/CaoMeiYouRen/caomei-ui/commit/2953517))
* **splitter:** 新增分栏组件与受控布局同步 ([9e525e0](https://github.com/CaoMeiYouRen/caomei-ui/commit/9e525e0))
* **statistic,countdown:** 接入根导出、Nuxt 注册与 a11y 受检面 ([acf0f38](https://github.com/CaoMeiYouRen/caomei-ui/commit/acf0f38))
* **statistic:** 新增统计数值组件 ([fabbc89](https://github.com/CaoMeiYouRen/caomei-ui/commit/fabbc89))
* **sticky:** 新增吸顶工具与单元测试 ([4beb3dc](https://github.com/CaoMeiYouRen/caomei-ui/commit/4beb3dc))
* **tag-group:** 新增标签组组件与单元测试 ([e4c367a](https://github.com/CaoMeiYouRen/caomei-ui/commit/e4c367a))
* **time-picker:** 重做时间字段布局并默认保留秒 ([7c8d6ef](https://github.com/CaoMeiYouRen/caomei-ui/commit/7c8d6ef))
* **tour:** 新增 Tour 引导浮层与模态滚动锁 ([e1ab4a6](https://github.com/CaoMeiYouRen/caomei-ui/commit/e1ab4a6))
* **tree-select:** 新增树形选择器 CaomeiTreeSelect ([1b07a67](https://github.com/CaoMeiYouRen/caomei-ui/commit/1b07a67))
* **tree-virtualizer:** 新增大列表虚拟树与单元测试 ([433178b](https://github.com/CaoMeiYouRen/caomei-ui/commit/433178b))
* **tree:** 新增树形控件 CaomeiTree ([6c9d23e](https://github.com/CaoMeiYouRen/caomei-ui/commit/6c9d23e))
* **watermark:** 新增文本与图片水印组件 ([60c22ce](https://github.com/CaoMeiYouRen/caomei-ui/commit/60c22ce))


### 🐛 Bug 修复

* **button:** 未启用内建提示时恢复单元素根 ([45b9a76](https://github.com/CaoMeiYouRen/caomei-ui/commit/45b9a76))
* **carousel:** 恢复可访问名共享契约 ([a4d58de](https://github.com/CaoMeiYouRen/caomei-ui/commit/a4d58de))
* **cascader:** 面板样式改为命名空间非 scoped 块并补几何守卫 ([1d8921e](https://github.com/CaoMeiYouRen/caomei-ui/commit/1d8921e))
* **data-table:** 恢复表头与单元格行高并加回归守卫 ([abcb42c](https://github.com/CaoMeiYouRen/caomei-ui/commit/abcb42c))
* **docs-site:** 修复文档站窄屏横向溢出 ([3c8fead](https://github.com/CaoMeiYouRen/caomei-ui/commit/3c8fead))
* **docs-site:** 修复设备预览选中态与示例实底前景色 ([0ab6265](https://github.com/CaoMeiYouRen/caomei-ui/commit/0ab6265))
* **docs:** 二维码示例改用纯文本编码内容 ([9636f7f](https://github.com/CaoMeiYouRen/caomei-ui/commit/9636f7f))
* **docs:** 水印图片示例改用站点内置占位图 ([ad7c5de](https://github.com/CaoMeiYouRen/caomei-ui/commit/ad7c5de))
* **form:** 收紧异步校验的提交与作废语义 ([ad9b361](https://github.com/CaoMeiYouRen/caomei-ui/commit/ad9b361))
* **plan:** 交付摘要去掉条目编号，改用文档指针 ([b0234fc](https://github.com/CaoMeiYouRen/caomei-ui/commit/b0234fc))
* **time-picker:** 滚轮列可访问名改走 labelAttrs ([cb900df](https://github.com/CaoMeiYouRen/caomei-ui/commit/cb900df))
* **watermark:** 主题切换后重绘并恢复被删除的遮罩 ([327513b](https://github.com/CaoMeiYouRen/caomei-ui/commit/327513b))


### 📦 代码重构

* **components:** 新组件可访问名改用 labelAttrs ([90c4c67](https://github.com/CaoMeiYouRen/caomei-ui/commit/90c4c67))


> **草稿**：本文件为 `1.5.0` 的升级注意，随该版本发布时生效；截至 2026-11-24 该版本尚未发布（用户裁定本阶段不执行发布），目录页暂不登记。

## 1.5.0 里程碑

本版本收敛 `1.4.0` 之后积累的 Phase 41 ~ 42（表单最小校验层、日期月 / 年粒度、移动端壳层与文档、P2 展示组件、宽屏视觉基线与下游兼容修复）。新增能力均为**增量**：除下列各项外，页面默认渲染与 `1.4.0` 等价。本版包含两项下游可见修复（`DataTable` 表头 / 单元格行高回到 `1.3.0`、可访问名收口 `labelAttrs`）、两项展示默认值调整（`TimePicker` 默认展示秒与内容宽度、`DatePicker` 触发器默认宽度）、`TimePicker` 段位输入的 DOM / 输入类型重做，以及 `CaomeiForm` 的提交语义。

## 新增能力

- **`CaomeiForm` 最小校验层**：`Form` 承接 `submit` 编排与内建校验、`FormItem` 透传 `validate` / `validation-mode`；校验失败时**不 emit `submit`**，并聚焦文档顺序首个无效字段；`errors` 支持服务端回填，字段值变化即让位。无 rules DSL，既有 `invalid` / `error` 通道继续可用。
- **`DatePicker` `month` / `year` 粒度**：`selectionMode` 扩为 `single` / `range` / `month` / `year`，值仍为 `Date` 并按粒度归一化（月 → 当月 1 日、年 → 1 月 1 日）；`showTime` 与月 / 年组合会告警并忽略。
- **`Statistic`**：大号数值展示，精度 / 千分位 / 前后缀 / 加载态；空值与非法输入降级为占位，不隐式按 `0`。
- **`Countdown`**：目标时间倒计时，`DD` / `HH` / `mm` / `ss` / `SSS` 模板；到点触发 `finish` 并停表冻结，回拨不恢复。
- **`NavBar`**：路由级页头（返回 / 标题 / 尾部操作、可选吸顶与安全区），不接 vue-router，**首次随本版发布**。**例外项**：不满足[例外项声明](https://github.com/CaoMeiYouRen/caomei-ui/blob/master/docs/components/nav-bar.md)所述三条准入标准第 1 条未满足、第 2 条存疑，按用户例外立项，不作为「三条已满足」的先例。
- **移动端**：移动就绪矩阵、高流量页面说明、壳层示例与「模拟（非真机）」验收记录。
- **可访问名收口（`labelAttrs`）**：`TimePicker` 滚轮列与 `Cascader` / `Timeline` / `Transfer` 的模板级 `aria-label` 改走统一转发通道；空标签不再渲染空 `aria-label`（见升级注意）。
- **质量装置**：宽屏视觉基线（`DataTable` / `Form` 在 1536 / 1920 的亮暗基线）与阶段收口执行 `pnpm typecheck:docs`。

## 消费方可见变化

### `DataTable` 表头与单元格行高恢复（修复）

- **变化**：`1.4.0` 把表头与默认单元格文本包进 `CaomeiTooltipText`，截断列的行盒多出降部空间（下游实测表头 `32.59 → 35.69px`）。本版把表格内文本盒统一 `vertical-align: top`（含 `cellTooltips=false` 的降级盒），行高回到 `1.3.0`。
- **影响**：`1.4.0` 期间重采过表格相关视觉基线的下游需要**再重采一次**；未重采者会看到约 2~4px 的基线差异。
- **复现**：对照 `1.3.0` 与 `1.4.0` 的表头 `getBoundingClientRect().height`；本仓守卫见 `test/e2e/data-table-header-height.e2e.ts`。

### `CaomeiForm` 的提交语义

- **变化**：表单声明了 `validate` 时，提交会先校验；**校验失败不 emit `submit`**，也不抛出异常——失败信息通过字段错误文案与 `role="alert"` 呈现，焦点移到首个无效字段。
- **影响**：把 `@submit` 当作「点击即提交」的下游需注意：未通过校验时不会收到事件；需要「无论校验如何都执行」的逻辑放到 `@submit` 之外（如按钮自身的事件）。
- **复现**：给一个必填 `FormItem` 传返回文案的 `validate`，提交后观察 `submit` 未触发、字段显示错误。

### `TimePicker` 默认展示秒与内容宽度

- **变化**：`showSeconds` 默认值 `false → true`（字段默认展示时 / 分 / 秒）；字段默认宽度从选择器家族的 `20rem` 改为时间内容档位；`pad` 为新增开关，默认开启（补 0）。
- **影响**：依赖「只展示时 / 分」或固定 `20rem` 宽度的页面会看到新形态。
- **适配**：显式传 `:show-seconds="false"` 回到旧行为；宽度用 `--caomei-time-picker-max-width` 覆盖；`pad` 不需要补 0 时传 `:pad="false"`。

### `TimePicker` 段位输入改为文本输入

- **变化**：内联段位由 `type="number"` 改为 `type="text"` + `inputmode="numeric"`，移除原生 `min` / `max` / `step`；段位外层新增 `<span class="caomei-time-picker__segments">`，段位补 `role="spinbutton"` 与 `aria-valuemin` / `aria-valuemax` / `aria-valuenow` / `aria-valuetext`（空值时不输出 `role` 与四个 `aria-value*`）。12 小时制 AM/PM 选择器类名由 `__day-period` 改为 `__period`；`mode="wheel"` 的字段外壳由按钮改为容器 + 内嵌 `__trigger`。
- **影响**：`input[type="number"]` 选择器不再命中；原生数字步进按钮消失；`valueAsNumber` 不可用；外层 `<form>` 的 `min` / `max` / `step` 原生约束校验不再生效。
- **适配**：选择器改用 `input.caomei-time-picker__segment`（`mode="wheel"` 的只读展示同样是该 class 的 `<span>`）；AM/PM 选择器改用 `.__period`；取值范围仍由组件夹取，步进语义只作用于上下方向键（`:step`）。

### `DatePicker` 触发器默认宽度

- **变化**：触发器默认宽度从选择器家族的 `20rem` 改为日期内容档位（日期 `12rem` / 含时间 `15rem` / 区间 `18rem` / 月·年 `13rem`）。
- **影响**：与同列表单并排时宽度不再自动对齐；依赖 `20rem` 的布局需复核。
- **适配**：覆盖 `--caomei-date-picker-max-width`（`100%` 或 `none` 可恢复随容器 / 自适应）。

### `DatePicker` 月 / 年粒度

- **变化**：`selectionMode="month"` / `"year"` 下 `v-model` 仍为 `Date`，但值被归一化到**本地时区**的当月 1 日 `00:00` / 1 月 1 日 `00:00`；月 / 年粒度**不支持** `showTime`，时间层被忽略并给出开发期告警。
- **影响**：只关心「哪个月 / 哪一年」的页面可直接用；若下游自行做了日期归一，需确认不重复截断。

## 下游迁移最小示例

内建校验与 `errors` 回填的最小写法（不改变既有受控通道）：

```vue
<script setup lang="ts">
import { ref } from 'vue'

const name = ref('')
const errors = ref<Record<string, string>>({})

function validateName(value: unknown): string | undefined {
    return typeof value === 'string' && value.trim() ? undefined : '请输入名称'
}

function onSubmit(): void {
    // 仅在全部字段通过校验后触发
}
</script>

<template>
    <CaomeiForm :errors="errors" @submit="onSubmit">
        <CaomeiFormItem label="名称" name="name" :model-value="name" :validate="validateName">
            <!-- 默认插槽作用域是 id / 可访问名 / invalid 的唯一出口：不透传会丢标签关联与错误态 -->
            <template #default="{ id, name: fieldName, invalid, ...aria }">
                <CaomeiInput
                    :id="id"
                    :name="fieldName"
                    v-model="name"
                    v-bind="aria"
                    :invalid="invalid"
                />
            </template>
        </CaomeiFormItem>
        <CaomeiButton type="submit">提交</CaomeiButton>
    </CaomeiForm>
</template>
```

- 服务端错误：`errors.value = { name: '该名称已被占用' }`（整体替换对象）；字段值变化后该字段错误自动让位。
- 返回值约定：返回文案即失败、返回空值即通过；数组只渲染首个非空文案；**不支持布尔**（类型层面不接受，运行时 `false` 视为通过、`true` 会被当作错误文案渲染）。

## 升级注意

- **`TimePicker` 默认展示秒与宽度**：`showSeconds` 默认改为 `true`、字段默认宽度改为时间内容档位；需要旧行为时传 `:show-seconds="false"`，宽度用 `--caomei-time-picker-max-width`。
- **`TimePicker` 段位输入改为文本输入**：`input[type="number"]` 不再命中、原生步进按钮消失、`valueAsNumber` 不可用、原生 `min` / `max` / `step` 校验失效；选择器改用 `input.caomei-time-picker__segment`、AM/PM 改用 `.__period`，范围仍由组件夹取。
- **`DatePicker` 触发器默认宽度**：改为日期内容档位（12 / 13 / 15 / 18rem；月·年为本版新增模式，仅 12 / 15 / 18rem 涉及升级），与同列表单并排时不再自动对齐；覆盖 `--caomei-date-picker-max-width` 恢复。
- **可访问名收口（`labelAttrs`）**：`TimePicker` 滚轮列与 `Cascader` / `Timeline` / `Transfer` 的模板级 `aria-label` 改走统一转发通道，**空 `label` 不再渲染空 `aria-label`**；无迁移动作，依赖「恒有 `aria-label` 属性」的测试需按空值分支调整。
- **`DataTable` 行高回到 1.3.0**：`1.4.0` 期间重采的表格视觉基线需再重采；停留在 `1.4.x` 的抵消写法（`vertical-align: top` 三选择器组）在本版起可由库内规则替代，移除后请复核基线。
- **`Form` 提交语义**：声明 `validate` 时校验失败不 emit `submit`、不抛异常；勿把「提交后必然执行」的逻辑只挂在 `@submit` 上。
- **`DatePicker` 新增粒度**：`selectionMode` 取值增加，若下游用联合类型穷举 `selectionMode`，需补 `month` / `year` 分支。
- **`NavBar` 为例外项**：不满足组件准入标准第 1 条未满足、第 2 条存疑，不构成「三条标准已满足」的先例；使用前请确认页头职责边界。
- **样式覆盖口径**：本版起 Button / `CaomeiTooltipText` 在**未启用内建提示**时恢复单元素根，父级 `<style scoped>` 规则可直接命中（启用 `tooltip` 的分支仍是多根，需 `:deep()`）；覆盖优先级、按档特异性与反例的完整口径见[下游样式覆盖指引](https://github.com/CaoMeiYouRen/caomei-ui/blob/master/docs/guide/overriding-styles.md)。
- **无破坏性变更**：本版无 `BREAKING CHANGE`；`1.4.0` 的 Button 根节点形态、按钮内容 `nowrap`、浮层 `inert` 首击等变化见 [1.4.0 发布说明](https://github.com/CaoMeiYouRen/caomei-ui/blob/master/docs/release-notes/1.4.0.md)。

## 已知限制

- 移动端验收为**浏览器设备视口模拟（非真机）**：iOS 地址栏动态收缩、触摸惯性滚动、系统 OTP 填充与安全区让位仍未在真机验证，详见[移动端与响应式](https://github.com/CaoMeiYouRen/caomei-ui/blob/master/docs/guide/mobile.md)的「真机执行记录」。
- `Statistic` / `Countdown` 无内置文案，`label` / `finishText` 由使用方提供；两组件不新增 locale 命名空间。
- 宽屏视觉基线覆盖 `DataTable` 与 `Form` 两档（1536 / 1920），`xl` 断点与宽屏布局规则仍为 [Backlog](https://github.com/CaoMeiYouRen/caomei-ui/blob/master/docs/plan/backlog.md) 候选。

# [1.4.0](https://github.com/CaoMeiYouRen/caomei-ui/compare/v1.3.0...v1.4.0) (2026-11-21)


### ✨ 新功能

* **a11y:** DatePicker 与 ColorPicker 展开态隔离背景 ([bf55466](https://github.com/CaoMeiYouRen/caomei-ui/commit/bf55466))
* **a11y:** DropdownMenu 与 Popover 展开态隔离背景并保留触发器 ([e2fab21](https://github.com/CaoMeiYouRen/caomei-ui/commit/e2fab21))
* **a11y:** MultiSelect 与 AutoComplete 展开态隔离背景并保留字段交互 ([5c720fc](https://github.com/CaoMeiYouRen/caomei-ui/commit/5c720fc))
* **back-top:** 新增回顶按钮与自动导入 ([704ec40](https://github.com/CaoMeiYouRen/caomei-ui/commit/704ec40))
* **cascader:** 新增级联选择组件 ([649dfcd](https://github.com/CaoMeiYouRen/caomei-ui/commit/649dfcd))
* **components:** 新增 ActionSheet 操作面板 ([0ecd371](https://github.com/CaoMeiYouRen/caomei-ui/commit/0ecd371))
* **components:** 新增 Cell 与 CellGroup 组件 ([a7e3159](https://github.com/CaoMeiYouRen/caomei-ui/commit/a7e3159))
* **components:** 新增 Empty 空态组件 ([e203b70](https://github.com/CaoMeiYouRen/caomei-ui/commit/e203b70))
* **components:** 新增 Tabbar 与 TabbarItem 组件 ([6f91402](https://github.com/CaoMeiYouRen/caomei-ui/commit/6f91402))
* **components:** 注册新增组件导出与 Nuxt 自动导入 ([6e0c620](https://github.com/CaoMeiYouRen/caomei-ui/commit/6e0c620))
* **data-table:** 提供可选列宽拖拽手柄 ([ae61ba2](https://github.com/CaoMeiYouRen/caomei-ui/commit/ae61ba2))
* **data-table:** 支持受控列可见性与列顺序 ([#64](https://github.com/CaoMeiYouRen/caomei-ui/issues/64)) ([28ba5b6](https://github.com/CaoMeiYouRen/caomei-ui/commit/28ba5b6))
* **data-table:** 支持受控列宽与持久化契约 ([#65](https://github.com/CaoMeiYouRen/caomei-ui/issues/65)) ([0aa3c66](https://github.com/CaoMeiYouRen/caomei-ui/commit/0aa3c66))
* **data-table:** 支持固定表头与限高滚动 ([3aec7ad](https://github.com/CaoMeiYouRen/caomei-ui/commit/3aec7ad))
* **data-table:** 新增 selectAllScope 全选作用域 ([b046f8e](https://github.com/CaoMeiYouRen/caomei-ui/commit/b046f8e))
* **data-table:** 补齐列宽拖拽残余能力 ([f827773](https://github.com/CaoMeiYouRen/caomei-ui/commit/f827773))
* **data-table:** 逐格提示增加退出开关 ([#62](https://github.com/CaoMeiYouRen/caomei-ui/issues/62)) ([ae28ad4](https://github.com/CaoMeiYouRen/caomei-ui/commit/ae28ad4))
* **descriptions:** 新增描述列表组件 ([b8c786f](https://github.com/CaoMeiYouRen/caomei-ui/commit/b8c786f))
* **dialog:** 关闭按钮接入内建提示 ([9a98bcb](https://github.com/CaoMeiYouRen/caomei-ui/commit/9a98bcb))
* **docs:** 新增文档站 iframe 设备预览 ([b0b544a](https://github.com/CaoMeiYouRen/caomei-ui/commit/b0b544a))
* **i18n:** 数字与文件体积跟随注入语言格式化 ([dd3afe5](https://github.com/CaoMeiYouRen/caomei-ui/commit/dd3afe5))
* **i18n:** 日期组件 locale 跟随注入语言 ([11a43b1](https://github.com/CaoMeiYouRen/caomei-ui/commit/11a43b1))
* **i18n:** 补可访问名文案键并纳入 10 语 ([bd30a2f](https://github.com/CaoMeiYouRen/caomei-ui/commit/bd30a2f))
* **input-otp:** 新增验证码输入组件 ([ca315a1](https://github.com/CaoMeiYouRen/caomei-ui/commit/ca315a1))
* **locale:** 新增 BackTop 与 TimePicker 文案键 ([59986b9](https://github.com/CaoMeiYouRen/caomei-ui/commit/59986b9))
* **locale:** 新增操作面板与标签栏内建文案 ([0710963](https://github.com/CaoMeiYouRen/caomei-ui/commit/0710963))
* **menu:** 项支持前置图标插槽 ([#63](https://github.com/CaoMeiYouRen/caomei-ui/issues/63)) ([26bbb97](https://github.com/CaoMeiYouRen/caomei-ui/commit/26bbb97)), closes [#icon](https://github.com/CaoMeiYouRen/caomei-ui/issues/icon)
* **mobile:** 固定定位件接入安全区与 dvh 回退 ([d1f0e4d](https://github.com/CaoMeiYouRen/caomei-ui/commit/d1f0e4d))
* **paginator:** 翻页图标按钮接入内建提示 ([994fc76](https://github.com/CaoMeiYouRen/caomei-ui/commit/994fc76))
* **popconfirm:** 新增气泡确认组件 ([36e348a](https://github.com/CaoMeiYouRen/caomei-ui/commit/36e348a))
* **rating:** 接入表单字段契约并落到可访问根 ([f46d8ae](https://github.com/CaoMeiYouRen/caomei-ui/commit/f46d8ae))
* **rating:** 新增评分组件 ([#66](https://github.com/CaoMeiYouRen/caomei-ui/issues/66)) ([ad2ffbf](https://github.com/CaoMeiYouRen/caomei-ui/commit/ad2ffbf))
* **rating:** 补齐 10 语文案与台账 ([#67](https://github.com/CaoMeiYouRen/caomei-ui/issues/67)) ([042cf1a](https://github.com/CaoMeiYouRen/caomei-ui/commit/042cf1a))
* **result:** 新增结果页组件 ([e6b0eea](https://github.com/CaoMeiYouRen/caomei-ui/commit/e6b0eea))
* **select:** 支持以 allowEmptyValue 放行空串选项值 ([54e0d86](https://github.com/CaoMeiYouRen/caomei-ui/commit/54e0d86))
* **split-button:** 下拉图标按钮接入内建提示 ([13f5b0a](https://github.com/CaoMeiYouRen/caomei-ui/commit/13f5b0a))
* **styles:** 新增安全区 token 与工具类 ([89f0fc6](https://github.com/CaoMeiYouRen/caomei-ui/commit/89f0fc6))
* **time-picker:** 新增时间选择器与自动导入 ([79e7ba7](https://github.com/CaoMeiYouRen/caomei-ui/commit/79e7ba7))
* **time-picker:** 新增滚轮选择模式 ([6e11fb1](https://github.com/CaoMeiYouRen/caomei-ui/commit/6e11fb1))
* **timeline:** 新增时间轴组件 ([679c7e5](https://github.com/CaoMeiYouRen/caomei-ui/commit/679c7e5))
* **toolbar:** 图标工具条接入内建提示 ([18951ef](https://github.com/CaoMeiYouRen/caomei-ui/commit/18951ef))
* **tooltip:** P1 icon-only 第一批接入内建提示 ([8052913](https://github.com/CaoMeiYouRen/caomei-ui/commit/8052913))
* **tooltip:** 新增溢出提示基础契约与 Button 内建提示 ([b6fe58f](https://github.com/CaoMeiYouRen/caomei-ui/commit/b6fe58f))
* **tooltip:** 长文本截断面接入溢出提示 ([aeca2bb](https://github.com/CaoMeiYouRen/caomei-ui/commit/aeca2bb))
* **tooltip:** 面板与容器内图标触发器接入提示 ([ced91e6](https://github.com/CaoMeiYouRen/caomei-ui/commit/ced91e6))
* **transfer:** 新增穿梭框组件 ([e0d2af6](https://github.com/CaoMeiYouRen/caomei-ui/commit/e0d2af6))


### 🐛 Bug 修复

* **a11y:** 隔离工具按活动层重算支持多浮层共存 ([9146fe4](https://github.com/CaoMeiYouRen/caomei-ui/commit/9146fe4))
* **governance:** 补齐新组件的注册面与设计守卫 ([a062e90](https://github.com/CaoMeiYouRen/caomei-ui/commit/a062e90))
* **popover:** 补齐页面级浮层隔离与锁定背景语义 ([555a023](https://github.com/CaoMeiYouRen/caomei-ui/commit/555a023))
* **release:** 发布前置断言拆分独立模块以控制文件行数 ([0439680](https://github.com/CaoMeiYouRen/caomei-ui/commit/0439680))
* **release:** 许可证台账标题由发布链同步，解除依赖升级阻塞 ([e5e8632](https://github.com/CaoMeiYouRen/caomei-ui/commit/e5e8632))
* **select:** 展开时给面板外兄弟节点补 inert ([7ac7e22](https://github.com/CaoMeiYouRen/caomei-ui/commit/7ac7e22))
* **select:** 空串选项值不再透传至面板渲染 ([e9b88b9](https://github.com/CaoMeiYouRen/caomei-ui/commit/e9b88b9))
* **test:** 夹具新增 section 追加到末尾并补视觉顺序纪律 ([4a12903](https://github.com/CaoMeiYouRen/caomei-ui/commit/4a12903))
* **time-picker:** 限制字段默认宽度 ([677c437](https://github.com/CaoMeiYouRen/caomei-ui/commit/677c437))


### 📦 代码重构

* **components:** 接入内置文案并移除失效 locale prop ([df3c2bf](https://github.com/CaoMeiYouRen/caomei-ui/commit/df3c2bf))
* **overlay:** 隔离接线下沉到共享 composable ([4e95bd7](https://github.com/CaoMeiYouRen/caomei-ui/commit/4e95bd7))

# [1.3.0](https://github.com/CaoMeiYouRen/caomei-ui/compare/v1.2.0...v1.3.0) (2026-11-14)


### ✨ 新功能

* **a11y:** 补齐行高受限与内联行触摸目标 ([09a7205](https://github.com/CaoMeiYouRen/caomei-ui/commit/09a7205))
* **a11y:** 补齐表单控件盒不可见命中区 ([8b2583b](https://github.com/CaoMeiYouRen/caomei-ui/commit/8b2583b))
* **color-picker:** 色板改为 radiogroup 并支持方向键导航 ([2319ed6](https://github.com/CaoMeiYouRen/caomei-ui/commit/2319ed6))
* **data-table:** 透传 autoResetPageIndex 分页重置选项 ([31f9787](https://github.com/CaoMeiYouRen/caomei-ui/commit/31f9787))
* **docs:** 恢复文档站 demo 内的组件过渡 ([a678be3](https://github.com/CaoMeiYouRen/caomei-ui/commit/a678be3))
* **docs:** 新增首页 hydration 探针并定性未复现 ([f5542da](https://github.com/CaoMeiYouRen/caomei-ui/commit/f5542da))
* **governance:** 依赖大版本检测改为 registry 直连 ([81ccfbc](https://github.com/CaoMeiYouRen/caomei-ui/commit/81ccfbc))
* **governance:** 动效守卫补齐布局属性白名单 ([91d3948](https://github.com/CaoMeiYouRen/caomei-ui/commit/91d3948))
* **governance:** 新增大版本依赖检测脚本 ([3fa5b7a](https://github.com/CaoMeiYouRen/caomei-ui/commit/3fa5b7a))
* **governance:** 新增当前状态段残留机检 ([72cb756](https://github.com/CaoMeiYouRen/caomei-ui/commit/72cb756))
* **icon:** 支持三态解析与图标注册表 ([d7b2c50](https://github.com/CaoMeiYouRen/caomei-ui/commit/d7b2c50))
* **icon:** 收敛内置图标映射并支持覆盖 ([129758d](https://github.com/CaoMeiYouRen/caomei-ui/commit/129758d))
* **icon:** 新增图标尺寸档位与样式 token ([cb7caed](https://github.com/CaoMeiYouRen/caomei-ui/commit/cb7caed))
* **motion:** 增加反馈与浮层 expressive 进出场 ([bf32784](https://github.com/CaoMeiYouRen/caomei-ui/commit/bf32784))
* **motion:** 增加导航与操作 expressive 动效 ([ee74dbf](https://github.com/CaoMeiYouRen/caomei-ui/commit/ee74dbf))
* **motion:** 落地动效 token 与 data-motion 轴 ([076eb15](https://github.com/CaoMeiYouRen/caomei-ui/commit/076eb15))
* **motion:** 补齐基础与布局状态动效 ([5c22c30](https://github.com/CaoMeiYouRen/caomei-ui/commit/5c22c30))
* **motion:** 补齐数据展示状态与入场动效 ([dbe87cc](https://github.com/CaoMeiYouRen/caomei-ui/commit/dbe87cc))
* **motion:** 补齐表单输入状态动效 ([6f4a6d4](https://github.com/CaoMeiYouRen/caomei-ui/commit/6f4a6d4))
* **motion:** 补齐选择器与面板状态动效 ([ddf9a22](https://github.com/CaoMeiYouRen/caomei-ui/commit/ddf9a22))
* **paginator:** 新增 report 报表插槽 ([d2d0322](https://github.com/CaoMeiYouRen/caomei-ui/commit/d2d0322)), closes [#report](https://github.com/CaoMeiYouRen/caomei-ui/issues/report)
* **playground:** 支持免启动的动效审查单文件 ([28096fd](https://github.com/CaoMeiYouRen/caomei-ui/commit/28096fd))
* **playground:** 新增动效审查页 ([d49ca39](https://github.com/CaoMeiYouRen/caomei-ui/commit/d49ca39))
* **select:** 选项值解析为 null 或 undefined 时开发期告警 ([2714ead](https://github.com/CaoMeiYouRen/caomei-ui/commit/2714ead))


### 🐛 Bug 修复

* **a11y:** 修复 Calendar 导航与 RTE 容器边界对比度 ([05b722c](https://github.com/CaoMeiYouRen/caomei-ui/commit/05b722c))
* **button:** 取消悬浮位移，仅保留按压缩放 ([137865e](https://github.com/CaoMeiYouRen/caomei-ui/commit/137865e))
* **button:** 收敛悬浮位移为 1px ([6f39ea3](https://github.com/CaoMeiYouRen/caomei-ui/commit/6f39ea3))
* **governance:** 修复 packument URL 的 scoped 包名编码 ([#53](https://github.com/CaoMeiYouRen/caomei-ui/issues/53)) ([46c00f9](https://github.com/CaoMeiYouRen/caomei-ui/commit/46c00f9)), closes [#6](https://github.com/CaoMeiYouRen/caomei-ui/issues/6)
* **input-number:** 适配 reka-ui 2.11 的触摸步进时序 ([#52](https://github.com/CaoMeiYouRen/caomei-ui/issues/52)) ([5b72563](https://github.com/CaoMeiYouRen/caomei-ui/commit/5b72563))
* **menu:** 修复导航与面包屑在宿主样式下的错位 ([e042c68](https://github.com/CaoMeiYouRen/caomei-ui/commit/e042c68))
* **paginator:** 对齐每页条数选择器高度与宽度 ([2ef42ab](https://github.com/CaoMeiYouRen/caomei-ui/commit/2ef42ab))
* **playground:** 审查单文件忽略系统减少动效偏好 ([8a05e76](https://github.com/CaoMeiYouRen/caomei-ui/commit/8a05e76))
* **release:** 修正 preflight 在 dry-run 下的分支守卫 ([#50](https://github.com/CaoMeiYouRen/caomei-ui/issues/50)) ([0b1a6d2](https://github.com/CaoMeiYouRen/caomei-ui/commit/0b1a6d2))
* **release:** 拆分 roadmap 版本句并前置校验 ([5b5c2c7](https://github.com/CaoMeiYouRen/caomei-ui/commit/5b5c2c7))
* **scripts:** 静态探针服务改用构建产物索引规避路径注入 ([#54](https://github.com/CaoMeiYouRen/caomei-ui/issues/54)) ([6c0cd35](https://github.com/CaoMeiYouRen/caomei-ui/commit/6c0cd35)), closes [#7](https://github.com/CaoMeiYouRen/caomei-ui/issues/7)
* **select:** 长列表面板内滚动可达 ([3b4f7c3](https://github.com/CaoMeiYouRen/caomei-ui/commit/3b4f7c3))
* **test:** 同步 capture 采样预算并纳入命中区采样族 ([99d7152](https://github.com/CaoMeiYouRen/caomei-ui/commit/99d7152))


### 📦 代码重构

* **stepper:** 编译期去重 modelValue 声明 ([814ed2b](https://github.com/CaoMeiYouRen/caomei-ui/commit/814ed2b))


## 1.3.0 里程碑

本版本收敛 `1.2.0` 之后积累的 Phase 29 ~ 33（动效体系、图标体系、触摸目标、组件增强与工具链；Phase 32 为质量收口，消费方可见面仅 `reka-ui` 2.11 适配与文档站过渡守卫）。自 `1.0.0` 以来，本版是消费方可见变化最集中的一版：新增两条可选轴（动效、图标）与若干可访问性 / 交互行为调整。默认路径保持逐值等价，需要新行为时显式开启。

### 动效体系

- 新增 `data-motion="expressive"` 动效轴：13 个 `--caomei-motion-*`（6 时长 / 4 缓动 / 3 位移 · 缩放），与预设、明暗、密度正交；缺省 `minimal` 与迁移前硬编码值逐项等价，未设置属性时**零视觉变化**。
- 覆盖反馈与浮层（Dialog / Popover / DropdownMenu / Tooltip / Toast / Message / Alert）、导航与操作（Tabs / Accordion / Menu / Breadcrumb / Stepper / Toolbar / Button 族）、表单输入、基础与布局、选择器与面板、数据展示（DataTable / DataView / Paginator / Progress / Skeleton）。
- `prefers-reduced-motion: reduce` 下时长归零、位移归零、缩放回 `1`；加载类循环动画保留组件级降速。
- 新增 `check:motion-contract` 守卫：默认 / 轴 / reduce 三组声明、源码裸时长白名单与布局属性动画白名单；`pnpm review:motion` 与 `pnpm review:build` 提供独立审查页。

### 图标体系

- 新增 `CaomeiIcon`：支持 `icon` 组件、`name` 注册表与缺省空占位三态；可访问名优先级为 `label` > 透传 a11y > 默认 `aria-hidden`。
- 新增 `provideIconRegistry()`（按请求注入、SSR 隔离，不用模块级单例）与 `provideIconOverrides()`（按语义名做应用级替换，支持对象 / ref / getter）。
- 组件内建图标收敛到 22 个语义键（`internal-icons`），25 个组件不再直接导入 `@lucide/vue`；`#icon` 插槽仍覆盖对应位置。
- 新增图标尺寸档位 `size="sm|md|lg"` 与 `--caomei-icon-size-*` / `--caomei-icon-stroke-width`；默认线宽只作用于 Lucide。

### 触摸目标

- 交互命中区统一扩到 ≥ 24×24（`--caomei-hit-target-min`），**视觉盒不变**：P0（输入清除 / 值片删除 / Tag 与 Message 关闭）、P1（17 个表单控件盒）、P2（28 个交互目标 = 行高受限 6 + 内联行 22；另 7 项判为非指针目标，不扩）。
- 多数目标用不可见 `::after` 扩命中区；`Input` 的控件盒直接填满外壳内容高，`TagsInput` 由根节点点击聚焦承接——这两处是控件自身行为，不是纯不可见扩展。

### 组件增强

- `ColorPicker` 色板改为单选组语义：`role="radiogroup"` + `role="radio"` + `aria-checked`，roving tabindex（组内单停靠点），方向键 / Home / End 移动即选中；**无公共 API（props / 事件 / 插槽）变更**，DOM 语义与等价色块归一行为见「升级注意」。
- `Select` 面板增加高度上限 `min(15rem, 可用高)` + 内部滚动 + `overscroll-behavior: contain`，长列表不再撑出视口。
- `Select` 选项解析为 `null` / `undefined` 时**仅在开发期**告警；解析结果、丢弃行为与生产输出不变。
- `Paginator` 新增 `#report` 插槽，作用域 `{ page, pages, total }`，可自渲染「第 x 到 y 条，共 z 条」。
- `DataTable` 透传 `autoResetPageIndex`（与上游同名）；默认值仍为「非 `lazy` 时自动重置」，默认行为不变。

### 可访问性与样式

- `Calendar` 上 / 下月导航按钮与 `RichTextEditor` 容器描边改用交互控件边界 token，6 预设 × 明暗 × 对 `bg` / `bg-elevated` 均 ≥ 3:1（WCAG 1.4.11）；边界比此前明显。
- `reka-ui` 2.11 适配（InputNumber 触摸步进时序、Toast 例外收窄）与 `calendar-rte` 边界矩阵纳入常驻对比度检查。
- 版本发布前新增协作测试 P0：Dialog / Drawer 与 Select 的指针展开、选择、滚动锁、Esc 分层与多层残留恢复。

### 工具链

- 开发依赖升级：`eslint` 10、`vitest` 5（+ coverage 5）、`stylelint` 18（+ `stylelint-config-cmyr` 1.1）、`fontkit` 3；规则面未放宽、受检面未缩窄，均不影响运行时产物。
- 新增文档站 transition 副本守卫（防演示样式与组件基础层漂移）并接入 `governance:check`。

### 升级注意

- **ColorPicker 色板 DOM 语义变更**：`role="group"` → `role="radiogroup"`，色块 `aria-pressed` → `aria-checked`；Tab 由逐块遍历变为单停靠点；等价色值（如 `#0f0` 与 `#00ff00`）归一为同一色块，色块数量可能减少。下游若有依赖 `[aria-pressed]`、色块索引或数量的测试 / 样式需同步；视觉选中环不变。
- **TagsInput 点击外壳会聚焦输入**：外壳空白处（含容器内边距）现在会把焦点交给输入框；`Input` 的控件盒已填满外壳内容高。视觉盒不变，但点击行为更积极。
- **Select 面板改为内部滚动**：上限 15rem（约 9 项），更多选项在面板内滚动；需要更高列表时覆盖 `.caomei-select__viewport` 的 `max-height`。桌面端滚动条由 Reka 隐藏，可发现性偏弱。
- **Calendar / RichTextEditor 边界加深**：属可见外观变化，需要回退时覆盖对应 token（`--caomei-color-control-border`）。
- **DataTable 默认不变**：`autoResetPageIndex` 缺省仍等于 `!lazy`；显式传 `false` 才保留当前页（仅建议客户端分页）。
- **动效默认不变**：未设置 `data-motion` 时与原行为一致；`expressive` 为显式选择，Portal 面板需把属性挂在 `<html>`。
- **图标替换路径变化**：组件内建图标改由语义映射解析，替换请用 `provideIconOverrides()`；`#icon` 插槽优先级不变。无新增运行时依赖。

### 已知限制

- 触摸目标以命中区扩展为主（`Input` 控件盒填满外壳、`TagsInput` 根节点点击聚焦除外），视觉盒不变；7 项非指针目标未扩，指 MultiSelect 值片容器 5 + 值片内装饰 icon 2（值片删除按钮属 P0，已扩）。
- `RichTextEditor` 内核根元素的 `data-theme` 会使其内部其它 `--caomei-*` 回退到基础主题；本版只桥接容器描边所需的 token。
- `Calendar` 的「今日」描边仍用装饰性 `--caomei-color-border`，未纳入 3:1 边界。
- 动效与协作测试以 Chromium 单浏览器覆盖，Firefox / WebKit 未复跑。

# [1.2.0](https://github.com/CaoMeiYouRen/caomei-ui/compare/v1.1.0...v1.2.0) (2026-11-08)


### ✨ 新功能

* **data-table:** 新增密度与选择列宽度 token ([5cd24da](https://github.com/CaoMeiYouRen/caomei-ui/commit/5cd24da))
* **date-picker:** 支持 range 区间选择 ([41b113e](https://github.com/CaoMeiYouRen/caomei-ui/commit/41b113e))
* **date-picker:** 补齐范围选择的文档、示例与基线 ([2e9a814](https://github.com/CaoMeiYouRen/caomei-ui/commit/2e9a814))
* **toast:** 新增逐语气样式覆盖钩子 ([51d8494](https://github.com/CaoMeiYouRen/caomei-ui/commit/51d8494))


## 1.2.0 里程碑

本版本聚焦 caomei-auth 迁移反馈的 DatePicker 范围选择、Toast 逐语气样式与 DataTable 迁移适配；图标体系只完成调研，未改变内置图标或新增运行时依赖。

### DatePicker 范围选择

- 新增 `selectionMode="range"`：`v-model` 为 `[Date, Date]` 闭区间（未选择时 `null`）；依次点击起点与终点完成选择，`closeOnSelect`（默认 `true`）在两端齐全后收起面板。
- 半开区间不写回模型；已有完整区间时点击任意日期会以该日为起点重新开始，`[d, d]` 再次点击该日写回 `null`；`preventDeselect` 为真时不清空。
- 触发器与面板的可访问名区分开始 / 结束；`single` 缺省路径逐值不变，`multiple` 未实现。

### Toast 逐语气样式

- 新增 16 个覆盖钩子：`--caomei-toast-{primary|success|warning|danger}-{bg|border|text|shadow}`；`neutral` 沿用全局 `--caomei-color-*` / `--caomei-shadow-*`。
- 缺省值回退现有全局 token，未覆盖时**零视觉变化**；文档补「接受默认 / token 覆盖 / 薄封装」三条迁移路径。

### DataTable 迁移适配

- 新增 4 个覆盖钩子：`--caomei-data-table-cell-padding-block` / `-cell-padding-inline` / `-selection-column-width` / `-selection-cell-padding-inline`，默认值等于现值；不新增 `size` prop。
- 中英组件页补密度 / 选择列配方；Paginator 页补自渲染报表示例。

### 文档与基线

- 中英组件页、迁移指南、range 示例、E2E 与区间面板视觉基线随能力同步；视觉基线 38 → 40，`capture:styles` 采样面扩至 386 项。
- 图标体系产出选型与接口调研记录，实现候选拆入 Backlog，本版不引入新依赖、不替换 `@lucide/vue`。

### 升级注意

- `DatePicker` 的 `v-model` 静态类型扩为 `Date | [Date, Date] | null`；单日期用法需放宽绑定类型（类型级迁移，运行时无破坏）。
- 范围模式**不支持** `showTime` / `showSeconds` / `hourFormat`：同时传入时忽略时间层并给出开发期告警；需要时间范围时请并列两个单日期选择器。
- 其余 DatePicker 未实现项（`multiple` / `numberOfMonths` / `disabledDates` 等）维持原状。

### 已知限制

- `DatePicker` 范围选择只承载日期，不承载时间；`multiple` 无下游用例，未立候选。
- 图标体系仅调研，`CaomeiIcon` 适配层与内置图标映射尚未实现。

# [1.1.0](https://github.com/CaoMeiYouRen/caomei-ui/compare/v1.0.0...v1.1.0) (2026-11-06)


### ✨ 新功能

* **a11y:** P0 清除 / 关闭按钮命中区扩到 24px ([88bf50b](https://github.com/CaoMeiYouRen/caomei-ui/commit/88bf50b))
* **ai-check:** 补 metadata.internal 与 references 索引守卫 ([1cb41bb](https://github.com/CaoMeiYouRen/caomei-ui/commit/1cb41bb))
* **form:** 新增 CaomeiForm 与 CaomeiFormItem 组合层 ([b5496ef](https://github.com/CaoMeiYouRen/caomei-ui/commit/b5496ef))
* **release:** 发布链内置安全告警门禁 ([5752ee0](https://github.com/CaoMeiYouRen/caomei-ui/commit/5752ee0))
* **release:** 发布链自动同步版本句与里程碑 ([b3e6471](https://github.com/CaoMeiYouRen/caomei-ui/commit/b3e6471))
* **release:** 安全门禁纳入 dismissed 并收紧豁免分类 ([45a0938](https://github.com/CaoMeiYouRen/caomei-ui/commit/45a0938))
* **release:** 将 API 差分接入发布链 ([6f60021](https://github.com/CaoMeiYouRen/caomei-ui/commit/6f60021))
* **release:** 补齐 API 差分的 required 收紧判定 ([f39f613](https://github.com/CaoMeiYouRen/caomei-ui/commit/f39f613))
* **skills:** 任务开局增加 CI 回执检查 ([1f49e1f](https://github.com/CaoMeiYouRen/caomei-ui/commit/1f49e1f))
* **styles:** 新增触摸密度轴 data-density ([1fcd32c](https://github.com/CaoMeiYouRen/caomei-ui/commit/1fcd32c))


### 🐛 Bug 修复

* **release:** 加固 CHANGELOG 生成器的空段与降级路径 ([d6e9a64](https://github.com/CaoMeiYouRen/caomei-ui/commit/d6e9a64))


## 1.1.0 里程碑

本版本聚焦移动端可用性、表单组合层与发布链路收口。

### 移动端与响应式

- 新增 `data-density="touch"` 密度轴：控件高度 36 / 44 / 52、字号 14 / 16 / 18、内容宽度上限 `none`，与预设和明暗正交；未设置属性时逐值不变。
- 新增 `--caomei-hit-target-min` 与不可见命中区：值片删除 / 清空、密码显隐、Tag 关闭、Message 关闭等 P0 目标扩到 ≥ 24×24，按钮视觉盒不变。

### 表单

- 新增 `CaomeiForm` / `CaomeiFormItem` 独立组合层：`Form` 负责布局与提交编排，`FormItem` 通过插槽作用域提供 `id` / `name` / `aria-labelledby` / `aria-describedby` / `invalid`；12 个字段组件逐项绑定；无 rules 引擎，未扩既有字段契约。

### 发布链路

- 1.1.0 起通过 CI 发布：`workflow_dispatch` 触发 semantic-release 直连，npm 走 Trusted Publishing（OIDC，无需 `NPM_TOKEN`），GitHub 走 `GITHUB_TOKEN`；版本推断、tag、GitHub Release 与回推提交均由发布链完成。
- 版本句（README 中英 / roadmap）与里程碑段由发布链自动同步，发布后 `docs:check:version` 保持绿色。

### 升级注意

- 移动端命中区只做 P0；P1 / P2 仍为候选。
- `Form` 不提供 rules 引擎；校验仍由消费方或字段组件承接。
- `next` 通道未启用：CI 只发 `latest`，预发布继续使用本地 `pnpm release:manual --tag=next`。

### 已知限制

- 品牌预设 `caomei` 的 `primary-solid` 实底白字对比度为 4.17:1（既有品牌裁定，保留）。
- `commitizen` 依赖的 `glob@7` 链仍保留 `minimatch@3.1.5`，对应安全告警维持 open medium。

# [1.0.0](https://github.com/CaoMeiYouRen/caomei-ui/compare/v1.0.0-rc.1...v1.0.0) (2026-11-03)

> **首个正式版**。相较 `0.7.0`，本版完成 1.x 兼容承诺、DataTable 行为收口与颜色 / 可访问性收口；**组件集合与包根导出不变**（发布前 API 差分 exit 0：0 删除 / 0 重命名，导出数 328），但有 4 项升级前需确认的注意事项，见「升级注意」。

### 🎉 1.0 里程碑

- **1.x 兼容承诺**：组件公开 props / events / slots、`exports` 13 键、包根导出名、`--caomei-*` token（冻结面 380 个名称）、10 语 locale 命名空间与 `InputNumber` 的 `step` 语义进入冻结面；破坏性变更只随 `major` 发布并给弃用期（见 [`docs/guide/version-policy.md`](https://github.com/CaoMeiYouRen/caomei-ui/blob/master/docs/guide/version-policy.md)）。
- **主题预设**：新增 `sakura` / `forest` / `ink` 三套设计向预设，`momei` 按 momei 运行时口径同步；缺省仍为 `minimal`。
- **颜色角色拆分**：新增 `--caomei-color-<tone>-text`（Tag / Badge / Message / Alert / Button 文字型变体 / toast action）与 `--caomei-color-control-border`（字段族 / Checkbox / Radio / Switch / Slider / SelectButton / 上传区 / 分页 / 步骤指示器）；6 预设 × 明暗的文本与控件边界对比度矩阵纳入常驻回归。
- **DataTable 行为收口**：表头全选只作用当前页（可访问名同步改为「全选当前页」，10 语）；`lazy` 下选择与展开在受控 / 自持两侧均按页收敛；`lazy` 启用选择或展开须显式 `rowKey`（缺省时开发期告警）；横向滚动容器键盘可达（常驻 `tabindex="0"`，有 `caption` 时补 `role="group"` 与可访问名）。
- **Button 状态反馈**：hover / active 由既有 token 经 `color-mix()` 派生，**默认预设（`minimal`）**下亮暗三态对比度仍 ≥ 4.5:1；`:disabled` / `:focus-visible` 与减动效行为不变（品牌预设的既有缺口见「已知限制」）。
- **语言**：内建 10 语。`zh-CN` / `en-US` 预注册；`zh-TW` / `ja-JP` / `ko-KR` / `es-ES` / `fr-FR` / `de-DE` / `ru-RU` / `pt-BR` 经 `caomei-ui/locale/<code>` 按需引入。

### ⚠️ 升级注意

- **`engines.node` ≥ 22**：`0.7.0` 为 ≥ 20，Node 20 已于 2026-04 EOL。
- **DataTable 全选语义收窄**：表头全选由「整表」改为「当前页」；`lazy` 下选择 / 展开须显式 `rowKey`，跨页不再沿用页内索引键。
- **可见外观变化**：控件边界改用更深的 `--caomei-color-control-border`（满足 3:1 非文本对比度）；`soft` / `outline` 语义色文本改用 `*-text` 角色，部分预设文字色略有加深。
- **覆盖过 token 的消费方**：若曾用 `--caomei-color-border` 承担控件边界，需改用 `--caomei-color-control-border`；覆盖后的对比度由使用方自行保证。

### 已知限制

- **品牌预设的既有对比度缺口**：`momei` 亮色 `success` 三态为 2.279 / 2.643 / 3.045，`caomei` `primary-solid` 为 4.17；均为既有品牌裁定保留项，本版未修复也未恶化，见 Backlog「品牌预设的 `-solid` 对比度缺口」与 G1-F 记录 §6。
- **Calendar / RichTextEditor 的交互边界**：上 / 下月导航按钮与编辑器容器描边的对比度未达 3:1，属可交互边界，本版未覆盖（见 Backlog「Calendar / RichTextEditor 交互边界对比度」）。
- 视觉与无障碍回归只覆盖 Chromium（常驻档 390 / 768 / 1280，另 320 / 900 定向档；375px 仅用于画廊与 DataTable 键盘滚动专项）；**Firefox / WebKit 未纳入本次 1.0 回归矩阵**。
- 禁用态按 WCAG 1.4.3 / 1.4.11 豁免，不参与对比度断言。
- 视觉回归为快照比对（`toHaveScreenshot`，双轴容差 `threshold: 0.1` + `maxDiffPixels: 100`），对极小尺寸组件的细微色差不敏感；颜色类回归以 `capture:styles` 计算样式采样为准。
- 一期 5 语（`es-ES` / `fr-FR` / `de-DE` / `ru-RU` / `pt-BR`）文案由 AI 生成，母语审校仍待完成；发现措辞问题请提 issue。

### 🐛 Bug 修复

* **release:** 修正 CHANGELOG 段落抽取的版本边界 ([4fb0c52](https://github.com/CaoMeiYouRen/caomei-ui/commit/4fb0c52))
* **release:** 将版本句同步前置于发布并补齐 G4 证据 ([fd4ad8e](https://github.com/CaoMeiYouRen/caomei-ui/commit/fd4ad8e))
* **release:** 支持预发布版本句并阻止静态 dist-tag ([03d6726](https://github.com/CaoMeiYouRen/caomei-ui/commit/03d6726))

# [1.0.0-rc.1](https://github.com/CaoMeiYouRen/caomei-ui/compare/v0.7.0...v1.0.0-rc.1) (2026-10-30)

### ✨ 新功能

* **button:** 新增 hover 与 active 状态反馈 ([2b7af3a](https://github.com/CaoMeiYouRen/caomei-ui/commit/2b7af3a))
* **ci:** 接入安全告警门禁并读取用户 PAT ([34084cf](https://github.com/CaoMeiYouRen/caomei-ui/commit/34084cf))
* **docs:** 新增 axe 抽检脚本并补齐 Select 示例可访问名 ([013b647](https://github.com/CaoMeiYouRen/caomei-ui/commit/013b647))
* **release:** 支持 --tag 预发布通道并加入覆盖率预检 ([b8a2086](https://github.com/CaoMeiYouRen/caomei-ui/commit/b8a2086))
* **scripts:** 新增发布时 API 表面差分 ([1786029](https://github.com/CaoMeiYouRen/caomei-ui/commit/1786029))
* **theme:** 同步 momei 预设并新增三套设计向预设 ([7cdacfc](https://github.com/CaoMeiYouRen/caomei-ui/commit/7cdacfc))
* **theme:** 拆分文字与控件边界的颜色角色 ([5c260a2](https://github.com/CaoMeiYouRen/caomei-ui/commit/5c260a2))

### 🐛 Bug 修复

* **data-table:** 修复横向滚动容器键盘不可达 ([d59800a](https://github.com/CaoMeiYouRen/caomei-ui/commit/d59800a))
* **data-table:** 收口行选择全选作用域与 lazy 页内状态 ([17bf41e](https://github.com/CaoMeiYouRen/caomei-ui/commit/17bf41e))
* **release:** 修复空 Unreleased、OTP 与 tag 预检 ([a0e91f5](https://github.com/CaoMeiYouRen/caomei-ui/commit/a0e91f5))
* **scripts:** 修复文档守卫的标签与文本判定缺陷 ([991330d](https://github.com/CaoMeiYouRen/caomei-ui/commit/991330d))

# [0.7.0](https://github.com/CaoMeiYouRen/caomei-ui/compare/v0.6.0...v0.7.0) (2026-10-20)

### ✨ 新功能

* **components:** Chart 主题与语言联动（token 派生 + 格式跟随） ([052c840](https://github.com/CaoMeiYouRen/caomei-ui/commit/052c840))
* **components:** 新增 Alert 提示框并复核正文对比度 ([caecc1c](https://github.com/CaoMeiYouRen/caomei-ui/commit/caecc1c))
* **components:** 新增 Chart 图表封装（可选 peer 按需加载） ([3f7ae73](https://github.com/CaoMeiYouRen/caomei-ui/commit/3f7ae73))
* **components:** 新增 Tooltip 工具提示封装 ([0e297a4](https://github.com/CaoMeiYouRen/caomei-ui/commit/0e297a4))
* **components:** 新增导航骨架 Menu 与 Breadcrumb ([6012e7a](https://github.com/CaoMeiYouRen/caomei-ui/commit/6012e7a))
* **components:** 新增栅格与布局族 CaomeiRow / CaomeiCol ([27f0bf3](https://github.com/CaoMeiYouRen/caomei-ui/commit/27f0bf3))
* **docs:** Phase 23 M5-1 文档站示例外部图片源守卫 ([5e76d82](https://github.com/CaoMeiYouRen/caomei-ui/commit/5e76d82))
* **governance:** 扩展 locale 台账与子路径清单对账 ([aaf5f7d](https://github.com/CaoMeiYouRen/caomei-ui/commit/aaf5f7d))
* **locale:** 内建语言改为预注册加按需子路径，并重写台账守卫 ([8206b01](https://github.com/CaoMeiYouRen/caomei-ui/commit/8206b01))
* **locale:** 新增一期 5 语并接入按需子路径 ([8a6ddf9](https://github.com/CaoMeiYouRen/caomei-ui/commit/8a6ddf9))
* **release:** 新增统一手动发布流单入口脚本 ([05d830c](https://github.com/CaoMeiYouRen/caomei-ui/commit/05d830c))

### 🐛 Bug 修复

* **responsive:** 修复 769–1023px 空档并扩面视口矩阵 ([0b4849c](https://github.com/CaoMeiYouRen/caomei-ui/commit/0b4849c))

### 📦 代码重构

* **shared:** 提取跨层共享的开发期告警工具 warnDev ([1eb562b](https://github.com/CaoMeiYouRen/caomei-ui/commit/1eb562b))

# [0.6.0](https://github.com/CaoMeiYouRen/caomei-ui/compare/v0.5.0...v0.6.0) (2026-10-08)

### ✨ 新功能

* **governance:** 新增组件设计 §5 清单对账守卫 ([27c9700](https://github.com/CaoMeiYouRen/caomei-ui/commit/27c9700))
* **governance:** 规划编号守卫豁免进行中阶段条目表 ([7cf0747](https://github.com/CaoMeiYouRen/caomei-ui/commit/7cf0747))
* **governance:** 规划载体编号守卫扩面 ([5ac4100](https://github.com/CaoMeiYouRen/caomei-ui/commit/5ac4100))

### 🐛 Bug 修复

* **a11y:** 消除分组标签与折叠内容的悬空引用 ([5d3ce82](https://github.com/CaoMeiYouRen/caomei-ui/commit/5d3ce82))
* **accordion:** 修正自定义触发器示例无法收起并补开合回归 ([f41a2e2](https://github.com/CaoMeiYouRen/caomei-ui/commit/f41a2e2))
* **data-table:** 排序指示条常驻占位，列宽不再随排序变化 ([449068e](https://github.com/CaoMeiYouRen/caomei-ui/commit/449068e))
* **docs:** 隔离文档站正文列表样式对 RichTextEditor 内核浮层的泄漏 ([35c6731](https://github.com/CaoMeiYouRen/caomei-ui/commit/35c6731))
* **governance:** 修正 ref-attr 守卫在捕获模式下崩溃 ([a3591a0](https://github.com/CaoMeiYouRen/caomei-ui/commit/a3591a0))
* **style:** 更新组件背景色和阴影样式 ([89c4d82](https://github.com/CaoMeiYouRen/caomei-ui/commit/89c4d82))
* **tabs:** 修复 TabList 多余纵向滚动条 ([568b042](https://github.com/CaoMeiYouRen/caomei-ui/commit/568b042))
* **tabs:** 修复激活指示条被裁剪并同步分隔线契约 ([7b71b2e](https://github.com/CaoMeiYouRen/caomei-ui/commit/7b71b2e))

# [0.5.0](https://github.com/CaoMeiYouRen/caomei-ui/compare/v0.4.0...v0.5.0) (2026-09-30)

### ✨ 新功能

* **components:** 新增 CaomeiRichTextEditor 富文本编辑器封装 ([023e30c](https://github.com/CaoMeiYouRen/caomei-ui/commit/023e30c))
* **docs:** 画廊进组件侧栏、RichTextEditor 独立分组并修复卡片对齐 ([25f79fa](https://github.com/CaoMeiYouRen/caomei-ui/commit/25f79fa))
* **governance:** 新增 docs 取证命令 revision 钉定守卫 ([1c26cd3](https://github.com/CaoMeiYouRen/caomei-ui/commit/1c26cd3))
* **governance:** 新增浮层档位语义门禁 check:overlay-z-index ([17ff31f](https://github.com/CaoMeiYouRen/caomei-ui/commit/17ff31f))
* **governance:** 新增类名前缀拼写守卫 ([0378fd4](https://github.com/CaoMeiYouRen/caomei-ui/commit/0378fd4))
* **locale:** 新增 richTextEditor 文案命名空间 ([46b8f12](https://github.com/CaoMeiYouRen/caomei-ui/commit/46b8f12))
* **theme:** 新增极简具名预设 minimal（缺省即极简） ([50c1f0e](https://github.com/CaoMeiYouRen/caomei-ui/commit/50c1f0e))

### 🐛 Bug 修复

* **components:** 修正模态内浮层面板层级并补齐 z-index 覆盖钩子 ([79e4ef9](https://github.com/CaoMeiYouRen/caomei-ui/commit/79e4ef9))
* **docs:** 修正版本策略页版本口径并补两条弱守卫 ([bca8db8](https://github.com/CaoMeiYouRen/caomei-ui/commit/bca8db8))

# [0.4.0](https://github.com/CaoMeiYouRen/caomei-ui/compare/v0.3.0...v0.4.0) (2026-09-29)

### ✨ 新功能

* **button:** 新增 iconOnly prop 实现纯图标按钮形态 ([d182da0](https://github.com/CaoMeiYouRen/caomei-ui/commit/d182da0))
* **data-table:** 新增分页对齐 token ([b19f077](https://github.com/CaoMeiYouRen/caomei-ui/commit/b19f077))
* **docs:** 新增示例引用存在性守卫 ([cf19133](https://github.com/CaoMeiYouRen/caomei-ui/commit/cf19133))
* **docs:** 链接守卫拦截站点范围外链接 ([8b24074](https://github.com/CaoMeiYouRen/caomei-ui/commit/8b24074))
* **governance:** 指针守卫覆盖紧邻编号形态 ([d60a867](https://github.com/CaoMeiYouRen/caomei-ui/commit/d60a867))
* **governance:** 新增 Review Gate 落盘阻断守卫 ([ca7acea](https://github.com/CaoMeiYouRen/caomei-ui/commit/ca7acea))
* **governance:** 旧尺寸命名扩到样式选择器并加固声明解析 ([f8598d7](https://github.com/CaoMeiYouRen/caomei-ui/commit/f8598d7))
* M4 治理守卫精选交付 ([5f52ee4](https://github.com/CaoMeiYouRen/caomei-ui/commit/5f52ee4))
* **select:** 新增 #value 插槽自定义触发器显示 ([f3b6de1](https://github.com/CaoMeiYouRen/caomei-ui/commit/f3b6de1))

### 🐛 Bug 修复

* **calendar:** 根容器补显式 role 使可访问名合法 ([7a77bd5](https://github.com/CaoMeiYouRen/caomei-ui/commit/7a77bd5))
* **components:** 下拉触发器与 SelectGroup 的引用型属性收口 ([2e75e53](https://github.com/CaoMeiYouRen/caomei-ui/commit/2e75e53))
* **components:** 修复 caumei 选择器拼写致规则永不命中 ([dbfb7ca](https://github.com/CaoMeiYouRen/caomei-ui/commit/dbfb7ca))
* **components:** 修复多行输入高度固定致内容与滚动条溢出边框 ([658bca2](https://github.com/CaoMeiYouRen/caomei-ui/commit/658bca2))
* **components:** 多选字段关闭态不输出空 aria-controls 并持有面板 id ([f6f5341](https://github.com/CaoMeiYouRen/caomei-ui/commit/f6f5341))
* **components:** 触发器 disabled 透传与包装层归一化 ([b4d0d0d](https://github.com/CaoMeiYouRen/caomei-ui/commit/b4d0d0d))
* **docs:** 修复 Select #value 示例文件缺失与类型错误 ([f777d43](https://github.com/CaoMeiYouRen/caomei-ui/commit/f777d43))
* **docs:** 修复图标按钮示例 SFC 结构并补示例形态守卫 ([f31ee34](https://github.com/CaoMeiYouRen/caomei-ui/commit/f31ee34))
* **governance:** 修复 Review Gate 守卫对版本号提交的误拦截 ([e128aa6](https://github.com/CaoMeiYouRen/caomei-ui/commit/e128aa6))
* **governance:** 发布元数据豁免扩展至 CHANGELOG 生成制品 ([d07fd8c](https://github.com/CaoMeiYouRen/caomei-ui/commit/d07fd8c))
* **stepper:** 关联目标缺席时条件输出 aria-describedby 与 aria-labelledby ([f95b715](https://github.com/CaoMeiYouRen/caomei-ui/commit/f95b715))
* **style:** soft 变体底色调整为 8% 以达正文对比度 ([661b67d](https://github.com/CaoMeiYouRen/caomei-ui/commit/661b67d))
* **toast,switch:** 统一回退口径并对齐滑块前景契约 ([8fc5cda](https://github.com/CaoMeiYouRen/caomei-ui/commit/8fc5cda))
* **toast:** 中性强调描边回退色改 text-muted 以达图形对比度 ([728a03d](https://github.com/CaoMeiYouRen/caomei-ui/commit/728a03d))

### 📦 代码重构

* **styles:** 抽离字段外壳共享样式层并迁移 4 组件 ([0dc4116](https://github.com/CaoMeiYouRen/caomei-ui/commit/0dc4116))

# [0.3.0](https://github.com/CaoMeiYouRen/caomei-ui/compare/v0.2.0...v0.3.0) (2026-09-24)

### ✨ 新功能

* **data-table:** 支持可折叠分组 ([b18fe85](https://github.com/CaoMeiYouRen/caomei-ui/commit/b18fe85))
* **data-table:** 支持多列排序与降序优先 ([22fc0aa](https://github.com/CaoMeiYouRen/caomei-ui/commit/22fc0aa))
* **data-table:** 支持行展开 ([d3749e0](https://github.com/CaoMeiYouRen/caomei-ui/commit/d3749e0))
* **data-table:** 新增行分组能力 ([24eaa16](https://github.com/CaoMeiYouRen/caomei-ui/commit/24eaa16))
* **docs:** 新增文档站双花括号插值机检守卫 ([3fd2f36](https://github.com/CaoMeiYouRen/caomei-ui/commit/3fd2f36))
* **docs:** 新增登记表驱动的组件画廊页 ([e801d64](https://github.com/CaoMeiYouRen/caomei-ui/commit/e801d64))
* **docs:** 新增站点版本信息与兼容策略 ([5643447](https://github.com/CaoMeiYouRen/caomei-ui/commit/5643447))
* **docs:** 新增站点版本单一来源守卫 ([d486747](https://github.com/CaoMeiYouRen/caomei-ui/commit/d486747))
* **docs:** 新增组件画廊登记表对账守卫 ([899eaf4](https://github.com/CaoMeiYouRen/caomei-ui/commit/899eaf4))
* **tags-input:** 新增 TagsInput 标签输入组件 ([fdbfa1f](https://github.com/CaoMeiYouRen/caomei-ui/commit/fdbfa1f))

### 🐛 Bug 修复

* **docs:** 修复导航栏 768–959px 横向溢出并更正历史归因 ([3213a01](https://github.com/CaoMeiYouRen/caomei-ui/commit/3213a01))

# [0.2.0](https://github.com/CaoMeiYouRen/caomei-ui/compare/v0.1.0...v0.2.0) (2026-09-22)

### ✨ 新功能

* **components:** M3 组件能力增强 ([38398b3](https://github.com/CaoMeiYouRen/caomei-ui/commit/38398b3))
* **docs:** 把 nav 与 sidebar 链接纳入链接校验覆盖面 ([193d01d](https://github.com/CaoMeiYouRen/caomei-ui/commit/193d01d))
* **docs:** 新增英文文档 parity 与结构新鲜度守卫 ([7051006](https://github.com/CaoMeiYouRen/caomei-ui/commit/7051006))
* **docs:** 新增锚点与侧栏分区不变式守卫 ([158a1ea](https://github.com/CaoMeiYouRen/caomei-ui/commit/158a1ea))
* **governance:** M4 质量门与文档守卫 ([0591cad](https://github.com/CaoMeiYouRen/caomei-ui/commit/0591cad))
* **governance:** 新增同规则重复声明守卫并清理死声明残留 ([6b2ac42](https://github.com/CaoMeiYouRen/caomei-ui/commit/6b2ac42))
* **governance:** 新增尺寸档位选择器归一守卫 ([e96903e](https://github.com/CaoMeiYouRen/caomei-ui/commit/e96903e))
* **governance:** 新增治理索引与历史规划指针守卫 ([3173e2e](https://github.com/CaoMeiYouRen/caomei-ui/commit/3173e2e))
* **governance:** 新增蒸馏计数对账守卫并接入门禁 ([02b29fd](https://github.com/CaoMeiYouRen/caomei-ui/commit/02b29fd))
* **governance:** 新增规划编号守卫拦截注释与测试名编号 ([e95b547](https://github.com/CaoMeiYouRen/caomei-ui/commit/e95b547))
* **governance:** 新增计算样式取证装置并接入周级回归 ([7575375](https://github.com/CaoMeiYouRen/caomei-ui/commit/7575375))
* **styles:** 改用逐模块产物与 CSS 注入并调整样式入口 ([a869b8f](https://github.com/CaoMeiYouRen/caomei-ui/commit/a869b8f))

### 🐛 Bug 修复

* **docs:** 修正 11 处 VitePress 断锚并补 §11 登记缺口 ([9167eaf](https://github.com/CaoMeiYouRen/caomei-ui/commit/9167eaf))
* **docs:** 修正文档完整性守卫的阶段归档误报 ([b88d6e3](https://github.com/CaoMeiYouRen/caomei-ui/commit/b88d6e3))

### 📦 代码重构

* **components:** 尺寸档位块归一到 :where() 并改由基类回退消费 ([046c53e](https://github.com/CaoMeiYouRen/caomei-ui/commit/046c53e))
* **components:** 触发器收敛为本库包装组件并启用 unstyled ([72fa5aa](https://github.com/CaoMeiYouRen/caomei-ui/commit/72fa5aa))
* **styles:** 归一化档位与变体声明并 token 化层级 ([ad0eae7](https://github.com/CaoMeiYouRen/caomei-ui/commit/ad0eae7))

### 💥 BREAKING CHANGES

* **styles:** 移除 caomei-ui/styles.css 子路径导出，改用 caomei-ui/theme.css
（基础层）。产物不再提供单体全量样式，组件样式随模块自带；基础层需显式引入或
由 resolver / Nuxt 模块注入。产物以打包器消费为前提，裸 Node ESM 不能直接导入。

# [0.1.0](https://github.com/CaoMeiYouRen/caomei-ui/compare/6b64969...v0.1.0) (2026-09-19)

### ✨ 新功能

* **accordion:** 新增折叠面板组件 ([d2f28bf](https://github.com/CaoMeiYouRen/caomei-ui/commit/d2f28bf))
* **auto-complete:** 新增自动补全组件 ([b71c1d5](https://github.com/CaoMeiYouRen/caomei-ui/commit/b71c1d5))
* **avatar:** 新增头像组件 ([9480c54](https://github.com/CaoMeiYouRen/caomei-ui/commit/9480c54))
* **badge:** 实现徽标组件 ([a4d8946](https://github.com/CaoMeiYouRen/caomei-ui/commit/a4d8946))
* **button-group:** 新增按钮组组件 ([440e152](https://github.com/CaoMeiYouRen/caomei-ui/commit/440e152))
* **button:** 实现 Tier 0 Button 组件 ([8b7c1d1](https://github.com/CaoMeiYouRen/caomei-ui/commit/8b7c1d1))
* **button:** 新增语义色调、胶囊圆角与图标位置 ([5f01b79](https://github.com/CaoMeiYouRen/caomei-ui/commit/5f01b79))
* **button:** 补 badge 角标 ([b13a465](https://github.com/CaoMeiYouRen/caomei-ui/commit/b13a465))
* **calendar:** 新增 CaomeiCalendar 日历组件 ([0fc539f](https://github.com/CaoMeiYouRen/caomei-ui/commit/0fc539f))
* **card:** 新增卡片组件 ([b5e61d3](https://github.com/CaoMeiYouRen/caomei-ui/commit/b5e61d3))
* **checkbox-group:** 新增复选框组容器 ([55e6897](https://github.com/CaoMeiYouRen/caomei-ui/commit/55e6897))
* **checkbox:** 支持数组模型的分组语义 ([32639cf](https://github.com/CaoMeiYouRen/caomei-ui/commit/32639cf))
* **checkbox:** 新增复选框组件 ([c189d6e](https://github.com/CaoMeiYouRen/caomei-ui/commit/c189d6e))
* **color-picker:** 新增颜色选择器组件 ([07c71fa](https://github.com/CaoMeiYouRen/caomei-ui/commit/07c71fa))
* **confirm-dialog:** 支持 icon 并按 tone 回退默认图标 ([f334d86](https://github.com/CaoMeiYouRen/caomei-ui/commit/f334d86))
* **confirm-dialog:** 新增确认对话框组件 ([0a23462](https://github.com/CaoMeiYouRen/caomei-ui/commit/0a23462))
* **confirm:** 新增 useConfirm 确认对话框服务 ([bcbd326](https://github.com/CaoMeiYouRen/caomei-ui/commit/bcbd326))
* **data-table:** 支持冻结列 ([b4bcf65](https://github.com/CaoMeiYouRen/caomei-ui/commit/b4bcf65))
* **data-table:** 支持分页与 Lazy 分页集成 ([644a7a5](https://github.com/CaoMeiYouRen/caomei-ui/commit/644a7a5))
* **data-table:** 支持列能力、排序与加载态 ([5c9d2ed](https://github.com/CaoMeiYouRen/caomei-ui/commit/5c9d2ed))
* **data-table:** 支持按列 key 命名的单元格与表头插槽 ([ef6dd48](https://github.com/CaoMeiYouRen/caomei-ui/commit/ef6dd48))
* **data-table:** 支持行选择 ([a520c5a](https://github.com/CaoMeiYouRen/caomei-ui/commit/a520c5a))
* **data-table:** 新增表格组件与列定义 ([88169df](https://github.com/CaoMeiYouRen/caomei-ui/commit/88169df))
* **data-table:** 透出每页条数选择 ([d6826a9](https://github.com/CaoMeiYouRen/caomei-ui/commit/d6826a9))
* **data-view:** 新增数据视图组件 ([4af9168](https://github.com/CaoMeiYouRen/caomei-ui/commit/4af9168))
* **date-picker:** 支持面板内时间选择 ([e0876e4](https://github.com/CaoMeiYouRen/caomei-ui/commit/e0876e4))
* **date-picker:** 新增 CaomeiDatePicker 日期选择器 ([a514ce6](https://github.com/CaoMeiYouRen/caomei-ui/commit/a514ce6))
* **dialog:** 支持 showHeader、title 可选化、hide 与 breakpoints ([daf09ce](https://github.com/CaoMeiYouRen/caomei-ui/commit/daf09ce))
* **dialog:** 补全对话框组件 ([44ddf1c](https://github.com/CaoMeiYouRen/caomei-ui/commit/44ddf1c))
* **divider:** 新增分隔线组件 ([8496d4a](https://github.com/CaoMeiYouRen/caomei-ui/commit/8496d4a))
* **docs-site:** 演示区 opt-in 恢复入场退出动画 ([0c59f16](https://github.com/CaoMeiYouRen/caomei-ui/commit/0c59f16))
* **docs:** 接入 demo 渲染与 API 自动生成并新增 Button 样板页 ([428901e](https://github.com/CaoMeiYouRen/caomei-ui/commit/428901e))
* **docs:** 组件 API 元数据开发期热更新 ([d4da879](https://github.com/CaoMeiYouRen/caomei-ui/commit/d4da879))
* **drawer:** 新增四向侧滑抽屉组件 ([4e3922f](https://github.com/CaoMeiYouRen/caomei-ui/commit/4e3922f))
* **dropdown-menu:** 支持 model 项模型与 Trigger 外观豁免 ([b3b9b1a](https://github.com/CaoMeiYouRen/caomei-ui/commit/b3b9b1a))
* **dropdown-menu:** 新增下拉菜单组件骨架 ([9317f81](https://github.com/CaoMeiYouRen/caomei-ui/commit/9317f81))
* **dropdown-menu:** 新增条目、分组、勾选与单选部件 ([26199b3](https://github.com/CaoMeiYouRen/caomei-ui/commit/26199b3))
* **file-upload:** 支持上传模式、大小上限与自定义上传 ([9714107](https://github.com/CaoMeiYouRen/caomei-ui/commit/9714107))
* **file-upload:** 新增文件上传组件 ([ab706d4](https://github.com/CaoMeiYouRen/caomei-ui/commit/ab706d4))
* **form:** 新增输入框组合与浮动标签组件 ([4b4f91c](https://github.com/CaoMeiYouRen/caomei-ui/commit/4b4f91c))
* **governance:** 新增审计协议单点声明守卫 ([43b7b53](https://github.com/CaoMeiYouRen/caomei-ui/commit/43b7b53))
* **governance:** 新增文档完整性机检守卫并接入 docs:check ([304370a](https://github.com/CaoMeiYouRen/caomei-ui/commit/304370a))
* **i18n:** 新增 CaomeiConfigProvider 与 useLocale 注入机制 ([afcd8f4](https://github.com/CaoMeiYouRen/caomei-ui/commit/afcd8f4))
* **image:** 新增 preview 点击放大与遮罩 ([62672dd](https://github.com/CaoMeiYouRen/caomei-ui/commit/62672dd))
* **image:** 新增图片组件 ([305082f](https://github.com/CaoMeiYouRen/caomei-ui/commit/305082f))
* **input-number:** 实现数字输入框组件 ([ff887f2](https://github.com/CaoMeiYouRen/caomei-ui/commit/ff887f2))
* **input-number:** 支持分组与小数位配置 ([3ba2e76](https://github.com/CaoMeiYouRen/caomei-ui/commit/3ba2e76))
* **input:** 新增 Tier 0 输入框组件 CaomeiInput 与文档示例 ([dfdcf5b](https://github.com/CaoMeiYouRen/caomei-ui/commit/dfdcf5b))
* **locale:** 新增日文内建文案 ([8f230e7](https://github.com/CaoMeiYouRen/caomei-ui/commit/8f230e7))
* **locale:** 新增繁体中文内建文案 ([bd34117](https://github.com/CaoMeiYouRen/caomei-ui/commit/bd34117))
* **locale:** 新增韩文内建文案 ([e2bd99b](https://github.com/CaoMeiYouRen/caomei-ui/commit/e2bd99b))
* **locale:** 注册五语内建文案并补键集合守卫 ([e2ef930](https://github.com/CaoMeiYouRen/caomei-ui/commit/e2ef930))
* **locale:** 补 checkbox.selectAll 内建文案 ([38860b8](https://github.com/CaoMeiYouRen/caomei-ui/commit/38860b8))
* **locale:** 补 multiSelect.clear 与 pagination.rowsPerPage 内建文案 ([29044c1](https://github.com/CaoMeiYouRen/caomei-ui/commit/29044c1))
* **message:** 支持 simple 变体与 size 尺寸 ([2d6daca](https://github.com/CaoMeiYouRen/caomei-ui/commit/2d6daca))
* **message:** 新增提示条组件 ([4121ee4](https://github.com/CaoMeiYouRen/caomei-ui/commit/4121ee4))
* **multi-select:** 支持对象选项字段映射与非字符串值 ([df6fdcc](https://github.com/CaoMeiYouRen/caomei-ui/commit/df6fdcc))
* **multi-select:** 新增多选选择器组件 ([5490b34](https://github.com/CaoMeiYouRen/caomei-ui/commit/5490b34))
* **multi-select:** 补 #option 插槽与 showClear ([45fa047](https://github.com/CaoMeiYouRen/caomei-ui/commit/45fa047))
* **nuxt:** 实现 caomei-ui/nuxt 模块真实集成 ([1a00524](https://github.com/CaoMeiYouRen/caomei-ui/commit/1a00524))
* **nuxt:** 新增 primary-foreground 语义别名 ([edc996c](https://github.com/CaoMeiYouRen/caomei-ui/commit/edc996c))
* **nuxt:** 新增最小 Nuxt 消费冒烟 fixture 与校验脚本 ([f9201b8](https://github.com/CaoMeiYouRen/caomei-ui/commit/f9201b8))
* **paginator:** 新增分页组件 ([803390f](https://github.com/CaoMeiYouRen/caomei-ui/commit/803390f))
* **paginator:** 补每页条数选择 ([f14d49b](https://github.com/CaoMeiYouRen/caomei-ui/commit/f14d49b))
* **password:** 支持 feedback 强度反馈 ([f9a7336](https://github.com/CaoMeiYouRen/caomei-ui/commit/f9a7336))
* **password:** 新增密码输入框组件 ([07a6de8](https://github.com/CaoMeiYouRen/caomei-ui/commit/07a6de8))
* **popover:** Trigger 增加 unstyled 外观豁免 ([c66e398](https://github.com/CaoMeiYouRen/caomei-ui/commit/c66e398))
* **popover:** 新增浮层组件 ([efad9e6](https://github.com/CaoMeiYouRen/caomei-ui/commit/efad9e6))
* **progress-bar:** 新增进度条组件 ([f44b938](https://github.com/CaoMeiYouRen/caomei-ui/commit/f44b938))
* **progress-spinner:** 支持 strokeWidth 并白名单校验 ([2b6cab0](https://github.com/CaoMeiYouRen/caomei-ui/commit/2b6cab0))
* **progress-spinner:** 新增加载指示组件 ([adb6d76](https://github.com/CaoMeiYouRen/caomei-ui/commit/adb6d76))
* **radio-group:** 新增单选组组件 ([ce25973](https://github.com/CaoMeiYouRen/caomei-ui/commit/ce25973))
* **select-button:** 支持对象选项字段映射与非字符串值 ([2e03aa5](https://github.com/CaoMeiYouRen/caomei-ui/commit/2e03aa5))
* **select-button:** 新增分段选择组件 ([5ef3cac](https://github.com/CaoMeiYouRen/caomei-ui/commit/5ef3cac))
* **select:** 实现选择器组件 ([b229130](https://github.com/CaoMeiYouRen/caomei-ui/commit/b229130))
* **select:** 支持 showClear 清空与 #option 自定义选项 ([d2d01ce](https://github.com/CaoMeiYouRen/caomei-ui/commit/d2d01ce))
* **select:** 支持对象选项字段映射与非字符串值 ([dbd6418](https://github.com/CaoMeiYouRen/caomei-ui/commit/dbd6418))
* **session:** 引入 .session 任务态与 wisdom 蒸馏脚本 ([652a401](https://github.com/CaoMeiYouRen/caomei-ui/commit/652a401))
* **skeleton:** 新增骨架屏组件 ([fbd9a97](https://github.com/CaoMeiYouRen/caomei-ui/commit/fbd9a97))
* **slider:** 新增滑块组件 ([e22f817](https://github.com/CaoMeiYouRen/caomei-ui/commit/e22f817))
* **split-button:** 新增分裂按钮组件 ([9bc70f4](https://github.com/CaoMeiYouRen/caomei-ui/commit/9bc70f4))
* **stepper:** 新增步骤条组件 ([3be1edf](https://github.com/CaoMeiYouRen/caomei-ui/commit/3be1edf))
* **styles:** 为 InputNumber 与 Select 增加可覆盖的默认最大宽度 ([8a549c3](https://github.com/CaoMeiYouRen/caomei-ui/commit/8a549c3))
* **switch:** 补 change 事件 ([d3ddf84](https://github.com/CaoMeiYouRen/caomei-ui/commit/d3ddf84))
* **switch:** 补齐开关组件封装、文档与测试 ([8a23d1e](https://github.com/CaoMeiYouRen/caomei-ui/commit/8a23d1e))
* **tabs:** 新增选项卡组件 ([a7d24e4](https://github.com/CaoMeiYouRen/caomei-ui/commit/a7d24e4))
* **tag:** 实现标签组件 ([35bab11](https://github.com/CaoMeiYouRen/caomei-ui/commit/35bab11))
* **tag:** 支持 rounded 胶囊形态 ([e8aa2d8](https://github.com/CaoMeiYouRen/caomei-ui/commit/e8aa2d8))
* **textarea:** 支持 autoResize 自动增高 ([0ef6178](https://github.com/CaoMeiYouRen/caomei-ui/commit/0ef6178))
* **textarea:** 新增 Tier 0 多行输入组件 CaomeiTextarea 与文档示例 ([864da55](https://github.com/CaoMeiYouRen/caomei-ui/commit/864da55))
* **theme:** 落地 caomei / momei 品牌预设与暗色机制 ([59fcee5](https://github.com/CaoMeiYouRen/caomei-ui/commit/59fcee5))
* **theme:** 默认主色改蓝并将实底前景统一到 on-solid ([d4e4725](https://github.com/CaoMeiYouRen/caomei-ui/commit/d4e4725))
* **toast:** 新增轻提示组件与 useToast 服务 ([9accc00](https://github.com/CaoMeiYouRen/caomei-ui/commit/9accc00))
* **toggle-button:** 新增开关按钮组件 ([c006414](https://github.com/CaoMeiYouRen/caomei-ui/commit/c006414))
* **toggle-button:** 补 onLabel / offLabel 两态文案 ([ee989c3](https://github.com/CaoMeiYouRen/caomei-ui/commit/ee989c3))
* **tokens:** 补充 ComponentTone 与语义色、实底色 token ([963e393](https://github.com/CaoMeiYouRen/caomei-ui/commit/963e393))
* **toolbar:** 支持 start / center / end 三分区插槽 ([ba1de50](https://github.com/CaoMeiYouRen/caomei-ui/commit/ba1de50))
* **toolbar:** 新增工具条组件 ([81e6ccc](https://github.com/CaoMeiYouRen/caomei-ui/commit/81e6ccc))
* 补齐组件库骨架并收敛开发环境 ([6b64969](https://github.com/CaoMeiYouRen/caomei-ui/commit/6b64969))

### 🐛 Bug 修复

* **badge:** 单字符徽标按尺寸渲染为正圆 ([ca4be37](https://github.com/CaoMeiYouRen/caomei-ui/commit/ca4be37))
* **button:** 纯图标按钮不再渲染空内容容器 ([329a342](https://github.com/CaoMeiYouRen/caomei-ui/commit/329a342))
* **checkbox, radio-group:** 修正尺寸档位字号被基类覆盖 ([f260d32](https://github.com/CaoMeiYouRen/caomei-ui/commit/f260d32))
* **color-picker:** 修复可访问名本地化、取值同源与色板选中态 ([1982d6c](https://github.com/CaoMeiYouRen/caomei-ui/commit/1982d6c))
* **components:** 收敛日历面板的可用空间上限 ([b9036c6](https://github.com/CaoMeiYouRen/caomei-ui/commit/b9036c6))
* **components:** 收敛横向布局与定宽面板的窄屏表现 ([9b2de72](https://github.com/CaoMeiYouRen/caomei-ui/commit/9b2de72))
* **components:** 收敛浮层面板窄屏宽度 ([bc0d167](https://github.com/CaoMeiYouRen/caomei-ui/commit/bc0d167))
* **data-table:** 消除选中行导致的 1px 行高抖动 ([46e20b5](https://github.com/CaoMeiYouRen/caomei-ui/commit/46e20b5))
* **date-picker:** 为触发按钮补默认宽度上限 ([45765eb](https://github.com/CaoMeiYouRen/caomei-ui/commit/45765eb))
* **dialog:** 修正媒体查询范围记法 ([8f3ae31](https://github.com/CaoMeiYouRen/caomei-ui/commit/8f3ae31))
* **docs:** Image 错误态示例改用不可解码 data URI ([5713775](https://github.com/CaoMeiYouRen/caomei-ui/commit/5713775))
* **docs:** 修复 M2 验证记录中指向仓库外的死链 ([c4fb0ad](https://github.com/CaoMeiYouRen/caomei-ui/commit/c4fb0ad))
* **docs:** 修复 reduced-motion 下加载指示演示静止 ([9ec3b41](https://github.com/CaoMeiYouRen/caomei-ui/commit/9ec3b41))
* **docs:** 文档站按页面语言注入组件内建文案 ([b865ec5](https://github.com/CaoMeiYouRen/caomei-ui/commit/b865ec5))
* **docs:** 语言切换回切对应翻译页而非固定回首页 ([d525155](https://github.com/CaoMeiYouRen/caomei-ui/commit/d525155))
* **input-group:** 修复 Select 成员在组合中的圆角与宽度失配 ([b681a4a](https://github.com/CaoMeiYouRen/caomei-ui/commit/b681a4a))
* **input-number:** 收窄 precision 取值域并修复取整溢出 ([06b31db](https://github.com/CaoMeiYouRen/caomei-ui/commit/06b31db))
* **input:** 修正 invalid 聚焦边框被 primary 覆盖 ([a1d46ac](https://github.com/CaoMeiYouRen/caomei-ui/commit/a1d46ac))
* **lint:** 忽略 VitePress 构建中间产物 ([521d52f](https://github.com/CaoMeiYouRen/caomei-ui/commit/521d52f))
* **paginator:** 修正 hover 选择器写法以通过 stylelint ([98d16bc](https://github.com/CaoMeiYouRen/caomei-ui/commit/98d16bc))
* **select:** 展开时不锁定页面滚动 ([a1183e5](https://github.com/CaoMeiYouRen/caomei-ui/commit/a1183e5))
* **toggle-button:** 修正尺寸档位内边距被宿主样式覆盖 ([31d626f](https://github.com/CaoMeiYouRen/caomei-ui/commit/31d626f))

### 📦 代码重构

* **checkbox:** label 统一为可访问名，可见文本改用 text ([4dd9714](https://github.com/CaoMeiYouRen/caomei-ui/commit/4dd9714))
* **components:** 抽取 useFocusControl 统一聚焦控制 ([ab9be57](https://github.com/CaoMeiYouRen/caomei-ui/commit/ab9be57))
* **components:** 抽取 useLabelAttrs 统一标签属性转发 ([69ae005](https://github.com/CaoMeiYouRen/caomei-ui/commit/69ae005))
* **components:** 抽取表单控件公共 props 契约 ([a7f9230](https://github.com/CaoMeiYouRen/caomei-ui/commit/a7f9230))
* **components:** 收敛标签属性转发到 useLabelAttrs 基座形态 ([c96966d](https://github.com/CaoMeiYouRen/caomei-ui/commit/c96966d))
* **components:** 收敛模板级 aria-label 转发契约 ([409c8ce](https://github.com/CaoMeiYouRen/caomei-ui/commit/409c8ce))
* **components:** 统一全库 label 优先级契约 ([18c45be](https://github.com/CaoMeiYouRen/caomei-ui/commit/18c45be))
* **components:** 统一根可访问控件的 label 优先级 ([b7d9613](https://github.com/CaoMeiYouRen/caomei-ui/commit/b7d9613))
* **components:** 表单控件公共 props 契约第二批 ([69cfece](https://github.com/CaoMeiYouRen/caomei-ui/commit/69cfece))
* **components:** 迁移其余组件的标签属性转发 ([b1ba958](https://github.com/CaoMeiYouRen/caomei-ui/commit/b1ba958))
* **i18n:** 反馈浮层类组件消费注入 locale（批次二） ([f11312e](https://github.com/CaoMeiYouRen/caomei-ui/commit/f11312e))
* **i18n:** 数据展示类组件消费注入 locale（批次三） ([0a6bc61](https://github.com/CaoMeiYouRen/caomei-ui/commit/0a6bc61))
* **i18n:** 表单类组件消费注入 locale（批次一） ([e70bb77](https://github.com/CaoMeiYouRen/caomei-ui/commit/e70bb77))
* **input-number:** 迁移为封装 Reka UI NumberField ([c5238db](https://github.com/CaoMeiYouRen/caomei-ui/commit/c5238db))
* **input:** 抽取 useAttrForwarding 共享 attrs 透传 ([0afd6e5](https://github.com/CaoMeiYouRen/caomei-ui/commit/0afd6e5))
* **styles:** 归并禁用态 0.5 档至语义 token ([5e1caf2](https://github.com/CaoMeiYouRen/caomei-ui/commit/5e1caf2))
* **styles:** 收敛禁用态不透明度至语义 token ([89f9f6c](https://github.com/CaoMeiYouRen/caomei-ui/commit/89f9f6c))
* **styles:** 迁移阴影与遮罩至 token 并收紧预算 ([c51eef8](https://github.com/CaoMeiYouRen/caomei-ui/commit/c51eef8))

### 💥 BREAKING CHANGES

* **checkbox:** Checkbox 的 label 由可见标签文本改为可访问名，可见标签请改用 text。组件尚未发布，无下游影响。
