# Phase 50 归档批次：移动端手势组件基础与三个 P0 组件

> 时间：2026-12-02
> 触发：用户 2026-12-02 指令「开始归档」；Phase 50 的 17 条原子条目全部交付、Review Gate 放行、CI 全绿。
> 性质：**归档批次记录**。阶段范围与验收口径的唯一载体仍是 [Phase 50 登记批次](./2026-12-01-phase50-registration.md)；本记录承载归档动作、交付对账、载体同步、发布口径与归档审计。

## 1. 归档范围与动作

- **范围**：登记（含 2026-12-02 执行期追加 M6 后）**6 条主线 / 17 条原子条目**（构成对账 3 + 3 + 4 + 3 + 2 + 2 = 17），**17 条全部交付**；M6 追加登记后无进一步移出或追加条目。
- **入窗**：Phase 50 完整归档块写入 [`todo-archive.md`](../../plan/todo-archive.md)（6 项必填：阶段名称与时间 / 交付与提交 / 质量门 / Review Gate / 未覆盖边界 / 遗留与候选）。
- **迁出**：入窗后主窗口按「最近 5 个阶段」压缩为 **Phase 46 ~ Phase 50**，最早的 **Phase 45** 迁入 [`archive/todo-archive-phases-45.md`](../../plan/archive/todo-archive-phases-45.md)（机械迁移：`../` → `../../`、同目录 `./` → `../`，正文不改写）。
- **归档索引**：`todo-archive.md` 的归档索引扩到 **Phase 0 ~ Phase 45**（补 Phase 45 行）；`archive/index.md` 补 `todo-archive-phases-45.md` 文件行与迁出时点。入窗后主窗口 `docs:check:line-count` 读数 **376 行**（warn 400 以内）。
- **阶段载体**：`todo.md` 切到「当前无进行中阶段」，阶段状态句 / 进度表 / 条目表全部移出；`roadmap.md` §1 与阶段表 Phase 50 行改为「已完成并归档」。
- **`.session` 同步**：`current-task.yaml` 与 `runtime-state.json` 同批切到「无进行中阶段」。

## 2. 交付对账

- 提交区间：`3960710d..b675503f`，共 **13 条**（12 条交付 / 规划状态 + 1 条前置 M6 范围变更；另安全覆盖 `90510135` 计入窗口）。归档批次提交另计。
- 已推送 `origin/master`（`b675503f`）；CI run `46783997137`（Test）与 `46783996986`（Security）等全 success；PR #86 已关闭并注明本地等效提交 `b499e650`。

| 条目 | 交付 | 提交 / 记录 |
| :--- | :--- | :--- |
| M1-1 | 手势基础层 `useSwipeGesture` + 14 例单测 | `f706a46f` |
| M1-2 | `DragSort` 依赖与无障碍评估 | `f706a46f` |
| M1-3 | 其余移动端组件重新评估（11 项） | `f706a46f` |
| M2-1 | `SwipeAction` 实现与 17 例单测 | `319763ec` |
| M2-2 | `SwipeAction` 文档、3 个双语示例与登记面 | `319763ec` |
| M2-3 | `SwipeAction` E2E（6 例，含真实行内按钮与 320/390） | `319763ec` |
| M3-1 | `PullRefresh` 实现与 8 例单测 | `5b8f09ab` |
| M3-2 | `PullRefresh` 文档、示例与登记面 | `5b8f09ab` |
| M3-3 | `InfiniteScroll` 实现与 8 例单测 | `5b8f09ab` |
| M3-4 | `InfiniteScroll` 文档、示例与登记面 | `5b8f09ab` |
| M4-1 | `DragSort` 依赖接入与实现（含回滚） | `95d8e474` |
| M4-2 | `DragSort` 键盘替代、焦点保持与位置播报 | `95d8e474` |
| M4-3 | `DragSort` 文档、示例与 E2E（3 例） | `95d8e474` |
| M5-1 | 移动就绪矩阵口径清扫（中英 76 行） | `5b8f09ab` / `95d8e474` / `76cc7b8e` |
| M5-2 | 320 / 360 / 390 / 414 视口核验记录 | `76cc7b8e` |
| M6-1 | `reka-ui` 2.12.0 升级与异步浮层 / Stepper / 滚动锁适配 | `b499e650` |
| M6-2 | 迁移注意、Stepper 文档、overlay 回归与 PR #86 处置 | `c5245601` / `28d684fd` / `b675503f` |

## 3. 质量门与 CI

- `pnpm test`：**232 文件 / 4223 用例**全绿（含 a11y）。
- `lint:check` / `lint:css:check` / `lint:md:check` / `typecheck` / `typecheck:docs` / `governance:check` 全绿。
- `pnpm build` / `check:build` / `check:nuxt` / `docs:build` 全绿；`THIRD-PARTY-LICENSES` 补 `@formkit/drag-and-drop@0.9.0`。
- E2E：responsive 四档、hit-target / component-geometry、swipe-action / pull-refresh / drag-sort 定向与 overlay 六规格均通过；具体分项读数见归档块「阶段总结」。
- CI（head `b675503f`）：Test & Build / Quality / Visual / Interactive E2E（overlay·form·data-display）/ Deploy VitePress / Security Alerts / CodeQL / Run TODO to Issue 全 success。
- **未执行**：全量 `pnpm verify`、周级回归与 `pnpm release`（本阶段不发布）。

## 4. Review Gate

