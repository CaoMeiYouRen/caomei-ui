## Phase 67：下游反馈收口、样式契约与移动体验巩固（**2026-12-22 完成并归档；不发布**）

- 时间：2026-12-21 登记，2026-12-22 完成；授权见[Phase 67 登记批次](../../design/governance/2026-12-21-phase67-registration.md)，交付见[Phase 67 归档批次](../../design/governance/2026-12-22-phase67-archive.md)。
- 范围与授权：用户 2026-12-21 明确裁定**采用方案 A**，D1–D5 全部按默认/推荐值执行；2026-12-22 由用户指示归档 Phase 67（仅文档/规划载体，不改运行时代码/依赖，不发布/不触发 release）。**4 条主线 / 9 条原子条目**（构成对账 2 + 4 + 2 + 1 = 9）。本阶段**不发布**，`latest` 维持 `1.9.0`（2026-12-20 发布）。
- 非目标：不发布 / 不触发 release（D5）；不纳入 `Select` / `DatePicker` 面板 `visualViewport` 软键盘重定位（D2 维持 Backlog 条件项）；不新增 N9 / N4 / N10 / N11 可选 API（D3 仅文档 recipe）；不做真机验收；不修改下游仓库（D4 只读确认）；不改 `AGENTS.md`（§9.1 保护）。

### M1 缺陷修复与 a11y 微修（2 条，全部交付）

- M1-1 `DataTable` `setPageSize` 双 `page` 修复与测试（N7，`9747cf5b` / `61e7e4e1`）：非受控分页父级 `v-model:rows` 回写不再二次触发 `page`，外部真实 `rows` / `totalRecords` 变更与钳位语义保持；补单测、真实 Chromium E2E 与 CI 登记。记录见 [M1 交付记录](../../design/governance/2026-12-21-phase67-m1-feedback-fixes.md)。
- M1-2 `Button` `reduced-motion` 加载指示（N13，`beb4415e`）：减动效下改为静态虚线环 + 中心点，保留 `aria-busy` 与禁用语义；普通模式动画 / 尺寸不回归；补真实计算样式 E2E 与中英文档。记录见 [M1 交付记录](../../design/governance/2026-12-21-phase67-m1-feedback-fixes.md)。

### M2 样式覆盖与迁移文档契约（4 条，全部交付）

- M2-1 主题/样式覆盖契约文档（N8，`866a2a91`）：中英 `overriding-styles` 补 `html:root` 亮暗双份 / 预设 / auto、未分层与 `@layer`、覆盖层级与六组件示例及 `!important` 登记；真实 Chromium 计算样式验证亮暗示例。记录见 [M2-1 记录](../../design/governance/2026-12-21-phase67-m2-1-override-contract.md)。
- M2-2 剩余迁移 / 组件页文档补齐（N14 + N4 文档示例，`c04946e5` / `03eeb3a3`）：迁移指南中英同步 1.9.0 口径、宽度上限对照表、组件提示与 npm 包内容说明；组件页补 Password 外层标签、Message 自定义图标对齐、ProgressSpinner 任意尺寸说明并做真实浏览器验证。记录见 [M2-2 记录](../../design/governance/2026-12-21-phase67-m2-2-migration-docs.md)。
- M2-3 `DataTable` 受控 selection 重映射 recipe（N9 文档部分，`820ec88f`）：中英 `data-table` 补 `rowKey` + `selectedKeys` / `remapSelection` 父级重映射示例，明确对象身份匹配契约不变、`lazy` 页内收敛与 `selectAllScope="all"` 语义；不新增 API。记录见 [M2-3 记录](../../design/governance/2026-12-21-phase67-m2-3-selection-remap-recipe.md)。
- M2-4 Dialog 提交态与 Toast 去重 / 移动定位 recipe（N10 / N11 文档部分，`b8b2dcbd`）：Dialog 补 `submitting` 绑定 `closable` / `closeOnOverlay` / `closeOnEsc` 与按钮 loading/disabled recipe；Toast 补 300ms 本地去重与窄屏左上定位 recipe（Provider 应用类、`--caomei-toast-width` / `--caomei-toast-offset` / 安全区 / `column-reverse`）；不新增 `busy` / `dedupeKey` / `update` API。记录见 [M2-4 记录](../../design/governance/2026-12-21-phase67-m2-4-dialog-toast-recipes.md)。

### M3 下游联动与兼容扩面（2 条，全部交付）

