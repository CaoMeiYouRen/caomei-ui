# 周回归 E2E 分片优化（2026-12-12）

## 1. 结论

- 周回归 `E2E Test` 从单 job 全量改为 **3 个 project 分片矩阵**（mobile / tablet / desktop，各 2 workers）+ **`E2E Visual & Gallery` 独立并行 job**。
- 目标：把 1.7.0 发布前实测的 E2E job **43m01s** 进一步压到约 **15–20m**；分片覆盖全部 9 个 project（1635 例），不牺牲覆盖。
- 验证 run `48938895590` **success**：整条周回归 **19m16s**；desktop 分片 18m45s 为长尾，visual 5m14s 并行完成。

## 2. 改动

| 项 | 改动 |
| :--- | :--- |
| `e2e` job | matrix：`mobile`（mobile + mobile-320 + mobile-360 + mobile-414）/ `tablet`（tablet + gap-900）/ `desktop`（desktop + wide-1536 + desktop-1920）；每片 `PLAYWRIGHT_WORKERS=2`、`timeout 45` |
| `e2e-visual` job | `test:e2e:gallery` + `capture:styles` + `test:visual` 独立 runner、独立端口，与 E2E 分片并行 |
| 非阻断语义 | `Run E2E tests` 仍 `continue-on-error: true`，失败写 warning + step summary；gallery 仍非阻断；`capture:styles` / `test:visual` 仍阻断 |
| artifact | 每片 `playwright-report-<group>-<run_id>`；visual job `visual-report-<run_id>` |

- 分片依据：`playwright.config.ts` 的 9 个 project；主档为 mobile / tablet / desktop，定向档为 mobile-320 / mobile-360 / mobile-414 / gap-900 / wide-1536 / desktop-1920。
- 端口隔离：夹具 4501（E2E / capture / visual 各自配置）、gallery 4173、visual 4601；分片在不同 runner，互不冲突。

## 3. 验证

| 项 | 读数 | 证据 |
| :--- | :--- | :--- |
| YAML 解析 | jobs = regression / security / e2e / e2e-visual | PyYAML |
| 分片覆盖 | mobile 568 / tablet 522 / desktop 545 = **1635** | `playwright test <group> --list` |
| mobile 组 responsive 实跑 | `PLAYWRIGHT_WORKERS=2 pnpm exec playwright test test/e2e/responsive.e2e.ts --project=mobile --project=mobile-320 --project=mobile-360 --project=mobile-414` → **86 passed / 6 skipped / 3.5m** | 本地 Playwright |
| 串行基线 | E2E job 66m18s / `Run E2E tests` 59m52s | 2026-12-11 run `48779932363` |
| 2 workers 基线 | E2E job 43m01s / `Run E2E tests` 36m54s | 2026-12-12 run `48933199915` |
| 新分片 run | `48938895590` success；总 **19m16s**；mobile 13m18s / tablet 11m13s / desktop 18m45s；visual 5m14s | Actions |

- 实际：3 个分片并行，desktop 18m45s（`Run E2E tests` 17m39s）为长尾；visual job 5m14s；整条周回归 **19m16s**。较 2 workers 单 job 43m01s 再省 **23m45s（-55.2%）**；较串行 66m18s 省 **47m02s（-70.9%）**。
- 成本：3 个 E2E runner + 1 个 visual runner；每片重复 install / build（约 1–2m）。

## 4. 风险与边界

- project 分组按测试数量近似均衡（568 / 522 / 545），但 desktop 实际 18m45s 明显长于 mobile 13m18s / tablet 11m13s；若继续优化，可把 desktop 的部分 spec 再分片，或把 `wide-1536` / `desktop-1920` 定向档移到独立 job。
- 分片不改变 `continue-on-error` 语义；个体 E2E 失败仍非阻断，但会在各分片 summary 中显式提示。
- `test:visual` / `test:e2e:gallery` 仍为 1 worker，保持视觉基线确定性；不要把它们并入 E2E 分片。
- artifact 拆成多个；当前不设汇总 job。若后续需要单一 HTML report，可加 `e2e-summary` 下载合并。
- 未在本地跑完整 1635 例；以 `48938895590` 为最终裁决。

## 5. 后续

- `48938895590` 已回填实际分片墙钟；desktop 为长尾，下一步可把 desktop 部分 spec 或定向档再分片。
- Core Regression 12m08s 已成为第二长；若继续压缩整条周回归，可评估 `pnpm verify` + `test:coverage` 的单测重复执行。
- Release workflow 的 `pnpm verify` + `test:coverage` 仍重复跑单测，属另一条优化线（本轮未改）。
