# Phase 69 登记批次（下游 1.9.1 联动与 Compat 能力评估）

- **授权**：用户 2026-12-30 选定 [2026-12-30 下一阶段规划评估](../../plan/drafts/2026-12-30-next-stage-planning.md) **方案 A：5 个固定原子 + 1 个可选原子**；同日登记为本阶段。
- **阶段**：**下游 1.9.1 联动与 Compat 能力评估**；编号 **Phase 69**（上一阶段 Phase 68 已归档，已有最大编号 + 1）。
- **前置**：Phase 68 已归档（2 条主线 / 4 原子，4 / 4；不发布）；`latest` = `1.9.1`（2026-12-26 发布，tag `v1.9.1` = `e21a866a`）；本地 `master` HEAD = `5169eb85`（`origin/master` = `695d0a16`，本地 ahead 1 个规划草案提交，未 push）；工作区干净；`v1.9.1..695d0a16` 3 个未发布 `chore(deps)` 安全 override 提交；open issue / PR = 0 / 0；open 安全告警 = 0 / 0；`lastUiAudit` / `lastSecurityAudit` = 2026-12-26 standard pass、`lastReleaseUiAudit` = 2026-12-26 standard pass、`nextAudit` = 2027-01-01；2026-12-30 快照 7 家下游均已在 1.9.1。
- **发布**：**本阶段不发布、不预排 1.9.2**；任何 Release / 发布 / 打包须用户另行明确人工授权，且满足发布窗口与 ≥5 天间隔；本阶段不触发 release / workflow_dispatch / tag / push。
- **口径**：方案 A = 5 固定原子（M1-1 ~ M1-4、M2-1）+ 1 可选原子（M2-2，仅在 M2-1 评估明确满足条件且低风险可验证时实施；否则停止并报告条件不满足项）。可选 API 六项、`Drawer` 视觉盒、D2、真机、RTL、`DatePicker` 禁用日期、Rating 其他形态、长尾组件 / `CommandMenu` 等维持 Backlog / 条件项，不启动实现。

## 0. 用户裁定（2026-12-30）

| 项 | 裁定结果 | 本阶段落地 |
| :--- | :--- | :--- |
| 方案 | **方案 A：5 固定原子 + 1 可选** | 登记 Phase 69；2 条主线 / 5 条固定原子，M2-2 可选条件项另记 |
| Compat 关键流 / 视觉 | M2-1 先评估；M2-2 仅在评估结论明确满足条件且低风险可验证时实施，否则记录条件不满足项 | M2-1 评估报告；M2-2 默认保持未激活 |
| 可选 API 六项 | 只做复核与结论，维持 Backlog / 不启动 | M1-4 复核记录；不改 API / Backlog 裁决 |
| 未授权项 | `Drawer` / D2 / 真机 / RTL / `DatePicker` / Rating / 长尾 / `CommandMenu` 等不启动 | 非目标与执行边界 §3 |
| 发布 | 不发布、不预排 1.9.2 | 不触发 Release / tag / push / dispatch |

## 1. 范围

1.9.1 发布成功与 7 家下游全部升级到 1.9.1 后的下游联动与 Downstream Compat 能力评估：**2 条主线 / 5 个固定原子条目**（构成对账 4 + 1 = 5）；另有 **1 个可选原子（M2-2）** 仅在条件满足时实施。

- **M1 下游 1.9.1 联动与反馈回收（4 条固定）**：7 家下游 1.9.1 使用反馈回收（M1-1）、Compat 1.9.1 首跑复盘（M1-2）、`local-super-agent` 边界 / 身份 / remote 观察（M1-3）、可选 API 六项复核（M1-4）。
- **M2 Compat 关键流与视觉能力评估（1 条固定 + 1 条可选）**：M2-1 评估（固定）；M2-2 条件实施（可选，不计入固定原子；默认不启动）。
- **顺带核查（不计入原子）**：1.9.1 后 3 个未发布 `chore(deps)` 安全 override 提交与 `Dependabot Updates` failure run `52677151156` 只读核查；记录 `2027-01-01` 月度 `deep` 审计安排；不预排 1.9.2。由批次 2 交付记录承接，不占阶段原子。

