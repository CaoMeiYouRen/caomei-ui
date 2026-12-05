# 下一阶段范围评估（第四十轮）：1.6.0 发布、通用虚拟列表与 UI 一致性

> 时间：2026-12-05
> 触发：用户指令「开始下一阶段规划」并完成 D1 ~ D5 决策。
> 性质：**评估记录，不构成阶段登记**。本记录盘点候选、给方案与成本；登记见同批 [Phase 56 登记批次](./2026-12-05-phase56-registration.md)。
> 基线：`master` = `8cd125d6`（Phase 55 已归档、无进行中阶段），`latest` = `1.5.0`。

## 1. 现状读数

| 面 | 读数 | 取证 |
| :--- | :--- | :--- |
| 版本 / 发布 | `latest` = `1.5.0`（2026-11-29）；`1.6.0` 已积压 Phase 47 ~ 55 | `package.json`；[Phase 55 归档](./2026-12-05-phase55-archive.md) |
| 规划状态 | 无进行中阶段；主窗口 Phase 51 ~ 55 | `docs/plan/todo.md` / `todo-archive.md` |
| 质量门 | `vitest` 4287 例通过；`governance:check` / `docs:check` / `lint-md` 全绿；`2f5dda38` CI 全 success | 本地读数；`.session/runtime-state.json` |
| 告警 / 协作 | 0 open issue / 0 open PR / 0 Dependabot / 0 Code Scanning | `gh issue/pr`、`gh api .../alerts` |
| 组件面 | 101 个组件条目 / 8 分组 | `check-docs-structure` |
| 国际化 | 17 语（预注册 2 + 按需 15） | `check-locale-ledger` |
| 发布节奏 | 距 1.5.0 已 6 天；下一个决策窗口 2026-12-05/06 | [长期任务](../../plan/recurring.md) §2 |
| 候选池 | 通用虚拟列表（4 / 2，排期）；UI-S01 / UI-O01 / placeholder 守卫（2 / 1）；RTL（3 / 1） | `docs/plan/backlog.md` |

## 2. 候选清单

| # | 候选 | 证据 | 重要 | 紧急 | 建议 |
| :-: | :--- | :--- | :-: | :-: | :--- |
| C1 | `1.6.0` 发布与三仓复验 | Phase 47 ~ 55 全部未发布；无 open 告警；发布链与下游兼容入口在位 | 4 | 4 | **首排** |
| C2 | 通用虚拟列表 | `reka-ui@2.12.0` 已导出 `ScrollAreaVirtualizer`；库内只有 `TreeVirtualizer`，无平面列表封装 | 4 | 2 | **排期** |
| C3 | UI 一致性小项（Combobox 命中区 / placeholder 守卫 / `<main>` landmark） | UI 审计 UI-S01 / UI-O01；Phase 55 M3-2 评估 | 2 | 1 | 延后（用户裁定纳入） |
| C4 | 动效 P2 / P3 回收 | Phase 53 动效审计 §2.3：4 个组件硬编码时长；2 个组件缺 reduce 兜底 | 2 | 2 | 延后（用户裁定纳入） |
| C5 | RTL 专项 | `dir` 未贯通、97 行物理方向属性 / 37 文件；15 ~ 25 文件 / 5 ~ 8 人日 | 3 | 1 | 延后（须单独立项） |
| C6 | 移动端条件候选（`Signature` / `IndexBar` / `Calendar` 事件 / `SwipeNavigate`） | Phase 54 M5-1 复证：四项页面级证据均不足 | 3 | 2 | 延后 |
| C7 | 7 语母语审校 | 7 语未审校；需外部母语输入 | 3 | 2 | 延后（外部输入） |
| C8 | 工具链升级 | `commitizen` 5 低风险；`typescript` 7 / `semantic-release` 26 被上游阻塞 | 1 ~ 3 | 1 ~ 2 | 延后 |
| C9 | 文档站多版本 / Storybook | 架构约束与成本未变 | 2 | 1 | 延后 |
| C10 | 性能预算收紧与 RUM | 当前为夹具级探针；真实 RUM 成本高 | 2 | 1 | 延后 |

