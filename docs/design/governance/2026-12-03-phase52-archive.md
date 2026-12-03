# Phase 52 归档批次：移动端第三批取证、国际化与宽屏评估、测试稳定与文档收口

> 时间：2026-12-03
> 触发：用户 2026-12-03 指令「开始归档」；Phase 52 的 10 条原子条目全部交付、逐条 Review Gate 放行、master CI 连续 3 次 success。
> 性质：**归档批次记录**。阶段范围与验收口径的唯一载体仍是 [Phase 52 登记批次](./2026-12-03-phase52-registration.md)；本记录承载归档动作、交付对账、载体同步、发布口径与归档审计。

## 1. 归档范围与动作

- **范围**：登记 **6 条主线 / 10 条原子条目**（构成对账 2 + 1 + 2 + 2 + 1 + 2 = 10），**10 条全部交付**；无追加、无移出。
- **入窗**：Phase 52 完整归档块写入 [`todo-archive.md`](../../plan/todo-archive.md)（6 项必填：阶段名称与时间 / 交付与提交 / 质量门 / Review Gate / 未覆盖边界 / 遗留与候选）。
- **迁出**：入窗后主窗口按「最近 5 个阶段」压缩为 **Phase 48 ~ Phase 52**，最早的 **Phase 47** 迁入 [`archive/todo-archive-phases-47.md`](../../plan/archive/todo-archive-phases-47.md)（机械迁移：`../` → `../../`、同目录 `./` → `../`，正文不改写）。
- **归档索引**：`todo-archive.md` 的归档索引扩到 **Phase 0 ~ Phase 47**（补 Phase 47 行）；`archive/index.md` 补 `todo-archive-phases-47.md` 文件行与迁出时点。入窗后主窗口 `docs:check:line-count` 读数 **382 行**（warn 400 以内）。
- **阶段载体**：`todo.md` 切到「当前无进行中阶段」，阶段状态句 / 进度表 / 条目表全部移出；`roadmap.md` §1 与阶段表 Phase 52 行改为「已完成并归档」。
- **`.session` 同步**：`current-task.yaml` 与 `runtime-state.json` 同批切到「无进行中阶段」。

## 2. 交付对账

| 条目 | 交付 | 提交 |
| :--- | :--- | :--- |
| M1-1 | overlay 三类 flake 定位与修复（选择器 / 挂载时序 / 外部点击监听） | `701e8dd8` |
| M1-2 | `test:e2e:overlay-flake` 定向重复入口与测试口径 | `a8ab062b` |
| M2-1 | 移动端四候选页面级取证（三仓快照 + caomei-todo 缺口说明） | `162d91ce` |
| M3-1 | `Calendar` 事件视图只读月视图配方 | `1bfef6fc` |
| M3-2 | 配方中英示例与移动端指南登记 | `d4d8d64f` |
| M4-1 | 国际化二期 7 语与复数 / 插值评估 | `692a1047` |
| M4-2 | RTL 边界复核（维持不随二期） | `06b9d41a` |
| M5-1 | `xl` 断点与 1536+ 规则评估 | `2b54b357` |
| M6-1 | 矩阵余量 11 页（98 行 / 70 模式 / 28 无规则） | `50ca6bf6` |
| M6-2 | 矩阵计数与模板口径复核 | `fa1a5506` |

- 状态回填：`22d34eeb`（M1）、`ab3a0e92`（全条目提交哈希）。
- 登记：`21b91584`（Phase 52 登记与规划载体同步）。

## 3. 质量门与 CI

- `pnpm test`：**4249 例**全绿。
- `lint:check` / `typecheck` / `typecheck:docs` / `docs:build` / `governance:check` 全绿。
- E2E：`pnpm test:e2e:overlay-flake` **100 / 100**；负向验证（临时回退取消按钮修复）exit 1（96 passed / 4 failed）。
- 文档站：`/guide/mobile` 与 `/en-US/guide/mobile` 的日历事件示例在 390 / 768 / 1024 无横向溢出，选择与月切换交互正常，console error 0。
- 矩阵：`check-mobile-matrix-counts` 98 行 = 70 模式 + 28 无专属规则，中英一致。
- **CI**：master `ab3a0e92` 的 Test run `47097879075` attempt 1 / 2 / 3 连续 success（`Interactive E2E (overlay)` 三次 success）；Security Alerts / Deploy / TODO / CodeQL 同 SHA success。
- **未执行**：全量 `pnpm verify`（按本阶段口径执行了上述等价门）、周级回归与 `pnpm release`（本阶段不发布）。

