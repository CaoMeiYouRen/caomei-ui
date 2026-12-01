# 移动端手势组件方向与 caomei-todo 需求调研（2026-12-01）

> 触发：用户 2026-12-01 指令「继续进行移动端组件增强，尽可能覆盖 caomei-todo 可能要用到的组件；参考微软 To Do；先调研和规划」，随后改判「`SwipeAction` 需要进库；接下来移动端优化的方向就是手势组件支持增强，下拉刷新、上拉加载、左右拖拽切换等都要考虑；之前的组件则考虑在移动端的适配，是否能够正常工作」。
> 性质：**调研记录（零实现）**。用于收敛手势组件候选与批次编排；不登记阶段、不分配编号。

## 1. 输入与边界

- **用户诉求（原话要点）**：① 左右滑动操作的组件，滑动收藏或删除，功能可自定义；② 可拖拽排序的列表组件；③ 任务列表可勾选；④ 参考微软 To Do；⑤ 若判断某功能不应由组件实现，可暂不实现；⑥ **2026-12-01 改判：`SwipeAction` 进库，移动端方向 = 手势组件支持增强（下拉刷新 / 上拉加载 / 左右拖拽切换等）**；⑦ 存量组件的重点是「移动端能否正常工作」的适配。
- **caomei-todo 需求面**：已取得立项文件 6 份（`00-charter.md` v2.2 / `01-requirements.md` v1.2 / `02-architecture.md` v1.2 / `03-decisions.md` v1.2 / `04-roadmap.md` v1.2 / `05-migration-microsoft-todo.md` v1.0，均 2026-11-19；由用户 2026-12-01 提供）。本轮按需求文档逐条对齐组件覆盖，见 §4.1。
- **参考形态边界**：微软 To Do 的交互为公开产品观察，**未逐项核对官方帮助文档**；下文标「参考形态」的条目只用于说明形态，不作为实测或契约依据。
- **规范改判**：[响应式设计 §1](../../design/responsive.md) 的「触摸手势非目标」已按用户 2026-12-01 裁定移除；[Backlog](../../plan/backlog.md) §1.5 登记手势组件批次候选，§3 只保留未改判的手势件。

## 2. 参考形态（微软 To Do 移动端，公开产品观察）

- 任务行**右滑** → 标记完成；**左滑** → 排程 / 删除（方向与动作可配置）。参考形态。
- **长按拖拽**调整任务顺序。参考形态。
- 行内**圆形勾选**标记完成；完成后移入「已完成」分组。参考形态。
- 列表分组（我的一天 / 重要 / 已计划 / 任务）+ **底部 Tabbar** + 新建入口。参考形态。

## 3. 库内能力盘点（2026-12-01）

| 能力 | 库内现状（取证位置） | 结论 |
| :--- | :--- | :--- |
| 列表容器 | `Cell` / `CellGroup`（`src/components/cell/`）/ `DataView`（`src/components/data-view/`）/ `Tree`（`src/components/tree/`）/ `TreeVirtualizer`（`src/components/tree-virtualizer/`） | 已具备，任务行可基于 `Cell` 组合 |
| 勾选 | `Checkbox` / `CheckboxGroup`（`src/components/checkbox/` / `checkbox-group/`） | 已具备 |
| 行内操作 | `DropdownMenu` / `Button` / `Popover`（`src/components/dropdown-menu/` 等） | 无统一「任务操作」模式 |
| 滑动操作 | `src/components/toast/types.ts:46-56` 的 `disableSwipe` / `swipeDirection` / `swipeThreshold`（Reka Toast 关闭手势） | **不可复用**；无通用 `SwipeAction` |
| 拖拽排序 | `src/components/data-table/types.ts`（仅列排序与行选择）；`src/components/tree-virtualizer/` 无拖拽 | 无 |
| 手势拖拽（现成） | `Carousel` 使用 `embla-carousel-vue`（`src/components/carousel/`，仅轮播语义） | 不可直接复用为通用手势层 |
| 底部导航 | `src/components/tabbar/` | 已具备 |
| 新建入口 | 无 FAB（`docs/plan/backlog.md` §3 已判「不纳入」） | 不新建；业务方用 `Button` 组合 |
| 空态 | `src/components/empty/` | 已具备 |
| 详情 / 编辑 | `src/components/drawer/` / `dialog/` / `editable/` / `date-picker/` / `time-picker/` | 已具备 |
| 手势规范 | `docs/design/responsive.md` §1（2026-12-01 改判后不再列入非目标） | 手势组件按 Backlog 候选逐项评估 |
| 移动端其他能力（图片查看 / 签名 / 索引栏 / 悬浮气泡 / 公告栏 / 搜索栏 / 数字键盘 / 栅格 / 列表） | 库内无独立组件；`Grid` 由 `Row` / `Col` 承载（`src/components/row/`、`col/`），`List` 由 `Cell` / `CellGroup` 组合 | 需逐项重新评估 |

