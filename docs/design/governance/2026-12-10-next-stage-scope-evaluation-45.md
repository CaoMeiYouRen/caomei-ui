# 第四十五轮范围评估（下一阶段规划输入）

> 时间：2026-12-10
> 性质：**评估与选项，不构成阶段登记**（[规划规范 §3](../../standards/planning.md)）。阶段编号只在用户授权启动时分配。
> 前置：Phase 60 已于 2026-12-09 归档（交付 7 / 12，M1 发布收口搁置）；`latest` = `1.6.0`；无进行中阶段。

## 1. 当前事实快照（2026-12-10）

| 项 | 状态 | 取证（命令 / 时点） |
| :--- | :--- | :--- |
| master | `f616ba61`（CI 修复） | `git log --oneline -1` |
| 阶段 | Phase 60 归档完成，**无进行中阶段**；M1 发布收口 5 项登记 Backlog §1.6 | `docs/plan/todo.md` / `docs/plan/roadmap.md` §1 |
| 发布 | `latest` = `1.6.0`；`1.7.0` 窗口 **2026-12-12**（用户触发） | `npm view caomei-ui version --registry=https://registry.npmjs.org`（2026-12-10） |
| 未发布内容 | `v1.6.0..f616ba61` **100 个提交**，其中 `feat` 19 / `fix` 10（Phase 57 ~ 60：DataTable 排序与区间、管理端骨架、软键盘、`semantic-release` 26、移动端多尺寸补测、图片预览缩放与尺寸修复、提示条排版修复、归档轮次链守卫等） | `git rev-list --count v1.6.0..f616ba61`；`--grep='^feat'` / `'^fix'`（`--no-merges`） |
| open issue / PR | **0 / 0** | `gh issue list --state open` / `gh pr list --state open`（2026-12-10） |
| 安全 | Dependabot open **0**；Code Scanning open **0** | `gh api .../dependabot/alerts?state=open` / `code-scanning/alerts?state=open`（2026-12-10） |
| 审计 | UI `2026-12-06 standard pass`（同时为发版前 UI 审计）；安全 `2026-12-06 deep pass`；`nextAudit` = 2026-12-11（提示性；发版门禁按「最近审计 ≤ 7 天且在最近发布之后」判定） | `docs/design/governance/audit-state.json` |
| CI | master `f616ba61` Test / Deploy / Security / CodeQL / TODO 全 success | `gh run list --branch master`（2026-12-10） |
| 发布链 | `semantic-release` 26 + 共享配置 + `@semantic-release/npm` 13.2.0；**真实 OIDC 发布尚未验证**（dry-run 通过） | `package.json` / Phase 59 M5-1 记录 |
| 组件面 | 105 个公开组件页（Phase 60 归档时点值；`docs/components/*.md` 共 110 文件，含 `locale` / `composables` 等非组件页）；Phase 60 新增图片预览缩放、提示条排版修复 | `docs/design/components.md` §5 / Phase 60 归档块 |
| 回归装置 | `capture:styles` 408 项；`test:visual` 61；文档站 E2E（预览缩放 / 宿主排版渗透）；`check:archive-round-chains` | `pnpm capture:styles` / `pnpm test:visual` / `governance:check` |
| 依赖关键版本 | `typescript` ^6.0.3、`reka-ui` 2.12.0、`vite` ^8.3.1、`vitest` ^5.1.0、`eslint` ^10.15.0、`stylelint` 18.1.0 | `package.json` |

## 2. 候选盘点

> 评分口径见[规划规范 §3.1](../../standards/planning.md)。「建议」只是象限建议，不构成进入阶段的授权。本表覆盖当前 Backlog 全部活候选；同组内低分项合并列出。

