# Phase 70 登记批次（下游驱动的移动端、性能与样式对标打磨）

- **授权**：用户 2027-01-01 决策 `dec_6c47e6a2` 选择 [2027-01-01 下一阶段规划草案](../../plan/drafts/2027-01-01-next-stage-planning.md) **方案 A（约 5–9 人日）：B1 移动端窄屏边界 + C1 性能基线加固 + C2 包体 / 按需审计 + D1 极简 style 侵入审计 + E1 一线组件库对标刷新**；2027-01-02 登记为 Phase 70。
- **阶段**：**下游驱动的移动端、性能与样式对标打磨**；编号 **Phase 70**（上一阶段 Phase 69 已归档，已有最大编号 + 1）。
- **前置基线（2027-01-02 只读核对）**：Phase 69 已归档（2 条主线 / 5 固定原子，5 / 5；不发布）；`latest` = `1.9.1`（2026-12-26 发布，tag `v1.9.1` = `e21a866a`）；`HEAD` = `7bf9cad3`（`origin/master` = `4e48e782`，本地 ahead 2 含既有 2027-01-01 周审计落档提交 `f60826e6` 与规划草案提交，均未 push）；工作区干净；`lastUiAudit` / `lastSecurityAudit` = 2027-01-01 `standard` `pass`（`lastDeepAudit` = 2026-12-05，`nextAudit` = 2027-01-08）；`lastReleaseUiAudit` = 2026-12-26 `standard` `pass`；open issue 0 / open PR 1（`dependfix` 自动安全修复 PR #172，非本阶段范围，不合并）；open Dependabot 告警 2（开发作用域 `glob@14.0.9`，`SEC-W01` 非阻断）/ open Code Scanning 0；7 家下游（2027-01-01 21:07 快照）均采用 1.9.1，`local-super-agent` 无 git remote。
- **发布**：**本阶段不发布、不预排 1.9.2**；任何 Release / 发布 / 打包须用户另行明确人工授权，且满足发布窗口与 ≥5 天间隔；本阶段不触发 release / workflow_dispatch / tag / push。
- **口径**：方案 A = **5 条主线 / 5 条固定原子**（每条主线 1 条原子：B1 / C1 / C2 / D1 / E1）；不设可选原子。Phase 69 的 Compat 条件项（Phase 69 M2-2）不启动；可选 API 六项、`Drawer` 视觉盒、面板软键盘重定位（B2）、真机、RTL、`DatePicker` 禁用日期、Rating 其他形态、长尾组件 / `CommandMenu` 等维持 Backlog / 条件项；`1.9.2` 未授权、不预排；2027-01-01 月度 `deep` 审计与 `SEC-W01` 不在本阶段自动启动。

## 0. 用户裁定（2027-01-01，dec_6c47e6a2）

| 项 | 裁定结果 | 本阶段落地 |
| :--- | :--- | :--- |
| 方案 | **方案 A**（约 5–9 人日） | 登记 Phase 70；5 条主线 / 5 条固定原子，仅授权 B1 / C1 / C2 / D1 / E1 |
| 移动端 | B1 先做（`SelectButton` / `Slider` 窄屏边界并复核高使用面组件） | M1-1；B2 仅等待页面 / 软键盘证据，不实现 |
| 性能 | C1 先校准基线 + C2 包体 / 按需审计；性能门禁 / CI workflow 改动另行批准 | M2-1（C1）+ M3-1（C2）；不改 workflow |
| 极简模式 | 仅 D1 只读审计 + 方法报告；不改默认 `minimal` 呈现；D2 另裁 | M4-1；功能可用性 / 可访问性 / 布局 / 命中区 / 焦点不可削 |
| 视觉对标 | E1 刷新一线组件库矩阵；E2 待 E1 + 下游证据后另选 | M5-1；不做代码实现，无下游证据的纯对齐项继续 Backlog |
| 未授权项 | 不启动 M2-2 / 可选 API / `1.9.2` 发布 / 月度 `deep` 审计 / `SEC-W01` / 条件项 | 非目标与执行边界 §3 |
| 发布 | 不发布、不预排 1.9.2 | 不触发 Release / tag / push / dispatch |

## 1. 范围

按方案 A 登记 **5 条主线 / 5 条原子条目**（构成对账 1 + 1 + 1 + 1 + 1 = 5），每条主线 1 条原子：

