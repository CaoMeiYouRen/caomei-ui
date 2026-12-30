# 2026-12-30 下一阶段规划评估（决策后历史快照）：下游 1.9.1 联动与 Compat 能力补齐

> **性质（历史快照）**：本文件保留 2026-12-30 **评估时点**内容（当时未获用户授权、未立项、未分配阶段编号；不改 `todo.md` / `backlog.md` / 代码 / 依赖 / 配置 / `AGENTS.md`；不 push / 发布 / 触发 workflow）。以下「待裁定 / 未授权 / 未创建阶段编号」均为评估时点历史描述，不代表当前状态。
> **2026-12-30 决策更新**：用户已选择方案 A（5 固定原子 + 1 可选），已登记为 [Phase 69 登记批次](../../design/governance/2026-12-30-phase69-registration.md)；执行状态以 `docs/plan/todo.md` 与 Phase 69 记录为准。
> **基线**：`master @ 695d0a16`（`origin/master` 同步，工作区干净）；`latest = 1.9.1`（2026-12-26 发布，tag `v1.9.1` = release 提交 `e21a866a`）；`v1.9.0..695d0a16` 共 56 个提交（其中 `v1.9.1..695d0a16` 为 3 个未发布 `chore(deps)` 安全 override 提交：`f394aa6b` node-forge、`a408a9ec` tar、`695d0a16` minimatch）；**当前无进行中阶段**（Phase 68 于 2026-12-26 归档，2 主线 / 4 原子，4 / 4，不发布）。
> **输入**：[Phase 68 归档批次](../../design/governance/2026-12-26-phase68-archive.md)、[1.9.1 发布审计](../../design/governance/2026-12-26-release-1.9.1-audit.md)、[1.9.1 发布前就绪报告](../../design/governance/2026-12-26-release-readiness.md)、[1.9.1 发布说明](../../release-notes/1.9.1.md)、[2026-12-26 周审计](../../design/governance/2026-12-26-weekly-audit.md)、[Backlog](../backlog.md)、[长期任务](../recurring.md)、[Phase 68 M2-1 判定表](../../design/governance/2026-12-26-phase68-m2-1-optional-api-decision.md)，以及 2026-12-30 18:44–18:45 +08 只读仓库 / 下游 / CI 快照。

## 1. 现状与结论摘要

