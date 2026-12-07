# Phase 57 登记批次：下游反馈增强、质量基建与审计复验

> 时间：2026-12-06
> 触发：用户就[第四十一轮范围评估](./2026-12-06-next-stage-scope-evaluation-41.md) D1 ~ D4 决策：**下游反馈增强专项（不发布）**、DataTable 推荐三项、五项附加小项全取、只做审计复验不发布 `1.7.0`。
> 性质：**阶段登记批次**。本节与 §2 为范围与验收口径的单一事实源。
> 基线：`master` = `d00efda3`；`latest` = `1.6.0`。

## 1. 范围与验收口径

### M1 DataTable 下游反馈

- **执行范围**：`manualSorting` 透传、`#header` / `#footer` 插槽、选择列宽度钩子、列 `minWidth` 契约；全部为新增能力，不改既有默认行为。
- **非目标**：不改 `lazy` 的既有语义（仍只关分页）；不做分页区间文案与受控排序第三次点击清除；不重写 DataTable 内核。
- **最小验收标准**：四项能力各有单测与中英文档；`manualSorting` 下受控排序不触发本地二次排序；插槽与列宽在桌面 / 平板 / 移动三档无布局回归；`pnpm verify` 通过。

### M2 Avatar / FormItem 反馈

- **执行范围**：Avatar `xlarge` 档位、图片 attrs 透传；FormItem `required` / `aria-required` slot props、label 点击聚焦（默认开启、可关闭）。
- **非目标**：不做 Avatar 根元素单元素重构；不改变 FormItem 既有 `id` / `name` / `aria-labelledby` 契约；不引入 rules DSL。
- **最小验收标准**：新增档位与 attrs 在真实 DOM 可断言；FormItem slot props 类型与文档同步；label 聚焦不改变键盘与 ARIA 语义；`pnpm verify` 通过。

### M3 依赖与回归基建

- **执行范围**：`glob` / `minimatch` 告警研判与 overrides 更新；`commitizen` 5 升级并移除 `glob@7.2.3` 链；周回归 E2E `pnpm build` 前置；VirtualList 纳入视觉 / 计算样式采样面。
- **非目标**：不升级 `typescript` 7 / `semantic-release` 26；不新增运行时依赖；不改变周回归的非阻断语义。
- **最小验收标准**：`pnpm check:security-alerts` 通过（或仅剩已登记豁免）；`pnpm verify` 通过；周回归 `workflow_dispatch` 中 `mobile-perf` 3 例通过；`test:visual` / `capture:styles` 通过。

### M4 审计复验

- **执行范围**：UI `standard` / `deep` 复验并把 `UI-B01` / `UI-B02`（及 warning）更新为 `verified`、`lastReleaseUiAudit = pass`；首次安全审计基线。
- **非目标**：不发布 `1.7.0`；不因复验而重开已修复的 findings；不把审计放宽为只跑 `capture:styles`。
- **最小验收标准**：`pnpm check:audit-gate` 通过；`audit-state.json` 的 findings / lastUiAudit / lastSecurityAudit 与记录一致；审计记录含覆盖矩阵与未覆盖边界。

### M5 阶段收口

- **执行范围**：规划载体同步、第 62 轮长期任务门槛复核、归档。
- **非目标**：不发布、不改版本句。
- **最小验收标准**：`check:stage-counts` / `check:stage-progress` / `governance:check` / `docs:check` / `lint-md` 通过；归档块逐条 Review Gate 计数对账通过。

## 2. 原子条目

