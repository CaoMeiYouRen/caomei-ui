# 待办归档深度分片：Phase 50

> 迁出自 [todo-archive.md](../todo-archive.md) 主窗口（2026-12-05 Phase 55 归档批次；机械迁移：相对链接深度按目录层级调整，正文不改写）。

## Phase 50：移动端手势组件基础与三个 P0 组件（**2026-12-02 完成并归档；本阶段不发布**）

- 时间：2026-12-01 用户就[第三十五轮范围评估](../../design/governance/2026-12-01-next-stage-scope-evaluation-35.md) 裁定 D1 = B（新组件第二批）/ D2 = 本阶段不发布 / D3 = `reka-ui` 2.12.0 发布前适配（2026-12-02 改判纳入本阶段）/ D4 = 先做下游取证 / D5 = 既有提交随首批推送；2026-12-01 登记，2026-12-02 完成并归档。范围与验收口径的唯一载体见 [Phase 50 登记批次](../../design/governance/2026-12-01-phase50-registration.md) §1 / §2；归档动作见 [Phase 50 归档批次](../../design/governance/2026-12-02-phase50-archive.md)。
- 范围与授权：**6 条主线 / 17 条原子条目**（构成对账 3 + 3 + 4 + 3 + 2 + 2 = 17；原登记 5 条主线 / 15 条，2026-12-02 执行期追加 `reka-ui` 2.12.0 适配 2 条）：手势基础层与移动端评估 **3** / `SwipeAction` **3** / `PullRefresh` + `InfiniteScroll` **4** / `DragSort` **3** / 存量移动端适配核验 **2** / `reka-ui` 2.12.0 适配 **2**。本阶段**不发布**，`latest` 维持 `1.5.0`。
- 非目标：不发布、`SwipeNavigate` 只定契约不实现、`PinchZoom` / `Signature` / `IndexBar` / `FloatingBubble` / `NoticeBar` / `SearchBar` / `NumberKeyboard` / `Grid` / `List` 只评估、不改下游仓库、不做 RTL / 国际化二期 / `xl` 断点 / 破坏性 API / Tailwind / UnoCSS / 自动发布。

### M1 手势基础层与移动端评估（3 条）

- **M1-1 手势基础层契约与单测**（`f706a46f`）：`useSwipeGesture` 定义方向锁定、阈值、回弹、`touch-action` 与取消语义；单测覆盖四方向、阈值边界、方向锁定、窗口失焦恢复、指针捕获与 SSR。RG R1 `standard` Pass（W1/W2 修复后 14 例通过）。
- **M1-2 `DragSort` 依赖与无障碍评估**（`f706a46f`）：五轴比较 `@formkit/drag-and-drop` / `vue-draggable-plus` / 自研 Pointer / 原生 DnD；结论采用 `@formkit/drag-and-drop@0.9.0`，并给出 SSR / 许可 / 触屏 / 体积 / 键盘五条回退条件。RG R1 `standard` Pass。
- **M1-3 其余移动端组件重新评估**（`f706a46f`）：逐项判定 11 个候选：`PinchZoom` 进下一批 P1；`Signature` / `IndexBar` / `Calendar` 事件视图延后；`NoticeBar` / `SearchBar` / `Grid` / `List` 走配方；`FloatingBubble` / `NumberKeyboard` 不做独立组件；`SwipeNavigate` 只定契约。RG R1 `standard` Pass。

### M2 `SwipeAction`（3 条）

- **M2-1 组件实现与单测**（`319763ec`）：容器 + `start` / `end` 动作插槽、`v-model:open` / `openSide` 受控、阈值 / 方向锁定 / 回弹 / 取消、动作区键盘聚焦展开、禁用态与 `inert`；17 个单测覆盖开合、阈值、取消、受控拒绝写回、外部关闭与已展开反向收起。RG R1 Reject → R2 Reject → R3 复审后修复指针捕获与行内点击，最终 17 例通过。
- **M2-2 文档、示例与登记面**（`319763ec`）：中英组件页 + 3 个双语示例、侧栏 / 总览 / §11 / §5 / 画廊 / 矩阵 / a11y 夹具；新增 `swipeAction.startLabel` / `endLabel` 10 语键与台账。RG 同上，文档口径按键盘 / 读屏兜底收窄。
- **M2-3 E2E 与移动档回归**（`319763ec`）：Playwright 覆盖左右动作、阈值、取消、键盘聚焦、行内真实按钮与 320 / 390 档；6 例通过。RG 同上，最终以真实浏览器复跑为准。

