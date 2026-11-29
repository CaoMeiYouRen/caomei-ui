# Phase 46 归档批次：依赖治理与新组件第三批

> 时间：2026-11-29
> 触发：用户 2026-11-29 裁定「① M1-1 移出阶段 46 转 backlog；② 合并 PR #80；③ 授权 `1.5.0` 发布收口」；随后用户要求「归档阶段 46（18/20，M1 转 backlog 记录在案）」。
> 性质：**归档批次记录**。阶段范围与验收口径的唯一载体仍是 [Phase 46 登记批次](./2026-11-27-phase46-registration.md)；本记录承载归档动作、交付对账、载体同步结论与发布收口。

## 1. 归档范围与动作

- **范围**：登记时点 **7 条主线 / 20 条原子条目**；执行期 M1（可选 peer 结构改进 2 条）按用户裁定移出至 [Backlog](../../plan/backlog.md) §1.6，**归档口径 6 条主线 / 18 条原子条目**（构成对账 2 + 2 + 4 + 4 + 4 + 2 = 18）：M2 许可证策略门禁 2 / M3 版本升级影响面 2 / M4 浮层与文档收口 4 / M5 Editable·TagGroup 4 / M6 TreeVirtualizer·Picker 4 / M7 Sticky 2。
- **入窗**：Phase 46 完整归档块写入 [`todo-archive.md`](../../plan/todo-archive.md)（含 6 项必填：阶段名称与时间 / 交付内容与提交记录 / 质量门 / Review Gate / 未覆盖边界 / 遗留与后续候选）。
- **迁出**：入窗后主窗口按「最近 5 个阶段」压缩为 **Phase 42 ~ Phase 46**，最早的 **Phase 41** 迁入 [`archive/todo-archive-phases-41.md`](../../plan/archive/todo-archive-phases-41.md)（机械迁移：`../` → `../../`、同目录 `./` → `../`，正文不改写）。
- **归档索引**：`todo-archive.md` 的归档索引扩到 Phase 0 ~ Phase 41 并补 Phase 41 行；`archive/index.md` 补 `todo-archive-phases-41.md` 文件行与 2026-11-29 迁出时点。

## 2. 交付对账

- **18 条全部交付**。提交区间：`0f4787c2..bfe0f884`（PR #80 merge commit），共 **29 个提交**（18 条条目的实现 + 文档成对提交、4 条 `docs(plan)` 状态同步、1 条 qrcode 直接依赖改造 + 1 条其文档、1 条治理记录），逐条提交见归档块内联标注。
- **qrcode 直接依赖收口**（用户裁定后追加）：`00c9f6bb`（依赖形态 + 摇树门禁）与 `9761cffb`（文档与治理记录），见 [qrcode 直接依赖记录](./2026-11-29-qrcode-direct-dependency.md)。
- **PR #80**：27 + 2 个提交经 CI 全绿后以 **merge commit `bfe0f884`** 合并（非 force）；CI 结果：Quality pass、Test & Build pass、Visual pass、CodeQL pass、Mergify Summary pass。

## 3. 载体同步

| 载体 | 动作 |
| :--- | :--- |
| `docs/plan/todo.md` | 切到「当前无进行中阶段」；移除进度表与条目表；未完成项汇总改写（可选 peer 剩余两族 / 真机验收 / 发布收口） |
| `docs/plan/roadmap.md` | §1 当前态改为「当前无进行中阶段」+ Phase 46 已完成并归档（18 条，M1 移出）；阶段表 Phase 46 行改为「2026-11-27 登记、2026-11-29 完成并归档」 |
| `docs/plan/todo-archive.md` | Phase 46 块入窗；Phase 41 迁出；主窗口口径句改为 Phase 42 ~ Phase 46 |
| `docs/plan/archive/index.md` | 补 `todo-archive-phases-41.md` 文件行与 2026-11-29 迁出时点 |
| `docs/plan/backlog.md` | 新增「可选 peer 结构改进（chart / editor 两族）」候选（含 A / B / C 三案与建议 C）；`1.5.0` 发布收口行标记为「已授权执行（2026-11-29）」 |
| `docs/design/governance/index.md` | 登记本归档记录一行 |
| `.session/` | 切到「无进行中阶段」（gitignored，不入库） |

## 4. 发布收口（`1.5.0`）

- **授权**：用户 2026-11-29 明确授权；按[发布指南](../../guide/release.md)经 `release.yml`（`workflow_dispatch`）执行，semantic-release 由 OIDC Trusted Publishing 发布，无需本地 npm token。
- **版本推断**：本批提交含多个 `feat(...)`，semantic-release 预期推断为 **minor → `1.5.0`**。
- **执行结果**：见 §6（本轮执行后回填）。

## 5. Review Gate

- **登记批次**：R1 ~ R3 `Pass`（见登记批次 §6）。
- **逐条**：18 条各自的 Review Gate 工件落于 `artifacts/review-gate/2026-11-2*-phase46-*.md`（本地留存，不随仓入库），结论均为 `Pass`，0 blocker。
- **qrcode 直接依赖**：`artifacts/review-gate/2026-11-29-qrcode-direct-dependency.md` → `standard` `Pass`（0 blocker / 3 warning）。
- **归档批次（本记录）**：见 §7。

## 6. 发布收口结果

- **发布**：`release.yml` run `46224427115` → **success**（`workflow_dispatch`，OIDC Trusted Publishing，无需本地 token）；semantic-release 由 `feat` 提交推断为 **`1.5.0`**，发布提交 `977a4bc1 chore(release): 1.5.0 [skip ci]`。
- **产物**：npm `dist-tags.latest` = **`1.5.0`**；`npm view caomei-ui@1.5.0 dependencies.qrcode` = `^1.5.4`（直接依赖已随包发布）；tag `v1.5.0` 已推；GitHub Release `v1.5.0` 已建（非 draft）。
- **下游兼容 dispatch**（发布成功后自动触发，run `46225224941`）：`dependfix` success、`momei` success（含新增的关键流 + 视觉两步）、`caomei-auth` **failure** —— 根因是该仓视觉脚本 rsync 到固定路径 `/tmp/opencode/...`（runner 上不存在）。已补 `mkdir -p /tmp/opencode`（PR #82，merge `b911791b`）；重跑 `46226433350` 后失败面变为该仓 `test:visual` 内部重新安装时的 `ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION`（其 `.npmrc` 的发布年龄策略拒绝刚发布的版本），本工作流在不改下游的前提下无法绕过 → 按既定口径把 `caomei-auth` 的视觉回归登记为**未覆盖 + 风险**（PR #83），其关键流此前已因无 e2e 脚本登记为未覆盖。
- **发布未回滚**：`1.5.0` 已发布且产物校验正常；失败面是下游 CI 环境策略，非本库缺陷（同 run 的 dependfix / momei 证明兼容）。

## 7. 归档批次 Review Gate

- **R1（`quick`，2026-11-29）**：**Pass** —— 0 blocker；1 warning（`docs-integrity` 提示 `todo.md` 的 H1/H2 由 4 降为 3，属归档预期缩减）。首跑被 `check-stage-counts` 的 `phase-state-residue`（状态段含阶段编号与归档链接）与 6 处链接深度问题拦下，均已修复并复跑 `governance:check` 全绿。
- **发布后修复两批**：`ci/downstream-visual-tmpdir`（`quick` Pass）与 `ci/caomei-auth-visual-policy`（`quick` Pass），结论与证据分别见 `artifacts/review-gate/2026-11-29-downstream-visual-tmpdir.md` 与本条。