- **发布状态**：`1.9.1` 已于 2026-12-26 成功发布（Release run `51956446757` success；tag `v1.9.1` → `e21a866a`；GitHub Release `isDraft=false` / `isPrerelease=false`；npm `latest=1.9.1`）；发布后 `downstream-compat` 自动派发 run `51958375593` **success**，6 个受检下游（`momei` / `caomei-todo` / `dependfix` / `afdian-linker` / `rss-impact-next` / `caomei-auth`）全部 success（含 Phase 68 M1-1 新增 `rss-impact-next` / `afdian-linker` 与 Phase 67 新增 `caomei-todo` 的**首次真实 run**）。
- **仓库状态**：`HEAD` = `origin/master` = `695d0a16`，工作区干净；最近 push CI（Test / Security Alerts / Deploy VitePress Pages / CodeQL，`695d0a16`）全部 success；当前 open issue / PR = 0 / 0；open Dependabot / Code Scanning 告警 = 0 / 0；审计状态 `lastUiAudit` / `lastSecurityAudit` = 2026-12-26 standard pass，`lastReleaseUiAudit` = 2026-12-26 standard pass，`nextAudit` = **2027-01-01**（月度 1 日需至少一次 `deep` UI 审计 + 安全基线复核，按周/月节奏另由长期任务承担）；`findings` 全部 `verified`。
- **下游现状（2026-12-30 只读快照）**：**7 家下游全部已升级 1.9.1**（`caomei-auth` / `momei` / `dependfix` / `caomei-todo` / `afdian-linker` / `rss-impact-next` / `local-super-agent`，package 与 lock 均为 1.9.1；均工作区干净）。相较 2026-12-26 快照的「3 家 1.9.0 / 3 家 1.8.0 / 1 家 1.7.0」，升级波次已完成；但**尚未回收 1.9.1 升级反馈**，workaround 是否已移除、是否有新缺口未确认。`local-super-agent` 仍**无 git remote**，不能进入上游 Compat；现有兼容矩阵的最低 `typecheck` + `build` 已覆盖 6 仓，关键流 / 视觉覆盖仍按仓未覆盖登记。
- **结论先行**：下一阶段不建议立即扩 API / 扩组件；优先做 **1.9.1 下游反馈回收 + Compat 首跑复盘 + 关键流 / 视觉能力补齐评估**，并继续把可选 API / 条件项留在 Backlog；发布 `1.9.2` 与 `2027-01-01` 月度 deep 审计按既有节奏另行处理，不自动立项或预排发布。
- **Round 2 与移动端衔接**：Round 2 的 [2026-12-24 下游反馈第二轮](./2026-12-24-downstream-feedback-round2.md)、[2026-12-25 方案 B 预评估](./2026-12-25-round2-plan-b-preassessment.md) 已结清为 Phase 68（4 / 4，2026-12-26 归档）：可选 API 6 项全留 Backlog、`Drawer` 视觉盒未触发、D2 未纳入、`caomei-todo` 首跑与新增相容条目的首次真实 run 已随 1.9.1 发布完成；Round 2 无未结的非人工待办，仅 **1.9.1 升级反馈回收**（C1）与 **Compat 关键流 / 视觉覆盖**（C2）待后续。移动端方面：1.9.0 M4-1 移动体验回归（2026-12-22，9 个原子之一）已通过；2026-12-24 后无新增移动端证据，D2 面板 `visualViewport`、真机验收（iOS `dvh` / 触摸惯性 / OTP）、`Drawer` 视觉盒均维持 Backlog 条件项，本阶段不启动，仅保留触发条件（真机 / 页面级证据 / 严格视觉盒审计或第二家下游反馈）。
- **当前非阻断观察**：1.9.1 后有 3 个未发布依赖安全 override 提交（`node-forge` / `tar` / `minimatch`）；2026-12-30 `Dependabot Updates` run `52677151156`（head `a408a9ec`）为 failure，规划评估未展开，建议后续只读核查其根因（不构成已确认组件库缺陷）。

## 2. 候选清单（含优先级 / 风险 / 依赖 / 估算 / 验收）

> 评分沿用规划规范 §3.1 双轴（重要 / 紧急，1–5）；候选不得自动进入 `todo.md` 当前阶段。Backlog 现有裁决不因本表改变。