| 条目 | 验收口径 | 文件面 | 依赖 |
| :--- | :--- | :--- | :--- |
| M1-1 DataTable `manualSorting` 透传 | 新增 `manualSorting?: boolean`（默认 `false`）并传入 TanStack；受控排序不本地重排；单测覆盖 `lazy` / 非 `lazy`；中英文档与迁移表同步 | `src/components/data-table/types.ts` / `data-table.vue` / `data-table.test.ts` / `docs/components/data-table.md` / `docs/en-US/components/data-table.md` / `docs/guide/primevue-migration.md` | 无 |
| M1-2 DataTable `#header` / `#footer` 插槽 | 表格容器内提供 `#header` / `#footer` 落点；不提供插槽时 DOM 与现状一致；单测 + 中英示例 + 三档视口回归 | `data-table.vue` / `types.ts` / `data-table.test.ts` / 中英组件页 | M1-1 同文件，可同批 |
| M1-3 DataTable 选择列宽度钩子 | 新增 `selectionColumnWidth?: string \| number`（数字按 `px`），映射现有 CSS 变量；默认保持 `1%`；计算样式断言 + 文档 | `data-table.vue` / `types.ts` / `data-table.test.ts` / 中英组件页 | M1-2 同文件 |
| M1-4 DataTable 列 `minWidth` 契约 | `DataTableColumn.minWidth?: string \| number`；作用于表头 / 单元格并参与冻结列偏移；默认不设；单测 + 文档 | `types.ts` / `data-table.vue` / `data-table.test.ts` / 中英组件页 | M1-3 同文件 |
| M2-1 Avatar `xlarge` 档位 | 新增 `xlarge`（64px）与对应首字母字号；既有 `sm` / `md` / `lg` 不变；单测 + 文档 | `src/components/avatar/types.ts` / `avatar.vue` / `avatar.test.ts` / 中英组件页 / `docs/design/components.md` | 无 |
| M2-2 Avatar 图片 attrs 透传 | `loading` / `decoding` / `crossorigin` / `referrerpolicy` 落到内部 `<img>`；根节点 class / style 不受影响；单测 + 文档 | `avatar/types.ts` / `avatar.vue` / `avatar.test.ts` / 中英组件页 | M2-1 同文件 |
| M2-3 FormItem `required` / `aria-required` slot props | `FormItemSlotProps` 新增 `required` 与 `aria-required`；不自动改写内部控件；单测 + 中英文档示例 | `src/components/form/types.ts` / `form-item.vue` / `form.test.ts` / 中英组件页 | 无 |
| M2-4 FormItem label 点击聚焦 | 点击 label 聚焦 `resolveControl()` 命中的控件；新增 `labelFocus?: boolean`（默认 `true`）；键盘 / ARIA 不回归；单测 + 文档 | `form/types.ts` / `form-item.vue` / `form.test.ts` / 中英组件页 | M2-3 同文件 |
| M3-1 `glob` / `minimatch` 告警研判 | 复核 #85 / #86 修复版本；更新 overrides 并重锁；`pnpm check:security-alerts` 通过或仅剩已登记项；记录根因与复算 | `pnpm-workspace.yaml` / `pnpm-lock.yaml` / 治理记录 | 无 |
| M3-2 `commitizen` 5 升级 | `commitizen` 升至 `^5.0.2`；`engines.node` 按上游区间声明（或注明只抬下限的宽松策略）；`.czrc` 适配器仍可用；移除 `glob@7.2.3` 链后清理对应 override；定向测试 + 记录 | `package.json` / `pnpm-lock.yaml` / `pnpm-workspace.yaml` / `.czrc` / 治理记录 | M3-1（同依赖面） |
| M3-3 周回归 E2E build 前置 | `e2e` job 在 `test:e2e` 前执行 `pnpm build`；按需调整超时；`workflow_dispatch` 中 `mobile-perf` 3 例通过并留 run 号 | `.github/workflows/regression-weekly.yml` / 治理记录 | 无 |
| M3-4 VirtualList 视觉基线 | 把 `VirtualList` 纳入 `test:visual` 与 / 或 `capture:styles` 采样面并冻结基线；`test:visual` / `capture:styles` 通过；记录采样面增量 | `test/visual/components.visual.ts` / 基线文件 / `test/capture/**` / 治理记录 | 无 |
| M4-1 UI 审计复验 | 以当前 HEAD 执行 `standard` / `deep` 审计；复验 `UI-B01` / `UI-B02` / `UI-W01` ~ `UI-W03`；findings 转 `verified`、`lastUiAudit` / `lastReleaseUiAudit` 为 `pass`；`pnpm check:audit-gate` 通过；Backlog 行移出 | 审计记录 / `docs/design/governance/audit-state.json` / `docs/plan/backlog.md` | M1 ~ M3 完成且 `pnpm verify` 通过 |
| M4-2 安全审计基线 | 执行首次 `security-guardian` 专项审计；记录覆盖矩阵与 findings；更新 `lastSecurityAudit`；critical / high 为零或已阻断 | 审计记录 / `audit-state.json` | M3-1 / M3-2 |
| M5-1 阶段收口 | 同步 `todo.md` / `roadmap.md` / `todo-archive.md` / `recurring.md` / 治理索引 / `.session`；第 62 轮门槛复核；归档；全部治理门禁通过 | `docs/plan/**` / `docs/design/governance/index.md` / `.session/**` | M1 ~ M4 |

