# Phase 64 归档批次（文档前门与浮层层级专项）

- **时间**：2026-12-12 登记，2026-12-13 完成
- **授权**：用户 2026-12-12 指令：研究并考虑执行 `caomei-ui#123`；浮层层级专项（弹窗上再弹窗及所有覆盖型组件）；其他可能问题。同日发布**发布授权新规**（仅窗口日 / 特别授权才考虑发版，任何 release 触发须用户授权）。
- **登记**：[Phase 64 登记批次](./2026-12-12-phase64-registration.md)
- **发布**：**本阶段不发布**；`latest` 维持 `1.7.0`；发布授权规则已写入[发布指南 §1](../../guide/release.md) / [Git 规范 §6](../../standards/git.md) / [长期任务](../../plan/recurring.md)。

## 1. 交付总览

| 主线 | 原子条目 | 交付 | 提交 |
| :--- | :-: | :-: | :--- |
| M1 文档前门与组件页合同 | 4 | 4 / 4 | `33e3c02f` / `2590ac76` / `84e9b1a6` / `1f4ed4f1` |
| M2 浮层层级专项 | 6 | 6 / 6 | `f4b08c82` / `22dadea7` / `5aa39cde` / `5319bb7e` / `2d0a6125` / `0e22e6c0` |
| M3 问题处置与收口 | 2 | 2 / 2 | `bc5ca5b4` / 本批次 |
| **合计** | **12** | **12 / 12** | — |

## 2. 逐主线交付

### M1 文档前门与组件页合同

- **M1-1 提案研判**（`33e3c02f`）：结论 go（P0 + P1，P2 条件）；实测 Top 20 缺口缩为 `cell-group` API 形态、`alert` / `form` 无障碍节；定义 P0 页面结构、P1 组件页合同与 P2 门禁。
- **M1-2 前门 P0**（`2590ac76`）：README 198 → 123 行、首页 34 → 69 行（安装 + 组件预览 + 3 条用户路径）、getting-started 99 → 89 行、顶部导航 6 → 5 项 + 版本；中英文同构。
- **M1-3 组件页合同 P1**（`84e9b1a6`）：生成器登记 `cell-group` 二级组件并改用 `<ComponentApi>`；`alert` / `form` 补中英无障碍节；组件总览加常用组件 + 按任务选型；新增安装 / 主题指南页并把指南侧栏拆为开始 / 使用 / 开发。
- **M1-4 文档门禁 P2**（`1f4ed4f1`）：新增 `check:front-door` / `check:component-pages` 接入 `docs:check`；line-count 收紧为 README 140、首页 80、getting-started 100；单测 19 passed（含负向 fixture）。

### M2 浮层层级专项

- **M2-1 审计与契约**（`f4b08c82`）：审计 39 个 z token 文件，区分模态 / 锚定 / 特殊层 / 局部层叠；定义 `1000 + (layer-1)×100` 模态栈、锚定 +49/+59/+69、Toast / Image 顶层与显式 `zIndex` 覆盖。
- **M2-2 内核与模态族**（`22dadea7`）：`useModalLayer` + Dialog / Drawer / ConfirmDialog 自动分层；单层仍 1000/1001，第二层 1100/1101；显式 zIndex 保留；测试 104 passed。
- **M2-3 表单锚定浮层**（`5aa39cde`）：Select / MultiSelect / AutoComplete / Combobox / DatePicker / TimePicker / ColorPicker 接入；Cascader / TreeSelect 经 Popover 覆盖；测试 280 passed。
- **M2-4 导航 / 菜单 / 提示**（`5319bb7e`）：Tooltip +59、Popover/Dropdown/ContextMenu/Menubar/HoverCard/NavigationMenu/NotificationPanel +49、Tour +69；测试 140 passed。
- **M2-5 特殊层与文档**（`2d0a6125`）：Toast / Image 顶层；Dialog 嵌套（Select / Dropdown / Tooltip / Confirm / 内层 Dialog）与 Drawer 内 Dialog 中英示例；真实浏览器 1001/1101 层级。
- **M2-6 层级门禁**（`0e22e6c0`）：接线契约 3 passed（负向 fixture）；嵌套 E2E 4 passed；既有 overlay E2E 18 passed；嵌套视觉基线 2 passed / 负向 2 failed；`capture:styles` 6 处 z 变化后重冻结 420 项 0 差异。

### M3 问题处置与收口

- **M3-1 阶段内问题处置**（`bc5ca5b4`）：登记 10 项执行期问题（文档插值 TypeError、自动 import 位置、lint、夹具重复 ref、E2E 选择器、capture z 变化、无障碍标题变体、MIN_TARGETS、英文设计链接），均在当批修复或按预期重冻结。
- **M3-2 全量回归与收口**：`pnpm verify`、全量 `test:visual` 73 passed、全量 E2E（见 §3）、`capture:styles` 420 项 0 差异；todo / roadmap / 归档 / 治理索引 / `.session` 同步；第 69 轮长期任务复核。

