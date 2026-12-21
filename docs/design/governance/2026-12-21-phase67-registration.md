# Phase 67 登记批次（下游反馈收口、样式契约与移动体验巩固）

- **授权**：用户 2026-12-21 明确裁定**采用方案 A**，并确认 [2026-12-21 下一阶段规划草案](../../plan/drafts/2026-12-21-next-stage-planning.md) §3.7 的 **D1–D5 全部按默认/推荐值执行**；同日登记为本阶段。
- **阶段**：**下游反馈收口、样式契约与移动体验巩固**；编号 **Phase 67**（上一阶段 Phase 66 已归档，已有最大编号 + 1）。
- **前置**：Phase 66 已归档（15 / 15）；`latest` = `1.9.0`（2026-12-20 发布）；`HEAD` = `dd58f42c`（2026-12-21 规划复核提交，本地领先 `origin/master` 1 个提交，未 push）；工作区干净；开放 issue / PR = 0 / 0；`lastUiAudit` / `lastReleaseUiAudit` = 2026-12-20 Pass，`nextAudit` = 2026-12-25。
- **发布**：**本阶段不发布**（D5）。按[发布指南 §1](../../guide/release.md)：任何 release 触发须用户明确授权；本阶段改动随下一次授权窗口发布。
- **口径**：方案 A 的默认范围 = M1 缺陷修复与 a11y 微修 + M2 样式覆盖与迁移文档契约 + M3 下游联动与兼容扩面 + M4 移动端体验核验（1.9.0 回归）；D2 不纳入面板 `visualViewport` 重定位，D3 不纳入 N10/N11 API，D4 先只读确认，D5 不含发布。

## 0. 用户裁定（2026-12-21）

| 编号 | 裁定结果（已确认） | 本阶段落地 |
| :--- | :--- | :--- |
| D1 | **方案 A**；授权启动 Phase 67「下游反馈收口、样式契约与移动体验巩固」 | 本登记批次；todo/roadmap 登记 4 主线 / 9 原子条目 |
| D2 | **维持条件触发**，仅做 1.9.0 移动回归与确认问题小修；`Select`/`DatePicker` 面板 `visualViewport` 重定位不纳入 | M4-1 在阶段内；面板重定位留 [Backlog §1.5](../../plan/backlog.md) 条件项 |
| D3 | **仅做文档 recipe**；N10 Dialog `busy` / N11 Toast `dedupeKey/update` API 不纳入（待多仓确认） | M2-4 文档 recipe；可选 API 候选保留 Backlog（收窄） |
| D4 | **先只读确认，再按条件接入/登记**；不直接改下游 | M3-1 只读确认 `caomei-todo` 接入条件；`local-super-agent` 身份/升级评估在反馈回收中确认 |
| D5 | **下一阶段不包含发布窗口**，收口后另行授权发布 | 本阶段不触发 release / npm 发布；发布须单独授权 |

## 1. 范围

1.9.0 发布后的下游反馈收口 + 主题/样式覆盖与迁移文档契约 + 下游联动与 Downstream Compat 扩面 + 移动端体验核验。**4 条主线 / 9 条原子条目**（2 + 4 + 2 + 1 = 9）。

## 2. 原子条目

