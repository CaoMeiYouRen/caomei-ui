# Phase 62 归档批次（2026-12-12）

- 授权：用户 2026-12-12 就[第四十八轮范围评估](./2026-12-12-next-stage-scope-evaluation-48.md) 裁定 **D1 = C（发布 + 视觉一组）**、**D2 = 周回归通过后今天窗口发布**、**D3 = 下游只读 + 临时副本复验**、**D4 = 登记 N1 + N2、N3 留配方**、**D5 = 允许重冻结视觉基线并留痕**；执行中追加 E2E 并发 / 分片优化。
- 阶段：**`1.7.0` 发布收口与视觉表面一致性（`1.8.0` 预备）**；2026-12-12 登记并当日完成。
- 范围：**6 条主线 / 15 条原子条目**（构成对账 5 + 1 + 4 + 2 + 2 + 1 = 15）；**交付 15 / 15**。`latest` 从 `1.6.0` 更新为 `1.7.0`。

## 1. 交付内容与提交

| 条目 | 交付 | 提交 / 证据 |
| :--- | :--- | :--- |
| M1-1 发布说明与升级指南 | `docs/release-notes/1.7.0.md` / `1.7.0-upgrade.md`，覆盖 Select 落点、DataTable、Avatar、模态 zIndex、Paginator / Toolbar / Drawer / Image、焦点环与 Form | `49398ab6` |
| M1-2 发布前门禁与版本面预检 | HEAD 周回归 `48933199915` success；安全 0；审计门禁通过；Release job `pnpm verify` / 覆盖率通过；E2E 2 workers + 分片优化 | `327bf056` / `a43e9c40` / `2c36d75a` / `1374599d` |
| M1-3 `1.7.0` 发布执行 | Release run `48937282181` success；tag `v1.7.0` @ `3dd97792`；GitHub Release；npm `latest` | `3dd97792` |
| M1-4 发布后校验与版本句 | `release:manual verify` 通过（dist-tag / shasum / exports）；README / roadmap / CHANGELOG 同步 | [M1 记录](./2026-12-12-phase62-m1-release.md) |
| M1-5 下游三仓只读复验 | `caomei-auth` / `dependfix` success；`momei` typecheck / build / 关键流 success，视觉 4 张基线待下游重采 | run `48938208262` |
| M2-1 下游反馈核实与回写 | Backlog §1.8 补记 Select / Avatar / 1.7.0 视觉结果；N1 / N2 已登记 §1.1，N3 留 §1.5 配方 | `a1661908` |
| M3-1 Button 表面一致性 | 状态覆盖钩子 + 默认派生值不变；`pnpm exec playwright test test/e2e/button-states.e2e.ts` 7 passed；`pnpm exec vitest run src/components/button` 69 passed；`pnpm capture:styles` 0 差异 | `747e8c4b` |
| M3-2 Select 表面一致性 | 触发器表面钩子 + hover / active 默认轻混合；`pnpm exec playwright test test/e2e/select-open-inert.e2e.ts` 20 passed；`pnpm exec vitest run src/components/select` 78 passed；`pnpm capture:styles` 0 差异 | `cc370bed` |
| M3-3 Input 表面一致性 | 字段表面钩子 + hover / active；`pnpm exec playwright test test/e2e/field-overflow.e2e.ts -g "Input 表面覆盖钩子"` 3 passed；`pnpm exec vitest run src/components/input` 96 passed；`pnpm capture:styles` 0 差异 | `edd3a27e` |
| M3-4 视觉基线复核 | `pnpm capture:styles` 408 项 0 差异；`pnpm test:visual` 61 passed；无需重冻结 | [M3 记录](./2026-12-12-phase62-m3-visual-baseline.md) |
| M4-1 / M4-2 DataTable 视觉外观 | 表头 / 行分隔 / 斑马纹 / 密度 / 分页对齐 token 覆盖面锁定；`pnpm exec playwright test test/e2e/data-table-scroll.e2e.ts -g "表头 / 行分隔"` 1 passed；`pnpm capture:styles` 0 差异 | `30fba884` |
| M5-1 / M5-2 浮层视觉 token | 6 个浮层组件级 shadow / radius hook + `vitest run test/contracts/overlay-surface-tokens.test.ts` 6 passed；`pnpm capture:styles` 408 项 0 差异；`pnpm test:visual` 61 passed | `131219fb` / `7a748db6` |
| M6-1 阶段收口与归档 | todo / roadmap / 归档载体 / 治理索引 / `.session` 同步；本归档批次 | 本批次 |

