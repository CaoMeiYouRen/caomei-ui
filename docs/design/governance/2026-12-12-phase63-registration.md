# Phase 63 登记批次（视觉收口与组件能力）

- **授权**：用户 2026-12-12 就[第四十九轮范围评估](./2026-12-12-next-stage-scope-evaluation-49.md) 裁定 **D1 = C（混合）**、**D2 = C2 / C3 两个新能力都纳入**、**D3 = `1.8.0` 等下一窗口**、**D4 = 允许重冻结视觉基线并留痕**、**D5 = 下游只读 + 升级指引**。
- **阶段**：**视觉收口与组件能力（`1.8.0` 预备）**；编号 **Phase 63**（上一阶段 Phase 62 已归档，编号 + 1，经用户授权启动）。
- **前置**：Phase 62 已归档；`latest` = `1.7.0`；无进行中阶段；CI `9f3252ff` 全绿；`nextAudit` 2026-12-18。
- **发布**：本阶段**不发布** `1.8.0`；发布窗口由用户另行裁定（D3 = 等下一窗口）。

## 1. 范围

视觉收口（M1 ~ M3）+ 两个组件能力（M4 ~ M5）+ 收口（M6）。C1 映射 M1，C4 / C5 映射 M2，C6 / C7 映射 M3，C2 映射 M4，C3 映射 M5。下游只读 + 升级指引，不修改下游仓库。

## 2. 原子条目

| 条目 | 重要 / 紧急 | 验收口径 | 文件面 | 依赖 |
| :--- | :-: | :--- | :--- | :--- |
| M1-1 Form / FormItem 节奏审计与契约 | 3 / 2 | 复算 `caomei-auth` 7 处 FormItem 覆盖与现有标签 / 帮助 / 错误行间距、行高；给出 token / 类契约与逐项落点；不改默认值 | `docs/design/governance/**`、`src/components/form/**`（只读审计） | 无 |
| M1-2 Form / FormItem 节奏实现 | 3 / 2 | 按契约统一间距 / 行高；补单测 / 示例 / 中英文档；默认值变化逐项登记 | `src/components/form/**`、`docs/components/form.md`、`docs/i18n/en-US/components/form.md`、相关测试 | M1-1 |
| M1-3 Form 视觉与对比度复核 | 3 / 2 | `capture:styles` / `test:visual` / 对比度复跑；记录 before / after 与未纳入面；只来自本次改动的差异 | `test/capture/**`、`test/visual/**`、`docs/design/governance/**` | M1-2 |
| M2-1 Paginator 根样式层级 / 特异性契约 | 2 / 1 | 复算下游在 Paginator 根挂宿主类需 `!important` 的用例；选择降特异性或登记钩子；补契约测试与中英文档 | `src/components/paginator/**`、`test/contracts/**`、`docs/components/paginator.md`、`docs/i18n/en-US/components/paginator.md` | 无 |
| M2-2 已披露变量集中声明整理 | 2 / 1 | 12 个变量 / 44 行下游覆盖已在组件页披露；在 `theme.css` 集中声明并补文档，**不改默认取值**；契约测试锁定声明面 | `src/styles/theme.css`、`docs/design/theming.md`、`test/contracts/**` | 无 |
| M3-1 焦点采样面扩面 | 2 / 2 | fixture 增加 `data-cap` 与采样定义，按批次抽样其余组件目录的 `:focus-visible` / `outline-offset`；补负向对照证明判别力；登记未纳入面 | `test/capture/**`、`test/e2e/fixtures/**`、`docs/design/governance/**` | 无 |
| M3-2 Image 预览视觉基线条目 | 2 / 2 | 为 `Image` 预览建立 `test:visual` 基线（或等价定向计算样式），覆盖亮暗；负向对照证明失败路径；补文档 | `test/visual/**`、`test/e2e/fixtures/**`、`docs/design/governance/**` | 无 |
| M4-1 `ActionSheet` 多档高度设计与契约 | 3 / 2 | 评估 `height` / `heights` prop 或 CSS 变量；默认 `min(90dvh, 420px)` 不变；定义多档 API、滚动 / 安全区 / a11y 契约；给出 go / no-go 结论 | `docs/design/governance/**`、`src/components/action-sheet/**`（只读审计） | 无 |
| M4-2 `ActionSheet` 多档实现 | 3 / 2 | 按契约实现；补单测 / 示例 / 中英文档；不破坏现有单档形态 | `src/components/action-sheet/**`、`docs/components/action-sheet.md`、`docs/i18n/en-US/components/action-sheet.md`、相关测试 | M4-1 |
| M4-3 `ActionSheet` 移动端 / E2E / 视觉回归 | 3 / 2 | 移动端矩阵、E2E、视觉基线覆盖多档；记录 420px 默认形态零回归 | `test/e2e/**`、`test/visual/**`、`docs/design/governance/**` | M4-2 |
| M5-1 分组虚拟列表设计与契约 | 3 / 2 | 评估扩展 `VirtualList` 或新组件；定义分组头 / 粘性 / 数据契约 / 行高 / 性能预算；与 `InfiniteScroll` / `DragSort` 的边界；go / no-go | `docs/design/governance/**`、`src/components/virtual-list/**`（只读审计） | 无 |
| M5-2 分组虚拟列表实现 | 3 / 2 | 按契约实现；补单测 / 示例 / 中英文档；保持现有 `VirtualList` 兼容 | `src/components/virtual-list/**`（或新组件目录）、`docs/components/virtual-list.md`、`docs/i18n/en-US/components/virtual-list.md`、相关测试 | M5-1 |
| M5-3 分组虚拟列表 E2E / 性能回归 | 3 / 2 | 1000 条基准、分组头粘性、滚动 / 键盘 / 移动端；性能预算与基线留痕 | `test/e2e/**`、`test/visual/**`、`scripts/release/mobile-perf-budget.json`（如需）、`docs/design/governance/**` | M5-2 |
| M6-1 阶段收口与归档 | 3 / 2 | todo / roadmap / 归档载体 / 治理索引 / `.session` 同步；第 68 轮长期任务门槛复核；全部治理门禁通过；不发布 `1.8.0` | `docs/plan/**`、`docs/design/governance/**`、`.session` | M1 ~ M5 |