## 4. Review Gate

- 逐条 RG 工件落于 `artifacts/review-gate/`（本地留存，不入库）：M1-1 / M1-2 合并工件 `standard` Pass；M2-1 `standard` Pass；M3-1 / M3-2 `standard` Pass；M4-1 / M4-2 / M5-1 `standard` Pass；M6-1 / M6-2 `standard` Pass；全条目状态同步 `quick` Pass。
- **共性**：本阶段无 Reject；唯一自动修复为 `tree-select` 内层变量同名触发 `no-shadow`（eslint 零 error）。
- **归档批次 RG**：见本记录 §8。

## 5. 发布口径

- **本阶段不发布**（登记即声明 D2）；归档不触发发布。
- `1.5.0` 于 **2026-11-29** 发布；`1.6.0` 继续积压；任何发包执行前须用户最终授权。

## 6. 长期任务门槛复核（第 56 轮）

- 触发：用户指令「开始归档」，为 Phase 52 收口复核轮。
- 待执行批次 **0 项维持**；未达门槛 → 条件触发 **1 项维持**（表单控件公共 props 契约后续候选）；已判定不纳入 5 项维持。
- 证据（2026-12-03 复测，与第 55 轮逐项一致）：`useLabelAttrs` **23** / `labelAttrs` **21** / 模板级 `:aria-label="label"` **3**（`time-picker.test.ts` 守卫字面量 + `pull-refresh` 状态文案 + `pinch-zoom` 手势区）/ 继承契约 **15** / 含内联同名字段 **66** / `useFocusControl` **4** / `useAttrs()` **20**。
- `node test-results/m3-1/field-shell-overlap.mjs`：四组件共有声明 **0**（input 0 / textarea 1 / input-number 0 / tags-input 17）。
- `pnpm distill:wisdom --check`：活跃 **10 条**（< 20，不触发蒸馏）。
- 结论：Phase 52 零 `src/**` 改动，计数与第 55 轮一致；下次触发点 = 下一次阶段收口 / 发布前。
- 明细已写入 [`recurring.md`](../../plan/recurring.md) §3 第 56 轮。

## 7. 未覆盖边界

- **真机验收**：iOS `dvh` 真实收缩、触摸滚动惯性、OTP 自动填充、`PinchZoom` 真机捏合手感、DragSort 长按体感未执行。
- **跨内核**：Firefox / Safari 的 Pointer Events 与双指手势未实机取证。
- **overlay 稳定性**：三类 flake 已由 CI attempt 1–3 验证；其余 overlay 用例未做全量 repeat 压测。
- **国际化 / RTL / `xl`**：本阶段只评估不实现；二期语言、复数能力、RTL 与宽屏规则均未落地。
- **下游**：`momei` / `dependfix` 仍为 1.4.x；`caomei-auth` 视觉回归未在 CI 覆盖。

## 8. 归档审计

### 8.1 机检

- `check:stage-counts`（无进行中阶段分支）：通过。
- `check:stage-progress`：跳过（无进行中阶段）。
- `check:planning-numbers`：0 处命中。
- `check:archive-index` / `check:archive-sections` / `check:archive-rg-counts` / `check:governance-counts` / `check:governance-records`：通过。
- `docs:check` / `governance:check` / `docs:check:line-count`（382 行）：通过。

### 8.2 人工面

- `todo.md`（当前状态句 / 未完成项汇总，无阶段编号与归档链接残留）、`roadmap.md`（§1 当前态、Phase 52 行、§5 深度归档与压缩次数）、`todo-archive.md`（Phase 52 入窗、Phase 47 迁出、窗口口径与行数）、`archive/index.md`（phase-47 行与迁出时点）、`governance/index.md`（归档记录行）逐处核过；`.session` 两份文件同批更新。

### 8.3 Review Gate

- 归档批次 R1 `standard`：结论见 `artifacts/review-gate/2026-12-03-phase52-archive.md`。
