# 审计策略落地（#113 部分采纳）

> 日期：2026-12-05
> 来源：caomei-ui issue #113《[提案] 审计节奏与触发（安全 / UI）》，上游提案 `2026-12-05-audit-cadence.md`（上游 commit `8821168`）
> 结论：**部分采纳**
> 关联：#114 全局技能去重仍待单独裁定，不在本记录范围。

## 1. 用户裁定

1. 接受 `important` + `public-web`。
2. 周 / 月调度基于 OpenChamber 定时任务；GitHub Actions 当前未接入 OpenCode，不能调用 AI 能力。若接入 `regression-weekly.yml`，只能跑静态分析脚本。
3. 审计摘要路径采用 `docs/design/governance/`，原始证据落 `test-results/`。
4. `blocker` 阻断 release。
5. 接受每周“轻量巡检 + 定向审计”；当前迭代较快，每次发版前至少一次 UI 审计。
6. 授权修改 `AGENTS.md`。

## 2. 落地内容

| 项 | 载体 |
| :--- | :--- |
| 审计参数表 | `AGENTS.md` §7.1 |
| 项目执行口径 | [审计规范](../../standards/audit.md) |
| 机读状态 | `docs/design/governance/audit-state.json` |
| 发版门禁脚本 | `scripts/governance/check-audit-gate.mjs` |
| CI 接入 | `.github/workflows/release.yml` 的 `Audit evidence gate` |
| 手动发布接入 | `scripts/release/manual-release.mjs` 的 `preflight` / `publish` |
| 周 / 月调度 | OpenChamber 定时任务：`caomei-ui 周审计（轻量 + 定向）` / `caomei-ui 月度深度审计` |
| 周期台账 | [长期任务](../../plan/recurring.md) §2.3 |
| findings 同步 | [Backlog](../../plan/backlog.md) §1.6、[待办事项](../../plan/todo.md) 未完成项汇总 |

## 3. 门禁语义

`pnpm check:audit-gate` 从 `audit-state.json` 读取以下状态：

- `findings` 中 `releaseBlocking: true` 且状态不是 `verified` → 阻断；
- `lastReleaseUiAudit` 缺失、结论不是 `Pass`、深度不是 `standard` / `deep`、记录文件不存在、`revision` 缺失或不是 HEAD 祖先 → 阻断；
- `lastReleaseUiAudit` 早于最近一次发布 tag，或距今天超过 7 天（脚本常量）→ 阻断；
- `tier` / `externalExposure` 与本项目声明不一致，或 `confirmedBy` / `confirmedAt` / `evidencePath` 缺失、非法 → 阻断。

`warning` 若 `releaseBlocking: false`，可登记为 follow-up，不阻断发布。当前 `UI-B01` / `UI-B02` 为 `releaseBlocking: true`；`UI-W03` 虽按用户指令列入下一阶段必修，但严重级为 warning，状态中保持 `releaseBlocking: false`，不单独阻断 release。

## 4. 当前状态

- 最近一次 UI 审计：`2026-12-05`，`deep`，结论 `Reject`；记录见 [UI 设计审计](./2026-12-05-ui-design-audit.md)。
- 该次 findings 已由 Phase 55 全部修复并交付：`UI-B01` / `UI-B02`（命中区）、`UI-W01`（Button 行高）、`UI-W02`（Password 示例 label）、`UI-W03`（Stepper 窄屏）。提交与 E2E / 视觉证据见 [Phase 55 归档](./2026-12-05-phase55-archive.md)。
- `audit-state.json` 中五项状态为 `fixed`，尚未完成新的 `standard` / `deep` UI 审计复验；`lastReleaseUiAudit.result` 仍为原审计的 `reject`。
- 发布阻断项：`UI-B01` / `UI-B02` 在 `verified` 前仍阻断 release；`UI-W03` 为必修 warning，不阻断 release。
- 安全基线：尚无 `security-guardian` 专项审计记录；现有每日安全告警与周级 `pnpm audit` 不计为专项审计。首次周审计补基线。
- 因此 `pnpm check:audit-gate` 当前应失败：`UI-B01` / `UI-B02` 为 `fixed` 但未 `verified`，且 `lastReleaseUiAudit.result` 为 `reject`。完成新的发版前 UI 审计、把 findings 更新为 `verified` 且 `lastReleaseUiAudit.result = pass` 后才放行。

## 5. 跳过项

- 不新增独立 GitHub Actions cron；AI 审计由 OpenChamber 定时任务执行。
- 不在 GitHub Actions 中安装或调用全局技能。
- 不把上游 `audit-cadence.md` 正文抄进本仓规范；只保留项目参数与执行口径。
- 不对已发布的 `1.6.0` 追溯执行新门禁。
- 不要求每周全量 `deep`；每周轻量 + 定向，每月至少一次 `deep`。

## 6. 验证

- `pnpm check:audit-gate --today=2026-12-05 --last-release=2026-12-05`：预期 exit 1，列出 `UI-B01` / `UI-B02`（`fixed` 未 `verified`）与 `lastReleaseUiAudit.result`。
- `pnpm exec vitest run scripts/governance/check-audit-gate.test.mjs scripts/release/manual-release.test.mjs`：门禁与手动发布门禁顺序用例通过。
- `pnpm ai:check`、`pnpm check:ai-asset-links`、`pnpm check:governance-records`、`pnpm lint:md:check`：文档与治理资产校验通过。
- OpenChamber 定时任务已创建并经 `schedule.list` 核对：`caomei-ui 周审计（轻量 + 定向）`（weekly，每周五 09:00，Asia/Shanghai）与 `caomei-ui 月度深度审计`（cron `0 9 1 * *`，Asia/Shanghai）均为 enabled；下次运行分别为 2026-12-11 09:00 与 2027-01-01 09:00。

## 7. 规模与拆分

本批为「审计策略 + 发版门禁」单一逻辑变更，超出规划规范的默认任务粒度。拆分会在仓库内留下「规范已声明门禁但脚本不存在」或「门禁已接入但规范未落地」的不可运行中间态；门禁脚本、测试与发布接入相互引用，故按单批交付。增量以新增门禁脚本与测试为主，文档部分按单一事实源收敛（参数只在 `AGENTS.md` §7.1 声明）。

## 8. 关联

- [审计规范](../../standards/audit.md)
- [发布指南](../../guide/release.md)
- [UI 设计审计（2026-12-05）](./2026-12-05-ui-design-audit.md)
- [治理索引](./index.md)
