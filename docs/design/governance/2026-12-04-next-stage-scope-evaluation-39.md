# 下一阶段范围评估（第三十九轮）：发布收口、视觉对比度与跨内核

> 时间：2026-12-04
> 触发：用户指令「开始下一阶段规划」。
> 性质：**评估记录，不构成阶段登记**。本轮只盘点候选、给方案与成本；登记须用户明确决策，不新增阶段编号、不改公共 API、不发布。
> 基线：`master` = `fedf7bbb`（Phase 53 已归档、无进行中阶段），`latest` = `1.5.0`。

## 1. 现状读数

| 面 | 读数 | 取证 |
| :--- | :--- | :--- |
| 版本 / 发布 | `latest` = `1.5.0`；`1.6.0` 积压（Phase 53 已含 3 个新组件 + 7 语 + 复数工具） | `package.json`；[Phase 53 归档](./2026-12-04-phase53-archive.md) |
| 规划状态 | 无进行中阶段；Phase 53 已归档；主窗口 Phase 49 ~ Phase 53 | `docs/plan/todo.md` / `todo-archive.md` |
| 质量门 | `pnpm verify` 全绿（4282 例）；`fedf7bbb` Test / Deploy / Security / TODO / CodeQL 全 success | 本地 verify；`gh run list` |
| 告警 / 协作 | 0 open issue / 0 open PR / 0 Dependabot / 0 Code Scanning | `gh issue/pr`、`gh api .../alerts` |
| 组件面 | 101 个组件页 / 8 分组；移动端组件 11 个 | `check-docs-structure`；`docs/components/index.md` |
| 国际化 | 17 语（预注册 2 + 按需 15）；7 语未母语审校；RTL 未支持 | [Phase 53 归档](./2026-12-04-phase53-archive.md) |
| 性能 | 性能探针通过；首屏 3.0–4.4s（夹具级）、JS 386.4 KB / CSS 135.7 KB gzip | [M6-1 记录](./2026-12-03-phase53-mobile-perf.md) |
| 对比度 | 语义边框已修到 ≥3:1；默认装饰性边框 `--caomei-color-border` 对白底约 **1.24:1** | [内容压力记录](./2026-12-03-phase53-content-stress.md) §3 |
| 动效 | P2 硬编码时长与 P3 未声明 reduce 兜底未逐项回收 | [动效审计](./2026-12-03-phase53-motion-audit.md) §2.3 |
| 真机 / 跨内核 | iOS `dvh`、触摸惯性、OTP 自动填充、Firefox / Safari 仍未实机 | [Phase 53 归档](./2026-12-04-phase53-archive.md) §5 |

## 2. 候选清单

| # | 候选 | 证据 | 重要 | 紧急 | 建议 |
| :-: | :--- | :--- | :-: | :-: | :--- |
| C1 | `1.6.0` 发布与下游复验 | `1.5.0` 之后积累 Phase 47 ~ 53；无 open 告警；发布链与下游回归入口已在位 | 4 | 3 | **首排** |
| C2 | 默认边框 token 3:1 与视觉基线重冻结 | 默认 `--caomei-color-border` 约 1.24:1；影响全库视觉基线 | 3 | 2 | **排期** |
| C3 | 动效 P2 / P3 回收 | `auto-complete` / `button` / `image` / `progress-bar` 等硬编码时长或未声明 reduce 兜底 | 2 | 2 | 排期 |
| C4 | 跨内核定向取证（Firefox / WebKit） | 浮层定位、滚动锁、`DragSort`、`PinchZoom` 未实机；可用 Playwright 定向 spec | 3 | 2 | **排期** |
| C5 | 真机验收（iOS `dvh` / 惯性 / OTP） | 需设备或真机反馈，仓内不设自研自动化 | 3 | 2 | 延后（外部条件） |
| C6 | RTL 专项 | `dir` 未贯通、物理方向属性 97 行 / 37 文件、方向图标 26 处；15–25 文件 / 5–8 人日 | 3 | 1 | 延后（须单独立项） |
| C7 | `xl` 断点与 1536+ 宽屏规则 | `Col` 增 `xl` + 容器 / 表格密度规则；10–15 文件 / 3–5 人日 + 测试 | 3 | 1 | 评估后置 |
| C8 | 7 语母语审校 | 7 语未审校；缺包回落已登记 | 3 | 2 | 排期（外部输入） |
| C9 | 文档站单 Demo 抽屉（P2） | 设备预览 P1 已落地；P2 需 Demo 注册表与预览路由，3–4 天 | 3 | 1 | 延后 |
| C10 | 移动端条件候选（`Signature` / `IndexBar` / `Calendar` 事件 / `SwipeNavigate`） | 四项页面级证据均不足；触发条件未满足 | 3 | 2 | 延后 |
| C11 | 工具链（`typescript` 7 / `semantic-release` 26） | 均被上游阻塞（TSLint peer / semantic-release 回归） | 3 | 2 | 延后（等触发） |
| C12 | 性能预算收紧与 RUM 接入评估 | 现阶段为夹具级探针；真实 RUM 成本高 | 2 | 1 | 延后 |

