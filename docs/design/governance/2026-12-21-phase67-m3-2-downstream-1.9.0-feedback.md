# Phase 67 M3-2：1.9.0 下游升级反馈只读回收与记录

- **时间**：2026-12-22（只读快照；条目登记日 2026-12-21）
- **条目**：Phase 67 M3-2（1.9.0 下游升级反馈回收与记录）
- **输入**：[Phase 67 登记批次](./2026-12-21-phase67-registration.md) §2；[发布指南 §10.1](../../guide/release.md) 升级反馈回流五列范式
- **边界**：只读核对七家下游仓库 `git log` / `git status` / `package.json` / lockfile / 迁移记录；**不修改任何下游仓库**、不开外部 issue/PR、不将未验证假设写成已解决；本轮不 push / 不发布

## 1. 七家下游 1.9.0 状态（2026-12-22 只读回收，发布指南 §10.1 五列范式）

| 下游 | 版本与提交 | 适配动作 / 反馈 | 视觉基线 / 关键流处置 | 待下游后续动作 / 未覆盖（含证据） |
| :--- | :--- | :--- | :--- | :--- |
| `caomei-auth` | `1.9.0` 精确（lock `1.9.0`）；HEAD `06858a6b`；升级提交 `7271b20b` / `05be2bcb` | UI-03 改用 `CaomeiSelect :required` / `:name` / `:invalid`，移除单独 `aria-required` 透传；真实浏览器复测通过（`aria-required=true` / 隐藏原生 `select[required]` / 空值 invalid）；Dialog 未启用 `maximizable`，`registerLocale` 仍渲染前静态注册 | 550 条视觉用例全部通过、未更新基线；首轮视觉容器超时与 zh-TW 抖动经复跑通过，以 CI 固定容器为最终依据 | 保留 `dialog-layers.ts` 显式 1003/1005（等待全局浮层统一收敛）；未启用 `tableStyle` / Rating；无新上游缺陷。证据：`caomei-auth/docs/design/governance/2026-12-21-caomei-ui-1.9.0-upgrade.md`、`package.json:95` |
| `momei` | `^1.8.0`（lock `1.8.0`）；HEAD `254b654a` | 尚未升级 1.9.0；1.8.0 的 MultiSelect 宽度 workaround 仍在；无新增上游缺陷反馈；1.9.0 `tableStyle` / MultiSelect 根声明修复待升级后采用 | 1.8.0 视觉回归已于 2026-12-19 完成（55 passed / 2 skipped，3 张基线重采）；未在 1.9.0 复跑 | 升级后可移除 `link-governance.scss` 的 `--caomei-multi-select-max-width: 100%` 并评估 `tableStyle` 替换深选择器；`zIndex: 1003` 等显式覆盖暂留；页面级反馈/可选 peer `kernel` 仍待输入。证据：`package.json:144`、`pnpm-lock.yaml:5351`、`docs/design/governance/2026-12-19-caomei-ui-1.8.0-upgrade.md` |
| `dependfix` | `apps/platform` 精确 `1.8.0`（lock `1.8.0`）；HEAD `b16d52c5` | 仍 1.8.0；无新增缺陷反馈；1.9.0 发布自动 Downstream Compat 三家 success（含本仓 typecheck/build） | 无 e2e / 视觉脚本；关键流与视觉均未覆盖（本地 `inert` 手势人工复核） | **N13 reduced-motion 已由 Phase 67 M1-2 修复（提交 `beb4415e`，在 1.9.0 之后、待后续版本发布）**；升级后复验；证据：`apps/platform/package.json:54`、`pnpm-lock.yaml:4421`、1.9.0 兼容 run `50643853386` |
| `caomei-todo` | `^1.8.0`（lock `1.8.0`）；HEAD `d9aa33f` | 仍 1.8.0，未升级 1.9.0；公开仓库（master，pnpm 11，Node >=22）；M3-1 已登记 Downstream Compat；无新增上游缺陷 | 1.8.0 视觉回归/嵌套浮层已通过；有 `test:e2e:smoke` / `test:visual` 但需 Playwright 浏览器/CJK 字体/数据夹具，关键流与视觉按未覆盖登记（兼容矩阵仅 typecheck/build） | 下游复测 `B41`（设置页非 auto 主题 hydration mismatch，属下游问题）与 1.9.0 下 theme CSS 404（尚无上游复现证据）；`DataTable`/`Dialog` 等 1.9 能力采用待下游决定。证据：`package.json:57`、`pnpm-lock.yaml:3824`、`docs/plan/backlog.md`、本阶段 M3-1 记录 |
| `afdian-linker` | `^1.9.0`（lock `1.9.0`）；HEAD `3c0d6e7` | 已完成方案 B 迁移 S0–S6：1.9.0 基座接入、登录/认证/应用壳/后台页全量迁移，Vuetify 与 PrimeVue 依赖/配置/DOM 引用清零；无新上游缺陷反馈 | 视觉基线全量重采（13 张默认布局更新 + 5 张认证 0 diff），连续两次 18/18 PASS（diff 0）；S3–S5 真实浏览器探针 PASS | 暗色 / i18n 后置；`AGENTS.md` 旧 UI 栈现状因改全局需授权未改；未接入 Downstream Compat 矩阵；剩余低优先 N2/N3 与 N4 可选 size API。证据：`afdian-linker/docs/plan/2026-12-20-caomei-ui-migration-plan.md` §13、`docs/plan/todo.md`、`package.json:37` |
| `rss-impact-next` | `1.9.0` 精确（lock `1.9.0`）；HEAD `2661cfc` | 已完成 1.9.0 阶段 1（S1.0–S1.4）并移除 PrimeVue：基座/主题 token/应用壳/登录注册/i18n/三态主题/feeds/categories/articles/工作台/代理/个人中心完成；无新上游缺陷反馈 | 阶段 1 各切片 Playwright + axe 业务页验证通过、独立 Review Gate Pass | 阶段 2「Hook 与自定义查询」规划中；生产部署/旧库迁移按阶段 2/3 推进；未接入 Downstream Compat 矩阵。证据：`rss-impact-next/docs/plan/todo.md`（S1.0–S1.4）、`docs/plan/drafts/2026-12-21-phase2-hook-custom-query-implementation-plan.md`、`package.json:41` |
| `local-super-agent` | `^1.7.0`（lock `1.7.0`）；HEAD `ea51ccc` | 仍 1.7.0，未做 1.8/1.9 升级评估；控制台请求错误 toast 的 300ms 本地去重 + ≤900px 左上定位 CSS workaround 仍为 N11 证据；Dialog 以 `submitting` + 按钮 disabled/loading 约束；无新上游缺陷反馈 | 未在 1.9.0 复跑；工作区 14 项未提交改动为其它任务进行中（只读快照，不采信为验收） | 是否作为正式下游/纳入 Downstream Compat 仍待确认；1.8/1.9 升级评估待排期；工作区未提交改动不属本仓。证据：`package.json:34`、`pnpm-lock.yaml:2308`、`app/utils/error-toast.ts`、`app/assets/css/main.css:95-112`、`docs/plan/todo.md:59` |

