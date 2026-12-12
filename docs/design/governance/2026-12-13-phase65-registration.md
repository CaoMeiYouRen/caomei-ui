# Phase 65 登记批次（组件能力补强与收口）

- **授权**：用户 2026-12-13 在第五十一轮范围评估的决策表单中选择：**方向 C 组件能力专项**；`1.8.0` **本阶段不发布**；质量小项 C5 / C6 / C7 全取；单行上传字段**先评估再决定**；issue #123 **带证据关闭**（备注：需要研究并处理）。
- **阶段**：**组件能力补强与收口**；编号 **Phase 65**（上一阶段 Phase 64 已归档，编号 +1）。
- **前置**：Phase 64 已归档（12 / 12）；`latest` = `1.7.0`；`HEAD` / `origin/master` = `2340dcf0`，CI 全绿；`nextAudit` 2026-12-18；第五十一轮评估见 [评估记录](./2026-12-13-next-stage-scope-evaluation-51.md)。
- **发布**：**本阶段不发布**。按[发布指南 §1](../../guide/release.md)：仅窗口日 / 特别授权才考虑，任何 release 触发须用户明确授权；Phase 63 / 64 的能力继续等待下一窗口。

## 1. 范围

单行上传字段（评估 → 条件实现）+ Card filled 独立钩子 + 质量小项（浮层注释、Release 单测去重、E2E CI 登记守卫）+ issue #123 研究与关闭。**4 条主线 / 7 条原子条目**（2 + 1 + 3 + 1 = 7；其中 M1-2 为条件条目）。

## 2. 原子条目

| 条目 | 重要 / 紧急 | 验收口径 | 文件面 | 依赖 |
| :--- | :-: | :--- | :--- | :--- |
| M1-1 单行上传字段形态评估 | 3 / 2 | 对照 `momei/components/app-uploader.vue`、`FileUpload` 的 `advanced` / `basic`、`InputGroup` 组合；给出 go / no-go、若 go 的 API（props / slots / events / attrs 落点）、文件面与迁移说明；只评估，不写实现 | `docs/design/governance/**`、`src/components/file-upload/**`（只读）、下游仓只读 | 无 |
| M1-2 单行上传字段条件实现 | 3 / 2 | 仅当 M1-1 判 go：实现组件 / 变体 + 导出 + 10 语 locale（如需）+ 中英文档与示例 + 单测 / 定向 E2E；no-go 时以 M1-1 结论关闭，不交付代码 | `src/components/**`、`src/index.ts`、`src/locale/**`、`docs/components/**`、`docs/examples/**`、`test/**` | M1-1 go |
| M2-1 Card filled 独立钩子 | 2 / 1 | 新增 `--caomei-card-filled-bg`，回退链保持 `var(--caomei-card-filled-bg, var(--caomei-card-bg, var(--caomei-color-bg-elevated)))`；既有 `--caomei-card-bg` 覆盖语义不变；`capture:styles` 0 差异；补计算样式断言与中英文档 | `src/components/card/**`、`docs/components/card.md`、`docs/i18n/en-US/components/card.md`、`docs/design/theming.md`、`test/**` | 无 |
| M3-1 浮层内核注释纠偏 | 2 / 1 | `src/_shared/overlay-layer.ts` 文件头改为实现口径（`LAYER_STEP = 100`、锚定 +49 / +59 / +69、Toast `max(base, 1000 + topLayer × 100)`）；无行为变更 | `src/_shared/overlay-layer.ts` | 无 |
| M3-2 Release 单测去重 | 2 / 2 | 发布预检链路单测只跑一次，且 `verify` 静态 / 构建 / 文档门禁与覆盖率门禁全部保留；给出改动前后命令序列与耗时口径；若无法在不降低门禁的前提下低风险实现，出 no-go 结论并转 Backlog | `.github/workflows/release.yml`、`scripts/release/manual-release.mjs`、`package.json`、`docs/guide/release.md` | 无 |
| M3-3 E2E spec 的 CI 登记守卫 | 2 / 2 | 机检 `test/e2e/*.e2e.ts` 与 PR 门禁 / 周回归 / 显式排除清单的对应关系；新增 spec 未登记即失败；负向 fixture 证明判别力；接入 `governance:check` | `scripts/governance/**`、`test/e2e/**`、`.github/workflows/test.yml`、`package.json` | 无 |
| M4-1 issue #123 研究与关闭 | 3 / 2 | 复核 Phase 64 交付面（P0 / P1 / P2）与提案的 1 warning / 3 suggest 残余；在 issue 留证据评论并关闭；残余项转 Backlog 或登记后续 | `docs/design/governance/**`、GitHub issue #123 | 无 |

