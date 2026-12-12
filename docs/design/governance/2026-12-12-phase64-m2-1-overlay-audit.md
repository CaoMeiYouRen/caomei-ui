# Phase 64 M2-1：浮层审计与层级契约

- **时间**：2026-12-12
- **条目**：Phase 64 M2-1
- **性质**：全量浮层审计 + 层级契约；不改组件源码
- **输入**：Phase 64 登记批次 §2；`src/_shared/modal-z-index.ts`；39 个引用 `--caomei-z-*` 的文件

## 1. 审计范围

| 分类 | 组件 / 文件 | 当前层级来源 |
| :--- | :--- | :--- |
| 模态 | Dialog / Drawer / ConfirmDialog | `--caomei-z-overlay`（1000）/ `--caomei-z-modal`（1001）；显式 `zIndex` 经 `resolveModalZIndexStyles` |
| 锚定浮层 | Select / MultiSelect / AutoComplete / Combobox / DatePicker / TimePicker / ColorPicker / Cascader / TreeSelect（经 Popover）/ Popover / DropdownMenu / ContextMenu / Menubar / NavigationMenu / HoverCard / Tooltip / Tour / NotificationPanel | `--caomei-z-dropdown`（1050）/ `--caomei-z-tooltip`（1060）；Tour 用 `--caomei-z-toast`（1100） |
| 特殊层 | Toast / Image 预览 | `--caomei-z-toast`（1100）；Image 为 +1 |
| 局部层叠 | Sticky / BackTop / NavBar / Tabbar / DataTable 固定列 / Breadcrumb / ButtonGroup / Carousel / FloatLabel / InputGroup / Splitter / SwipeAction / Timeline / TimePicker 滚轮 / VirtualList / Watermark | `--caomei-z-sticky`（10）/ `--caomei-z-raise`（1）/ `--caomei-z-pinned*`；不参与全局浮层层级 |

> 39 个文件引用 z token；其中 20 个为局部层叠 / 装饰件，不纳入自动分层，只审计不修改。

## 2. 失效模式（复算）

| # | 场景 | 现状 | 后果 |
| :-: | :--- | :--- | :--- |
| F1 | 两个并列 Dialog 未传 `zIndex` | 内容同为 1001，遮罩同为 1000 | 层叠退化为 Portal DOM 顺序，后打开者可能落到先打开者下方 |
| F2 | Dialog 内再开 Dialog | 子层同为 1001；父层遮罩不压暗父内容 | 子对话框可能被父内容盖住；父层仍可交互 / 视觉未降级 |
| F3 | Dialog 内 Select / Dropdown | 面板固定 1050，高于模态 1001 | 单层可用；父模态显式 `zIndex > 1050` 时面板落到模态下方 |
| F4 | 父 Dialog 的 Dropdown 与子 Dialog | 父 Dropdown 1050 > 子内容 1001 | 父层浮层可能盖住子对话框（焦点陷阱之外的视觉 / 点击错层） |
| F5 | 多层模态后 Toast / Image | Toast 1100 / Image 1101 固定 | 层数超过约 5 层时可能被模态内容超过 |
| F6 | 嵌套抽屉 / 确认框 | 同 F1 / F2 | 体感「弹窗上再弹窗」层级不稳定 |

- 证据：`select.vue` 注释明确「面板必须高于模态内容，只能靠固定档位分胜负」；`modal-z-index.ts` 只处理显式 `zIndex`；各组件的浮层内容均为 Teleport 到 body，**无法通过 CSS 继承上下文**，必须由 JS 注入层级。

## 3. 契约

### 3.1 层级模型

