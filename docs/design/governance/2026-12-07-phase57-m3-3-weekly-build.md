# Phase 57 M3-3：周回归 E2E build 前置（2026-12-07）

## 1. 结论

- `.github/workflows/regression-weekly.yml` 的 `e2e` job 在 `Run E2E tests` 前执行 `pnpm build`，满足 `mobile-perf.e2e.ts` 对 `dist` 的硬依赖。
- `timeout-minutes` 60 → 70（实测 E2E job 53m31s，含 build）。
- `Report E2E outcome` 的失败判定由 `= 'failure'` 改为 `!= 'success'`，避免 build 失败导致后续步骤 skipped 时摘要假绿。
- `workflow_dispatch` 实测：run [47672913059](https://github.com/CaoMeiYouRen/caomei-ui/actions/runs/47672913059)（head `7d2f6387`）的 `E2E Test` job **success**；`[mobile-perf]` 输出 3 条（mobile / tablet / desktop 各一例），`Build library for mobile-perf` 步骤 success。

## 2. 改动

| 位置 | 变更 |
| :--- | :--- |
| `e2e` job steps | 新增 `Build library for mobile-perf`（`pnpm run build`），位于浏览器系统依赖安装之后、`Run E2E tests` 之前 |
| `e2e.timeout-minutes` | 60 → 70，注释说明 build 增量 |
| `Report E2E outcome` | 失败判定改为 `e2e != success \|\| gallery != success` |

## 3. CI 证据

```bash
gh run view 47672913059 --json jobs --jq '.jobs[] | select(.name=="E2E Test") | {conclusion, startedAt, completedAt}'
gh run view 47672913059 --log | grep '\[mobile-perf\]'
```

- `E2E Test`：success；16:25:13Z → 17:18:44Z（**53m31s**，限时 70 分钟）。
- `Run E2E tests`：success（全量三档，含 mobile-perf）。
- `Build library for mobile-perf`：success。
- mobile-perf 读数（三档）：firstScreen 268 / 200 / 188ms，longListAppend 1ms，longListLayout 3ms，frames.count 31 / maxGap ≈16.7–16.8ms，bundle js/css 与预算一致。

## 4. 边界

- 该 run 的 `Core Regression` 因同一 head 的 `todo.md` 进度表格式问题失败（已在后续提交 `9943e9b2` 修复）；`Security Audit` 与 `E2E Test` 均成功，M3-3 只依赖 `E2E Test` 的 build 步骤与 mobile-perf。
- 同一代码状态（含治理修复）的周回归 [47676764312](https://github.com/CaoMeiYouRen/caomei-ui/actions/runs/47676764312) 已 **全绿**（Core Regression / Security Audit / E2E Test 均 success）。
- 超时 70 分钟基于本次 53m31s 实测；若后续 E2E 增量接近上限再评估。