- **M1 移动端窄屏边界修复（B1，1 条固定）**：高使用面窄屏边界实测与修复（`SelectButton` 长选项、`Slider` 极窄容器；复核 `Select` / `DatePicker` / `Drawer` / `DataTable`）。
- **M2 性能基线加固（C1，1 条固定）**：2027-01-01 基线复测与探针口径评估，先校准、不先改阈值。
- **M3 包体与按需加载审计（C2，1 条固定）**：`dist` gzip / chunk / shared 依赖与按需加载路径审计，按发现再决定是否另批优化。
- **M4 极简模式 style 侵入审计（D1，1 条固定）**：只读审计 + 分类报告（F 功能必需 / V 视觉装饰 / H 钩子 / X 覆盖阻力），不修改默认 `minimal` 呈现。
- **M5 一线组件库对标矩阵刷新（E1，1 条固定）**：刷新对标矩阵（补齐旧矩阵未取证格），结合下游使用面输出差距与收益 / 风险清单，不做代码实现。

> **编号说明**：本阶段原子编号为 `M1-1` ~ `M5-1`，与 Phase 69 的 `M1-1` ~ `M2-1` 是不同阶段命名空间；Phase 69 的 `M2-2`（Compat 条件实施）不在本阶段，且本阶段不启动。

## 2. 原子条目（固定）

| 条目 | 重要 / 紧急 | 验收口径 | 文件面 | 依赖 |
| :--- | :-: | :--- | :--- | :--- |
| M1-1 B1 移动端窄屏边界修复（`SelectButton` 长选项 / `Slider` 极窄容器，复核高使用面组件） | 4 / 3 | 真实浏览器（320 / 360 / 390 / 768 视口）复现并修复真实溢出 / 裁切：Option 采用截断 / 换行 / 容器滚动等不改公共 API 的最小方案，`Slider` 极窄容器收敛轨道最小宽；补 / 更新单测与 Playwright 响应式回归；键盘 / 触摸 / ARIA 不回归；`capture:styles` 与受影响视觉基线复核；文档（`responsive.md` / `mobile-readiness.md` / 组件页）按需同步；不改默认 `minimal` 语义与公共 API | `src/components/select-button/**`、`src/components/slider/**`、`test/e2e/**`、`docs/design/responsive.md`、`docs/guide/mobile-readiness.md`、`docs/components/**`、`docs/design/governance/**` | 无 |
| M2-1 C1 性能基线校准与探针加固 | 4 / 3 | 记录当前 HEAD 的基线复测（运行环境、重复次数 / 中位数 / 方差）；评估并（在不破坏现有预算与探针的前提下）补强移动形态 / 组件级场景等口径；不静默放宽阈值、不在无数据前调整预算；不修改 CI workflow / 不接阻断门禁；报告可复算并落治理记录 | `scripts/release/mobile-perf-budget.json`（仅在有数据依据时调整，默认不改）、`scripts/release/check-mobile-perf.mjs`、`test/e2e/mobile-perf.e2e.ts`、`test/e2e/fixtures/perf*.html`、`docs/standards/testing.md`、`docs/design/governance/**` | 无（C2 依赖其基线口径） |
| M3-1 C2 包体与按需加载审计 | 4 / 3 | 只读审计入口 barrel / shared chunk / 重复依赖 / 图标导入 / 样式重复 / 可选 peer 隔离与按需路径；量化 `dist` gzip 与 chunk 贡献；输出高收益优化建议与风险评估（含不改公共 API / 导出契约、不把可选 peer 变必需）；本轮仅审计，不实施优化（如需实施另批 + 授权）；下游只读消费面证据留档 | `docs/design/governance/**`（审计报告）；只读 `dist/` / `scripts/release/**` / `src/**` | M2-1（基线口径） |
| M4-1 D1 极简模式 style 侵入审计 | 3 / 2 | 按草案 §3.3.1 方法产出只读报告：声明静态分类（F / V / H / X）、7 家下游覆盖归类（钉定 SHA，沿用 Phase 61 口径）、真实浏览器 `minimal` 抽样 computed style、不可覆盖项与优先级清单；每条结论有源码 / 下游 / 浏览器证据；不改默认 `minimal` 视觉、不改公共 API / 组件行为；报告可复算并入索引 | `docs/design/governance/**`（审计报告）；只读 `src/**` / `docs/design/theming.md` / 下游仓库 | 无 |
| M5-1 E1 一线组件库差距矩阵刷新 | 4 / 2 | 按当前版本与官方文档取证刷新 Phase 60 / 61 / 66 旧矩阵的未取证格（至少覆盖高频组件：表单 / 选择器 / 数据展示 / 浮层）；每格标版本 / 来源，未取证格明确标注；覆盖声明逐格对账；结合 7 家下游使用面输出差距 + 下游证据 + 收益 / 风险 + 建议清单；不做代码实现 | `docs/design/governance/**`（对标矩阵报告） | 无 |