## 2. 质量门

- `pnpm lint:check` / `pnpm lint:css:check` / `pnpm lint:md:check` / `pnpm typecheck`：通过（各条目定向执行；PR CI 全量见 `2c36d75a` 的 Test run）。
- 单测：`vitest run src/components/button` 69 / `vitest run src/components/select` 78 / `vitest run src/components/input` 96 / 浮层相关 `vitest run src/components/{dialog,drawer,confirm-dialog,popover,dropdown-menu}` 164；`vitest run test/contracts/overlay-surface-tokens.test.ts` 6。
- 浏览器：`playwright test button-states` 7、`select-open-inert` 20、`field-overflow` 3、`data-table-scroll` 1；`capture:styles` 408 项 0 差异；`test:visual` 61 passed。
- 发布链：Release run `48937282181` success；`release:manual verify` 通过；下游 compat run `48938208262`（caomei-auth / dependfix success，momei 视觉基线差异已登记）。
- 周回归：`48933199915` success（43m01s，2 workers）；分片验证 `48938895590` success（19m16s）。

## 3. Review Gate

- 逐条 **Pass**：M1-1 ~ M1-5、M2-1、M3-1 ~ M3-4、M4-1 / M4-2、M5-1 / M5-2、M6-1。
- 主要 warning 与处置：Select `:not()` 改 complex notation；Input `id` 落内部控件导致夹具选择器修正；M5 跨 17 文件的规模说明（同语义 token 迁移，单文件改动极小）；E2E 2 workers 放大的时序 flaky 登记为非阻断观察项。
- 证据：`artifacts/review-gate/2026-12-12-*.md`（本地留存）。

## 4. 未覆盖边界

- `momei` 视觉基线 4 张差异由下游重采；本仓未修改下游工作区。
- 未做真机验收（iOS `dvh` / 触摸惯性 / OTP / 拖拽 / 捏合）与 RTL。
- 全量 E2E 的个体时序 flaky（`navigation-motion` / `picker`）仍为非阻断；分片后未再治理。
- `capture:styles` 不覆盖所有交互状态；Button / Select / Input 的 hover / active 由定向 E2E 断言，未新增独立视觉基线。
- Release workflow 的 `pnpm verify` + `test:coverage` 仍重复执行单测，未在本阶段优化。

## 5. 遗留与后续候选

- `momei`：1.7.0 视觉基线重采；`Select` 文档过渡写法更新；`Avatar` / `DataTable` / 模态 `zIndex` 接线。
- `caomei-auth`：可移除 `manualSorting` 中性 accessor；17 语言对齐继续候选。
- Backlog §1.1：Form / FormItem 视觉节奏（V3）、模态完整层级栈（V5，触发未满足）；§1.6：Paginator 特异性、已披露变量集中声明、焦点采样面扩面、Image 视觉基线；§1.5：真机验收；§1.8：下游协同。
- 下一阶段编号待用户裁定后按规划规范评估与登记；`1.8.0` 不在本阶段预分配。

## 6. 证据

- [Phase 62 登记批次](./2026-12-12-phase62-registration.md)
- [第四十八轮范围评估](./2026-12-12-next-stage-scope-evaluation-48.md)
- [M1 发布记录](./2026-12-12-phase62-m1-release.md)
- [M3 视觉基线](./2026-12-12-phase62-m3-visual-baseline.md)
- [M5 浮层 token](./2026-12-12-phase62-m5-overlay-tokens.md)
- [周回归 E2E 分片](./2026-12-12-weekly-e2e-sharding.md)
