# Phase 50 登记批次：移动端手势组件基础与三个 P0 组件

> 时间：2026-12-01
> 触发：用户 2026-12-01 就[第三十五轮范围评估](./2026-12-01-next-stage-scope-evaluation-35.md) 裁定 D1 = B（新组件第二批）/ D2 = 本阶段不发布 / D3 = `reka-ui` 2.12.0 发布前适配（**2026-12-02 用户改判：纳入本阶段，见 §2 M6**）/ D4 = 先做下游取证 / D5 = 既有提交随首批推送；随后改判 D7：`SwipeAction` 进库、移动端方向 = 手势组件支持增强、全部移动端组件重新评估（含 `PinchZoom` / `Signature` / `IndexBar` / `FloatingBubble` 等），并要求「不能等 caomei-todo 开始开发」。
> 性质：**阶段登记**。范围与验收口径的唯一载体为本记录 §1 / §2；`todo.md` 只保留编号 / 主线 / 条目 / 验收状态。

## 1. 范围决定

### 1.1 取向

- **主线**：移动端手势组件基础与三个 P0 组件（`SwipeAction` / `PullRefresh` / `InfiniteScroll`）+ `DragSort` 实现；存量组件移动端适配核验并行；**`reka-ui` 2.12.0 适配并行（2026-12-02 执行期追加，与手势主线无耦合）**。
- **依据**：caomei-todo 文档（2026-12-01 取得）中 `FR-TASK-08` 拖拽排序为 **P0**，`02-architecture.md` §11.4 移动壳需要滑动操作与列表刷新；覆盖矩阵见[调研记录](./2026-12-01-caomei-todo-mobile-component-research.md) §4.1。
- **不发布**：本阶段不执行 `pnpm release`，`latest` 维持 `1.5.0`。

### 1.2 容量

- **6 条主线 / 17 条原子条目**（3 + 3 + 4 + 3 + 2 + 2 = 17）。主线数在 [规划规范 §6](../../standards/planning.md) 的 3–6 区间；条目数超过建议上限 15，**拆分判断**：`reka-ui` 2.12.0 适配为 2026-12-02 用户执行期追加（原计划于发布前单独处理），其 2 条与手势主线无耦合、可独立提交；按 §5 粒度约束不再拆阶段，收口时按实际交付对账。
- 单条按「实现与单测」/「文档·示例·矩阵」拆分，避免越过 §5 的 10 文件 / 800 行上限。

### 1.3 前置

- 2 个既有提交（`93c92dc9` `fix(nuxt)` 安全修复、`716c3cc8` `docs(components)`）随首批推送并等 CI；不另立条目，由 M1-1 交付批次的提交流程携带。

## 2. 原子条目

### M1 手势基础层与移动端评估（3 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M1-1 | 手势基础层契约与单测 | `useSwipeGesture`（或等价 `_shared` 模块）定义方向锁定、阈值、回弹、`touch-action` 与取消语义；单测覆盖左/右/上/下判定、阈值边界、方向锁定、取消；SSR 下 setup 不访问 `window` | `src/_shared/`（新增模块与单测）、`src/composables/index.ts`（如需导出） | 无 |
| M1-2 | `DragSort` 依赖与无障碍评估 | 比较 `@formkit/drag-and-drop` / `vue-draggable-plus` / 自研 Pointer 三条路径：体积、许可、SSR、触屏、键盘替代；给出选型结论与失败条件；未评估前不引入依赖 | `docs/design/governance/`（评估记录） | 无 |
| M1-3 | 其余移动端组件重新评估 | 逐项判定 `PinchZoom` / `Signature` / `IndexBar` / `FloatingBubble` / `NoticeBar` / `SearchBar` / `NumberKeyboard` / `Grid` / `List` / `SwipeNavigate` / `Calendar` 事件视图：进库 / 配方 / 不做（附三条标准与 caomei-todo 需求依据）；候选覆盖声明逐条落点 | `docs/design/governance/`（评估记录） | 无 |

### M2 `SwipeAction`（3 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M2-1 | 组件实现与单测 | 容器 + `start` / `end` 动作插槽；`v-model:open` 受控；阈值 / 方向锁定 / 回弹 / 取消；动作按钮键盘可达、可见兜底；禁用态；单测覆盖开合、阈值、取消、受控 | `src/components/swipe-action/`（`swipe-action.vue` / `types.ts` / `index.ts` / 单测） | M1-1 |
| M2-2 | 文档、示例与登记面 | 中英组件页 + 2 个双语示例 + 侧栏 / 总览 / 组件设计 §5 / 画廊 / a11y 夹具 / 矩阵行；文案键中英同步 | `docs/components/swipe-action.md` / `docs/en-US/components/swipe-action.md` / `docs/examples/` / 登记面 | M2-1 |
| M2-3 | E2E 与移动档回归 | Playwright 发送 `pointerdown` / `pointermove` / `pointerup` 序列验证左右动作、阈值与取消；320 / 390 档通过；可见按钮兜底可操作 | `test/e2e/`（新增规格与夹具） | M2-1 |

### M3 `PullRefresh` + `InfiniteScroll`（4 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M3-1 | `PullRefresh` 实现与单测 | 下拉阈值、`pulling` / `refreshing` 状态、失败回弹、`disabled`、与页面滚动边界协作；单测覆盖状态机与取消 | `src/components/pull-refresh/` | M1-1 |
| M3-2 | `PullRefresh` 文档、示例与登记面 | 中英组件页 + 示例 + 侧栏 / 总览 / 组件设计 §5 / 画廊 / 矩阵行 | `docs/components/pull-refresh.md` 等 | M3-1 |
| M3-3 | `InfiniteScroll` 实现与单测 | `IntersectionObserver` 哨兵、`loading` / `finished` / `error`、重试、与虚拟列表的边界说明；单测覆盖状态机与重试 | `src/components/infinite-scroll/` | M1-1 |
| M3-4 | `InfiniteScroll` 文档、示例与登记面 | 中英组件页 + 示例 + 侧栏 / 总览 / 组件设计 §5 / 画廊 / 矩阵行 | `docs/components/infinite-scroll.md` 等 | M3-3 |