**构成对账**：**4 条主线 / 7 条原子条目**（2 + 1 + 3 + 1 = 7）。

## 2.1 主线范围与最小验收

- **M1 单行上传**：先评估、后决定；最小验收 = 评估结论有证据、有 API / 文件面或 no-go 理由；不把「评估」写成实现承诺。
- **M2 Card 钩子**：非破坏性优先；最小验收 = 新钩子可用、旧钩子仍生效、计算样式 0 差异、文档同步。
- **M3 质量小项**：三项独立提交；最小验收 = 每项有判别力证据或明确的 no-go 结论。
- **M4 issue #123**：研究与处置一体；最小验收 = 交付面复核、残余项归属、issue 关闭并回链。
- **发布**：不作为条目；本阶段不触发 release。

## 3. 非目标

- 不发布 `1.8.0`；不触发 Release workflow / `pnpm release`。
- 不做 RTL、`CommandMenu`、真机验收、分组动态测量、Image 交互态基线。
- 不修改下游仓库；单行上传只做库侧评估 / 实现，不替 `momei` 迁移。
- 不新增运行时依赖；不做破坏性 API；不改变 `--caomei-card-bg` 的既有语义。
- 不重写 `FileUpload` 既有 `advanced` / `basic` 形态；单行字段以新增变体或独立组件承载，形态由 M1-1 决定。

## 4. 容量与批次

- 7 条原子条目，单条 ≤10 文件 / ≤800 行；M1-2 若实现超阈值，按「组件 / 文档示例 / 测试」拆批。
- 建议顺序：M1-1 →（go 时）M1-2 → M2-1 → M3-1 → M3-2 → M3-3 → M4-1。
- M1-1 / M3-2 若判 no-go，先出结论并回报，不直接扩面。

## 5. 下游影响

- 单行上传字段若落地，`momei` 可在后续窗口评估替换自建 `app-uploader.vue`；本阶段只读。
- Card 钩子为新增覆盖点，不改变既有覆盖行为；下游无需迁移。
- 质量小项只影响本仓 CI / 发布链，不影响运行时。
- issue #123 关闭为仓库协作动作，已由用户 D5 授权。

## 6. 载体同步

- `docs/plan/todo.md`（Phase 65 进度表与 7 条原子条目）、`docs/plan/roadmap.md`（§1 当前态 + 阶段表）、`docs/plan/backlog.md`（移出 Card filled 钩子与 E2E CI 登记守卫）、`docs/design/governance/index.md`、`.session` 同批更新。

## 7. 风险

| 风险 | 处置 |
| :--- | :--- |
| 单行上传评估结论为 no-go，阶段产出缩水 | M1-1 先出结论；no-go 时以评估记录收口，不强行实现 |
| Card 钩子改变下游覆盖语义 | 回退链保持旧钩子优先生效；`capture:styles` 0 差异 + 新旧覆盖双断言 |
| Release 去重触碰发布链 | 只改预检编排，不改 publish / 门禁语义；给出前后命令序列与 no-go 出口 |
| E2E CI 守卫误报特殊 spec | 显式排除清单 + 反向校验（排除项必须存在）；负向 fixture |
| issue #123 关闭过早 | 先逐项复核 P0 / P1 / P2 与提案残余，再评论关闭 |