## 3. 质量门与验证

| 门禁 | 结果 |
| :--- | :--- |
| `pnpm verify` | 通过（lint / lint:css / lint:md / typecheck / typecheck:docs / test / build / check:build / check:resolver / check:nuxt / check:qrcode-treeshake / docs:build / docs:check:i18n-routing / governance:check） |
| `pnpm test:visual` | **73 passed**（本阶段最后一次全量；此后全量视觉移交 CI `Visual` job） |
| `pnpm test:e2e`（全量） | **移交 CI**：Test 工作流 `Interactive E2E (*)` 三分片 + `Cross-browser` + 周回归；本地只跑定向 |
| 定向 E2E | `playwright test test/e2e/overlay-layers.e2e.ts --project=desktop` **4 passed**；`playwright test test/e2e/overlay-collaboration.e2e.ts test/e2e/overlay-stacking.e2e.ts --project=desktop` **18 passed** |
| `pnpm capture:styles` | **420 项 0 差异** |
| 文档构建 | `docs:build` 通过（无 TypeError） |
| 治理守卫 | 阶段 / 归档 / 规划 / 文档 / 计数 / 审计门禁全绿 |

> **本地 / CI 分工（2026-12-13 用户口径）**：本地只跑受影响范围（lint / typecheck / 定向测试 / 定向 E2E），全量 `verify`、`test:e2e`、`test:visual` 由 CI 承载；`test/e2e/overlay-layers.e2e.ts` 已同批登记到 Test 工作流 `Interactive E2E (overlay)`。规则落点：[测试规范 §5.2](../../standards/testing.md#_5-2-本地与-ci-的分工)、[GitHub 协作规范 §4](../../standards/github-collaboration.md)、[AI 协作规范 §9](../../standards/ai-collaboration.md)。

> 期间修复：`check:planning-numbers` 命中新门禁注释中的规划编号；`check-governance-counts` 命中历史记录中的 `MIN_TARGETS = 9` 引述（加「当时」快照标记）；`check-components-overview` 因总览新增 `##` 分组被误判（改为 `###`）；`diff-consumer-impact` 因 `cell-group` 被当新组件（生成器改为 `includeSecondary` 可选，文档生成开启、发布差分关闭）。

## 4. 第 69 轮长期任务门槛复核

- **代码复用治理**：`useLabelAttrs` 23 / `labelAttrs` 21 / 模板级 `:aria-label="label"` 4 / 继承契约 15 / 含内联同名字段 68 / `useFocusControl` 4 / `useAttrs()` 20；与第 68 轮逐项一致。
- **样式重复收敛**：`color-mix(in srgb, var(--caomei-color-text) 8%` → 2 文件（Select / Input，未达 ≥3）；field-shell 四组件共有声明 0（input 4 / textarea 1 / input-number 0 / tags-input 17）。
- **结论**：待执行批次 0 项；条件触发 1 项维持；已判定不纳入 5 项维持；Phase 64 的文档前门与浮层统一接线属共享契约复用，未形成新的重复模式。

## 5. 未覆盖边界

- 未发布 `1.8.0`；发布窗口与授权由用户另行裁定。
- 未修改下游仓库；下游升级 / 覆盖迁移为下游动作。
- 服务端初始即打开且嵌套的模态按客户端挂载顺序分层（已知边界）。
- 显式 `zIndex` 的浏览器 E2E 未单独新增（单测 + 既有 overlay-collaboration 覆盖）。
- 全量 E2E 结果见 §3；若为部分通过，以失败项归因为准。

## 6. 遗留与后续候选

- 文档首页 live 示例增加少量客户端 JS；如体积敏感可改静态代码块。
- 分组虚拟列表动态测量 + 粘性、Image 交互态基线、Card filled 独立钩子等继续留 Backlog。
- 下游 `momei` / `caomei-auth` / `caomei-todo` 可按 1.8.0 升级指引评估自动层级；本仓只读。
- 本地提交未推送（需用户授权）。

## 7. 阶段总结

- **交付**：12 / 12；3 条主线全部闭环；`latest` 维持 `1.7.0`。
- **Review Gate**：逐条 Pass（M1-1 ~ M3-1、M3-2）；主要 warning 为 live 示例体积、SSR 初始嵌套边界、显式 zIndex 责任、capture z 采样顺序。
- **长期任务**：第 69 轮已执行，待执行批次 0，条件触发 1 维持。
- **阶段编号**：Phase 64 归档；下一阶段编号待用户裁定，`1.8.0` 不默认纳入。
