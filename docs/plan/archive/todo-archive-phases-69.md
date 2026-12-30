## Phase 69：下游 1.9.1 联动与 Compat 能力评估（**2026-12-30 完成并归档；不发布**）

- 时间：2026-12-30 登记并完成归档。
- 范围与授权：用户 2026-12-30 选择方案 A（**5 固定原子 + 1 可选条件项**），见 [Phase 69 登记批次](../../design/governance/2026-12-30-phase69-registration.md) 与 [2026-12-30 下一阶段规划评估](../../plan/drafts/2026-12-30-next-stage-planning.md)；**2 条主线 / 5 条原子条目**（构成对账 4 + 1 = 5；可选条件项不计入固定原子）。同日用户明确指示归档、推送并接 CI；交付与归档见 [Phase 69 归档批次](../../design/governance/2026-12-30-phase69-archive.md)。本阶段**不发布**，`latest` 维持 `1.9.1`（2026-12-26 发布）。
- 非目标：不发布 / 不发包 / 不预排 `1.9.2` / 不触发 release / tag / `workflow_dispatch`；可选 API 六项（N9 / N4 / N10 / N11 / N2 / N3）不实现，`Drawer` / D2 / 真机 / RTL / `DatePicker` / `Rating` / 长尾 / `CommandMenu` 等不启动；M2-2 条件项不激活；不改代码 / 依赖 / 公共 API / 组件 / 样式 / 下游仓库 / Backlog 裁决 / `AGENTS.md`；不读 / 写真实 secret。

### M1 下游 1.9.1 联动与反馈回收（4 条，全部交付）

- **M1-1** 7 家下游 1.9.1 使用反馈与 workaround 回收（`e16563a5`）：2026-12-30 19:09 只读快照 7 家均已在 1.9.1；无新增阻塞缺陷；`caomei-auth` 移除冗余 `--caomei-multi-select-max-width`、`dependfix` 移除 reduced-motion 脉冲覆盖、`local-super-agent` 迁移 Toast 窄屏与 4 Dialog 提交态 recipe；记录 `caomei-auth` UI-OBS-01 非阻断观察与各仓残余。记录见 [M1-1 记录](../../design/governance/2026-12-30-phase69-m1-1-downstream-feedback.md)（RG Pass）。
- **M1-2** Downstream Compat 1.9.1 首跑复盘（`e16563a5`）：run `51958375593` 6 仓 success（含新增三仓首次真实 run）；最低面 6 / 6 覆盖，关键流 / 视觉仅 `momei` 覆盖；其余仓未覆盖原因与风险维持登记，可增益项转入 M2-1。记录见 [M1-2 记录](../../design/governance/2026-12-30-phase69-m1-2-compat-review.md)（RG Pass）。
- **M1-3** `local-super-agent` 边界 / 身份 / remote 观察（`e16563a5`）：已升级 `^1.9.1`；Toast 窄屏与 Dialog 提交态 recipe 已迁移，N10 / N11 本地绕行保留；无 git remote、正式下游身份未确认，维持观察、不纳入 Compat。记录见 [M1-3 记录](../../design/governance/2026-12-30-phase69-m1-3-local-super-agent.md)（RG Pass）。
- **M1-4** 可选 API 六项复核（`e16563a5`）：N9 / N4 / N10 / N11 / N2 / N3 在 1.9.1 后仍 0 项达 ≥2 家明确 API 请求，六项全部维持 Backlog、不实现 API，未改 Backlog 裁决与公共 API。记录见 [M1-4 记录](../../design/governance/2026-12-30-phase69-m1-4-optional-api.md)（RG Pass）。

### M2 Compat 关键流与视觉能力评估（1 条，全部交付）

