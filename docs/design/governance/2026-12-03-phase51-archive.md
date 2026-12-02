# Phase 51 归档批次：移动端第二批、安全收口与移动文档债

> 时间：2026-12-03
> 触发：用户 2026-12-03 指令「开始归档」；Phase 51 的 9 条原子条目全部交付、Review Gate 放行。
> 性质：**归档批次记录**。阶段范围与验收口径的唯一载体仍是 [Phase 51 登记批次](./2026-12-02-phase51-registration.md)；本记录承载归档动作、交付对账、载体同步、发布口径与归档审计。

## 1. 归档范围与动作

- **范围**：登记 **5 条主线 / 9 条原子条目**（构成对账 2 + 2 + 2 + 1 + 2 = 9），**9 条全部交付**；无追加、无移出。
- **入窗**：Phase 51 完整归档块写入 [`todo-archive.md`](../../plan/todo-archive.md)（6 项必填：阶段名称与时间 / 交付与提交 / 质量门 / Review Gate / 未覆盖边界 / 遗留与候选）。
- **迁出**：入窗后主窗口按「最近 5 个阶段」压缩为 **Phase 47 ~ Phase 51**，最早的 **Phase 46** 迁入 [`archive/todo-archive-phases-46.md`](../../plan/archive/todo-archive-phases-46.md)（机械迁移：`../` → `../../`、同目录 `./` → `../`，正文不改写）。
- **归档索引**：`todo-archive.md` 的归档索引扩到 **Phase 0 ~ Phase 46**（补 Phase 46 行）；`archive/index.md` 补 `todo-archive-phases-46.md` 文件行与迁出时点。入窗后主窗口 `docs:check:line-count` 读数 **376 行**（warn 400 以内）。
- **阶段载体**：`todo.md` 切到「当前无进行中阶段」，阶段状态句 / 进度表 / 条目表全部移出；`roadmap.md` §1 与阶段表 Phase 51 行改为「已完成并归档」。
- **`.session` 同步**：`current-task.yaml` 与 `runtime-state.json` 同批切到「无进行中阶段」。

## 2. 交付对账

- **合并记录**：PR #106（`09aa1d99`，M1-1 / M1-2）、#107（`913b9fb2`，M2-1）、#108（`abe702bc`，M2-2 / M3 / M4 / M5）、#109（`2b1a4a9a`，用户反馈的 DragSort / SwipeAction 可用性修复）。
- **分支提交**：M1-1 `45ab7190`、M1-2 `c4a3d0da`、M2-1 `401421b4`、M2-2 `d15f586e` / `0760a45a`、M3-1 `b09f8967`、M3-2 `ddf5ea6f`、M4-1 `b24d0ff8`、M5-1 `22a60c1b`、M5-2 `7b96d6aa`；状态回填 `db522b12` / `b988c3ea` / `b3bf861f` / `8d7451c6`。
- **用户反馈修复**（阶段外、随 #109 合并）：`fd26a447` / `5a60b483`。

| 条目 | 交付 | 提交 / 记录 |
| :--- | :--- | :--- |
| M1-1 | `glob` 覆盖与验证，Dependabot #77 关闭 | `45ab7190` |
| M1-2 | `minimatch` 链清零，PR #105 关闭 | `c4a3d0da` |
| M2-1 | `PinchZoom` 实现与 18 例单测 | `401421b4` |
| M2-2 | `PinchZoom` 文档、示例、E2E 与矩阵 | `d15f586e` / `0760a45a` |
| M3-1 | `SwipeNavigate` 触发判定（未满足） | `b09f8967` |
| M3-2 | `SwipeNavigate` 契约补齐 | `ddf5ea6f` |
| M4-1 | `Signature` / `IndexBar` / `Calendar` 取证 | `b24d0ff8` |
| M5-1 | 矩阵首批 10 页 | `22a60c1b` |
| M5-2 | 矩阵模板口径复核 | `7b96d6aa` |

## 3. 质量门与 CI