| 量 | 公式 | 示例（无显式 zIndex） |
| :--- | :--- | :--- |
| 模态遮罩 | `1000 + (layer - 1) × 100` | layer 1 → 1000；layer 2 → 1100 |
| 模态内容 | 遮罩 + 1 | layer 1 → 1001；layer 2 → 1101 |
| 锚定浮层 dropdown | 所属模态内容 + 49 | layer 1 → 1050（与 token 一致） |
| 锚定浮层 tooltip | 所属模态内容 + 59 | layer 1 → 1060（与 token 一致） |
| 锚定浮层 tour | 所属模态内容 + 69 | layer 1 → 1070 |
| Toast | `max(1100, 1000 + 当前最高层 × 100)` | 无模态 1100；layer 1 → 1100；layer 2 → 1200 |
| Image 预览 | Toast + 1 | 1101 / 1201 |

- **嵌套模态**：子模态申请更大的 layer，其遮罩（如 1100）高于父内容（1001）与父锚定浮层（1050-1070），自动压暗父层并阻断父层交互。
- **锚定浮层**：通过 `provide` / `inject` 拿到所属模态上下文；无模态时返回 `undefined`，继续消费现有 token（1050 / 1060）。
- **显式 `zIndex`**：内容 = `zIndex`、遮罩 = `zIndex - 1`，锚定浮层从内容层派生；不申请自动层，保持使用方完全控制。
- **局部层叠**不纳入自动分层，避免 sticky / 表格固定列等被抬高。

### 3.2 生命周期

- 模态打开时申请层，关闭 / 卸载时释放；层号单调递增，不复用，避免快速开关导致层号倒退。
- 服务端不分配层（返回 0 层基础值），客户端在挂载 / 开合时分配；避免 SSR / hydration 的 z-index 不一致。
- 顶层浮层（Toast / Image）读取全局最高层，模态开合时响应式更新。

### 3.3 无障碍 / 交互

- 焦点陷阱、滚动锁、Esc 关闭、遮罩点击关闭沿用 Reka Dialog 语义，不新增分支。
- 子模态遮罩压暗父层后，父层不再可点；关闭子层恢复父层。
- 锚定浮层仍由各组件现有 focus / hover / keyboard 逻辑控制，只改 z-index。

### 3.4 兼容

- 显式 `zIndex` 行为不变；现有 `--caomei-z-*` token 保留为无模态 / 未接入组件的回退。
- 非浮层组件（Sticky / BackTop / DataTable 等）不改。
- 不新增运行时依赖。

## 4. 落点与批次

| 批次 | 范围 |
| :--- | :--- |
| M2-2 | `src/_shared/overlay-layer.ts` + 单测；Dialog / Drawer / ConfirmDialog 接入 |
| M2-3 | 表单类锚定浮层：Select / MultiSelect / AutoComplete / Combobox / DatePicker / TimePicker / ColorPicker / TreeSelect / Cascader |
| M2-4 | 导航 / 菜单 / 提示：Popover / DropdownMenu / ContextMenu / Menubar / NavigationMenu / HoverCard / Tooltip / Tour / NotificationPanel |
| M2-5 | Toast / Image 顶层口径 + 文档演示（嵌套 Dialog、Dialog 内 Select / Dropdown / Tooltip、Drawer 内 Dialog、Dialog 内 Confirm） |
| M2-6 | E2E 矩阵 / 层级契约测试 / 视觉基线 / 负向对照 |

## 5. 结论

**go**。不改公开 API（显式 `zIndex` 保留），只改变「未显式设置时的自动层叠」；单层模态默认仍是 1000 / 1001，锚定浮层单层仍为 1050 / 1060，与现状逐值一致。

## 6. 边界与风险

| 风险 | 处置 |
| :--- | :--- |
| 跨 20+ 组件接入 | 内核先行；按表单 / 导航两批接入；每批回归 |
| SSR 初始打开的嵌套模态 | 服务端不分配层，客户端挂载后分配；初始即开且嵌套的极端场景层号按挂载顺序，登记为已知边界 |
| 显式 `zIndex` 与自动层混用 | 显式优先且不申请自动层；文档写明 |
| 锚定浮层在 Portal 中拿不到上下文 | 使用组件逻辑树 `provide` / `inject`（非 DOM），已用单测覆盖 |
| 局部层叠被误抬 | 审计表明确排除；不改这些组件 |