## 4. 缺口判定

| 候选 | 用户诉求 | 库内现状（取证位置） | 判定 | 理由 |
| :--- | :--- | :--- | :--- | :--- |
| `SwipeAction`（滑动操作容器） | 左右滑动收藏 / 删除，动作可自定义 | 无；仅 Toast 内部（`src/components/toast/types.ts:46-56`） | **进库（2026-12-01 用户裁定）** | 容器 + 左右动作插槽；无新依赖；必须保留可见按钮兜底 |
| `PullRefresh`（下拉刷新） | 用户点名考虑 | 无 | **进库候选（本阶段编排）** | 滚动容器 + 阈值 + loading 状态；需处理页面滚动边界与 `overscroll-behavior` |
| `InfiniteScroll` / `LoadMore`（上拉加载） | 用户点名考虑 | 无通用件（`DataTable` 仅 `lazy` 分页） | **进库候选（本阶段编排）** | `IntersectionObserver` 哨兵 + 状态机；与虚拟列表的关系需在文档说明 |
| `SwipeNavigate`（左右拖拽切换） | 用户点名考虑 | `Carousel` 有 embla 拖拽（仅轮播语义） | **先评估（契约未定）** | 可基于 Carousel 或独立手势；与 `Tabs` 集成方式需先定契约 |
| `DragSort`（拖拽排序） | 任务排序 | 无（`src/components/data-table/` 仅列排序） | **先评估（D8）** | 成本高：触屏长按、自动滚动、跨容器、键盘替代；需拖拽内核 |
| 勾选任务行 | 任务勾选 | `Checkbox` + `Cell`（`src/components/checkbox/` / `cell/`） | **不做**（D9：业务方实现） | 语义组合已有；用户裁定不写示例、不新建组件 |
| FAB 新建入口 | 参考形态 | 无（`docs/plan/backlog.md` §3 不纳入） | **不做** | 固定定位 `Button` 由业务方组合 |
| 任务详情 / 分组 | 参考形态 | `Drawer` / `Dialog` / `Editable`；`CellGroup` / `Accordion` | **不做** | 组合示例即可，业务方实现 |
| `PinchZoom`（图片捏合预览） | 重新评估 | 无（`Image` 仅展示） | **重新评估** | 双指缩放 / 拖动 / 双击复位；需缩放按钮与键盘兜底；可先评估第三方查看器 |
| `Signature`（签名） | 重新评估 | 无 | **重新评估** | Canvas 绘制 + 触摸轨迹 + 导出；成本中 |
| `IndexBar`（索引栏） | 重新评估 | 无（`Anchor` 为页面锚点） | **重新评估** | 分组列表 + 右侧索引 + 滚动定位；与 `Anchor` 语义不同 |
| `FloatingBubble`（悬浮气泡） | 重新评估 | 无 | **重新评估** | 固定定位 + 拖拽 + 边界吸附；与 FAB 区分 |
| `NoticeBar` / `SearchBar` | 重新评估 | 部分：`NavBar` / `Empty` 可组合 | **重新评估（组合件优先）** | 先评估组合示例是否足够 |
| `NumberKeyboard` / `Grid` / `List` | 重新评估 | 部分：`Row`·`Col` 栅格、`Cell`·`CellGroup` 列表 | **重新评估（组合件优先）** | 评估独立组件或配方 |

