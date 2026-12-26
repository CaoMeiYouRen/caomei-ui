## Phase 68：下游兼容扩面与可选 API 判定（**2026-12-26 完成并归档；不发布**）

- 时间：2026-12-25 登记，2026-12-26 完成；授权见 [Phase 68 登记批次](../../design/governance/2026-12-25-phase68-registration.md)，交付见 [Phase 68 归档批次](../../design/governance/2026-12-26-phase68-archive.md)。
- 范围与授权：用户 2026-12-25 通过收件箱决策卡（`dig_963799ec` / `dec_80c0f3fd`）选择**「方案 B + 两仓最低面扩面（推荐）」**；**2 条主线 / 4 条原子条目**（构成对账 3 + 1 = 4）。本阶段**不发布**，`latest` 维持 `1.9.0`（2026-12-20 发布）。
- 非目标：不发布 / 不触发 release / 不发包 / 不打 tag；不触发 `workflow_dispatch`（含 `caomei-todo` 首跑）；可选 API N9 / N4 / N10 / N11 / N2 / N3 不实现、D2 面板 `visualViewport` 与 `Drawer` 条件项不启动；不修改下游仓库 / 公共 API / 组件 / 样式 / `AGENTS.md`；不纳入可选 M1-4。

### M1 下游联动与兼容扩面（3 条，全部交付）

- M1-1 `Downstream Compat` 扩面至 `rss-impact-next` / `afdian-linker` 最低 `typecheck` + `build`（`55ab6347`）：矩阵新增两仓最低面（`setup` / `typecheck` / `build`，`critical-command` / `visual-command` 留空）；工作流头与发布指南 §10 中英逐仓登记 Chromium / 字体 / 视觉 E2E 未覆盖原因与风险；契约测试断言 6 条目（4 passed）；未改既有 4 家条目 / 步骤 / 触发 / 权限，未改下游、未触发 run。记录见 [M1-1 记录](../../design/governance/2026-12-25-phase68-m1-1-downstream-compat.md)（RG Pass）。
- M1-2 7 家下游升级反馈回收与快照同步（`d275e7fd`）：2026-12-26 只读快照（3 家 1.9.0 / 3 家 1.8.0 / `local-super-agent` 1.7.0 无 remote；无新增上游缺陷），同步 Backlog §1.8 六行与 caomei-auth workaround 口径。记录见 [M1-2 记录](../../design/governance/2026-12-26-phase68-m1-2-downstream-feedback.md)（RG Pass）。
- M1-3 `local-super-agent` 身份与 1.8/1.9 升级只读确认（`5a69ae6d`）：无 git remote / 正式身份未确认、不进入 Compat；Toast 300ms 去重 + ≤900px 定位 + 4 个 Dialog 本地 `submitting` 可按 Phase 67 M2-4 recipe 迁移；`docs/plan/backlog.md:161` 会话看门狗为 Gateway 缺陷非组件库。记录见 [M1-3 记录](../../design/governance/2026-12-26-phase68-m1-3-local-super-agent.md)（RG Pass）。

### M2 可选 API 多仓判定（1 条，全部交付）

- M2-1 可选 API 多仓判定表与 D2 条件记录（`e7841be0`）：复核 N9 / N4 / N10 / N11 / N2 / N3 的 7 家证据，0 项达 ≥2 家明确 API 需求，全部留 Backlog 不实现 API；D2 面板 `visualViewport` 无新页面级 / 真机证据，维持条件项。记录见 [M2-1 记录](../../design/governance/2026-12-26-phase68-m2-1-optional-api-decision.md)（RG Pass）。

### 未覆盖边界

- 未发布 / 未发包 / 未触发 release / 未打 tag；`latest` 维持 `1.9.0`。
- 未触发 `workflow_dispatch`（含 `caomei-todo` 首次首跑）；`rss-impact-next` / `afdian-linker` 新 Compat 条目尚待首次真实 run（Node `lts/*` 匹配、pnpm 11 解析与 `typecheck` / `build` 实际结果未验证）。
- 可选 API 6 项全部未实现（留 Backlog）；D2 面板 `visualViewport`、`Drawer` 视觉盒条件项未触发未纳入；可选 M1-4 未纳入。
- 未修改下游仓库、未读取真实 token / secret；下游状态只是 2026-12-26 时点快照；下游工作区后续变动需以最新 SHA 复核。
- 未执行真机验收与完整 UI / 安全审计重跑（本阶段不发布；审计按周节奏另行执行）。

### 遗留与后续候选

- 下一阶段范围与编号待用户评估与明确授权，不自行立项；Phase 68 已无进行中阶段。
- Backlog 条件项保持：可选 API N9 / N4 / N10 / N11 / N2 / N3、D2 面板 `visualViewport`、`Drawer` 关闭按钮视觉盒（21.3px，触发条件未命中）、真机验收等。
- 下游：Compat 两仓首次真实 run 待用户授权 `workflow_dispatch` 或未来发布；`caomei-todo` 首跑同；`momei` / `dependfix` / `caomei-todo` 1.9 升级与 `local-super-agent` 身份 / remote / 升级窗口待各自裁定。
- 发布：本阶段未发布；Phase 67 / 68 改动随下一次用户明确授权发布窗口交付，发布前须复核周回归、UI / 安全审计与兼容矩阵。
- 各条目独立 Review Gate Pass（工件见各记录）；归档批次独立复审见 [Phase 68 归档批次](../../design/governance/2026-12-26-phase68-archive.md) §5。

### 阶段总结

- 交付：4 / 4；2 条主线全部闭环；`latest` 维持 `1.9.0`；不发布。
- 质量门：M1-1 `verify:release` exit 0 与契约测试 4 passed；M1-2 / M1-3 / M2-1 `lint-md`、`docs:check`、`governance:check` 与阶段守卫通过；未放宽门禁、未批量重采基线。
- Review Gate：M1-1 R1 Pass（0 blocker / 1 warning / 4 suggest，W1 与 S1–S4 处理）→ R2 Pass（0 blocker / 0 warning / 2 suggest 残留）；M1-2 R1 Pass（0 blocker / 2 warning / 3 suggest，W2 关闭）→ R2 Pass（0 blocker / 1 warning `.session` 旧残留未关闭，归档前重写 / 3 suggest）；M1-3 R1 Pass（0 blocker / 1 warning / 2 suggest，S1/S2 关闭）→ R2 Pass（0 blocker / 1 warning `.session` 旧残留未关闭，归档前重写 / 0 suggest）；M2-1 Pass（0 blocker / 1 warning `.session` 旧态，归档前重写 / 2 suggest）；归档批次独立复审见 §5 工件。
- 长期任务：第 73 轮门槛复核（代码复用 / 样式重复）已执行；待执行 0，条件触发维持。
- Wisdom：活跃 4 条（< 阈值 20）；`distill:wisdom --check` / `check:distill-archive` 通过，未迁移。
