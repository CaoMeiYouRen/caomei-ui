# 第四十四轮范围评估（下一阶段规划输入）

> 时间：2026-12-09
> 性质：**评估与选项，不构成阶段登记**（[规划规范 §3](../../standards/planning.md)）。阶段编号只在用户授权启动时分配。
> 前置：Phase 59 已交付 13 / 13 并归档；`latest` = `1.6.0`；无进行中阶段；`1.7.0` 窗口 2026-12-12。

## 1. 当前事实快照（2026-12-09）

| 项 | 状态 | 取证（命令 / 时点） |
| :--- | :--- | :--- |
| master | `db1ae3f4`（Phase 59 归档批次） | `git log --oneline -1` |
| 阶段 | Phase 59 归档完成，**无进行中阶段** | `docs/plan/todo.md` / `docs/plan/roadmap.md` §1 |
| 发布 | `latest` = `1.6.0`；`1.7.0` 窗口 **2026-12-12**（用户触发） | `npm view caomei-ui version --registry=https://registry.npmjs.org`（2026-12-09） |
| 未发布内容 | `v1.6.0..db1ae3f4` **82 个提交**，其中 `feat` 17 / `fix` 8（Phase 57 / 58 / 59 全部：PageHeader、NotificationPanel、LanguageSwitcher、Paginator 区间、DataTable 排序、Toolbar 档、软键盘、采样面、semantic-release 26 等） | `git rev-list --count v1.6.0..db1ae3f4`；`git rev-list --count --grep='^feat' --no-merges v1.6.0..db1ae3f4`（`^fix` 同口径；含 merge 时为 20 / 9，分支名行会被 grep 命中） |
| open issue / PR | **0 / 0** | `gh issue list --state open` / `gh pr list --state open` |
| 安全 | Dependabot / Code Scanning open 均 **0** | `gh api .../dependabot/alerts?state=open` / `code-scanning/alerts?state=open`（2026-12-09） |
| 审计 | UI `2026-12-06 standard pass`；安全 `2026-12-06 deep pass`；`nextAudit` = 2026-12-11（**提示性**，`check-audit-gate` 只读最近审计记录与 7 天窗口；发布前 12-11 审计须回写 `lastUiAudit` / `lastReleaseUiAudit` 才具发版前效力） | `docs/design/governance/audit-state.json`；`pnpm check:audit-gate --today=…` 实测 |
| CI | master `db1ae3f4` Test / Deploy / Security / TODO / CodeQL 全 success | `gh run list --branch master --limit 5` |
| 发布链 | `semantic-release` 26.0.2 + `@semantic-release/npm` 13.2.0（dry-run 通过；真实 OIDC 待发布窗口验证） | `package.json` / `2026-12-08-phase59-m5-1` 审查记录 |
| 组件面 | 105 个公开组件页（§11 登记成员数）；Phase 59 新增管理端骨架三件 | `docs/design/documentation-site.md` §11 / `check:components-overview` |
| 回归装置 | `capture:styles` 408 项；`test:visual` 61；mobile matrix 脚本已入库 | `pnpm capture:styles` / `pnpm test:visual` / `scripts/audit/mobile-matrix.mjs` |
| 依赖关键版本 | 声明值：`typescript` ^6.0.3、`semantic-release` ^26.0.1（解析 26.0.2）、`reka-ui` 2.12.0、`vite` ^8.3.1（解析 8.4.0）、`vitest` ^5.1.0、`eslint` ^10.15.0（解析 10.16.0） | `package.json` 声明值 + `pnpm ls --depth 0` 解析值 |

## 2. 候选盘点

> 评分口径见[规划规范 §3.1](../../standards/planning.md)。「建议」只是象限建议，不构成进入阶段的授权。**选择口径**：本表只列与「发布 / 当前阶段遗留 / 已登记候选」直接相关的条目；Backlog §1.6 的其余 3/2 项（`ubuntu-26.04` 检测、hydration 守护、TS 7 等）与 §1.1 / §1.9 低分项未逐条展开，不代表已判定不纳入。