- **覆盖声明**：§3 能力盘点 = **12 行**（列表容器 / 勾选 / 行内操作 / 滑动操作 / 拖拽排序 / 手势拖拽 / 底部导航 / 新建入口 / 空态 / 详情编辑 / 手势规范 / 移动端其他能力）；§4 缺口判定 = **14 行**（`SwipeAction` / `PullRefresh` / `InfiniteScroll`·`LoadMore` / `SwipeNavigate` / `DragSort` / 勾选任务行 / FAB / 任务详情与分组 / `PinchZoom` / `Signature` / `IndexBar` / `FloatingBubble` / `NoticeBar`·`SearchBar` / `NumberKeyboard`·`Grid`·`List`）。用户 3 项原始诉求、改判后的手势与移动端方向、参考形态 4 项均已落点，逐条有判定，无静默豁免。

### 4.1 caomei-todo 需求 → caomei-ui 覆盖矩阵

> 来源：`01-requirements.md` §4 / `02-architecture.md` §11 / `00-charter.md` §8。只列与组件库相关的需求；应用层需求不展开。

| caomei-todo 需求 | 出处 | caomei-ui 现状 | 缺口 / 处置 |
| :--- | :--- | :--- | :--- |
| 列表 / 任务 CRUD | FR-TASK-01 / 02 | `Cell` / `Input` / `Textarea` / `Tag` / `Select` | 覆盖 |
| 步骤 checklist | FR-TASK-03 | `Cell` + `Checkbox` | 覆盖（组合） |
| 标签 | FR-TASK-04 | `Tag` / `TagsInput` | 覆盖 |
| 我的一天 / 智能清单 | FR-TASK-05 / 06 | `Tabbar` / `SelectButton` / `CellGroup` | 覆盖 |
| 搜索 | FR-TASK-07 | `Input` + `InputGroup` | 覆盖 |
| **拖拽排序（P0）** | FR-TASK-08 | 无（`DataTable` 仅列排序） | **`DragSort` 进库（刚需）** |
| 批量操作 | FR-TASK-09 | `Checkbox` + `Toolbar` | 组合覆盖，无独立件 |
| 快速添加 + 自然语言 | FR-TASK-10 | `Input` / `InputGroup` | 覆盖（解析在应用层） |
| 回收站 | FR-TASK-11 | `Cell` / `Empty` | 覆盖 |
| 附件 | FR-TASK-12 | `FileUpload` | 覆盖 |
| 移动壳：底部导航 | 02-architecture §11.4 | `Tabbar` / `TabbarItem` | 覆盖 |
| 移动壳：任务操作 | 02-architecture §11.4 | `ActionSheet` / `Drawer`（bottom） | 覆盖 |
| **移动壳：滑动操作** | 02-architecture §11.4 | 无 | **`SwipeAction` 进库（用户刚需）** |
| **列表刷新 / 加载** | 02-architecture §11.3 / §11.4 | 无 | **`PullRefresh` + `InfiniteScroll` 进库** |
| 安全区 | 02-architecture §11.4 | 无组件（`env()` 由应用层处理） | 不新建；文档说明 |
| 触摸目标 44×44 | 02-architecture §11.4 / NFR-09 | 命中区 24px 下限 | 应用层放大；库不承诺 44 |
| 日历视图（P1） | FR-CAL-01 | `Calendar` 为日期选择，无事件视图 | 评估（M4 前不阻塞） |
| 共享成员（P2） | FR-SHARE-01~05 | 无 | 应用层 |
| AI / MCP（P1） | FR-AI-01~10 | 无 | 应用层 / 独立包 |
| 离线同步（P0） | FR-SYNC-01~05 | 无 | 应用层 |