| 条目 | 重要 / 紧急 | 验收口径 | 文件面 | 依赖 |
| :--- | :-: | :--- | :--- | :--- |
| M1-1 `DataTable` `setPageSize` 双 `page` 修复与测试（N7） | 4 / 3 | 非受控分页切换每页条数时 `update:rows` → `page` 顺序/载荷保持且只触发一次；父级回写 `rows` 不再二次触发 `page`；外部真实改变 `rows` / `totalRecords` 仍触发一次并正确钳位；受控/非受控路径不回归；单测 + 真实浏览器证据 | `src/components/data-table/**`、`test/e2e/**` | 无 |
| M1-2 `Button` `reduced-motion` 加载指示（N13） | 2 / 1 | `prefers-reduced-motion: reduce` 下 spinner 不依赖旋转动画，仍以静态可辨识形态表达加载（候选形态如虚线环 + 中心点，最终以实现与审查为准）并保留 `aria-busy` / 禁用语义；普通模式动画与视觉不回归；单测 + E2E 真实计算样式 + 中英文档 | `src/components/button/**`、`test/e2e/button-states.e2e.ts`、`docs/components/button.md`、`docs/i18n/en-US/components/button.md` | 无 |
| M2-1 主题/样式覆盖契约文档（N8） | 4 / 2 | `overriding-styles` 中英补集中 recipe：暗色双份 / `html:root`、未分层与 `@layer`、token > 根类 > `:deep`、`!important` 登记、Select/DataTable/Dialog/Button/Tag/Message 示例；示例经真实浏览器计算样式验证；不切 `@layer`、不改 CSS 分层策略 | `docs/guide/overriding-styles.md`、`docs/i18n/en-US/guide/overriding-styles.md`、`docs/design/governance/**` | 无 |
| M2-2 剩余迁移/组件页文档补齐（N14 + N4 文档示例） | 2 / 1 | 补 DataTable/Password/Toast/宽度上限表/15 语静态 loader/Message/Button/Avatar/ProgressSpinner（N4 根作用域 CSS 变量）/1.7.0 npm 包 CHANGELOG 说明；中英 parity、链接/锚点/示例门禁通过；按主题拆批 ≤10 文件 | `docs/guide/primevue-migration.md`、`docs/i18n/en-US/guide/primevue-migration.md`、`docs/components/**`、`docs/i18n/en-US/components/**`、`docs/guide/**` | 无 |
| M2-3 `DataTable` 受控 selection remap recipe（N9） | 3 / 2 | 文档补「`rowKey` + 受控 `selection` 跨刷新/分页/筛选重映射」recipe 与示例；明确默认按对象身份匹配的契约不变；不新增 API；中英同步与文档门禁通过 | `docs/components/data-table.md`、`docs/i18n/en-US/components/data-table.md` | M2-2 相关批次可合并但不扩大 |
| M2-4 Dialog `submitting` 绑定与 Toast 去重/移动端定位 recipe（N10/N11 文档部分） | 2 / 1 | Dialog 文档补提交中绑定 `closable`/`closeOnOverlay`/`closeOnEsc` 与按钮 disabled/loading recipe；Toast 文档补 `dedupeKey` 类本地去重 / `--caomei-toast-offset` 移动端定位 recipe；不新增 API；中英同步与文档门禁通过 | `docs/components/dialog.md`、`docs/components/toast.md`、`docs/i18n/en-US/components/dialog.md`、`docs/i18n/en-US/components/toast.md` | 无 |
| M3-1 `Downstream Compat` 扩面只读确认与条件接入（N6） | 3 / 2 | 只读确认 `caomei-todo` 公开可检入性、包管理器/命令、ts/build/测试能力与未覆盖边界；若满足则登记矩阵并保持既有三家不回归；若不满足仅记录结论（不修改下游）；同步发布指南 §10.1 边界 | `.github/workflows/downstream-compat.yml`（仅在满足接入条件时）、`docs/guide/release.md`、`docs/i18n/en-US/guide/release.md`、`docs/design/governance/**` | 无 |
| M3-2 1.9.0 下游升级反馈回收与记录 | 3 / 2 | 只读回收 caomei-auth / momei / dependfix / caomei-todo / afdian-linker / rss-impact-next / local-super-agent 的 1.9.0 升级/复测结果，按发布指南 §10.1 五列范式记录版本、提交、适配、视觉处置与待办；不修改下游、不将未验证假设写成已解决 | `docs/design/governance/**`、`docs/plan/drafts/2026-12-21-next-stage-planning.md`（状态回填） | 无 |
| M4-1 1.9.0 移动端体验回归与确认问题小修 | 4 / 2 | 真实浏览器/axe 核验 1.9.0 新能力（Dialog `maximizable` 安全区/全屏、Select/AutoComplete `required`、`registerLocale` 切换）在 390/834/1440 × 浅/暗下的表现；核对触摸密度与 24px 命中区回归；无横向溢出/console/pageerror；只修确认回归并记录证据 | `test/e2e/**`、`docs/design/governance/**`、受确认回归影响的 `src/components/**` 与中英文档（按最小范围） | 无 |

**构成对账**：**4 条主线 / 9 条原子条目**（2 + 4 + 2 + 1 = 9）。

## 2.1 主线范围与最小验收