### M3 `PullRefresh` + `InfiniteScroll`（4 条）

- **M3-1 `PullRefresh` 实现与单测**（`5b8f09ab`）：下拉阈值、pulling / release / refreshing、失败回弹、`disabled`、滚动边界；touch 事件 + 鼠标 Pointer 双路径；8 个单测覆盖状态机与提交后回弹。RG R1 Reject → R2 Reject（提交未归零 / 触屏证据）→ 修复后复跑通过。
- **M3-2 `PullRefresh` 文档、示例与登记面**（`5b8f09ab`）：中英组件页 + 双语示例、侧栏 / 总览 / §11 / §5 / 画廊 / 矩阵 / a11y 夹具；`pullRefresh` 10 语文案与台账。RG 同上。
- **M3-3 `InfiniteScroll` 实现与单测**（`5b8f09ab`）：IntersectionObserver 哨兵、loading / finished / error、重试、同拍去重与卸载保护、自定义滚动根；8 个单测。RG R1 Reject → 修复后复跑通过。
- **M3-4 `InfiniteScroll` 文档、示例与登记面**（`5b8f09ab`）：中英组件页 + 双语示例、侧栏 / 总览 / §11 / §5 / 画廊 / 矩阵 / a11y 夹具；`infiniteScroll` 10 语文案与台账；示例用 `root` 传入内部滚动容器。RG 同上。

### M4 `DragSort`（3 条）

- **M4-1 依赖接入与实现**（`95d8e474`）：接入 `@formkit/drag-and-drop@0.9.0`；受控 `v-model` 顺序、触屏长按、空态、`rollbackOnReject` 回滚；单测覆盖排序、回滚、空态与对象键。RG R1 Reject → R2 Reject（空插槽 / 文档夸大）→ 修复后复跑通过。
- **M4-2 无障碍替代与键盘**（`95d8e474`）：每项上移 / 下移按钮、边界焦点回退、`aria-live` 位置播报、`role="list"` / `listitem`；SVG 图标避免可访问名与可见文本冲突。RG 同上，a11y 夹具通过。
- **M4-3 文档、示例与 E2E**（`95d8e474`）：中英组件页 + 双语示例、侧栏 / 总览 / §11 / §5 / 画廊 / 矩阵 / a11y 夹具；`drag-sort.e2e.ts` 覆盖键盘焦点与触屏长按拖拽。RG 同上，3 例通过。

### M5 存量组件移动端适配核验（2 条）

- **M5-1 矩阵模板口径存量清扫**（`5b8f09ab` / `95d8e474` / `76cc7b8e`）：按源码修正 `badge` / `password` / `radio-group` / `rating` / `input-number` / `float-label` / `form` / `input` / `input-group` 等行，中英同步；矩阵页扩到 76 行并登记 21 个未纳入页。RG R1 Reject → R2 Pass。
- **M5-2 视口与真机核验**（`76cc7b8e`）：320 / 360 / 390 / 414 四档响应式 E2E 82 passed，命中区与几何 390 档各 8 passed；SwipeAction / PullRefresh / DragSort 移动档定向用例补入；记录真机未覆盖项与探针 240 → 220 校准依据。RG R1 Reject → R2 Pass。

### M6 `reka-ui` 2.12.0 适配（2 条）

- **M6-1 依赖升级与行为适配**（`b499e650`）：`reka-ui` 2.11.0 → 2.12.0、peer `vue ^3.5.22`；适配异步浮层内容（开关态注入 + body observer）、Stepper 可访问名、滚动锁补偿与 Combobox 空态；20 个失败单测修复。RG R1 `deep` Reject → R2 Reject → R3 `standard` Pass。
- **M6-2 文档、回归与 PR 处置**（`c5245601` / `28d684fd` / `b675503f`）：迁移注意、Stepper 文档、六个 overlay 规格回归（motion 轮询异步内容）、PR #86 按用户授权关闭并注明本地等效提交 `b499e650`。RG R1 Pass（部分交付）→ PR 处置后按授权关闭，无新增代码复审。

