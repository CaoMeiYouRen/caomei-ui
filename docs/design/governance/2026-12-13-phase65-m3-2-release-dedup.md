# Phase 65 M3-2 Release 单测去重

- **时间**：2026-12-13
- **条目**：Phase 65 M3-2
- **性质**：发布预检编排优化（不改变门禁语义）
- **输入**：[Phase 65 登记批次](./2026-12-13-phase65-registration.md) §2 M3-2、[Phase 62 归档](./2026-12-12-phase62-archive.md) §4

## 1. 问题

发布预检同时执行：

1. `pnpm verify`（内含 `pnpm test`）；
2. `pnpm test:coverage` + `pnpm check:coverage`。

同一套单测跑两遍。`manual-release.mjs` 与 `.github/workflows/release.yml` 各有一份相同序列。

## 2. 变更

`package.json` 拆为可组合脚本：

```text
verify:static  = lint + lint:css + lint:md + typecheck + typecheck:docs
verify:build   = build + check:build + check:resolver + check:nuxt + check:qrcode-treeshake + docs:build + docs:check:i18n-routing
verify         = verify:static && test && verify:build && governance:check
verify:release = verify:static && test:coverage && check:coverage && verify:build && governance:check
```

- `verify` 的步骤与顺序保持不变（静态 → 单测 → 构建 → 治理），仅改为组合调用。
- 发布预检改用 `verify:release`：单测只跑一次（覆盖率），覆盖率校验紧随其后。
- `manual-release.mjs`：`verify` + `test:coverage` + `check:coverage` → `verify:release`。
- `release.yml`：三个步骤 → 一个 `Verify quality gates (single test run)`。
- `docs/guide/release.md` 的预检 / API 差分 / 发布门禁序列同步。

## 3. 验证

| 项 | 结果 |
| :--- | :--- |
| `vitest run test/contracts/release-verify-dedup.test.ts` | **3 passed**（脚本组合、引用脚本存在、发布载体只调 `verify:release`） |
| `pnpm verify:static` | 通过（lint / lint:css / lint:md / typecheck / typecheck:docs） |
| `pnpm verify:build` | 通过（build / check:build / check:resolver / check:nuxt / check:qrcode-treeshake / docs:build / docs:check:i18n-routing） |
| `release.yml` YAML 解析 | 通过（2 jobs） |
| `lint:md:check` / `check:planning-numbers` | 通过 |

**未本地执行 `pnpm verify:release` 全链路**：按 2026-12-13 用户口径，全量单测 / 覆盖率由 CI 承载；本项只验证组合脚本的静态 / 构建段与契约，`verify:release` 的端到端在下次周回归 / 发布预检执行。

## 4. 边界

- 不改变 `verify` 的常规语义；本地 / CI 仍可继续用 `pnpm verify`。
- 不改变发布门禁（安全 / 审计 / 周回归 / 覆盖率）与 publish 语义。
- 未触发发布；`1.8.0` 仍等待窗口 + 用户授权。

## 5. 风险与回退

- 风险：发布预检命令从三条变一条，日志粒度降低；步骤名已写明「single test run」。
- 回退：恢复 `release.yml` / `manual-release.mjs` 的三条命令即可；`verify:release` 可保留不用。
- 防回归：契约测试锁定「`verify:release` 不含重复 `pnpm test`」「发布载体不再单独调用 `test:coverage`」。