| 编号 | 候选 | 来源 | 说明 | 重要 | 紧急 | 建议 |
| :--- | :--- | :--- | :--- | :-: | :-: | :-: |
| C1 | `1.7.0` 发布收口与三仓复验 | [Backlog §1.1](../../plan/backlog.md) 已决策待窗口 / 82 个未发布提交 | 需 2026-12-11 审计复核并回写发版前审计、版本句 / CHANGELOG、CI 发布、发布后 registry 冒烟与三仓复验。**下游当前无法消费 Phase 57 ~ 59 的全部能力** | 5 | 4 | 首排 |
| C2 | `FileUpload` 单行上传变体（先出形态评估） | [Backlog §1.11](../../plan/backlog.md#_1-11-高级组件候选-管理端与效率向) | `momei` 单仓证据、形态未决；先做形态评估再决定实现与否 | 3 | 2 | 延后 |
| C3 | `CommandMenu` 命令面板（⌘K） | 同上 | 纯库间对齐，三仓零引用，无时间压力 | 1 | 1 | 延后 |
| C4 | 软键盘输入 / 选择器 / 日期面板取证 | Phase 59 M3-2 交付面 + Backlog §1.5 | 模拟视口可补；真机仍需设备 | 2 | 2 | 延后 |
| C11 | 移动端组件多尺寸适配专项排查 | [Backlog §1.5](../../plan/backlog.md#_1-5-移动端与响应式候选) | Phase 59 M3-3 只覆盖 320 / 390 / 768；360 / 375 / 414 与桌面可用性未覆盖，属部分交付，行未回填。**触发条件 = 页面级证据或用户裁定** | 4 | 3 | 排期 |
| C5 | `semantic-release` 26 beta 插件转正跟踪 | Backlog §1.6 | `commit-analyzer` 14-beta / `release-notes-generator` 15-beta 实际生效；需上游 stable 后复验 | 2 | 2 | 延后 |
| C6 | RG-PS13 登记文件面默认注记 | Backlog §1.6 | 触发条件写明「下次阶段登记或收口」，D1 任一方案均会命中 → **条件触发命中，建议随阶段登记/收口处理** | 1 | 1 | 延后（触发命中） |
| C6b | RG-PS14 采样锚点与交付记录 | Backlog §1.6 | `menu.item.checked-indicator` 以 `svg` 为锚、注释与交付记录待补；小改动 | 2 | 1 | 延后 |
| C7 | 下游协同（`momei` 可选 peer `kernel`、`caomei-todo` 文档） | `todo.md` 未完成项汇总 / Backlog §1.8 | 执行主体在下游仓库，本仓等待外部输入 | 3 | 2 | 延后 |
| C8 | 移动端四项条件候选 | Backlog §1.5 | 三仓仍无页面级证据，维持条件触发 | 3 | 2 | 延后 |
| C9 | 文档站多版本 / Storybook / Tailwind preset | Backlog §1.6 | 均为条件触发，无当前需求 | 2 | 1 | 延后 |
| C10 | RTL / 语言矩阵长期扩容 | Backlog §1.4 | RTL 成本经裁定过高（3/1）；语言扩容按下游逐项判定（2/1） | 3 | 1 | 延后 |

## 3. 阶段方向选项

### 方案 A：发布收口（推荐）

C1（审计复核 + 发布前门禁 + `1.7.0` 发布 + 发布后校验 + 三仓复验）→ 阶段收口。

- 规模：约 4–6 条（审计复核 / 版本句与 CHANGELOG / CI 发布与 registry 冒烟 / 三仓复验 / 收口）。
- 收益：把 82 个未发布提交真正落到下游，形成可回滚的发布节点；`1.7.0` 窗口 2026-12-12 与 `nextAudit` 2026-12-11 排期相邻（12-11 审计须回写发版前审计记录后才具门禁效力）。
- 风险：发布窗口需用户触发；组件长尾继续积压。

### 方案 B：发布 + 单行上传形态评估

C1 → C2（只做形态评估与决策，不直接实现）→ 可选 C11（多尺寸补测）→ 收口。

- 规模：约 6–8 条。
- 收益：发布的同时收敛 `FileUpload` 变体的形态问题；实现仍留待下一阶段。
- 风险：阶段跨度略大；发布窗口需保持优先。

### 方案 C：发布 + 治理小项

C1 → C6 + C6b（RG-PS13 / PS14）→ C5 登记复核 → 收口。

- 规模：约 6–8 条。
- 收益：发布前顺手清理采样锚点与登记文件面口径，降低后续维护噪音。
- 风险：无功能收益；治理小项可随时穿插。

### 方案 D：纯质量 / 基建（不发布）

C4 → C6 + C6b → C5 → 收口。

- 规模：约 4–6 条。
- 收益：补齐软键盘其余取证与治理载体。
- 风险：82 个提交继续积压，下游长期无法消费；与 `1.7.0` 窗口脱节。

## 4. 待用户决策

| 编号 | 问题 | 选项 |
| :--- | :--- | :--- |
| D1 | 下一阶段方向 | **A 发布收口（推荐）** / B 发布 + 单行上传形态评估 / C 发布 + 治理小项 / D 纯质量基建 |
| D2 | `1.7.0` 发布窗口 | 2026-12-12 按原计划（需用户触发）/ 另行指定 |
| D3 | `FileUpload` 单行变体 | 纳入形态评估（B）/ 维持延后 |

> **默认落定（不占决策位）**：`CommandMenu`（1/1）维持延后；真机验收与移动端条件候选维持 Backlog，等待设备 / 页面级证据；`C11` 若未进入本阶段则继续留在 Backlog §1.5。

> 未获 D1 / D2 授权前，不分配阶段编号、不登记 `todo.md`。
