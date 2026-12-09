# Phase 59 登记批次（2026-12-07）

- 授权：用户 2026-12-07 就[第四十三轮范围评估](./2026-12-07-next-stage-scope-evaluation-43.md) 决策 **D1 = C（纯组件批次）/ D2 = 本周内发布 `1.7.0` / D3 = 组件批次再加语言切换器 / D4 = 纳入 DataTable 两项 / D5 = 纳入 `capture:styles` 采样面补齐 / D6 = 真机验收留 Backlog**，并备注 4 项：① `Toolbar` 在 769–1023px 的容器收敛档 ② 软键盘遮挡优化 ③ 移动端组件多尺寸适配专项排查 ④ `semantic-release` 26 升级并同步升级 `semantic-release-cmyr-config`。
- 阶段名：**组件批次、移动端专项与 1.7.0 发布**；阶段编号 **Phase 59**（已有最大编号 + 1，经用户授权启动）。
- 发布：用户 2026-12-07 补充裁定 **`1.7.0` 不在本阶段发布，最近窗口为 2026-12-12**。原 D2（本周内发布）由该补充裁定取代：发布条目移出本阶段，转 [Backlog](../../plan/backlog.md) 的「已决策待窗口」过渡态；本阶段只做 `semantic-release` 26 的升级与验证（不触发发布）。
- 前置：Phase 58 已归档（9 / 9）；`latest` = `1.6.0`；`v1.6.0..9320ae60` 有 52 个未发布提交。

## 1. 范围

D1 取「纯组件批次」为主干，叠加用户备注的三项质量 / 移动端专项与一项工具链升级。`1.7.0` 发布按 2026-12-07 补充裁定移出本阶段（窗口 2026-12-12），本阶段不触发发布；M5 只保留工具链升级与收口。

## 2. 原子条目

| 条目 | 重要 / 紧急 | 验收口径 | 文件面 | 依赖 |
| :--- | :-: | :--- | :--- | :--- |
| M1-1 `PageHeader` 实现与测试 | 4 / 2 | 标题 / 描述 / 操作区 / 面包屑槽四段式；插槽作用域最小集；响应式与 320px 不截断；单测覆盖插槽与语义 | `src/components/page-header/**`、`src/index.ts`、`src/nuxt/components.ts`、`test/a11y/fixtures.ts` | 无 |
| M1-2 `PageHeader` 文档与登记面 | 4 / 2 | 中英组件页 + 示例 + 侧栏 / 总览 / 台账（10 语 locale 不涉及） | `docs/**`（组件页 / 示例 / 侧栏 / 总览 / §11 / §5 / 移动端矩阵）、`docs/.vitepress/**` | M1-1 |
| M1-3 通知中心面板实现与测试 | 4 / 2 | 铃铛触发器 + 列表（未读 / 已读）+ 空态 + 「全部已读」；键盘与读屏可达；单测覆盖已读状态迁移 | `src/components/notification-panel/**`、`src/index.ts`、`src/nuxt/components.ts`、`test/a11y/fixtures.ts`、`src/icons/**`、`scripts/governance/check-overlay-z-index.test.mjs`、E2E 浮层夹具与清单 | 无 |
| M1-4 通知中心面板文档与示例 | 4 / 2 | 中英组件页 + 示例 + 登记面 | `docs/**` | M1-3 |
| M1-5 语言切换器实现与文档 | 3 / 2 | 基于 `DropdownMenu` + `useLocale` 的组合件；语言清单来自 locale 台账（全部内建语种）；中英文档 + 示例 | `src/components/language-switcher/**`、`src/index.ts`、`src/nuxt/components.ts`、`test/a11y/fixtures.ts`、`test/a11y/exceptions.ts`、`docs/**` | 无 |
| M2-1 DataTable 分页区间文案 | 3 / 2 | 「x 到 y 共 n 条」区间文案接入 Paginator（含全部内建语种 locale 键与回退）；受控 / 非受控两种模式行为一致 | `src/components/paginator/**`、`src/locale/**` | 无 |
| M2-2 DataTable 受控排序第三次点击清除 | 3 / 2 | 受控排序下第三次点击回到未排序并 emit 空排序；非受控行为不变；单测覆盖三态循环 | `src/components/data-table/**` | 无 |
| M3-1 `Toolbar` 769–1023px 容器收敛档 | 3 / 2 | 该区间工具栏按容器宽度收敛（溢出折叠或换行，二选一需在 P 阶段定稿）；769 / 1023 边界与 768 / 1024 相邻档不回归 | `src/components/toolbar/**`、`docs/**` | 无 |
| M3-2 软键盘遮挡优化 | 3 / 2 | 取证：移动端视口下聚焦输入 / 选择器 / 日期面板时的遮挡现状（模拟视口，标注非真机）；修复后 `visualViewport` 场景不遮挡提交按钮；文档补已知边界。**收口口径（2026-12-09）**：最小验收以底部 Drawer 提交按钮为准，输入 / 选择器 / 日期面板的取证转 Backlog §1.5 | 相关组件 + `docs/guide/mobile.md` | 无 |
| M3-3 移动端组件多尺寸适配专项排查 | 3 / 2 | 按 320 / 390 / 768 三档逐组件核对（矩阵已存在）；产出偏差清单并按「必修 / 记录」分流，必修项在同条目内修复 | `docs/guide/mobile-readiness.md`、相关组件 | 无 |
| M4-1 `capture:styles` 采样面补齐 | 3 / 2 | 列表 / 菜单项 `[data-highlighted]` 与选中态纳入采样；重冻结基线；负向对照（改一处颜色应报差异） | `test/capture/**` | 无 |
| M5-1 `semantic-release` 26 升级 | 3 / 2 | 按[调研结论](./2026-12-07-semantic-release-26-research.md) §5 执行：升 `semantic-release@^26.0.1` + 共享配置 `^1.1.1`，**显式钉 `@semantic-release/npm@^13.2.0`** 挡住 beta 发布插件，release 工作流补 `npm install -g npm@11`；`pnpm release:manual --dry-run` 验证插件加载与 notes；失败回退 25 并留痕 | `package.json`、`pnpm-lock.yaml`、`.github/workflows/release.yml` | 无（不依赖发布窗口） |
| M5-2 阶段收口 | 3 / 2 | 更新 todo / roadmap / 归档载体；执行阶段收口门槛复核；全部治理门禁通过 | `docs/plan/**` / 治理索引 / `.session` | M1 ~ M5 |