## 2. 原子条目（固定）

| 条目 | 重要 / 紧急 | 验收口径 | 文件面 | 依赖 |
| :--- | :-: | :--- | :--- | :--- |
| M1-1 7 家下游 1.9.1 使用反馈回收 | 3 / 2 | 只读回收 caomei-auth / momei / dependfix / caomei-todo / afdian-linker / rss-impact-next / local-super-agent 的 1.9.1 升级提交、workaround 收敛 / 保留、反馈与证据（记录逐仓 SHA / 时点）；不修改下游、不把未验证写成已解决 | `docs/design/governance/**` | 无 |
| M1-2 Downstream Compat 1.9.1 首跑复盘 | 3 / 2 | 复盘 run `51958375593` 6 仓成功证据、覆盖与缺口（关键流 / 视觉未覆盖项）、可增益项与风险；只读，不改 workflow / 不触发 run | `docs/design/governance/**` | 无 |
| M1-3 `local-super-agent` 边界 / 身份 / remote 观察 | 2 / 1 | 只读确认 ^1.9.1 升级后 remote / 身份仍缺、workaround 迁移 / 保留状态；明确不纳入 Compat；不修改下游 | `docs/design/governance/**` | 无 |
| M1-4 可选 API 六项复核（N9 / N4 / N10 / N11 / N2 / N3） | 2 / 1 | 只读复核 1.9.1 升级后 7 家证据与 ≥2 家需求；维持 Backlog / 不实现 API；不改公共 API / Backlog 裁决 | `docs/design/governance/**` | 无 |
| M2-1 Compat 关键流 / 视觉能力评估 | 4 / 2 | 逐仓（rss-impact-next / afdian-linker / caomei-todo，及无能力的 caomei-auth / dependfix）评估关键流 / 视觉可接入性、所需环境（Chromium / CJK 字体 / 数据夹具）、耗时 / flaky 风险、收益与验收；明确是否满足 M2-2 条件实施的结论 | `docs/design/governance/**` | 无（M1-2 背景可并行） |

**编号映射（规划草案提名期 → 登记后）**：7 家反馈 `M1-1 → M1-1`；Compat 首跑复盘 `M1-4 → M1-2`；`local-super-agent` 边界 `M1-2 → M1-3`；可选 API 复核 `M1-3 → M1-4`；`M2-1` / `M2-2` 不变。

**构成对账**：**2 条主线 / 5 条原子条目**（构成对账 4 + 1 = 5）。

### 2.1 主线范围与最小验收

- **M1 下游 1.9.1 联动与反馈回收**：最小验收 = 7 家只读反馈回收表 + Compat 首跑复盘 + `local-super-agent` 观察边界 + 可选 API 复核结论；不修改下游、不实现 API、不改 Backlog 裁决。
- **M2 Compat 关键流与视觉能力评估**：最小验收 = 逐仓评估 / 收益风险 / 所需条件 / 是否满足 M2-2 的明确结论；若条件不满足，不修改 workflow 并在记录中列出条件不满足项与后续授权门槛；如条件满足且实施，按独立 Review Gate（deep + 安全视角）与本地可验证项给出证据。
- **顺带核查**：3 个未发布 `chore(deps)` 提交与 `Dependabot Updates` run `52677151156` 只读核查、`2027-01-01` 月度 `deep` 审计安排记录；不预排 1.9.2。

### 2.2 可选原子 M2-2（不计入固定原子，默认不激活）