## 2. 回收结论

- **1.9.0 已升级/迁移收口**：`caomei-auth`（UI-03 修复复测 + 550 视觉通过）、`afdian-linker`（S0–S6 迁移收口）、`rss-impact-next`（阶段 1 收口）共三家；未发现新的 1.9.0 上游阻塞缺陷。
- **仍停留在 1.8.0**：`momei`、`dependfix`、`caomei-todo`（升级与 workaround 处置待各自窗口；`caomei-todo` 已纳入兼容矩阵）。
- **仍停留在 1.7.0**：`local-super-agent`（正式下游身份与升级评估待确认；其 Toast workaround 已由 M2-4 recipe 沉淀）。
- **未验证/未覆盖**：下游关键流/视觉仅在各自项目记录（`caomei-auth` 550 视觉、afdian 18/18、rss Playwright+axe）；本仓 Downstream Compat 矩阵最低覆盖 `typecheck` + `build`，仅 `momei` 另配关键流/视觉，其余三家（`dependfix` / `caomei-auth` / `caomei-todo`）按未覆盖登记；未修改下游仓库，未以未提交工作区作为验收依据。
- 同步更新 `docs/plan/drafts/2026-12-21-next-stage-planning.md` §1.2/§2/§3.6/§4 状态、`docs/plan/backlog.md` §1.8 下游行与发布指南 §10「已消费但未接入 / 零消费」分类（基于上述只读证据）。

## 3. 验证与 Review Gate

- `lint-md` 7 文件 exit 0；`pnpm docs:check` exit 0；`check-governance-records` OK（631 记录 / 1023 md 指针）；`check-stage-progress` 通过；`check-staging-hygiene` / `git diff --cached --check` exit 0。
- 独立 reviewer（当前会话内 `subagent`，`quick`）：R1 **Reject**（RG-B01：误将 N13 写成 1.9.0 已修复，实际 Phase 67 M1-2 提交 `beb4415e` 在 1.9.0 之后；RG-B02：规划草案 §2/§3.6/§4 残留 2026-12-21 旧状态；RG-W01：记录 Gate/提交与验证未回填、todo 预写 Gate 结论；RG-W02：回收表改为五列范式；RG-S01：兼容矩阵覆盖措辞澄清），均已在本批修正；Round 2 复核记录见 `artifacts/review-gate/2026-12-21-phase67-m3-2-downstream-feedback-review.md`。

## 4. 提交与载体

- 提交：`b1f7dd6d docs(governance): 回收 1.9.0 下游升级反馈并同步规划状态`
- 同步：`docs/design/governance/index.md`、`docs/plan/drafts/2026-12-21-next-stage-planning.md`、`docs/plan/backlog.md`、`docs/guide/release.md`、`docs/i18n/en-US/guide/release.md`、`docs/plan/todo.md`