| 编号 | 候选 | 来源 | 说明 | 重要 | 紧急 | 建议 |
| :--- | :--- | :--- | :--- | :-: | :-: | :-: |
| C1 | `1.7.0` 发布收口（含三仓只读复验） | Backlog §1.6（Phase 60 M1 搁置 5 项） | 100 个未发布提交、下游无法消费 Phase 57 ~ 60 能力；窗口 2026-12-12（紧急按 §3.1「明确时间窗」锚点取 4）；需审计复核 → 门禁 → 发布 → 发布后校验 → 三仓复验 | 5 | 4 | 首排 |
| C2 | 焦点环语义 token 统一 | Phase 60 M4-2 D1 | 各组件逐条 `outline`，覆盖点分散；token 化后一处覆盖，含 `outline-offset` 语义 | 3 | 2 | 排期 |
| C3 | 文档表格列数一致性机检 | Phase 60 归档批次 | 空单元格 / 丢列对 `lint-md`、链接、治理检查全透明（归档批次连续两轮被判 blocker）；候选 = 表头列数 ↔ 数据行列数检查 | 3 | 3 | 排期 |
| C4 | 桌面紧凑密度轴 | Phase 60 M4-2 D2 | 现只有尺寸档与触摸密度轴；无下游高密度需求 | 2 | 1 | 延后 |
| C5 | 异步态 `aria-busy` 统一 | Phase 60 M4-2 D3 | `aria-busy` 已在 6 个组件；Chart / Image 等仍用占位层 | 2 | 1 | 延后 |
| C6 | `CommandMenu` 命令面板 | Backlog §1.11 | 纯库间对齐，三仓零引用 | 1 | 1 | 延后 |
| C7 | 移动端四项条件候选（`Signature` / `IndexBar` / `Calendar` 事件 / `SwipeNavigate`） | Backlog §1.5 | 三仓仍无页面级证据，维持条件触发 | 3 | 2 | 延后 |
| C20 | `NumberKeyboard` / `FloatingBubble` 重新评估 | Backlog §1.5 | 可由 `InputNumber` + 系统键盘、固定定位 `Button` 承接；条件触发 | 2 | 1 | 延后 |
| C21 | 滚动容器键盘聚焦「无条件完整可见」 | Backlog §1.5 | Chromium 焦点滚动机制限制；条件触发 = 下游无障碍审计提出 | 2 | 1 | 延后 |
| C8 | 软键盘遮挡的输入 / 选择器 / 日期面板取证 | Backlog §1.5 | 仅底部 Drawer 有最小验收；真机未执行 | 2 | 2 | 延后 |
| C9 | 真机验收（iOS `dvh` / 触摸惯性 / OTP / 拖拽） | Backlog §1.5 | **等待设备或真机反馈** | 3 | 2 | 延后 |
| C10 | 下游协同（`momei` peer `kernel`、`caomei-todo` 文档） | Backlog §1.8 | 执行主体在下游，本仓等待输入 | 3 | 2 | 延后 |
| C11 | 文档站多版本 / Tailwind preset / Storybook | Backlog §1.6 | 均为条件触发，无当前需求 | 2 | 1 | 延后 |
| C12 | RTL 支持 / 语言矩阵长期扩容 | Backlog §1.4 | RTL 成本经裁定过高；语言扩容按下游需求逐项判定 | 3 | 1 | 延后 |
| C13 | `semantic-release` 26 beta 插件转正 | Backlog §1.6 | 两插件仍 beta；待上游 stable | 2 | 2 | 延后 |
| C14 | `typescript` 7 升级 | Backlog §1.6 | `vue-tsc` / `typescript-eslint` 未支持 | 3 | 2 | 延后 |
| C15 | CI 运行器镜像迁移检测（`ubuntu-26.04`） | Backlog §1.6 | 周级 e2e `Image:` 已出现 `ubuntu-26.04` 则冻结基线 | 3 | 2 | 延后 |
| C16 | dev 形态 hydration 守护 | Backlog §1.6 | 生产构建静默修补使告警恒 0 | 3 | 2 | 延后 |
| C17 | Rating 半星以外评分形态 | Backlog §1.1 | 条件触发：出现十分制 / 心形图标需求 | 2 | 1 | 延后 |
| C18 | 可选运行时 `@iconify/vue` peer（I5） | Backlog §1.9 | 条件触发：出现运行时按字符串加载的真实用例 | 2 | 1 | 延后 |
| C19 | SEC-B03 / B04 / B05 low 豁免复核 | Backlog §1.6 | 下一轮安全审计按复核条件对照 | 2 | 2 | 延后 |
| C22 | 文档站示例外链守卫漏判面扩展 | Backlog §1.6 | 现行守卫整文件 fail-closed；条件触发 = 出现合法非图片外链用例 | 2 | 1 | 延后 |
| C23 | `conventional-changelog` `!` 补丁撤回 | Backlog §1.6 | 条件触发 = preset parser 原生识别 `type(scope)!:` | 2 | 1 | 延后 |

