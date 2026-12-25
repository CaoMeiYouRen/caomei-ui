# Phase 68 登记批次（下游兼容扩面与可选 API 判定）

- **授权**：用户 2026-12-25 通过收件箱决策卡（`dig_963799ec` / `dec_80c0f3fd`）选择**「方案 B + 两仓最低面扩面（推荐）」**；同日登记为本阶段。
- **阶段**：**下游兼容扩面与可选 API 判定**；编号 **Phase 68**（上一阶段 Phase 67 已归档，已有最大编号 + 1）。
- **前置**：Phase 67 已归档（4 条主线 / 9 条原子条目，9 / 9；不发布）；`latest` = `1.9.0`（2026-12-20 发布）；`v1.9.0..HEAD` 43 个未发布提交（`origin/master` 42 + 本地 1 个周审计记录）；工作区干净；open issue / PR = 0 / 0；open 安全告警 0；2026-12-25 周回归 success、周审计 `standard` Pass（`nextAudit` = 2027-01-01）。
- **发布**：**本阶段不发布**。按[发布指南 §1](../../guide/release.md)，任何 release 触发须用户明确授权；本阶段改动随下一次授权窗口发布。
- **口径**：方案 B 固定原子（M1-1 / M1-2 / M1-3 / M2-1）+ Compat 两仓（`rss-impact-next` / `afdian-linker`）最低 `typecheck` + `build` 扩面；可选 API N9 / N4 / N10 / N11 / N2 / N3 全部留 Backlog（0 项达到 ≥2 家明确需求，不实现）；`Drawer` 视觉盒条件项未触发（维持条件项）；`caomei-todo` 首次 `workflow_dispatch` 需单独用户授权，本次不做；方案 B 可选 M1-4（下游候选池同步）未纳入本次授权，不自动启动。

## 0. 用户裁定（2026-12-25）

| 项 | 裁定结果（已确认） | 本阶段落地 |
| :--- | :--- | :--- |
| 方案 | **方案 B + 两仓最低面扩面（推荐）** | 登记 Phase 68；2 条主线 / 4 条原子条目 |
| Compat 扩面 | `rss-impact-next` / `afdian-linker` 接入最低 `typecheck` + `build` | M1-1：矩阵登记、工作流头与发布指南 §10 中英未覆盖登记、契约测试同步；关键流 / 视觉不发散 |
| 可选 API | N9 / N4 / N10 / N11 / N2 / N3 全部留 Backlog（不实现） | 仅更新 Backlog 裁定记录；不新增 API |
| `Drawer` 条件项 | 未触发，维持条件项 | 不纳入本阶段 |
| `caomei-todo` 首跑 | `workflow_dispatch` 需单独用户授权，本次不做 | 本阶段不触发任何 dispatch |
| 发布 | 不发布 / 不发包 | 不触发 release / npm / tag |

## 1. 范围

Phase 67 后的下游兼容扩面与可选 API 判定：**2 条主线 / 4 条原子条目**（构成对账 3 + 1 = 4）。

- **M1 下游联动与兼容扩面（3 条）**：Compat 两仓最低面接入（M1-1）、7 家下游升级反馈回收与快照同步（M1-2）、`local-super-agent` 身份与 1.8/1.9 升级只读确认（M1-3）。
- **M2 可选 API 多仓判定（1 条）**：N9 / N4 / N10 / N11 / N2 / N3 判定表与 D2 条件记录（M2-1）。

## 2. 原子条目

| 条目 | 重要 / 紧急 | 验收口径 | 文件面 | 依赖 |
| :--- | :-: | :--- | :--- | :--- |
| M1-1 `Downstream Compat` 扩面至 `rss-impact-next` / `afdian-linker`（两仓最低 `typecheck` + `build`） | 3 / 2 | 两仓公开可检入 / 默认 `master` 已只读确认；矩阵新增两仓最低面（`setup` / `typecheck` / `build`，`critical-command` / `visual-command` 留空）；工作流头与发布指南 §10 中英按仓登记未覆盖原因与风险；契约测试同步；不修改下游、不触发真实 run | `.github/workflows/downstream-compat.yml`、`test/contracts/downstream-compat-matrix.test.ts`、`docs/guide/release.md`、`docs/i18n/en-US/guide/release.md`、`docs/design/governance/**` | 无（预检见 [2026-12-25 方案 B 预评估](../../plan/drafts/2026-12-25-round2-plan-b-preassessment.md) §2） |
| M1-2 7 家下游升级反馈回收与快照同步 | 2 / 1 | 只读回收 7 家最新版本 / HEAD / 工作区 / 升级状态与 workaround 残留，记录时点与 SHA，不把未升级写成已解决；同步 Backlog §1.8 与快照记录 | `docs/design/governance/**`、`docs/plan/backlog.md`、`docs/plan/drafts/**` | 无 |
| M1-3 `local-super-agent` 身份与 1.8/1.9 升级只读确认 | 2 / 1 | 只读确认正式下游身份 / remote、升级阻碍与 workaround 迁移点；无 remote 不接入 Compat；结论落记录，不改下游 | `docs/design/governance/**`、`docs/plan/backlog.md` | 无 |
| M2-1 可选 API 多仓判定表与 D2 条件记录 | 3 / 2 | 对 N9 / N4 / N10 / N11 / N2 / N3 逐项汇总 7 家证据、现有 workaround、≥2 家或明确需求、最小 API 与风险、升 / 留 / 弃建议；D2 按条件项记录；不实现 API | `docs/design/governance/**`、`docs/plan/backlog.md` | 无 |