- 逐条 RG 工件落于 `artifacts/review-gate/`（本地留存，不入库）：M1 R1 `standard` Pass（2 warning 修复）；M2 R1 Reject → R2 Reject → R3 复审后修复指针捕获与行内点击，最终 6 例 E2E 通过；M3 R1 Reject → R2 Reject → 修复提交后复跑通过；M4 R1 Reject → R2 Reject → 修复 role / 焦点 / 回滚与文档口径后复跑通过；M5 R1 Reject → R2 Pass；M6 R1 `deep` Reject → R2 Reject → R3 `standard` Pass；M6-2 R1 Pass（部分交付）→ PR #86 按授权关闭并注明本地等效提交，无新增代码复审。
- **粒度例外**：M6-1 的依赖升级与 20 处测试适配、C3 几何断言、peer 下限不可分离，按规划 §5.1 同提交口径合并为 1 个提交。
- 归档批次 RG：见 §8。

## 5. 发布口径

- **本阶段不发布**（登记即声明 D2）；归档不触发发布。
- `1.5.0` 于 **2026-11-29** 发布，最小间隔 5 天 → 最早可发布日 **2026-12-04**；发包须用户最终授权（安全更新同样须授权）。

## 6. 未覆盖边界

- **真机验收**：iOS `dvh`、触摸滚动惯性、OTP 自动填充、DragSort 长按体感、PullRefresh 回弹手感、VoiceOver / TalkBack 读法均未真机执行。
- **DragSort 跨容器 / 自动滚动**：内核提供，本阶段只验证单容器排序与触屏长按，未做跨容器与长列表自动滚动 E2E。
- **Overlay 档位**：六个 overlay 规格只跑 desktop 单文件；mobile / tablet 与批量并发由 CI 承担。
- **矩阵覆盖集合**：76 行以外的 21 个新组件页未纳入本阶段矩阵判定。
- **跨内核**：Firefox / Safari 的 Pointer Events、滚动锁几何与拖拽行为未实机取证。

## 7. 遗留与后续候选

- 真机与跨内核取证、`PinchZoom` 下一批 P1、`Signature` / `IndexBar` / `Calendar` 事件视图、`SwipeNavigate` 契约实现见 [Backlog](../../plan/backlog.md)。
- `DragSort` 跨容器 / 自动滚动需在真实业务组合下补 E2E 或消费方探针后再升级文档承诺。
- 21 个新组件页的移动端矩阵映射列为后续文档窗口候选。
- 发布窗口与发包授权仍在用户侧。

## 8. 归档批次 Review Gate

- **R1（`standard`，2026-12-02，独立审计）**：**Reject**。B1 wisdom 活跃 20 条达阈值未蒸馏且记录写「仍在阈值内」不实；B2 Phase 50 收口长期任务第 54 轮未执行 / 未登记；W1 主窗口口径句仍写 Phase 0 ~ 44 且有重复括号；W2 §1「无移出或追加条目」与执行期追加 M6 冲突；W3 M6-2 RG 轮次与工件不符；S1 §2 M5-1 缺提交；S2 `runtime-state.phase` 表述。
- **R2（`standard`，2026-12-02，定点复审）**：**Reject**。R1 各项已修；新增 F1（记录把 R1 写成 Pass）、F2（第 54 轮证据未落 §2.1）、F3（todo 残留「本阶段」）、F4（§1 措辞）、F5（第 7 轮归属）。
- **R3（`standard`，2026-12-02，修复后复审）**：**Reject**。F1–F5 已关闭；B1 §2.1 漂移基线错误（59 → 65 / +6，实际 61 → 65 / +4）且与 §3 矛盾；W1 todo「本阶段」指代残留；S1 §8 引文不逐字；S2 行序与「第 15 轮交付」措辞。
- **R4（`standard`，2026-12-02，定点复审）**：**Reject**。R3 的 B1 / W1 / S1 / S2 已关闭；R4-B1 记录把 R3 写成 Pass，轮次链再次倒填。
- **R5（`standard`，2026-12-02，收口确认）**：**Pass**。轮次链改为 R1 / R2 / R3 / R4 全部 Reject → R5 Pass，并逐轮登记 findings；B1 基线改为 61 → 65（+4 = 四个新增 `types.ts`），§2.1 与 §3 一致；todo 为「该阶段不发布」；§1 引文按现文口径转述（R1 时点原句为「无移出或追加条目」）；第 15 轮改为「复核确认（Phase 15 M1-1 交付）」；12-02 段位于两条 12-01 段之后。
  - wisdom 蒸馏：活跃 20 → **8**（compress 12 / remove 0 / keep 8），12 条迁入[经验归档](./experience-archive.md)；`distill-wisdom --check` = 8，`--reconcile` = 16 段通过。
  - 第 54 轮：`useLabelAttrs` 23 / `labelAttrs` 21 / 模板级 2（测试守卫 + PullRefresh 状态标签）/ 继承契约 15 / 内联同名字段 65 / `useFocusControl` 4 / `useAttrs()` 20；四组件共有声明 0、`capture:styles` 398 项 0 差异。
  - 机检：`check:archive-index` 30 分片、`check:archive-sections` 12 块、`check:archive-rg-counts` 267 / 37 / 78、`check:stage-counts` / `check:stage-progress` skipped、`docs:check:line-count` 376、`docs:check:integrity` passed、`governance:check` 全链通过。
- **残余风险**：M2 / M3 / M4 的最终轮为「修复后复跑通过」，不是新的独立轮次；逐条 RG 工件保留在 `artifacts/review-gate/`。真机与跨内核边界见 §6。