| 编号 / 候选 | 现状与证据（2026-12-30） | 重要 / 紧急 | 风险 / 依赖 | 估算 | 验收标准 | 建议 |
| :--- | :--- | :-: | :--- | :-: | :--- | :--- |
| **C1 1.9.1 下游升级反馈回收（7 家）** | 7 家均已在 1.9.1（`caomei-auth` `db804304`、`momei` `361e4b05`、`dependfix` `b7b7e49c`、`caomei-todo` `de40f6aa`、`afdian-linker` `11848a1c`、`rss-impact-next` `6d2c08bd`、`local-super-agent` `ab3c3c8a`，均 clean；逐仓只读时点 2026-12-30 18:44–18:45 +08，非同一秒）；尚无 1.9.1 反馈登记 | 3 / 2 | 下游继续移动（须记时点与 SHA）；只读、无凭据需求；不把未验证写成已解决 | 1–2 人日 | 7 家 1.9.1 回收记录（版本 / HEAD / 升级提交 / workaround 收敛 / 新缺口 / 残余）；Backlog §1.8 与快照同步；不修改下游 | **推荐（首排）** |
| **C2 Downstream Compat 关键流 / 视觉能力补齐（`rss-impact-next` / `afdian-linker` / `caomei-todo`）** | 6 仓最低 `typecheck` + `build` 已在 1.9.1 run `51958375593` 全绿；关键流 / 视觉当前仅 `momei` 覆盖；rss `test:e2e` 需 Chromium，afdian `test:visual` 需 Chromium + 固定 Noto Sans CJK / DejaVu 字体 + 4 次矩阵调用，caomei-todo e2e/visual 需浏览器 / CJK 字体 / 数据夹具；`caomei-auth` / `dependfix` 无关键流能力 | 4 / 2 | 工作流能力扩展可能拉长 CI / 引入 font / flaky 风险；需用户裁定是否允许改 workflow 与真实 dispatch；外部下游命令 / 默认分支漂移 | 评估 1–2 人日 + 条件实现 2–4 人日 | 逐仓给出「接入 / 不接入 + 阻塞原因 + 成本 + 风险」决策表；若批准：矩阵 / 工作流头 / 发布指南 §10 中英 / 契约测试同步，且首次真实 run 按仓归因记录 | **推荐：先评估，按用户裁定条件实施** |
| **C3 `local-super-agent` 正式下游身份 / remote 确认** | 已升级 ^1.9.1（`ab3c3c8a`，clean），仍无 git remote、身份未确认；不能加入 Compat；旧工作区 workaround 已随升级变化待复核 | 2 / 1 | 依赖用户 / 下游提供 remote 与正式下游决定；无法通过上游 checkout 公共仓库接入 | 0.5 人日 | 只读确认 remote / 身份 / 1.9.1 后 workaround 状态；落 Backlog / 回收记录；未确认前维持不纳入 Compat | 条件项，并入 C1 顺带确认 |
| **C4 可选 API 六项（N9 / N4 / N10 / N11 / N2 / N3）** | Phase 68 M2-1 判定表：0 项达 ≥2 家明确 API 需求，全部留 Backlog「延后」；1.9.1 升级完成后需先经 C1 确认是否有新增需求 | 2 / 1 | 过早实现会扩公共 API 面与回归成本；依赖 C1 反馈与用户明确要求；当前无 ≥2 家证据 | 0.5–1 人日（仅复核表） | 回收后复核 ≥2 家证据；默认继续留 Backlog，不实现 API；若用户指定某项则另列 API 设计与验收 | **留 Backlog**；仅随 C1 复核 |
| **C5 `Drawer` 关闭按钮视觉盒（21.3px）条件项** | 仅 `caomei-todo` 1 家、下游 `deferred`，已有 `caomei-hit-target`（命中区 ≥24px）；触发条件「严格视觉盒审计或第二家下游反馈」未命中 | 2 / 1 | 视觉基线逐张归因；单仓证据；未触发即纳入会扩大范围 | 0.5–1 人日（条件） | 若解除条件：实测命中区 / 视觉盒，按实测决定最小修复或记录不修；否则维持 Backlog | 维持条件项，默认不纳入 |
| **C6 其他条件项：DatePicker `disabledDates`、Rating 其他形态、D2 `visualViewport`、真机、RTL、长尾组件、`CommandMenu` 等** | Backlog §1.1（`DatePicker` 禁用日期 4 仓未见调用、Rating 半星以外无触发）、§1.4（语言矩阵长期 / RTL 无新需求）、§1.5（D2 无新证据；真机缺设备；`Signature` / `IndexBar` / `Calendar` 事件视图 / `SwipeNavigate` / `NumberKeyboard` / 滚动容器键盘聚焦）、§1.11（`CommandMenu` 零引用） | 2–3 / 1–2 | 设备 / 下游需求 / 设计成本；`RTL` 需单独立项（15–25 文件估）；无凭据依赖（真机除外） | 0（本轮）/ 条件项按触发时另估 | 维持 Backlog 条件与触发条件；本轮不启动任何一项 | 保持条件项，不纳入 |
| **C7 其余 Backlog 基建 / 图标 / 动效候选** | Backlog §1.6（文档站多版本、Tailwind preset、Storybook、示例外链守卫、第三方 wrapper 通用冒烟、浮层自动层号回收、`semantic-release` beta 转正、CI 镜像迁移检测、TS 7、dev hydration 守护、SEC-B03/B04/B05 复核、桌面紧凑密度、异步 `aria-busy`、分组虚拟列表动态测量、Image 预览交互基线）、§1.9（I5 iconify）、§1.10（动效暂无在册候选；已登记 A1–A8） | 1–3 / 1–2 | 均无新触发证据；TS 7 / beta 插件受上游支持限制；SEC 复核触发条件与下一次审计对齐 | 本轮 0（仅登记）/ 触发时另估 | 保持 Backlog；不因新阶段默认启动；触发条件由对应记录承担 | 不纳入，维持 Backlog |
| **C8 周期审计与发布支持（非阶段原子）** | `nextAudit` = 2027-01-01（月度 1 日至少一次 `deep` UI 审计 + 安全基线复核；同时为周审计日）；1.9.1 后 3 个未发布 deps 安全 override 提交（`f394aa6b` / `a408a9ec` / `695d0a16`） | 3 / 3（周期义务） | 审计依赖真实浏览器 / 时间预算；发布需用户另行授权、窗口日与 ≥5 天间隔；`Dependabot Updates` failure run 需只读核查 | 审计按周 / 月任务；发布 0（不预排） | 2027-01-01 审计记录与 `audit-state` 更新；如需发布 1.9.2 另行授权并完成发布审计 | 走长期任务 / 发布授权，不占阶段原子；不预排发布 |