- M3-1 `Downstream Compat` 扩面只读确认与条件接入（N6，`c94aaea6`）：只读确认 `caomei-todo` 公开可检入后纳入矩阵（仅 `typecheck` + `build`；关键流 / 视觉按未覆盖登记）；同步工作流头注释、发布指南 §10 中英与矩阵契约测试（4 passed）；未修改下游、未触发真实 workflow run。记录见 [M3-1 记录](../../design/governance/2026-12-21-phase67-m3-1-downstream-compat-caomei-todo.md)。
- M3-2 1.9.0 下游升级反馈回收与记录（`b1f7dd6d`）：2026-12-22 只读回收七家下游并按五列范式落档；同步规划草案、Backlog §1.8 与发布指南分类；修正 N13 归因为 Phase 67 M1-2 已修（在 1.9.0 之后、待后续版本发布）。记录见 [M3-2 记录](../../design/governance/2026-12-21-phase67-m3-2-downstream-1.9.0-feedback.md)。

### M4 移动端体验核验（1 条，全部交付）

- M4-1 1.9.0 移动端体验回归与确认问题小修（`ad4b4b56`）：真实 Chromium 覆盖 `1440×900` / `834×1024` / `390×844` × `light` / `dark` 的 Select/AutoComplete `required`、Dialog `maximizable` 全屏几何、`registerLocale` 运行期切换与横向溢出 / 错误检查；axe 6 次 0 违规；E2E `migration-features` / `density` / `hit-target` / `rating`（desktop + tablet + mobile）**63 项通过**；仅修审计夹具宿主明暗背景（非组件回归），未改生产源码 / API / token。记录见 [M4-1 记录](../../design/governance/2026-12-21-phase67-m4-1-mobile-experience.md)。

### 未覆盖边界

- 未发布 / 未触发 release；`latest` 维持 `1.9.0`（D5）。
- D2：`Select` / `DatePicker` 面板 `visualViewport` 软键盘重定位未纳入，维持 [Backlog §1.5](../backlog.md) 条件项。
- D3：N9 / N4 / N10 / N11 可选 API 未纳入，仅交付文档 recipe，APIs 留在 [Backlog §1.1](../backlog.md) 待多仓确认。
- 真机验收（iOS `dvh` / 触摸惯性 / OTP 自动填充 / 拖拽）未执行，维持 [Backlog §1.5](../backlog.md) 条件项；M4 只覆盖 Chromium 迁移夹具与定向 E2E，不含 Firefox / WebKit / 全站页面。
- 未修改下游仓库；`caomei-todo` 新 Compat 矩阵条目尚未真实运行；关键流 / 视觉需 Playwright 浏览器、CJK 字体与数据夹具，按未覆盖登记。
- 七家下游中 `momei` / `dependfix` / `caomei-todo` 仍 1.8.0，`local-super-agent` 仍 1.7.0 且正式下游身份待确认；`local-super-agent` 工作区未提交改动仅作只读快照、不构成验收。

### 遗留与后续候选

- 下一阶段范围与编号待用户评估与明确授权；不自行立项。
- Backlog 条件项保持：D2 面板 `visualViewport` 重定位、D3 N9 / N4 / N10 / N11 可选 API、真机验收等，均不误删、不上收。
- `AGENTS.md` §9.4 仍写「未自动合并的 PR 与 `dependfix` 的修复 PR 按常规流程处理」，与 [GitHub 协作规范 §4](../../standards/github-collaboration.md) 的 Mergify 自动合并口径不一致；受 §9.1 保护本批未改，待用户明确授权后同步。
- 下游：`local-super-agent` 身份与升级评估、`momei` / `dependfix` / `caomei-todo` 升级与 workaround 处置、`caomei-todo` Compat 首次真实 run、`caomei-auth` 后续 `dialog-layers.ts` 退役评估等按各自窗口推进。
- `latest` 仍为 `1.9.0`，Phase 67 修复与文档随下一次用户授权发布窗口交付。

### 阶段总结

- **交付**：9 / 9；4 条主线全部闭环；`latest` 维持 `1.9.0`；不发布（D5）。
- **质量门**：最终 `pnpm verify:release` exit 0（全量测试 / 覆盖率 / build / docs:build / governance:check 全通过）；M4 真实浏览器 / axe 与 63 项 E2E 通过；M3-1 契约测试与文档门禁通过。
- **Review Gate**：各主线终态 Pass（多轮 Reject → 修正后 Pass）；最终收口进度 Pass；归档批次独立审查见 [Phase 67 归档批次](../../design/governance/2026-12-22-phase67-archive.md) §6。
- **长期任务**：第 72 轮已执行；待执行 0，条件触发维持。
- **Wisdom**：活跃 4 条（< 阈值 20），归档检查完成，未迁移；`check:distill-archive` 通过。
