# Phase 67 归档批次（下游反馈收口、样式契约与移动体验巩固）

- **时间**：2026-12-21 登记，2026-12-22 完成并归档
- **授权**：用户 2026-12-21 明确裁定**采用方案 A**，D1–D5 全部按默认/推荐值执行；2026-12-22 由用户指示归档 Phase 67（仅文档/规划载体，不改运行时代码/依赖，不发布、不触发 release，不 push）
- **登记**：[Phase 67 登记批次](./2026-12-21-phase67-registration.md)
- **归档**：`docs/plan/archive/todo-archive-phases-67.md`；同步 `docs/plan/todo-archive.md`、`docs/plan/archive/index.md`、`docs/plan/roadmap.md`、`docs/plan/todo.md`、`docs/plan/backlog.md`、`docs/plan/recurring.md`
- **发布**：**本阶段不发布**（D5）；`latest` 维持 `1.9.0`（2026-12-20 发布）
- **范围口径**：**4 条主线 / 9 条原子条目**（构成对账 2 + 4 + 2 + 1 = 9）

## 1. 交付总览

| 主线 | 原子条目 | 交付 | 交付提交 | Review Gate |
| :--- | :-: | :-: | :--- | :--- |
| M1 缺陷修复与 a11y 微修 | 2 | 2 / 2 | `9747cf5b` / `beb4415e` / `61e7e4e1` | R1 Pass → R2 Pass → R3 Pass |
| M2 样式覆盖与迁移文档契约 | 4 | 4 / 4 | `866a2a91` / `c04946e5` / `03eeb3a3` / `820ec88f` / `b8b2dcbd` | 各条目终态 Pass（R1 ~ R3） |
| M3 下游联动与兼容扩面 | 2 | 2 / 2 | `c94aaea6` / `b1f7dd6d` | R1 Reject → R2 Pass |
| M4 移动端体验核验 | 1 | 1 / 1 | `ad4b4b56` | R1 Pass → R2 Pass |
| **合计** | **9** | **9 / 9** | 收口 `eddf034b` | 全部主线终态 Pass |

- 登记提交 `685aed0e`；进度回填 `4b144724`（M2-1）/ `01968a55`、`ff95b0e7`（M2-2）/ `6a90ebae`（M2-3）/ `ddb169d9`（M2-4）/ `786f7be2`（M1）/ `eddf034b`（全部收口）。
- Phase 67 交付提交已推送 `origin/master`（`6a90ebae..eddf034b`）；该次 push 触发的 5 个工作流（Test / Security Alerts / Deploy VitePress Pages / CodeQL / Run TODO to Issue）均 `completed/success`。

## 2. 逐主线交付与证据

### M1 缺陷修复与 a11y 微修（2 条，全部交付）

- M1-1 `DataTable` `setPageSize` 双 `page` 修复与测试（N7，`9747cf5b` / `61e7e4e1`）：非受控分页父级 `v-model:rows` 回写不再二次触发 `page`，外部真实 `rows`/`totalRecords` 变更与钳位语义保持；单测 + 真实 Chromium E2E + PR 门禁登记（`check-e2e-ci-coverage` OK）。记录见 [M1 交付记录](./2026-12-21-phase67-m1-feedback-fixes.md)。
- M1-2 `Button` `reduced-motion` 加载指示（N13，`beb4415e`）：`prefers-reduced-motion: reduce` 下改为静态虚线环 + 中心点，保留 `aria-busy` / 禁用语义，普通模式动画与尺寸不回归；补源断言与真实计算样式 E2E，同步中英 `button` 文档。记录见 [M1 交付记录](./2026-12-21-phase67-m1-feedback-fixes.md)。

### M2 样式覆盖与迁移文档契约（4 条，全部交付）