**候选覆盖声明**：§2 覆盖本轮可裁定候选 **8 组**（C1 ~ C8）。Backlog 逐节归属（按表行数核）：§1.1 共 8 行 = C4 六项可选 API（N2 / N3 / N4 / N9 / N10 / N11）+ C6 两项（Rating 半星以外、`DatePicker` disabledDates）；§1.4 共 2 行 → C6；§1.5 共 9 行 = C5 1 行（`Drawer`）+ C6 8 行（其余条件项）；§1.6 共 15 行 → C7；§1.8 共 6 行 → C1 / C2 / C3；§1.9 共 1 行 → C7；§1.10 无在册候选；§1.2 / §1.3 / §1.7 暂无在册候选；C8 为周期审计 / 发布支持（非 Backlog 候选）。无静默豁免。

## 3. 推荐方案与备选对比

| 方案 | 范围与主线 | 估算 | 优点 | 风险 / 不足 | 结论 |
| :--- | :--- | :-: | :--- | :--- | :--- |
| **方案 A（推荐：下游 1.9.1 联动与 Compat 能力评估）** | **M1 下游 1.9.1 联动与反馈回收**：M1-1 7 家反馈与 workaround 收敛回收（C1）、M1-2 `local-super-agent` remote / 身份边界确认（C3）、M1-3 可选 API 需求复核留 Backlog（C4 仅复核）、M1-4 Compat 1.9.1 run 复盘与六仓未覆盖风险台账（C2 背景）；**M2 Compat 关键流 / 视觉能力补齐**：M2-1 评估并出逐仓决策表（C2-1，固定）；M2-2（可选）若用户裁定批准再做条件接入 / 契约 / 文档（C2-2）。共 **2 条主线 / 5 固定原子 + 1 可选原子** | 固定 3.5–6 人日；含可选 5.5–10 人日 | 直接承接 1.9.1 全部下游升级与 Compat 首跑成功；不改运行时 API / 组件 / 依赖；先评估再改 CI，风险可控；不预排发布 | Compat 能力扩展若获批会改 workflow 并增加 CI 时间；评估仍可能结论「不接入」；下游继续移动需记录 SHA | **推荐**；先做 M1，M2 先评估、条件实施 |
| **方案 B（最小：仅 1.9.1 反馈回收）** | M1 7 家 1.9.1 反馈回收 + Backlog §1.8 / 可选 API 复核；不做 Compat 能力变更 | 1 主线 / 2 固定原子；约 1–2 人日 | 最快闭环、纯只读；零 CI 风险 | Compat 关键流 / 视觉缺口继续悬置；下一阶段仍需再评估 | 可接受的保守备选 |
| **方案 C（能力扩展：方案 A + 组件 / API 实现）** | 方案 A + 可选 API（N9 / N4 / N10 / N11 / N2 / N3）或高优先组件 / RTL 等实现 | 2–3 主线 / 8–12 原子；约 8–15+ 人日 | 一次补齐 API / 能力缺口 | 目前 0 项 ≥2 家明确需求，违背「先多仓确认」与既有 D3；公共 API / 测试 / 视觉面与回归成本高 | 不推荐当前启动；先经 C1 取证，若用户明确点名再单独立项 |
| **方案 D（不立项，仅周期治理）** | 不做阶段；只做 2027-01-01 审计、必要时另行授权 1.9.2 发布 | 0 新开发；约 0.25–0.5 人日（治理） | 零阶段范围风险 | 1.9.1 升级反馈与 Compat 首跑复盘无载体；问题会延迟暴露 | 仅在用户暂不排期时选择 |