- **M1 缺陷修复与 a11y 微修**：覆盖唯一确认行为缺陷 N7 与 reduced-motion a11y 小修 N13；最小验收 = 修复前复现/负向对照 + 修复后单测/E2E/真实浏览器计算样式 + 文档同步；不改公共事件契约或默认视觉。
- **M2 样式覆盖与迁移文档契约**：覆盖 N8 / N14 / N9 / N10 / N11 的文档 recipe 与 N4 文档示例；最小验收 = 中英 parity + `lint-md`/`docs:check`/`docs:build` + 覆盖示例真实浏览器验证；不新增 API、不把 workaround 升格为上游契约。
- **M3 下游联动与兼容扩面**：最小验收 = 只读确认记录（可接入则登记并验证工作流，不可接入则留结论）+ 1.9.0 下游反馈回收记录；不修改下游仓库、不开外部 issue/PR。
- **M4 移动端体验核验**：最小验收 = 1.9.0 新能力在桌面/平板/移动与亮/暗下的真实浏览器/axe 证据 + 确认问题最小修复；真机项与面板 `visualViewport` 重定位维持 Backlog 条件项（D2）。
- **发布**：不作为条目；本阶段不触发 release（D5）。

## 3. 非目标

- 不发布 / 不触发 Release / 不发布 npm（D5）。
- 不纳入 M4-2 `Select`/`DatePicker` 面板 `visualViewport` 重定位（D2 维持条件触发，留 Backlog）。
- 不新增 N10 `busy` prop / N11 `dedupeKey`/`update` API / N9 可选 API / N2–N4 代码扩展（D3 仅文档 recipe；N2/N3/N4 可选项留 Backlog）。
- 不做真机验收（维持 Backlog 条件项）；不做 RTL、跨库全量矩阵重做、Vuetify/PrimeVue 全量兼容、`@layer` 切换、`fluid`、44px 默认控件放大。
- 不修改下游仓库、不向上下游开 issue/PR、不合并/关闭 PR/issue（D4 只读）。
- 不新增运行时依赖；不做破坏性 API 变更。

## 4. 容量与批次

- 9 条原子条目，单条 ≤10 文件 / ≤800 行；文档按主题拆批（单批 ≤10 文件 / 新增 <800 行）。
- 建议顺序：**M1-1 → M1-2**（本阶段首个可独立交付切片）→ M2-1 → M2-2 → M2-3 → M2-4 → M3-1 → M3-2 → M4-1。
- 单轮停在完整可编译且测试全绿的交付点，并汇报进度 x / 9。

## 5. 下游影响

- `caomei-auth` 正在工作区适配 1.9.0 Select `required`/`name`，本阶段不代改；升级后待 DOM/axe 复验。
- `momei` 升级 1.9.0 后可移除 `--caomei-multi-select-max-width: 100%` 冗余覆盖并评估 `tableStyle`；`caomei-todo` 的 B41 hydration / theme CSS 404 待下游复测。
- `local-super-agent` 的 Toast 去重/移动定位 workaround 由 M2-4 文档 recipe 沉淀；M1-1 修复后 `caomei-auth` 可移除 `rowsIntent` 绕过，由下游执行。
- 所有下游动作仅在本仓记录建议，不修改下游仓库。

## 6. 载体同步

- `docs/plan/todo.md`（Phase 67 进度表与 9 条原子条目）、`docs/plan/roadmap.md`（§1 当前态 + 阶段表 Phase 67 行）、`docs/plan/backlog.md`（移出 N6/N7/N8/N9/N13/N14；N4/N10/N11 收窄为可选 API/后续候选；N2/N3 等维持）、`docs/design/governance/index.md`（本登记批次）、`docs/plan/drafts/2026-12-21-next-stage-planning.md`（D1–D5 裁定记录）、Backlog 历史归档、`.session` 同批更新。

## 7. 风险

| 风险 | 处置 |
| :--- | :--- |
| DataTable 分页 watcher 修复误伤外部 `rows`/`totalRecords` 变更 | 用父级 v-model 回写夹具 + 外部 props 变更/控制分页对照测试锁定；保留事件顺序与载荷 |
| reduced-motion 样式改变默认视觉基线 | 静态虚线环 + 中心点仅作用于 `prefers-reduced-motion: reduce`；普通模式动画/尺寸不变；补真实计算样式与视觉基线复核 |
| 文档 scope 膨胀（N8/N14/N9/N10/N11） | 按主题分批 ≤10 文件；以下游真实 workaround 为证据；文档先行、API 后置（D3） |
| Downstream Compat 扩面受外部仓库状态/命令漂移影响 | M3-1 先只读确认；不满足时仅记录结论，不硬接入、不改下游 |
| 移动回归被误当作真机验收 | M4-1 只声明真实浏览器/axe 证据；真机与面板 keyboard 重定位维持 Backlog 条件项 |
| 下游工作区进行中状态变化 | 反馈回收只读记录 SHA/日期；不把未提交/未验证假设写成已解决 |