- **覆盖声明**：本表 = **20 行**，按「需求 → 现状 → 处置」逐条落点；未列入的 caomei-todo 需求（提醒 / 推送 / 账号 / 数据导出 / 迁移）不依赖组件库，属应用层，无静默豁免。
- **结论**：caomei-todo 的 P0 组件缺口为 **`DragSort` / `SwipeAction` / `PullRefresh` / `InfiniteScroll`**；其余 P0 需求由既有组件组合或应用层承担。P1 的日历事件视图列为评估。

## 5. 依赖与实现风险

- **拖拽内核候选**（未安装、未验证；仅列评估面）：
  - `@formkit/drag-and-drop`：据社区文档为 MIT、零运行时依赖、支持触屏与键盘（**未在本仓验证**，需核对当前版本与 Vue 绑定）。
  - `vue-draggable-plus`：据社区文档为 MIT、`sortablejs` 内核（**未在本仓验证**）；触屏成熟，但会新增运行时依赖与体积。
  - 原生 HTML5 Drag and Drop：移动端支持差，**不采用**。
  - 结论：`DragSort` 先做 1 条评估（体积 / 许可 / SSR / 触屏 / 无障碍），未评估前不写实现、不引入依赖。
- **手势基础层风险**：`SwipeAction` / `PullRefresh` / `SwipeNavigate` 都涉及同一组能力（Pointer Events、方向锁定、阈值、回弹、横向 / 纵向竞争）。若各自实现，会出现三套阈值与竞争逻辑；建议先定 1 条 `useSwipeGesture`（或 `_shared/gesture`）契约，再落组件。
- **滚动竞争**：`PullRefresh` 与页面滚动、`InfiniteScroll` 与虚拟列表、`SwipeAction` 与横向 `Carousel` 都存在嵌套滚动 / 手势竞争，需在契约里定义「谁先捕获」。
- **无障碍**：所有手势操作必须提供非手势替代——滑动行保留可见操作按钮或长按菜单；拖拽排序提供上移 / 下移按钮；键盘可达、状态可读。
- **测试**：`happy-dom` 无法验证 Pointer 手势与真实拖拽；需 Playwright 移动档（发送 `pointerdown` / `pointermove` / `pointerup` 序列）+ 真机；`prefers-reduced-motion` 下禁用回弹动画。
- **SSR**：手势监听只在 `onMounted` 绑定，不在 setup 顶层访问 `window` / `document`。
- **与 caomei-todo 文档的冲突**：`00-charter.md` §8.6、`AGENTS.md` §4、`02-architecture.md` §11.5 均把「手势类（滑动 / 下拉刷新）」定为 caomei-ui 的明确非目标，并要求在应用层用 Pointer Events 实现。本次 caomei-ui 改判后，这三处假设已过期；需在 caomei-todo 侧开条目同步（本仓不修改下游仓库，只在记录中标注）。

### 5.1 三条标准（2026-11-22）下的逐条判定

| 候选 | 桌面形态在触屏上明显不可用 | 无现成替代 | ≥2 个高频页面复用 | 结论 |
| :--- | :--- | :--- | :--- | :--- |
| `SwipeAction` | 未取证 | 命中：库内无通用滑动容器 | 按 §4.1 已复核（`FR-TASK-08` P0） | 用户裁定进库（D7 改判） |
| `PullRefresh` | 未取证 | 命中：库内无 | 未取证 | 用户方向纳入，按批次排期 |
| `InfiniteScroll` | 未取证 | 命中：库内无通用件 | 未取证 | 用户方向纳入，按批次排期 |
| `SwipeNavigate` | 未取证 | 部分：`Carousel` 仅轮播语义 | 未取证 | 先评估契约 |
| `DragSort` | 未取证 | 命中：库内无 | 未取证 | 先评估 |

> 三条标准出自 [移动端支持范围评估](./2026-11-22-mobile-support-scope-evaluation.md)；本轮未取得 caomei-todo 页面级证据，故「未取证」项不判定达门槛。用户 2026-12-01 的改判优先于三条标准，作为方向性纳入。

