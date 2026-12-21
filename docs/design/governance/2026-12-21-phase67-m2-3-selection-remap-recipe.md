# Phase 67 M2-3：DataTable 受控 selection 重映射 recipe

- **时间**：2026-12-21
- **条目**：Phase 67 M2-3（N9 DataTable 受控 selection remap recipe）
- **输入**：[Phase 67 登记批次](./2026-12-21-phase67-registration.md) §2；[2026-12-20 下游反馈汇总](../../plan/drafts/2026-12-20-downstream-feedback-consolidated.md) N9 / U10
- **边界**：仅文档 recipe；不新增 API、不改 `selection` 对象身份匹配契约、不改源码 / 下游 / 发布配置

## 1. 范围

- `docs/components/data-table.md` 与英文版「行选择」节新增 H3「受控 selection 跨刷新 / 分页 / 筛选重映射（recipe）」：
  - 明确默认契约：受控 `selection` 按对象身份（`toRaw`）匹配当前 `data`，本库不新增按 key 匹配 API；
  - 父级按 `rowKey` 维护 `selectedKeys` 并在刷新 / 筛选后调用 `remapSelection(nextRows)` 重建选中对象；
  - 客户端分页与 `lazy` 页内收敛差异、`selectAllScope="all"` 合并语义、浅响应数组需替换引用。
- 不改 `examples/`、源码、类型与公共 API。

## 2. 依据核实

| 事实 | 依据 |
| :--- | :--- |
| 受控 `selection` 通过 `toRaw` 对象身份匹配当前页 `data` | `src/components/data-table/data-table.vue` `indexOfRow` / `rowSelectionState` |
| 受控 `selection` 只映射当前页行，默认 `update:selection` 只含当前页行；`selectAllScope="all"` 为例外，合并当前页 + 其它页保留项并按可解析 `rowKey` 对当前页对象与其它页同 key 保留项去重 | `src/components/data-table/data-table.vue` `rowsOutsideCurrentPage` / `toggleAllPageRows`；`docs/components/data-table.md` 行选择节 |
| 受控数组为浅响应，回写需替换引用 | `docs/components/data-table.md` 状态节；既有 `data-table.features.test.ts` 选择模式 / 受控选择用例 |

## 3. 验证

- `pnpm lint:md:check`：exit 0
- `pnpm docs:check`：exit 0（含 i18n parity / 链接 / 锚点 / 示例引用）
- `pnpm docs:build`：exit 0
- 结构对账：中英 `data-table.md` 均新增 1 个 H3，H2 / H3 数量一致
- 新治理记录评审时为未跟踪文件，不在 `docs:check:integrity`（按 `git ls-files` 枚举）扫描面；已由 `lint-md` / `docs:check` / `docs:build` 兜底，F 阶段 `git add` 后补跑 `pnpm docs:check:integrity` 与 `pnpm governance:check`

## 4. Review Gate

- 独立 reviewer（当前会话内 `subagent`，`quick`，时间盒 ≤5 分钟）：
  - R1 **Pass**：0 blocker / 3 warning（RG-W1 `lazy` 与 `remapSelection` 误用风险 / 表述精度、RG-W2 `onSelectionChange` 参数类型窄于公共 emit、RG-W3 新记录 integrity 边界未声明）/ 1 suggest（中文小标题措辞）；均已按建议修正。
  - R2 **Pass**：0 blocker / 0 warning / 0 suggest；RG-W1、RG-W2、RG-W3、RG-S1 全部关闭。实测用时 ≤3 分（起 19:00:59）。
- 工件：`artifacts/review-gate/2026-12-21-phase67-m2-3-selection-remap-recipe-review.md`（本地留存）。