- M2-1 主题/样式覆盖契约文档（N8，`866a2a91`）：中英 `overriding-styles` 增补 `html:root` 亮暗双份 / 预设 / auto 根作用域、未分层与 `@layer`、token > 根类 > `:deep` 覆盖层级、Select / DataTable / Dialog / Button / Tag / Message 六组件示例与 `!important` 登记；真实 Chromium 计算样式覆盖亮暗示例。记录见 [M2-1 记录](./2026-12-21-phase67-m2-1-override-contract.md)。
- M2-2 剩余迁移 / 组件页文档补齐（N14 + N4 文档示例，`c04946e5` / `03eeb3a3`）：`primevue-migration` / `vuetify-migration` 中英同步 1.9.0 已交付项与 1.8.0 升级路径，补宽度上限对照表、组件提示与 npm 包内容说明；组件页补 Password 外层标签、Message 自定义图标对齐、ProgressSpinner 任意尺寸说明并做真实 Chromium 计算样式验证。记录见 [M2-2 记录](./2026-12-21-phase67-m2-2-migration-docs.md)。
- M2-3 `DataTable` 受控 selection 重映射 recipe（N9 文档部分，`820ec88f`）：中英 `data-table` 行选择节补 `rowKey` + `selectedKeys` / `remapSelection` 父级重映射示例，明确对象身份匹配契约不变、`lazy` 页内收敛与 `selectAllScope="all"` 合并语义；不新增 API。记录见 [M2-3 记录](./2026-12-21-phase67-m2-3-selection-remap-recipe.md)。
- M2-4 Dialog 提交态与 Toast 去重 / 移动定位 recipe（N10 / N11 文档部分，`b8b2dcbd`）：Dialog 中英补提交中防误关闭 recipe（`submitting` 绑定 `closable`/`closeOnOverlay`/`closeOnEsc` 与按钮 loading/disabled）；Toast 中英补 300ms 本地去重 recipe 与窄屏左上定位 recipe（Provider 应用类、`--caomei-toast-width` / `--caomei-toast-offset` / 安全区 / `column-reverse`）；不新增 `Dialog.busy`、`Toast dedupeKey/update` API。记录见 [M2-4 记录](./2026-12-21-phase67-m2-4-dialog-toast-recipes.md)。

### M3 下游联动与兼容扩面（2 条，全部交付）

- M3-1 `Downstream Compat` 扩面只读确认与条件接入（N6，`c94aaea6`）：只读确认 `caomei-todo` 公开可检入（`master` / pnpm 11 / Node >=22 / `typecheck` + `build` 可用）后登记进 `.github/workflows/downstream-compat.yml` 矩阵；关键流 / 视觉因需 Playwright 浏览器、CJK 字体与本地数据夹具按**未覆盖**登记；同步工作流头注释、发布指南 §10 中英与矩阵契约测试（4 passed）；未修改下游、未触发真实 workflow run。记录见 [M3-1 记录](./2026-12-21-phase67-m3-1-downstream-compat-caomei-todo.md)。
- M3-2 1.9.0 下游升级反馈回收与记录（`b1f7dd6d`）：2026-12-22 只读回收七家下游并按五列范式落档；同步规划草案 §1.2 / §2 / §3.6 / §4、Backlog §1.8 与发布指南分类；修正 N13 归因为 Phase 67 M1-2 已修（在 1.9.0 之后、待后续版本发布）。记录见 [M3-2 记录](./2026-12-21-phase67-m3-2-downstream-1.9.0-feedback.md)。

### M4 移动端体验核验（1 条，全部交付）

- M4-1 1.9.0 移动端体验回归与确认问题小修（`ad4b4b56`）：真实 Chromium 覆盖 `1440×900` / `834×1024` / `390×844` × `light` / `dark`：Select/AutoComplete `required`、Dialog `maximizable` 全屏几何、`registerLocale` 运行期切换、无横向溢出与 console/pageerror；axe 6 次 0 违规；E2E `migration-features` / `density` / `hit-target` / `rating`（desktop + tablet + mobile）**63 项通过**。发现并修复的是审计夹具 `.validation-page` 宿主缺少明暗背景（`test/e2e/fixtures/migration-features-app.vue`，非 1.9.0 组件回归）；未修改生产组件源码 / API / token。记录见 [M4-1 记录](./2026-12-21-phase67-m4-1-mobile-experience.md)。

## 3. 下游兼容矩阵变化与 1.9.0 反馈回收

- **Downstream Compat 受检面**：由三家（`dependfix` / `caomei-auth` / `momei`）扩为四家（新增 `caomei-todo`）；`caomei-todo` 仅覆盖 `typecheck` + `build`，`critical-command` / `visual-command` 留空，按未覆盖登记；该新条目尚未经过真实 workflow run，下一次授权 `workflow_dispatch` / 发布窗口首跑复核。
- **七家下游 2026-12-22 只读状态**：
  - 已完成 1.9.0 升级 / 迁移收口：`caomei-auth`（1.9.0 升级、UI-03 修复并真实浏览器复测、550 条视觉基线全部通过且未更新基线）、`afdian-linker`（方案 B 迁移 S0–S6，Vuetify / PrimeVue 移除，18/18 视觉通过）、`rss-impact-next`（1.9.0 阶段 1 S1.0–S1.4，PrimeVue 移除，Playwright + axe 通过）。
  - 仍停留 1.8.0：`momei`、`dependfix`、`caomei-todo`（`caomei-todo` 已纳入 Compat 矩阵；`momei` 待升级后移除 MultiSelect 宽度 workaround 并评估 `DataTable.tableStyle`）。
  - 仍停留 1.7.0：`local-super-agent`（正式下游身份与 1.8/1.9 升级评估待确认；其 Toast 去重 / 窄屏定位与 Dialog `submitting` workaround 仅作只读证据）。
  - 未发现新的 1.9.0 上游阻塞缺陷；未修改任何下游仓库，未以未提交工作区作为验收依据。详见 [M3-2 记录](./2026-12-21-phase67-m3-2-downstream-1.9.0-feedback.md)。

