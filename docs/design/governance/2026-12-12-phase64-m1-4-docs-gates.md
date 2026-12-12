# Phase 64 M1-4：文档门禁 P2

- **时间**：2026-12-12
- **条目**：Phase 64 M1-4
- **性质**：文档门禁与阈值收紧
- **输入**：[M1-1 提案研判](./2026-12-12-phase64-m1-1-docs-proposal.md) §5；[M1-2](./2026-12-12-phase64-m1-2-docs-front-door.md) / [M1-3](./2026-12-12-phase64-m1-3-docs-component-contract.md)

## 1. 门禁

| 门禁 | 判定 | 负向能力 |
| :--- | :--- | :--- |
| `check:front-door` | README ≤140 行、首个代码块为 `pnpm add caomei-ui`、含 Button 示例、非代码行 ≤300 字符；首页 ≤80 行、含安装与组件预览、无内部入口；getting-started ≤100 行、首块代码 ≤25 行、无「可选 peer 依赖 / 裸 Node ESM / 本地联调 / 路线图」、消费 `theme.version`；导航 5 项 + 版本，设计 / 规范 / 规划不在一级 | 单元测试覆盖超行、内部入口、首块后移、导航回收 |
| `check:component-pages` | 每个组件页（中 / 英）有 API（`<ComponentApi>` 或 `## API`）、基础用法、至少一个 `<demo>`；Top 20 另有无障碍 / 移动端 / 迁移节；非 PrimeVue 组件迁移节登记例外；`## 无障碍与 SSR` / `## Accessibility and SSR` 变体接受 | 单元测试覆盖缺 API / demo / Top 20 无障碍 |
| `docs:check:line-count` | README 140/180、getting-started 100/140、首页 80/120；受检面下界 11 | 既有阈值测试 |

- 两个门禁接入 `docs:check`（`pnpm docs:check` 链）。
- 门禁从「按行数」升级为「按结构 + 行数」；Top 20 的节检查不要求全量 105 页。

## 2. 实现

| 文件 | 变更 |
| :--- | :--- |
| `scripts/docs/check-front-door.mjs` | 新增：README / 首页 / getting-started / 导航合同；支持 `--root` 供测试与负向对照 |
| `scripts/docs/check-component-pages.mjs` | 新增：组件页 API / 基础 / demo / Top 20 节；中英双面；例外集 |
| `scripts/docs/check-front-door.test.mjs` / `check-component-pages.test.mjs` | 新增：合法 / 负向 fixture |
| `scripts/docs/check-line-count.mjs` | README 140/180、新增首页 80/120 与 getting-started 100/140；`MIN_TARGETS` 9 → 11 |
| `package.json` | 新增 2 个脚本并接入 `docs:check` |
| `docs/standards/documentation.md` | 新增「前门与组件页合同」节，列阈值、导航、Top 20 与例外 |

## 3. 验证

| 项 | 结果 |
| :--- | :--- |
| `vitest run scripts/docs/check-front-door.test.mjs scripts/docs/check-component-pages.test.mjs scripts/docs/check-line-count.test.mjs` | **19 passed**（含负向用例） |
| `node scripts/docs/check-front-door.mjs` | OK |
| `node scripts/docs/check-component-pages.mjs` | OK（`dialog` / `toast` 的「无障碍与 SSR」变体被接受） |
| `pnpm docs:check` | 通过（含 2 个新门禁；`docs:check:line-count` 全部在阈值内） |
| `eslint`（新脚本 / 测试 / 生成器） | 通过 |

### 负向对照

- 单元测试 fixture：
  - README 141 行 → `README.md: 141 行，超过 140 行`；
  - 首页出现 `/standards/index` → `仍出现内部入口 /standards/`；
  - getting-started 首块代码缺失 → `首个代码块`；
  - 导航顶层回收「设计 / 规范 / 规划」→ `仍有顶层内部项`；
  - 组件页缺 API / demo / Top 20 无障碍 → 对应问题。
- 门禁对真实仓库当前状态为 OK；负向能力由测试锁定，不依赖临时改坏真实文件。

## 4. 未纳入面

- 未对全量 105 页做完整性矩阵；Top 20 之外的组件页只校验 API / 基础 / demo。
- 未校验英文 `design/*`（英文设计页不存在）。
- 阈值收紧只覆盖 README / 首页 / getting-started；其他文档沿用既有阈值。

## 5. 边界

- 门禁只读文档，不修改页面；失败时必须人工修复。
- `check:component-pages` 的例外集显式维护；新增非 PrimeVue 组件或二级组件时需同步。