**推荐理由**：7 家下游已全部升级 1.9.1 且 1.9.1 发布 / 兼容首跑成功，当前最需要的是**把 1.9.1 采用情况与残余 workaround 收回来**，再决定 Compat 关键流 / 视觉是否值得投入；可选 API 与条件项仍无新证据，不应抢跑实现。方案 A 与既有规划纪律（先证据、后实现、不预排发布）一致，容量可控。

## 4. 拟纳入 / 明确排除

- **编号映射（提名期 → 登记后，详见登记记录 §2）**：7 家反馈 `M1-1 → M1-1`；Compat 首跑复盘 `M1-4 → M1-2`；`local-super-agent` 边界 `M1-2 → M1-3`；可选 API 复核 `M1-3 → M1-4`；`M2-1` / `M2-2` 不变。
- **拟纳入（评估时点；方案 A，2 主线 / 5 固定原子 + 1 可选原子；固定 3.5–6 人日，含可选 5.5–10 人日）**：
  - M1-1 7 家 1.9.1 升级反馈与 workaround 收敛只读回收（C1）；M1-2 `local-super-agent` remote / 身份 / 1.9.1 后 workaround 边界确认（C3）；M1-3 可选 API 六项需求复核（仅证据汇总、留 Backlog，C4）；M1-4 Compat 1.9.1 run `51958375593` 复盘与六仓未覆盖风险台账（C2 背景）。
  - M2-1 Compat 关键流 / 视觉能力补齐评估（rss-impact-next / afdian-linker / caomei-todo；逐仓决策表、成本 / 风险 / 阻塞；C2-1）；M2-2（**可选 / 条件**）仅在用户批准后实施矩阵 / 工作流头 / 发布指南 §10 中英 / 契约测试联动（C2-2）。
- **明确排除**：不实现可选 API N9 / N4 / N10 / N11 / N2 / N3；不启动 `Drawer` 条件项、D2 `visualViewport`、真机验收、RTL、`DatePicker.disabledDates` 与长尾组件；不改公共 API / 组件 / 样式 / 依赖 / 下游仓库 / `AGENTS.md`；不发布 / 不预排 1.9.2；不把 2027-01-01 周期审计或发布支持算作阶段原子（由长期任务 / 用户另行授权承接）。
- **非目标**：不修改 `docs/plan/todo.md` 当前阶段、不修改 `docs/plan/backlog.md` 候选项裁决、不创建阶段编号；本轮评估本身不 push / 不发布 / 不触发 workflow。

## 5. 评估时点待用户裁定（≤5 项；已于 2026-12-30 选择方案 A，以下保留历史选项）

