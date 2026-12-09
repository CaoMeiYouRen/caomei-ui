> 本文件由[待办归档](../todo-archive.md)主窗口机械迁出（2026-12-09，归档载体压缩）；迁移仅调整相对链接深度（`../` → `../../`，同目录 `./` → `../`），正文未改写。

## Phase 56：1.6.0 发布收口、通用虚拟列表与 UI 一致性（**2026-12-05 完成并归档；发布 `1.6.0`**）

- 时间：2026-12-05 登记；用户决策 D1 = A（发布 + 虚拟列表 + 质量小项）/ D2 本周末窗口 / D3 封装 Reka `ScrollAreaVirtualizer` / D4 四项质量小项 / D5 三仓复验。2026-12-05 完成、发布 `1.6.0` 并归档；范围与验收口径见 [Phase 56 登记批次](../../design/governance/2026-12-05-phase56-registration.md) §1 / §2，归档动作见 [Phase 56 归档批次](../../design/governance/2026-12-05-phase56-archive.md)。
- 范围与授权：**4 条主线 / 13 条原子条目**（构成对账 4 + 4 + 4 + 1 = 13）；发布范围按登记 §4 执行修正包含 Phase 56 增量。
- 非目标：不发布 `1.7.0`、RTL、移动端四项条件候选、7 语母语审校、TS 7 / semantic-release 26、Storybook / 多版本文档 / RUM、破坏性 API、新增运行时依赖、修改下游仓库。

### M1 `1.6.0` 发布收口（4 条）

- **M1-1 发布前门槛与 API 差分**（`bef6293c` / `2fc3c314`）：第 60 轮复核；verify 4319 例、覆盖率 91.06 / 83.32 / 93.44 / 90.43、API 差分无破坏；发布说明草案。RG R1 Reject → R2 Pass。
- **M1-2 CI 发布与发布后校验**（`72fc872b`）：Release run `47508584700` success；`1.6.0` / `latest`、tag `v1.6.0`、GitHub Release、tarball 783 文件 / 496.4 kB、临时安装冒烟通过。
- **M1-3 版本句 / CHANGELOG / 文档站同步**：`docs:check:version` 1.6.0；CHANGELOG 随发布提交回推；文档站手动部署 `47510776498` success。
- **M1-4 三仓下游复验**（`47509707526`）：caomei-auth / dependfix typecheck·build success；momei 移动端编辑器因未传可选 peer `kernel` 失败，发布说明补迁移要求并登记 follow-up。

### M2 通用虚拟列表（4 条）

- **M2-1 形态与依赖取证**（`859af8a4`）：确认 Reka 2.12 `ScrollAreaVirtualizer` 导出与 props、`@tanstack/vue-virtual` 传递依赖，不新增直接依赖。RG Pass（quick）。
- **M2-2 实现与导出**（`15e2c1ea`）：`CaomeiVirtualList` 支持 items / 行高 / overscan / 空态 / 单根插槽 / 命令式滚动；视口尺寸内联样式规避 Fragment scoped 失效。RG R1 Reject → R2 Pass（standard）。
- **M2-3 文档 / 示例 / 登记面**（`aac89205` / `24ee31f0` / `cd3e7610`）：中英组件页 + 2 示例 + 侧栏 / 总览 / §11 / 移动矩阵 / a11y 夹具；根 `role="group"`。RG R1 Reject → R2 Pass（quick）。
- **M2-4 单测 / E2E / 性能与视觉回归**（`e956cfe0`）：窗口 / 动态行高 / overscan / 空态 / SSR；10k 行 DOM < 100；滚动、键盘、容器高度、密度 E2E 三档通过；不在视觉采样面。RG Pass（quick）。

### M3 UI 一致性与动效小项（4 条）

- **M3-1 Combobox 图标命中区**（`5429ce23`）：触发器接入 `.caomei-hit-target`；清除态 +8px 起始间距，中心距 17.33 → 25.33；补等价目标与中心距断言。RG Pass（quick）。
- **M3-2 placeholder-as-label AST 守卫**（`b2f39427`）：`vue/compiler-sfc` 检测仅 placeholder 的表单控件；存量 92 条基线冻结；接入 `docs:check`。RG R1 Reject → R2 Pass（quick）。
- **M3-3 首页 `<main>` landmark**（`141e54b1`）：主题层给 `#VPContent` 补 `role="main"`，文档页移除；SPA 导航与视觉零变化断言。RG Pass（quick）。
- **M3-4 动效 P2 / P3 回收**（`dc67e7ba`）：4 个循环动画时长 token 化；Breadcrumb / Carousel 补 reduce 兜底；契约测试锁定值。RG Pass（quick）。

### M4 阶段收口（1 条）

- **M4-1 阶段收口与第 61 轮门槛复核**：交付对账、长期任务第 61 轮、载体同步与归档前置检查；本块归档。RG 本批审计。

### 阶段总结

- **4 条主线 / 13 条原子条目全部交付**；`1.6.0` 已发布（`latest`）。
- **质量门**：`verify` 242 文件 / 4319 例；覆盖率 91.06 / 83.32 / 93.44 / 90.43；a11y 115；视觉 59/59；`capture:styles` 398 项 0 差异；API 差分无破坏；安全告警无 critical / high。
- **发布 / 下游**：Release `47508584700` success；周回归 `47501250265` success；下游 caomei-auth / dependfix typecheck·build success，momei 需补 `kernel`。
- **Review Gate**：逐条取得 Pass；M1-1 / M1-2 / M1-3 / M1-4 / M2-2 / M2-3 / M3-2 经历 Reject 后关闭；问题计数见 `artifacts/review-gate/2026-12-05-phase56-*.md`。
- **长期任务**：第 61 轮（2026-12-05），待执行批次 0，条件触发 1 项维持；详见 [`recurring.md`](../recurring.md) §3。
- **wisdom**：`.session/wisdom.md` 活跃条目低于 20，本轮不触发蒸馏。

### 回扫口径（三段式）

- **机检面**：`check:governance-records` / `check:planning-numbers` / `check:stage-counts` / `check:stage-progress` / `check:archive-index` / `check:archive-sections` / `check:archive-rg-counts` / `check:governance-counts` / `docs:check` / `governance:check` 全绿。
- **人工面**：`todo.md`（无进行中阶段）/ `roadmap.md`（§1 当前态、Phase 56 行与 §5）/ `todo-archive.md`（Phase 56 入窗、Phase 51 迁出、窗口口径与行数）/ `archive/index.md`（phase-51 行与迁出时点）/ `governance/index.md`（归档记录行）/ `recurring.md`（第 61 轮）/ `.session` 同批切换。
- **未处理面**：历史治理记录中的时点陈述按既有边界不回改。

### 未覆盖边界

- momei 未传 `kernel`；周回归 E2E 的 `mobile-perf` 因缺 `dist` 非阻断失败；`glob` #85 / `minimatch` #86 可暂缓；真机、7 语母语审校、RTL、跨内核全站一致、`VirtualList` 视觉基线均未覆盖。

### 遗留与后续候选

- momei 接入 `kernel` 后重跑下游复验；周回归 workflow 在 E2E 前补 `pnpm build`；安全告警按依赖窗口再评估；`1.7.0` 及 RTL / 移动端条件候选 / 多版本文档等维持 Backlog。
