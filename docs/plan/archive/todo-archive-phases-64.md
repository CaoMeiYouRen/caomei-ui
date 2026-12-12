## Phase 64：文档前门与浮层层级专项（**2026-12-13 完成并归档；不发布**）

- 时间：2026-12-12 登记，2026-12-13 完成；授权见[Phase 64 登记批次](../../design/governance/2026-12-12-phase64-registration.md)，交付见[Phase 64 归档批次](../../design/governance/2026-12-13-phase64-archive.md)。
- 范围与授权：用户 2026-12-12 指定研究并考虑执行 `caomei-ui#123`、浮层层级专项（弹窗上再弹窗及所有覆盖型组件）、其他可能问题；**3 条主线 / 12 条原子条目**（构成对账 4 + 6 + 2 = 12）。发布授权新规同日生效：仅窗口日 / 特别授权才考虑发版，任何 release 触发须用户授权。
- 非目标：不默认发布；不修改下游仓库；不做 RTL / 真机；不新增组件 / 运行时依赖；不做破坏性 API。

### M1 文档前门与组件页合同（4 条，全部交付）

- M1-1 提案研判（`33e3c02f`）：go（P0 + P1，P2 条件）；Top 20 实测缺口缩为 `cell-group` API、`alert` / `form` 无障碍节。
- M1-2 前门 P0（`2590ac76`）：README 198 → 123 行、首页 34 → 69 行、getting-started 99 → 89 行、导航 6 → 5 项 + 版本；中英文同构。
- M1-3 组件页合同 P1（`84e9b1a6`）：`cell-group` 改用 `<ComponentApi>`；`alert` / `form` 补中英无障碍节；总览加常用组件 + 按任务选型；新增安装 / 主题指南页并拆指南侧栏。
- M1-4 文档门禁 P2（`1f4ed4f1`）：新增 `check:front-door` / `check:component-pages`；line-count 收紧；单测 19 passed。

### M2 浮层层级专项（6 条，全部交付）

- M2-1 审计与契约（`f4b08c82`）：39 个 z token 文件分类；`1000 + (layer-1)×100` 模态栈、锚定 +49/+59/+69、Toast / Image 顶层。
- M2-2 内核与模态族（`22dadea7`）：`useModalLayer`；Dialog / Drawer / ConfirmDialog 自动分层；单层 1000/1001，第二层 1100/1101。
- M2-3 表单锚定浮层（`5aa39cde`）：Select / MultiSelect / AutoComplete / Combobox / DatePicker / TimePicker / ColorPicker；Cascader / TreeSelect 经 Popover。
- M2-4 导航 / 菜单 / 提示（`5319bb7e`）：Tooltip / Popover / Dropdown / ContextMenu / Menubar / HoverCard / NavigationMenu / NotificationPanel / Tour。
- M2-5 特殊层与文档（`2d0a6125`）：Toast / Image 顶层；Dialog 嵌套与 Drawer 内 Dialog 中英示例。
- M2-6 层级门禁（`0e22e6c0`）：接线契约 3 passed；嵌套 E2E 4 passed；既有 overlay E2E 18 passed；视觉 2 passed / 负向 2 failed；capture 重冻结 420 项 0 差异。

### M3 问题处置与收口（2 条，全部交付）

- M3-1 阶段内问题处置（`bc5ca5b4`）：10 项执行期问题登记并当批修复 / 按预期重冻结。
- M3-2 全量回归与收口：`pnpm verify`、`test:visual` 73 passed、全量 E2E（见归档 §3）、`capture:styles` 420 项 0 差异；载体同步；第 69 轮长期任务复核。

### 未覆盖边界

- 未发布 `1.8.0`；发布窗口与授权由用户裁定。
- 未修改下游仓库；下游升级为下游动作。
- 服务端初始即开且嵌套的模态按客户端挂载顺序分层（已知边界）。
- 显式 `zIndex` 的浏览器 E2E 未单独新增。
- 全量 E2E 结果见归档 §3。

### 遗留与后续候选

- 文档首页 live 示例体积、分组虚拟列表动态测量、Image 交互态基线、Card filled 钩子等继续留 Backlog。
- 下游 `momei` / `caomei-auth` / `caomei-todo` 可按 1.8.0 升级指引评估自动层级；本仓只读。
- 本地提交未推送（需用户授权）。

### 阶段总结

- **交付**：12 / 12；3 条主线全部闭环；`latest` 维持 `1.7.0`。
- **质量门**：`pnpm verify` 通过；`test:visual` 73 passed；`capture:styles` 420 项 0 差异；定向 E2E 通过。
- **Review Gate**：逐条 Pass；主要 warning 为 live 示例体积、SSR 初始嵌套边界、显式 zIndex 责任、capture 采样顺序。
- **长期任务**：第 69 轮已执行；待执行 0，条件触发 1 维持。