## 4. 未纳入条件项与不发布说明

- **D2（面板 `visualViewport` 重定位）**：`Select` / `DatePicker` 面板软键盘重定位维持 [Backlog §1.5](../../plan/backlog.md) 条件项（触发条件 = 真机反馈或页面级证据），不纳入本阶段。
- **D3（可选 API）**：N9 `selectionKey` / helper、N4 `ProgressSpinner` 任意 `size` API、N10 `Dialog.busy`、N11 `Toast dedupeKey/update` 均未新增 API，继续保留在 [Backlog §1.1](../../plan/backlog.md) 待多仓确认；本阶段仅交付文档 recipe（N4 文档示例由 M2-2 承接）。
- **真机验收**：iOS `dvh` / 触摸惯性 / OTP 自动填充 / 触摸拖拽等真机项未执行，维持 [Backlog §1.5](../../plan/backlog.md) 条件项。
- **D5（不发布）**：本阶段未触发 release / npm 发布；Phase 67 改动（含 N7 / N13 修复与文档 / 兼容矩阵更新）随下一次用户授权发布窗口交付；`latest` 维持 `1.9.0`。

## 5. 质量门与长期任务 / Wisdom

- **最终阶段门禁**：`GIT_CONFIG_GLOBAL=/dev/null pnpm -s verify:release` exit 0——`273` 个测试文件 / `4642` 例通过，覆盖率 `90.88 / 83.28 / 93.33 / 90.24`，`check:coverage`、`verify:build`（build / check-build / resolver / nuxt / qrcode-treeshake / docs:build / i18n-routing）与 `governance:check` 全通过。
- **定向验证**：M1 `test:visual` 73 passed（无基线变更）；M2-4 / M3-1 / M3-2 文档门禁通过；M3-1 `downstream-compat-matrix` 契约测试 4 passed；M4-1 真实 Chromium 审计 6 fixture 格 + 6 locale 格 + axe 6 次 0 违规、E2E `desktop+tablet+mobile` 63 项通过。
- **第 72 轮长期任务门槛复核（2026-12-22，Phase 67 归档触发）**：已写入 [长期任务 §3](../../plan/recurring.md) 第 72 轮。代码复用：`useLabelAttrs` 23 / `labelAttrs` 17（`.vue` 口径）/ 模板级 `:aria-label="label"` 3（`.vue` 口径）/ 继承契约 15 / 含内联同名字段 68 / `useFocusControl` 4 / `useAttrs()` 20；样式重复：`color-mix(in srgb, var(--caomei-color-text) 8%` 2 文件、`field-shell` 消费方 4、`node test-results/m3-1/field-shell-overlap.mjs` 四组件共有声明 0；待执行批次 0，条件触发维持。
- **Session Wisdom**：`pnpm distill:wisdom --check` → `WISDOM_OK: 4 active entries (threshold 20)`；`pnpm check:distill-archive` 通过；阶段归档检查完成，未达阈值故本轮不迁移 / 删除活跃条目。

## 6. Review Gate

- 各主线终态均 **Pass**（独立 reviewer，`code-reviewer`，`quick` / `standard`）：M1 R1 Pass → R2 Pass → 测试拆分 R3 Pass；M2-1 R1 Reject → R2 Pass；M2-2 第 1 批 R1 Reject → R2 Pass、第 2 批 R1 Pass → R2 Reject → R3 Pass；M2-3 R1 Pass → R2 Pass；M2-4 R1 Pass → R2 Pass；M3-1 R1 Reject → R2 Pass；M3-2 R1 Reject → R2 Pass；M4-1 R1 Pass → R2 Pass；最终收口进度 R1 Pass → 单点确认 Pass。
- 报告：`artifacts/review-gate/2026-12-21-phase67-*-review.md`（登记 / M1 / M2-1 ~ M2-4 / M3-1 / M3-2 / M4-1 / 收口）。
- 归档批次本身：R1 **Pass**（0 blocker / 0 warning / 3 suggest；RG-S01 ~ RG-S03 均为非阻塞建议，已随本批修正）；工件 `artifacts/review-gate/2026-12-22-phase67-archive-review.md`。