- **M2-2 Compat 关键流 / 视觉能力条件实施**：**仅在 M2-1 评估明确满足条件且低风险可验证时实施**；否则停止并记录条件不满足项。
- 若激活，范围限于 `.github/workflows/downstream-compat.yml` 矩阵 / 步骤、`test/contracts/downstream-compat-matrix.test.ts`、`docs/guide/release.md` 与 `docs/i18n/en-US/guide/release.md` §10 的能力登记及必要夹具说明；不修改下游仓库、不触发真实 workflow run / `workflow_dispatch`。

## 3. 非目标与执行边界

- 不发布 / 不打包 / 不打 tag / 不触发 Release / `workflow_dispatch` / 不 push；不预排 1.9.2。
- 不实现可选 API（N9 / N4 / N10 / N11 / N2 / N3）；不启动 `Drawer` 视觉盒、D2 面板 `visualViewport`、真机验收、RTL、`DatePicker` 禁用日期、Rating 其他形态、长尾组件 / `CommandMenu` 等。
- 不修改下游仓库、公共 API / 组件 / 样式 / 依赖（除经 Review 的低风险必要修复，本阶段默认无） / `AGENTS.md`；不读 / 写真实 secret / `.env`。
- 不批量删除；不擅自改写历史；不把未执行的验证写成通过。

## 4. 容量与批次

- 5 个固定原子，单条 ≤10 文件 / ≤800 行；估算固定 3.5–6 人日；可选 M2-2 若激活另估 2–4 人日。
- 批次：**批次 1** Phase 69 登记（本记录 + `todo.md` / `roadmap.md` / 治理索引 / 规划草案决策指针）；**批次 2** M1-1 ~ M1-4 与 M2-1 评估交付记录 + 顺带核查记录 + `todo.md` 进度回填 + 治理索引；M2-2 仅当 M2-1 明确满足条件且低风险可验证时另批实施，否则记录不满足项。
- 每批独立 Review Gate Pass；涉及 workflow / 代码 / 视觉时按 deep 与安全视角，并在 `todo.md` / 记录中留证。

## 5. 下游影响

- 7 家下游均已在 1.9.1（2026-12-30 只读快照），本阶段只读回收与复盘，不修改下游、不向上下游开 issue / PR。
- Compat 关键流 / 视觉若未来激活实施，将影响上游 workflow 运行时长 / 浏览器与字体环境；本阶段先评估并交用户裁定后续授权；本轮不触发真实 run。

## 6. 载体同步

- 本登记记录、[2026-12-30 规划评估](../../plan/drafts/2026-12-30-next-stage-planning.md) 决策指针、`docs/plan/todo.md`（Phase 69 当前阶段 / 进度表 / 5 固定原子）、`docs/plan/roadmap.md`（§1 当前态 + Phase 69 行）、`docs/design/governance/index.md`（本登记批次）。

## 7. 风险

| 风险 | 处置 |
| :--- | :--- |
| 下游持续移动 / 工作区脏（dependfix 38 项、caomei-todo 8 项、afdian 6 项、rss 6 项、local-super-agent 2 项在途） | 只读记录末次时点与 SHA；工作区脏仅作观察、不做验收证据 |
| Compat 关键流 / 视觉实施可能拉长 CI 或引入浏览器 / 字体 flaky | 先 M2-1 评估；不满足低风险可验证条件则不激活 M2-2；任何 workflow 变更须独立 Review（deep + 安全）并另行真实 run 授权 |
| 可选 API 需求被过度解读 / 范围蔓延 | M1-4 仅复核证据、维持 Backlog；不实现 API、不改 Backlog 裁决 |
| `local-super-agent` 无 remote 无法进入 Compat | M1-3 仅观察；不因 1.9.1 升级自动纳入 |
| 依赖 / 审计遗漏 | 只读核查 3 个 post-1.9.1 commits 与 Dependabot failure；记录 2027-01-01 审计安排；不预排发布 |

## 8. Review Gate

见独立 Review Gate 工件 `artifacts/review-gate/2026-12-30-phase69-registration-review.md`（结论以工件为准）；文档门禁与 Review Gate 通过后本地提交，不 push。