**候选覆盖声明**：C1–C12 均有落点；C5 / C6 / C8 / C10 / C11 为条件或外部输入，C1–C4 / C7 / C9 为本轮可决策方向。

## 3. 方案草案（不构成登记）

### 方案 A：发布与质量收口（推荐）

| 主线 | 候选 | 原子条目（草案） |
| :--- | :--- | :--- |
| M1 发布交付 | C1 | 发布前检查与 dry-run / `1.6.0` 发布执行（须最终授权）/ 下游复验 / 发布记录与版本句 |
| M2 视觉对比度 | C2 | 边框 token 3:1 方案与影响面 / 实现与全库视觉基线重冻结 / 文档口径 |
| M3 动效回收 | C3 | P2 硬编码时长与 P3 reduce 兜底逐项处置 / E2E 或契约断言 |
| M4 跨内核 | C4 | Firefox / WebKit 定向 spec / 差异登记与修复 / 回归入口 |
| M5 文档与候选 | C7 / C9 | `xl` 评估（不实现）/ 单 Demo 抽屉评估（不实现） |

**构成**：5 条主线 / 约 **12–14** 条原子条目。适合「发布 + 质量债」闭环，风险是边框 token 会重冻结视觉基线。

### 方案 B：宽屏与文档体验优先

| 主线 | 候选 | 说明 |
| :--- | :--- | :--- |
| M1 宽屏 | C7 | `xl` 断点、容器宽度、表格密度、三处规范与测试 |
| M2 文档站 | C9 | 单 Demo 抽屉、注册表与预览路由 |
| M3 发布准备 | C1 | 只做发布前检查，不执行发布 |

**构成**：3 条主线 / 约 **8–10** 条；不触碰视觉基线，但发布继续积压。

### 方案 C：国际化深化

| 主线 | 候选 | 说明 |
| :--- | :--- | :--- |
| M1 RTL | C6 | `dir` 贯通、逻辑属性、方向图标、RTL E2E 与视觉基线 |
| M2 审校 | C8 | 7 语母语审校与缺包回落复核 |
| M3 发布准备 | C1 | 只做发布前检查 |

**构成**：3 条主线 / 约 **9–12** 条；成本最高（RTL 5–8 人日 + 审校外部输入）。

### 方案 D：移动端条件候选

**不推荐**：`Signature` / `IndexBar` / `Calendar` 事件视图 / `SwipeNavigate` 的页面级证据仍不足，按 Phase 51 / 52 口径不应先做组件；会重复「无页面证据先做组件」的风险。

## 4. 决策点

- **D1 下一阶段形态**：
  ① **方案 A：发布与质量收口**（推荐；5 主线 / 12–14 条）
  ② **方案 B：宽屏与文档体验**（3 主线 / 8–10 条）
  ③ **方案 C：国际化深化（RTL + 审校）**（3 主线 / 9–12 条）
  ④ 其它组合（请说明主线）
- **D2 `1.6.0` 发布**：
  ① 本阶段执行发布（仍须发布前最终授权）
  ② 只做发布前检查与 dry-run，发布留待后续窗口
  ③ 继续积压，本阶段不碰发布
- **D3 默认边框 token 3:1**：
  ① 纳入并重冻结视觉基线（方案 A 必选）
  ② 只出方案与影响面，不改 token
  ③ 不做
- **D4 跨内核 / 真机**：
  ① 跨内核定向 spec 纳入，真机继续登记
  ② 只登记，不做
- **D5 高成本项（RTL / `xl` / 单 Demo 抽屉）**：
  ① 只做评估，不实现（推荐）
  ② 选一项实现（请指定）
  ③ 全部延后

## 5. 默认落定（无需单独提问）

- 本阶段**未获最终授权不执行 `npm publish` / `pnpm release`**；D2 ① 也须在发布前再次确认。
- 不新增语言（无下游需求）；RTL 不随语言批次顺手做。
- 不实现移动端条件候选；`SwipeNavigate` 维持契约。
- 不升级被上游阻塞的工具链（TS 7 / semantic-release 26）。
- 评估记录不写入 `todo.md` 当前阶段；登记须用户 D1–D5 决策后另立登记批次。

## 6. 复算

```bash
node scripts/governance/check-locale-keys.mjs
node scripts/governance/check-locale-ledger.mjs
node scripts/docs/check-mobile-matrix-counts.mjs
gh issue list --state open --limit 20
gh pr list --state open --limit 20
gh api 'repos/CaoMeiYouRen/caomei-ui/dependabot/alerts?state=open&per_page=100' --jq 'length'
gh api 'repos/CaoMeiYouRen/caomei-ui/code-scanning/alerts?state=open&per_page=100' --jq 'length'
```

## 7. 非目标（本轮）

- 不登记阶段编号、不改 `todo.md` / `roadmap.md` 当前阶段。
- 不发布、不改公共 API、不改下游仓库、不引入依赖。
- 不做全量 E2E 宽屏化、不做 RTL 实现、不做真机取证（外部条件）。
