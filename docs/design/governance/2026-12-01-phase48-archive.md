# Phase 48 归档批次：门禁红点清理、Combobox 与可选 peer 构建链补证

> 时间：2026-12-01
> 触发：用户 2026-12-01 指令「开始归档」；Phase 48 的 7 条原子条目全部交付并通过 CI。
> 性质：**归档批次记录**。阶段范围与验收口径的唯一载体仍是 [Phase 48 登记批次](./2026-11-30-phase48-registration.md)；本记录承载归档动作、交付对账、载体同步、发布口径与归档审计。

## 1. 归档范围与动作

- **范围**：登记时点 **3 条主线 / 7 条原子条目**（构成对账 4 + 2 + 1 = 7），**7 条全部交付**，无移出条目；同期另交付 1 条用户缺陷修复批次（滚轮 / 时间字段），不在阶段条目内。
- **入窗**：Phase 48 完整归档块写入 [`todo-archive.md`](../../plan/todo-archive.md)（6 项必填：阶段名称与时间 / 交付与提交 / 质量门 / Review Gate / 未覆盖边界 / 遗留与候选）。
- **迁出**：入窗后主窗口按「最近 5 个阶段」压缩为 **Phase 44 ~ Phase 48**，最早的 **Phase 43** 迁入 [`archive/todo-archive-phases-43.md`](../../plan/archive/todo-archive-phases-43.md)（机械迁移：`../` → `../../`、正文不改写）。
- **归档索引**：`todo-archive.md` 的归档索引扩到 **Phase 0 ~ Phase 43**（补 Phase 42 / Phase 43 行）；`archive/index.md` 补 `todo-archive-phases-43.md` 文件行。入窗后主窗口 `docs:check:line-count` 读数 **367 行**（warn 400 以内）。
- **阶段载体**：`todo.md` 切到「当前无进行中阶段」，完成条目全部移出；`roadmap.md` §1 与阶段表 Phase 48 行改为「已完成并归档」。

## 2. 交付对账

- 提交区间：`a1e48668..279a419a`，共 **10 条**：7 条条目 + 1 条 CI 计数夹具修正 + 1 条 Backlog 登记（`f90726c1`，组件页移动端适配候选）+ 1 条用户缺陷修复（`34bc3add`）。
- 已推送 `origin/master`（`279a419a`）；Test run `46454609169` 全绿。

| 条目 | 交付 | 提交 / 记录 |
| :--- | :--- | :--- |
| M1-1 | `hit-target` 复合宿主口径 | `42b43310`；[M1 记录 §1](./2026-11-30-phase48-m1-gate-red-dots.md) |
| M1-2 | `responsive` 极矮视口探针高 | `cce5ca2d`；[M1 记录 §2](./2026-11-30-phase48-m1-gate-red-dots.md) |
| M1-3 | `capture:styles` radio 采样面修正 | `1ca58262`；[M1 记录 §3](./2026-11-30-phase48-m1-gate-red-dots.md) |
| M1-4 | 画廊 Popconfirm 开启态断言 | `5c7df0c5`；[M1 记录 §4](./2026-11-30-phase48-m1-gate-red-dots.md) |
| M2-1 | `Combobox` 实现 + 21 单测 + 浏览器验证 | `d3c43f73`；[M2-1 记录](./2026-11-30-phase48-m2-1-combobox.md) |
| M2-2 | `Combobox` 中英文档 / 双语示例 / E2E | `249c339b` |
| M3-1 | esbuild-only 取证 + webpack 结论 | `62ccca8e`；[M3-1 记录](./2026-11-30-phase48-m3-1-optional-peer-builders.md) |
| 收口 | 登记面增长后的治理计数夹具 | `279a419a` |
| 用户修复 | 滚轮 / 时间字段 / 日期时间输入 | `34bc3add` |

## 3. 质量门与 CI

- 全量 `pnpm vitest run`：**4154 passed**。
- `lint:check`（`--max-warnings 0`）/ `typecheck` / `lint:md:check` / `governance:check`（含 `docs:check`）/ `check:planning-numbers` 全绿。
- 定向：`component-geometry` 时间相关 4 passed；`test:visual -g time-picker` 4 passed；`test:e2e:gallery` 15 passed；`combobox.e2e.ts` desktop / mobile 各 5 passed；`check:optional-peer` 9 例成功。
- CI run `46454609169`：Test success；Deploy VitePress / Security Alerts / Run TODO / CodeQL 同步 success。
- **未执行**：全量 `pnpm verify`、全量 E2E 与周级回归（本轮按最小充分验证集执行）。

## 4. Review Gate

- 逐条 RG 工件落于 `artifacts/review-gate/`（本地留存，不入库）：M1-1 R1 Pass；M1-2 R1 Reject → R2 Pass；M1-3 R1 Reject → R2 Pass；M1-4 R1 Pass → 订正后复核；M2-1 R1 Reject → R4 Pass；M2-2 R1 Reject → R2 Pass；M3-1 R3 Pass；用户修复 R1 Reject → R3 Pass；计数夹具 quick Pass。
- 归档批次 RG：见 §8。

## 5. 发布口径

- **本阶段不发布**（登记即声明 D3）；归档不触发发布。
- `1.5.0` 于 **2026-11-29** 发布，最小间隔 5 天 → 最早可发布日 **2026-12-04**；一般只在**周末**决策，任何发包执行前须用户最终授权（安全更新同样须授权）。

## 6. 未覆盖边界

- **webpack 侧可选 peer**：未取证（环境无 webpack、`pnpm dlx webpack-cli` 非交互失败）；esbuild-only 与 Vite 已证，补测条件见 M3-1 记录 §3 与 Backlog §1.6。
- **capture 两项装置改动**：移除 `hit-form.radio` 宿主采样、剔除 `aria-describedby`，待用户追认（M1 记录 §3.5）。
- **时间选择器 `both` 模式**：入口与末段位右缘约 7px 重叠（评审裁定非 blocker）；12h 日序下拉箭头右半可能误开弹层。
- **真机验收**：iOS `dvh`、触摸滚动惯性、OTP 自动填充仍无真机执行。
- **跨内核**：Firefox / Safari 的滚轮步进与可选 peer 运行期解析未实机取证。

## 7. 遗留与后续候选

- 可选 peer 的 webpack 补测 → [Backlog](../../plan/backlog.md) §1.6（触发：下游反馈或用户批准临时 devDependency）。
- 组件页「移动端适配要点」补全 → [Backlog](../../plan/backlog.md) §1.5（仅文档，待文档窗口）。
- 发布等待 2026-12-05 / 06 周末窗口并由用户最终授权。
- 其余候选见 [Backlog](../../plan/backlog.md)。

## 8. 归档批次 Review Gate

- **R1（`quick`，2026-12-01）**：归档动作、交付对账与载体同步完成后复核；结论见 `artifacts/review-gate/2026-12-01-phase48-archive.md`。
