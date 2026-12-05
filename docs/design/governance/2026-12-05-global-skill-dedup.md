# 全局技能去重（#114 采纳）

> 日期：2026-12-05
> 来源：caomei-ui issue #114《[提案] 全局技能去重（security-guardian / ui-validator）》，上游提案 `2026-12-05-global-skill-dedup.md`（上游 commit `8821168`）
> 结论：**采纳**

## 1. 决策

- 删除 `.github/skills/security-guardian/` 与 `.github/skills/ui-validator/`，不再在仓库内 vendor 全局同名技能。
- `security-guardian` / `ui-validator` 使用用户级全局 canonical 技能。
- 项目差异只写入 `.ai/overrides/skills/<name>.md`；全局技能缺失时提示安装，不自动安装。
- 允许项目与全局技能同名；禁止在同一仓库重复 vendor，避免版本漂移。

## 2. 迁移映射

| 原位置 | 新位置 | 说明 |
| :--- | :--- | :--- |
| `.github/skills/security-guardian/SKILL.md` | `.ai/overrides/skills/security-guardian.md` | 项目安全面、命令、证据、豁免与反模式；全局四类任务路由与 references 仍适用 |
| `.github/skills/ui-validator/SKILL.md` | `.ai/overrides/skills/ui-validator.md` | 项目入口、端口、断点、证据路径、宿主稳定性、视觉通道与交接 |
| `ui-validator/references/design-audit.md` | `.ai/overrides/skills/ui-validator/design-audit.md` | 十域判据、静态扫描配方与候选分级 |
| `ui-validator/references/findings-report.md` | `.ai/overrides/skills/ui-validator/findings-report.md` | findings 台账、覆盖矩阵与 Gate 结论模板 |
| `ui-validator/references/evidence-record.md` | `.ai/overrides/skills/ui-validator/evidence-record.md` | 验证记录模板与可追溯要求 |
| `ui-validator/references/browser-cookbook.md` | `.ai/overrides/skills/ui-validator/browser-cookbook.md` | 浏览器启动、hydration、滚动条、暗色 / reduced-motion 与文档站选择器 |
| `ui-validator/references/rationale.md` | `.ai/overrides/skills/ui-validator/rationale.md` | 维护者专用；存在理由与删除判据 |

## 3. 引用与治理同步

- `.github/agents/code-reviewer.agent.md`、`.github/agents/ui-validator.agent.md` 改为引用 `.ai/overrides/skills/*.md` 与全局技能。
- `AGENTS.md` §8.2、[AI 资产治理](../../standards/ai-governance.md)、`CLAUDE.md`、`.github/copilot-instructions.md` 写入全局技能 / 覆盖层 / 缺失提示口径。
- `.github/external-skills-registry.json` 增加 `security-guardian` / `ui-validator` 两条全局技能登记。
- `pnpm check:global-skills` 检查用户级目录；`pnpm setup:ai` 只告警；CI `Check global skills` 使用 `--allow-missing` 非阻断检查。
- `pnpm ai:check` 新增覆盖层校验：覆盖文件必须存在，`.github/skills` 不得重复 vendor 同名技能，覆盖目录的 markdown 必须被索引。

## 4. 版本与安装

- 采纳上游 commit：`8821168`；不跟随主分支，升级前复核差异。
- 全局查找目录：`~/.config/opencode/skills`、`~/.copilot/skills`、`~/.claude/skills`、`~/.agents/skills`。
- 项目不自动安装；缺失时输出安装提示，安装动作需用户明确授权。
- 全局安装当前可能未包含上游 `standards/`，技能内 `../../standards/audit-cadence.md` 相对链接可能断开；本项目审计节奏以 [审计规范](../../standards/audit.md) 与 `AGENTS.md` §7.1 为准，覆盖层显式指向项目规范。

## 5. 验证

- `pnpm ai:check`：覆盖层存在、未重复 vendor、覆盖引用已索引。
- `pnpm check:ai-asset-links`：`AGENTS.md`、`.github/**`、`.ai/**` 链接有效。
- `pnpm check:global-skills`：目标用户目录中两个全局技能均存在。
- `pnpm setup:ai`：镜像同步且全局技能检查通过。
- `pnpm lint:md:check`：包含 `.ai/**/*.md`。
- `pnpm exec vitest run scripts/ai/check-global-skills.test.mjs scripts/ai/check-governance.test.mjs`：通过。
- `pnpm test`、`pnpm lint:check`、`pnpm typecheck`、`pnpm build`：通过。
- `pnpm docs:check:links`、`pnpm check:governance-records`、`pnpm check:standards-redundant:strict`：通过。

## 6. 例外与跳过项

- 无本地技能例外；两个同名技能均已删除。
- 不在 CI 安装全局技能；CI 只做非阻断存在性检查。
- 不把全局技能正文复制进仓库；覆盖文件只保留项目差异与项目资料。
- 本记录之前的治理记录按写录时点快照保留，不回改；同日两条当前状态描述随本批同步更新：`2026-12-05-phase55-registration.md` 的资产路径、`2026-12-05-ui-design-audit.md` 的模板路径。它们是当前有效入口，不是历史计数。

## 7. 关联

- [审计策略落地（#113）](./2026-12-05-audit-policy-adoption.md)
- [AI 资产治理](../../standards/ai-governance.md)
- [治理索引](./index.md)