### 阶段总结

- **6 条主线 / 17 条原子条目全部交付**；本阶段不发布，`latest` 维持 `1.5.0`。
- **提交对账**：执行窗口 `git log --oneline 3960710d..b675503f` → **13 条**（12 条交付 / 规划状态 + 1 条前置 M6 范围变更）；安全告警修复 `90510135` 随窗口计入。归档批次提交另计。
- **质量门**：`pnpm test` **232 文件 / 4223 例**全绿（含 a11y）；`lint:check` / `lint:css:check` / `lint:md:check` / `typecheck` / `typecheck:docs` / `governance:check` / `build` / `check:build` / `check:nuxt` / `docs:build` 全绿；E2E：responsive 四档 82 passed / 6 skipped、hit-target 8、component-geometry 8、swipe-action 6、pull-refresh 3、drag-sort 3、overlay 六规格 desktop 全通过。
- **CI**：`b675503f` 的 Test & Build / Quality / Visual / Interactive E2E（overlay·form·data-display）/ Deploy VitePress / Security Alerts / CodeQL / Run TODO to Issue 全 success；Dependabot #80 / #83 high 告警经 `90510135` 覆盖后关闭。
- **长期任务**：Phase 50 收口门槛复核为第 54 轮（2026-12-02），两组任务均无待执行批次，条件触发候选维持；详见 [`recurring.md`](../recurring.md) §3。
- **wisdom 蒸馏**：`.session/wisdom.md` 活跃 20 条达到阈值，已执行归档蒸馏（compress 12 / remove 0 / keep 8），蒸馏后 **8 条**；12 条迁入[经验归档](../../design/governance/experience-archive.md)。

### 回扫口径（三段式）

- **机检面**：`check:governance-records` / `check:planning-numbers` / `check:stage-counts`（无进行中阶段分支）/ `check:stage-progress`（跳过）/ `check:archive-rg-counts` / `check:archive-sections` / `check:archive-index` / `check:governance-counts` / `docs:check` / `governance:check` 全绿。
- **人工面**：`todo.md`（清空阶段状态句 / 进度表 / 条目表）/ `roadmap.md`（§1 当前态、Phase 50 行与 §5）/ `todo-archive.md`（本块入窗、Phase 45 迁出、主窗口口径句与行数）/ `archive/index.md`（phase-45 行与迁出时点）/ `governance/index.md`（归档记录行）逐处核过；`.session` 两份文件同批切到「无进行中阶段」。
- **未处理面**：历史治理记录中指向 `docs/plan/todo.md` 的时点陈述按既有边界不回改；本批无新增失效指针。

### 未覆盖边界

- **真机验收**：iOS `dvh`、触摸滚动惯性、OTP 自动填充、DragSort 长按体感、PullRefresh 回弹手感与 VoiceOver / TalkBack 读法均未真机执行。
- **DragSort 跨容器 / 自动滚动**：由 `@formkit/drag-and-drop` 内核提供，本阶段只验证单容器排序与触屏长按，跨容器与长列表自动滚动未 E2E 取证。
- **Overlay 档位**：六个 overlay 规格只跑 desktop 单文件；mobile / tablet 档与批量并发由 CI 承担（批量并发在本机会因夹具加载超时）。
- **矩阵覆盖集合**：矩阵 76 行以外的 21 个新组件页（`anchor` / `carousel` / `tree` 等）未纳入本阶段判定，按后续文档窗口补齐。
- **跨内核**：Firefox / Safari 的 Pointer Events、滚动锁几何与拖拽行为未实机取证。

### 遗留与后续候选

- **真机与跨内核取证**、`PinchZoom` 下一批 P1、`Signature` / `IndexBar` / `Calendar` 事件视图条件触发、`SwipeNavigate` 契约实现，见 [Backlog](../backlog.md)。
- **DragSort 跨容器 / 自动滚动**：需在真实业务组合下补 E2E 或消费方探针后，再升级文档承诺。
- **矩阵未纳入页**：21 个新组件页的移动端映射列为后续文档窗口候选。
- **发布窗口**：`1.5.0` 于 2026-11-29 发布，最早可发布日 2026-12-04；本阶段不发布，任何发包仍须用户最终授权。