## 6. 方案草案（供编排）

- **方案 A（1 个组件）**：只做 `SwipeAction`，其余手势先评估。范围最小，但不满足「手势组件支持增强」的方向。
- **方案 B（基础层 + 3 个组件）**：`useSwipeGesture` 契约 + `SwipeAction` + `PullRefresh` + `InfiniteScroll`·`LoadMore`；`SwipeNavigate` 与 `DragSort` 只评估。覆盖用户点名的三类高频手势。
- **方案 C（B + 拖拽切换 + 排序）**：再实现 `SwipeNavigate` 与 `DragSort`。容量最大，且拖拽需新依赖，风险最高。

## 7. 建议

- 取 **方案 B**：先定手势基础层契约，再落 `SwipeAction` / `PullRefresh` / `InfiniteScroll`；`SwipeNavigate` 与 `DragSort` 各出 1 条评估，评估通过后按批次追加。
- **移动端其他组件（`PinchZoom` / `Signature` / `IndexBar` / `FloatingBubble` / `NoticeBar` / `SearchBar` / `NumberKeyboard` / `Grid` / `List`）**：按用户 2026-12-01 裁定全部重新评估，通过的按批次立即排期，**不等 caomei-todo 开发**；其中组合件（`NoticeBar` / `SearchBar` / `Grid` / `List`）先评估「配方是否足够」再决定是否独立组件。
- 勾选任务行、FAB、任务详情与分组维持「不做」，由业务方用既有组件组合（用户 D9 裁定）。
- 存量组件移动端适配核验（矩阵模板清扫 + 视口 / 真机核验）作为并行主线，不挤占手势实现。

## 8. 裁定结果（2026-12-01）

> 以下为用户裁定，优先于 §7 建议。

- **D7（改判）= `SwipeAction` 进库，且全部移动端组件重新评估**：移动端优化方向改为手势组件支持增强；下拉刷新 / 上拉加载 / 左右拖拽切换一并考虑；`PinchZoom` / `Signature` / `IndexBar` / `FloatingBubble` / `NoticeBar` / `SearchBar` / `NumberKeyboard` / `Grid` / `List` 等**不再设「不纳入」**，全部进入重新评估；用户明确「目前确实存在刚需，不能等 caomei-todo 开始开发了才开始实现」，故按批次立即排期。已同步 [响应式设计 §1](../../design/responsive.md)（移除手势非目标）与 [Backlog](../../plan/backlog.md) §1.5（手势批次 + 移动端重新评估批次）/ §3（移除手势件「不纳入」行）。
- **caomei-todo 需求依据（2026-12-01 取得文档）**：`FR-TASK-08` 拖拽排序为 **P0**；`02-architecture.md` §11.4 移动壳明确需要滑动操作与列表刷新；§4.1 覆盖矩阵据此把 **`DragSort` / `SwipeAction` / `PullRefresh` / `InfiniteScroll`** 定为 P0 组件缺口，其余 P0 需求由既有组件组合或应用层承担。
- **D8 = 先出评估**：拖拽排序（`DragSort`）先做依赖 / 无障碍 / 测试面评估，未评估前不引入依赖、不写实现。
- **D9 = 不做**：勾选任务行与 FAB 由业务方用既有组件组合实现；不写示例、不新建组件。
- **caomei-todo 输入**：2026-12-01 取得 6 份文档（版本见 §1），已按 `01-requirements.md` / `02-architecture.md` / `00-charter.md` 逐条对齐，覆盖矩阵见 §4.1。早期轮次因 GitHub 404 与本地读取权限未取得内容的记录，已由本轮取代。
- **对阶段构成的影响**：手势组件成为主线；`SwipeNavigate` / `DragSort` 先评估；存量组件移动端适配核验并行；新组件集（D6 的设置页字段组合 / `FilterBar` / `LocaleSwitcher`）顺延为后续批次。