| 编号 | 问题 | 推荐 | 备选 |
| :--- | :--- | :--- | :--- |
| **N1** | 是否立项下一阶段？采用哪个方案与容量？ | **方案 A**（下游 1.9.1 联动与 Compat 能力评估；2 主线 / 5 固定 + 1 可选；固定 3.5–6 人日，含可选 5.5–10 人日） | B（仅反馈回收）/ C（含 API / 能力实现）/ D（不立项，仅周期治理） |
| **N2** | Compat 关键流 / 视觉能力（rss-impact-next / afdian-linker / caomei-todo）是否先评估并条件实施？ | **先评估（C2-1），按逐仓决策表由用户裁定是否实施 C2-2** | 仅评估不改 workflow / 不纳入本阶段 / 直接按推荐条件接入 |
| **N3** | 可选 API 六项与 `Drawer` / D2 / 真机 / RTL 等条件项如何处理？ | **维持 Backlog / 条件项，不实现、不启动**（仅随 C1 复核） | 指定 N9 或 N4 等单项进入实现（需另列设计与验收）/ 启动 RTL 等专项 |
| **N4** | 1.9.1 后 3 个依赖安全 override 提交（`f394aa6b` / `a408a9ec` / `695d0a16`）何时发布 1.9.2？ | **本轮不预排；用户另行授权发布窗口，并按发布指南完成审计 / 周回归后评估** | 一并纳入下一阶段发布窗口 / 明确不发布、仅保留 master |
| **N5** | `local-super-agent` 是否确认为正式下游并推动添加公开 remote？ | **先维持观察（M1-2 只读确认），不纳入 Compat** | 用户确认身份并由下游提供 remote 后再条件纳入 Compat |

## 6. 前置阻塞 / 依赖 / 残余

- **需要用户授权**：阶段立项与容量（N1）；Compat 评估后是否实施（N2）；若实施 C2-2 需修改 `.github/workflows/downstream-compat.yml` 与触发真实 workflow run；发布 1.9.2 需单独授权、窗口日与 ≥5 天间隔。
- **外部依赖 / 阻塞**：`local-super-agent` 无 git remote（无法 checkout 入 Compat）；rss / afdian / caomei-todo 的浏览器 / CJK 字体 / 数据夹具环境与 CI 时长；下游仓库持续变化（回收必须记录时点与 SHA）。
- **周期义务**：`nextAudit` = 2027-01-01，月度 `deep` UI 审计 + 安全基线复核须在该日或之后触发；下一次阶段收口 / 发布前仍须执行长期任务门槛复核（当前最近第 73 轮，2026-12-26）。
- **待只读核查**：`Dependabot Updates` run `52677151156`（2026-12-30，head `a408a9ec`）failure 原因未在本评估展开；1.9.1 后 `Dependabot` / 安全告警当前均为 0。
- **不把未验证写成已解决**：7 家已升级 1.9.1 为 2026-12-30 package / lock 快照，不表示 workaround 已移除或页面级问题已闭环；`local-super-agent` 身份仍未确认；Compat 关键流 / 视觉仍未覆盖。

## 7. 证据与边界

- **仓库快照**：`git status` 干净；`HEAD` = `origin/master` = `695d0a16`；`v1.9.1` tag / npm latest 1.9.1 / GitHub Release v1.9.1（2026-12-26 发布）；`downstream-compat` run `51958375593` completed success（6 仓）；最近 push CI 于 `695d0a16` 全部 success；open issue / PR / 安全告警 0 / 0 / 0。
- **下游快照（2026-12-30 18:44–18:45 +08 只读）**：`caomei-auth` `db804304`（1.9.1）；`momei` `361e4b05`（^1.9.1）；`dependfix` `b7b7e49c`（1.9.1）；`caomei-todo` `de40f6aa`（^1.9.1）；`afdian-linker` `11848a1c`（^1.9.1）；`rss-impact-next` `6d2c08bd`（1.9.1）；`local-super-agent` `ab3c3c8a`（^1.9.1，无 remote）；均干净。
- **评估时点边界**：本评估只读；当时未修改 `todo.md` / `backlog.md` / 代码 / 配置 / 依赖 / `AGENTS.md` / 下游；当时未创建阶段编号；未 push / 发布 / 触发 workflow；除本规划草案文档外无仓库改动（后续登记与执行以 Phase 69 记录为准）。评审：独立 Review Gate 工件见 `artifacts/review-gate/2026-12-30-next-stage-planning-review.md`。