## 7. 归档回扫口径

- **机检面**：`pnpm lint:md:check`、`pnpm governance:check`（含 `check:governance-records`、`check:governance-counts`、`check:archive-index`、`check:archive-sections`、`check:stage-counts` 无进行中阶段交叉校验、`check:stage-progress` 跳过、`check:archive-rg-counts`、`check:archive-round-chains`、`check:planning-numbers`、`check:distill-archive`、`docs:check`）与 `pnpm docs:build` 均通过；命令日志见 `/tmp/opencode/phase67-archive-lintmd.log`、`/tmp/opencode/phase67-archive-governance.log`、`/tmp/opencode/phase67-archive-docs-build.log`（构建 70.71s）。
- **人工面**：`docs/plan/todo.md`（切到「当前无进行中阶段」，移除阶段状态句 / 进度表 / 条目表 / 交付摘要）；`docs/plan/roadmap.md`（§1 当前态、Phase 67 行改「完成并归档」、§5 深度归档补 Phase 65 ~ 67）；`docs/plan/todo-archive.md`（Phase 67 索引行、口径范围到 Phase 67）；`docs/plan/archive/index.md`（phase-67 文件行与 2026-12-22 迁出时点）；`docs/plan/archive/todo-archive-phases-67.md`（新增完整归档块）；`docs/plan/backlog.md`（D2 / D3 / 真机条件项与相关指针核对）；`docs/plan/recurring.md`（第 72 轮）；`docs/design/governance/index.md`（本归档批次条目）；`.session` 两份任务态同步到「当前无进行中阶段」。
- **未处理面**：Phase 66 及更早归档块、历史登记 / 交付记录与规划草案中的阶段时点快照保持原样不回改；Phase 67 历史规划草案 `docs/plan/drafts/2026-12-21-next-stage-planning.md` 保留规划期基线，不作为当前阶段载体；`AGENTS.md` 受 §9.1 保护本批未修改。

## 8. 遗留与后续候选

- 下一阶段范围与编号待用户评估与明确授权，不自行立项；Phase 67 已无进行中阶段。
- Backlog 条件项保持：D2 `Select` / `DatePicker` 面板 `visualViewport` 重定位、D3 N9 / N4 / N10 / N11 可选 API、真机验收（iOS `dvh` / 触摸惯性 / OTP / 拖拽）等。
- 待用户授权同步项：`AGENTS.md` §9.4 仍写「未自动合并的 PR 与 `dependfix` 的修复 PR 按常规流程处理」，与 [GitHub 协作规范 §4](../../standards/github-collaboration.md) 已规定的「`dependabot[bot]` 常规升级与 `dependfix[bot]` 修复 PR 均由 Mergify 自动合并」不一致；因 §9.1 禁止擅自修改，本批不改 `AGENTS.md`，待用户明确授权后同步。
- 下游后续：`local-super-agent` 正式下游身份 / 1.8、1.9 升级评估待确认；`momei` / `dependfix` / `caomei-todo` 升级窗口与 workaround 处置待各自安排；`caomei-todo` Compat 新条目首次真实 run 待下一次授权 `workflow_dispatch` 或发布窗口；`caomei-auth` 是否接入 `dialog-layers.ts` 退役 / `tableStyle` 等按下游节奏推进。
- 发布：本阶段未发布，Phase 67 改动随下一次用户授权发布窗口发布；发布前须重新核对安全 / UI 审计门禁与下游兼容矩阵。

## 9. 阶段总结

- **交付**：9 / 9；4 条主线全部闭环；`latest` 维持 `1.9.0`；不发布（D5）。
- **质量门**：最终 `pnpm verify:release` exit 0（全量测试 / 覆盖率 / build / docs:build / governance:check 全通过）；M4 真实浏览器 / axe 与 63 项 E2E 通过；M3-1 契约测试与文档门禁通过。
- **Review Gate**：全部主线终态 Pass（多轮 Reject → 修正后 Pass）；归档批次独立复审见 §6。
- **长期任务**：第 72 轮已执行；待执行 0，条件触发维持。
- **Wisdom**：活跃 4 条（< 阈值 20），归档检查完成，未迁移；`check:distill-archive` 通过。