**候选覆盖声明**：C1 ~ C10 均有落点；C1 ~ C4 为本轮纳入方向，C5 ~ C10 维持延后 / 条件触发。

## 3. 方案草案（不构成登记）

### 方案 A：发布 + 虚拟列表 + 一致性（用户已选）

- 4 条主线 / 13 条原子条目：**M1** `1.6.0` 发布收口（4）/ **M2** 通用虚拟列表（4）/ **M3** UI 一致性与动效小项（4）/ **M4** 阶段收口（1）。
- 顺序：先发布 `1.6.0`（覆盖 Phase 47 ~ 55），再做新组件与一致性；新工作随下一版本发布。

### 方案 B：只做 `1.6.0` 发布收口

- 2 条主线 / 6 条：发布前门槛、发布执行、发布后校验、版本句 / CHANGELOG、三仓复验、收口。
- 优点是最快发版；缺点是虚拟列表与一致性继续积压。

### 方案 C：虚拟列表 + 一致性（不发布）

- 3 条主线 / 9 条：虚拟列表 4 + 一致性 4 + 收口 1。
- 适合放弃本周末窗口；当前窗口临近，未采用。

### 方案 D：质量与一致性专项

- 3 条主线 / 8 条：Combobox 命中区、placeholder 守卫、`<main>` landmark、动效 P2 / P3、回归、收口。
- 不解决 `1.6.0` 积压，未采用。

### 方案 E：RTL 专项

- 3 条主线 / 8 条：方向 token 与 `dir` 贯通、组件物理方向收敛、RTL E2E / 文档。
- 成本 15 ~ 25 文件 / 5 ~ 8 人日，无下游硬需求，未采用。

## 4. 用户决策

| 决策点 | 结果 |
| :--- | :--- |
| D1 阶段取向 | **A**：发布 + 虚拟列表 + 质量小项 |
| D2 发布时点 | **本周末窗口内发布（2026-12-05/06）** |
| D3 虚拟列表形态 | **封装 Reka `ScrollAreaVirtualizer`**（不新增直接依赖；支持动态行高） |
| D4 质量小项 | **四项全取**：Combobox 命中区、placeholder AST 守卫、首页 `<main>` landmark、动效 P2 / P3 回收 |
| D5 下游复验 | **三仓**：caomei-auth / momei / dependfix |

## 5. 默认落定（无需单独提问）

- 发布执行前仍须用户最终确认；`pnpm release` / Release workflow 不在规划批次内执行。
- `1.6.0` 的发布范围 = Phase 47 ~ 55；虚拟列表与一致性小项随下一版本发布，不阻塞本次发版。
- 不新增运行时依赖；不改变公共 API 的既有语义（虚拟列表为新增导出）。
- 不做 RTL、移动端四项条件候选、7 语母语审校、`typescript` 7 / `semantic-release` 26、Storybook / 多版本文档、RUM。
- 不改下游仓库；下游复验只记录结果与 follow-up。

## 6. 复算

```bash
node scripts/docs/check-docs-structure.mjs
node scripts/governance/check-locale-ledger.mjs
gh issue list --state open --limit 20
gh pr list --state open --limit 20
gh api 'repos/CaoMeiYouRen/caomei-ui/dependabot/alerts?state=open&per_page=100' --jq 'length'
gh api 'repos/CaoMeiYouRen/caomei-ui/code-scanning/alerts?state=open&per_page=100' --jq 'length'
```

## 7. 非目标（本轮）

- 不发布 `1.7.0`；不改变 `1.6.0` 的版本判定。
- 不实现 RTL / 移动端四项条件候选 / 7 语母语审校 / 工具链被阻塞升级 / Storybook / 多版本文档 / RUM。
- 不做破坏性 API 变更；不新增运行时依赖；不修改下游仓库。
