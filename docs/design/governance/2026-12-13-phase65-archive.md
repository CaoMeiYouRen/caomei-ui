# Phase 65 归档批次（组件能力补强与收口）

- **时间**：2026-12-13 登记，2026-12-13 完成
- **授权**：用户 2026-12-13 就[第五十一轮范围评估](./2026-12-13-next-stage-scope-evaluation-51.md) 裁定：方向 C 组件能力专项；`1.8.0` 本阶段不发布；质量小项全取；单行上传先评估再决定；issue #123 带证据关闭。
- **登记**：[Phase 65 登记批次](./2026-12-13-phase65-registration.md)
- **发布**：**本阶段不发布**；`latest` 维持 `1.7.0`；`1.8.0` 继续等待下一窗口 + 用户明确授权。

## 1. 交付总览

| 主线 | 原子条目 | 交付 | 提交 |
| :--- | :-: | :-: | :--- |
| M1 单行上传字段（评估 → 条件实现） | 2 | 2 / 2（M1-2 no-go 关闭） | `fae71e25` |
| M2 Card filled 独立钩子 | 1 | 1 / 1 | `dcfab63a` |
| M3 质量小项 | 3 | 3 / 3 | `2de33ea2` / `49186c3a` / `0b11c5a3` |
| M4 issue #123 研究与关闭 | 1 | 1 / 1 | `fd5a7294` |
| **合计** | **7** | **7 / 7** | — |

## 2. 逐主线交付

### M1 单行上传字段

- **M1-1 形态评估**（`fae71e25`）：`momei` 仍为唯一同类字段（5 文件 / 7 处）；`caomei-auth` / `caomei-todo` / `dependfix` / `afdian-linker` / `rss-impact-next` 均无同形态字段。Phase 60 M3-1 的「第二个下游且上传编排高度一致」条件未满足 → **维持留下游**，不新增组件。
- **M1-2 条件实现**：以 M1-1 结论关闭，不交付代码。

### M2 Card filled 独立钩子

- **M2-1**（`dcfab63a`）：新增 `--caomei-card-filled-bg`，未设置时回退 `--caomei-card-bg`、再回退 `--caomei-color-bg-elevated`；`outlined` / `elevated` 不消费。E2E 2 passed；`capture:styles` 420 项 0 差异；中英文档与 theming 同步。

### M3 质量小项

- **M3-1 浮层内核注释纠偏**（`2de33ea2`）：注释改为 100 步进、+49/+59/+69、`max(base, 1000 + topLayer × 100)`，与实现一致。
- **M3-2 Release 单测去重**（`49186c3a`）：拆 `verify:static` / `verify:build` / `verify:release`；发布预检单测只跑一次（覆盖率），`release.yml` 与 `manual-release` 同步；契约测试 3 passed。
- **M3-3 E2E CI 登记守卫**（`0b11c5a3`）：`check:e2e-ci-coverage` 接入 `governance:check`；每个 spec 必须归入 PR / gallery / 周回归显式清单；单测 7 passed；仓库 104 个 spec（PR 56 / gallery 4 / 周回归 44）。

### M4 issue #123

- **M4-1**（`fd5a7294`）：复核 P0（README 123 / 首页 69 / getting-started 89 / 导航 5 + 版本）、P1（安装 / 主题入口、侧栏拆分、总览选型、`cell-group` API、Top 20 无障碍）与 P2 门禁全部达标；P2 可选项按提案「可跳过」不阻塞。留证据评论并关闭 issue（COMPLETED）。

## 3. 质量门与验证

| 门禁 | 结果 |
| :--- | :--- |
| `pnpm verify:static` | 通过（lint / lint:css / lint:md / typecheck / typecheck:docs） |
| `pnpm governance:check` | 通过（含新 `check:e2e-ci-coverage`） |
| `pnpm docs:check` | 通过 |
| `pnpm capture:styles` | **420 项 0 差异**（M2 默认值未变） |
| `playwright test test/e2e/card-surface.e2e.ts` | **2 passed** |
| 契约测试 | `release-verify-dedup` **3 passed**；`check-e2e-ci-coverage` **7 passed**；`disclosed-variable-declarations` **5 passed**（CI 首跑发现 Card 回退链旧断言，已同步） |
| `pnpm verify:build` | 通过（M3-2 期间执行，覆盖 Card CSS 后的构建） |
| 全量 `verify` / E2E / 视觉 | 按 2026-12-13 用户口径移交 CI；本阶段未在本地重复执行 |

> 期间发现并修复：`governance:check` 的 `check-docs-git-revision` 拒绝评估记录中的 `v1.7.0..HEAD`，改为 `v1.7.0..2340dcf0`。

## 4. 第 70 轮长期任务门槛复核

- 代码复用：`useLabelAttrs` 23 / `labelAttrs` 21 / 模板级 `:aria-label="label"` 4 / 继承契约 15 / 含内联同名字段 68 / `useFocusControl` 4 / `useAttrs()` 20；与第 69 轮逐项一致。
- 样式重复：`color-mix(in srgb, var(--caomei-color-text) 8%` → 2 文件；field-shell 四组件共有声明 0。
- 结论：待执行批次 0；条件触发 1 项维持；Card 钩子与 E2E 守卫未形成新的重复模式。

## 5. 未覆盖边界

- 未发布 `1.8.0`；发布窗口与授权由用户裁定。
- 未实现 P2 可选项（105 页矩阵文件 / `editLink` / `llms.txt` / 搜索巡检）。
- 未修改下游仓库；单行上传维持留下游。
- `verify:release` 全链路未在本地执行；首次真实执行点为下次周回归 / 发布预检。

## 6. 遗留与后续候选

- `1.8.0` 发布收口（发布说明 / 升级指南 / 审计门禁 / 窗口 + 授权）等待下一窗口。
- 新增 E2E spec 须维护 `check:e2e-ci-coverage` 的三类清单；周回归清单膨胀时可按族拆分。
- P2 可选项如后续需要，另立条目。
- 本地提交未推送（需用户授权）。

## 7. 阶段总结

- **交付**：7 / 7；4 条主线全部闭环；`latest` 维持 `1.7.0`。
- **Review Gate**：逐条 Pass；主要 warning 为单行上传 no-go 口径、`verify:release` 端到端留待 CI、周回归清单维护成本。
- **长期任务**：第 70 轮已执行；待执行 0，条件触发 1 维持。
- **阶段编号**：Phase 65 归档；下一阶段编号待用户裁定。
