# Phase 69 M1-2：Downstream Compat 1.9.1 首跑复盘

- **时间**：2026-12-30（只读复盘；run 事实为 2026-12-26）
- **条目**：Phase 69 M1-2（Compat run `51958375593` 6 仓 success 的覆盖 / 缺口 / 可增益项复盘）
- **输入**：[Phase 69 登记批次](./2026-12-30-phase69-registration.md) §2；`.github/workflows/downstream-compat.yml`；`docs/guide/release.md` §10；`gh run view 51958375593` 只读输出
- **边界**：只读查看 run / workflow / 发布指南；未修改 workflow、契约测试、发布指南或下游仓库；未触发新的 `workflow_dispatch`、未发布、未 push

## 1. Run 事实

| 项 | 事实 |
| :--- | :--- |
| Run ID / Workflow | `51958375593` / `Downstream Compat` |
| 事件 / 触发 | `workflow_dispatch`（1.9.1 发布链在 npm 可解析后派发） |
| Head SHA / Branch | `e21a866ace298a26ee69378483cfbced80dda2b4` / `master`（1.9.1 release 提交） |
| 时间 / 结果 | 2026-12-26T14:03:41Z 创建，14:09:44Z 完成；**success** |
| Job 结果（6/6） | `Compat / momei` 14:03:48–14:09:43 success；`caomei-auth` 14:03:50–14:06:31；`caomei-todo` 14:03:48–14:05:15；`dependfix` 14:03:49–14:05:48；`afdian-linker` 14:03:53–14:05:21；`rss-impact-next` 14:03:50–14:05:19；全部 success |
| 首次真实 run | `rss-impact-next` / `afdian-linker`（Phase 68 M1-1 扩容）与 `caomei-todo`（Phase 67 扩容）均在此 run 完成首次真实执行并成功；无版本断言或安装失败 |
| 步骤形态 | `momei` 全部步骤成功（含关键流 + 视觉两步）；其余 5 仓的 `Prepare downstream regression temp dir` / `Critical flow regression` / `Visual regression` 均显示 skipped（矩阵命令为空） |

## 2. 覆盖 / 缺口台账（按 run 实况，不把绿读成全覆盖）

| 下游 | `typecheck` + `build` | 关键流 | 视觉回归 | 未覆盖原因 / 当前登记 |
| :--- | :-: | :-: | :-: | :--- |
| `momei` | 已覆盖 | 已覆盖（`test:e2e:critical`） | 已覆盖（`test:visual`） | 唯一两项都覆盖的仓；本次运行约 5m55s |
| `caomei-auth` | 已覆盖 | 未覆盖 | 未覆盖 | 无 e2e 脚本；视觉脚本内部重新安装受下游 `minimumReleaseAge` 约束，刚发布版本被拒（既有登记） |
| `dependfix` | 已覆盖 | 未覆盖 | 未覆盖 | 仓库仅有 vitest，未检出 e2e / 视觉脚本 |
| `caomei-todo` | 已覆盖（首跑） | 未覆盖 | 未覆盖 | 有 `test:e2e:smoke` / `test:visual`，但需要 Playwright Chromium、Noto Sans CJK 字体、本地数据夹具与构建 / 预览；当前 workflow 未准备 |
| `rss-impact-next` | 已覆盖（首跑） | 未覆盖 | 未覆盖 | 有 `test:e2e` / `test:a11y`，但需要 Chromium、`pnpm build` + 启服务、SQLite 夹具与 3 视口；无独立像素 `test:visual` |
| `afdian-linker` | 已覆盖（首跑） | 未覆盖 | 未覆盖 | `tests/e2e` 为 vitest 单测、无浏览器关键流脚本；`test:visual` 需 Chromium + 固定 Noto Sans CJK / DejaVu 字体 + 4 次主题 / 语言矩阵调用 |
| `local-super-agent` | 不适用（未接入） | 不适用 | 不适用 | 无 git remote、正式下游身份未确认，维持观察、不纳入 Compat |

- **覆盖统计**：最低面 `typecheck` + `build` 6/6 覆盖；关键流 1/6、视觉 1/6 覆盖（仅 `momei`）；5/6 仓的关键流与视觉仍按未覆盖风险登记，未出现「未覆盖被读成已覆盖」的口径错误。
- **机制核验项**：目标版本解析（`workflow_dispatch` 入参）、`minimumReleaseAge=0` 覆盖与 `Assert minimumReleaseAge override`、setup 后 `Assert installed caomei-ui version` fail-closed、下游 revision 写入 step summary、`momei` 两项回归步骤运行，均在本次 success run 中生效；没有出现 `ERR_PNPM_*`、安装版本不一致、构建或超时失败。
- **可增益项（供 M2-1 评估）**：`caomei-todo` / `rss-impact-next` / `afdian-linker` 是已有浏览器能力的候选仓；但环境依赖（Chromium / CJK 字体 / 数据夹具 / 构建启服务）与运行时长均超出当前矩阵最低面和 30 分钟预算。`caomei-auth` / `dependfix` 缺脚本，`local-super-agent` 无 remote，暂不具接入条件。逐仓成本 / 风险 / 是否条件实施见 [M2-1 评估](./2026-12-30-phase69-m2-1-compat-capability-assessment.md)。

## 3. 结论

- 1.9.1 首跑成功 = **最低构建兼容 + 唯一覆盖仓 `momei` 的关键流 / 视觉回归成功 + 新增三仓首次真实 run 成功**；不等于全部下游关键流 / 视觉已覆盖。
- 本轮不修改 workflow、不触发新的真实 run；M2-2 条件评估结论为不激活（见 M2-1 记录 §3）。
- 只读边界：未改下游、未发布、未 push、未触发 `workflow_dispatch`；工作区无改动（本批次仅新增治理记录与阶段文档）。
- 验证：批次文档门禁与独立 Review Gate 工件见 `artifacts/review-gate/2026-12-30-phase69-evaluation-review.md`（结论以工件为准）。