**构成对账**：**6 条主线 / 14 条原子条目**（3 + 2 + 2 + 3 + 3 + 1 = 14）。

## 2.1 主线范围与最小验收

- **M1 Form / FormItem 节奏**：只做间距 / 行高；最小验收 = 契约 + 实现 + 视觉 / 对比度复核。
- **M2 Paginator / 已披露变量**：只做特异性契约与变量集中声明；最小验收 = 契约测试 + 文档，默认值不变。
- **M3 回归装置**：焦点采样与 Image 基线；最小验收 = 采样 / 基线 + 负向对照。
- **M4 `ActionSheet` 多档**：默认形态不变；最小验收 = 多档 API + 单测 / 文档 + 移动端 / E2E / 视觉。
- **M5 分组虚拟列表**：保持 `VirtualList` 兼容；最小验收 = 分组头 / 粘性 + 1000 条性能 + E2E / 视觉。
- **M6 收口**：只做载体同步与门槛复核；不发布 `1.8.0`。

## 3. 非目标

- 不发布 `1.8.0`；不修改下游仓库（只读 + 升级指引）；不做 RTL / 真机验收。
- 不做破坏性 API；不新增运行时依赖；不改品牌色值。
- 不纳入 `CommandMenu`、模态完整层级栈、全屏 Dialog 配方、Release 单测去重（C10 留 Backlog）。
- 不做 C2 / C3 之外的组件能力扩张。

## 4. 容量与批次

- 14 条原子条目，单条 ≤10 文件 / ≤800 行；M1-2 / M3-1 / M4-2 / M5-2 若超阈值按「实现 / 基线 / 文档」拆批。
- 建议顺序：M1-1 → M1-2 → M1-3 → M2-1 → M2-2 → M3-1 → M3-2 → M4-1 → M4-2 → M4-3 → M5-1 → M5-2 → M5-3 → M6-1。
- **6 条主线 / 14 条**在建议上限内；若 M4 / M5 设计阶段判定 no-go，先出结论并回到用户，不直接扩面。

## 5. 下游影响

- `momei` 1.7.0 升级已在工作区完成主要视觉对照（23 / 29 张一致）；本阶段只读 + 升级指引，不修改其工作区。
- `caomei-auth` 1.7.0 升级与 `dialog-layers` 仍在工作区；本阶段只读，不依赖未提交状态作稳定事实。
- `ActionSheet` / 分组虚拟列表的能力变化面向 `1.8.0`；下游升级窗口由用户另行裁定。

## 6. 载体同步

- `docs/plan/todo.md`（Phase 63 进度表与 14 条原子条目）、`docs/plan/roadmap.md`（§1 当前态 + 阶段表 Phase 63 行）、`docs/plan/backlog.md`（移出 C1 / C2 / C3 / C4 / C5 / C6 / C7；保留 C8 ~ C14）、`docs/design/governance/index.md`、`.session` 同批更新。
- 审计状态：2026-12-12 发版前审计已回写；`nextAudit` 2026-12-18。

## 7. 风险

| 风险 | 处置 |
| :--- | :--- |
| C2 / C3 仅单一下游且有 workaround | M4-1 / M5-1 先做 go / no-go；不以「组件化」替代下游已有组合；证据不足时留 Backlog |
| Form 节奏改动影响视觉基线 | D4 已授权重冻结；按 M1-3 记录 before / after，差异只来自本次改动 |
| Paginator 降特异性可能影响既有覆盖 | 先复算下游 `!important` 用例；优先提供登记钩子，降特异性仅作备选 |
| 分组虚拟列表与 `DragSort` / `InfiniteScroll` 冲突 | M5-1 明确边界；不在同一容器同时接管滚动 / 拖拽；性能回归以 1000 条基准 |
| 14 条接近容量上限 | 发布不在本阶段；M4 / M5 设计 no-go 时先缩面并回报用户 |
