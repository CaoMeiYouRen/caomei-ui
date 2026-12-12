# Phase 65 M3-3 E2E spec 的 CI 登记守卫

- **时间**：2026-12-13
- **条目**：Phase 65 M3-3
- **性质**：治理守卫（新增机检，接入 `governance:check`）
- **输入**：[Phase 64 归档 §3](./2026-12-13-phase64-archive.md)、[Phase 65 登记批次](./2026-12-13-phase65-registration.md) §2 M3-3

## 1. 问题

全量测试移交 CI 后，新增 `test/e2e/*.e2e.ts` 若未登记到 `.github/workflows/test.yml` 的 PR 门禁列表，只会在周回归全量跑到，PR 阶段漏检。`overlay-layers.e2e.ts` 曾属此类；后续 `card-surface.e2e.ts` 已同批登记。

## 2. 守卫设计

`scripts/governance/check-e2e-ci-coverage.mjs` 把每个 spec 归入且只归入一类：

| 分类 | 来源 | 当前计数 |
| :--- | :--- | :-: |
| PR 门禁 | `test.yml` 的 Interactive E2E 列表 + PR 脚本（`test:e2e:geometry` / `test:e2e:cross-browser`） | 56 |
| Gallery | `playwright.gallery.config.ts` 的 4 个 spec（周回归 `test:e2e:gallery`） | 4 |
| 周回归全量 | `WEEKLY_ONLY_SPECS` 显式登记，仅 `test:e2e` 全量执行 | 44 |

失败码：`unclassified`（新 spec 未登记）、`stale-weekly-only`（已在 PR / gallery 仍登记周回归）、`gallery-also-pr`、`missing-spec`、`gallery-config-mismatch`、`pr-script-unwired` / `pr-script-missing`、`scope-narrowed`（下界：总 100 / PR 50 / gallery 4 / 周回归 40）。

接入：`package.json` 新增 `check:e2e-ci-coverage`，并加入 `governance:check`（`pnpm verify` 常驻链）。

## 3. 验证

| 项 | 结果 |
| :--- | :--- |
| `vitest run scripts/governance/check-e2e-ci-coverage.test.mjs` | **7 passed**（分类、未登记、周回归重复 / 缺失、gallery 配置、仓库实况） |
| `pnpm check:e2e-ci-coverage` | **104 个 spec（PR 56 / gallery 4 / 周回归 44）** |
| `pnpm governance:check` | 通过（新守卫已接入） |
| `eslint` / `lint:md:check` / `check:planning-numbers` | 通过 |

## 4. 边界

- `WEEKLY_ONLY_SPECS` 是显式清单：新增 spec 必须二选一——加入 PR 族列表，或登记为周回归（并说明为何不进 PR）；不提供自动推断。
- 守卫只校验「登记关系」，不校验 spec 是否稳定 / 是否可在 PR 环境执行。
- PR 族列表仍由人工按 25min 预算维护；守卫不会自动把新 spec 塞进 PR job。
- 不改变周回归全量 `test:e2e` 的承载方式。

## 5. 后续

- 新增 spec 的提交流程：先决定 PR / gallery / 周回归，再同批更新清单；`governance:check` 会拦截漏登记。
- 若周回归清单长期膨胀，可按族拆分并重新评估 PR 门禁容量。