**构成对账**：5 条主线 / 15 条原子条目；逐主线 4 + 4 + 4 + 2 + 1 = 15。

## 3. 非目标

- 不发布 `1.7.0`，不触发 `Release`，不改版本句 / CHANGELOG / 发布说明。
- 不做 RTL、7 语母语审校、真机验收、`typescript` 7 / `semantic-release` 26、Storybook / 多版本文档 / RUM。
- 不新增移动端组件；`Signature` / `IndexBar` / `Calendar` 事件视图 / `SwipeNavigate` 维持 Backlog 触发条件。
- 不做 DataTable 分页区间文案与受控排序第三次点击清除。
- 不做破坏性 API 变更；不改下游仓库；不新增运行时依赖。

## 4. 容量与拆分

- 5 条主线 / 15 条原子条目，处于「建议 10 ~ 15 条」上限内；未使用第 7 ~ 8 条主线，无需额外说明。
- M1 的 4 条共享 DataTable 文件面，但验收独立；按「同文件 / 同契约可合并提交」规则逐条提交或在同一 PR 内分批提交，Review Gate 逐条留痕。
- M2 的 Avatar 与 FormItem 分属不同组件契约，独立提交；M3 的依赖与 CI 独立提交；M4 的 UI / 安全审计独立记录。

## 5. 下游影响与兼容性

- **DataTable**：`manualSorting` 默认 `false`，既有 `lazy` 行为不变；`#header` / `#footer` 不提供时无 DOM 变化；`selectionColumnWidth` 默认维持 `1%`；`minWidth` 缺省不设。均为新增契约，无删除 / 重命名 / required 收紧。
- **Avatar**：`xlarge` 为新增档位；图片 attrs 从根节点迁到内部 `<img>` 只影响显式传入这些 attrs 的调用方（预期行为修正，需在发布说明标注）。
- **FormItem**：`required` / `aria-required` 为新增 slot props；label 点击聚焦默认开启，属行为增强，提供 `:label-focus="false"` 关闭（静态字符串属性不可关闭）。下游若已有自定义 label 交互，需在升级时检查。
- **依赖**：仅 dev 侧 `commitizen` 与 overrides；运行时依赖不变；公共 API 无破坏性变更。
- **发布**：本轮不发布，下游可在下一次版本发布后回收 workaround（如 `caomei-auth` 的按钮行高 / DataTable 中性 accessor、`momei` 的 Avatar 包装与 `manualSorting` 分支）。

## 6. 执行顺序与风险

1. **M3-3 / M3-4**：先修周回归与采样面，给后续改动提供稳定回归基线。
2. **M1 / M2**：按组件契约逐条实现，先类型与实现、再文档 / 示例、最后测试与回归。
3. **M3-1 / M3-2**：功能改动稳定后处理依赖与锁文件，避免与功能提交交叉。
4. **M4-1 / M4-2**：`pnpm verify` 全绿后执行审计；审计发现的新 blocker 须在本阶段修复或明确阻断。
5. **M5-1**：收口与归档。

**主要风险**：

- DataTable 列宽 / 冻结列 / 列拖拽的交互耦合，需覆盖选择列、冻结列、行展开组合。
- Avatar attrs 迁移可能影响根节点样式透传，需以 DOM 断言区分「根 attrs」与「图片 attrs」。
- FormItem label 聚焦可能影响测试与组控件焦点，需覆盖 `Switch` / `RadioGroup` / `Group` 等无单一输入框的字段。
- `commitizen` 5 的 Node 区间与 ESM-only 依赖，需在 CI 与本地同时验证。
- UI 审计复验是 release 门禁的唯一放行路径；若复验不通过，阶段不得宣称「门禁解除」。

## 7. 载体同步

- `docs/plan/todo.md`：登记当前阶段、进度表与 15 条原子条目。
- `docs/plan/roadmap.md`：§1 当前态与阶段表新增本阶段行。
- `docs/plan/backlog.md`：移出「UI 审计 findings 复验」；新增未纳入的 DataTable 分页区间文案 / 第三次点击清除候选。
- `docs/plan/recurring.md`：M4 的审计执行与第 62 轮门槛复核在阶段末回填。
- `docs/design/governance/index.md`：新增评估记录与登记记录行。
- `.session`：切到「Phase 57 进行中」。