**构成对账**：**5 条主线 / 5 条原子条目**（构成对账 1 + 1 + 1 + 1 + 1 = 5）。

## 3. 非目标与执行边界

- 不发布 / 不打包 / 不打 tag / 不触发 Release / `workflow_dispatch` / 不 push；不预排 `1.9.2`。
- 不启动 Phase 69 的 Compat 条件实施（Phase 69 M2-2）；不实现可选 API（N9 / N4 / N10 / N11 / N2 / N3）；不启动 `Drawer` 视觉盒、面板软键盘 `visualViewport` 重定位（B2 仅等待证据）、真机验收、RTL、`DatePicker` 禁用日期、Rating 其他形态、长尾 / `CommandMenu` 等；不启动性能 CI 门禁接入（C5）；不改 7 家下游仓库、不合并 PR #172。
- 不修改 `AGENTS.md`；不修改公共 API / `minimal` 默认视觉 / 依赖 / workflow / 发布配置；不读 / 写真实 secret / `.env`。
- 不启动 2027-01-01 月度 `deep` UI 审计与 `SEC-W01`（`glob@14.0.9`）处理；不修改 `audit-state.json`；`1.9.2` 不预排。
- 若切片超出方案 A 范围或需改公开 API / 默认行为，先停止并在回执中请求确认；不把未执行的验证写成通过。

## 4. 容量与批次

- 5 条固定原子，单批 ≤10 文件 / ≤800 行；估算约 5–9 人日（B1 1–2、C1 1–2、C2 1–2、D1 1–2、E1 1–2）。
- 批次：**批次 1** Phase 70 登记（本记录 + `todo.md` / `roadmap.md` / 治理索引 / 规划草案决策指针）；**批次 2** B1 移动端窄屏边界；**批次 3** C1 性能基线加固；**批次 4** E1 对标矩阵刷新；**批次 5** C2 包体 / 按需审计；**批次 6** D1 极简 style 侵入审计；每批独立 Review Gate Pass（代码 / 视觉批次按 deep + 安全视角，纯只读评估按 standard / quick 声明），成功即本地提交中文 Conventional Commit。
- 如某批结论为「条件不满足 / 不建议实施」，在记录中列明条件与建议，不扩大范围。

## 5. 下游影响

- 7 家下游均已在 1.9.1（2027-01-01 快照），本阶段只读回收证据、不改下游、不向上下游开 issue / PR。
- B1 若改组件默认窄屏视觉，需评估对下游 1.9.1 视觉基线与消费面影响并记录；不改变桌面默认形态与公共 API。

## 6. 载体同步

- 本登记记录、[2027-01-01 规划草案](../../plan/drafts/2027-01-01-next-stage-planning.md) 决策指针、`docs/plan/todo.md`（Phase 70 当前阶段 / 进度表 / 5 原子）、`docs/plan/roadmap.md`（§1 当前态 + Phase 70 行）、`docs/design/governance/index.md`（本登记批次）。

## 7. 风险

| 风险 | 处置 |
| :--- | :--- |
| B1 改窄屏视觉可能影响 `capture:styles` / 视觉基线与下游覆盖 | 先真实浏览器复现并记录改动前后证据；仅做最小不改变桌面默认形态的修复；按规程更新基线并留痕；不改公共 API |
| 性能基线受共享主机 / headless 启动波动影响 | 记录运行环境与重复读数（中位数 / 方差）；不无数据调阈值、不静默放宽预算；CI 门禁另行授权 |
| 极简 / 对标审计只读结论被误解为实施授权 | 记录明确「只读 / 不改默认 minimal / 不做代码实现」；需决策项另列并等待用户裁定 |
| 范围蔓延（可选 API / 条件项 / 发布 / 审计） | 非目标 §3 与批次边界约束；每批独立 Review Gate 检查越权 |
| 7 家下游持续移动 | 只读快照记录 SHA / 时点；工作区脏仅作观察，不作验收证据 |

## 8. Review Gate

见独立 Review Gate 工件 `artifacts/review-gate/2027-01-02-phase70-registration-review.md`（结论以工件为准）；文档门禁与 Review Gate 通过后本地提交，不 push。