- **M2-1** Compat 关键流 / 视觉能力评估与条件结论（`e16563a5`）：逐仓评估 `caomei-todo`、`rss-impact-next`、`afdian-linker` 等所需浏览器 / 字体 / 数据夹具 / 时长与 flaky 风险；结论为低风险可验证条件不满足，可选条件实施不激活，未改 workflow / 契约测试 / 发布指南、未触发真实 run。记录见 [M2-1 记录](../../design/governance/2026-12-30-phase69-m2-1-compat-capability-assessment.md)（RG Pass）。
- **顺带核查（不计入原子）**：1.9.1 后 3 个未发布依赖 override 提交（`f394aa6b` / `a408a9ec` / `695d0a16`）、`Dependabot Updates` failure `52677151156` 已只读归因于修复前 head 的 minimatch 安全更新不可得；记录 `2027-01-01` 月度 deep 审计安排，未提前执行、未改审计状态。记录见 [顺带核查记录](../../design/governance/2026-12-30-phase69-deps-and-audit-check.md)。

### 未覆盖边界

- 未发布 / 未发包 / 不预排 `1.9.2`；`latest` 维持 `1.9.1`；未触发 release / tag / `workflow_dispatch`。
- M2-2 可选条件实施未激活（低风险可验证条件不满足）；未修改 `.github/workflows/downstream-compat.yml`、契约测试或发布指南中英 §10。
- 可选 API 六项全部维持 Backlog；`Drawer` / D2 / 真机 / RTL / `DatePicker` / `Rating` / 长尾 / `CommandMenu` 等未启动。
- 下游快照为 2026-12-30 19:09 +08 只读时点；下游仓库随后继续移动；`local-super-agent` 无 remote 未纳入 Compat；`caomei-auth` UI-OBS-01 为下游 Backlog 非阻断观察。
- 本阶段无运行时代码 / 依赖 / 样式改动，未执行 ui-validator 真实浏览器验证；审计与发布门禁不因本阶段改变。

### 遗留与后续候选

- Phase 69 归档后当前无进行中阶段；下一阶段须用户另行授权登记。
- 待用户裁定 / 后续：M2-2 若后续激活需单独授权 workflow 修改与真实 `workflow_dispatch`；`1.9.2` 发布另行授权并完成发布门禁与窗口评估；`2027-01-01` 月度 deep UI 审计 + 安全基线复核按长期任务执行。
- Backlog 条件项保持：可选 API 六项、`Drawer` 关闭按钮视觉盒、D2 面板 `visualViewport`、真机、RTL、`DatePicker.disabledDates`、Rating 其他形态、长尾 / `CommandMenu` 等。
- 下游：7 家均已升级 1.9.1；`local-super-agent` 身份 / remote 待确认；Compat 关键流 / 视觉缺口按 M1-2 / M2-1 记录维持「未覆盖 + 风险」登记。
- 依赖：`node-forge` / `tar` / `minimatch` 安全 override 提交已存在于 `master` 但未进入任何发布版本，是否随下一发布窗口交付待用户授权。

### 阶段总结

- 交付：**5 / 5 固定原子**；2 条主线全部闭环；可选条件项经评估不激活；`latest` 维持 `1.9.1`；不发布。
- 质量门：登记与评估两批文档 / 治理门禁通过（`lint-md`、`docs:check`、`governance:check`、`check-docs-table-columns`、`check-governance-records`、`check-stage-counts`、`check-stage-progress`、`check-planning-numbers`、`git diff --cached --check`、`check-staging-hygiene`），评估批次并跑 `verify:static` 与 `downstream-compat-matrix` 契约测试；归档批次门禁与 Review Gate 见 [Phase 69 归档批次](../../design/governance/2026-12-30-phase69-archive.md) §4 / §5。未放宽门禁、未改代码。
- Review Gate：登记批次 R1 Pass → R2 Pass；评估批次 R1 Pass → R2 单点确认 Pass（仅余 1 条非阻断行号 suggest）；归档批次独立 Review Gate 见归档记录 §5。工件位于 `artifacts/review-gate/2026-12-30-phase69-*-review.md`。
- 长期任务：第 74 轮（2026-12-30，Phase 69 收口触发）门槛复核已留档；代码复用 / 样式重复无待执行批次；Wisdom 活跃 4 条（< 阈值 20）。