### M4 `DragSort`（3 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M4-1 | 依赖接入与实现 | 按 M1-2 结论接入（或自研）；支持触屏长按拖拽、自动滚动、跨容器边界；受控 `v-model` 顺序；单测覆盖排序与回滚 | `src/components/drag-sort/`、`package.json` / `pnpm-lock.yaml`（如引入依赖） | M1-2 |
| M4-2 | 无障碍替代与键盘 | 上移 / 下移按钮或键盘排序指令；焦点保持；读屏可读位置变化 | `src/components/drag-sort/` | M4-1 |
| M4-3 | 文档、示例与 E2E | 中英组件页 + 示例 + 矩阵行；Playwright 拖拽序列（含触屏档）与键盘替代用例 | `docs/components/drag-sort.md` 等 / `test/e2e/` | M4-1 / M4-2 |

### M5 存量组件移动端适配核验（2 条）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M5-1 | 矩阵模板口径存量清扫 | `docs/guide/mobile-readiness.md` 的 `badge` / `radio-group` / `rating` / `password` 等行按源码逐行修正，中英同步；不再出现「默认 max-width token」「inline-flex 写成 width:100%」等模板串档 | `docs/guide/mobile-readiness.md`、`docs/en-US/guide/mobile-readiness.md` | 无 |
| M5-2 | 视口与真机核验 | 现有移动端组件在 320 / 360 / 390 / 414 档逐项核对可操作性（滚动、点击、浮层、输入）；记录真机不可覆盖项 | `docs/design/governance/`（核验记录） | 无 |

### M6 `reka-ui` 2.12.0 适配（2 条，2026-12-02 执行期追加）

| 条目 | 目标 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- | :--- |
| M6-1 | 依赖升级与行为适配 | `reka-ui` 2.11.0 → 2.12.0；修复 PR #86 中的 21 个失败用例（浮层 / Tooltip / Stepper / TagsInput / Paginator / TimePicker / TreeSelect 等）；`pnpm test` 全绿；lock 与依赖声明同提交；**单提交超过 10 文件 / 800 行时按组件拆为 M6-1a / M6-1b，编号在收口记录留痕** | `package.json` / `pnpm-lock.yaml` / 受影响 `src/components/**` 与测试 | 无 |
| M6-2 | 文档、回归与 PR 处置 | 迁移注意（若存在破坏性行为变更）写入组件文档或发布说明；`test/e2e/overlay-{collaboration,first-click,interaction,motion,panel-isolation,stacking}.e2e.ts` 全绿；PR #86 合并或在合并后关闭并注明本地等效提交 | `docs/components/**`（按需）/ `test/e2e/**` / PR | M6-1 |

## 3. 非目标

- 不发布（`latest` 维持 `1.5.0`）；`reka-ui` 2.12.0 适配**不再作为本阶段非目标**（已纳入 M6）。
- `SwipeNavigate` 只定契约不实现；`PinchZoom` / `Signature` / `IndexBar` / `FloatingBubble` / `NoticeBar` / `SearchBar` / `NumberKeyboard` / `Grid` / `List` 只评估，实现按下批次排期。
- **`DragSort` 回退口径**：若 M1-2 评估结论为「不引入依赖且不自研」，M4-1 ~ M4-3 回退为 Backlog 条目，阶段容量按 12 条重算并在收口记录留痕。
- 不做 RTL、国际化二期、`xl` 断点、破坏性 API、Tailwind / UnoCSS、自动发布、修改下游仓库。
- 不修改 caomei-todo 仓库；其文档中「手势上游非目标」的过期假设由下游自行同步。

## 4. 执行顺序与提交

1. M1-1（基础层）→ M2-1 / M3-1 / M3-3 可并行；M1-2 结论决定 M4 路径。
2. 每条独立提交、独立 Review Gate；`M1-1` 首批包含 2 个既有提交的推送。
3. 阶段收口时执行长期任务门槛复核轮，并同步 `todo.md` / `roadmap.md` / `.session`。
4. **本批 12 文件同批的理由**：登记记录与评估 / 调研 / 取证三份记录互为引用，拆分提交会产生指向未提交文件的悬空指针；按 [规划规范 §5.1](../../standards/planning.md) 的「必须同一 commit 才可编译」例外合并，逐条记录仍独立成条。
5. M6-1 与 M1-1 可并行（无依赖）；M6-2 依赖 M6-1。

## 5. Review Gate

- 登记批次本身按 `standard` 审计（范围、容量、条目四要素、载体同步、无预写完成态）。

## 6. 载体同步

- `todo.md`：当前进行中阶段、6 列进度表（6 行）、17 条原子条目表。
- `roadmap.md`：§1 当前态句与阶段表 Phase 50 行（6 主线 / 17 条）。
- `governance/index.md`：Phase 50 登记行。
- `backlog.md` §1.5：两批候选移出候选池并留 2026-12-01 转承段；§3 的手势件与 `NumberKeyboard` 行已按裁定移出。
- `.session/current-task.yaml` / `runtime-state.json`：Phase 50、0 / 17、执行期追加 M6（gitignored，不进提交物）。