> **候选覆盖声明**：Backlog §1 在册 30 行，本表按小节逐条覆盖——§1.1 = 1（C17）、§1.4 = 2（C12 合并两条）、§1.5 = 8（C7 四项 + C8 + C9 + C20 + C21）、§1.6 = 15（C1 / C2 / C3 / C4 / C5 / C11 / C13 / C14 / C15 / C16 / C19 / C22 / C23；C11 另合并 2 行，即 `Tailwind preset` 与 `Storybook`）、§1.8 = 2（C10 一行合并两条）、§1.9 = 1（C18）、§1.11 = 1（C6）。**逐条均有落点，无静默豁免**；三组合并列举的行名已在说明列逐个写出——C10 合并 `momei` peer `kernel` 与 `caomei-todo` 文档（§1.8 两行），C11 合并文档站多版本 / `Tailwind preset` / Storybook（§1.6 三行），C12 合并 RTL 与语言矩阵长期扩容（§1.4 两行）。

## 3. 阶段方向选项

### 方案 A：发布收口（推荐）

C1（审计复核 → 发布前门禁 → `1.7.0` 发布 → 发布后校验 → 三仓只读复验）→ 阶段收口。

- 规模：约 5–6 条原子条目。
- 收益：把 100 个未发布提交落到下游，形成可回滚发布节点；真实 OIDC 发布链首次验证。
- 风险：发布窗口需用户触发；组件长尾继续积压。

### 方案 B：发布 + 焦点环语义 token

C1 → C2 → 阶段收口。

- 规模：约 7–8 条。
- 收益：借发布窗口顺手统一焦点环 token（下游主题覆盖只需一处），且改动面集中在样式契约。
- 风险：`outline` 分散在全部交互组件，改动面大、视觉回归成本高；与发布窗口相邻需谨慎排期。

### 方案 C：发布 + 治理守卫小项

C1 → C3（表格列数机检）→ C5（`aria-busy` 覆盖评估）→ 阶段收口。

- 规模：约 7–8 条。
- 收益：清掉刚连续伤人的文档结构盲区，并把异步态标注面收口；治理收益确定、风险低。
- 风险：无功能收益；C2 继续积压。

### 方案 D：不发布，纯质量与治理

C2 / C3 → C8 → 阶段收口。

- 规模：约 5–7 条。
- 收益：专注组件一致性与测试装置。
- 风险：100 个提交继续积压，下游长期无法消费；与 `1.7.0` 窗口脱节。**不推荐**。

## 4. 待用户决策

| 编号 | 问题 | 选项 | 默认建议 |
| :--- | :--- | :--- | :--- |
| D1 | 下一阶段方向 | A / B / C / D / 组合（如 A + C） | A（发布收口） |
| D2 | `1.7.0` 发布窗口 | 维持 2026-12-12 / 顺延至用户指定日期 | 维持 2026-12-12 |
| D3 | 阶段容量上限 | 5–6 条（默认）/ 7–8 条 | 5–6 条 |

**默认落定（不占决策位）**：

- C2 焦点环语义 token：**默认延后**（发布优先；仅当 D1 选 B 或组合含焦点环时纳入，改动面覆盖全部交互组件，须独立排期）。
- C3 表格列数机检：**纳入**（若 D1 选 C 或组合含治理项时执行；治理收益确定、风险低）。
- C9 真机验收：**继续等待设备或真机反馈**，本阶段不排期。
- C7 / C20 / C21 移动端与滚动容器条件项：**维持条件触发**，无页面级证据不实现。

## 5. 发布前置提示（供 D2 参考）

- 审计门禁：最近 UI 审计 `2026-12-06`（standard / pass，且在最近发布之后），距 2026-12-12 为 6 天，仍满足 `uiCadenceDays = 7`；若发布推迟到 2026-12-13 之后（即 2026-12-14 及以后），最近审计已超过 7 天，须先跑新一轮 UI 审计并回写 `lastUiAudit` / `lastReleaseUiAudit`。
- `nextAudit` = 2026-12-11：周审计与发版前审计同批执行最省时；若 12-11 执行，须同批回写 `lastUiAudit` / `lastReleaseUiAudit` 才能在 12-12 发布时作为门禁证据。
- 100 个提交中有 `feat` 19 条，`1.7.0` 的语义版本判定为 minor；`semantic-release` 26 + `@semantic-release/npm` 13.2.0 已 dry-run，真实 OIDC 发布为首次。
- 三仓复验为**只读**（临时副本 / 独立 checkout），不修改下游工作区。