**构成对账**：**2 条主线 / 4 条原子条目**（3 + 1 = 4）。

## 2.1 主线范围与最小验收

- **M1 下游联动与兼容扩面**：最小验收 = 两仓最低面登记 + 未覆盖 / 风险口径 + 契约测试通过 + 7 家只读快照 + `local-super-agent` 结论；不修改下游、不触发 dispatch；关键流 / 视觉不发散（浏览器安装 / 字体环境不在本阶段）。
- **M2 可选 API 多仓判定**：最小验收 = 6 项逐项证据 / 判定表 + D2 条件项记录；不实现任何 API、不改 Backlog 候选裁决为已实现。
- **发布**：不作为条目；本阶段不触发 release / 发布（须另行授权）。

## 3. 非目标

- 不发布 / 不发包 / 不创建 tag；不触发 `workflow_dispatch`（含 `caomei-todo` 首跑）。
- 不纳入可选 API 实现（N9 / N4 / N10 / N11 / N2 / N3）；不纳入 `Drawer` 视觉盒条件项；不纳入 D2 面板 `visualViewport` 重定位。
- 不修改下游仓库；不改 Downstream Compat 的浏览器安装 / 字体能力（关键流 / 视觉按未覆盖登记，另立切片需用户授权）。
- 不修改 `AGENTS.md`；不改运行时代码 / 依赖 / 公共 API；不做真机验收。
- 方案 B 可选 M1-4（下游候选池同步）未纳入本次授权，不自动启动。

## 4. 容量与批次

- 4 条原子条目，单条 ≤10 文件 / ≤800 行；优先顺序 **M1-1 → M1-2 → M1-3 → M2-1**。
- 本轮先完成 **M1-1**；剩余 M1-2 / M1-3 / M2-1 如未在本轮完成，如实汇报并保留在 `todo.md` 当前阶段，不预写已交付。

## 5. 下游影响

- `rss-impact-next` / `afdian-linker` 纳入 Downstream Compat 最低面；首次真实 run 待下一次用户授权 `workflow_dispatch` 或未来发布自动触发；关键流 / 视觉未覆盖项按工作流头与发布指南 §10 登记。
- 其余下游（`caomei-auth` / `momei` / `dependfix` / `caomei-todo` / `local-super-agent`）只读回收，不修改。
- 所有下游动作仅在本仓记录，不修改下游仓库。

## 6. 载体同步

- `docs/plan/todo.md`（Phase 68 当前阶段、阶段进度表与 4 条原子条目）、`docs/plan/roadmap.md`（§1 当前态 + 阶段表 Phase 68 行）、`docs/plan/backlog.md`（移出 Compat 扩面候选；可选 API 与 Drawer 维持裁定记录）、`docs/design/governance/index.md`（本登记批次与 M1-1 记录）、`docs/plan/drafts/2026-12-25-round2-plan-b-preassessment.md` 与 `2026-12-24-next-stage-planning.md`（决策落地指针）、`.session` 同批更新。

## 7. 风险

| 风险 | 处置 |
| :--- | :--- |
| 两仓未在真实 upstream runner 运行：Node `lts/*` 与 engines 匹配、pnpm 11 版本、`typecheck` / `build` 实际结果未验证 | 首次真实 run 留待用户授权 dispatch 或未来发布；失败按下游 revision 归因；本阶段不触发 run |
| 关键流 / 视觉未覆盖被读成已覆盖 | 矩阵留空 + 工作流头与发布指南 §10 逐仓登记原因与风险；契约测试锁定字段存在 |
| `afdian-linker` 工作区在途变更、下游继续推进 | 只读快照记录时点与 SHA；不在下游工作区执行构建；真实 run 前重新核对 |
| `caomei-todo` 首跑被误触发 | 本阶段不触发任何 dispatch；需用户单独授权 |
| 范围蔓延到可选 API / Drawer / 浏览器能力 | 写入 §3 非目标；固定原子仅 4 项；`todo.md` 明确状态 |

## 8. Review Gate

- 独立 Review Gate（含安全视角，`standard`）：**Pass**（R1 计数：blocker 0 / warning 1 / suggest 4；工件 `artifacts/review-gate/2026-12-25-phase68-m1-1-review.md`）。
- W1（`.session` 未同步）已回填；S1–S4 已随 M1-1 修正（`afdian-linker` pnpm 口径、工作区时点性表述、Backlog 空格、契约测试 6 条目长度），复核确认见工件。
