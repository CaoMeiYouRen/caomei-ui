## Phase 62：`1.7.0` 发布收口与视觉表面一致性（`1.8.0` 预备）（**2026-12-12 完成并归档；发布 `1.7.0`**）

- 时间：2026-12-12 登记并完成；授权见[第四十八轮范围评估](../../design/governance/2026-12-12-next-stage-scope-evaluation-48.md)，交付见[Phase 62 归档批次](../../design/governance/2026-12-12-phase62-archive.md)。
- 范围与授权：**6 条主线 / 15 条原子条目**（构成对账 5 + 1 + 4 + 2 + 2 + 1 = 15）；用户裁定 D1 = C（发布 + 视觉一组）、D2 = 周回归通过后今天窗口、D3 = 下游只读 + 临时副本复验、D4 = 登记 N1 + N2、N3 留配方、D5 = 允许重冻结视觉基线。执行中追加 E2E 并发 / 分片优化。
- 非目标：不改下游仓库、不做破坏性 API、不新增运行时依赖、不做 RTL / 真机、不发布 `1.8.0`、不预分配下一阶段编号。

### M1 `1.7.0` 发布收口（5 条，全部交付）

- M1-1 发布说明与升级指南（`49398ab6`）：`docs/release-notes/1.7.0.md` / `1.7.0-upgrade.md`，覆盖 Select 落点、DataTable、Avatar、模态 zIndex、Paginator / Toolbar / Drawer / Image、焦点环与 Form。
- M1-2 发布前门禁与版本面预检：HEAD 周回归 `48933199915` success；安全 0；审计门禁通过；Release job `pnpm verify` / 覆盖率通过；E2E 2 workers + 分片优化（`327bf056` / `a43e9c40` / `2c36d75a` / `1374599d`）。
- M1-3 `1.7.0` 发布执行（`3dd97792`）：Release run `48937282181` success；tag `v1.7.0`、GitHub Release、npm `latest`。
- M1-4 发布后校验：`release:manual verify` 通过（dist-tag / shasum / exports 20 键）；README / roadmap / CHANGELOG 同步。
- M1-5 下游三仓只读复验（run `48938208262`）：`caomei-auth` / `dependfix` success；`momei` typecheck / build / 关键流 success，视觉 4 张基线待下游重采。

### M2 下游反馈回写与候选登记（1 条，全部交付）

- M2-1 下游反馈核实与回写（`a1661908`）：Backlog §1.8 补记 Select / Avatar / 1.7.0 视觉结果；N1 / N2 登记 §1.1，N3 留 §1.5 配方；不修改下游仓库。

### M3 Button / Select / Input 表面一致性（4 条，全部交付）

- M3-1 Button（`747e8c4b`）：新增 `--caomei-button-bg-hover / -bg-active`、`-border-hover / -border-active`、`-text-hover / -text-active`、`-radius`、`-gap`；默认派生值不变；E2E 7 passed、单测 69、capture 0 差异。
- M3-2 Select（`cc370bed`）：触发器表面钩子 + hover / active 默认轻混合；E2E 20 passed、单测 78、capture 0 差异。
- M3-3 Input（`edd3a27e`）：字段表面钩子 + hover / active；E2E 3 passed、单测 96、capture 0 差异。
- M3-4 视觉基线复核：`capture:styles` 408 项 0 差异、`test:visual` 61 passed；无需重冻结（[记录](../../design/governance/2026-12-12-phase62-m3-visual-baseline.md)）。

### M4 DataTable 视觉外观（2 条，全部交付）

- M4-1 / M4-2（`30fba884`）：新增 `#data-table-visual-tokens` 夹具，锁定表头 / 行分隔 / 斑马纹 / 密度 / 分页对齐 token；定向 E2E 1 passed、capture 0 差异；中英文档补下游覆盖纪律。

### M5 浮层视觉 token 化（2 条，全部交付）

- M5-1 浮层 token（`131219fb`）：Dialog / Drawer / ConfirmDialog / Popover / DropdownMenu 的阴影 / 圆角改为组件级 hook，Tooltip 纳入契约；契约测试 6 例。
- M5-2 基线与文档（`7a748db6`）：`capture:styles` 408 项 0 差异、`test:visual` 61 passed；默认视觉未变，无需重冻结。

### M6 阶段收口与归档（1 条，全部交付）

- M6-1 收口：todo / roadmap / 归档载体 / 治理索引 / `.session` 同步；本归档批次。

### 未覆盖边界

- `momei` 视觉回归 4 张基线差异由下游重采；本仓未修改下游工作区。
- 未做真机验收（iOS `dvh` / 触摸惯性 / OTP / 拖拽 / 捏合）与 RTL。
- 全量 E2E 的个体时序 flaky（`navigation-motion` / `picker`）仍为非阻断；分片后未再治理。
- Release workflow 的 `pnpm verify` + `test:coverage` 仍重复执行单测，未在本阶段优化。
- `capture:styles` 不覆盖所有交互状态；Button / Select / Input 的 hover / active 由定向 E2E 断言。

### 遗留与后续候选

- `momei`：1.7.0 视觉基线重采、`Select` 文档过渡写法更新、`Avatar` / `DataTable` / 模态 `zIndex` 接线。
- `caomei-auth`：可移除 `manualSorting` 中性 accessor；17 语言对齐继续候选。
- Backlog §1.1：Form / FormItem 视觉节奏（V3）、模态完整层级栈（V5，触发未满足）；§1.6：Paginator 特异性、已披露变量集中声明、焦点采样面扩面、Image 视觉基线；§1.5：真机验收；§1.8：下游协同。
- 下一阶段编号待用户裁定后按规划规范评估与登记；`1.8.0` 不在本阶段预分配。

### 阶段总结

- **交付**：15 / 15；`latest` 从 `1.6.0` 更新为 `1.7.0`。
- **质量门**：lint / typecheck / 定向单测 / 浏览器验证 / `capture:styles` / `test:visual` / `pnpm verify`（Release job）/ 发布后 `release:manual verify` 全绿；周回归 success。
- **Review Gate**：逐条 **Pass**（M1-1 ~ M1-5、M2-1、M3-1 ~ M3-4、M4-1 / M4-2、M5-1 / M5-2、M6-1）；主要 warning 为 Select complex `:not()`、Input 夹具选择器、M5 跨 17 文件规模说明、E2E 2 workers 时序 flaky 观察项。
- **长期任务**：第 67 轮（2026-12-12）已执行；待执行批次 0 项，条件触发 1 项维持；新增 Select / Input 轻混合 2 处观察（未达 ≥3 门槛）。