**构成对账**：5 条主线 / **13 条原子条目**（5 + 2 + 3 + 1 + 2 = 13）。**编号时点**：原登记 14 条（M5-1 发布 / M5-2 升级 / M5-3 收口），2026-12-07 补充裁定移出发布后重编号为 M5-1 升级 / M5-2 收口。**交付状态（2026-12-09）**：13 / 13 全部交付，待归档评估；`1.7.0` 仍由用户按 2026-12-12 窗口触发。

## 2.1 主线范围与最小验收

- **M1 组件批次**：只做管理端骨架三件（页面头 / 通知中心 / 语言切换器），不做 `FileUpload` 单行变体（留 Backlog）、不做命令面板。最小验收 = 实现 + 中英文档 + 登记面 + 单测。
- **M2 DataTable 下游诉求**：只做区间文案与受控排序第三次点击清除，不改其它排序契约。最小验收 = 定向单测 + 中英文档 + locale 键一致。
- **M3 移动端专项**：只做用户点名的三项；真机验收仍留 Backlog。最小验收 = 三档视口读数 + 修复项回归 + 已知边界文档。
- **M4 回归装置**：只补采样面与重冻结，不改装置架构。最小验收 = `capture:styles` 全量通过 + 负向对照。
- **M5 工具链与收口**：只做 `semantic-release` 26 升级与阶段收口；**不触发任何发布**（`1.7.0` 窗口在 2026-12-12，由用户另行触发）。

## 3. 非目标

- **不发布 `1.7.0`**（移出本阶段，窗口 2026-12-12）；不做 RTL、真机验收（D6 留 Backlog）、移动端四项条件候选、命令面板、`FileUpload` 单行变体。
- 不做 TS 7、文档站多版本 / Storybook / Tailwind preset。
- 不做破坏性 API 变更；不新增运行时依赖（`semantic-release` 升级属 dev 工具链）。
- 不改下游仓库；不预分配下一阶段编号；不发布 `2.0`。

## 4. 容量与批次

- 13 条原子条目（原登记 14 条，2026-12-07 重编号），单条 ≤10 文件 / ≤800 行。M1-3 / M1-5 若超阈值，按「实现 / 文档」拆批并说明。
- 建议顺序：M1-1 ~ M1-5 → M2-1 / M2-2 → M3-1 ~ M3-3 → M4-1 → M5-1（26 升级）→ M5-2 收口。
- 发布不在本阶段：`1.7.0` 窗口为 2026-12-12，届时由用户触发，本阶段交付的条目随该窗口一起发布。

## 5. 下游影响

- M1 三件为新增组件（纯增量，无既有 API 变更）；M2 为 Paginator / DataTable 行为增强（默认行为保持）；M3 为移动端样式与布局收敛；M4 只影响本地回归装置。
- `1.7.0`（2026-12-12 窗口）将包含 Phase 57 / 58 的 52 个未发布提交与 Phase 59 已交付条目（DataTable 四项、Avatar 两项、Form 三项、混色 token、审计门禁、管理端骨架组件等）。

## 6. 载体同步

- `docs/plan/todo.md`（当前阶段 / 进度表 / 条目表）、`docs/plan/roadmap.md`（§1 与阶段表）、`docs/plan/backlog.md`（迁出已登记候选：DataTable 行、`semantic-release` 26 行、`capture` 采样面行、§1.11 三行；发布行回填为「已决策待窗口 2026-12-12」）、`docs/design/governance/index.md`（本批次）、`.session`（Phase 59 任务态）同批更新。

## 7. 风险

| 风险 | 处置 |
| :--- | :--- |
| `1.7.0` 移出本阶段后，发布窗口（2026-12-12）与本阶段交付节奏脱节 | 本阶段只保证条目可发布；窗口由用户触发，未完成条目顺延到下一窗口 |
| `semantic-release` 26 默认传递依赖是 beta 发布插件 | 按[调研](./2026-12-07-semantic-release-26-research.md) §5 显式钉 `@semantic-release/npm@^13.2.0`，补 `npm install -g npm@11`；`dry-run` 验证，失败回退 25 并留痕 |
| `@semantic-release/core` 1.0 beta 与本地 4 个插件脚本的钩子兼容性未知 | `dry-run` 覆盖插件加载与 notes 生成；不兼容则回退，不在发布窗口冒险 |
| 软键盘遮挡只能模拟视口 | 明确标注「模拟（非真机）」，真机复验留 Backlog |
| `Toolbar` 收敛档形态（折叠 vs 换行）未定 | P 阶段先出两案对比与影响面，再定稿 |
| 新增两个组件拉高文档 / 登记面工作量 | M1-2 / M1-4 单列条目，避免与实现混批超阈值 |