- `pnpm test`：**234 文件 / 4248 用例**全绿（含 a11y）。
- `lint:check` / `lint:css:check` / `lint:md:check` / `typecheck` / `typecheck:docs` / `docs:check` / `governance:check` / `build` + `check:build` / `docs:build` 全绿。
- E2E：`pinch-zoom` mobile / tablet / desktop **12/12**；`responsive` 320 档 1/1；SwipeAction / DragSort 定向 28 例。
- **CI**：PR #106 / #107 CI 全绿；PR #108 合并时 Actions 处于 major outage，合并后除 Mergify 外 8 条 check run 陆续回填且全 SUCCESS；PR #109 合并后 8 条 check run 回填，其中 `Interactive E2E (overlay)` 为 **FAILURE**（已知 flake：`popconfirm` 取消按钮 strict mode + `tree-select` 面板几何；116 passed / 2 flaky / 2 failed），非本批改动引入，待 Actions 恢复后复跑确认。master 的 `abe702bc` / `2b1a4a9a` 运行待恢复后补看。
- **未执行**：全量 `pnpm verify`、周级回归与 `pnpm release`（本阶段不发布）。

## 4. Review Gate

- 逐条 RG 工件落于 `artifacts/review-gate/`（本地留存，不入库）：M1-1 `deep` Pass；M1-2 `deep` Pass + `quick` delta Pass；M2-1 `standard` Reject → Pass；M2-2 `standard` Reject → Reject → Pass；M3-1 `quick` R1 Reject → R2 Reject → R3 Pass；M3-2 `quick` Pass；M4-1 `quick` Reject → Reject → Pass；M5-1 `quick` Reject → Reject → Pass；M5-2 `quick` Pass。
- **共性收敛**：M2-2 / M3-1 / M4-1 / M5-1 均在第三轮收敛，主要问题为「载体陈述与源码/阶段状态不一致」「计数漂移」；已新增 `check-mobile-matrix-counts` 守卫防止矩阵计数复发。

## 5. 发布口径

- **本阶段不发布**（登记即声明 D2）；归档不触发发布。
- `1.5.0` 于 **2026-11-29** 发布；`1.6.0` 继续积压；任何发包执行前须用户最终授权。

## 6. 长期任务门槛复核（第 55 轮）

- 触发：用户指令「开始归档」，为 Phase 51 收口复核轮。
- 待执行批次 **0 项维持**；未达门槛 → 条件触发 **1 项维持**（表单控件公共 props 契约后续候选）；已判定不纳入 5 项维持。
- 证据（2026-12-03 复测）：`useLabelAttrs` **23** / `labelAttrs` **21** / 模板级 `:aria-label="label"` **3**（`time-picker.test.ts` 守卫字面量 + `pull-refresh` 状态文案 + `pinch-zoom` 手势区，后两者均非字段契约绕过）/ 继承契约 **15**（字段契约面本轮零改动，沿用第 54 轮）/ 含内联同名字段 **66**（+1 = `pinch-zoom/types.ts` 的 `disabled`）/ `useFocusControl` **4** / `useAttrs()` **20**。
- `node test-results/m3-1/field-shell-overlap.mjs`：四组件共有声明 **0**。
- `pnpm distill:wisdom --check`：活跃 **10 条**（< 20，不触发蒸馏）。
- 结论：计数漂移来自新增 `PinchZoom` 的非字段 `label` 与 `disabled`，不改变条件触发结论；下次触发点 = 下一次阶段收口 / 发布前。
- 明细已写入 [`recurring.md`](../../plan/recurring.md) §3 第 55 轮。

## 7. 未覆盖边界

- **真机验收**：iOS `dvh`、触摸滚动惯性、OTP 自动填充、`PinchZoom` 真机捏合手感、DragSort 长按体感未执行。
- **跨内核**：Firefox / Safari 的 Pointer Events 与双指手势未实机取证。
- **矩阵余量**：11 页（`picker` / `qrcode` / `splitter` / `statistic` / `sticky` / `tag-group` / `tour` / `tree` / `tree-select` / `tree-virtualizer` / `watermark`）未纳入。
- **CI 补证**：PR #108 / #109 合并时 Actions 不可用，master 运行待恢复后补看。

## 8. 归档审计

- **机检**：`check:governance-records` / `check:planning-numbers` / `check:stage-counts`（无进行中阶段分支）/ `check:stage-progress`（跳过）/ `check:archive-index` / `check:archive-sections` / `check:archive-rg-counts` / `check:governance-counts` / `docs:check` / `governance:check` 全绿。
- **人工**：`todo.md` / `roadmap.md` / `todo-archive.md` / `archive/index.md` / 本记录与索引逐处核过；`.session` 同批更新。
- **Review Gate**：归档批次 R1 `standard` Reject（2 blocker / 2 warning / 2 suggest）→ R2 `standard` Pass（0 blocker / 0 warning）；修复点见 `artifacts/review-gate/2026-12-03-phase51-archive.md`。
